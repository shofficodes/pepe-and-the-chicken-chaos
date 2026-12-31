/** At most twice as large on big screens. */
const MAX_GAME_SCALE = 2;

/** The game never gets smaller than this. */
const MIN_GAME_SCALE = 0.1;

/** Minimum distance to the window edge. */
const SCREEN_PADDING = 16;

/** Widest canvas on touch devices (2.25 : 1), more of the level is visible then. */
const MAX_GAME_WIDTH = 1080;

/** Bar with touch buttons below the canvas (touch devices only, see controls.css). */
const TOUCH_BAR_HEIGHT = 88;

/** Option "Resolution": the canvas draws this many real pixels per game pixel. */
const RENDER_SCALES = [1, 2, 3, 4];

const DEFAULT_RENDER_SCALE = 3;

/** The game logic always uses game pixels (720 x 480), only the drawing area gets larger. */
let renderScale = DEFAULT_RENDER_SCALE;


/**
 * Changes the resolution of the drawing area (applies immediately, even in a running game).
 * @param {number} scale - The entry from RENDER_SCALES.
 */
function setRenderScale(scale) {
  renderScale = RENDER_SCALES.includes(Number(scale)) ? Number(scale) : DEFAULT_RENDER_SCALE;
  fitGameToScreen();
}


/**
 * Returns the width of the canvas without the resolution factor.
 * @param {HTMLCanvasElement} canvasElement - The canvas of the game.
 * @returns {number} The width of the canvas in game pixels.
 */
function getGameCanvasWidth(canvasElement) {
  return canvasElement.width / renderScale;
}


/**
 * Checks whether the device is used by touch (same condition as the media query in the CSS).
 * @returns {boolean}
 */
function isTouchDevice() {
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}


/**
 * Checks whether the touch bar is currently visible: touch device and closed menu.
 * @returns {boolean}
 */
function isTouchBarVisible() {
  return isTouchDevice() && document.getElementById('menu').classList.contains('d-none');
}


/**
 * Returns the height of the whole game in game pixels: canvas plus touch bar if it is visible.
 * @returns {number}
 */
function getTotalGameHeight() {
  return isTouchBarVisible() ? GAME_HEIGHT + TOUCH_BAR_HEIGHT : GAME_HEIGHT;
}


/** Fits the size of the game to the window. */
function fitGameToScreen() {
  const available = getAvailableSize();
  const totalHeight = getTotalGameHeight();
  const scale = getGameScale(available, totalHeight);
  const gameWidth = getGameWidth(available.width / scale);
  const frame = document.getElementById('gameFrame');
  setGameWidth(gameWidth);
  document.getElementById('gameContainer').style.transform = `scale(${scale})`;
  frame.style.width = `${gameWidth * scale}px`;
  frame.style.height = `${totalHeight * scale}px`;
}


/**
 * Calculates the free space in the window. In fullscreen mode and on touch devices the game fills the whole screen
 * without a margin.
 * @returns {{width: number, height: number}} The width and height in px.
 */
function getAvailableSize() {
  const hasNoPadding = !!document.fullscreenElement || isTouchDevice();
  const padding = hasNoPadding ? 0 : SCREEN_PADDING;
  return {
    width: document.documentElement.clientWidth - padding * 2,
    height: document.documentElement.clientHeight - padding * 2
  };
}


/**
 * Calculates how much the game is enlarged. There is only no upper limit in fullscreen mode.
 * @param {{width: number, height: number}} available - The free space in the window.
 * @param {number} totalHeight - The height of the whole game in game pixels.
 * @returns {number} The size factor.
 */
function getGameScale(available, totalHeight) {
  const maxScale = document.fullscreenElement ? Infinity : MAX_GAME_SCALE;
  const scale = Math.min(available.width / GAME_WIDTH, available.height / totalHeight, maxScale);
  return Math.max(scale, MIN_GAME_SCALE);
}


/**
 * Calculates the width of the game in game pixels. On touch devices it is as wide as the free space (720 to
 * MAX_GAME_WIDTH), otherwise always 720.
 * @param {number} freeWidth - The available width in game pixels.
 * @returns {number}
 */
function getGameWidth(freeWidth) {
  if (!isTouchDevice()) return GAME_WIDTH;
  return Math.round(Math.min(Math.max(freeWidth, GAME_WIDTH), MAX_GAME_WIDTH));
}


/**
 * Sets the width of the canvas and the game container (menus, dialogs and the touch bar adjust via CSS). The drawing
 * area is only set after a change, because this clears the canvas.
 * @param {number} width - The width in game pixels.
 */
function setGameWidth(width) {
  const canvasElement = document.getElementById('canvas');
  const bufferWidth = width * renderScale;
  const bufferHeight = GAME_HEIGHT * renderScale;
  if (canvasElement.width !== bufferWidth || canvasElement.height !== bufferHeight) {
    canvasElement.width = bufferWidth;
    canvasElement.height = bufferHeight;
  }
  canvasElement.style.width = `${width}px`;
  document.getElementById('gameContainer').style.width = `${width}px`;
}


/**
 * Fits the game to the window and keeps it fitted. The events are only registered here, because on phones the window
 * size already changes while loading, before the menu and the canvas exist. Opening and closing the menu toggles the
 * touch bar, so the game has to be scaled again as well.
 */
function initResponsiveGame() {
  fitGameToScreen();
  window.addEventListener('resize', fitGameToScreen);
  window.addEventListener('orientationchange', fitGameToScreen);
  new MutationObserver(fitGameToScreen).observe(document.getElementById('menu'), {
    attributes: true,
    attributeFilter: ['class']
  });
}


/**
 * Turns the fullscreen mode of the whole page on or off (toggle in the options menu).
 * @param {boolean} isEnabled - True = fullscreen on.
 */
function setFullscreen(isEnabled) {
  if (isEnabled && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(syncFullscreenToggle);
  } else if (!isEnabled && document.fullscreenElement) {
    document.exitFullscreen();
  }
}


/** Syncs the toggle with the real state, even if fullscreen is ended with Escape, F11 or by the browser. */
function syncFullscreenToggle() {
  document.getElementById('fullscreenToggle').checked = !!document.fullscreenElement;
}


window.addEventListener('load', initResponsiveGame);
document.addEventListener('fullscreenchange', function () {
  fitGameToScreen();
  syncFullscreenToggle();
});
