(()=>{
 const status=document.getElementById('gstate');
 let seq=0;
 async function check(){
  const n=++seq;
  try{
   if(!navigator.onLine)throw Error();
   const res=await fetch('https://per-me-letture-guide.cpcpcp106.chatgpt.site/stato',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
   if(!res.ok||await res.text()!=='perme-letture-v1')throw Error();
   if(n===seq)status.textContent='Servizio raggiungibile. I dati si aprono nel pannello riservato.';
  }catch{if(n===seq)status.textContent='Connessione al servizio non verificata. Per consultare i dati serve Internet.';}
 }
 document.getElementById('refresh').addEventListener('click',check);
 window.addEventListener('online',check);
 window.addEventListener('offline',check);
 check();
})();
