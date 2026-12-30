/**
 * Actions of all buttons, the name is the data-action in the HTML. Values like the language or the level are stored
 * in further data attributes.
 */
const BUTTON_ACTIONS = {
  setLanguage: button => setLanguage(button.dataset.language),
  startHighestLevel: () => startGame(getHighestUnlockedLevel()),
  startLevel: button => startGame(Number(button.dataset.level)),
  showMenuScreen: button => showMenuScreen(button.dataset.target),
  showShopTab: button => showShopTab(button.dataset.tab),
  equipItem: button => equipItem(button.dataset.itemId),
  unlockItem: button => unlockItem(button.dataset.itemId),
  stepOption: button => stepOption(button.dataset.option, Number(button.dataset.direction)),
  openGuideDialog: openGuideDialog,
  closeGuideDialog: closeGuideDialog,
  openResetDialog: openResetDialog,
  closeResetDialog: closeResetDialog,
  confirmReset: confirmReset,
  closeChapterDialog: closeChapterDialog,
  continueGame: continueGame,
  retryFromPause: retryFromPause,
  restartGame: restartGame,
  nextLevel: nextLevel,
  backToMenu: backToMenu,
  quitGame: quitGame,
  quitToArcade: quitToArcade,
  toggleMute: clickMuteButton
};


/** Registers the clicks on the buttons and on the backdrop of the guide. */
function initButtonEvents() {
  document.addEventListener('click', handleButtonClick);
  document.getElementById('guideDialog').addEventListener('click', handleGuideBackdropClick);
}


/**
 * Runs the action of the clicked button. It also works for the buttons that the level menu and the shop render again.
 * @param {MouseEvent} event - The click event.
 */
function handleButtonClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  BUTTON_ACTIONS[button.dataset.action](button);
}


/**
 * Closes the guide on a click next to the box.
 * @param {MouseEvent} event - The click event.
 */
function handleGuideBackdropClick(event) {
  if (event.target === event.currentTarget) closeGuideDialog();
}


window.addEventListener('load', initButtonEvents);
