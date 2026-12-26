'use strict';
// Evidenza complementare per i soli esiti incomplete di axe. Non sostituisce axe,
// né una verifica visiva/manuale con tecnologie assistive reali.
async function collectEvidence(page,r,label){
 const baselines=(r.incomplete||[]).map(d=>({
  rule:d.id,nodes:(d.nodes||[]).map(n=>({target:n.target,
   reason:[...(n.any||[]),...(n.all||[]),...(n.none||[])].map(c=>c.message).filter(Boolean).join(' | ')}))
 }));
 if(!baselines.length)return {page:label,checks:[]};
 try {
  const checks=await page.evaluate(({baselines})=>{
   const round=(n)=>Number(n.toFixed(3));
   const rgbString=(c)=>c.map(x=>Math.round(x)).join(',');
   const color=(s)=>{
    if(s==='transparent')return [0,0,0,0];
    const m=/^rgba?\(\s*([^()]*)\s*\)$/.exec(s||'');
    if(!m)return null;
    const a=m[1].trim().split(/(?:\s*[,/]\s*|\s+)/);
    if(a.length!==3&&a.length!==4)return null;
    const vals=a.map((v,i)=>v.endsWith('%')?Number(v.slice(0,-1))*(i===3?.01:2.55):Number(v));
    if(vals.some((x,i)=>!Number.isFinite(x)||x<0||x>(i===3?1:255)))return null;
    return vals.length===3?[...vals,1]:vals;
   };
   function splitTop(s){
    const xs=[];let lv=0,st=0;
    for(let i=0;i<s.length;i++){
     if(s[i]==='(')lv++;
     else if(s[i]===')')lv--;
     else if(s[i]===','&&lv===0){xs.push(s.slice(st,i).trim());st=i+1;}
    }
    xs.push(s.slice(st).trim());
    return lv===0?xs:null;
   }
   function gradient(s){
    const m=/^linear-gradient\((.*)\)$/.exec(s||'');
    if(!m)return null;
    const parts=splitTop(m[1]);if(!parts)return null;
    if(/^(?:[-+]?[\d.]+(?:deg|rad|grad|turn)|to (?:top|right|bottom|left)(?: (?:top|right|bottom|left))?)$/.test(parts[0]))parts.shift();
    const stops=[];
    for(const p of parts){
     const x=/^(rgba?\([^()]+\)|transparent)(?:\s+[-+]?[\d.]+(?:%|px|em|rem)){0,2}$/.exec(p);
     if(!x)return null;
     const c=color(x[1]);if(!c)return null;stops.push(c);
    }
    return stops.length>=2?stops:null;
   }
   const linear=(v)=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;
   const lum=(v)=>.2126*linear(v[0])+.7152*linear(v[1])+.0722*linear(v[2]);
   const ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   const comp=(c,b)=>b.map((x,i)=>c[i]*c[3]+x*(1-c[3]));
   const solid=(c,b)=>({lo:comp(c,b.lo),hi:comp(c,b.hi)});
   const stopsBounds=(stops,b)=>{
    const alternatives=stops.flatMap(c=>[comp(c,b.lo),comp(c,b.hi)]);
    return {lo:[0,1,2].map(i=>Math.min(...alternatives.map(c=>c[i]))),
            hi:[0,1,2].map(i=>Math.max(...alternatives.map(c=>c[i])))};
   };
   function hasPseudo(el){
    for(const k of ['::before','::after']){
     const p=getComputedStyle(el,k);
     if(['none','normal'].includes(p.content)||p.display==='none'||p.visibility==='hidden')continue;
     // Anche content:"" può disegnare una sovrapposizione.
     const bg=color(p.backgroundColor);
     if(!['""',"''"].includes(p.content)||!bg||bg[3]>0||p.backgroundImage!=='none'||p.boxShadow!=='none'||p.position==='absolute'||p.position==='fixed')return true;
    }
    return false;
   }
   function textMeasurement(el){
    const chain=[];for(let x=el;x&&x.nodeType===1;x=x.parentElement)chain.unshift(x);
    let bounds={lo:[255,255,255],hi:[255,255,255]},gradients=[],layers=[];
    const unknown=(reason)=>({status:'REVIEW',reason});
    for(const e of chain){
     const s=getComputedStyle(e);
     if(s.opacity!=='1'||s.mixBlendMode!=='normal'||s.filter!=='none'||(s.backdropFilter&&s.backdropFilter!=='none')||(s.maskImage&&s.maskImage!=='none')||
        s.backgroundBlendMode.split(',').some(x=>x.trim()!=='normal'))return unknown('Opacità, filtro, maschera o fusione non modellati');
     if(hasPseudo(e))return unknown('Pseudo-elemento visibile da verificare');
     if(s.backgroundClip.includes('text')||s.backgroundClip.includes('border-area'))return unknown('Clipping dello sfondo non modellato');
     const c=color(s.backgroundColor);if(!c)return unknown('Colore di sfondo non RGB');
     bounds=solid(c,bounds);
     if(s.backgroundImage!=='none'){
      const stops=gradient(s.backgroundImage);
      if(!stops)return unknown('Immagine o gradiente non modellato');
      if(s.backgroundAttachment!=='scroll')return unknown('Attacco del gradiente non modellato');
      bounds=stopsBounds(stops,bounds);
      gradients.push(s.backgroundImage);
     }
     if(c[3]||s.backgroundImage!=='none')layers.push({element:e.tagName.toLowerCase(),color:s.backgroundColor,image:s.backgroundImage});
    }
    const s=getComputedStyle(el),fg=color(s.webkitTextFillColor||s.color);
    if(!fg||fg[3]<1||parseFloat(s.webkitTextStrokeWidth||'0')>0)return unknown('Colore testo non RGB opaco o contorno non modellato');
    const size=parseFloat(s.fontSize),weight=parseFloat(s.fontWeight);
    if(!Number.isFinite(size)||!Number.isFinite(weight))return unknown('Dimensione o peso testo non determinati');
    const threshold=size>=24||(size>=18.6666667&&weight>=700)?3:4.5;
    const f=lum(fg),bmin=lum(bounds.lo),bmax=lum(bounds.hi);
    const lower=f>=bmin&&f<=bmax?1:Math.min(ratio(f,bmin),ratio(f,bmax));
    const upper=Math.max(ratio(f,bmin),ratio(f,bmax));
    return {status:lower>=threshold?'CSS_CONTRAST_CONFIRMED':upper<threshold?'CSS_CONTRAST_INSUFFICIENT':'REVIEW',
     threshold,lowerBound:round(lower),upperBound:round(upper),fontSizePx:size,fontWeight:weight,foreground:rgbString(fg.slice(0,3)),
     backgroundRgbBounds:[rgbString(bounds.lo),rgbString(bounds.hi)],gradients,layers};
   }
   function visibleTextElements(root){
    const elements=new Set();
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while(w.nextNode()){
     const node=w.currentNode;if(!node.textContent.trim())continue;
     const el=node.parentElement;if(!el||['SCRIPT','STYLE','NOSCRIPT','TEMPLATE'].includes(el.tagName))continue;
     let vis=true;
     for(let q=el;q;q=q.parentElement){
      const s=getComputedStyle(q);
      if(s.display==='none'||s.visibility!=='visible'||s.contentVisibility==='hidden'||parseFloat(s.opacity)===0){vis=false;break;}
     }
     if(!vis)continue;
     const range=document.createRange();range.selectNodeContents(node);
     if([...range.getClientRects()].some(r=>r.width>0&&r.height>0))elements.add(el);
    }
    return [...elements];
   }
   function inspectNode(rule,n){
    const base={...n};
    if(rule!=='color-contrast')return {...base,status:'REVIEW',note:'Richiede verifica specifica (es. sottotitoli) senza riprodurre o inviare media'};
    if(n.target?.length!==1||typeof n.target[0]!=='string')return {...base,status:'REVIEW',note:'Target non semplice (iframe/shadow DOM)'};
    let targets;try{targets=[...document.querySelectorAll(n.target[0])]}catch{return {...base,status:'REVIEW',note:'Selettore non risolvibile'};}
    if(!targets.length)return {...base,status:'REVIEW',note:'Target non trovato nella pagina'};
    const matches=targets.map(el=>{
     const textEls=visibleTextElements(el);
     const measurements=textEls.map(e=>({element:e.tagName.toLowerCase(),...textMeasurement(e)}));
     return {matchesTextElements:measurements.length,measurements};
    });
    const m=matches.flatMap(x=>x.measurements);
    const safeGradient=/background gradient/i.test(n.reason)&&m.some(x=>x.gradients?.length);
    // Solo i gradienti considerati da axe possono essere risolti col modello colori.
    // Le altre cause restano da approfondire anche se il valore CSS appare buono.
    const allMeasured=matches.every(x=>x.measurements.length>0);
    const status=!safeGradient||!allMeasured?'REVIEW':m.some(x=>x.status==='CSS_CONTRAST_INSUFFICIENT')?'CSS_CONTRAST_INSUFFICIENT':
     m.every(x=>x.status==='CSS_CONTRAST_CONFIRMED')?'CSS_CONTRAST_CONFIRMED':'REVIEW';
    return {...base,status,matchedTargets:targets.length,matches,
     note: safeGradient?'Limite inferiore prudenziale dei colori CSS; non prova visiva o WCAG completa':
      'La causa axe richiede verifica ulteriore; nessun PASS inferito dai soli colori CSS'};
   }
   return baselines.map(d=>{
    const nodes=d.nodes.map(n=>inspectNode(d.rule,n));
    const status=nodes.some(n=>n.status==='CSS_CONTRAST_INSUFFICIENT')?'CSS_CONTRAST_INSUFFICIENT':
     nodes.length&&nodes.every(n=>n.status==='CSS_CONTRAST_CONFIRMED')?'CSS_CONTRAST_CONFIRMED':'REVIEW';
    return {rule:d.rule,status,nodes};
   });
  },{baselines});
  return {page:label,viewport:page.viewportSize(),checks};
 }catch(e){return {page:label,error:String(e),checks:baselines.map(d=>({...d,status:'REVIEW',nodes:d.nodes.map(n=>({...n,status:'REVIEW'}))}))};}
}
function summarizeEvidence(evidence){
 const c={pages:0,pairs:0,nodes:0,pairsByStatus:{},nodesByStatus:{},errors:0};
 for(const p of evidence||[]){
  if(p.error)c.errors++;
  if(!p.checks?.length)continue;
  c.pages++;
  for(const d of p.checks){c.pairs++;c.pairsByStatus[d.status]=(c.pairsByStatus[d.status]||0)+1;
   for(const n of d.nodes||[]){c.nodes++;c.nodesByStatus[n.status]=(c.nodesByStatus[n.status]||0)+1;}
  }
 }
 return c;
}
module.exports={collectEvidence,summarizeEvidence};
