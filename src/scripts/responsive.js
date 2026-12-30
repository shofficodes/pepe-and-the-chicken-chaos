/** auf großen Bildschirmen höchstens doppelt so groß */
const MAX_GAME_SCALE = 2;

/** kleiner wird das Spiel nie */
const MIN_GAME_SCALE = 0.1;

/** Mindestabstand zum Fensterrand */
const SCREEN_PADDING = 16;

/** breitester Canvas auf Touch-Geräten (2,25 : 1), man sieht dann mehr vom Level */
const MAX_GAME_WIDTH = 1080;

/** Leiste mit Touch-Buttons unter dem Canvas (nur Touch-Geräte, siehe style.css) */
const TOUCH_BAR_HEIGHT = 88;

/** Option "Auflösung": so viele echte Pixel pro Spiel-Pixel zeichnet der Canvas */
const RENDER_SCALES = [1, 2, 3, 4];

const DEFAULT_RENDER_SCALE = 3;

/** die Spiellogik bleibt in Spiel-Pixeln (720 x 480), nur die Zeichenfläche wird größer */
let renderScale = DEFAULT_RENDER_SCALE;


/**
 * Stellt die Auflösung der Zeichenfläche um (wirkt sofort, auch im laufenden Spiel).
 * @param {number} scale - Eintrag aus RENDER_SCALES
 */
function setRenderScale(scale) {
  renderScale = RENDER_SCALES.includes(Number(scale)) ? Number(scale) : DEFAULT_RENDER_SCALE;
  fitGameToScreen();
}


/**
 * Liefert die Breite des Canvas ohne Auflösungsfaktor.
 * @param {HTMLCanvasElement} canvasElement - Zeichenfläche des Spiels
 * @returns {number} Breite des Canvas in Spiel-Pixeln (ohne Auflösungsfaktor)
 */
function getGameCanvasWidth(canvasElement) {
  return canvasElement.width / renderScale;
}


/**
 * Prüft, ob das Gerät per Touch bedient wird (gleiche Bedingung wie die Media Query in style.css).
 * @returns {boolean}
 */
function isTouchDevice() {
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}


/**
 * Prüft, ob die Touch-Leiste gerade angezeigt wird: Touch-Gerät und Menü geschlossen.
 * @returns {boolean}
 */
function isTouchBarVisible() {
  return isTouchDevice() && document.getElementById('menu').classList.contains('d-none');
}


/**
 * Höhe des ganzen Spiels in Spiel-Pixeln: Canvas plus Touch-Leiste, wenn sie sichtbar ist.
 * @returns {number}
 */
function getTotalGameHeight() {
  return isTouchBarVisible() ? GAME_HEIGHT + TOUCH_BAR_HEIGHT : GAME_HEIGHT;
}


/** Passt die Größe des Spiels an das Fenster an. */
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
 * Berechnet den freien Platz im Fenster. Im Vollbild und auf Touch-Geräten füllt das Spiel den ganzen Bildschirm: kein Rand.
 * @returns {{width: number, height: number}} Breite und Höhe in px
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
 * Berechnet, wie stark das Spiel vergrößert wird. Nur im Vollbild gibt es keine Obergrenze.
 * @param {{width: number, height: number}} available - freier Platz im Fenster
 * @param {number} totalHeight - Höhe des ganzen Spiels in Spiel-Pixeln
 * @returns {number} Größenfaktor
 */
function getGameScale(available, totalHeight) {
  const maxScale = document.fullscreenElement ? Infinity : MAX_GAME_SCALE;
  const scale = Math.min(available.width / GAME_WIDTH, available.height / totalHeight, maxScale);
  return Math.max(scale, MIN_GAME_SCALE);
}


/**
 * Breite des Spiels in Spiel-Pixeln. Auf Touch-Geräten so breit wie der freie Platz (720 bis MAX_GAME_WIDTH),
 * sonst immer 720.
 * @param {number} freeWidth - verfügbare Breite in Spiel-Pixeln
 * @returns {number}
 */
function getGameWidth(freeWidth) {
  if (!isTouchDevice()) return GAME_WIDTH;
  return Math.round(Math.min(Math.max(freeWidth, GAME_WIDTH), MAX_GAME_WIDTH));
}


/**
 * Setzt die Breite von Canvas und Spielcontainer (Menüs, Dialoge und Touch-Leiste passen sich per CSS an).
 * Die Zeichenfläche wird nur bei einer Änderung gesetzt, weil das den Canvas leert.
 * @param {number} width - Breite in Spiel-Pixeln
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


window.addEventListener('load', function () {
  fitGameToScreen();
  /** erst ab hier: auf Handys ändert sich die Fenstergröße schon beim Laden, bevor es Menü und Canvas gibt */
  window.addEventListener('resize', fitGameToScreen);
  window.addEventListener('orientationchange', fitGameToScreen);
  /** Menü auf/zu blendet die Touch-Leiste ein oder aus, dann muss neu skaliert werden */
  new MutationObserver(fitGameToScreen).observe(document.getElementById('menu'), {
    attributes: true,
    attributeFilter: ['class']
  });
});


/**
 * Schaltet den Vollbildmodus für die ganze Seite ein oder aus (Schalter im Optionsmenü).
 * @param {boolean} isEnabled - true = Vollbild an
 */
function setFullscreen(isEnabled) {
  if (isEnabled && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(syncFullscreenToggle);
  } else if (!isEnabled && document.fullscreenElement) {
    document.exitFullscreen();
  }
}


/** Zeigt im Schalter immer den echten Zustand, auch wenn Vollbild per Esc, F11 oder vom Browser beendet wird. */
function syncFullscreenToggle() {
  document.getElementById('fullscreenToggle').checked = !!document.fullscreenElement;
}


document.addEventListener('fullscreenchange', function () {
  fitGameToScreen();
  syncFullscreenToggle();
});
