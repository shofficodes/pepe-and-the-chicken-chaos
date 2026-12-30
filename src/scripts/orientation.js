/**
 * Portrait hint: the overlay (.rotateHint) is shown by a media query, this file only pauses a running game as soon as
 * the device is turned to portrait format.
 */
const PORTRAIT_TOUCH_QUERY = window.matchMedia('(orientation: portrait) and (hover: none) and (pointer: coarse)');


/**
 * Pauses the game if the device is in portrait format while a level is running. It does not continue automatically,
 * the player taps on continue after turning the device back.
 */
function pauseInPortrait() {
  if (PORTRAIT_TOUCH_QUERY.matches && canTogglePause() && !isPaused) {
    pauseGame();
  }
}


PORTRAIT_TOUCH_QUERY.addEventListener('change', pauseInPortrait);
