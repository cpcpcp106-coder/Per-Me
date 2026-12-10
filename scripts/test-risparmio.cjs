'use strict';
/* Regressioni su scenari economici, indipendenti dalla resa del documento. */
const test = require('node:test');
const assert = require('node:assert/strict');
const {calcolaTelefono} = require('../risparmio.js');
const base = {attualeMensile:22,attualeRate:0,attualeExtra:0,nuovoMensile:9.99,promoMensile:0,promoMesi:0,attivazione:10,nuovoExtra:0,uscita:0,rateVecchieCambio:0};

test('Confronto su 12 mesi: 22 euro contro 9,99 piu 10 euro una tantum', () => {
  const result = calcolaTelefono(base);
  assert.equal(result.restare, 26400);
  assert.equal(result.cambiare, 12988);
  assert.equal(result.differenza, 13412);
});

test('La promozione copre solo i primi mesi del confronto', () => {
  const result = calcolaTelefono({...base,promoMesi:6,promoMensile:6.99});
  assert.equal(result.servizioNuovo, 10188);
  assert.equal(result.cambiare, 11188);
  assert.equal(result.differenza, 15212);
});

test('Zero mesi promozionali ignorano il prezzo promo; 12 mesi ignorano il prezzo a regime', () => {
  assert.equal(calcolaTelefono({...base,promoMensile:99,promoMesi:0}).cambiare, 12988);
  assert.equal(calcolaTelefono({...base,nuovoMensile:99,promoMensile:6.99,promoMesi:12}).cambiare, 9388);
});

test('Rate dispositivo dovute in entrambi gli scenari non creano un falso risparmio', () => {
  const result = calcolaTelefono({...base,attualeRate:120,rateVecchieCambio:120});
  assert.equal(result.restare, 38400);
  assert.equal(result.cambiare, 24988);
  assert.equal(result.differenza, 13412);
});

test('Un rimborso anticipato del vecchio dispositivo pesa soltanto nel relativo scenario', () => {
  const result = calcolaTelefono({...base,attualeRate:60,rateVecchieCambio:120});
  assert.equal(result.restare, 32400);
  assert.equal(result.cambiare, 24988);
  assert.equal(result.differenza, 7412);
});

test('Attivazione, extra e uscita possono rendere il cambio piu costoso', () => {
  const result = calcolaTelefono({...base,attivazione:50,nuovoExtra:60,uscita:40});
  assert.equal(result.cambiare, 26988);
  assert.equal(result.differenza, -588);
});

test('Parita e piano gratuito non producono arrotondamenti spurii', () => {
  const result = calcolaTelefono({...base,attualeMensile:9.99,attivazione:0});
  assert.equal(result.differenza, 0);
  const zero = Object.fromEntries(Object.keys(base).map(key => [key,0]));
  assert.equal(calcolaTelefono(zero).restare, 0);
  assert.equal(calcolaTelefono(zero).cambiare, 0);
});

test('Intervallo dei mesi promozionali: tutti i valori da 0 a 12 restano in centesimi interi', () => {
  for(let months=0;months<=12;months++){
    const result = calcolaTelefono({...base,promoMensile:6.99,promoMesi:months});
    assert.equal(result.cambiare, 12988-months*300);
    assert.ok(Object.values(result).every(Number.isInteger));
  }
});

test('Importi negativi, non numerici o non finiti e mesi fuori intervallo vengono rifiutati', () => {
  for(const field of Object.keys(base).filter(field => field!=='promoMesi')){
    for(const value of [-1,1000000.01,NaN,Infinity,'10',undefined]){
      assert.throws(() => calcolaTelefono({...base,[field]:value}), RangeError, field+' '+String(value));
    }
  }
  for(const value of [-1,13,1.5,NaN,Infinity,'6',undefined])assert.throws(() => calcolaTelefono({...base,promoMesi:value}), RangeError);
});
