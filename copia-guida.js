'use strict';

(() => {
  const box = document.getElementById('condividi-questa-guida');
  const field = document.getElementById('link-guida-da-copiare');
  const button = document.getElementById('copia-link-guida');
  const status = document.getElementById('esito-copia-guida');
  if (!box || !field || !button || !status) return;
  if (location.hash === '#condividi-questa-guida') box.open = true;
  if (!navigator.clipboard?.writeText) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = 'Link copiato.';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'Copia automatica non disponibile. Copia l’indirizzo selezionato.';
    }
  });
})();
