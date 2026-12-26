'use strict';
// Misura complementare dei casi axe "pseudo element". Chromium CDP fornisce il
// box reale dello pseudo-elemento. Nessuna navigazione, scroll o mutazione.
function bounds(a){
 return {left:Math.min(...a.filter((_,i)=>!(i%2))),right:Math.max(...a.filter((_,i)=>!(i%2))),
  top:Math.min(...a.filter((_,i)=>i%2)),bottom:Math.max(...a.filter((_,i)=>i%2))};
}
function distance(a,b){
 return Math.hypot(Math.max(a.left-b.right,b.left-a.right,0),Math.max(a.top-b.bottom,b.top-a.bottom,0));
}
async function collectPseudoEvidence(page,r,label){
 const baselines=(r.incomplete||[]).filter(d=>d.id==='color-contrast').flatMap(d=>(d.nodes||[])
 .filter(n=>[...(n.any||[]),...(n.all||[]),...(n.none||[])].some(c=>/pseudo element/i.test(c.message||'')))
 .map(n=>({target:n.target,reason:[...(n.any||[]),...(n.all||[]),...(n.none||[])].map(c=>c.message).filter(Boolean).join(' | ')})));
 if(!baselines.length)return {page:label,nodes:[]};
 let cdp;
 try{
  cdp=await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  const root=(await cdp.send('DOM.getDocument',{depth:1,pierce:true})).root.nodeId;
  const nodes=await page.evaluate(baselines=>{
   const parse=s=>{
    if(s==='transparent')return [0,0,0,0];
    const m=/^rgba?\(\s*([^()]*)\s*\)$/.exec(s||'');if(!m)return null;
    const a=m[1].trim().split(/(?:\s*[,/]\s*|\s+)/).map(Number);
    if(![3,4].includes(a.length)||a.some((x,i)=>!Number.isFinite(x)||x<0||x>(i===3?1:255)))return null;
    return a.length===3?[...a,1]:a;
   };
   const lum=c=>{const v=c.slice(0,3).map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;};
   const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
   const threshold=s=>parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.6666667&&parseFloat(s.fontWeight)>=700)?3:4.5;
   function solidText(el){
    const chain=[];for(let x=el;x;x=x.parentElement)chain.unshift(x);
    let bg=[255,255,255];
    for(const x of chain){
     const s=getComputedStyle(x),c=parse(s.backgroundColor);
     if(!c||s.backgroundImage!=='none'||s.opacity!=='1'||s.filter!=='none'||s.mixBlendMode!=='normal'||
       (s.backdropFilter&&s.backdropFilter!=='none')||(s.maskImage&&s.maskImage!=='none')||
       s.backgroundClip.includes('text')||s.backgroundBlendMode.split(',').some(t=>t.trim()!=='normal'))
      return {status:'REVIEW',note:'Sfondo/effetti non modellati'};
     bg=bg.map((v,i)=>c[i]*c[3]+v*(1-c[3]));
    }
    const s=getComputedStyle(el),fg=parse(s.webkitTextFillColor||s.color),limit=threshold(s);
    if(!fg||fg[3]<1||parseFloat(s.webkitTextStrokeWidth||'0')>0)return {status:'REVIEW',note:'Testo non RGB opaco'};
    const contrast=ratio(fg,bg);
    return {status:contrast>=limit?'CSS_CONTRAST_CONFIRMED':'REVIEW',contrast,threshold:limit,foreground:s.color,backgroundRGB:bg,fontSize:s.fontSize,fontWeight:s.fontWeight};
   }
   function path(el){
    const parts=[];
    while(el?.nodeType===1){
     const j=[...el.parentElement?.children||[]].filter(x=>x.tagName===el.tagName).indexOf(el)+1;
     parts.unshift(el.tagName.toLowerCase()+(el.parentElement?':nth-of-type('+j+')':''));el=el.parentElement;
    }
    return parts.join(' > ');
   }
   function collectTarget(el){
    const textElements=new Set(),rects=[];
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
     const t=walker.currentNode,e=t.parentElement;if(!e||!t.textContent.trim())continue;
     const s=getComputedStyle(e);if(s.visibility!=='visible'||s.display==='none')continue;
     const range=document.createRange();range.selectNodeContents(t);
     const rs=[...range.getClientRects()].filter(a=>a.width>0&&a.height>0);
     if(!rs.length)continue;
     textElements.add(e);
     rects.push(...rs.map(a=>({left:a.left,right:a.right,top:a.top,bottom:a.bottom})));
    }
    const ancSet=new Set();
    for(const e of textElements)for(let q=e;q;q=q.parentElement)ancSet.add(q);
    const ancestors=[];
    for(const q of ancSet){
     const pseudos=[];
     for(const type of ['before','after','marker']){
      const s=getComputedStyle(q,'::'+type);
      if(['none','normal'].includes(s.content)||s.display==='none'||s.visibility==='hidden')continue;
      const fg=parse(s.color),bg=parse(s.backgroundColor),limit=threshold(s);
      // Supporto prudenziale per numeri/counter su fondo pieno senza effetti.
      const supported=!!fg&&fg[3]===1&&!!bg&&bg[3]===1&&s.backgroundImage==='none'&&s.opacity==='1'&&s.boxShadow==='none'&&
       s.textShadow==='none'&&s.filter==='none'&&s.mixBlendMode==='normal'&&s.outlineStyle==='none'&&
       !s.backgroundClip.includes('text')&&/^counter\([a-zA-Z0-9_-]+\)$/.test(s.content);
      pseudos.push({type,content:s.content,position:s.position,fg:s.color,bg:s.backgroundColor,
       pseudoContrast:supported?ratio(fg,bg):null,threshold:limit,supported});
     }
     if(pseudos.length)ancestors.push({selector:path(q),pseudos});
    }
    return {rects,colors:[...textElements].map(solidText),ancestors};
   }
   return baselines.map(n=>{
    if(n.target?.length!==1||typeof n.target[0]!=='string')return {...n,status:'REVIEW',note:'Target complesso non supportato'};
    try{return {...n,matches:[...document.querySelectorAll(n.target[0])].map(collectTarget)};}
    catch(e){return {...n,status:'REVIEW',note:String(e)};}
   });
  },baselines);
  for(const n of nodes){
   let ok=!!n.matches?.length;
   for(const m of n.matches||[]){
    if(!m.rects?.length||!m.colors?.length||m.colors.some(c=>c.status!=='CSS_CONTRAST_CONFIRMED')||!m.ancestors?.length)ok=false;
    for(const a of m.ancestors||[]){
     try{
      const found=await cdp.send('DOM.querySelector',{nodeId:root,selector:a.selector});
      if(!found.nodeId)throw new Error('Antenato non trovato');
      const info=await cdp.send('DOM.describeNode',{nodeId:found.nodeId,depth:1,pierce:true});
      for(const ps of a.pseudos){
       try{
        const pn=info.node.pseudoElements?.find(x=>x.pseudoType===ps.type);
        if(!pn)throw new Error('Pseudo-elemento non presente nel DOM CDP');
        const b=(await cdp.send('DOM.getBoxModel',{backendNodeId:pn.backendNodeId})).model;
        // I box CDP e getClientRects sono entrambi nel sistema viewport.
        ps.box=bounds(b.border);
        ps.minDistancePx=Math.min(...m.rects.map(x=>distance(x,ps.box)));
        if(!ps.supported||ps.pseudoContrast===null||ps.pseudoContrast<ps.threshold||!Number.isFinite(ps.minDistancePx)||ps.minDistancePx<1)ok=false;
       }catch(e){ps.error=String(e);ok=false;}
      }
     }catch(e){a.error=String(e);ok=false;}
    }
   }
   n.status=ok?'CSS_AND_NONOVERLAP_CONFIRMED':'REVIEW';
  }
  return {page:label,viewport:page.viewportSize(),nodes};
 }catch(e){return {page:label,error:String(e),nodes:baselines.map(n=>({...n,status:'REVIEW'}))};}
 finally{try{await cdp?.detach();}catch{}}
}
module.exports={collectPseudoEvidence};
