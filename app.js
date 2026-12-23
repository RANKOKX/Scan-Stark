(() => {
"use strict";
const $=id=>document.getElementById(id);
if(!CanvasRenderingContext2D.prototype.roundRect){CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){const q=Math.min(r,w/2,h/2);this.beginPath();this.moveTo(x+q,y);this.arcTo(x+w,y,x+w,y+h,q);this.arcTo(x+w,y+h,x,y+h,q);this.arcTo(x,y+h,x,y,q);this.arcTo(x,y,x+w,y,q);this.closePath();return this}}
const E={
 home:$("home"),work:$("workspace"),video:$("video"),photo:$("photo"),canvas:$("hud"),
 camera:$("cameraBtn"),retry:$("retryBtn"),fastBtn:$("fastBtn"),diagnosticsBtn:$("diagnosticsBtn"),imageBtn:$("imageBtn"),file:$("fileInput"),
 bootTitle:$("bootTitle"),bootMsg:$("bootMessage"),bootSubstate:$("bootSubstate"),bootBudget:$("bootBudget"),elapsed:$("elapsed"),bootLed:$("bootLed"),
 modelMeta:$("modelMeta"),backendMeta:$("backendMeta"),steps:$("bootSteps"),
 clock:$("clock"),displayFps:$("displayFps"),inferFps:$("inferFps"),latency:$("latency"),
 engine:$("engineState"),viewMode:$("viewMode"),sourceSize:$("sourceSize"),backendReadout:$("backendReadout"),
 tracked:$("trackedList"),trackCount:$("trackCount"),focusName:$("focusName"),focusDesc:$("focusDescription"),
 focusCategory:$("focusCategory"),focusConfidence:$("focusConfidence"),focusDistance:$("focusDistance"),deviceMini:$("deviceMini"),
 pause:$("pauseBtn"),flip:$("flipBtn"),labels:$("labelsBtn"),capture:$("captureBtn"),
 fullscreen:$("fullscreenBtn"),importBtn:$("importBtn"),homeBtn:$("homeBtn"),deepBtn:$("deepBtn"),openDeepBtn:$("openDeepBtn"),deepLaunch:$("deepLaunch"),deepCancel:$("deepCancel"),deepQuery:$("deepQuery"),deepProgressWrap:$("deepProgressWrap"),deepBar:$("deepBar"),deepStatus:$("deepStatus"),deepCount:$("deepCount"),
 threshold:$("threshold"),thresholdText:$("thresholdText"),thresholdMini:$("thresholdMini"),
 quality:$("quality"),qualityNote:$("qualityNote"),toast:$("toast"),
 layer:$("modalLayer"),objectSearch:$("objectSearch"),objectResults:$("objectResults"),
 deviceResults:$("deviceResults"),historyStats:$("historyStats"),historyResults:$("historyResults"),
 clearHistory:$("clearHistory"),learnDevice:$("learnDevice"),learnCount:$("learnCount"),
 learnStatus:$("learnStatus"),learnSimilarity:$("learnSimilarity"),captureSample:$("captureSample"),
 exportLearn:$("exportLearn"),importLearn:$("importLearn"),learnFile:$("learnFile"),createLearnObject:$("createLearnObject"),learnedList:$("learnedList"),
 diagnosticsLog:$("diagnosticLog"),copyDiagnostics:$("copyDiagnostics"),clearDiagnostics:$("clearDiagnostics"),
 openDiagnosticsBtn:$("openDiagnosticsBtn"),retryMediaPipeBtn:$("retryMediaPipeBtn"),useFastModelBtn:$("useFastModelBtn"),
 upgradeBanner:$("upgradeBanner"),upgradeStatus:$("upgradeStatus"),upgradeFastWorkspaceBtn:$("upgradeFastWorkspaceBtn"),retryWorkspaceBtn:$("retryWorkspaceBtn")
};
const cfg={
 eco:{width:384,interval:33,max:12,label:"Analyse 416 px · cadence rapide 24+ ips"},
 balanced:{width:448,interval:33,max:20,label:"Analyse 512 px · cadence 24 ips visée"},
 precise:{width:576,interval:50,max:25,label:"Analyse 640 px · cadence précise"}
};
const S={
 model:null,engineType:"coco",modelName:"COCO-SSD Lite MobileNet V2",backend:"—",ready:false,loading:false,upgrading:false,upgradeCancelled:false,upgradeToken:0,forceFast:false,
 preferredEngine:(()=>{try{return localStorage.getItem("scan-engine-preference")||"auto"}catch(e){return"auto"}})(),
 stream:null,facing:"environment",running:false,paused:false,imageMode:false,labels:true,
 threshold:.45,quality:(()=>{try{const q=localStorage.getItem("scan-quality");return cfg[q]?q:"balanced"}catch(e){return "balanced"}})(),raf:0,busy:false,lastInfer:0,pauseTimer:0,
 tracks:[],nextId:1,registry:[],nextReg:1,locked:null,cameraMotionLevel:0,frameTimes:[],inferTimes:[],inferStamps:[],displayFrames:0,lastDisplay:0,
 toastTimer:0,startedAt:performance.now(),cameraReady:false,streamReleased:false,analysis:document.createElement("canvas"),
 history:(()=>{try{const h=JSON.parse(localStorage.getItem("scan-history")||"[]");return Array.isArray(h)?h:[]}catch(e){return[]}})(), lastPreds:[],sourceW:0,sourceH:0,
 cameraPending:false,bootError:false,modelStart:0,classifying:false,diagnostics:[],loadStartedAt:0,deepFrozen:false,mode:(()=>{try{return localStorage.getItem("scan-mode")||"normal"}catch(e){return "normal"}})(),deepLiveBusy:false,counter:null,deepLiveTimer:0,deepWasImage:false,deepBusy:false,deepWorker:null,deepSeq:0,
 night:(()=>{try{return localStorage.getItem("scan-night")==="1"}catch(e){return false}})(),
 alerts:(()=>{try{return localStorage.getItem("scan-alerts")!=="0"}catch(e){return true}})(),
 torch:false,riskAlerted:{},seek:null,sessionStarted:Date.now(),latencyEma:0,slowStreak:0,perfCooldownUntil:0,wasOffline:false
};
const OBJECTS=window.SCAN_OBJECTS||[],DEVICES=[...(window.SCAN_DEVICES||[])];
try{const custom=JSON.parse(localStorage.getItem("scan-custom-devices")||"[]");custom.forEach(d=>{if(d.id&&!DEVICES.some(x=>x.id===d.id))DEVICES.push(d)})}catch(e){}
const byClass=Object.fromEntries(OBJECTS.map(o=>[o.id,o]));
const fmtTime=ms=>`${String(Math.floor(ms/60000)).padStart(2,"0")}:${String(Math.floor(ms/1000)%60).padStart(2,"0")}`;
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg,error=false){E.toast.textContent=msg;E.toast.classList.toggle("error",error);E.toast.classList.add("show");clearTimeout(S.toastTimer);S.toastTimer=setTimeout(()=>E.toast.classList.remove("show"),4200)}
function bootStep(key,status){const row=E.steps.querySelector(`[data-step="${key}"]`);if(!row)return;row.classList.remove("done","active");if(status==="done")row.classList.add("done");if(status==="active")row.classList.add("active");row.querySelector("small").textContent=status==="done"?"TERMINÉ":status==="active"?"EN COURS":"EN ATTENTE"}
function diag(message,level="info",extra=""){
 const row={time:new Date().toISOString(),elapsed:Math.round(performance.now()-S.loadStartedAt),level,message:String(message),extra:String(extra||"")};
 S.diagnostics.push(row);S.diagnostics=S.diagnostics.slice(-80);
 try{localStorage.setItem("scan-diagnostics",JSON.stringify(S.diagnostics))}catch(e){}
 if(E.diagnosticsLog)renderDiagnostics();
}
function renderDiagnostics(){
 if(!E.diagnosticsLog)return;
 E.diagnosticsLog.textContent=S.diagnostics.slice(-60).map(x=>`${x.time.slice(11,19)} +${(x.elapsed/1000).toFixed(1)}s [${x.level.toUpperCase()}] ${x.message}${x.extra?" — "+x.extra:""}`).join("\n")||"Aucun événement pour le moment.";
 E.diagnosticsLog.scrollTop=E.diagnosticsLog.scrollHeight;
}
function boot(title,msg,substate="",budget=""){
 E.bootTitle.textContent=title;E.bootMsg.textContent=msg;
 if((S.upgrading||S.loading||S.bootError)&&E.upgradeBanner){
  E.upgradeBanner.classList.remove("hidden");E.upgradeStatus.textContent=substate||title;
  E.retryWorkspaceBtn.classList.toggle("hidden",!S.bootError);
  E.upgradeFastWorkspaceBtn.classList.toggle("hidden",S.bootError);
 }else if(E.upgradeBanner)E.upgradeBanner.classList.add("hidden");
 if(E.bootSubstate)E.bootSubstate.textContent=substate||title;
 if(E.bootBudget)E.bootBudget.textContent=budget;
 diag(substate||title,"info",budget);
}
function bootStep(key,status){const row=E.steps.querySelector(`[data-step="${key}"]`);if(!row)return;row.classList.remove("done","active");if(status==="done")row.classList.add("done");if(status==="active")row.classList.add("active");row.querySelector("small").textContent=status==="done"?"TERMINÉ":status==="active"?"EN COURS":"EN ATTENTE"}
function addScript(url,timeoutMs=4200){
 return new Promise((resolve,reject)=>{
  const s=document.createElement("script");let settled=false;
  const timer=setTimeout(()=>{if(settled)return;settled=true;s.remove();reject(new Error("Délai CDN dépassé ("+timeoutMs+" ms) : "+url))},timeoutMs);
  s.src=url;s.async=true;s.onload=()=>{if(settled)return;settled=true;clearTimeout(timer);resolve(url)};
  s.onerror=()=>{if(settled)return;settled=true;clearTimeout(timer);s.remove();reject(new Error("CDN inaccessible : "+url))};
  document.head.appendChild(s);
 });
}
function withTimeout(promise,ms,message){let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),ms)})]).finally(()=>clearTimeout(timer))}
async function loadAny(urls,globalName,perCdnMs=4200){
 if(window[globalName])return "déjà chargé";let last;
 for(const url of urls){
  try{const loaded=await addScript(url,perCdnMs);if(window[globalName])return loaded;throw new Error("Bibliothèque non exposée après chargement")}
  catch(e){last=e;diag("CDN échoué","warning",e.message);if(E.bootSubstate)E.bootSubstate.textContent="CDN de secours pour "+globalName+"…"}
 }
 throw last||new Error("CDN indisponible");
}
const CDN={
 tf:["lib/tf.min.js","https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js","https://unpkg.com/@tensorflow/tfjs@4.22.0/dist/tf.min.js"],
 coco:["lib/coco-ssd.min.js","https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js","https://unpkg.com/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js"],
 wasm:["https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-backend-wasm@4.22.0/dist/tf-backend-wasm.min.js","https://unpkg.com/@tensorflow/tfjs-backend-wasm@4.22.0/dist/tf-backend-wasm.min.js"],
 mobile:["lib/mobilenet.min.js","https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js","https://unpkg.com/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js"]
};
async function chooseFastBackend(){
 boot("Préparation du moteur TensorFlow.js","TensorFlow.js sélectionne automatiquement le backend pris en charge par ce navigateur (WebGL si disponible, sinon CPU).","Initialisation du backend automatique…","BUDGET BACKEND : 8 S");
 await withTimeout(tf.ready(),8000,"Le backend TensorFlow.js n'a pas répondu en 8 secondes.");
 const backend=tf.getBackend();
 if(!backend)throw new Error("TensorFlow.js n'a annoncé aucun backend actif.");
 return backend.toUpperCase();
}
function rememberEngine(engine){S.preferredEngine=engine;try{localStorage.setItem("scan-engine-preference",engine)}catch(e){}}
function setFastReady(model,backend){
 S.model=model;S.engineType="coco";S.modelName="COCO-SSD Lite MobileNet V2";S.backend=backend;S.ready=true;S.bootError=false;
 E.bootLed.classList.add("ready");E.camera.disabled=false;E.modelMeta.textContent="Modèle : "+S.modelName;E.backendMeta.textContent="Backend : "+backend;E.backendReadout.textContent=backend.toUpperCase();
 E.bootTitle.textContent="Détection prête";E.engine.textContent="IA PRÊTE";E.retry.classList.add("hidden");E.fastBtn.classList.add("hidden");E.upgradeBanner.classList.add("hidden");E.camera.textContent="⌁  ACTIVER LA CAMÉRA";
 bootStep("libs","done");bootStep("model","done");bootStep("backend","done");bootStep("warm","done");
 boot("Moteur rapide opérationnel","La détection peut commencer. MediaPipe sera testé séparément en arrière-plan, sans bloquer la caméra.","COCO-SSD Lite prêt · caméra disponible","MODÈLE RAPIDE ACTIF");
 if(S.imageMode){startLoop();toast("Moteur prêt : analyse de l'image importée démarrée.")}
 else if(S.cameraPending&&S.stream){S.cameraPending=false;startLoop();toast("Caméra et moteur rapide prêts.")}
}
async function loadFastModel(){
 if(S.ready)return true;if(S.loading)return false;
 const started=performance.now();S.loadStartedAt=started;S.modelStart=started;S.loading=true;S.bootError=false;
 E.retry.classList.add("hidden");E.fastBtn.classList.remove("hidden");E.fastBtn.textContent="⚡ PASSER AU MODÈLE RAPIDE";E.camera.disabled=false;
 ["libs","model","backend","warm"].forEach(k=>bootStep(k,"wait"));bootStep("libs","active");
 boot("Chargement du modèle rapide","TensorFlow.js et COCO-SSD sont hébergés directement sur ce site (plus de CDN bloqué), avec repli CDN si besoin.","Bibliothèques TFJS + COCO-SSD…","BUDGET CDN : 32 S MAX");
 diag("Démarrage du modèle rapide");
 try{
  await withTimeout((async()=>{await loadAny(CDN.tf,"tf",15000);await loadAny(CDN.coco,"cocoSsd",15000)})(),32000,"Les bibliothèques n'ont pas répondu (budget 32 s).");
  bootStep("libs","done");bootStep("backend","active");
  const backend=await chooseFastBackend();bootStep("backend","done");bootStep("model","active");
  boot("Téléchargement COCO-SSD Lite","Le modèle pèse environ 18,6 Mo : sur mobile, le premier téléchargement peut prendre une minute. Laisse cet onglet ouvert, en Wi-Fi si possible ; ensuite le navigateur le garde en cache. La caméra reste utilisable pendant ce temps.","Téléchargement des poids COCO-SSD (18,6 Mo)…","PREMIER TÉLÉCHARGEMENT : JUSQU'À ~2 MIN");
  let model=null,lastModelError=null;
  for(let attempt=1;attempt<=2&&!model;attempt++){
   const dlStart=performance.now();
   const progressTimer=setInterval(()=>{const sec=Math.round((performance.now()-dlStart)/1000);if(E.bootSubstate)E.bootSubstate.textContent=`Téléchargement des poids COCO-SSD (18,6 Mo)… ${sec} s écoulées (essai ${attempt}/2)`},1000);
   const modelPromise=attempt===1?cocoSsd.load({base:"lite_mobilenet_v2",modelUrl:"models/ssdlite/model.json"}):cocoSsd.load({base:"lite_mobilenet_v2"});
   try{model=await withTimeout(modelPromise,90000,"Le modèle COCO-SSD Lite n'a pas répondu dans le budget de 90 s.")}
   catch(e){lastModelError=e;diag("Téléchargement modèle lent/échoué","warning",`essai ${attempt} : `+e.message);if(attempt===1&&E.bootSubstate)E.bootSubstate.textContent="Premier essai trop lent : nouvel essai, le cache du navigateur aide…"}
   finally{clearInterval(progressTimer)}
  }
  if(!model)throw lastModelError||new Error("Modèle COCO-SSD indisponible");
  bootStep("model","done");bootStep("warm","active");
  boot("Échauffement du modèle rapide","Première inférence de contrôle sur une image vide. La caméra peut être préparée en parallèle.","Inférence de préparation…","BUDGET ÉCHAUFFEMENT : 15 S");
  await withTimeout(model.detect(document.createElement("canvas"),5,.05),15000,"L'échauffement COCO-SSD dépasse 15 secondes.");
  bootStep("warm","done");setFastReady(model,backend);diag("COCO-SSD prêt","success",`${(performance.now()-started).toFixed(0)} ms · ${backend}`);
  S.loading=false;diag("MediaPipe non lancé automatiquement (évite un second gros téléchargement) ; essai manuel possible dans les réglages");return true;
 }catch(err){
  S.loading=false;S.ready=false;S.bootError=true;E.bootLed.classList.remove("ready");E.engine.textContent="IA INDISPONIBLE";
  E.retry.classList.remove("hidden");E.fastBtn.classList.add("hidden");E.camera.disabled=false;
  boot("Chargement interrompu","Le modèle rapide n'a pas pu démarrer. Cause probable : réseau/CDN bloqué, téléchargement interrompu ou mémoire insuffisante. Réessayez en Wi-Fi, désactivez un bloqueur de contenu ou importez une image après réussite du chargement.","Échec du modèle rapide · action requise","BUDGET INITIAL ÉPUISÉ");
  diag("Échec du modèle rapide","error",err.message);toast(friendlyModelError(err),true);return false;
 }
}
async function startMediaPipeUpgrade(manual=false){
 if(!S.ready||S.upgrading)return;if(S.preferredEngine==="coco"&&!manual&&!S.forceFast){diag("MediaPipe ignoré : préférence locale COCO-SSD");return}
 const token=++S.upgradeToken;S.loadStartedAt=performance.now();S.upgrading=true;S.upgradeCancelled=false;
 E.upgradeBanner.classList.remove("hidden");E.upgradeStatus.textContent="Démarrage de l'amélioration MediaPipe…";
 E.fastBtn.classList.remove("hidden");E.fastBtn.textContent="⚡ PASSER AU MODÈLE RAPIDE";
 const active=()=>token===S.upgradeToken&&!S.upgradeCancelled;
 const stage=(title,msg,sub,budget)=>{if(active())boot(title,msg,sub,budget)};
 const timeout=(p,ms,label)=>withTimeout(p,ms,label);let candidate=null;
 try{
  stage("Amélioration facultative","COCO-SSD continue de fonctionner. MediaPipe est testé en arrière-plan ; si une étape dépasse son petit budget, Scan Stark garde le modèle rapide.","Téléchargement du runtime MediaPipe…","BUDGET IMPORT : 4,2 S PAR CDN");
  let mp=null,last;
  for(const [i,url] of ["https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/vision_bundle.mjs","https://unpkg.com/@mediapipe/tasks-vision@0.10.22/vision_bundle.mjs"].entries()){
   if(!active())return;if(i===1)stage("Amélioration MediaPipe","Le CDN principal n'a pas répondu ; essai du CDN de secours. COCO-SSD continue de fonctionner.","Essai du CDN MediaPipe secondaire…","BUDGET : 4,2 S");
   try{mp=await timeout(import(url),4200,"Import MediaPipe trop lent (4,2 s).");break}catch(e){last=e;diag("Import MediaPipe échoué","warning",e.message)}
  }
  if(!active())return;if(!mp?.FilesetResolver||!mp?.ObjectDetector)throw last||new Error("API MediaPipe indisponible");
  stage("Amélioration MediaPipe","Chargement du runtime WebAssembly. Le modèle rapide reste utilisable pendant cette opération.","Initialisation du runtime WASM…","BUDGET WASM : 4,2 S PAR CDN");
  let vision,wasmError;
  for(const [i,base] of ["https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm","https://unpkg.com/@mediapipe/tasks-vision@0.10.22/wasm"].entries()){
   if(!active())return;if(i===1)stage("Amélioration MediaPipe","Le runtime du CDN principal n'a pas répondu ; essai du second CDN. Le détecteur rapide reste actif.","Essai du runtime WASM secondaire…","BUDGET : 4,2 S");
   try{vision=await timeout(mp.FilesetResolver.forVisionTasks(base),4200,"Runtime WASM trop lent (4,2 s).");break}catch(e){wasmError=e;diag("Runtime WASM non prêt","warning",e.message)}
  }
  if(!active())return;if(!vision)throw wasmError||new Error("Runtime WASM introuvable");
  stage("Initialisation du détecteur","Essai du délégué GPU sur un budget court. Si nécessaire, un seul repli CPU est tenté. COCO-SSD reste actif.","Initialisation GPU…","BUDGET GPU : 5,2 S");
  const modelGpu="https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite";
  const modelCpu="https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float32/1/efficientdet_lite0.tflite";
  let mediaPipeBackend="GPU MediaPipe";
  const gpuPromise=mp.ObjectDetector.createFromOptions(vision,{baseOptions:{modelAssetPath:modelGpu,delegate:"GPU"},runningMode:"VIDEO",scoreThreshold:.08,maxResults:25});
  try{candidate=await timeout(gpuPromise,5200,"Initialisation GPU MediaPipe trop lente (5,2 s).")}
  catch(gpuError){
   gpuPromise.then(d=>d.close?.()).catch(()=>{});if(!active())return;
   stage("GPU indisponible","Le délégué GPU n'a pas répondu. Un seul essai CPU/WebAssembly court est tenté ; COCO-SSD reste actif.","Passage au modèle rapide si CPU trop lent…","BUDGET CPU : 4,5 S");
   mediaPipeBackend="CPU / WASM MediaPipe";
   const cpuPromise=mp.ObjectDetector.createFromOptions(vision,{baseOptions:{modelAssetPath:modelCpu},runningMode:"VIDEO",scoreThreshold:.08,maxResults:25});
   try{candidate=await timeout(cpuPromise,4500,"Initialisation CPU MediaPipe trop lente (4,5 s).")}
   catch(cpuError){cpuPromise.then(d=>d.close?.()).catch(()=>{});throw new Error("GPU et CPU MediaPipe indisponibles : "+cpuError.message)}
  }
  if(!active()){candidate.close?.();candidate=null;return}
  stage("Vérification MediaPipe","Une inférence de contrôle vérifie le nouveau détecteur avant toute bascule.","Test d'inférence…","BUDGET TEST : 2,2 S");
  await timeout((async()=>{await candidate.setOptions({runningMode:"IMAGE"});candidate.detect(document.createElement("canvas"));await candidate.setOptions({runningMode:"VIDEO"})})(),2200,"Le test MediaPipe n'a pas répondu en 2,2 s.");
  if(!active()){candidate.close?.();candidate=null;return}
  const old=S.model;S.model=candidate;candidate=null;S.engineType="mediapipe";S.modelName="MediaPipe EfficientDet-Lite0";S.backend=mediaPipeBackend;
  E.modelMeta.textContent="Modèle : "+S.modelName;E.backendMeta.textContent="Backend : "+S.backend;E.backendReadout.textContent=mediaPipeBackend.startsWith("GPU")?"GPU":"CPU/WASM";
  rememberEngine("mediapipe");diag("Bascule vers MediaPipe réussie","success","COCO-SSD remplacé après test réussi");
  boot("MediaPipe opérationnel","Le modèle amélioré a passé son test. La détection continue avec MediaPipe ; vous pouvez revenir au modèle rapide dans les réglages.","MediaPipe actif · mise à niveau terminée","MOTEUR PRÉFÉRÉ MÉMORISÉ");
  if(old&&old!==S.model)old.dispose?.();
 }catch(err){
  if(candidate)candidate.close?.();diag("MediaPipe abandonné · modèle rapide conservé","warning",err.message);rememberEngine("coco");
  stage("Modèle rapide conservé","MediaPipe n'a pas répondu dans son budget ou n'est pas compatible avec ce navigateur. La détection COCO-SSD continue sans interruption. Vous pourrez réessayer depuis les réglages.","Retour au modèle rapide","COCO-SSD PRÉFÉRÉ POUR CET APPAREIL");
  if(S.engineType!=="coco"&&S.model){S.model.close?.();S.engineType="coco"}toast("MediaPipe indisponible : le modèle rapide reste actif.");
  }finally{if(token===S.upgradeToken){S.upgrading=false;E.fastBtn.classList.add("hidden");E.upgradeBanner.classList.add("hidden")}}
}
function cancelUpgradeToFast(){
 if(S.loading){S.forceFast=true;toast("Le modèle rapide est déjà en cours de chargement.");return}
 S.forceFast=true;S.upgradeCancelled=true;S.upgradeToken++;S.upgrading=false;
 if(S.engineType==="mediapipe"&&S.model){try{S.model.close?.()}catch(e){}S.model=null;S.ready=false;S.engineType="coco"}
 E.fastBtn.classList.add("hidden");E.upgradeBanner.classList.add("hidden");rememberEngine("coco");
 if(S.ready&&S.engineType==="coco"){boot("Modèle rapide conservé","COCO-SSD reste actif. MediaPipe ne sera pas retenté automatiquement sur cet appareil.","COCO-SSD actif","PRÉFÉRENCE MÉMORISÉE");toast("Modèle rapide conservé.")}
 else loadFastModel();
}
function loadModel(){return loadFastModel()}
function friendlyModelError(err){if(!navigator.onLine)return "Tu es hors ligne et le modèle n'est pas encore en cache sur cet appareil. Reconnecte-toi en Wi-Fi, puis touche « Réessayer le chargement » (premier téléchargement ≈ 19 Mo).";return "Le moteur IA n'a pas pu démarrer : "+(err?.message||"erreur réseau ou navigateur")+". Vérifie le Wi-Fi, désactive temporairement un bloqueur de contenu, puis touche « Réessayer le chargement ». Astuce : Menu → Aide & commandes."}
function tickClock(){E.clock.textContent=new Date().toLocaleTimeString("fr-FR",{hour12:false});E.elapsed.textContent=fmtTime(performance.now()-((S.loading||S.upgrading)?S.loadStartedAt:S.startedAt))}
setInterval(tickClock,500);tickClock();

function renderDevices(){
 E.deviceMini.innerHTML=DEVICES.slice(0,4).map(d=>`<div class="device-mini-row"><span>${esc(d.icon)}</span><b>${esc(d.name)}</b><small>À CONNECTER</small></div>`).join("");
 E.deviceResults.innerHTML=DEVICES.map(d=>`<div class="db-row"><span class="db-icon">${esc(d.icon)}</span><div class="db-copy"><b>${esc(d.name)}</b><small>${esc(d.type)} · Classe attendue : ${esc(d.expectedClass)}</small><p>Mots-clés : ${esc(d.keywords.join(", "))} · Apprentissage : <span data-count="${d.id}">0</span> échantillon</p></div><span class="db-status">À CONNECTER</span></div>`).join("");
 E.learnDevice.innerHTML=DEVICES.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join("");
}
function openModal(id){E.layer.classList.remove("hidden");document.querySelectorAll(".modal").forEach(m=>m.classList.add("hidden"));$(id).classList.remove("hidden");if(id==="historyModal")renderHistory();if(id==="learnModal"||id==="devicesModal")refreshLearned();if(id==="databaseModal")renderObjectDB(E.objectSearch.value);if(id==="reportModal")renderReport();if(id==="inventoryModal")renderInventories()}
function closeModal(){E.layer.classList.add("hidden");document.querySelectorAll(".modal").forEach(m=>m.classList.add("hidden"))}
document.querySelectorAll(".close-modal").forEach(b=>b.addEventListener("click",closeModal));
E.layer.addEventListener("click",e=>{if(e.target===E.layer)closeModal()});
document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.open)));
$("openDevices").addEventListener("click",()=>openModal("devicesModal"));
$("menuBtn").addEventListener("click",()=>openModal("menuModal"));
$("menuDeepBtn").addEventListener("click",()=>openModal("analyseModal"));
$("objectsChip").addEventListener("click",()=>document.body.classList.toggle("show-tracked"));

function renderObjectDB(query=""){
 const q=query.trim().toLocaleLowerCase("fr");const rows=OBJECTS.filter(o=>!q||[o.name,o.id,o.category,o.description,...o.synonyms].join(" ").toLocaleLowerCase("fr").includes(q));
 E.objectResults.innerHTML=rows.map(o=>`<div class="db-row"><span class="db-icon">${esc(o.icon)}</span><div class="db-copy"><b>${esc(o.name)}</b><small>${esc(o.category)} · ${esc(o.id)}</small><p>${esc(o.description)}</p></div><span class="db-status">${o.connected?"APPAREIL":"OBJET"}</span></div>`).join("")||'<p class="modal-intro">Aucun objet trouvé dans la base.</p>';
}
E.objectSearch.addEventListener("input",()=>renderObjectDB(E.objectSearch.value));
function logDetection(t){const obj=byClass[t.cls];const row={time:Date.now(),name:obj?.name||t.cls,cls:t.cls,score:Math.round(t.score*100)};const last=S.history[0];if(last&&last.cls===row.cls&&Date.now()-last.time<5000)return;S.history.unshift(row);S.history=S.history.slice(0,250);try{localStorage.setItem("scan-history",JSON.stringify(S.history))}catch(e){}}
function renderHistory(){
 const today=new Date().toDateString(),todayRows=S.history.filter(x=>new Date(x.time).toDateString()===today);
 const unique=new Set(S.history.map(x=>x.cls)).size;
 E.historyStats.innerHTML=`<div class="stat"><b>${S.history.length}</b><small>DÉTECTIONS JOURNALISÉES</small></div><div class="stat"><b>${unique}</b><small>CLASSES DISTINCTES</small></div><div class="stat"><b>${todayRows.length}</b><small>AUJOURD'HUI</small></div>`;
 E.historyResults.innerHTML=S.history.slice(0,70).map(x=>`<div class="history-row"><span>${esc(x.name)} <small>${x.score}%</small></span><small>${new Date(x.time).toLocaleString("fr-FR")}</small></div>`).join("")||'<p class="modal-intro">Aucune détection enregistrée pour le moment.</p>';
}
E.clearHistory.addEventListener("click",()=>{S.history=[];localStorage.removeItem("scan-history");renderHistory();toast("Historique local effacé.");window.ScanStarkSync?.push()});

function showWorkspace(mode){E.home.classList.add("hidden");E.work.classList.remove("hidden");E.viewMode.textContent=mode;resizeCanvas();renderDevices();
 try{if(!localStorage.getItem("scan-help-seen")){localStorage.setItem("scan-help-seen","1");setTimeout(()=>toast("Astuce : bouton VOIX puis « aide » pour toutes les commandes, ou Menu → Aide."),1200)}}catch(e){}}
async function startCamera(){
 if(!navigator.mediaDevices?.getUserMedia){toast("Caméra indisponible dans ce navigateur. Utilisez HTTPS sur Safari récent ou importez une image.",true);return}
 stopStream();S.tracks=[];S.locked=null;S.imageMode=false;E.photo.classList.add("hidden");E.video.classList.remove("hidden");
 try{
  const cameraRequest=navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:S.facing},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:60,max:60}}});
  try{S.stream=await withTimeout(cameraRequest,25000,"La demande caméra n'a pas répondu. Vérifiez l'autorisation Safari puis réessayez.")}
  catch(cameraError){cameraRequest.then(stream=>stream.getTracks().forEach(track=>track.stop())).catch(()=>{});throw cameraError}
  E.video.srcObject=S.stream;await E.video.play();S.cameraReady=true;S.cameraPending=!S.ready;bootStep("camera","done");
  S.sourceW=E.video.videoWidth;S.sourceH=E.video.videoHeight;E.sourceSize.textContent=`${S.sourceW} × ${S.sourceH}`;
  showWorkspace(S.ready?"CAMÉRA ACTIVE":"CAMÉRA PRÊTE · IA EN CHARGEMENT");S.paused=false;E.pause.innerHTML="<b>Ⅱ</b><small>PAUSE</small>";
  if(S.ready)startLoop();else toast("Caméra prête. La détection commencera dès que le modèle sera chargé.");
 }catch(err){
  let msg="Impossible d'ouvrir la caméra. Vérifiez les autorisations du navigateur.";
  if(err.name==="NotAllowedError"||err.name==="PermissionDeniedError")msg="Accès caméra refusé. Autorisez la caméra pour ce site dans les réglages de Safari, puis réessayez.";
  else if(err.name==="NotFoundError")msg="Aucune caméra détectée. Connectez une webcam ou utilisez une image.";
  else if(err.name==="NotReadableError")msg="La caméra est utilisée par une autre application. Fermez-la puis réessayez.";
  else if(err.name==="OverconstrainedError")msg="Cette caméra ne supporte pas le format demandé. Réessaie, ou change de caméra dans le menu.";
  else if(err.name==="AbortError")msg="Ouverture caméra interrompue. Réessaie dans quelques secondes.";
  else if(!isSecureContext)msg="La caméra nécessite HTTPS ou localhost. Ouvrez la version GitHub Pages sécurisée.";
  toast(msg,true);S.cameraPending=false;
 }
}
function stopStream(){if(S.stream){S.stream.getTracks().forEach(t=>t.stop());S.stream=null}E.video.srcObject=null;S.cameraReady=false}
function stopLoop(){S.running=false;if(S.raf)cancelAnimationFrame(S.raf);S.raf=0}
function sourceElement(){return S.imageMode?E.photo:E.video}
function startLoop(){stopLoop();S.running=true;const frame=now=>{
 if(!S.running)return;S.raf=requestAnimationFrame(frame);S.displayFrames++;
 if(S.lastDisplay&&now-S.lastDisplay>0){S.fpsEma=S.fpsEma?S.fpsEma*.9+(1000/(now-S.lastDisplay))*.1:1000/(now-S.lastDisplay);if(!S.fpsDomAt||now-S.fpsDomAt>300){S.fpsDomAt=now;E.displayFps.textContent=S.fpsEma.toFixed(0)}}S.lastDisplay=now;
 flowTrack(now);draw(now);
 if(S.paused||S.deepFrozen||S.busy||!S.model||(!S.imageMode&&E.video.readyState<2))return;
 const q=cfg[S.quality];if(now-S.lastInfer<q.interval)return;
 S.busy=true;S.lastInfer=now;const t0=performance.now();
 (async()=>{try{
  const source=sourceElement(),w=S.imageMode?E.photo.naturalWidth:E.video.videoWidth,h=S.imageMode?E.photo.naturalHeight:E.video.videoHeight;
  if(!w||!h)return;S.sourceW=w;S.sourceH=h;
  const scale=Math.min(1,q.width/w),aw=Math.max(1,Math.round(w*scale)),ah=Math.max(1,Math.round(h*scale));
  S.analysis.width=aw;S.analysis.height=ah;S.analysis.getContext("2d",{willReadFrequently:true}).drawImage(source,0,0,aw,ah);
  let mapped=[];
  if(S.engineType==="mediapipe"){
   const result=S.imageMode?(await S.model.setOptions({runningMode:"IMAGE"}),S.model.detect(S.analysis)):(S.model.detectForVideo(S.analysis,Math.max(performance.now(),S.lastInfer+1)));
   if(S.imageMode)await S.model.setOptions({runningMode:"VIDEO"});
   mapped=(result.detections||[]).map(d=>{const b=d.boundingBox,c=d.categories?.[0]||{};return{class:c.categoryName||"objet",score:c.score||0,bbox:[b.originX/scale,b.originY/scale,b.width/scale,b.height/scale]}})
  }else{
   const pred=await S.model.detect(S.analysis,q.max,Math.max(.05,S.threshold*.62));
   mapped=pred.map(p=>({class:p.class,score:p.score,bbox:[p.bbox[0]/scale,p.bbox[1]/scale,p.bbox[2]/scale,p.bbox[3]/scale]}));
  }
  const clean=nonMaxSuppression(mapped,.52).filter(p=>p.score>=S.threshold);
  const t1=performance.now(),duration=t1-t0;S.inferStamps.push(t1);S.inferStamps=S.inferStamps.filter(ts=>t1-ts<2000);
  E.inferFps.textContent=(S.inferStamps.length/2).toFixed(1);E.latency.textContent=duration.toFixed(0)+" ms";
  S.latencyEma=S.latencyEma?S.latencyEma*.8+duration*.2:duration;
  if(S.latencyEma>cfg[S.quality].interval*1.7)S.slowStreak++;else S.slowStreak=0;
  if(S.slowStreak>=10&&S.quality!=="eco"&&Date.now()>S.perfCooldownUntil){
   S.slowStreak=0;S.perfCooldownUntil=Date.now()+120000;
   S.quality=S.quality==="precise"?"balanced":"eco";E.quality.value=S.quality;E.qualityNote.textContent=cfg[S.quality].label;
   diag("Qualité abaissée automatiquement (latence "+Math.round(S.latencyEma)+" ms)","warning",S.quality);
   toast("Pour rester fluide, qualité passée en "+(S.quality==="eco"?"Éco":"Équilibré")+". Modifiable dans Réglages.");
  }
  updateTracks(clean,t1);S.lastPreds=clean;
  if(window.mobilenet && S.tracks.some(t=>!t.learnCheckAt||Date.now()-t.learnCheckAt>2600))classifyVisibleTracks();
  if(!S.listDomAt||performance.now()-S.listDomAt>250){S.listDomAt=performance.now();renderTrackList();updateFocus()}const nTr=S.tracks.filter(t=>t.alpha>.18).length;E.trackCount.textContent=String(nTr).padStart(2,"0");$("objectsChipCount").textContent=nTr;
 }catch(err){console.warn("Détection",err)}finally{S.busy=false}})();
 };S.raf=requestAnimationFrame(frame)}
function iou(a,b){const x1=Math.max(a[0],b[0]),y1=Math.max(a[1],b[1]),x2=Math.min(a[0]+a[2],b[0]+b[2]),y2=Math.min(a[1]+a[3],b[1]+b[3]);const inter=Math.max(0,x2-x1)*Math.max(0,y2-y1),u=a[2]*a[3]+b[2]*b[3]-inter;return u?inter/u:0}
function nonMaxSuppression(arr,threshold){const sorted=arr.slice().sort((a,b)=>b.score-a.score),out=[];while(sorted.length){const best=sorted.shift();out.push(best);for(let i=sorted.length-1;i>=0;i--)if(sorted[i].class===best.class&&iou(sorted[i].bbox,best.bbox)>threshold)sorted.splice(i,1)}return out}

/* ===== V9 : distance estimée, alertes risque, mode nuit ===== */
/* Taille réelle typique (mètres) et dimension utilisée : h = hauteur, w = largeur.
   Distance = taille / (2 · tan(FOV/2) · fraction du cadre). FOV long côté ≈ 70°
   (caméra arrière typique). Estimation indicative, pas une mesure. */
const REAL_SIZE={
"person":[1.7,"h"],"bicycle":[1.7,"w"],"car":[1.5,"h"],"motorcycle":[1.1,"h"],"bus":[3,"h"],
"truck":[3.2,"h"],"boat":[2,"h"],"bench":[1.8,"w"],"cat":[.3,"h"],"dog":[.55,"h"],"horse":[1.6,"h"],
"backpack":[.45,"h"],"umbrella":[1,"w"],"handbag":[.3,"h"],"suitcase":[.65,"h"],"bottle":[.23,"h"],
"wine glass":[.2,"h"],"cup":[.1,"h"],"knife":[.25,"w"],"chair":[.9,"h"],"couch":[.85,"h"],
"potted plant":[.5,"h"],"bed":[2.1,"w"],"dining table":[1.4,"w"],"toilet":[.75,"h"],"tv":[1.23,"w"],
"laptop":[.36,"w"],"mouse":[.1,"w"],"remote":[.16,"h"],"keyboard":[.45,"w"],"cell phone":[.16,"h"],
"microwave":[.5,"w"],"oven":[.6,"w"],"toaster":[.28,"w"],"sink":[.6,"w"],"refrigerator":[1.8,"h"],
"book":[.25,"h"],"clock":[.3,"h"],"vase":[.3,"h"],"scissors":[.2,"w"],"teddy bear":[.4,"h"],
"hair drier":[.25,"w"],"toothbrush":[.19,"w"],"sports ball":[.22,"h"],"skateboard":[.8,"w"],
"tennis racket":[.68,"h"],"banana":[.18,"w"],"apple":[.08,"h"],"orange":[.08,"h"],"cake":[.25,"w"],
"gaming controller":[.16,"w"],"game console":[.39,"h"],"virtual reality headset":[.2,"w"],
"headphones":[.2,"h"],"smartwatch":[.045,"h"],"computer monitor":[.55,"w"],
"desktop computer tower":[.45,"h"],"laptop computer":[.36,"w"],"computer keyboard":[.45,"w"],
"computer mouse":[.1,"w"],"smartphone":[.16,"h"],"tablet computer":[.25,"h"],"printer":[.42,"w"],
"speaker":[.25,"h"],"steering wheel":[.35,"h"],"lamp":[.5,"h"],"mirror":[.8,"h"],"door":[2.05,"h"],
"gaming chair":[1.25,"h"],"desk":[1.4,"w"],"wardrobe":[2,"h"],"guitar":[1,"h"],"piano":[1.5,"w"],
"coffee machine":[.35,"h"],"washing machine":[.85,"h"],"vacuum cleaner":[1.1,"h"],"ladder":[2,"h"],
"helmet":[.28,"h"],"soccer ball":[.22,"h"],"tree":[6,"h"],"building":[15,"h"],"tent":[1.4,"h"]
};
function trackKey(t){return t.cls&&t.cls.startsWith("deep:")?t.cls.slice(5):t.cls}
function estimateDistance(t){
 const spec=REAL_SIZE[trackKey(t)],W=S.sourceW,H=S.sourceH;
 if(!spec||!W||!H)return null;
 const tanLong=Math.tan(70*Math.PI/360); // tan(35°)
 let frac,tanHalf;
 if(spec[1]==="h"){frac=t.box[3]/H;tanHalf=H>=W?tanLong:tanLong*H/W}
 else{frac=t.box[2]/W;tanHalf=W>=H?tanLong:tanLong*W/H}
 if(!(frac>.008))return null;
 const d=spec[0]/(2*tanHalf*frac);
 return Math.max(.15,Math.min(80,d));
}
function fmtDist(d){
 if(d==null||!isFinite(d))return "";
 if(d<1)return Math.round(d*100)+" cm";
 if(d<10)return d.toFixed(1).replace(".",",")+" m";
 return Math.round(d)+" m";
}
function distOf(t){return t.dist!=null?t.dist:estimateDistance(t)}
const RISK={"knife":"objet tranchant","scissors":"objet tranchant","oven":"surface possiblement chaude",
"toaster":"surface possiblement chaude","hair drier":"appareil chauffant","microwave":"appareil chauffant"};
function riskOf(t){
 const r=RISK[trackKey(t)];if(!r)return null;
 return t.score>=(t.deepName?.15:.5)?r:null;
}
function checkRiskAlerts(){
 const bar=$("alertBar");if(!bar)return;
 if(!S.alerts){bar.classList.add("hidden");return}
 const risky=S.tracks.filter(t=>t.alpha>.18&&riskOf(t)).sort((a,b)=>b.score-a.score);
 if(!risky.length){bar.classList.add("hidden");return}
 const t=risky[0],d=fmtDist(distOf(t));
 bar.textContent="⚠ Attention : "+trackName(t)+" #"+(t.reg||t.id)+" ("+riskOf(t)+")"+(d?" à ≈ "+d:"");
 bar.classList.remove("hidden");
 const now=Date.now(),key=t.reg||t.id;
 if(!S.riskAlerted[key]||now-S.riskAlerted[key]>30000){
  S.riskAlerted[key]=now;
  toast("⚠ "+trackName(t)+" repéré : "+riskOf(t)+".");
  try{navigator.vibrate&&navigator.vibrate(70)}catch(e){}
 }
}
function applyNight(){
 document.body.classList.toggle("night",S.night);
 const b=$("nightBtn");if(b)b.textContent=S.night?"☀　Mode jour (contraste normal)":"🌙　Mode nuit / contraste";
 try{localStorage.setItem("scan-night",S.night?"1":"0")}catch(e){}
}
function applyAlerts(){
 const b=$("alertsBtn");if(b)b.textContent=S.alerts?"⚠　Alertes objets à risque : activées":"⚠　Alertes objets à risque : coupées";
 try{localStorage.setItem("scan-alerts",S.alerts?"1":"0")}catch(e){}
 if(!S.alerts)$("alertBar")?.classList.add("hidden");
}
async function toggleTorch(){
 const track=S.stream&&S.stream.getVideoTracks()[0];
 const caps=track&&track.getCapabilities?track.getCapabilities():null;
 if(!caps||!caps.torch){toast("Lampe torche non accessible depuis ce navigateur (limite iOS Safari). Le mode nuit renforce le contraste.",true);return}
 try{await track.applyConstraints({advanced:[{torch:!S.torch}]});S.torch=!S.torch;toast("Lampe torche "+(S.torch?"allumée":"éteinte")+".")}
 catch(e){toast("Lampe torche refusée par le navigateur.",true)}
}
$("nightBtn").addEventListener("click",()=>{S.night=!S.night;applyNight();closeModal();toast(S.night?"Mode nuit : contraste renforcé, HUD ambré.":"Mode jour : contraste normal.")});
$("torchBtn").addEventListener("click",()=>{closeModal();toggleTorch()});
$("alertsBtn").addEventListener("click",()=>{S.alerts=!S.alerts;applyAlerts();toast("Alertes objets à risque "+(S.alerts?"activées":"coupées")+".")});
applyNight();applyAlerts();
function updateTracks(preds,now){
 S.tracks.forEach(t=>t.matched=false);
 const assignments=[];
 for(const p of preds){
  let best=null,bs=0;
  for(const t of S.tracks){if(t.matched||t.cls!==p.class)continue;const pdt=Math.min(.35,Math.max(0,(now-t.seen)/1000)),pb=t.box.map((v,i)=>v+(t.velocity?.[i]||0)*pdt);const overlap=iou(pb,p.bbox),dist=Math.hypot((pb[0]+pb[2]/2)-(p.bbox[0]+p.bbox[2]/2),(pb[1]+pb[3]/2)-(p.bbox[1]+p.bbox[3]/2));const metric=overlap+(dist<Math.max(t.box[2],t.box[3])*.55?.18:0);if(metric>bs){bs=metric;best=t}}
  if(best&&bs>.13){const dt=Math.max(.03,(now-best.seen)/1000),old=best.box.slice(),motion=p.bbox.map((v,i)=>v-old[i]);const rawVel=motion.map(v=>Math.max(-900,Math.min(900,v/dt)));best.velocity=best.velocity?best.velocity.map((v,i)=>v*.55+rawVel[i]*.45):rawVel;const cameraMotion=Math.hypot(best.velocity[0],best.velocity[1]);const alpha=Math.max(cameraMotion,S.cameraMotionLevel)>220?.68:.43;let nb=old.map((v,i)=>v*(1-alpha)+p.bbox[i]*alpha);const diag=Math.hypot(S.sourceW||1,S.sourceH||1),shift=Math.hypot((nb[0]+nb[2]/2)-(old[0]+old[2]/2),(nb[1]+nb[3]/2)-(old[1]+old[3]/2));if(shift<Math.max(2,diag*.004)&&Math.abs(nb[2]/old[2]-1)<.03&&Math.abs(nb[3]/old[3]-1)<.03)nb=old;best.box=nb;best.score=best.score*.55+p.score*.45;best.seen=now;best.missed=0;best.alpha=1;best.matched=true;const nd=estimateDistance(best);if(nd!=null)best.dist=best.dist!=null?best.dist*.6+nd*.4:nd;assignments.push(best)}
  else{const t={id:S.nextId++,cls:p.class,box:p.bbox.slice(),velocity:[0,0,0,0],score:p.score,seen:now,missed:0,alpha:1,matched:true};t.dist=estimateDistance(t);assignRegistry(t,now);S.tracks.push(t);assignments.push(t)}
 }
 for(const t of S.tracks){if(!t.matched){t.missed++;t.alpha=Math.max(0,1-t.missed/7)}}
 S.tracks=S.tracks.filter(t=>t.missed<8);
 const moving=S.tracks.filter(t=>t.matched&&t.velocity);if(moving.length>=2){const xs=moving.map(t=>t.velocity[0]).sort((a,b)=>a-b),ys=moving.map(t=>t.velocity[1]).sort((a,b)=>a-b);S.cameraMotionLevel=Math.hypot(xs[Math.floor(xs.length/2)],ys[Math.floor(ys.length/2)])}else S.cameraMotionLevel*=.72;
 // Hystérésis : piste conservée plusieurs inférences manquées avant disparition.
 assignments.forEach(t=>{logDetection(t);touchRegistry(t,now)});
 checkRiskAlerts();
}
function getRect(box){
 const r=E.canvas.getBoundingClientRect(),sw=S.sourceW,sh=S.sourceH;
 if(!sw||!sh)return{x:0,y:0,w:0,h:0};
 const scale=S.imageMode?Math.min(r.width/sw,r.height/sh):Math.max(r.width/sw,r.height/sh),rw=sw*scale,rh=sh*scale;
 if(S.imageMode){const padX=(r.width-rw)/2,padY=(r.height-rh)/2;return{x:box[0]*scale+padX,y:box[1]*scale+padY,w:box[2]*scale,h:box[3]*scale};}
 const cropX=(rw-r.width)/2,cropY=(rh-r.height)/2;
 return{x:box[0]*scale-cropX,y:box[1]*scale-cropY,w:box[2]*scale,h:box[3]*scale};
}
function draw(now){
 const ctx=E.canvas.getContext("2d");if(!S.canvasRect||S.canvasRectAt&&performance.now()-S.canvasRectAt>500){S.canvasRect=E.canvas.getBoundingClientRect();S.canvasRectAt=performance.now()}const r=S.canvasRect;ctx.clearRect(0,0,r.width,r.height);
 for(const t of S.tracks){if(S.counter&&t.cls!==S.counter.cls)continue;const dt=Math.min(.18,Math.max(0,(now-t.seen)/1000));const predicted=t.box.map((v,i)=>v+(t.velocity?.[i]||0)*dt*.42);const p=getRect(predicted);const a=t.alpha;if(a<.03)continue;
 ctx.save();ctx.globalAlpha=a;const c=riskOf(t)?"#ffb454":S.night?"#ffd27d":"#61edff",k=Math.max(9,Math.min(22,Math.min(p.w,p.h)*.22));ctx.strokeStyle=c;ctx.lineWidth=S.locked===t.id?2.7:1.55;ctx.shadowBlur=0;
 // Cadre principal à coins.
 ctx.beginPath();ctx.moveTo(p.x,p.y+k);ctx.lineTo(p.x,p.y);ctx.lineTo(p.x+k,p.y);ctx.moveTo(p.x+p.w-k,p.y);ctx.lineTo(p.x+p.w,p.y);ctx.lineTo(p.x+p.w,p.y+k);ctx.moveTo(p.x+p.w,p.y+p.h-k);ctx.lineTo(p.x+p.w,p.y+p.h);ctx.lineTo(p.x+p.w-k,p.y+p.h);ctx.moveTo(p.x+k,p.y+p.h);ctx.lineTo(p.x,p.y+p.h);ctx.lineTo(p.x,p.y+p.h-k);ctx.stroke();
 // Volume pseudo-3D : décalage graphique indicatif, pas une profondeur mesurée.
 const dx=Math.max(5,Math.min(18,p.w*.08)),dy=-Math.max(5,Math.min(15,p.h*.07));
 ctx.strokeStyle="#6ceaff99";ctx.lineWidth=.8;ctx.setLineDash([3,4]);ctx.strokeRect(p.x+dx,p.y+dy,p.w,p.h);ctx.setLineDash([]);
 ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+dx,p.y+dy);ctx.moveTo(p.x+p.w,p.y);ctx.lineTo(p.x+p.w+dx,p.y+dy);ctx.moveTo(p.x,p.y+p.h);ctx.lineTo(p.x+dx,p.y+p.h+dy);ctx.moveTo(p.x+p.w,p.y+p.h);ctx.lineTo(p.x+p.w+dx,p.y+p.h+dy);ctx.stroke();
 if(S.labels)drawLabel(ctx,t,p);if(S.locked===t.id){ctx.strokeStyle="#d7fbff";ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x+p.w/2,p.y+p.h/2,Math.max(p.w,p.h)*.58,0,Math.PI*2);ctx.stroke()}
 ctx.restore();
 }
 drawOffscreen(ctx,r);
}
const labelWCache=new Map();
function drawLabel(ctx,t,p){
 const obj=byClass[t.cls],name=(riskOf(t)?"⚠ ":"")+trackName(t)+(t.cls==="laptop"&&!t.learnedName?" · MacBook possible":"");const label=`${name} #${t.reg||t.id}`,category=(t.deepCategory||obj?.category||"objet").toUpperCase(),distTxt=fmtDist(distOf(t)),distPart=distTxt?` · ≈ ${distTxt}`:"";const conf=(t.deepName?`${category} · SCAN PROFOND ${Math.round(t.score*100)}%`:t.learnedName?`${category} · RESSEMBLANCE ${Math.round((t.learnedSimilarity||0)*100)}%`:`${category} · ${Math.round(t.score*100)}%`)+distPart;
 ctx.font="600 11px Manrope";const lk=label+"|"+conf;let w=labelWCache.get(lk);if(!w){w=Math.max(ctx.measureText(label).width,ctx.measureText(conf).width)+16;if(labelWCache.size>300)labelWCache.clear();labelWCache.set(lk,w)}const h=34;
 const x=Math.max(3,Math.min(p.x,rwidth()-w-3)),y=p.y-h-6>=4?p.y-h-6:Math.min(innerHeight-h-4,p.y+p.h+6);
 ctx.fillStyle="rgba(3,18,32,.91)";ctx.strokeStyle="#62eaffaa";ctx.lineWidth=.8;ctx.beginPath();ctx.roundRect(x,y,w,h,3);ctx.fill();ctx.stroke();
 ctx.fillStyle="#effcff";ctx.fillText(label,x+8,y+13);ctx.font="8px monospace";ctx.fillStyle="#65eaff";ctx.fillText(conf,x+8,y+26);
}
function rwidth(){return E.canvas.getBoundingClientRect().width}
function drawOffscreen(ctx,r){
 for(const t of S.tracks){const p=getRect(t.box);if(p.x+p.w>0&&p.y+p.h>0&&p.x<r.width&&p.y<r.height)continue;
  const cx=Math.max(18,Math.min(r.width-18,p.x+p.w/2)),cy=Math.max(55,Math.min(r.height-70,p.y+p.h/2));
  const angle=Math.atan2(p.y+p.h/2-r.height/2,p.x+p.w/2-r.width/2);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.fillStyle="#62eaff";ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();ctx.fill();ctx.restore();
 }
}
function trackName(t){return t.deepName || t.learnedName || byClass[t.cls]?.name || t.cls}
function renderTrackList(){
 const active=S.tracks.filter(t=>t.alpha>.15&&(!S.counter||t.cls===S.counter.cls)).sort((a,b)=>b.score-a.score).slice(0,12);
 E.tracked.innerHTML=active.map((t,i)=>{const o=byClass[t.cls],n=trackName(t);return `<button class="track-row ${S.locked===t.id?"active":""}" data-track="${t.id}"><span class="track-num">${String(i+1).padStart(2,"0")}</span><span class="track-main"><b>${esc(n)} #${t.reg||t.id}</b><small>${esc(t.deepCategory||o?.category||"Objet")} · ${t.deepName?"scan profond":"confiance"} ${Math.round(t.score*100)} %${fmtDist(distOf(t))?" · ≈ "+fmtDist(distOf(t)):""}</small></span><span class="track-score">${Math.round(t.score*100)}%</span></button>`}).join("")||'<div class="empty">⌖<small>Aucun objet au-dessus du seuil</small></div>';
}
E.tracked.addEventListener("click",e=>{const b=e.target.closest("[data-track]");if(!b)return;S.locked=Number(b.dataset.track);renderTrackList();updateFocus()});
E.canvas.addEventListener("click",e=>{const r=E.canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let nearest=null,dist=Infinity;for(const t of S.tracks){const p=getRect(t.box),cx=p.x+p.w/2,cy=p.y+p.h/2,d=Math.hypot(x-cx,y-cy);if(x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h&&d<dist){nearest=t;dist=d}}if(nearest){S.locked=nearest.id;renderTrackList();updateFocus()}});
function updateFocus(){
 let t=S.tracks.find(x=>x.id===S.locked);
 if(!t){let best=Infinity;for(const x of S.tracks){const p=getRect(x.box),d=Math.hypot(p.x+p.w/2-innerWidth/2,p.y+p.h/2-innerHeight/2);if(d<best){best=d;t=x}}}
 if(!t){E.focusName.textContent="Aucun objet ciblé";E.focusDesc.textContent="Placez un objet dans le viseur central pour afficher sa fiche descriptive.";E.focusCategory.textContent="CATÉGORIE —";E.focusConfidence.textContent="CONFIANCE —";if(E.focusDistance)E.focusDistance.textContent="DISTANCE ≈ —";return}
 const o=byClass[t.cls];E.focusName.textContent=trackName(t)+` #${t.reg||t.id}`;
 E.focusDesc.textContent=t.deepName?"Objet trouvé par le scan approfondi (vocabulaire ouvert). Score naturellement plus bas qu'en mode direct : vérifiez le cadre visuellement.":(o?.description||"Objet détecté par le modèle généraliste.");
 E.focusCategory.textContent=(t.deepCategory||o?.category||"OBJET").toUpperCase();
 E.focusConfidence.textContent=`${Math.round(t.score*100)} %`;
 if(E.focusDistance){const fd=fmtDist(distOf(t));E.focusDistance.textContent=fd?"DISTANCE ≈ "+fd:"DISTANCE ≈ —"}
}
function resizeCanvas(){const r=E.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);E.canvas.width=Math.max(1,Math.round(r.width*dpr));E.canvas.height=Math.max(1,Math.round(r.height*dpr));E.canvas.getContext("2d").setTransform(dpr,0,0,dpr,0,0);draw(performance.now())}
function setThreshold(v){S.threshold=Number(v)/100;E.thresholdText.textContent=v+" %";E.thresholdMini.textContent=v+"%"}
E.threshold.addEventListener("input",()=>setThreshold(E.threshold.value));
E.quality.value=S.quality;E.quality.addEventListener("change",()=>{S.quality=E.quality.value;localStorage.setItem("scan-quality",S.quality);E.qualityNote.textContent=cfg[S.quality].label;toast("Qualité réglée : "+E.quality.options[E.quality.selectedIndex].text)});
E.qualityNote.textContent=cfg[S.quality].label;
E.pause.addEventListener("click",()=>{
 S.paused=!S.paused;clearTimeout(S.pauseTimer);
 E.pause.innerHTML=S.paused?"<b>▶</b><small>REPRISE</small>":"<b>Ⅱ</b><small>PAUSE</small>";
 if(S.paused){toast("Détection en pause.");S.pauseTimer=setTimeout(()=>{if(S.paused&&!S.imageMode&&S.stream){stopStream();S.streamReleased=true;toast("Caméra libérée après la pause. Touchez REPRISE pour la réactiver.")}},45000)}
 else{toast("Détection reprise.");if(S.streamReleased){S.streamReleased=false;startCamera()}}
});
E.flip.addEventListener("click",async()=>{closeModal();if(S.imageMode)return toast("Bascule caméra indisponible en mode image.");S.facing=S.facing==="environment"?"user":"environment";await startCamera()});
E.labels.addEventListener("click",()=>{S.labels=!S.labels;E.labels.classList.toggle("selected",S.labels);toast("Étiquettes "+(S.labels?"affichées":"masquées")+".")});
E.capture.addEventListener("click",captureAnnotated);
E.fullscreen.addEventListener("click",async()=>{closeModal();try{if(!document.fullscreenElement)await E.work.requestFullscreen?.();else await document.exitFullscreen()}catch(e){toast("Plein écran non pris en charge par ce navigateur.")}});
E.importBtn.addEventListener("click",()=>{closeModal();E.file.click()});E.imageBtn.addEventListener("click",()=>E.file.click());
E.file.addEventListener("change",e=>loadImage(e.target.files?.[0]));
async function loadImage(file){if(!file||!file.type.startsWith("image/"))return;
 stopStream();stopLoop();S.tracks=[];S.locked=null;const url=URL.createObjectURL(file);E.photo.onload=()=>{S.imageMode=true;S.paused=false;E.video.classList.add("hidden");E.photo.classList.remove("hidden");S.sourceW=E.photo.naturalWidth;S.sourceH=E.photo.naturalHeight;E.sourceSize.textContent=`${S.sourceW} × ${S.sourceH}`;showWorkspace(S.ready?"MODE IMAGE · ANALYSE LOCALE":"MODE IMAGE · MOTEUR IA NON PRÊT");if(S.ready)startLoop();else{E.focusName.textContent="Image importée";E.focusDesc.textContent="Image affichée localement. Le moteur IA n'est pas encore prêt ; réessayez le chargement pour lancer la détection.";toast("Image importée. La détection attend le chargement du modèle.",true)}URL.revokeObjectURL(url)};E.photo.onerror=()=>{URL.revokeObjectURL(url);toast("Image impossible à ouvrir.",true)};E.photo.src=url}
function captureAnnotated(){
 const src=sourceElement(),w=S.sourceW,h=S.sourceH;if(!w||!h)return toast("Aucune image à capturer.",true);
 const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d");ctx.drawImage(src,0,0,w,h);
 for(const t of S.tracks){if(t.alpha<.2)continue;const [x,y,bw,bh]=t.box,k=Math.min(30,Math.max(10,Math.min(bw,bh)*.18));ctx.strokeStyle="#62eaff";ctx.lineWidth=Math.max(2,w/700);ctx.shadowColor="#62eaff";ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(x,y+k);ctx.lineTo(x,y);ctx.lineTo(x+k,y);ctx.moveTo(x+bw-k,y);ctx.lineTo(x+bw,y);ctx.lineTo(x+bw,y+k);ctx.moveTo(x+bw,y+bh-k);ctx.lineTo(x+bw,y+bh);ctx.lineTo(x+bw-k,y+bh);ctx.moveTo(x+k,y+bh);ctx.lineTo(x,y+bh);ctx.lineTo(x,y+bh-k);ctx.stroke();if(S.labels){const label=`${trackName(t)} #${t.reg||t.id} · ${Math.round(t.score*100)}%`;ctx.font=`bold ${Math.max(15,w/75)}px sans-serif`;const fs=Math.max(15,w/75);ctx.fillStyle="#031827dd";ctx.fillRect(x,Math.max(fs+8,y-10)-fs-6,ctx.measureText(label).width+16,fs+10);ctx.fillStyle="#fff";ctx.fillText(label,x+8,Math.max(fs+8,y-10)-2)}}
 const a=document.createElement("a");a.href=c.toDataURL("image/jpeg",.92);a.download=`scan-stark-${new Date().toISOString().replace(/[:.]/g,"-")}.jpg`;a.click();toast("Capture annotée téléchargée.")}
E.homeBtn.addEventListener("click",()=>{clearTimeout(S.pauseTimer);stopLoop();stopStream();S.imageMode=false;S.paused=false;S.tracks=[];S.locked=null;E.work.classList.add("hidden");E.home.classList.remove("hidden")});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S.stream){stopLoop();stopStream();S.streamReleased=true}else if(!document.hidden&&S.streamReleased&&!S.imageMode&&!S.paused){S.streamReleased=false;startCamera()}});
window.addEventListener("resize",resizeCanvas);window.addEventListener("orientationchange",()=>setTimeout(resizeCanvas,250));
function currentTargetCanvas(){
 const t=S.tracks.find(x=>x.id===S.locked)||S.tracks.slice().sort((a,b)=>Math.hypot(a.box[0]+a.box[2]/2-S.sourceW/2,a.box[1]+a.box[3]/2-S.sourceH/2)-Math.hypot(b.box[0]+b.box[2]/2-S.sourceW/2,b.box[1]+b.box[3]/2-S.sourceH/2))[0];
 if(!t)return null;const c=document.createElement("canvas"),x=Math.max(0,Math.floor(t.box[0])),y=Math.max(0,Math.floor(t.box[1])),w=Math.min(S.sourceW-x,Math.floor(t.box[2])),h=Math.min(S.sourceH-y,Math.floor(t.box[3]));if(w<8||h<8)return null;
 c.width=224;c.height=224;c.getContext("2d").drawImage(sourceElement(),x,y,w,h,0,0,224,224);return c;
}
async function classifyVisibleTracks(){
 if(!window.ScanStarkLearning||S.classifying)return;S.classifying=true;
 try{
  const rows=await ScanStarkLearning.all();if(!rows.length)return;
  const candidates=S.tracks.filter(t=>t.alpha>.35&&(!t.learnCheckAt||Date.now()-t.learnCheckAt>2600)).slice(0,3);
  for(const t of candidates){t.learnCheckAt=Date.now();const p=t.box,c=document.createElement("canvas");const x=Math.max(0,Math.floor(p[0])),y=Math.max(0,Math.floor(p[1])),w=Math.min(S.sourceW-x,Math.floor(p[2])),h=Math.min(S.sourceH-y,Math.floor(p[3]));if(w<8||h<8)continue;c.width=224;c.height=224;c.getContext("2d").drawImage(sourceElement(),x,y,w,h,0,0,224,224);
   const result=await ScanStarkLearning.classify(c);if(result&&result.similarity>=.84){const device=DEVICES.find(d=>d.id===result.deviceId),samplesForDevice=rows.filter(r=>r.deviceId===result.deviceId).length;if(device&&samplesForDevice>=3&&(device.expectedClass==="unknown"||device.expectedClass===t.cls)){t.learnedName=result.label;t.learnedSimilarity=result.similarity}}
  }
 }catch(e){console.warn("Classification personnalisée indisponible",e)}finally{S.classifying=false}
}
async function loadLearningLib(){
 if(!window.tf)await loadAny(CDN.tf,"tf");
 if(!window.mobilenet){for(const url of CDN.mobile){try{await addScript(url);if(window.mobilenet)break}catch(e){}}}
 if(!window.mobilenet)throw new Error("Le module MobileNet d'apprentissage ne peut pas être téléchargé.");
 if(tf.getBackend()==="")await tf.setBackend("webgl");await tf.ready();return true;
}
async function refreshLearned(){
 try{
  const rows=await ScanStarkLearning.all();const counts={};rows.forEach(x=>counts[x.deviceId]=(counts[x.deviceId]||0)+1);
  DEVICES.forEach(d=>{const target=document.querySelector(`[data-count="${d.id}"]`);if(target)target.textContent=counts[d.id]||0});
  E.learnCount.textContent=rows.length+" échantillon(s) au total";
  E.learnedList.innerHTML=DEVICES.map(d=>`<div class="learned-row"><span>${esc(d.name)} · ${counts[d.id]||0} échantillon(s)</span><button data-remove="${d.id}">EFFACER</button></div>`).join("");
 }catch(e){E.learnStatus.textContent="Stockage local indisponible";E.learnedList.textContent=e.message}
}
E.learnedList.addEventListener("click",async e=>{const b=e.target.closest("[data-remove]");if(!b)return;await ScanStarkLearning.remove(b.dataset.remove);await refreshLearned();toast("Échantillons de cet appareil supprimés.");window.ScanStarkSync?.push()});
E.createLearnObject.addEventListener("click",()=>{
 const name=prompt("Nom de l'objet ou de l'appareil à apprendre :");if(!name||!name.trim())return;
 const id="custom-"+Date.now();const customDevice={id,name:name.trim(),type:"Objet personnalisé",expectedClass:"unknown",keywords:[name.trim().toLowerCase()],icon:"◇",status:"À CONNECTER",sampleCount:0};
 DEVICES.push(customDevice);try{const saved=JSON.parse(localStorage.getItem("scan-custom-devices")||"[]");saved.push(customDevice);localStorage.setItem("scan-custom-devices",JSON.stringify(saved))}catch(e){}
 E.learnDevice.add(new Option(name.trim(),id));E.learnDevice.value=id;renderDevices();toast("Fiche locale créée. Capturez ensuite plusieurs angles.");window.ScanStarkSync?.push();
});
E.captureSample.addEventListener("click",async()=>{
 if(!S.ready||!S.tracks.length)return toast("Aucun objet détecté. Cadrez d'abord l'appareil à apprendre.",true);
 try{E.learnStatus.textContent="Chargement du module d'empreintes…";await loadLearningLib();await ScanStarkLearning.loadNet(s=>E.learnStatus.textContent=s);
  const c=currentTargetCanvas();if(!c)return toast("Impossible d'extraire l'objet ciblé.",true);
  const d=DEVICES.find(x=>x.id===E.learnDevice.value);await ScanStarkLearning.add(d.id,d.name,c);E.learnStatus.textContent="Échantillon enregistré localement";await refreshLearned();toast("Échantillon ajouté pour "+d.name+".");window.ScanStarkSync?.push();
 }catch(e){console.error(e);E.learnStatus.textContent=e.message;toast("Apprentissage indisponible : "+e.message,true)}
});
E.exportLearn.addEventListener("click",async()=>{try{const data=await ScanStarkLearning.exportJSON(),a=document.createElement("a"),u=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.href=u;a.download="scan-stark-apprentissage.json";a.click();URL.revokeObjectURL(u)}catch(e){toast("Export impossible : "+e.message,true)}});
E.importLearn.addEventListener("click",()=>E.learnFile.click());
E.learnFile.addEventListener("change",async e=>{const f=e.target.files?.[0];if(!f)return;try{await ScanStarkLearning.importJSON(await f.text());await refreshLearned();toast("Base d'apprentissage importée.");window.ScanStarkSync?.push()}catch(err){toast("Import refusé : "+err.message,true)}});
async function maybeClassifyLearned(){
 // Classification optionnelle, à faible fréquence. Elle ne remplace jamais la classe générique sans forte similarité.
 if(!window.mobilenet||!S.tracks.length||!S.ready)return;
}
E.retry.addEventListener("click",()=>{S.forceFast=true;loadFastModel()});
E.retryWorkspaceBtn.addEventListener("click",()=>{S.forceFast=true;loadFastModel()});
E.fastBtn.addEventListener("click",cancelUpgradeToFast);
E.upgradeFastWorkspaceBtn.addEventListener("click",cancelUpgradeToFast);
E.diagnosticsBtn.addEventListener("click",()=>openModal("diagnosticsModal"));
E.openDiagnosticsBtn.addEventListener("click",()=>openModal("diagnosticsModal"));
E.copyDiagnostics.addEventListener("click",async()=>{const text=S.diagnostics.map(x=>`${x.time} +${x.elapsed}ms [${x.level}] ${x.message} ${x.extra}`).join("\n");try{await navigator.clipboard.writeText(text);toast("Journal copié.")}catch(e){toast("Copie indisponible : sélectionnez le texte du journal.",true)}});
E.clearDiagnostics.addEventListener("click",()=>{S.diagnostics=[];try{localStorage.removeItem("scan-diagnostics")}catch(e){}renderDiagnostics();toast("Journal effacé.")});
E.retryMediaPipeBtn.addEventListener("click",()=>{closeModal();S.forceFast=false;rememberEngine("mediapipe");if(S.engineType==="mediapipe"){toast("MediaPipe est déjà actif.");return}startMediaPipeUpgrade(true)});
E.useFastModelBtn.addEventListener("click",()=>{closeModal();cancelUpgradeToFast()});
E.camera.addEventListener("click",startCamera);
try{const saved=JSON.parse(localStorage.getItem("scan-diagnostics")||"[]");if(Array.isArray(saved))S.diagnostics=saved.slice(-80)}catch(e){}
renderDevices();setThreshold(E.threshold.value);renderDiagnostics();
loadModel();

/* ===== Scan approfondi (OWL-ViT, vocabulaire ouvert) ===== */
const DEEP_LABELS=window.SCAN_DEEP_LABELS||[];
if(E.deepCount)E.deepCount.textContent=DEEP_LABELS.length+" objets";
function deepWorker(){
 if(S.deepWorker)return S.deepWorker;
 const w=new Worker("deep-worker.js?v=17.0",{type:"module"});
 w.onmessage=e=>{
  const m=e.data;
  if(m.t==="prog"){E.deepProgressWrap.classList.remove("hidden");E.deepBar.style.width=m.pct+"%";
   E.deepStatus.textContent=`Téléchargement du modèle approfondi : ${m.mb} / ${m.tot} Mo (${m.pct} %). Première fois seulement, gardez le Wi-Fi.`}
  else if(m.t==="result"){if(window.__shelfPending)__shelfDeep(m);else if(S.mode==="approfondi"&&!S.deepFrozen)deepLiveResult(m);else deepResult(m)}
  else if(m.t==="err"){if(S.mode==="approfondi"&&!S.deepFrozen){S.deepLiveBusy=false;diag("Passe approfondie en échec : "+m.msg,"warning");toast("Approfondi indisponible : "+m.msg+" Le direct continue.",true);scheduleDeepLive(8000)}else deepError(m.msg)}
 };
 w.onerror=e=>deepError(e.message||"Worker du scan approfondi indisponible");
 S.deepWorker=w;return w;
}
function freezeForDeep(){
 const src=sourceElement(),w=S.imageMode?E.photo.naturalWidth:E.video.videoWidth,h=S.imageMode?E.photo.naturalHeight:E.video.videoHeight;
 if(!w||!h)return false;
 S.deepWasImage=S.imageMode;S.sourceW=w;S.sourceH=h;
 const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(src,0,0,w,h);
 S.deepCanvas=c;E.photo.src=c.toDataURL("image/jpeg",.92);
 E.video.classList.add("hidden");E.photo.classList.remove("hidden");
 S.imageMode=true;S.deepFrozen=true;S.tracks=[];S.locked=null;
 E.viewMode.textContent="IMAGE FIGÉE · SCAN APPROFONDI";renderTrackList();updateFocus();draw(performance.now());
 return true;
}
function exitDeep(){
 S.deepFrozen=false;S.deepBusy=false;closeModal();
 if(!S.deepWasImage){S.imageMode=false;E.photo.classList.add("hidden");E.video.classList.remove("hidden");
  E.viewMode.textContent=S.ready?"CAMÉRA ACTIVE":"CAMÉRA PRÊTE · IA EN CHARGEMENT";
  if(!S.stream&&!S.paused)startCamera();else if(S.ready&&!S.running)startLoop();}
 else{E.viewMode.textContent="MODE IMAGE · ANALYSE LOCALE";if(S.ready&&!S.running)startLoop()}
 S.tracks=[];S.locked=null;renderTrackList();updateFocus();
}
function openDeep(){
 if(S.deepBusy)return;
 if(!freezeForDeep())return toast("Activez d'abord la caméra ou importez une image.",true);
 E.deepProgressWrap.classList.add("hidden");E.deepBar.style.width="0";
 E.deepLaunch.disabled=false;E.deepLaunch.textContent="◉ LANCER L'ANALYSE";
 openModal("deepModal");
}
function launchDeep(){
 if(S.deepBusy||!S.deepCanvas)return;
 S.deepBusy=true;E.deepLaunch.disabled=true;E.deepLaunch.textContent="ANALYSE EN COURS…";
 E.deepProgressWrap.classList.remove("hidden");E.deepBar.style.width="0";
 const started=Date.now();
 E.deepStatus.textContent="Préparation du modèle approfondi… (premier lancement : ~155 Mo à télécharger)";
 clearInterval(S.deepTimer);
 S.deepTimer=setInterval(()=>{if(S.deepBusy&&!E.deepStatus.textContent.startsWith("Téléchargement"))
  E.deepStatus.textContent=`Analyse approfondie en cours… ${Math.round((Date.now()-started)/1000)} s écoulées. Ne fermez pas la page.`},1000);
 const maxW=768,scale=Math.min(1,maxW/S.deepCanvas.width);
 const w=Math.max(1,Math.round(S.deepCanvas.width*scale)),h=Math.max(1,Math.round(S.deepCanvas.height*scale));
 const c=document.createElement("canvas");c.width=w;c.height=h;
 const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(S.deepCanvas,0,0,w,h);
 const data=ctx.getImageData(0,0,w,h);
 const labels=DEEP_LABELS.map(d=>d.q);
 const extra=E.deepQuery.value.split(",").map(s=>s.trim()).filter(Boolean).slice(0,8);
 extra.forEach(q=>{if(!labels.includes(q))labels.push(q)});
 diag("Scan approfondi lancé ("+labels.length+" requêtes, image "+w+"×"+h+")");
 deepWorker().postMessage({t:"infer",id:++S.deepSeq,buf:data.data.buffer,w,h,labels},[data.data.buffer]);
}
function deepResult(m){
 clearInterval(S.deepTimer);S.deepBusy=false;closeModal();
 const scale=S.sourceW/ (Math.min(1,768/S.deepCanvas.width)*S.deepCanvas.width);
 const byQ=Object.fromEntries(DEEP_LABELS.map(d=>[d.q,d]));
 let items=(m.items||[]).filter(o=>o.score>=.08&&o.box)
  .map(o=>{const b=o.box;return{label:o.label,score:o.score,
   box:[Math.max(0,b.xmin*scale),Math.max(0,b.ymin*scale),
        Math.min(S.sourceW,b.xmax*scale)-Math.max(0,b.xmin*scale),
        Math.min(S.sourceH,b.ymax*scale)-Math.max(0,b.ymin*scale)]}})
  .filter(o=>o.box[2]>10&&o.box[3]>10&&o.box[2]*o.box[3]<.97*S.sourceW*S.sourceH)
  .sort((x,y)=>y.score-x.score);
 const kept=[];
 for(const o of items){if(kept.some(k=>iou(k.box,o.box)>.55))continue;kept.push(o);if(kept.length>=24)break}
 S.tracks=kept.map(o=>({id:S.nextId++,cls:"deep:"+o.label,box:o.box,velocity:[0,0,0,0],
  score:o.score,seen:performance.now(),missed:0,alpha:1,matched:true,
  deepName:byQ[o.label]?.fr||o.label,deepCategory:byQ[o.label]?.cat||"Recherche libre"}));
 S.tracks.forEach(t=>{t.dist=estimateDistance(t);assignRegistry(t,performance.now())});S.locked=S.tracks[0]?.id||null;checkRiskAlerts();
 S.tracks.forEach(t=>logDetection(t));
 renderTrackList();updateFocus();
 E.trackCount.textContent=String(S.tracks.length).padStart(2,"0");$("objectsChipCount").textContent=S.tracks.length;
 diag("Scan approfondi terminé : "+S.tracks.length+" objet(s) en "+(m.ms/1000).toFixed(1)+" s");
 toast(S.tracks.length?`Scan approfondi : ${S.tracks.length} objet(s) trouvé(s). Touchez PROFOND pour relancer, ou retour au direct via le bouton.`:"Scan approfondi terminé : aucun objet au-dessus du seuil. Essayez un autre cadrage.",!S.tracks.length);
 draw(performance.now());
}
function deepError(msg){
 clearInterval(S.deepTimer);S.deepBusy=false;
 E.deepLaunch.disabled=false;E.deepLaunch.textContent="↻ RÉESSAYER L'ANALYSE";
 E.deepStatus.textContent="Échec du scan approfondi : "+msg+". Vérifiez le Wi-Fi puis réessayez ; le mode direct continue de fonctionner.";
 diag("Scan approfondi en échec : "+msg,"error");
 toast("Scan approfondi indisponible : "+msg,true);
}
E.deepBtn.addEventListener("click",()=>openModal("analyseModal"));
E.openDeepBtn.addEventListener("click",()=>{closeModal();openDeep()});
E.deepLaunch.addEventListener("click",launchDeep);
E.deepCancel.addEventListener("click",exitDeep);

/* ===== Assistant vocal local (Web Speech API, gratuit) ===== */
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/['’]/g," ").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
window.__speak=t=>speak(t);
function speak(text){
 const bar=$("voiceBar");bar.classList.remove("hidden");$("voiceAnswer").textContent=text;
 clearTimeout(S.voiceBarTimer);S.voiceBarTimer=setTimeout(()=>bar.classList.add("hidden"),9000);
 try{
  if(!window.speechSynthesis)return;
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.lang="fr-FR";u.rate=1.02;
  const v=speechSynthesis.getVoices().find(x=>x.lang&&x.lang.toLowerCase().startsWith("fr"));
  if(v)u.voice=v;
  speechSynthesis.speak(u);
 }catch(e){console.warn("Synthèse vocale",e)}
}
function visibleTracks(){return S.tracks.filter(t=>t.alpha>.18).sort((x,y)=>y.score-x.score)}
function describeScene(){
 const ts=visibleTracks();
 if(!ts.length)return "Je ne vois aucun objet pour le moment. Vise une scène bien éclairée, ou lance le scan approfondi.";
 const counts={};ts.forEach(t=>{const n=trackName(t);counts[n]=(counts[n]||0)+1});
 const list=Object.entries(counts).slice(0,8).map(([n,c])=>c>1?c+" "+n:n).join(", ");
 let extra="";const withDist=ts.map(t=>({t,d:distOf(t)})).filter(x=>x.d!=null).sort((a,b)=>a.d-b.d);
 if(withDist.length)extra=" Le plus proche : "+trackName(withDist[0].t)+", à environ "+fmtDist(withDist[0].d)+".";
 return "Je vois "+ts.length+" objet"+(ts.length>1?"s":"")+" : "+list+"."+extra;
}
function focusedTrack(){
 return S.tracks.find(t=>t.id===S.locked)||visibleTracks().slice().sort((x,y)=>
  Math.hypot(x.box[0]+x.box[2]/2-S.sourceW/2,x.box[1]+x.box[3]/2-S.sourceH/2)-
  Math.hypot(y.box[0]+y.box[2]/2-S.sourceW/2,y.box[1]+y.box[3]/2-S.sourceH/2))[0];
}
function positionOf(t){
 const cx=(t.box[0]+t.box[2]/2)/Math.max(1,S.sourceW),cy=(t.box[1]+t.box[3]/2)/Math.max(1,S.sourceH);
 const h=cx<.36?"à gauche":cx>.64?"à droite":"au centre";
 const v=cy<.36?", en haut":cy>.64?", en bas":"";
 return h+v;
}
function findTrack(query){
 const q=norm(query);
 return visibleTracks().find(t=>{
  const names=[trackName(t),byClass[t.cls]?.name||"",...(byClass[t.cls]?.synonyms||[])];
  return names.some(n=>n&&q.includes(norm(n)));
 });
}
function handleVoice(raw){
 const heard=String(raw||"").trim();if(!heard)return;
 $("voiceBar").classList.remove("hidden");$("voiceHeard").textContent="« "+heard+" »";
 const q=norm(heard);diag("Assistant vocal : "+heard);
 const say=t=>speak(t);
 if(/scan approfondi|analyse approfondie|mode profond|lance.*profond/.test(q)){
   say("Je lance le scan approfondi. Quelques secondes.");
   if(S.deepFrozen&&!S.deepBusy){openModal("deepModal");launchDeep()}
   else{openDeep();setTimeout(()=>{if(S.deepFrozen)launchDeep()},350)}
   return;
 }
 if(/retour au direct|mode direct|reprends le direct/.test(q)){
   if(S.deepFrozen){exitDeep();say("Retour au mode direct.")}else say("Tu es déjà en mode direct.");
   return;
 }
 if(/qu est ce que tu vois|que vois tu|decris|qu est ce qu il y a/.test(q)){say(describeScene());return}
 if(/combien d objets|combien tu vois/.test(q)){const n=visibleTracks().length;say("Je vois "+n+" objet"+(n>1?"s":"")+" en ce moment.");return}
 if(/c est quoi|qu est ce que c est|quel est cet objet/.test(q)){
   const t=focusedTrack();
   if(!t){say("Je ne cible aucun objet. Place un objet au centre du viseur.");return}
   const o=byClass[t.cls];
   const dtxt=fmtDist(distOf(t));
   say("C'est "+trackName(t)+", "+positionOf(t)+(dtxt?", à environ "+dtxt:"")+", avec "+Math.round(t.score*100)+" pour cent de confiance."+(riskOf(t)?" Attention : "+riskOf(t)+".":"")+(o?.description?" "+o.description:""));
   return;
 }
 if(/cherche|recherche|trouve moi/.test(q)){startSeek(heard);return}
 if(/enregistre|sauvegarde/.test(q)&&/inventaire|piece/.test(q)){
   const m=heard.match(/(?:de la|du|des|de l'|de)\s+([\wàâäéèêëîïôöùûüç' -]{2,30})$/i);
   const inv=saveInventory(m?m[1].trim():"");
   say(inv?("Inventaire "+inv.name+" enregistré : "+inv.items.length+" objets uniques. Tu pourras comparer plus tard."):"Je n'ai encore repéré aucun objet : scanne d'abord la pièce, puis demande l'enregistrement.");
   return;
 }
 if(/compare|comparaison|qu est ce qui a change|quoi de neuf/.test(q)){
   openModal("inventoryModal");
   say(inventories.length?compareSummary(inventories[0]):"Aucun inventaire enregistré pour le moment. Scanne une pièce et dis : enregistre l'inventaire.");
   return;
 }
 if(/inventaire/.test(q)){openModal("inventoryModal");say(inventories.length?("Tu as "+inventories.length+" inventaire"+(inventories.length>1?"s":"")+" enregistré"+(inventories.length>1?"s":"")+". Dernier : "+inventories[0].name+", "+inventories[0].items.length+" objets."):"Aucun inventaire enregistré. Scanne une pièce, puis enregistre-la ici.");return}
 if(/partage|envoie le rapport/.test(q)){shareReport();return}
 if(/statistiques|stats|bilan/.test(q)){openModal("inventoryModal");say(sessionStatsText());return}
 if(/arrete la recherche|stop recherche|annule la recherche/.test(q)){cancelSeek();say("Recherche arrêtée.");return}
 if(/ou est|ou se trouve|trouve/.test(q)){
   const t=findTrack(heard);
   if(t){S.locked=t.id;renderTrackList();updateFocus();say(trackName(t)+" est "+positionOf(t)+" de l'image. Je l'ai ciblé.")}
   else startSeek(heard);
   return;
 }
 if(/photo|capture/.test(q)){captureAnnotated();say("Photo annotée enregistrée.");return}
 if(/^pause|mets en pause|arrete/.test(q)){if(!S.paused)E.pause.click();say("Détection en pause.");return}
 if(/reprends|continue|relance/.test(q)){if(S.paused)E.pause.click();say("Je reprends la détection.");return}
 if(/apprends|apprentissage/.test(q)){openModal("learnModal");say("Voici l'apprentissage. Choisis ton appareil et capture plusieurs angles.");return}
 if(/mes appareils|appareils connus/.test(q)){openModal("devicesModal");say("Voici tes appareils connus. Leur statut reste à connecter.");return}
 if(/mode rapide|analyse rapide/.test(q)){setMode("rapide");say("Mode rapide : très fluide, 80 objets.");return}
 if(/mode normal|analyse normale/.test(q)){setMode("normal");say("Mode normal.");return}
 if(/mode approfondi|analyse approfondie|scan approfondi/.test(q)){setMode("approfondi");say("Mode approfondi en direct : plus lent, mais 280 objets et plus.");return}
 if(/rapport|combien ca vaut|valeur|prix/.test(q)){openModal("reportModal");const r=registryTotals();say("Rapport : "+r.count+" objet"+(r.count>1?"s":"")+" unique"+(r.count>1?"s":"")+" repéré"+(r.count>1?"s":"")+", valeur totale estimée environ "+r.mid.toLocaleString("fr-FR")+" euros. Détail à l'écran.");return}
 if(/plus proche/.test(q)){
   const rows=visibleTracks().map(t=>({t,d:distOf(t)})).filter(x=>x.d!=null).sort((a,b)=>a.d-b.d);
   if(!rows.length){say("Je ne peux pas estimer de distance pour le moment.");return}
   S.locked=rows[0].t.id;renderTrackList();updateFocus();
   say("Le plus proche, c'est "+trackName(rows[0].t)+", à environ "+fmtDist(rows[0].d)+", "+positionOf(rows[0].t)+". Je l'ai ciblé.");return;
 }
 if(/distance|a combien de metres|loin/.test(q)){
   const t=findTrack(heard)||focusedTrack();
   if(!t){say("Je ne cible aucun objet. Place un objet au centre du viseur.");return}
   const dtxt=fmtDist(distOf(t));
   say(dtxt?trackName(t)+" est à environ "+dtxt+". C'est une estimation d'après sa taille dans l'image.":"Je ne connais pas la taille réelle de "+trackName(t)+", je ne peux pas estimer sa distance.");return;
 }
 if(/plus cher|plus de valeur|objet.*valeur/.test(q)){
   const rows=S.registry.filter(r=>r.price).sort((a,b)=>(b.price[0]+b.price[1])-(a.price[0]+a.price[1]));
   if(!rows.length){say("Aucun objet estimé pour le moment. Scanne une pièce, puis demande le rapport.");return}
   say("L'objet le plus cher repéré : "+rows[0].name+" numéro "+rows[0].reg+", estimé "+fmtPrice(rows[0].price)+".");return;
 }
 if(/danger|risque|attention/.test(q)){
   const risky=visibleTracks().filter(t=>riskOf(t));
   say(risky.length?"Attention : "+risky.map(t=>trackName(t)+" ("+riskOf(t)+")"+(fmtDist(distOf(t))?", à environ "+fmtDist(distOf(t)):"")).join(", ")+".":"Aucun objet à risque détecté en ce moment.");return;
 }
 if(/mode nuit|contraste/.test(q)){S.night=true;applyNight();say("Mode nuit activé : contraste renforcé.");return}
 if(/mode jour/.test(q)){S.night=false;applyNight();say("Mode jour : contraste normal.");return}
 if(/torche|allume la lampe|eteins la lampe/.test(q)){toggleTorch();return}
 if(/desactive les alertes|coupe les alertes/.test(q)){S.alerts=false;applyAlerts();say("Alertes objets à risque coupées.");return}
 if(/active les alertes|remets les alertes/.test(q)){S.alerts=true;applyAlerts();say("Alertes objets à risque activées.");return}
 if(/historique/.test(q)){openModal("historyModal");say("Voici ton historique local.");return}
 if(/base d objets|bibliotheque/.test(q)){openModal("databaseModal");say("Voici la base des 80 objets du mode direct.");return}
 if(/reglages|parametres/.test(q)){openModal("settingsModal");say("Voici les réglages.");return}
 if(/menu/.test(q)){openModal("menuModal");say("Voici le menu.");return}
 if(/bonjour|salut|qui es tu/.test(q)){say("Bonjour Gabriel. Je suis Scan Stark, ton assistant visuel local. Demande-moi ce que je vois, ou lance le scan approfondi.");return}
 if(/aide|que peux tu faire|commandes/.test(q)){openModal("helpModal");say("Voici l'aide complète : toutes les commandes, classées, à toucher ou à dire. Par exemple : qu'est-ce que tu vois, cherche le clavier, rapport, ou lance le scan approfondi.");return}
 const t=findTrack(heard);
 if(t){S.locked=t.id;renderTrackList();updateFocus();say("Oui, je vois "+trackName(t)+", "+positionOf(t)+", à "+Math.round(t.score*100)+" pour cent.");return}
 say("Je n'ai pas compris. Essaie : qu'est-ce que tu vois, c'est quoi ça, ou lance le scan approfondi.");
}
let recognition=null,listening=false;
$("voiceBtn").addEventListener("click",()=>{
 // Amorçage synthèse vocale dans le geste utilisateur (exigé par iOS).
 try{if(window.speechSynthesis)speechSynthesis.speak(new SpeechSynthesisUtterance(""))}catch(e){}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast("Reconnaissance vocale non disponible ici : écris ta question dans le menu.",true);openModal("menuModal");return}
 if(listening&&recognition){recognition.stop();return}
 recognition=new SR();recognition.lang="fr-FR";recognition.interimResults=false;recognition.maxAlternatives=3;
 recognition.onstart=()=>{listening=true;$("voiceBtn").classList.add("listening");
  $("voiceBar").classList.remove("hidden");$("voiceHeard").textContent="🎙 Je t'écoute…";$("voiceAnswer").textContent=""};
 recognition.onresult=e=>{
   const alts=[...e.results[0]].map(r=>r.transcript);
   handleVoice(alts[0]);
 };
 recognition.onerror=e=>{
   listening=false;$("voiceBtn").classList.remove("listening");
   const msg=e.error==="not-allowed"||e.error==="service-not-allowed"?"Micro refusé : Réglages iPhone → Safari → Microphone → Autoriser. Sinon écris ta question dans le menu.":
     e.error==="no-speech"?"Je n'ai rien entendu : rapproche le téléphone et réessaie.":
     e.error==="audio-capture"?"Aucun micro détecté sur cet appareil : écris ta question dans le menu.":
     e.error==="network"?"Reconnaissance vocale sans réseau : vérifie ta connexion, ou écris ta question dans le menu.":
     "Reconnaissance vocale interrompue ("+e.error+"). Réessaie, ou écris ta question dans le menu.";
   toast(msg,true);$("voiceAnswer").textContent=msg;
 };
 recognition.onend=()=>{listening=false;$("voiceBtn").classList.remove("listening")};
 try{recognition.start()}catch(e){toast("Micro indisponible : "+e.message,true)}
});
$("voiceAskBtn").addEventListener("click",()=>{const v=$("voiceText").value;closeModal();handleVoice(v)});
$("voiceText").addEventListener("keydown",e=>{if(e.key==="Enter")$("voiceAskBtn").click()});

/* Pont synchronisation Google */
window.ScanStarkApp={
 toast,diag,refreshLearned,
 addCustomDevices(list){
  let changed=false;
  list.forEach(d=>{
   if(d&&d.id&&!DEVICES.some(x=>x.id===d.id)){DEVICES.push(d);E.learnDevice.add(new Option(d.name,d.id));changed=true}
  });
  if(changed){
   try{const saved=JSON.parse(localStorage.getItem("scan-custom-devices")||"[]");
    list.forEach(d=>{if(d&&d.id&&!saved.some(x=>x.id===d.id))saved.push(d)});
    localStorage.setItem("scan-custom-devices",JSON.stringify(saved))}catch(e){}
   renderDevices();
  }
 },
 getSettings(){return{threshold:S.threshold,quality:S.quality,labels:S.labels}},
 applySettings(s){
  if(typeof s.threshold==="number"){E.threshold.value=Math.round(s.threshold*100);setThreshold(E.threshold.value)}
  if(s.quality&&cfg[s.quality]){S.quality=s.quality;E.quality.value=s.quality;E.qualityNote.textContent=cfg[s.quality].label}
  if(typeof s.labels==="boolean"){S.labels=s.labels;E.labels.classList.toggle("selected",s.labels)}
 },
 setHistory(h){S.history=h},
 getInventories(){return inventories.slice(0,20)},
 setInventories(list){
  if(!Array.isArray(list))return;
  const byId=new Map(inventories.map(i=>[i.id,i]));
  list.forEach(i=>{if(i&&i.id&&Array.isArray(i.items)&&!byId.has(i.id))byId.set(i.id,i)});
  inventories=[...byId.values()].sort((a,b)=>b.time-a.time).slice(0,20);
  try{localStorage.setItem("scan-inventories",JSON.stringify(inventories))}catch(e){}
 }
};

/* ===== Registre unique + rapport + prix estimés ===== */
function priceFor(t){
 const key=t.cls&&t.cls.startsWith("deep:")?t.cls.slice(5):t.cls;
 const p=(window.SCAN_PRICES||{})[key];
 return Array.isArray(p)?p:null;
}
function fmtPrice(p){
 if(!p)return "prix non estimé";
 const f=n=>n>=1000?(Math.round(n/100)/10).toLocaleString("fr-FR")+" k€":n+" €";
 return "≈ "+f(p[0])+" – "+f(p[1]);
}
function registryKey(t){return (t.deepName||t.learnedName||t.cls||"objet").toLowerCase()}
function assignRegistry(t,now){
 const key=registryKey(t),area=Math.max(1,t.box[2]*t.box[3]);
 const activeRegs=new Set(S.tracks.map(x=>x.reg).filter(Boolean));
 let best=null,bs=0;
 for(const r of S.registry){
  if(r.key!==key||activeRegs.has(r.reg))continue;
  if(now-r.last>120000)continue;
  const ratio=Math.min(area,r.area)/Math.max(area,r.area);
  const dist=Math.hypot((t.box[0]+t.box[2]/2)-(r.box[0]+r.box[2]/2),(t.box[1]+t.box[3]/2)-(r.box[1]+r.box[3]/2));
  const diag=Math.hypot(S.sourceW||1,S.sourceH||1);
  const score=ratio*.6+Math.max(0,1-dist/(diag*.45))*.4;
  if(score>bs){bs=score;best=r}
 }
 if(best&&bs>.42){t.reg=best.reg;best.last=now;best.box=t.box.slice();best.area=area;
  best.best=Math.max(best.best,t.score);best.seenCount++;best.name=trackName(t);return best}
 const entry={reg:S.nextReg++,key,cls:t.cls,name:trackName(t),category:t.deepCategory||byClass[t.cls]?.category||"Objet",
  first:now,last:now,best:t.score,box:t.box.slice(),area,seenCount:1,price:priceFor(t),dist:t.dist!=null?t.dist:null};
 S.registry.push(entry);t.reg=entry.reg;if(window.__counterHook)__counterHook(entry);return entry;
}
function touchRegistry(t,now){
 const r=S.registry.find(x=>x.reg===t.reg);if(!r)return;
 r.last=now;r.box=t.box.slice();r.area=Math.max(1,t.box[2]*t.box[3]);
 r.best=Math.max(r.best,t.score);r.name=trackName(t);
 if(t.dist!=null)r.dist=t.dist;
 if(!r.price)r.price=priceFor(t);
}
function registryTotals(){
 let lo=0,hi=0,priced=0;
 S.registry.forEach(r=>{if(r.price){lo+=r.price[0];hi+=r.price[1];priced++}});
 return{count:S.registry.length,priced,lo,hi,mid:Math.round((lo+hi)/2)};
}
function renderReport(){
 const rows=S.registry.slice().sort((x,y)=>y.best-x.best);
 const tot=registryTotals();
 $("reportCount").textContent=tot.count+" objet"+(tot.count>1?"s":"")+" unique"+(tot.count>1?"s":"")+" · "+tot.priced+" estimé"+(tot.priced>1?"s":"");
 $("reportValue").textContent=tot.priced?("Valeur estimée : ≈ "+tot.lo.toLocaleString("fr-FR")+" – "+tot.hi.toLocaleString("fr-FR")+" €"):"Valeur estimée : —";
 $("reportResults").innerHTML=rows.map(r=>
  `<div class="db-row"><span class="db-icon">#${r.reg}</span><span class="db-main"><b>${esc(r.name)}</b><small>${esc(r.category)} · vu ${r.seenCount} fois · ${fmtPrice(r.price)}${fmtDist(r.dist)?" · ≈ "+fmtDist(r.dist):""}</small></span><span class="track-score">${Math.round(r.best*100)}%</span></div>`
 ).join("")||'<div class="empty">⌖<small>Aucun objet repéré pour le moment. Scanne une pièce !</small></div>';
}
$("reportCopy").addEventListener("click",async()=>{
 const tot=registryTotals();
 const lines=["SCAN STARK — RAPPORT DE SCAN",new Date().toLocaleString("fr-FR"),
  tot.count+" objets uniques, valeur estimée ≈ "+tot.lo.toLocaleString("fr-FR")+" – "+tot.hi.toLocaleString("fr-FR")+" €","",
  ...S.registry.slice().sort((x,y)=>y.best-x.best).map(r=>"#"+r.reg+" "+r.name+" — probabilité "+Math.round(r.best*100)+"% — "+fmtPrice(r.price)+(fmtDist(r.dist)?" — ≈ "+fmtDist(r.dist):""))];
 try{await navigator.clipboard.writeText(lines.join("\n"));toast("Rapport copié.")}
 catch(e){toast("Copie indisponible sur ce navigateur.",true)}
});
$("reportReset").addEventListener("click",()=>{
 S.registry=[];S.nextReg=1;S.sessionStarted=Date.now();S.tracks.forEach(t=>delete t.reg);
 renderReport();toast("Nouvelle session de scan : registre remis à zéro.");
});

/* ===== V10 : inventaire de pièce, comparaison, recherche guidée, partage, stats ===== */
let inventories=(()=>{try{const v=JSON.parse(localStorage.getItem("scan-inventories")||"[]");return Array.isArray(v)?v:[]}catch(e){return[]}})();
function persistInventories(){
 try{localStorage.setItem("scan-inventories",JSON.stringify(inventories))}catch(e){}
 window.ScanStarkSync?.push();
}
function snapshotItems(){
 return S.registry.slice().sort((x,y)=>y.best-x.best).slice(0,80).map(r=>({
  reg:r.reg,name:r.name,key:r.key,category:r.category,best:Math.round(r.best*100)/100,
  price:r.price||null,dist:r.dist!=null?Math.round(r.dist*100)/100:null,seenCount:r.seenCount}));
}
function itemsTotals(items){
 let lo=0,hi=0,priced=0;
 items.forEach(r=>{if(r.price){lo+=r.price[0];hi+=r.price[1];priced++}});
 return{count:items.length,priced,lo,hi,mid:Math.round((lo+hi)/2)};
}
function saveInventory(name){
 if(!S.registry.length)return null;
 const clean=String(name||"").trim().replace(/\s+/g," ").slice(0,40);
 const inv={id:"inv-"+Date.now().toString(36),name:clean||("Pièce du "+new Date().toLocaleDateString("fr-FR")),
  time:Date.now(),items:snapshotItems()};
 inventories.unshift(inv);inventories=inventories.slice(0,20);
 persistInventories();renderInventories();
 return inv;
}
function countByKey(items){
 const m=new Map();
 items.forEach(r=>{const k=r.key||norm(r.name);const e=m.get(k)||{name:r.name,n:0};e.n++;m.set(k,e)});
 return m;
}
function compareInventory(inv){
 const before=countByKey(inv.items),now=countByKey(snapshotItems());
 const added=[],gone=[];let same=0;
 now.forEach((e,k)=>{const b=before.get(k)?.n||0;if(e.n>b)added.push({name:e.name,n:e.n-b});same+=Math.min(e.n,b)});
 before.forEach((e,k)=>{const n=now.get(k)?.n||0;if(e.n>n)gone.push({name:e.name,n:e.n-n})});
 const bt=itemsTotals(inv.items),nt=itemsTotals(snapshotItems());
 return{added,gone,same,before:bt,now:nt,delta:nt.mid-bt.mid};
}
function fmtList(rows){return rows.map(r=>(r.n>1?r.n+"× ":"")+r.name).join(", ")}
function compareSummary(inv){
 const c=compareInventory(inv);
 if(!S.registry.length)return "Scanne d'abord la pièce en mode direct, puis je comparerai avec l'inventaire "+inv.name+".";
 let t="Comparaison avec "+inv.name+" : "+c.same+" objet"+(c.same>1?"s":"")+" toujours là";
 t+=c.added.length?(", nouveau : "+fmtList(c.added)):", rien de nouveau";
 t+=c.gone.length?(". Disparu : "+fmtList(c.gone)):", rien n'a disparu";
 t+=". Valeur estimée "+(c.delta>=0?"+":"−")+Math.abs(c.delta).toLocaleString("fr-FR")+" euros.";
 return t;
}
function sessionStats(){
 const tot=registryTotals();
 const cats=new Set(S.registry.map(r=>r.category)).size;
 const best=S.registry.reduce((m,r)=>Math.max(m,r.best),0);
 const risks=S.registry.filter(r=>RISK[(r.cls||"").startsWith("deep:")?r.cls.slice(5):r.cls]).length;
 return{dur:fmtTime(Date.now()-S.sessionStarted),count:tot.count,cats,best:Math.round(best*100),risks,tot};
}
function sessionStatsText(){
 const st=sessionStats();
 return "Session en cours depuis "+st.dur.replace(":", " minutes ")+" secondes : "+st.count+" objets uniques, "+st.cats+" catégories, meilleure probabilité "+st.best+" pour cent, valeur estimée environ "+st.tot.mid.toLocaleString("fr-FR")+" euros"+(st.risks?", et "+st.risks+" objet à risque repéré":"")+".";
}
function renderInventories(){
 const st=sessionStats();
 const stats=$("sessionStats");
 if(stats)stats.innerHTML=
  `<div class="stat"><b>${st.count}</b><small>OBJETS UNIQUES (SESSION)</small></div>`+
  `<div class="stat"><b>${st.dur}</b><small>DURÉE DE SESSION</small></div>`+
  `<div class="stat"><b>${st.tot.priced?"≈ "+st.tot.mid.toLocaleString("fr-FR")+" €":"—"}</b><small>VALEUR ESTIMÉE</small></div>`+
  `<div class="stat"><b>${st.cats}</b><small>CATÉGORIES</small></div>`+
  `<div class="stat"><b>${st.best} %</b><small>MEILLEURE PROBABILITÉ</small></div>`+
  `<div class="stat"><b>${st.risks}</b><small>OBJETS À RISQUE</small></div>`;
 const list=$("inventoryList");if(!list)return;
 list.innerHTML=inventories.map(inv=>{
  const t=itemsTotals(inv.items);
  return `<div class="db-row"><span class="db-icon">▦</span><span class="db-main"><b>${esc(inv.name)}</b><small>${new Date(inv.time).toLocaleString("fr-FR")} · ${t.count} objets · valeur ≈ ${t.lo.toLocaleString("fr-FR")} – ${t.hi.toLocaleString("fr-FR")} €</small></span><span class="inv-actions"><button data-compare="${inv.id}">COMPARER</button><button data-share-inv="${inv.id}">PARTAGER</button><button data-del-inv="${inv.id}">✕</button></span></div>`;
 }).join("")||'<div class="empty">⌖<small>Aucun inventaire enregistré. Scanne une pièce, donne-lui un nom, puis ENREGISTRER.</small></div>';
}
function renderCompare(inv){
 const box=$("compareResult");if(!box)return;
 if(!S.registry.length){box.innerHTML='<p class="modal-note">Scanne d\'abord la pièce en mode direct (objets repérés dans le registre), puis relance la comparaison.</p>';return}
 const c=compareInventory(inv);
 const row=(label,rows,cls)=>`<div class="compare-row ${cls}"><b>${label}</b><span>${rows.length?esc(fmtList(rows)):"—"}</span></div>`;
 box.innerHTML=`<div class="compare-box"><b>Comparaison avec « ${esc(inv.name)} »</b>`+
  `<small>${c.same} toujours là · valeur ${c.before.mid.toLocaleString("fr-FR")} € → ${c.now.mid.toLocaleString("fr-FR")} € (${c.delta>=0?"+":"−"}${Math.abs(c.delta).toLocaleString("fr-FR")} €)</small>`+
  row("＋ NOUVEAU",c.added,"added")+row("－ DISPARU",c.gone,"gone")+
  `<small>Comparaison par type d'objet repéré : un objet non détecté peut être simplement hors champ ou mal éclairé.</small></div>`;
}
function reportText(title,items){
 const t=itemsTotals(items);
 return ["SCAN STARK — "+title,new Date().toLocaleString("fr-FR"),
  t.count+" objets uniques, valeur estimée ≈ "+t.lo.toLocaleString("fr-FR")+" – "+t.hi.toLocaleString("fr-FR")+" € (indicatif)","",
  ...items.slice().sort((x,y)=>y.best-x.best).map(r=>"#"+r.reg+" "+r.name+" — probabilité "+Math.round(r.best*100)+"% — "+fmtPrice(r.price)+(fmtDist(r.dist)?" — ≈ "+fmtDist(r.dist):""))
 ].join("\n");
}
async function shareText(title,text){
 try{
  if(navigator.share){await navigator.share({title:"Scan Stark — "+title,text});return}
  throw new Error("partage natif indisponible");
 }catch(e){
  if(e&&e.name==="AbortError")return;
  try{await navigator.clipboard.writeText(text);toast("Partage natif indisponible : texte copié, colle-le où tu veux.");return}catch(e2){}
  const a=document.createElement("a"),u=URL.createObjectURL(new Blob([text],{type:"text/plain"}));
  a.href=u;a.download="scan-stark-rapport.txt";a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);
  toast("Rapport téléchargé en fichier texte.");
 }
}
function shareReport(){
 if(!S.registry.length){toast("Aucun objet repéré pour le moment : scanne une pièce d'abord.",true);return}
 shareText("Rapport de scan",reportText("RAPPORT DE SCAN",snapshotItems()));
}
$("inventorySave")?.addEventListener("click",()=>{
 const inv=saveInventory($("inventoryName").value);
 if(!inv){toast("Aucun objet repéré pour le moment : scanne d'abord la pièce.",true);return}
 $("inventoryName").value="";
 toast("Inventaire « "+inv.name+" » enregistré : "+inv.items.length+" objets.");
});
$("inventoryList")?.addEventListener("click",e=>{
 const cmp=e.target.closest("[data-compare]"),shr=e.target.closest("[data-share-inv]"),del=e.target.closest("[data-del-inv]");
 if(cmp){const inv=inventories.find(i=>i.id===cmp.dataset.compare);if(inv){renderCompare(inv);speak(compareSummary(inv))}}
 if(shr){const inv=inventories.find(i=>i.id===shr.dataset.shareInv);if(inv)shareText("Inventaire "+inv.name,reportText("INVENTAIRE : "+inv.name.toUpperCase(),inv.items))}
 if(del){inventories=inventories.filter(i=>i.id!==del.dataset.delInv);persistInventories();renderInventories();toast("Inventaire supprimé.")}
});
$("reportShare")?.addEventListener("click",shareReport);

/* Recherche guidée : « cherche le clavier » */
function seekLabel(raw){
 let t=String(raw||"").trim();
 t=t.replace(/^(cherche|recherche|trouve(-| )moi|trouve|où est|ou est|où se trouve|ou se trouve)\s+/i,"");
 t=t.replace(/^(le|la|les|l'|un|une|des|mon|ma|mes)\s+/i,"");
 return t.trim();
}
function seekMatch(t,q){
 if(!q||q.length<3)return false;
 const names=[trackName(t),t.deepName||"",t.learnedName||"",byClass[t.cls]?.name||"",...(byClass[t.cls]?.synonyms||[])];
 return names.some(n=>{const nn=norm(n||"");return nn.length>=3&&(nn.includes(q)||q.includes(nn))});
}
function cancelSeek(){
 S.seek=null;$("seekBar")?.classList.add("hidden");
}
function startSeek(raw){
 const label=seekLabel(raw),q=norm(label);
 if(!label){speak("Dis-moi quoi chercher, par exemple : cherche le clavier.");return}
 const found=visibleTracks().find(t=>seekMatch(t,q));
 if(found){
  S.locked=found.id;renderTrackList();updateFocus();
  const d=fmtDist(distOf(found));
  speak("Trouvé : "+trackName(found)+", "+positionOf(found)+(d?", à environ "+d:"")+". Je l'ai ciblé.");
  return;
 }
 S.seek={q,label,started:Date.now()};
 const bar=$("seekBar");if(bar){bar.classList.remove("hidden");$("seekText").textContent="⌕ Recherche : "+label+" — balaye lentement la pièce";}
 const deep=(window.SCAN_DEEP_LABELS||[]).find(([en,fr])=>norm(fr).includes(q)||q.includes(norm(fr)));
 const inDirect=OBJECTS.some(o=>norm(o.name).includes(q)||(o.synonyms||[]).some(sy=>norm(sy).includes(q)));
 if(deep&&!inDirect){
  E.deepQuery.value=deep[0];
  speak("Je cherche "+label+". Il n'est pas dans les 80 objets du mode direct : balaye la pièce, et si je ne le trouve pas, lance le scan approfondi, je l'ai préparé pour le chercher.");
 }else{
  speak("Je cherche "+label+". Balaye lentement la pièce, je te préviens dès que je le vois.");
 }
}
function checkSeek(){
 if(!S.seek)return;
 if(Date.now()-S.seek.started>90000){
  const label=S.seek.label;cancelSeek();
  speak("Je n'ai pas trouvé "+label+" en 90 secondes. Essaie le scan approfondi sur une image figée, ou rapproche-toi.");
  return;
 }
 const t=visibleTracks().find(x=>seekMatch(x,S.seek.q));
 if(!t)return;
 const label=S.seek.label;cancelSeek();
 S.locked=t.id;renderTrackList();updateFocus();
 try{navigator.vibrate&&navigator.vibrate([80,40,80])}catch(e){}
 const d=fmtDist(distOf(t));
 speak("Trouvé : "+trackName(t)+", "+positionOf(t)+(d?", à environ "+d:"")+", "+Math.round(t.score*100)+" pour cent de confiance. Je l'ai ciblé.");
}
setInterval(checkSeek,600);
$("seekCancel")?.addEventListener("click",()=>{cancelSeek();toast("Recherche arrêtée.")});
$("seekBtn")?.addEventListener("click",()=>{
 const v=$("seekTextInput").value;if(!v.trim())return;
 closeModal();startSeek(v);
});
$("seekTextInput")?.addEventListener("keydown",e=>{if(e.key==="Enter")$("seekBtn").click()});


/* ===== V11 : aide intégrée, réseau, robustesse ===== */
document.querySelectorAll("[data-cmd]").forEach(b=>b.addEventListener("click",()=>{closeModal();handleVoice(b.dataset.cmd)}));
$("helpHomeBtn")?.addEventListener("click",()=>openModal("helpModal"));
function updateNet(){
 const bar=$("netBar");if(!bar)return;
 if(!navigator.onLine){S.wasOffline=true;bar.classList.remove("hidden");diag("Hors ligne détecté","warning")}
 else{bar.classList.add("hidden");if(S.wasOffline){S.wasOffline=false;diag("Connexion rétablie");if(!E.work.classList.contains("hidden"))toast("Connexion rétablie.")}}
}
window.addEventListener("offline",updateNet);
window.addEventListener("online",updateNet);
updateNet();
let lastGlobalErrorToast=0;
window.addEventListener("error",e=>{diag("Erreur page : "+(e.message||"inconnue"),"error")});
window.addEventListener("unhandledrejection",e=>{
 diag("Promesse rejetée : "+(e.reason?.message||String(e.reason||"inconnue")),"error");
 if(Date.now()-lastGlobalErrorToast>30000&&!E.work.classList.contains("hidden")){
  lastGlobalErrorToast=Date.now();
  toast("Petit souci technique journalisé (Menu → Journal diagnostic). Le scan continue si possible.",true);
 }
});


/* ===== Modes d'analyse : rapide / normal / approfondi (direct) ===== */
function setMode(mode){
 S.mode=mode;try{localStorage.setItem("scan-mode",mode)}catch(e){}
 if(mode==="rapide"){S.quality="eco";E.threshold.value=55;setThreshold(55)}
 else if(mode==="normal"){S.quality="balanced";E.threshold.value=45;setThreshold(45)}
 else{S.quality="balanced";E.threshold.value=40;setThreshold(40)}
 E.quality.value=S.quality;E.qualityNote.textContent=cfg[S.quality].label;
 $("analyseLabel").textContent=mode==="approfondi"?"ANALYSE ⬢":mode==="rapide"?"ANALYSE ⚡":"ANALYSE";
 document.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("selected",b.dataset.mode===mode));
 $("analyseStatus").textContent="Mode actuel : "+mode+(mode==="approfondi"?" — passe approfondie en direct toutes les quelques secondes, le direct rapide continue entre les passes.":"");
 diag("Mode d'analyse : "+mode);
 if(mode==="approfondi")scheduleDeepLive(300);
 else{clearTimeout(S.deepLiveTimer);S.tracks=S.tracks.filter(t=>!String(t.cls).startsWith("deep:"));renderTrackList();updateFocus()}
}
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
 setMode(b.dataset.mode);closeModal();
 toast(b.dataset.mode==="approfondi"?"Analyse approfondie en direct : laisse quelques secondes par passe (1er lancement ~155 Mo, Wi-Fi).":"Mode "+b.dataset.mode+" activé.");
}));
function scheduleDeepLive(delay=900){
 clearTimeout(S.deepLiveTimer);
 if(S.mode!=="approfondi")return;
 S.deepLiveTimer=setTimeout(deepLivePass,delay);
}
function deepLivePass(){
 if(S.mode!=="approfondi"||S.deepLiveBusy||S.paused||S.deepFrozen){scheduleDeepLive(1200);return}
 const src=sourceElement(),w0=S.imageMode?E.photo.naturalWidth:E.video.videoWidth,h0=S.imageMode?E.photo.naturalHeight:E.video.videoHeight;
 if(!w0||!h0){scheduleDeepLive(1500);return}
 S.deepLiveBusy=true;S.deepLiveW=w0;S.deepLiveH=h0;
 const maxW=640,scale=Math.min(1,maxW/w0);
 const w=Math.max(1,Math.round(w0*scale)),h=Math.max(1,Math.round(h0*scale));
 const c=document.createElement("canvas");c.width=w;c.height=h;
 const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(src,0,0,w,h);
 const data=ctx.getImageData(0,0,w,h);
 deepWorker().postMessage({t:"infer",id:++S.deepSeq,buf:data.data.buffer,w,h,labels:DEEP_LABELS.map(d=>d.q)},[data.data.buffer]);
}
function deepLiveResult(m){
 S.deepLiveBusy=false;
 const byQ=Object.fromEntries(DEEP_LABELS.map(d=>[d.q,d]));
 const scale=S.deepLiveW/Math.min(640,S.deepLiveW);
 let items=(m.items||[]).filter(o=>o.score>=.08&&o.box)
  .map(o=>{const b=o.box;return{label:o.label,score:o.score,
   box:[Math.max(0,b.xmin*scale),Math.max(0,b.ymin*scale),
        Math.min(S.deepLiveW,b.xmax*scale)-Math.max(0,b.xmin*scale),
        Math.min(S.deepLiveH,b.ymax*scale)-Math.max(0,b.ymin*scale)]}})
  .filter(o=>o.box[2]>10&&o.box[3]>10&&o.box[2]*o.box[3]<.97*S.deepLiveW*S.deepLiveH)
  .sort((x,y)=>y.score-x.score);
 const kept=[];
 for(const o of items){
  if(kept.some(k=>iou(k.box,o.box)>.55))continue;
  if(S.tracks.some(t=>!String(t.cls).startsWith("deep:")&&iou(t.box,o.box)>.6))continue;
  kept.push(o);if(kept.length>=24)break;
 }
 const deepTracks=kept.map(o=>({id:S.nextId++,cls:"deep:"+o.label,box:o.box,velocity:[0,0,0,0],
  score:o.score,seen:performance.now(),missed:0,alpha:1,matched:true,
  deepName:byQ[o.label]?.fr||o.label,deepCategory:byQ[o.label]?.cat||"Approfondi"}));
 deepTracks.forEach(t=>{t.dist=estimateDistance(t);assignRegistry(t,performance.now());logDetection(t)});
 S.tracks=[...S.tracks.filter(t=>!String(t.cls).startsWith("deep:")),...deepTracks];
 checkRiskAlerts();renderTrackList();updateFocus();
 $("analyseStatus").textContent="Mode approfondi : dernière passe "+(m.ms/1000).toFixed(1)+" s, "+deepTracks.length+" objet(s) en plus des 80 du direct.";
 diag("Passe approfondie directe : "+deepTracks.length+" objet(s) en "+(m.ms/1000).toFixed(1)+" s");
 scheduleDeepLive(700);
}
setMode(["rapide","normal","approfondi"].includes(S.mode)?S.mode:"normal");

/* ===== Compteur d'objets qui passent ===== */
(function(){
 const sel=$("counterType");
 OBJECTS.slice().sort((x,y)=>x.name.localeCompare(y.name,"fr")).forEach(o=>sel.add(new Option(o.name,o.id)));
 sel.value="car";
 let inf=false;
 $("counterInf").addEventListener("click",()=>{
  inf=!inf;$("counterInf").classList.toggle("selected",inf);
  $("counterTarget").disabled=inf;
  $("counterStatus").textContent=inf?"Mode infini : compte sans limite.":"Mode nombre : choisis combien en compter.";
 });
 function badge(){
  const b=$("counterBadge");
  if(!S.counter){b.classList.add("hidden");return}
  b.classList.remove("hidden");
  b.innerHTML="🔢 "+esc(S.counter.name)+"<b>"+S.counter.count+(S.counter.target?" / "+S.counter.target:" / ∞")+"</b>";
 }
 window.__counterHook=entry=>{
  if(!S.counter||entry.cls!==S.counter.cls)return;
  S.counter.count++;badge();
  try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
  $("counterStatus").textContent=S.counter.count+" "+S.counter.name+" compté(s)"+(S.counter.target?" sur "+S.counter.target:" (infini)")+".";
  if(S.counter.target&&S.counter.count>=S.counter.target){
   toast("🎯 Objectif atteint : "+S.counter.count+" "+S.counter.name+" !");
   try{navigator.vibrate&&navigator.vibrate([120,60,120,60,250])}catch(e){}
   if(window.__speak)speak("Objectif atteint : "+S.counter.count+" "+S.counter.name+" comptés.");
   S.counter.done=true;
  }
 };
 $("counterStart").addEventListener("click",()=>{
  const cls=sel.value,name=byClass[cls]?.name||cls;
  const target=inf?0:Math.max(1,Math.min(9999,parseInt($("counterTarget").value)||10));
  S.counter={cls,name,target,count:0,done:false};
  badge();closeModal();renderTrackList();updateFocus();
  toast("Compteur lancé : je ne cherche que « "+name+" »"+(target?", objectif "+target:", en infini")+".");
  diag("Compteur lancé : "+name+" objectif "+(target||"infini"));
 });
 $("counterStop").addEventListener("click",()=>{
  const c=S.counter;S.counter=null;badge();renderTrackList();updateFocus();
  $("counterStatus").textContent=c?("Compteur arrêté à "+c.count+" "+c.name+"."):"Compteur arrêté.";
  toast("Compteur arrêté.");
 });
})();

/* ===== V14 : suivi visuel 24+ ips entre les détections =====
   Template matching léger sur image 160 px : chaque cadre est recollé
   à l'objet ~30 fois/s, la détection IA corrige en arrière-plan. */
const FLOW_W=128;let flowCanvas=null,flowGray=null,flowPrevAt=0,flowFpsStamps=[];
function flowFrame(){
 const src=sourceElement(),w0=S.imageMode?E.photo.naturalWidth:E.video.videoWidth,h0=S.imageMode?E.photo.naturalHeight:E.video.videoHeight;
 if(!w0||!h0)return null;
 const h=Math.max(1,Math.round(FLOW_W*h0/w0));
 if(!flowCanvas){flowCanvas=document.createElement("canvas")}
 flowCanvas.width=FLOW_W;flowCanvas.height=h;
 const ctx=flowCanvas.getContext("2d",{willReadFrequently:true});
 ctx.drawImage(src,0,0,FLOW_W,h);
 const d=ctx.getImageData(0,0,FLOW_W,h).data,g=new Uint8Array(FLOW_W*h);
 for(let i=0,j=0;i<d.length;i+=4,j++)g[j]=(d[i]*3+d[i+1]*5+d[i+2]*2)/10;
 return{g,h,scale:FLOW_W/w0};
}
function flowTemplate(t,f){
 const cx=(t.box[0]+t.box[2]/2)*f.scale,cy=(t.box[1]+t.box[3]/2)*f.scale;
 const tpl=new Uint8Array(64);
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
  const px=Math.max(0,Math.min(FLOW_W-1,Math.round(cx+(x-3.5)*2)));
  const py=Math.max(0,Math.min(f.h-1,Math.round(cy+(y-3.5)*2)));
  tpl[y*8+x]=f.g[py*FLOW_W+px];
 }
 t.flowTpl=tpl;t.flowAt=performance.now();
}
function flowTrack(now){
 if(S.paused||S.deepFrozen||!S.tracks.length)return;
 if(now-flowPrevAt<25)return; /* ~40 ips de suivi visuel */
 const dt=Math.min(.1,(now-flowPrevAt)/1000||.033);flowPrevAt=now;
 const f=flowFrame();if(!f)return;
 flowFpsStamps.push(now);flowFpsStamps=flowFpsStamps.filter(ts=>now-ts<2000);
 if(E.inferFps&&S.mode!=="approfondi")E.inferFps.textContent=(flowFpsStamps.length/2).toFixed(0)+" ips suivi";
 for(const t of S.tracks){
  if(t.alpha<.2||String(t.cls).startsWith("deep:"))continue;
  if(!t.flowTpl||now-t.flowAt>700){flowTemplate(t,f);continue}
  const cx=(t.box[0]+t.box[2]/2)*f.scale+(t.velocity?.[0]||0)*dt*f.scale;
  const cy=(t.box[1]+t.box[3]/2)*f.scale+(t.velocity?.[1]||0)*dt*f.scale;
  let best=1e9,bx=0,by=0;
  for(let oy=-10;oy<=10;oy+=2)for(let ox=-10;ox<=10;ox+=2){
   let sad=0;
   for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    const px=Math.round(cx+ox+(x-3.5)*2),py=Math.round(cy+oy+(y-3.5)*2);
    if(px<0||py<0||px>=FLOW_W||py>=f.h){sad+=255;continue}
    sad+=Math.abs(f.g[py*FLOW_W+px]-t.flowTpl[y*8+x]);
   }
   if(sad<best){best=sad;bx=ox;by=oy}
  }
  if(best/64<42){
   const dx=bx/f.scale,dy=by/f.scale;
   t.box[0]+=dx;t.box[1]+=dy;
   t.velocity=[(t.velocity?.[0]||0)*.6+(dx/dt)*.4,(t.velocity?.[1]||0)*.6+(dy/dt)*.4,t.velocity?.[2]||0,t.velocity?.[3]||0];
   if(now-t.flowAt>350)flowTemplate(t,f);
  }
 }
}

/* ===== V17 : tout compter (bibliothèque) + titres OCR + prix ===== */
(function(){
 let reportText="";
 const status=t=>{$("shelfStatus").textContent=t};
 function capture(){
  const src=sourceElement(),w=S.imageMode?E.photo.naturalWidth:E.video.videoWidth,h=S.imageMode?E.photo.naturalHeight:E.video.videoHeight;
  if(!w||!h)return null;
  const c=document.createElement("canvas");c.width=w;c.height=h;
  c.getContext("2d").drawImage(src,0,0,w,h);return c;
 }
 function rotated(c,deg){
  const o=document.createElement("canvas");
  if(deg===90||deg===-90){o.width=c.height;o.height=c.width}else{o.width=c.width;o.height=c.height}
  const x=o.getContext("2d");x.translate(o.width/2,o.height/2);x.rotate(deg*Math.PI/180);
  x.drawImage(c,-c.width/2,-c.height/2);return o;
 }
 async function loadTesseract(){
  if(window.Tesseract)return;
  await new Promise((res,rej)=>{
   const s=document.createElement("script");
   s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
   s.onload=res;s.onerror=()=>rej(new Error("OCR indisponible (réseau ?)"));
   document.head.appendChild(s);
  });
 }
 function cleanTitles(texts){
  const seen=new Set(),out=[];
  for(const tx of texts)for(let line of String(tx||"").split("\n")){
   line=line.replace(/[|_~^<>{}[\]\\]/g," ").replace(/\s+/g," ").trim();
   if(line.length<3||line.length>70)continue;
   if(!/[A-Za-zÀ-ÿ]{3}/.test(line))continue;
   const letters=(line.match(/[A-Za-zÀ-ÿ]/g)||[]).length;
   if(letters/line.length<.55)continue;
   const k=line.toLowerCase();
   if(seen.has(k))continue;seen.add(k);out.push(line);
  }
  return out.slice(0,120);
 }
 window.__shelfDeep=m=>{
  window.__shelfPending=false;
  const items=(m.items||[]).filter(o=>o.score>=.07&&o.box);
  const byQ=Object.fromEntries(DEEP_LABELS.map(d=>[d.q,d]));
  const kept=[];
  for(const o of items.sort((x,y)=>y.score-x.score)){
   const b=[o.box.xmin,o.box.ymin,o.box.xmax-o.box.xmin,o.box.ymax-o.box.ymin];
   if(kept.some(k=>k.label===o.label&&iou(k.b,b)>.45))continue;
   kept.push({label:o.label,score:o.score,b});
  }
  const counts={};
  kept.forEach(o=>{const n=byQ[o.label]?.fr||o.label;counts[n]=(counts[n]||0)+1});
  window.__shelfCounts=counts;window.__shelfDone&&__shelfDone();
 };
 function deepCount(canvas){
  return new Promise(res=>{
   window.__shelfDone=res;window.__shelfPending=true;
   const maxW=900,scale=Math.min(1,maxW/canvas.width);
   const w=Math.round(canvas.width*scale),h=Math.round(canvas.height*scale);
   const c=document.createElement("canvas");c.width=w;c.height=h;
   const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(canvas,0,0,w,h);
   const data=ctx.getImageData(0,0,w,h);
   const labels=["book","notebook","magazine","board game","toy","plant","clock","vase","box","cardboard box","bottle","cup","teddy bear","photo frame","candle","lamp","speaker","game console","video game case"];
   deepWorker().postMessage({t:"infer",id:++S.deepSeq,buf:data.data.buffer,w,h,labels},[data.data.buffer]);
   setTimeout(()=>{if(window.__shelfPending){window.__shelfPending=false;window.__shelfCounts=window.__shelfCounts||{};res()}},180000);
  });
 }
 $("shelfStart").addEventListener("click",async()=>{
  const canvas=capture();
  if(!canvas){toast("Active d'abord la caméra ou importe une image.",true);return}
  $("shelfStart").disabled=true;$("shelfResults").innerHTML="";
  try{
   status("📚 Comptage des objets (vision)…");
   window.__shelfCounts=null;
   await deepCount(canvas);
   const counts=window.__shelfCounts||{};
   status("🔤 Lecture des titres (OCR français + anglais, tranches tournées incluses)…");
   await loadTesseract();
   const worker=await Tesseract.createWorker(["fra","eng"]);
   const texts=[];
   for(const deg of[0,90,-90]){
    status("🔤 Lecture des titres… orientation "+(deg===0?"normale":deg+"°"));
    const{data}=await worker.recognize(rotated(canvas,deg));
    texts.push(data.text);
   }
   await worker.terminate();
   const titles=cleanTitles(texts);
   const booksVision=counts["livre"]||0;
   const bookPrice=(window.SCAN_PRICES||{})["book"]||[5,60];
   const nBooks=Math.max(booksVision,titles.length);
   let totalMin=0,totalMax=0;const lines=[];
   lines.push("📚 Livres : "+nBooks+" (vision "+booksVision+" · titres lus "+titles.length+") — prix estimé par livre ≈ "+bookPrice[0]+"–"+bookPrice[1]+" €");
   totalMin+=nBooks*bookPrice[0];totalMax+=nBooks*bookPrice[1];
   for(const[name,n]of Object.entries(counts)){
    if(name==="livre")continue;
    const q=(DEEP_LABELS.find(d=>d.fr===name)||{}).q;
    const p=(window.SCAN_PRICES||{})[q];
    lines.push("• "+name+" × "+n+(p?" — ≈ "+p[0]+"–"+p[1]+" € pièce":" — prix non estimé"));
    if(p){totalMin+=n*p[0];totalMax+=n*p[1]}
   }
   if(titles.length){lines.push("","🔤 Titres lus ("+titles.length+") :");titles.forEach((t,i)=>lines.push((i+1)+". "+t+" — ≈ "+bookPrice[0]+"–"+bookPrice[1]+" €"))}
   else lines.push("","🔤 Aucun titre lisible : rapproche-toi, lumière franche, tranches bien nettes.");
   lines.push("","💶 Valeur totale estimée : ≈ "+totalMin+" – "+totalMax+" € (estimation, état/édition inconnus)");
   reportText=lines.join("\n");
   $("shelfResults").innerHTML="<pre class=\"shelf-report\">"+esc(reportText)+"</pre>";
   status("✅ Scan complet terminé : "+nBooks+" livre(s), "+titles.length+" titre(s) lu(s).");
   if(window.__speak)speak("Scan terminé. "+nBooks+" livres, "+titles.length+" titres lus. Valeur estimée entre "+totalMin+" et "+totalMax+" euros.");
  }catch(e){
   status("⚠ "+(e.message||e)+" — réessaie en Wi-Fi, bien face à l'étagère.");
  }finally{$("shelfStart").disabled=false}
 });
 $("shelfCopy").addEventListener("click",async()=>{
  if(!reportText){toast("Lance d'abord un scan complet.",true);return}
  try{await navigator.clipboard.writeText(reportText);toast("Rapport copié ✓")}catch(e){toast("Copie impossible ici.",true)}
 });
})();
})();
