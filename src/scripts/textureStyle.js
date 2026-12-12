// Grafikstil (Option "Grafikstil"): jeder Stil hat unter assets/<stil>/ dieselben Dateinamen.
// Im Code stehen alle Pfade als assets/pixart/..., beim Laden wird der Ordner gegen den gewählten Stil getauscht.
const TEXTURE_STYLES = ['pixart', 'cartoon'];
const DEFAULT_TEXTURE_STYLE = 'cartoon';
const TEXTURE_PATH_PREFIX = 'assets/pixart/';

let currentTextureStyle = DEFAULT_TEXTURE_STYLE;

/**
 * @param {string} path - Pfad wie im Code (assets/pixart/...)
 * @returns {string} derselbe Pfad im gewählten Stil
 */
function styledAsset(path) {
    if (typeof path != 'string' || !path.startsWith(TEXTURE_PATH_PREFIX)) return path;
    return `assets/${currentTextureStyle}/${path.slice(TEXTURE_PATH_PREFIX.length)}`;
}

/**
 * Merkt sich den Stil und tauscht alle Bilder im HTML aus. Bilder im Spiel werden beim nächsten Levelstart neu geladen.
 * @param {string} style - pixart | cartoon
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
