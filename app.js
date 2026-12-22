(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const el = {
    welcome: $("welcome"), vision: $("vision"), video: $("video"), image: $("testImage"),
    canvas: $("overlay"), start: $("startCamera"), importWelcome: $("importWelcome"),
    imageInput: $("imageInput"), modelStatus: $("modelStatus"), modelDetail: $("modelDetail"),
    modelPercent: $("modelPercent"), modelProgress: $("modelProgress"), modelDot: $("modelDot"),
    clock: $("clock"), fps: $("fps"), count: $("objectCount"), hudModel: $("hudModel"),
    sceneMode: $("sceneMode"), resolution: $("resolution"), list: $("detectionList"),
    devices: $("deviceList"), pause: $("pauseBtn"), flip: $("flipBtn"), labels: $("labelsBtn"),
    capture: $("captureBtn"), fullscreen: $("fullscreenBtn"), newImage: $("newImageBtn"),
    exit: $("exitBtn"), threshold: $("threshold"), thresholdValue: $("thresholdValue"),
    thresholdMini: $("thresholdMini"), toast: $("toast")
  };

  const CLASS_FR = {
    person:"Personne", bicycle:"Vélo", car:"Voiture", motorcycle:"Moto", airplane:"Avion",
    bus:"Bus", train:"Train", truck:"Camion", boat:"Bateau", "traffic light":"Feu de circulation",
    "fire hydrant":"Bouche d’incendie", "stop sign":"Panneau stop", "parking meter":"Parcmètre",
    bench:"Banc", bird:"Oiseau", cat:"Chat", dog:"Chien", horse:"Cheval", sheep:"Mouton",
    cow:"Vache", elephant:"Éléphant", bear:"Ours", zebra:"Zèbre", giraffe:"Girafe",
    backpack:"Sac à dos", umbrella:"Parapluie", handbag:"Sac à main", tie:"Cravate",
    suitcase:"Valise", frisbee:"Frisbee", skis:"Skis", snowboard:"Snowboard", "sports ball":"Ballon",
    kite:"Cerf-volant", "baseball bat":"Batte de baseball", "baseball glove":"Gant de baseball",
    skateboard:"Skateboard", surfboard:"Planche de surf", "tennis racket":"Raquette de tennis",
    bottle:"Bouteille", "wine glass":"Verre à vin", cup:"Tasse", fork:"Fourchette", knife:"Couteau",
    spoon:"Cuillère", bowl:"Bol", banana:"Banane", apple:"Pomme", sandwich:"Sandwich",
    orange:"Orange", broccoli:"Brocoli", carrot:"Carotte", "hot dog":"Hot-dog", pizza:"Pizza",
    donut:"Donut", cake:"Gâteau", chair:"Chaise", couch:"Canapé", "potted plant":"Plante",
    bed:"Lit", "dining table":"Table", toilet:"Toilettes", tv:"Télévision / écran",
    laptop:"Ordinateur portable", mouse:"Souris", remote:"Télécommande", keyboard:"Clavier",
    "cell phone":"Téléphone", microwave:"Micro-ondes", oven:"Four", toaster:"Grille-pain",
    sink:"Évier", refrigerator:"Réfrigérateur", book:"Livre", clock:"Horloge", vase:"Vase",
    scissors:"Ciseaux", "teddy bear":"Ours en peluche", "hair drier":"Sèche-cheveux",
    "toothbrush":"Brosse à dents"
  };

  const state = {
    model:null, modelReady:false, stream:null, facing:"environment", running:false,
    paused:false, imageMode:false, labels:true, threshold:0.50,
    raf:0, detectBusy:false, lastInference:0, fpsSamples:[], tracks:[], nextTrackId:1, pauseTimer:0, streamReleased:false,
    lastPredictions:[], lastFrameTime:0, toastTimer:0, videoWidth:0, videoHeight:0
  };

  function setModelStatus(title, detail, percent, ready=false, error=false) {
    el.modelStatus.textContent = title;
    el.modelDetail.textContent = detail;
    el.modelPercent.textContent = percent == null ? "—" : `${percent}%`;
    el.modelProgress.style.width = percent == null ? "0%" : `${percent}%`;
    el.modelDot.classList.toggle("ready", ready);
    el.modelDot.style.background = error ? "#ff9b72" : "";
    el.start.disabled = !ready;
    el.hudModel.textContent = ready ? "IA PRÊTE" : (error ? "IA INDISPONIBLE" : "CHARGEMENT IA");
  }

  function showToast(message, error=false) {
    el.toast.textContent = message;
    el.toast.classList.toggle("error", error);
    el.toast.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.toast.classList.remove("show"), 3600);
  }

  async function loadModel() {
    try {
      setModelStatus("Chargement du modèle…", "Connexion au moteur TensorFlow.js", 8);
      if (!window.tf || !window.cocoSsd) throw new Error("Les bibliothèques IA ne sont pas disponibles.");
      await tf.ready();
      setModelStatus("Chargement du modèle…", "Optimisation du moteur de détection", 28);
      try { await tf.setBackend("webgl"); await tf.ready(); }
      catch (_) { await tf.setBackend("cpu"); await tf.ready(); }
      setModelStatus("Chargement du modèle…", "Chargement COCO-SSD · MobileNet léger", 48);
      state.model = await cocoSsd.load({ base: "lite_mobilenet_v2" });
      // Première inférence à vide : initialise les poids et réduit la latence initiale.
      const warmup = document.createElement("canvas");
      warmup.width = 160; warmup.height = 160;
      await state.model.detect(warmup);
      state.modelReady = true;
      setModelStatus("Modèle prêt", "COCO-SSD léger · traitement sur cet appareil", 100, true);
    } catch (err) {
      console.error(err);
      setModelStatus("Modèle indisponible", "Vérifiez Internet puis rechargez la page.", 0, false, true);
      el.modelDetail.textContent = "Le CDN ou le navigateur n’a pas chargé les composants IA.";
      showToast("Le modèle IA ne charge pas. Vérifiez la connexion Internet puis rechargez.", true);
    }
  }

  function renderDevices() {
    const devices = window.STARK_DEVICES || [];
    el.devices.innerHTML = devices.map(d => `
      <div class="device-row">
        <div class="device-icon">${d.icon}</div>
        <div class="device-info"><strong>${escapeHTML(d.name)}</strong><small>APPAREIL PERSONNEL</small></div>
        <span class="device-status">${escapeHTML(d.status || "À CONNECTER")}</span>
      </div>`).join("");
  }
  function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

  async function startCamera() {
    if (!state.modelReady) return showToast("Le modèle IA n’est pas encore prêt.", true);
    if (!navigator.mediaDevices?.getUserMedia) {
      return showToast("Caméra non compatible : ouvrez l’application avec Safari récent ou Chrome récent en HTTPS.", true);
    }
    stopStream();
    try {
      state.imageMode = false;
      el.image.classList.add("hidden");
      el.video.classList.remove("hidden");
      state.stream = await navigator.mediaDevices.getUserMedia({
        audio:false, video:{ facingMode:{ideal:state.facing}, width:{ideal:1280}, height:{ideal:720}, frameRate:{ideal:30,max:30} }
      });
      el.video.srcObject = state.stream;
      await el.video.play();
      state.videoWidth = el.video.videoWidth;
      state.videoHeight = el.video.videoHeight;
      enterVision("CAMÉRA ACTIVE");
      state.paused = false;
      state.running = true;
      el.pause.innerHTML = "<span>Ⅱ</span><small>PAUSE</small>";
      startLoop();
    } catch (err) {
      console.error(err);
      let msg = "Impossible d’activer la caméra. Vérifiez les réglages du navigateur.";
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") msg = "Accès refusé : autorisez la caméra dans les réglages du navigateur, puis réessayez.";
      else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") msg = "Aucune caméra détectée. Connectez une webcam ou utilisez le mode image.";
      else if (err.name === "NotReadableError") msg = "La caméra est déjà utilisée par une autre application. Fermez-la puis réessayez.";
      else if (!window.isSecureContext) msg = "La caméra exige une connexion HTTPS (ou localhost). Ouvrez la version GitHub Pages sécurisée.";
      showToast(msg, true);
    }
  }

  function stopStream() {
    if (state.stream) {
      state.stream.getTracks().forEach(track => track.stop());
      state.stream = null;
    }
    el.video.srcObject = null;
  }

  function enterVision(mode) {
    el.welcome.classList.add("hidden");
    el.vision.classList.remove("hidden");
    el.sceneMode.textContent = mode;
    resizeCanvas();
    renderDevices();
  }

  function stopLoop() {
    state.running = false;
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
    state.detectBusy = false;
  }

  function startLoop() {
    stopLoop();
    state.running = true;
    const tick = async (now) => {
      if (!state.running) return;
      state.raf = requestAnimationFrame(tick);
      if (state.paused || state.imageMode || state.detectBusy || !state.model || el.video.readyState < 2) {
        drawTracks(performance.now());
        return;
      }
      // Cadence adaptative : une inférence à la fois, intervalle minimal pour préserver l'iPhone.
      if (now - state.lastInference < 110) { drawTracks(performance.now()); return; }
      state.detectBusy = true;
      state.lastInference = now;
      const started = performance.now();
      try {
        const preds = await state.model.detect(el.video, 30, state.threshold);
        const duration = performance.now() - started;
        state.fpsSamples.push(1000 / Math.max(1, duration));
        if (state.fpsSamples.length > 12) state.fpsSamples.shift();
        el.fps.textContent = (state.fpsSamples.reduce((a,b)=>a+b,0)/state.fpsSamples.length).toFixed(1);
        updateTracks(preds, performance.now());
        updateDetectionList(preds);
        el.count.textContent = String(preds.length).padStart(2,"0");
      } catch (err) { console.warn("Inférence ignorée", err); }
      finally { state.detectBusy = false; }
      drawTracks(performance.now());
    };
    state.raf = requestAnimationFrame(tick);
  }

  function pauseDetection() {
    state.paused = !state.paused;
    clearTimeout(state.pauseTimer);
    if (state.paused) {
      // Après 45 s de pause, libère le matériel caméra. La reprise redemandera le flux.
      el.pause.innerHTML = "<span>▶</span><small>REPRISE</small>";
      showToast("Détection en pause. La caméra sera libérée après 45 secondes.");
      state.pauseTimer = setTimeout(() => {
        if (state.paused && !state.imageMode && state.stream) {
          stopStream();
          state.streamReleased = true;
          showToast("Caméra libérée après la pause. Touchez REPRISE pour la réactiver.");
        }
      }, 45000);
    } else {
      el.pause.innerHTML = "<span>Ⅱ</span><small>PAUSE</small>";
      if (state.streamReleased) {
        state.streamReleased = false;
        startCamera();
      } else {
        showToast("Détection reprise.");
      }
    }
  }

  async function flipCamera() {
    if (state.imageMode) return showToast("Le changement de caméra est disponible en mode caméra.");
    state.facing = state.facing === "environment" ? "user" : "environment";
    await startCamera();
  }

  function resizeCanvas() {
    const rect = el.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    el.canvas.width = Math.max(1, Math.round(rect.width * dpr));
    el.canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const ctx = el.canvas.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
    drawTracks(performance.now());
  }

  // Convertit les coordonnées natives du modèle en coordonnées CSS du viewport.
  // Le calcul reproduit précisément object-fit: cover (échelle + recadrage centré).
  function sourceToViewport(box, sourceW, sourceH) {
    const rect = el.canvas.getBoundingClientRect();
    const scale = Math.max(rect.width / sourceW, rect.height / sourceH);
    const renderedW = sourceW * scale, renderedH = sourceH * scale;
    const cropX = (renderedW - rect.width) / 2;
    const cropY = (renderedH - rect.height) / 2;
    return {
      x: box[0] * scale - cropX,
      y: box[1] * scale - cropY,
      w: box[2] * scale,
      h: box[3] * scale
    };
  }

  function updateTracks(predictions, now) {
    const candidates = predictions.filter(p => p.score >= state.threshold).map(p => ({
      className:p.class, score:p.score, box:p.bbox.slice(), seen:now, alpha:1, matched:false
    }));
    // Association gloutonne par classe + proximité du centre/IoU : identifiants stables.
    for (const track of state.tracks) track.matched = false;
    for (const item of candidates) {
      let best = null, bestScore = 0;
      for (const track of state.tracks) {
        if (track.matched || track.className !== item.className) continue;
        const score = intersectionOverUnion(track.box, item.box);
        if (score > bestScore) { bestScore = score; best = track; }
      }
      if (best && bestScore > 0.12) {
        best.box = best.box.map((v,i) => v * 0.58 + item.box[i] * 0.42);
        best.score = item.score;
        best.seen = now; best.alpha = 1; best.matched = true;
      } else {
        state.tracks.push({...item, id:state.nextTrackId++, matched:true});
      }
    }
    state.tracks = state.tracks.filter(t => now - t.seen < 850);
    for (const t of state.tracks) if (!t.matched) t.alpha = Math.max(0, 1 - (now - t.seen) / 850);
    state.lastPredictions = predictions;
  }

  function intersectionOverUnion(a,b) {
    const x1=Math.max(a[0],b[0]), y1=Math.max(a[1],b[1]);
    const x2=Math.min(a[0]+a[2],b[0]+b[2]), y2=Math.min(a[1]+a[3],b[1]+b[3]);
    const inter=Math.max(0,x2-x1)*Math.max(0,y2-y1);
    const union=a[2]*a[3]+b[2]*b[3]-inter;
    return union ? inter/union : 0;
  }

  function drawTracks(now) {
    const ctx = el.canvas.getContext("2d");
    const rect = el.canvas.getBoundingClientRect();
    ctx.clearRect(0,0,rect.width,rect.height);
    if (!state.tracks.length) return;
    for (const t of state.tracks) {
      const p = sourceToViewport(t.box, state.imageMode ? el.image.naturalWidth : el.video.videoWidth, state.imageMode ? el.image.naturalHeight : el.video.videoHeight);
      if (p.x+p.w < 0 || p.y+p.h < 0 || p.x > rect.width || p.y > rect.height) continue;
      const a = Math.max(0,Math.min(1,t.alpha));
      ctx.save(); ctx.globalAlpha=a;
      const color="#61edff";
      const corner=Math.max(10,Math.min(22,Math.min(p.w,p.h)*.22));
      ctx.strokeStyle=color; ctx.lineWidth=1.6; ctx.shadowColor=color; ctx.shadowBlur=10;
      ctx.beginPath();
      // Quatre coins lumineux, sans rectangle plein.
      ctx.moveTo(p.x,p.y+corner);ctx.lineTo(p.x,p.y);ctx.lineTo(p.x+corner,p.y);
      ctx.moveTo(p.x+p.w-corner,p.y);ctx.lineTo(p.x+p.w,p.y);ctx.lineTo(p.x+p.w,p.y+corner);
      ctx.moveTo(p.x+p.w,p.y+p.h-corner);ctx.lineTo(p.x+p.w,p.y+p.h);ctx.lineTo(p.x+p.w-corner,p.y+p.h);
      ctx.moveTo(p.x+corner,p.y+p.h);ctx.lineTo(p.x,p.y+p.h);ctx.lineTo(p.x,p.y+p.h-corner);
      ctx.stroke();
      ctx.fillStyle="#49dcff";ctx.shadowBlur=0;ctx.fillRect(p.x-2,p.y-2,4,4);
      if (state.labels) drawLabel(ctx,t,p,a);
      ctx.restore();
    }
  }

  function drawLabel(ctx,t,p,alpha) {
    const fr=CLASS_FR[t.className] || capitalize(t.className.replace(/_/g," "));
    const macHint=t.className==="laptop" ? " · MACBOOK POSSIBLE" : "";
    const title=`${fr} #${t.id}`;
    const confidence=`${Math.round(t.score*100)} %${macHint}`;
    ctx.font="600 11px Manrope, sans-serif";
    const titleW=ctx.measureText(title).width;
    ctx.font="9px monospace";
    const confW=ctx.measureText(confidence).width;
    const w=Math.max(titleW,confW)+18, h=34;
    const x=Math.max(4,Math.min(p.x,ctx.canvas.clientWidth-w-4));
    const y=p.y-h-7>=4?p.y-h-7:Math.min(ctx.canvas.clientHeight-h-4,p.y+p.h+7);
    ctx.fillStyle="rgba(3,19,33,.88)";ctx.strokeStyle="rgba(91,234,255,.78)";ctx.lineWidth=.8;
    ctx.beginPath();ctx.roundRect(x,y,w,h,3);ctx.fill();ctx.stroke();
    ctx.fillStyle="#e9fcff";ctx.font="600 11px Manrope, sans-serif";ctx.fillText(title,x+8,y+13);
    ctx.fillStyle="#62eaff";ctx.font="9px monospace";ctx.fillText(confidence,x+8,y+26);
    ctx.strokeStyle="rgba(91,234,255,.7)";ctx.lineWidth=.8;ctx.beginPath();
    const anchorX=Math.max(x+6,Math.min(p.x+p.w/2,x+w-6));
    if(y<p.y) {ctx.moveTo(anchorX,y+h);ctx.lineTo(anchorX,p.y-2);}
    else {ctx.moveTo(anchorX,y);ctx.lineTo(anchorX,p.y+p.h+2);}
    ctx.stroke();
  }
  function capitalize(s){return s.charAt(0).toUpperCase()+s.slice(1);}

  function updateDetectionList(predictions) {
    const sorted=predictions.filter(p=>p.score>=state.threshold).sort((a,b)=>b.score-a.score).slice(0,8);
    if (!sorted.length) {
      el.list.innerHTML='<div class="empty-state"><span>⌖</span><p>Aucun objet au-dessus du seuil.</p></div>';
      return;
    }
    // Associer l'identifiant le plus proche de la détection pour la liste.
    el.list.innerHTML=sorted.map((p,i)=>{
      const match=state.tracks.filter(t=>t.className===p.class).sort((a,b)=>boxDistance(a.box,p.bbox)-boxDistance(b.box,p.bbox))[0];
      const name=CLASS_FR[p.class]||capitalize(p.class.replace(/_/g," "));
      return `<div class="detection-item"><span class="detection-index">${String(i+1).padStart(2,"0")}</span><div class="detection-name"><strong>${escapeHTML(name)}${match?` #${match.id}`:""}</strong><small>${escapeHTML(p.class)}</small></div><span class="detection-confidence">${Math.round(p.score*100)}%</span></div>`;
    }).join("");
  }
  function boxDistance(a,b){return Math.hypot((a[0]+a[2]/2)-(b[0]+b[2]/2),(a[1]+a[3]/2)-(b[1]+b[3]/2));}

  async function importImage(file) {
    if (!file || !file.type.startsWith("image/")) return;
    if (!state.modelReady) return showToast("Attendez que le modèle IA soit prêt.",true);
    stopStream(); stopLoop();
    const url=URL.createObjectURL(file);
    el.image.onload=async()=>{
      state.imageMode=true;state.paused=false;
      el.video.classList.add("hidden");el.image.classList.remove("hidden");
      enterVision("MODE IMAGE · TEST LOCAL");
      el.resolution.textContent=`${el.image.naturalWidth} × ${el.image.naturalHeight}`;
      state.videoWidth=el.image.naturalWidth;state.videoHeight=el.image.naturalHeight;
      try{
        const preds=await state.model.detect(el.image,30,state.threshold);
        state.fpsSamples=[0];el.fps.textContent="—";
        updateTracks(preds,performance.now());updateDetectionList(preds);
        el.count.textContent=String(preds.length).padStart(2,"0");
        drawTracks(performance.now());
        showToast(`${preds.length} objet(s) détecté(s) sur l’image.`);
      }catch(err){console.error(err);showToast("Impossible d’analyser cette image.",true);}
      URL.revokeObjectURL(url);
    };
    el.image.onerror=()=>{URL.revokeObjectURL(url);showToast("Cette image ne peut pas être ouverte.",true);};
    el.image.src=url;
    el.sceneMode.textContent="MODE IMAGE · TEST LOCAL";
  }

  function captureAnnotated() {
    const source=state.imageMode?el.image:el.video;
    const sw=state.imageMode?el.image.naturalWidth:el.video.videoWidth;
    const sh=state.imageMode?el.image.naturalHeight:el.video.videoHeight;
    if(!sw||!sh)return showToast("Aucune image disponible pour la capture.",true);
    const out=document.createElement("canvas");out.width=sw;out.height=sh;
    const ctx=out.getContext("2d");ctx.drawImage(source,0,0,sw,sh);
    // Dessin dans les coordonnées de la source : la capture ne dépend pas du recadrage écran.
    for(const t of state.tracks){
      if(performance.now()-t.seen>850)continue;
      const [x,y,w,h]=t.box;const c=Math.max(12,Math.min(35,Math.min(w,h)*.22));
      ctx.save();ctx.strokeStyle="#61edff";ctx.lineWidth=Math.max(2,sw/700);ctx.shadowColor="#61edff";ctx.shadowBlur=12;
      ctx.beginPath();ctx.moveTo(x,y+c);ctx.lineTo(x,y);ctx.lineTo(x+c,y);ctx.moveTo(x+w-c,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+c);ctx.moveTo(x+w,y+h-c);ctx.lineTo(x+w,y+h);ctx.lineTo(x+w-c,y+h);ctx.moveTo(x+c,y+h);ctx.lineTo(x,y+h);ctx.lineTo(x,y+h-c);ctx.stroke();
      if(state.labels){const label=`${CLASS_FR[t.className]||capitalize(t.className)} #${t.id} · ${Math.round(t.score*100)} %`;ctx.font=`bold ${Math.max(15,sw/75)}px sans-serif`;const fs=Math.max(15,sw/75);const tw=ctx.measureText(label).width;const ly=Math.max(fs+8,y-10);ctx.fillStyle="rgba(3,19,33,.88)";ctx.fillRect(x,ly-fs-6,tw+16,fs+10);ctx.fillStyle="#eaffff";ctx.fillText(label,x+8,ly-2);}
      ctx.restore();
    }
    const a=document.createElement("a");a.download=`scan-stark-${new Date().toISOString().replace(/[:.]/g,"-")}.jpg`;a.href=out.toDataURL("image/jpeg",.92);a.click();
    showToast("Capture annotée enregistrée.");
  }

  async function toggleFullscreen(){
    try{
      if(!document.fullscreenElement) await el.vision.requestFullscreen?.();
      else await document.exitFullscreen();
    }catch(_){showToast("Le plein écran n’est pas disponible dans ce navigateur.");}
  }

  function exitVision(){
    clearTimeout(state.pauseTimer);
    stopLoop();stopStream();state.imageMode=false;state.paused=false;state.streamReleased=false;state.tracks=[];state.fpsSamples=[];
    el.vision.classList.add("hidden");el.welcome.classList.remove("hidden");
    el.image.classList.add("hidden");el.video.classList.remove("hidden");
    el.count.textContent="00";el.fps.textContent="0.0";el.list.innerHTML='<div class="empty-state"><span>⌖</span><p>En attente de données visuelles…</p></div>';
  }

  function updateClock(){el.clock.textContent=new Date().toLocaleTimeString("fr-FR",{hour12:false});}
  setInterval(updateClock,500);updateClock();
  el.start.addEventListener("click",startCamera);
  el.importWelcome.addEventListener("click",()=>el.imageInput.click());
  el.newImage.addEventListener("click",()=>el.imageInput.click());
  el.imageInput.addEventListener("change",e=>importImage(e.target.files?.[0]));
  el.pause.addEventListener("click",pauseDetection);
  el.flip.addEventListener("click",flipCamera);
  el.labels.addEventListener("click",()=>{state.labels=!state.labels;el.labels.classList.toggle("active",state.labels);drawTracks(performance.now());});
  el.capture.addEventListener("click",captureAnnotated);
  el.fullscreen.addEventListener("click",toggleFullscreen);
  el.exit.addEventListener("click",exitVision);
  el.threshold.addEventListener("input",()=>{
    state.threshold=Number(el.threshold.value)/100;
    el.thresholdValue.textContent=`${el.threshold.value} %`;el.thresholdMini.textContent=`${el.threshold.value}%`;
  });
  window.addEventListener("resize",resizeCanvas);
  window.addEventListener("orientationchange",()=>setTimeout(resizeCanvas,250));
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden && state.stream){stopLoop();state.running=false;stopStream();state.streamReleased=true;}
    else if(!document.hidden && state.streamReleased && !state.paused && !state.imageMode){state.streamReleased=false;startCamera();}
    else if(!document.hidden && state.stream && !state.paused)startLoop();
  });

  // Démarrage du chargement IA dès l'écran d'accueil, avant la demande caméra.
  renderDevices();
  loadModel();
})();