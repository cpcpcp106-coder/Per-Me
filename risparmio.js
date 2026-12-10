(function(root){
  'use strict';
  const amounts=['attualeMensile','attualeRate','attualeExtra','nuovoMensile','promoMensile','attivazione','nuovoExtra','uscita','rateVecchieCambio'];
  // Gli importi in ingresso sono euro; tutti i risultati sono centesimi interi.
  function calcolaTelefono(values){
    const v={};
    for(const key of amounts){
      const n=values[key];
      if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1000000)throw new RangeError('Importo non valido: '+key);
      v[key]=Math.round((n+Number.EPSILON)*100);
    }
    const mesi=values.promoMesi;
    if(!Number.isInteger(mesi)||mesi<0||mesi>12)throw new RangeError('La promozione deve durare da 0 a 12 mesi.');
    const servizioAttuale=v.attualeMensile*12;
    const servizioNuovo=v.promoMensile*mesi+v.nuovoMensile*(12-mesi);
    const restare=servizioAttuale+v.attualeRate+v.attualeExtra;
    const cambiare=servizioNuovo+v.attivazione+v.nuovoExtra+v.uscita+v.rateVecchieCambio;
    return {restare,cambiare,differenza:restare-cambiare,servizioAttuale,servizioNuovo,rateAttuali:v.attualeRate,extraAttuali:v.attualeExtra,attivazione:v.attivazione,extraNuovi:v.nuovoExtra,uscita:v.uscita,rateVecchieCambio:v.rateVecchieCambio};
  }
  if(typeof module==='object'&&module.exports)module.exports={calcolaTelefono};
  if(!root||!root.document)return;
  root.PerMeRisparmio={calcolaTelefono};
  const document=root.document;
  const form=document.getElementById('confronto-telefono');
  if(!form)return;
  const el=id=>document.getElementById(id);
  const inputs=[...form.querySelectorAll('input')];
  const euro=c=>new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(c/100);
  function values(){return Object.fromEntries(inputs.map(input=>[input.name,input.value===''?0:input.valueAsNumber]));}
  function aggiorna(focus){
    if(!form.reportValidity()){
      el('telefono-stato').textContent='Controlla i campi indicati: usa importi da zero in su e mesi interi da 0 a 12.';
      return false;
    }
    let result;
    try{result=calcolaTelefono(values());}
    catch(error){el('telefono-stato').textContent='Un importo non è valido. Correggi i dati prima del confronto.';return false;}
    el('telefono-dati').hidden=false;
    el('telefono-restare').textContent=euro(result.restare);
    el('telefono-cambiare').textContent=euro(result.cambiare);
    el('telefono-differenza').textContent=result.differenza>0?'Con questi dati, cambiare costa '+euro(result.differenza)+' in meno nei primi 12 mesi.':result.differenza<0?'Con questi dati, cambiare costa '+euro(-result.differenza)+' in più nei primi 12 mesi.':'Con questi dati i due scenari hanno lo stesso costo nei primi 12 mesi.';
    const vuoti=inputs.filter(input=>input.value==='').length;
    el('telefono-stato').textContent=vuoti?'Confronto provvisorio: '+vuoti+' campi vuoti sono considerati pari a zero. Verifica le voci mancanti.':'Confronto basato sugli importi inseriti. Controlla copertura, servizi, condizioni e costi non conosciuti.';
    el('telefono-dettaglio-restare').textContent='Servizio '+euro(result.servizioAttuale)+' + rate del vecchio dispositivo '+euro(result.rateAttuali)+' + altre spese '+euro(result.extraAttuali)+' = '+euro(result.restare)+'.';
    el('telefono-dettaglio-cambiare').textContent='Servizio '+euro(result.servizioNuovo)+' + attivazione '+euro(result.attivazione)+' + altre spese della nuova offerta '+euro(result.extraNuovi)+' + uscita dal vecchio contratto '+euro(result.uscita)+' + rate residue del vecchio dispositivo '+euro(result.rateVecchieCambio)+' = '+euro(result.cambiare)+'.';
    if(focus)el('telefono-risultato').focus();
    return true;
  }
  form.addEventListener('submit',event=>{event.preventDefault();aggiorna(true);});
  form.addEventListener('input',()=>{el('telefono-dati').hidden=true;el('telefono-stato').textContent='Dati modificati: premi Confronta per aggiornare il risultato.';});
  el('telefono-esempio').addEventListener('click',()=>{
    const example={attualeMensile:22,attualeRate:0,attualeExtra:0,nuovoMensile:9.99,promoMensile:0,promoMesi:0,attivazione:10,nuovoExtra:0,uscita:0,rateVecchieCambio:0};
    for(const input of inputs)input.value=String(example[input.name]);
    aggiorna(true);
    el('telefono-stato').textContent='Esempio inventato caricato: questi importi non sono offerte reali. Sostituiscili con i tuoi per fare il confronto.';
  });
  el('telefono-svuota').addEventListener('click',()=>{
    form.reset();el('telefono-dati').hidden=true;el('telefono-stato').textContent='Modulo svuotato. Inserisci gli importi delle due offerte.';inputs[0].focus();
  });
  el('telefono-stampa').addEventListener('click',()=>{if(aggiorna(false))root.print();});
})(typeof window!=='undefined'?window:null);
