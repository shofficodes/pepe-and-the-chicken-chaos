/** Starts the music, mutes the sound and pauses it while the page is in the background. */

/** Key to mute the sound. */
const MUTE_KEY = 'm';
/** Browsers only allow sounds after one of these inputs. */
const MUSIC_START_EVENTS = ['click', 'keydown', 'touchend'];


/** Mutes or unmutes the sound and saves the setting. */
function toggleMute() {
  saveSetting('isMuted', !loadSettings().isMuted);
  applySoundSettings(loadSettings());
}


/**
 * Applies the volume and mute setting. The controls in the options and the mute buttons in the game show the same
 * state afterwards.
 * @param {Object} settings - The settings as in DEFAULT_SETTINGS.
 */
function applySoundSettings(settings) {
  soundManager.applySettings(settings);
  document.getElementById('muteToggle').checked = settings.isMuted;
  updateVolumeSliders(settings.isMuted);
  for (const button of document.querySelectorAll('.muteToggle')) {
    button.setAttribute('aria-pressed', settings.isMuted);
  }
}


/**
 * Handles a click on the mute button. The button loses its focus, otherwise the space key would toggle the sound
 * while jumping.
 * @param {HTMLButtonElement} button - The mute button.
 */
function clickMuteButton(button) {
  toggleMute();
  button.blur();
}


/**
 * Toggles the sound with the M key, browser shortcuts (e.g. Cmd + M) still work.
 * @param {KeyboardEvent} event - The key press.
 */
function handleMuteKey(event) {
  const isShortcut = event.metaKey || event.ctrlKey || event.altKey;
  if (event.key.toLowerCase() === MUTE_KEY && !isShortcut && !event.repeat) toggleMute();
}


/** Starts the music with the first input. If the browser refuses, the next input tries again. */
function startMusic() {
  soundManager
    .unlock()
    .then(removeMusicStartEvents)
    .catch(() => {});
}


/** Removes the start events as soon as the music is playing. */
function removeMusicStartEvents() {
  for (const name of MUSIC_START_EVENTS) {
    window.removeEventListener(name, startMusic);
  }
}


/**
 * Pauses a running level and the sound as soon as the page is in the background. The player continues the level
 * manually.
 */
function handleVisibilityChange() {
  if (document.hidden) {
    if (canTogglePause() && !isPaused) pauseGame();
    soundManager.pause();
  } else if (!isPaused) {
    soundManager.resume();
  }
}


for (const name of MUSIC_START_EVENTS) {
  window.addEventListener(name, startMusic);
}
window.addEventListener('keydown', handleMuteKey);
document.addEventListener('visibilitychange', handleVisibilityChange);
