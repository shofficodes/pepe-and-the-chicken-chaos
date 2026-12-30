/**
 * Touch-Steuerung: die Buttons in der Leiste unter dem Spielfeld (index.html, #touchControls)
 * setzen dieselben Werte im keyboard-Objekt wie die Tastatur (data-key = Name im keyboard, siehe KEY_MAP in script.js)
 */

/** Diese Buttons lösen einmal etwas aus, statt eine Taste gedrückt zu halten (Schlüssel = data-key) */
const TOUCH_ACTIONS = {
  pause: () => canTogglePause() && togglePause(),
  mute: toggleMute
};


/**
 * Hängt an jeden Touch-Button die Touch-Events und schaltet das Kontextmenü (langes Drücken) ab.
 */
function initTouchControls() {
  for (const button of document.querySelectorAll('#touchControls .touchButton')) {
    button.addEventListener('touchstart', event => pressTouchButton(event, button), { passive: false });
    button.addEventListener('touchend', event => releaseTouchButton(event, button), { passive: false });
    button.addEventListener('touchcancel', event => releaseTouchButton(event, button), { passive: false });
    button.addEventListener('contextmenu', event => event.preventDefault());
  }
}


/**
 * Finger auf dem Button: Taste gedrückt halten bzw. Pause oder Ton umschalten.
 * @param {TouchEvent} event - die Berührung
 * @param {HTMLButtonElement} button - der Touch-Button
 */
function pressTouchButton(event, button) {
  event.preventDefault();
  const key = button.dataset.key;
  if (TOUCH_ACTIONS[key]) {
    TOUCH_ACTIONS[key]();
    return;
  }
  if (isPaused) return;
  keyboard[key] = true;
  button.classList.add('isPressed');
}


/**
 * Finger losgelassen (oder vom System abgebrochen): Taste wieder loslassen.
 * @param {TouchEvent} event - die Berührung
 * @param {HTMLButtonElement} button - der Touch-Button
 */
function releaseTouchButton(event, button) {
  event.preventDefault();
  const key = button.dataset.key;
  if (!TOUCH_ACTIONS[key]) keyboard[key] = false;
  button.classList.remove('isPressed');
}


window.addEventListener('load', initTouchControls);
