/**
 * Keyboard control of the dialogs and the screens above the playing field (pause, game over, you win): they get the
 * focus when they open, the Tab key stays inside and Escape closes the dialogs.
 */

/** Dialogs that can be closed with Escape. */
const ESCAPE_ACTIONS = {
  guideDialog: closeGuideDialog,
  resetDialog: closeResetDialog,
  chapterDialog: closeChapterDialog
};

/** Element that had the focus before the dialog was opened. */
let focusBeforeDialog = null;


/**
 * Shows a dialog and moves the focus to it. The focus is not on a button, otherwise a jump with the space key would
 * press it at the end of a level.
 * @param {string} id - The id of the dialog.
 */
function showDialog(id) {
  if (isScreenVisible(id)) return;
  const dialog = document.getElementById(id);
  focusBeforeDialog = document.activeElement;
  dialog.classList.remove('d-none');
  dialog.focus();
}


/**
 * Hides a dialog and returns the focus to the element that opened it.
 * @param {string} id - The id of the dialog.
 */
function hideDialog(id) {
  if (!isScreenVisible(id)) return;
  document.getElementById(id).classList.add('d-none');
  focusBeforeDialog?.focus();
  focusBeforeDialog = null;
}


/**
 * Handles Tab and Escape while a dialog is open.
 * @param {KeyboardEvent} event - The key press.
 */
function handleDialogKey(event) {
  const dialog = document.querySelector(':is(.chapterDialog, .endScreen):not(.d-none)');
  if (!dialog) return;
  if (event.key === 'Tab') moveDialogFocus(event, dialog);
  if (event.key === 'Escape' && !event.repeat) ESCAPE_ACTIONS[dialog.id]?.();
}


/**
 * Moves the focus to the next button of the dialog, with Shift to the previous one. After the last button it starts
 * again with the first.
 * @param {KeyboardEvent} event - The press of the Tab key.
 * @param {HTMLElement} dialog - The open dialog.
 */
function moveDialogFocus(event, dialog) {
  event.preventDefault();
  const buttons = [...dialog.querySelectorAll('button')];
  const index = buttons.indexOf(document.activeElement);
  const nextIndex = event.shiftKey ? Math.max(index, 0) - 1 : (index + 1) % buttons.length;
  buttons.at(nextIndex).focus();
}


window.addEventListener('keydown', handleDialogKey);
