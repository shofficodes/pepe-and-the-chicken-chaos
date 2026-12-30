/** Musik starten, stummschalten und Ton anhalten, wenn die Seite im Hintergrund ist. */

/** Taste zum Stummschalten */
const MUTE_KEY = 'm';
/** Browser erlauben Töne erst nach einer dieser Eingaben */
const MUSIC_START_EVENTS = ['click', 'keydown', 'touchend'];


/** Schaltet den Ton aus oder wieder an und speichert das. */
function toggleMute() {
  saveSetting('isMuted', !loadSettings().isMuted);
  applySoundSettings(loadSettings());
}


/**
 * Wendet Lautstärke und Stummschaltung an. Schalter und Regler in den Optionen und die Mute-Buttons im Spiel
 * zeigen danach denselben Stand.
 * @param {Object} settings - Einstellungen wie in DEFAULT_SETTINGS
 */
function applySoundSettings(settings) {
  soundManager.applySettings(settings);
  document.getElementById('muteToggle').checked = settings.isMuted;
  updateVolumeSliders(settings.isMuted);
  for (const button of document.querySelectorAll('.mute-toggle')) {
    button.setAttribute('aria-pressed', settings.isMuted);
  }
}


/**
 * Mute-Button über dem Spielfeld. Er gibt den Fokus wieder ab, sonst würde die Leertaste beim Springen den Ton umschalten.
 * @param {HTMLButtonElement} button - der Mute-Button
 */
function clickMuteButton(button) {
  toggleMute();
  button.blur();
}


/**
 * Taste M schaltet den Ton um, Tastenkürzel des Browsers (z. B. Cmd + M) bleiben frei.
 * @param {KeyboardEvent} event - der Tastendruck
 */
function handleMuteKey(event) {
  const isShortcut = event.metaKey || event.ctrlKey || event.altKey;
  if (event.key.toLowerCase() === MUTE_KEY && !isShortcut && !event.repeat) toggleMute();
}


/** Startet die Musik mit der ersten Eingabe. Lehnt der Browser ab, versucht es die nächste Eingabe wieder. */
function startMusic() {
  soundManager
    .unlock()
    .then(removeMusicStartEvents)
    .catch(() => {});
}


/** Entfernt die Startereignisse, sobald die Musik läuft. */
function removeMusicStartEvents() {
  for (const name of MUSIC_START_EVENTS) {
    window.removeEventListener(name, startMusic);
  }
}


/** Pausiert ein laufendes Level und den Ton, sobald die Seite im Hintergrund ist. Das Level setzt man selbst fort. */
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
