
(()=>{'use strict';
const root=document.querySelector('.manuale-ai');if(!root)return;
const key='per-me-agenti-ai-progress-v1';let state={size:22,done:[],last:''};
try{const v=JSON.parse(localStorage.getItem(key)||'null');if(v&&typeof v==='object')state={...state,...v}}catch{}
const ids=[...document.querySelectorAll('section.lab')].map(e=>e.id);
state.size=[20,22,24,26,28,30].includes(Number(state.size))?Number(state.size):22;
state.done=Array.isArray(state.done)?state.done.filter(id=>ids.includes(id)):[];
if(!ids.includes(state.last))state.last='';
const status=document.getElementById('course-status');
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}};
const paint=()=>{root.style.setProperty('--reading-size',state.size+'px');document.getElementById('progress-text').textContent=state.done.length+' laboratori segnati come completati su '+ids.length+'.';document.getElementById('resume-reading').hidden=!state.last;document.querySelectorAll('[data-done]').forEach(b=>{const done=state.done.includes(b.dataset.done);b.setAttribute('aria-pressed',String(done));b.textContent=done?'Laboratorio segnato come completato':'Segna il laboratorio come completato'});document.getElementById('smaller-text').disabled=state.size<=20;document.getElementById('bigger-text').disabled=state.size>=30};
document.querySelectorAll('[data-enhance]').forEach(b=>b.hidden=false);
paint();
document.getElementById('bigger-text').addEventListener('click',()=>{state.size=Math.min(30,state.size+2);paint();save()});
document.getElementById('smaller-text').addEventListener('click',()=>{state.size=Math.max(20,state.size-2);paint();save()});
document.querySelectorAll('[data-done]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.done;state.done=state.done.includes(id)?state.done.filter(x=>x!==id):[...state.done,id];paint();status.textContent=save()?'Progresso salvato in questo browser.':'Progresso aggiornato per questa lettura; il browser non consente il salvataggio.'}));
document.getElementById('resume-reading').addEventListener('click',()=>{const el=document.getElementById(state.last);if(el){el.scrollIntoView();el.querySelector('h2').focus({preventScroll:true})}});
document.getElementById('reset-progress').addEventListener('click',()=>{state.done=[];state.last='';paint();status.textContent=save()?'Progresso della lettura azzerato in questo browser.':'Progresso azzerato per questa lettura. Il salvataggio non è riuscito: alla riapertura potrebbe ricomparire il progresso precedente.'});
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const value=document.getElementById(b.dataset.copy).textContent;let ok=false;try{await navigator.clipboard.writeText(value);ok=true}catch{const ta=document.createElement('textarea');ta.value=value;ta.style.cssText='position:fixed;left:-10000px;top:0';document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch{}ta.remove()}const message=ok?'Istruzione copiata. Puoi incollarla nella tua chat AI.':'Copia automatica non riuscita. Il testo resta selezionabile: tieni premuto sul riquadro per copiarlo.';const local=b.closest('.exercise,.prompt')?.querySelector('.copy-state');if(local)local.textContent=message;status.textContent=message}));
document.querySelectorAll('.course-navigation a[href^="#laboratorio-"]').forEach(a=>a.addEventListener('click',()=>{const id=a.getAttribute('href').slice(1);if(ids.includes(id)){state.last=id;save();paint()}}));
if('IntersectionObserver'in window){const obs=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){const id=e.target.closest('section.lab').id;if(ids.includes(id)&&state.last!==id){state.last=id;save();paint()}}}},{rootMargin:'0px 0px -65% 0px',threshold:0});document.querySelectorAll('section.lab > h2').forEach(e=>obs.observe(e))}
window.addEventListener('beforeprint',()=>{document.querySelectorAll('details.answer').forEach(e=>{e.dataset.wasOpen=String(e.open);e.open=true})});
window.addEventListener('afterprint',()=>{document.querySelectorAll('details.answer').forEach(e=>e.open=e.dataset.wasOpen==='true')});
})();
