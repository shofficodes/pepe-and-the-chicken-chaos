/**
 * Grafikstil (Option "Grafikstil"): jeder Stil hat unter assets/<stil>/ dieselben Dateinamen.
 * Im Code stehen alle Pfade als assets/pixart/..., beim Laden wird der Ordner gegen den gewählten Stil getauscht.
 */
const TEXTURE_STYLES = ['pixart', 'cartoon', 'el_pollo_loco', 'sharkie'];
const DEFAULT_TEXTURE_STYLE = 'cartoon';
const TEXTURE_PATH_PREFIX = 'assets/pixart/';

/** Diese Stile haben die Hintergründe pro Kapitel statt pro Level (Ordner in Kapitel-Reihenfolge) */
const CHAPTER_BACKGROUND_FOLDERS = {
  el_pollo_loco: ['desert', 'hills', 'moon'],
  sharkie: ['reef', 'cave', 'deep']
};
const LEVELS_PER_CHAPTER = 4;

/** Sharkie hat eigene Plattform-Ordner je Kapitel, im Code heißen sie desert, hills, moon (PLATFORM_STYLES) */
const PLATFORM_FOLDERS = {
  sharkie: { desert: 'reef', hills: 'cave', moon: 'deep' }
};

/** Diese Bilder fehlen in den DA-Stilen, dafür wird das Pixart-Bild genommen */
const MISSING_UI_FILES = [
  'imgs/ui/flags/de.png',
  'imgs/ui/flags/us.png',
  'imgs/ui/icons/check.png',
  'imgs/ui/page_bg_canyon.png'
];
const PIXART_FALLBACKS = { el_pollo_loco: MISSING_UI_FILES, sharkie: MISSING_UI_FILES };

/** In diesen Stilen wird die Spielfigur größer gezeichnet, die Hitbox wächst mit (Füße bleiben auf der Bodenlinie) */
const CHARACTER_SCALES = { el_pollo_loco: 1.5, sharkie: 1.4 };

/** Manche DA-Hintergründe passen nur abwechselnd aneinander: jeder zweite Abschnitt nimmt die zweite Hälfte aus layers_2/ */
const ALTERNATE_LAYERS = {
  'assets/el_pollo_loco/imgs/backgrounds/desert/layers/': [
    '2_mountains_far.png',
    '3_mesas_mid.png',
    '4_dunes_near.png'
  ],
  'assets/sharkie/imgs/backgrounds/reef/layers/': [
    '1_sky.png',
    '2_mountains_far.png',
    '3_mesas_mid.png',
    '4_dunes_near.png'
  ],
  'assets/sharkie/imgs/backgrounds/cave/layers/': [
    '1_sky.png',
    '2_mountains_far.png',
    '3_mesas_mid.png',
    '4_dunes_near.png'
  ]
};

let currentTextureStyle = DEFAULT_TEXTURE_STYLE;


/**
 * @param {string} path - Pfad wie im Code (assets/pixart/...)
 * @returns {string} derselbe Pfad im gewählten Stil
 */
function styledAsset(path) {
  if (typeof path !== 'string' || !path.startsWith(TEXTURE_PATH_PREFIX)) return path;
  const file = path.slice(TEXTURE_PATH_PREFIX.length);
  if (PIXART_FALLBACKS[currentTextureStyle]?.includes(file)) return path;
  return `assets/${currentTextureStyle}/${toPlatformFolder(toChapterBackground(file))}`;
}


/**
 * @param {string} file - Pfad ab dem Stil-Ordner, z. B. imgs/backgrounds/level6/layers/1_sky.png
 * @returns {string} derselbe Pfad mit Kapitel-Ordner, z. B. imgs/backgrounds/hills/layers/1_sky.png (unverändert bei Stilen mit Level-Ordnern)
 */
function toChapterBackground(file) {
  const folders = CHAPTER_BACKGROUND_FOLDERS[currentTextureStyle];
  if (!folders) return file;
  return file.replace(/^imgs\/backgrounds\/level(\d+)\//, function (match, level) {
    const chapterIndex = Math.floor((level - 1) / LEVELS_PER_CHAPTER);
    return `imgs/backgrounds/${folders[chapterIndex]}/`;
  });
}


/**
 * @param {string} file - Pfad ab dem Stil-Ordner, z. B. imgs/platforms/desert/left.png
 * @returns {string} derselbe Pfad mit dem Plattform-Ordner des Stils, z. B. imgs/platforms/reef/left.png
 */
function toPlatformFolder(file) {
  const folders = PLATFORM_FOLDERS[currentTextureStyle];
  if (!folders) return file;
  return file.replace(/^imgs\/platforms\/(\w+)\//, (match, folder) => `imgs/platforms/${folders[folder]}/`);
}


/**
 * @param {string} path - Character-Pfad wie im Code (assets/pixart/imgs/character/walk/walk_1.png)
 * @param {object} character - Eintrag aus SHOP_CHARACTERS
 * @returns {string} derselbe Pfad im Ordner des Skins, z. B. .../character/rosa/walk/walk_1.png (Pepe: unverändert)
 */
function skinAsset(path, character) {
  const folder = character.skins?.[currentTextureStyle];
  return folder ? path.replace('imgs/character/', `imgs/character/${folder}/`) : path;
}


/**
 * @returns {number} Größenfaktor für Pepe im gewählten Stil (1 = normal)
 */
function getCharacterScale() {
  return CHARACTER_SCALES[currentTextureStyle] || 1;
}


/**
 * Hintergrund-Ebene für einen Abschnitt: wo nötig (ALTERNATE_LAYERS) in jedem zweiten Abschnitt die zweite Hälfte.
 * @param {string} path - Pfad wie im Code (assets/pixart/...)
 * @param {number} segment - Nummer des Abschnitts (darf negativ sein)
 * @returns {string} Pfad im gewählten Stil
 */
function styledBackgroundLayer(path, segment) {
  const styled = styledAsset(path);
  const isOddSegment = Math.abs(segment) % 2 === 1;
  const folder = styled.slice(0, styled.lastIndexOf('/') + 1);
  const file = styled.slice(folder.length);
  if (!isOddSegment || !ALTERNATE_LAYERS[folder]?.includes(file)) return styled;
  return folder.replace('/layers/', '/layers_2/') + file;
}


/**
 * Merkt sich den Stil und tauscht alle Bilder im HTML aus. Bilder im Spiel werden beim nächsten Levelstart neu geladen,
 * den Shop zeichnet renderTexts() neu (seine Skins gibt es nicht in jedem Stil).
 * @param {string} style - pixart | cartoon | el_pollo_loco | sharkie
 */
function applyTextureStyle(style) {
  currentTextureStyle = TEXTURE_STYLES.includes(style) ? style : DEFAULT_TEXTURE_STYLE;
  document.documentElement.dataset.texture = currentTextureStyle;
  for (const img of document.querySelectorAll('img:not([data-cartoon-only], #shopItems img)')) {
    const original = toPixartPath(img.getAttribute('src'));
    if (original) img.src = styledAsset(original);
  }
}


/**
 * @param {string} path - Bildpfad in irgendeinem Stil (auch schon getauschte Pfade aus den Menü-Templates)
 * @returns {string|null} derselbe Pfad unter assets/pixart/, null wenn es kein Stil-Asset ist
 */
function toPixartPath(path) {
  const match = path && path.match(/^assets\/([^/]+)\/(.*)$/);
  if (!match || !TEXTURE_STYLES.includes(match[1])) return null;
  return TEXTURE_PATH_PREFIX + match[2];
}


/**
 * Setzt Grafikstil und Sprache aus dem Speicher sofort beim Laden der Seite am html-Element,
 * noch bevor etwas gezeichnet wird. Sonst zeigt die Seite kurz das Pixart-Menü (dunkler Hintergrund),
 * bis initMenu() bzw. initImprint() nach dem Laden aller Bilder läuft.
 */
function applyStoredStyleEarly() {
  const style = loadSettings().textureStyle;
  document.documentElement.dataset.texture = TEXTURE_STYLES.includes(style) ? style : DEFAULT_TEXTURE_STYLE;
  document.documentElement.lang = loadLanguage() || 'de';
}


/**
 * Der Übergang zwischen Spiel und Impressum (@view-transition in base.css) wird vom Browser abgebrochen,
 * wenn sich dabei die Fenstergröße ändert (Handy). Die Seite wechselt trotzdem, nur ohne Überblendung:
 * Der Abbruch soll deshalb keinen Fehler in der Konsole auslösen.
 * @param {PageRevealEvent|PageSwapEvent} event - Ereignis beim Anzeigen oder Verlassen der Seite
 */
function ignoreSkippedTransition(event) {
  event.viewTransition?.ready.catch(() => {});
}


window.addEventListener('pagereveal', ignoreSkippedTransition);
window.addEventListener('pageswap', ignoreSkippedTransition);

applyStoredStyleEarly();
