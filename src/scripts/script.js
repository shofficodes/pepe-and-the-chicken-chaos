/** Tasten und die passenden Werte im keyboard-Objekt */
const KEY_MAP = {
  ArrowRight: 'right',
  ArrowLeft: 'left',
  ArrowUp: 'up',
  ArrowDown: 'down',
  ' ': 'space',
  d: 'd',
  D: 'd'
};

/** Tasten, die die Pause umschalten */
const PAUSE_KEYS = ['Escape', 'Backspace'];

let canvas;
let world;
let keyboard = new Keyboard();
const soundManager = new SoundManager();
let intervalIds = [];
let isPaused = false;
/** Option "Hitboxen anzeigen" */
let areHitboxesVisible = false;


/**
 * Baut ein Level auf und startet die Spielwelt.
 * @param {number} [levelNumber] - Levelnummer ab 1
 */
function init(levelNumber = currentLevelNumber) {
  canvas = document.getElementById('canvas');
  currentLevelNumber = levelNumber;
  initLevel(levelNumber);
  world = new World(canvas, keyboard);
}


/**
 * Startet ein Intervall, das stopGame beendet. In der Pause läuft es weiter, führt aber nichts aus.
 * @param {Function} callback - wird in jedem Schritt aufgerufen
 * @param {number} time - Abstand in ms
 * @returns {number} id des Intervalls
 */
function setStoppableInterval(callback, time) {
  const id = setInterval(function () {
    if (!isPaused) callback();
  }, time);
  intervalIds.push(id);
  return id;
}


/** Beendet alle Intervalle, das Zeichnen und die Soundeffekte. */
function stopGame() {
  for (const id of intervalIds) {
    clearInterval(id);
  }
  intervalIds = [];
  cancelAnimationFrame(world.animationFrameId);
  soundManager.stopEffects();
}


/** Zeigt den Game-Over-Screen. Pepe ruft das in jedem Animationsschritt auf, der Sound startet nur beim ersten Mal. */
function gameOver() {
  if (isScreenVisible('gameOverScreen')) return;
  soundManager.playAfter('gameOver', 'dead');
  document.getElementById('gameOverScreen').classList.remove('d-none');
}


/**
 * Zeigt den You-Win-Screen. Beim ersten Abschluss eines Kapitels kommt zuerst der Kapitel-Dialog.
 * @param {boolean} [isFirstWin] - true beim ersten Abschluss des Levels
 */
function youWin(isFirstWin = false) {
  const chapterIndex = getCompletedChapterIndex(currentLevelNumber);
  soundManager.stop('music');
  soundManager.stop('snore');
  soundManager.playAfter('win', 'endbossDead');
  if (isFirstWin && chapterIndex !== null) {
    showChapterDialog(chapterIndex);
  } else {
    showYouWinScreen();
  }
}


/** Zeigt den You-Win-Screen. */
function showYouWinScreen() {
  document.getElementById('youWinScreen').classList.remove('d-none');
}


/**
 * Zeigt den Dialog zum abgeschlossenen Kapitel.
 * @param {number} chapterIndex - Kapitel ab 0
 */
function showChapterDialog(chapterIndex) {
  const chapter = CHAPTERS[chapterIndex];
  document.getElementById('chapterDialogText').textContent =
    `${t('chapter')} ${chapterIndex + 1}: ${t(chapter.titleKey)} ${t('chapterCompleted')}`;
  document.getElementById('chapterDialog').classList.remove('d-none');
  showChapterBonus(chapterIndex);
}


/**
 * Schreibt den Kapitel-Bonus einmalig gut und zählt ihn im Dialog von 0 hoch, sobald er aufgeploppt ist.
 * @param {number} chapterIndex - Kapitel ab 0
 */
function showChapterBonus(chapterIndex) {
  const chapterId = `chapter${chapterIndex + 1}`;
  const bonus = document.getElementById('chapterBonus');
  const count = document.getElementById('chapterBonusCount');
  bonus.classList.add('d-none');
  if (hasChapterBonus(chapterId)) return;
  saveChapterBonus(chapterId, CHAPTER_BONUS_COINS);
  bonus.classList.remove('d-none');
  count.textContent = '+0';
  setTimeout(() => countUpBonus(count, CHAPTER_BONUS_COINS), BONUS_COUNT_DELAY);
}


/**
 * Zählt einen Wert Schritt für Schritt hoch.
 * @param {HTMLElement} element - zeigt den Wert an
 * @param {number} target - Endwert
 */
function countUpBonus(element, target) {
  let current = 0;
  element.textContent = '+0';
  const intervalId = setInterval(function () {
    current = Math.min(current + BONUS_COUNT_STEP, target);
    element.textContent = `+${current}`;
    if (current === target) clearInterval(intervalId);
  }, BONUS_COUNT_INTERVAL);
}


/** Schließt den Kapitel-Dialog und zeigt den You-Win-Screen. */
function closeChapterDialog() {
  document.getElementById('chapterDialog').classList.add('d-none');
  showYouWinScreen();
}


/** Startet das aktuelle Level neu. */
function restartGame() {
  stopGame();
  document.getElementById('gameOverScreen').classList.add('d-none');
  document.getElementById('youWinScreen').classList.add('d-none');
  keyboard = new Keyboard();
  soundManager.playMusic();
  init();
}


/** Nach dem letzten Level geht es zurück ins Menü. */
function nextLevel() {
  if (hasLevel(currentLevelNumber + 1)) {
    currentLevelNumber++;
    restartGame();
  } else {
    backToMenu();
  }
}


/**
 * Prüft, ob ein Bildschirm gerade zu sehen ist.
 * @param {string} id - id des Bildschirms
 * @returns {boolean} true, wenn er sichtbar ist
 */
function isScreenVisible(id) {
  return !document.getElementById(id).classList.contains('d-none');
}


/**
 * Prüft, ob gerade ein Level läuft (nicht im Menü, nicht auf Game Over, Gewonnen oder im Kapitel-Dialog).
 * @returns {boolean} true, wenn pausiert werden darf
 */
function canTogglePause() {
  const blockingScreens = ['menu', 'gameOverScreen', 'youWinScreen', 'chapterDialog'];
  return !!world && !blockingScreens.some(isScreenVisible);
}


/**
 * Reagiert auf einen Tastendruck: Pause-Tasten schalten die Pause um, alles andere steuert Pepe.
 * @param {KeyboardEvent} event - der Tastendruck
 */
function handleKeyDown(event) {
  if (!PAUSE_KEYS.includes(event.key)) {
    setKey(event, true);
    return;
  }
  event.preventDefault();
  if (!event.repeat && canTogglePause()) togglePause();
}


/** Schaltet die Pause um. */
function togglePause() {
  if (isPaused) {
    continueGame();
  } else {
    pauseGame();
  }
}


/** Hält Spiel und Ton an und zeigt das Pausenmenü. */
function pauseGame() {
  isPaused = true;
  soundManager.pause();
  releaseAllKeys();
  document.getElementById('pauseScreen').classList.remove('d-none');
}


/** Setzt Spiel und Ton nach der Pause fort. */
function continueGame() {
  isPaused = false;
  soundManager.resume();
  document.getElementById('pauseScreen').classList.add('d-none');
}


/** Startet das aktuelle Level neu, ohne etwas zu speichern. */
function retryFromPause() {
  continueGame();
  restartGame();
}


/** Beendet das laufende Level und zeigt das Hauptmenü. */
function quitGame() {
  continueGame();
  stopGame();
  soundManager.playMusic();
  releaseAllKeys();
  document.getElementById('menu').classList.remove('d-none');
  showMenuScreen('mainMenu');
}


/** Vom Game-Over- oder You-Win-Screen zurück ins Hauptmenü. */
function backToMenu() {
  document.getElementById('gameOverScreen').classList.add('d-none');
  document.getElementById('youWinScreen').classList.add('d-none');
  quitGame();
}


/** Verhindert, dass eine beim Pausieren gedrückte Taste "hängen bleibt". */
function releaseAllKeys() {
  for (const key of Object.keys(keyboard)) {
    keyboard[key] = false;
  }
}


/**
 * Überträgt eine Taste in das keyboard-Objekt.
 * @param {KeyboardEvent} event - Tastendruck oder Loslassen
 * @param {boolean} isPressed - true beim Drücken
 */
function setKey(event, isPressed) {
  const action = KEY_MAP[event.key];
  if (action) keyboard[action] = isPressed;
}


window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', event => setKey(event, false));
