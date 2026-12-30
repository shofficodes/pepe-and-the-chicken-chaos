/** Aktionen aller Buttons, Name = data-action im HTML. Werte wie Sprache oder Level stehen in weiteren data-Attributen. */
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


/** Meldet die Klicks auf Buttons und den Hintergrund der Anleitung an. */
function initButtonEvents() {
  document.addEventListener('click', handleButtonClick);
  document.getElementById('guideDialog').addEventListener('click', handleGuideBackdropClick);
}


/**
 * Führt die Aktion des angeklickten Buttons aus. Gilt auch für Buttons, die Levelauswahl und Shop neu zeichnen.
 * @param {MouseEvent} event - der Klick
 */
function handleButtonClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  BUTTON_ACTIONS[button.dataset.action](button);
}


/**
 * Schließt die Anleitung bei einem Klick neben die Box.
 * @param {MouseEvent} event - der Klick
 */
function handleGuideBackdropClick(event) {
  if (event.target === event.currentTarget) closeGuideDialog();
}


window.addEventListener('load', initButtonEvents);
