/** Keys and their values in the keyboard object. */
const KEY_MAP = {
  ArrowRight: 'right',
  ArrowLeft: 'left',
  ArrowUp: 'up',
  ArrowDown: 'down',
  ' ': 'space',
  d: 'd',
  D: 'd'
};

/** Keys that toggle the pause. */
const PAUSE_KEYS = ['Escape', 'Backspace'];

let canvas;
let world;
let keyboard = new Keyboard();
const soundManager = new SoundManager();
let intervalIds = [];
let isPaused = false;
/** Option "Show hitboxes". */
let areHitboxesVisible = false;


/**
 * Builds a level and starts the game world.
 * @param {number} [levelNumber] - The level number from 1.
 */
function init(levelNumber = currentLevelNumber) {
  canvas = document.getElementById('canvas');
  currentLevelNumber = levelNumber;
  initLevel(levelNumber);
  world = new World(canvas, keyboard);
}


/**
 * Starts an interval that is ended by stopGame. It keeps running during a pause, but does nothing.
 * @param {Function} callback - The function that is called in every step.
 * @param {number} time - The time between two steps in ms.
 * @returns {number} The id of the interval.
 */
function setStoppableInterval(callback, time) {
  const id = setInterval(function () {
    if (!isPaused) callback();
  }, time);
  intervalIds.push(id);
  return id;
}


/** Stops all intervals, the drawing and the sound effects. */
function stopGame() {
  for (const id of intervalIds) {
    clearInterval(id);
  }
  intervalIds = [];
  cancelAnimationFrame(world.animationFrameId);
  soundManager.stopEffects();
}


/** Shows the game over screen. Pepe calls this in every animation step, but the sound only starts the first time. */
function gameOver() {
  if (isScreenVisible('gameOverScreen')) return;
  soundManager.playAfter('gameOver', 'dead');
  document.getElementById('gameOverScreen').classList.remove('d-none');
}


/**
 * Shows the you win screen. When a chapter is completed for the first time, the chapter dialog comes first.
 * @param {boolean} [isFirstWin] - True if the level is completed for the first time.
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


/** Shows the you win screen. */
function showYouWinScreen() {
  document.getElementById('youWinScreen').classList.remove('d-none');
}


/**
 * Shows the dialog of the completed chapter.
 * @param {number} chapterIndex - The chapter from 0.
 */
function showChapterDialog(chapterIndex) {
  const chapter = CHAPTERS[chapterIndex];
  document.getElementById('chapterDialogText').textContent =
    `${t('chapter')} ${chapterIndex + 1}: ${t(chapter.titleKey)} ${t('chapterCompleted')}`;
  document.getElementById('chapterDialog').classList.remove('d-none');
  showChapterBonus(chapterIndex);
}


/**
 * Credits the chapter bonus once and counts it up from 0 in the dialog as soon as it has popped up.
 * @param {number} chapterIndex - The chapter from 0.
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
 * Counts up a value step by step.
 * @param {HTMLElement} element - The element that shows the value.
 * @param {number} target - The final value.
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


/** Closes the chapter dialog and shows the you win screen. */
function closeChapterDialog() {
  document.getElementById('chapterDialog').classList.add('d-none');
  showYouWinScreen();
}


/** Restarts the current level. */
function restartGame() {
  stopGame();
  document.getElementById('gameOverScreen').classList.add('d-none');
  document.getElementById('youWinScreen').classList.add('d-none');
  keyboard = new Keyboard();
  soundManager.playMusic();
  init();
}


/** Starts the next level. After the last level the menu is shown again. */
function nextLevel() {
  if (hasLevel(currentLevelNumber + 1)) {
    currentLevelNumber++;
    restartGame();
  } else {
    backToMenu();
  }
}


/**
 * Checks whether a screen is currently visible.
 * @param {string} id - The id of the screen.
 * @returns {boolean} True if it is visible.
 */
function isScreenVisible(id) {
  return !document.getElementById(id).classList.contains('d-none');
}


/**
 * Checks whether a level is running (not in the menu, game over screen, you win screen or chapter dialog).
 * @returns {boolean} True if the game can be paused.
 */
function canTogglePause() {
  const blockingScreens = ['menu', 'gameOverScreen', 'youWinScreen', 'chapterDialog'];
  return !!world && !blockingScreens.some(isScreenVisible);
}


/**
 * Handles a key press: pause keys toggle the pause, everything else controls Pepe.
 * @param {KeyboardEvent} event - The key press.
 */
function handleKeyDown(event) {
  if (!PAUSE_KEYS.includes(event.key)) {
    setKey(event, true);
    return;
  }
  event.preventDefault();
  if (!event.repeat && canTogglePause()) togglePause();
}


/** Toggles the pause. */
function togglePause() {
  if (isPaused) {
    continueGame();
  } else {
    pauseGame();
  }
}


/** Pauses the game and the sound and shows the pause menu. */
function pauseGame() {
  isPaused = true;
  soundManager.pause();
  releaseAllKeys();
  document.getElementById('pauseScreen').classList.remove('d-none');
}


/** Continues the game and the sound after a pause. */
function continueGame() {
  isPaused = false;
  soundManager.resume();
  document.getElementById('pauseScreen').classList.add('d-none');
}


/** Restarts the current level without saving anything. */
function retryFromPause() {
  continueGame();
  restartGame();
}


/** Ends the running level and shows the main menu. */
function quitGame() {
  continueGame();
  stopGame();
  soundManager.playMusic();
  releaseAllKeys();
  document.getElementById('menu').classList.remove('d-none');
  showMenuScreen('mainMenu');
}


/** Returns from the game over or you win screen to the main menu. */
function backToMenu() {
  document.getElementById('gameOverScreen').classList.add('d-none');
  document.getElementById('youWinScreen').classList.add('d-none');
  quitGame();
}


/** Releases all keys, so that a key pressed during the pause does not get stuck. */
function releaseAllKeys() {
  for (const key of Object.keys(keyboard)) {
    keyboard[key] = false;
  }
}


/**
 * Transfers a key to the keyboard object.
 * @param {KeyboardEvent} event - The key press or release.
 * @param {boolean} isPressed - True when pressed.
 */
function setKey(event, isPressed) {
  const action = KEY_MAP[event.key];
  if (action) keyboard[action] = isPressed;
}


window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', event => setKey(event, false));
