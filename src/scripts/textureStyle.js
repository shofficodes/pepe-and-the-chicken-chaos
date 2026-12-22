// Grafikstil (Option "Grafikstil"): jeder Stil hat unter assets/<stil>/ dieselben Dateinamen.
// Im Code stehen alle Pfade als assets/pixart/..., beim Laden wird der Ordner gegen den gewählten Stil getauscht.
const TEXTURE_STYLES = ['pixart', 'cartoon', 'el_pollo_loco'];
const DEFAULT_TEXTURE_STYLE = 'cartoon';
const TEXTURE_PATH_PREFIX = 'assets/pixart/';

// El Pollo Loco hat die Hintergründe pro Kapitel statt pro Level (desert, hills, moon)
const CHAPTER_BACKGROUND_STYLES = ['el_pollo_loco'];
const CHAPTER_BACKGROUND_FOLDERS = ['desert', 'hills', 'moon'];
const LEVELS_PER_CHAPTER = 4;

// Diese Bilder fehlen im El-Pollo-Loco-Stil, dafür wird das Pixart-Bild genommen
const PIXART_FALLBACKS = {
    el_pollo_loco: ['imgs/ui/flags/de.png', 'imgs/ui/flags/us.png', 'imgs/ui/icons/check.png', 'imgs/ui/page_bg_canyon.png']
};

// Pepe wird im El-Pollo-Loco-Stil größer gezeichnet, die Hitbox wächst mit (Füße bleiben auf der Bodenlinie)
const CHARACTER_SCALES = { el_pollo_loco: 1.5 };

// Die DA-Wüste passt nur abwechselnd aneinander: jeder zweite Abschnitt nimmt die zweite Hälfte aus layers_2/
const ALTERNATE_LAYER_FOLDER = 'assets/el_pollo_loco/imgs/backgrounds/desert/layers/';
const ALTERNATE_LAYER_FILES = ['2_mountains_far.png', '3_mesas_mid.png', '4_dunes_near.png'];

let currentTextureStyle = DEFAULT_TEXTURE_STYLE;

/**
 * @param {string} path - Pfad wie im Code (assets/pixart/...)
 * @returns {string} derselbe Pfad im gewählten Stil
 */
function styledAsset(path) {
    if (typeof path != 'string' || !path.startsWith(TEXTURE_PATH_PREFIX)) return path;
    let file = path.slice(TEXTURE_PATH_PREFIX.length);
    if (PIXART_FALLBACKS[currentTextureStyle]?.includes(file)) return path;
    if (CHAPTER_BACKGROUND_STYLES.includes(currentTextureStyle)) file = toChapterBackground(file);
    return `assets/${currentTextureStyle}/${file}`;
}

/**
 * @param {string} file - Pfad ab dem Stil-Ordner, z. B. imgs/backgrounds/level6/layers/1_sky.png
 * @returns {string} derselbe Pfad mit Kapitel-Ordner, z. B. imgs/backgrounds/hills/layers/1_sky.png
 */
function toChapterBackground(file) {
    return file.replace(/^imgs\/backgrounds\/level(\d+)\//, (match, level) => {
        let chapterIndex = Math.floor((level - 1) / LEVELS_PER_CHAPTER);
        return `imgs/backgrounds/${CHAPTER_BACKGROUND_FOLDERS[chapterIndex]}/`;
    });
}

/**
 * @returns {number} Größenfaktor für Pepe im gewählten Stil (1 = normal)
 */
function getCharacterScale() {
    return CHARACTER_SCALES[currentTextureStyle] || 1;
}

/**
 * Hintergrund-Ebene für einen Abschnitt: bei der DA-Wüste in jedem zweiten Abschnitt die zweite Hälfte.
 * @param {string} path - Pfad wie im Code (assets/pixart/...)
 * @param {number} segment - Nummer des Abschnitts (darf negativ sein)
 * @returns {string} Pfad im gewählten Stil
 */
function styledBackgroundLayer(path, segment) {
    let styled = styledAsset(path);
    let isOddSegment = Math.abs(segment) % 2 == 1;
    let file = styled.slice(ALTERNATE_LAYER_FOLDER.length);
    if (!isOddSegment || !styled.startsWith(ALTERNATE_LAYER_FOLDER) || !ALTERNATE_LAYER_FILES.includes(file)) return styled;
    return ALTERNATE_LAYER_FOLDER.replace('/layers/', '/layers_2/') + file;
}

/**
 * Merkt sich den Stil und tauscht alle Bilder im HTML aus. Bilder im Spiel werden beim nächsten Levelstart neu geladen.
 * @param {string} style - pixart | cartoon | el_pollo_loco
 */
function applyTextureStyle(style) {
    currentTextureStyle = TEXTURE_STYLES.includes(style) ? style : DEFAULT_TEXTURE_STYLE;
    document.documentElement.dataset.texture = currentTextureStyle;   // CSS: Hintergründe und Schärfe je Stil
    document.querySelectorAll('img:not([data-cartoon-only])').forEach(img => {   // Cartoon-only-Bilder (Levelauswahl) haben kein Pixart-Gegenstück
        let original = toPixartPath(img.getAttribute('src'));
        if (original) img.src = styledAsset(original);
    });
}

/**
 * @param {string} path - Bildpfad in irgendeinem Stil (auch schon getauschte Pfade aus den Menü-Templates)
 * @returns {string|null} derselbe Pfad unter assets/pixart/, null wenn es kein Stil-Asset ist
 */
function toPixartPath(path) {
    let match = path && path.match(/^assets\/([^/]+)\/(.*)$/);
    if (!match || !TEXTURE_STYLES.includes(match[1])) return null;
    return TEXTURE_PATH_PREFIX + match[2];
}

/**
 * Setzt Grafikstil und Sprache aus dem Speicher sofort beim Laden der Seite am html-Element,
 * noch bevor etwas gezeichnet wird. Sonst zeigt die Seite kurz das Pixart-Menü (dunkler Hintergrund),
 * bis initMenu() bzw. initImprint() nach dem Laden aller Bilder läuft.
 */
function applyStoredStyleEarly() {
    let style = loadSettings().textureStyle;
    document.documentElement.dataset.texture = TEXTURE_STYLES.includes(style) ? style : DEFAULT_TEXTURE_STYLE;
    document.documentElement.lang = loadLanguage() || 'de';
}

applyStoredStyleEarly();
