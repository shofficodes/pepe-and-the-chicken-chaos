/**
 * Touch-Steuerung: die Buttons in der Leiste unter dem Spielfeld (index.html, #touchControls)
 * setzen dieselben Werte im keyboard-Objekt wie die Tastatur (data-key = Name im keyboard, siehe KEY_MAP in script.js)
 */

/**
 * Hängt an jeden Touch-Button die Touch-Events und schaltet das Kontextmenü (langes Drücken) ab.
 */
function initTouchControls() {
  document.querySelectorAll('#touchControls .touch-btn').forEach(button => {
    button.addEventListener('touchstart', e => pressTouchButton(e, button), { passive: false });
    button.addEventListener('touchend', e => releaseTouchButton(e, button), { passive: false });
    button.addEventListener('touchcancel', e => releaseTouchButton(e, button), { passive: false });
    button.addEventListener('contextmenu', e => e.preventDefault());
  });
}

/**
 * Finger auf dem Button: Taste gedrückt halten bzw. Pause umschalten.
 * @param {TouchEvent} e - die Berührung
 * @param {HTMLButtonElement} button - der Touch-Button
 */
function pressTouchButton(e, button) {
  e.preventDefault();
  let key = button.dataset.key;
  if (key == 'pause') {
    if (canTogglePause()) togglePause();
    return;
  }
  if (isPaused) return;
  keyboard[key] = true;
  button.classList.add('is-pressed');
}

/**
 * Finger losgelassen (oder vom System abgebrochen): Taste wieder loslassen.
 * @param {TouchEvent} e - die Berührung
 * @param {HTMLButtonElement} button - der Touch-Button
 */
function releaseTouchButton(e, button) {
  e.preventDefault();
  let key = button.dataset.key;
  if (key != 'pause') keyboard[key] = false;
  button.classList.remove('is-pressed');
}

window.addEventListener('load', initTouchControls);
