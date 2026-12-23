/* Synchronisation Google (Firebase Auth + Firestore).
   Sauvegarde par utilisateur : fiches d'appareils personnalisées, échantillons
   d'apprentissage (empreintes visuelles), historique et réglages.
   Aucune image n'est envoyée : seulement des empreintes mathématiques. */
(() => {
"use strict";
const $=id=>document.getElementById(id);
const cfg=window.FIREBASE_CONFIG;
let user=null,db=null,pushing=false,pushTimer=0;
const ready=!!(cfg&&cfg.apiKey&&!/REMPLACER/.test(cfg.apiKey)&&window.firebase);
function status(msg){const el=$("accountStatus");if(el)el.textContent=msg}
function toast(msg,err){if(window.ScanStarkApp?.toast)ScanStarkApp.toast(msg,err)}
function diag(msg){if(window.ScanStarkApp?.diag)ScanStarkApp.diag(msg)}
if(ready){
 try{firebase.initializeApp(cfg);db=firebase.firestore()}catch(e){console.warn("Firebase",e)}
}
function localCustomDevices(){
 try{const d=JSON.parse(localStorage.getItem("scan-custom-devices")||"[]");return Array.isArray(d)?d:[]}catch(e){return[]}
}
async function pull(){
 if(!user||!db)return;
 status("Synchronisation depuis ton compte Google…");
 try{
  const snap=await db.collection("users").doc(user.uid).get();
  if(snap.exists){
   const data=snap.data()||{};
   if(Array.isArray(data.customDevices)&&data.customDevices.length&&window.ScanStarkApp)
     ScanStarkApp.addCustomDevices(data.customDevices);
   if(data.settings&&window.ScanStarkApp)ScanStarkApp.applySettings(data.settings);
   if(Array.isArray(data.inventories)&&window.ScanStarkApp)ScanStarkApp.setInventories(data.inventories);
   if(Array.isArray(data.history)&&data.history.length){
    try{
     const local=JSON.parse(localStorage.getItem("scan-history")||"[]");
     const seen=new Set(local.map(x=>x.time+"|"+x.cls));
     const merged=[...local,...data.history.filter(x=>!seen.has(x.time+"|"+x.cls))]
       .sort((a,b)=>b.time-a.time).slice(0,250);
     localStorage.setItem("scan-history",JSON.stringify(merged));
     if(window.ScanStarkApp)ScanStarkApp.setHistory(merged);
    }catch(e){}
   }
  }
  const samplesSnap=await db.collection("users").doc(user.uid).collection("samples").get();
  if(!samplesSnap.empty&&window.ScanStarkLearning){
   const samples=samplesSnap.docs.map(d=>d.data());
   await ScanStarkLearning.importJSON(JSON.stringify({format:"scan-stark-learning-v1",samples}));
   if(window.ScanStarkApp)ScanStarkApp.refreshLearned();
  }
  status("Connecté : "+(user.email||user.displayName||"compte Google")+" · appareils, apprentissage et inventaires synchronisés.");
  diag("Synchronisation Google : données récupérées");
 }catch(e){
  console.warn("Pull sync",e);
  status("Connecté, mais synchronisation impossible pour le moment : "+e.message);
 }
}
async function pushNow(){
 if(!user||!db||pushing)return;
 pushing=true;
 try{
  const settings=window.ScanStarkApp?ScanStarkApp.getSettings():{};
  let history=[];try{history=JSON.parse(localStorage.getItem("scan-history")||"[]")}catch(e){}
  const inventories=window.ScanStarkApp?ScanStarkApp.getInventories():[];
  await db.collection("users").doc(user.uid).set({
   customDevices:localCustomDevices(),settings,history:history.slice(0,250),inventories,
   email:user.email||"",updatedAt:Date.now()
  },{merge:true});
  if(window.ScanStarkLearning){
   const exported=JSON.parse(await ScanStarkLearning.exportJSON());
   const samples=(exported.samples||[]).slice(0,300);
   const col=db.collection("users").doc(user.uid).collection("samples");
   const existing=await col.get();
   const keep=new Set(samples.map(s=>s.deviceId+"_"+s.created));
   const batch=db.batch();
   samples.forEach(s=>batch.set(col.doc(s.deviceId+"_"+s.created),s));
   existing.docs.forEach(d=>{if(!keep.has(d.id))batch.delete(d.ref)});
   await batch.commit();
  }
  status("Connecté : "+(user.email||"compte Google")+" · tout est sauvegardé ("+new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})+").");
  diag("Synchronisation Google : sauvegarde envoyée");
 }catch(e){
  console.warn("Push sync",e);
  status("Sauvegarde Google impossible pour le moment : "+e.message);
 }finally{pushing=false}
}
function push(){
 if(!user)return;
 clearTimeout(pushTimer);pushTimer=setTimeout(pushNow,1200);
}
async function login(){
 if(!ready){toast("Connexion Google pas encore configurée.",true);return}
 if(user){await firebase.auth().signOut();return}
 const provider=new firebase.auth.GoogleAuthProvider();
 try{await firebase.auth().signInWithPopup(provider)}
 catch(e){
  if(e.code==="auth/popup-blocked"||e.code==="auth/popup-closed-by-user"||e.code==="auth/cancelled-popup-request"){
   try{await firebase.auth().signInWithRedirect(provider)}catch(e2){toast("Connexion impossible : "+e2.message,true)}
  }else toast("Connexion impossible : "+e.message,true);
 }
}
const btn=$("loginBtn");
if(btn)btn.addEventListener("click",login);
if(ready){
 firebase.auth().getRedirectResult().catch(e=>console.warn("Redirect auth",e));
 firebase.auth().onAuthStateChanged(async u=>{
  user=u;
  if(btn)btn.textContent=u?"Déconnexion ("+(u.email||"Google")+")":"G　Connexion Google";
  if(u){await pull();push()}
  else status("Non connecté : tes appareils appris restent sur ce téléphone uniquement. Connecte-toi pour les retrouver partout.");
 });
}else{
 status("Connexion Google en cours de configuration.");
}
window.ScanStarkSync={push,get user(){return user}};
})();
