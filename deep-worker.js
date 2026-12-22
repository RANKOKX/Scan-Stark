// Worker scan approfondi : OWL-ViT (vocabulaire ouvert) via Transformers.js.
// Tout tourne sur l'appareil ; le modèle (~155 Mo q8) est téléchargé une fois puis mis en cache par le navigateur.
import {pipeline,RawImage,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/dist/transformers.min.js';
env.allowLocalModels=false;
const MODEL='Xenova/owlvit-base-patch32',files={};
let detector=null,loading=null;
const post=m=>self.postMessage(m);
const prog=p=>{
  if(p.file&&p.total)files[p.file]={l:p.loaded||0,t:p.total};
  let l=0,t=0;for(const k in files){l+=files[k].l;t+=files[k].t}
  if(t)post({t:'prog',pct:Math.round(l/t*100),mb:(l/1048576).toFixed(0),tot:(t/1048576).toFixed(0)});
};
async function ensure(){
  if(detector)return detector;
  if(!loading)loading=pipeline('zero-shot-object-detection',MODEL,{dtype:'q8',progress_callback:prog});
  try{detector=await loading;return detector}catch(e){loading=null;throw e}
}
self.onmessage=async e=>{
  const m=e.data;
  try{
    if(m.t==='init'){await ensure();post({t:'ready'})}
    else if(m.t==='infer'){
      const t0=performance.now();
      const det=await ensure();
      const img=new RawImage(new Uint8ClampedArray(m.buf),m.w,m.h,4);
      const out=await det(img,m.labels,{threshold:0.06,top_k:60});
      post({t:'result',id:m.id,ms:Math.round(performance.now()-t0),
        items:(out||[]).map(o=>({label:o.label,score:o.score,box:o.box}))});
    }
  }catch(x){post({t:'err',id:m.id||0,msg:String(x&&x.message||x)})}
};
