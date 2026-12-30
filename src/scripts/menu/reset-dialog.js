/** Spielstand zurücksetzen (zwei Schritte: Hinweis, dann endgültige Nachfrage) */
let resetStep = 1;


/** Öffnet den Dialog zum Zurücksetzen beim ersten Schritt. */
function openResetDialog() {
  resetStep = 1;
  renderResetDialog();
  document.getElementById('resetDialog').classList.remove('d-none');
}


/** Schließt den Dialog zum Zurücksetzen. */
function closeResetDialog() {
  document.getElementById('resetDialog').classList.add('d-none');
}


/** Geht zur endgültigen Nachfrage weiter bzw. löscht im zweiten Schritt den Spielstand. */
function confirmReset() {
  if (resetStep === 1) {
    resetStep = 2;
    renderResetDialog();
    return;
  }
  resetSaveData();
  closeResetDialog();
  renderLevelMenu();
  renderShop();
}


/** Texte über data-i18n setzen, damit sie auch beim Sprachwechsel stimmen */
function renderResetDialog() {
  const isFinalStep = resetStep === 2;
  document.getElementById('resetDialog').classList.toggle('finalStep', isFinalStep);
  setI18nText('resetDialogTitle', isFinalStep ? 'resetFinalTitle' : 'resetTitle');
  setI18nText('resetDialogText', isFinalStep ? 'resetFinalInfo' : 'resetInfo');
  setI18nText('resetConfirmButton', isFinalStep ? 'deleteForever' : 'continue');
}


/**
 * Setzt den Übersetzungsschlüssel und den Text eines Elements.
 * @param {string} elementId - id des Elements
 * @param {string} key - Übersetzungsschlüssel
 */
function setI18nText(elementId, key) {
  const element = document.getElementById(elementId);
  element.dataset.i18n = key;
  element.textContent = t(key);
}
