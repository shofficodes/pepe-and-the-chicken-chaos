/**
 * Touch controls: the buttons in the bar below the playing field (index.html, #touchControls) set the same values in
 * the keyboard object as the keyboard (data-key = name in the keyboard, see KEY_MAP in script.js).
 */

/** These buttons trigger something once instead of holding a key (key = data-key). */
const TOUCH_ACTIONS = {
  pause: () => canTogglePause() && togglePause(),
  mute: toggleMute
};


/** Adds the touch events to every touch button and disables the context menu (long press). */
function initTouchControls() {
  for (const button of document.querySelectorAll('#touchControls .touchButton')) {
    button.addEventListener('touchstart', event => pressTouchButton(event, button), { passive: false });
    button.addEventListener('touchend', event => releaseTouchButton(event, button), { passive: false });
    button.addEventListener('touchcancel', event => releaseTouchButton(event, button), { passive: false });
    button.addEventListener('contextmenu', event => event.preventDefault());
  }
}


/**
 * Handles a finger on the button: holds the key or toggles the pause or the sound.
 * @param {TouchEvent} event - The touch event.
 * @param {HTMLButtonElement} button - The touch button.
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
 * Handles a released finger (or a touch canceled by the system): releases the key.
 * @param {TouchEvent} event - The touch event.
 * @param {HTMLButtonElement} button - The touch button.
 */
function releaseTouchButton(event, button) {
  event.preventDefault();
  const key = button.dataset.key;
  if (!TOUCH_ACTIONS[key]) keyboard[key] = false;
  button.classList.remove('isPressed');
}


window.addEventListener('load', initTouchControls);
