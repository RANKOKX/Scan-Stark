/* Module d'apprentissage facultatif : embeddings MobileNet + kNN cosinus en IndexedDB.
   Aucun entraînement de poids : les empreintes et exemples restent sur l'appareil. */
(() => {
"use strict";
const DB="scan-stark-learning-v2", STORE="samples";
let db=null, net=null, loading=null;
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:"key",autoIncrement:true});r.onsuccess=()=>{db=r.result;resolve(db)};r.onerror=()=>reject(r.error)})}
async function ensureDB(){if(!db)await openDB();return db}
async function loadNet(onStatus=()=>{}){
 if(net)return net;if(loading)return loading;
 loading=(async()=>{onStatus("Chargement de MobileNet…");if(!window.tf||!window.mobilenet)throw new Error("TensorFlow.js ou MobileNet indisponible");
  await tf.ready();net=await mobilenet.load({version:2,alpha:0.5});onStatus("Empreintes visuelles prêtes");return net})();
 try{return await loading}finally{loading=null}
}
async function embedding(canvas){
 const model=await loadNet();const t=model.infer(canvas,true);const values=await t.data();t.dispose();
 // Normalisation L2 pour comparaison cosinus rapide.
 let norm=Math.sqrt(values.reduce((s,v)=>s+v*v,0))||1;return Array.from(values,v=>v/norm);
}
async function add(deviceId,label,canvas){
 await ensureDB();const vector=await embedding(canvas);
 return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).add({deviceId,label,vector,created:Date.now()});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});
}
async function all(){await ensureDB();return new Promise((resolve,reject)=>{const r=db.transaction(STORE).objectStore(STORE).getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error)})}
async function remove(deviceId){await ensureDB();const rows=await all();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite"),s=tx.objectStore(STORE);rows.filter(x=>x.deviceId===deviceId).forEach(x=>s.delete(x.key));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
async function classify(canvas){
 const q=await embedding(canvas), rows=await all();if(!rows.length)return null;
 const scored=rows.map(r=>({label:r.label,deviceId:r.deviceId,score:q.reduce((s,v,i)=>s+v*(r.vector[i]||0),0)})).sort((a,b)=>b.score-a.score);
 // k=3, vote pondéré. Seuil volontairement prudent, calibrage utilisateur nécessaire.
 const top=scored.slice(0,3),votes={};top.forEach(x=>votes[x.label]=(votes[x.label]||0)+Math.max(0,x.score));
 const winner=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0];
 return winner?{label:winner[0],similarity:Math.max(...top.filter(x=>x.label===winner[0]).map(x=>x.score)),deviceId:top.find(x=>x.label===winner[0]).deviceId}:null;
}
async function exportJSON(){const rows=await all();return JSON.stringify({format:"scan-stark-learning-v1",exported:new Date().toISOString(),samples:rows.map(({deviceId,label,vector,created})=>({deviceId,label,vector,created}))})}
async function importJSON(text){const parsed=JSON.parse(text);if(!parsed||parsed.format!=="scan-stark-learning-v1"||!Array.isArray(parsed.samples))throw new Error("Fichier d'apprentissage non reconnu");await ensureDB();const existing=new Set((await all()).map(x=>x.deviceId+"|"+x.created));const tx=db.transaction(STORE,"readwrite"),s=tx.objectStore(STORE);parsed.samples.forEach(x=>{if(x.deviceId&&x.label&&Array.isArray(x.vector)&&!existing.has(x.deviceId+"|"+x.created))s.add(x)});return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
window.ScanStarkLearning={loadNet,add,all,remove,classify,exportJSON,importJSON};
})();