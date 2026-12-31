/** Reset of the save state in two steps: information first, then the final confirmation. */
let resetStep = 1;


/** Opens the reset dialog with the first step. */
function openResetDialog() {
  resetStep = 1;
  renderResetDialog();
  showDialog('resetDialog');
}


/** Closes the reset dialog. */
function closeResetDialog() {
  hideDialog('resetDialog');
}


/**
 * Moves on to the final confirmation or deletes the save state in the second step. The focus leaves the button, so that
 * pressing Enter twice does not delete anything.
 */
function confirmReset() {
  if (resetStep === 1) {
    resetStep = 2;
    renderResetDialog();
    document.getElementById('resetDialog').focus();
    return;
  }
  resetSaveData();
  closeResetDialog();
  renderLevelMenu();
  renderShop();
}


/** Renders the texts of the reset dialog with data-i18n, so that they also change with the language. */
function renderResetDialog() {
  const isFinalStep = resetStep === 2;
  document.getElementById('resetDialog').classList.toggle('finalStep', isFinalStep);
  setI18nText('resetDialogTitle', isFinalStep ? 'resetFinalTitle' : 'resetTitle');
  setI18nText('resetDialogText', isFinalStep ? 'resetFinalInfo' : 'resetInfo');
  setI18nText('resetConfirmButton', isFinalStep ? 'deleteForever' : 'continue');
}


/**
 * Sets the translation key and the text of an element.
 * @param {string} elementId - The id of the element.
 * @param {string} key - The translation key.
 */
function setI18nText(elementId, key) {
  const element = document.getElementById(elementId);
  element.dataset.i18n = key;
  element.textContent = t(key);
}
