// skaliert das komplette Spiel (Canvas + alle Overlays) passend zum Bildschirm
// das Spiel ist intern 720x480 und wird als Ganzes vergrößert/verkleinert;
// auf Touch-Geräten im Querformat wird der Canvas zusätzlich breiter (bis MAX_GAME_WIDTH), damit der Bildschirm ganz gefüllt ist
const GAME_WIDTH = 720;
const GAME_HEIGHT = 480;
const MAX_GAME_SCALE = 2;      // auf großen Bildschirmen höchstens doppelt so groß
const SCREEN_PADDING = 16;     // Mindestabstand zum Fensterrand
const MAX_GAME_WIDTH = 1080;    // breitester Canvas auf Touch-Geräten (2,25 : 1), man sieht dann mehr vom Level
const TOUCH_BAR_HEIGHT = 88;   // Leiste mit Touch-Buttons unter dem Canvas (nur Touch-Geräte, siehe style.css)
const RENDER_SCALES = [1, 2, 3, 4];   // Option "Auflösung": so viele echte Pixel pro Spiel-Pixel zeichnet der Canvas

let renderScale = 2;           // die Spiellogik bleibt in Spiel-Pixeln (720 x 480), nur die Zeichenfläche wird größer

/**
 * Stellt die Auflösung der Zeichenfläche um (wirkt sofort, auch im laufenden Spiel).
 * @param {number} scale - Eintrag aus RENDER_SCALES
 */
function setRenderScale(scale) {
    renderScale = RENDER_SCALES.includes(Number(scale)) ? Number(scale) : 2;
    fitGameToScreen();
}

/**
 * @param {HTMLCanvasElement} canvasElement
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

// im Vollbild und auf Touch-Geräten füllt das Spiel den ganzen Bildschirm: kein Rand
function fitGameToScreen() {
    let frame = document.getElementById('gameFrame');
    let isFullscreen = !!document.fullscreenElement;
    let padding = isFullscreen || isTouchDevice() ? 0 : SCREEN_PADDING;
    let maxScale = isFullscreen ? Infinity : MAX_GAME_SCALE;
    let availableWidth = document.documentElement.clientWidth - padding * 2;
    let availableHeight = document.documentElement.clientHeight - padding * 2;
    let totalHeight = getTotalGameHeight();
    let scale = Math.min(availableWidth / GAME_WIDTH, availableHeight / totalHeight, maxScale);
    scale = Math.max(scale, 0.1);
    let gameWidth = getGameWidth(availableWidth / scale);
    setGameWidth(gameWidth);
    document.getElementById('gameContainer').style.transform = `scale(${scale})`;
    frame.style.width = `${gameWidth * scale}px`;
    frame.style.height = `${totalHeight * scale}px`;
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
 * @param {number} width - Breite in Spiel-Pixeln
 */
function setGameWidth(width) {
    let canvasElement = document.getElementById('canvas');
    let bufferWidth = width * renderScale;
    let bufferHeight = GAME_HEIGHT * renderScale;
    if (canvasElement.width != bufferWidth || canvasElement.height != bufferHeight) {
        canvasElement.width = bufferWidth;   // nur bei Änderung setzen, weil das den Canvas leert
        canvasElement.height = bufferHeight;
    }
    canvasElement.style.width = `${width}px`;   // angezeigt wird weiter in Spiel-Pixeln, das Skalieren macht gameContainer
    document.getElementById('gameContainer').style.width = `${width}px`;
}

window.addEventListener('resize', fitGameToScreen);
window.addEventListener('orientationchange', fitGameToScreen);
window.addEventListener('load', () => {
    fitGameToScreen();
    // Menü auf/zu blendet die Touch-Leiste ein oder aus, dann muss neu skaliert werden
    new MutationObserver(fitGameToScreen).observe(document.getElementById('menu'), { attributes: true, attributeFilter: ['class'] });
});

/**
 * Schaltet den Vollbildmodus für die ganze Seite ein oder aus (Schalter im Optionsmenü).
 * @param {boolean} isEnabled - true = Vollbild an
 */
function setFullscreen(isEnabled) {
    if (isEnabled && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(syncFullscreenToggle);   // z. B. vom Browser verweigert
    } else if (!isEnabled && document.fullscreenElement) {
        document.exitFullscreen();
    }
}

// der Schalter zeigt immer den echten Zustand, auch wenn Vollbild per Esc oder F11 verlassen wird
function syncFullscreenToggle() {
    document.getElementById('fullscreenToggle').checked = !!document.fullscreenElement;
}

document.addEventListener('fullscreenchange', () => {
    fitGameToScreen();
    syncFullscreenToggle();
});
