/**
 * Texture style (option of the same name): every style has the same file names in assets/<style>/. All paths in the
 * code are written as assets/pixart/..., the folder is replaced by the selected style when loading.
 */
const TEXTURE_STYLES = ['pixart', 'cartoon', 'el_pollo_loco', 'sharkie'];
const DEFAULT_TEXTURE_STYLE = 'cartoon';
const TEXTURE_PATH_PREFIX = 'assets/pixart/';

/** These styles have one background per chapter instead of per level (folders in the order of the chapters). */
const CHAPTER_BACKGROUND_FOLDERS = {
  el_pollo_loco: ['desert', 'hills', 'moon'],
  sharkie: ['reef', 'cave', 'deep']
};
const LEVELS_PER_CHAPTER = 4;

/**
 * Sharkie has its own platform folders per chapter, in the code they are called desert, hills, moon
 * (PLATFORM_STYLES).
 */
const PLATFORM_FOLDERS = {
  sharkie: { desert: 'reef', hills: 'cave', moon: 'deep' }
};

/** These images are missing in the other styles, the Pixart image is used instead. */
const MISSING_UI_FILES = [
  'imgs/ui/flags/de.png',
  'imgs/ui/flags/us.png',
  'imgs/ui/icons/check.png',
  'imgs/ui/page_bg_canyon.png'
];
const PIXART_FALLBACKS = { el_pollo_loco: MISSING_UI_FILES, sharkie: MISSING_UI_FILES };

/** The character is drawn larger in these styles, the hitbox grows with it (the feet stay on the ground line). */
const CHARACTER_SCALES = { el_pollo_loco: 1.5, sharkie: 1.4 };

/** Some backgrounds only fit together alternately: every second segment uses the second half from layers_2/. */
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
 * Replaces the style folder of a path with the selected texture style.
 * @param {string} path - The path as in the code (assets/pixart/...).
 * @returns {string} The same path in the selected style.
 */
function styledAsset(path) {
  if (typeof path !== 'string' || !path.startsWith(TEXTURE_PATH_PREFIX)) return path;
  const file = path.slice(TEXTURE_PATH_PREFIX.length);
  if (PIXART_FALLBACKS[currentTextureStyle]?.includes(file)) return path;
  return `assets/${currentTextureStyle}/${toPlatformFolder(toChapterBackground(file))}`;
}


/**
 * Replaces the level folder of a background with the folder of its chapter.
 * @param {string} file - The path from the style folder on, e.g. imgs/backgrounds/level6/layers/1_sky.png.
 * @returns {string} The same path with the chapter folder, e.g. imgs/backgrounds/hills/layers/1_sky.png (unchanged
 * for styles with level folders).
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
 * Replaces the platform folder for styles with their own folders.
 * @param {string} file - The path from the style folder on, e.g. imgs/platforms/desert/left.png.
 * @returns {string} The same path with the platform folder of the style, e.g. imgs/platforms/reef/left.png.
 */
function toPlatformFolder(file) {
  const folders = PLATFORM_FOLDERS[currentTextureStyle];
  if (!folders) return file;
  return file.replace(/^imgs\/platforms\/(\w+)\//, (match, folder) => `imgs/platforms/${folders[folder]}/`);
}


/**
 * Returns the path of a character image for a skin.
 * @param {string} path - The character path as in the code (assets/pixart/imgs/character/walk/walk_1.png).
 * @param {object} character - The entry from SHOP_CHARACTERS.
 * @returns {string} The same path in the folder of the skin, e.g. .../character/rosa/walk/walk_1.png (unchanged for Pepe).
 */
function skinAsset(path, character) {
  const folder = character.skins?.[currentTextureStyle];
  return folder ? path.replace('imgs/character/', `imgs/character/${folder}/`) : path;
}


/**
 * Returns the path of a chili image for a weapon.
 * @param {string} path - The chili path as in the code (assets/pixart/imgs/throwable/ground/ground.png).
 * @param {Object} weapon - The entry from SHOP_WEAPONS.
 * @returns {string} The same path in the folder of the weapon, e.g. .../throwable/jalapeno/ground/ground.png (unchanged
 * for weapons without a folder).
 */
function weaponAsset(path, weapon) {
  return weapon.folder ? path.replace('imgs/throwable/', `imgs/throwable/${weapon.folder}/`) : path;
}


/**
 * Returns how much larger the character is drawn.
 * @returns {number} The size factor for Pepe in the selected style (1 = normal).
 */
function getCharacterScale() {
  return CHARACTER_SCALES[currentTextureStyle] || 1;
}


/**
 * Returns the background layer of a segment. Where necessary (ALTERNATE_LAYERS) every second segment uses the second
 * half.
 * @param {string} path - The path as in the code (assets/pixart/...).
 * @param {number} segment - The number of the segment (can be negative).
 * @returns {string} The path in the selected style.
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
 * Stores the style and replaces all images in the HTML. Images in the game are loaded again with the next level
 * start, the shop is rendered by renderTexts() (its skins do not exist in every style).
 * @param {string} style - pixart | cartoon | el_pollo_loco | sharkie.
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
 * Converts an image path of any style back to the Pixart path.
 * @param {string} path - The image path in any style (also paths from the menu templates that are already replaced).
 * @returns {string|null} The same path in assets/pixart/, null if it is not a style asset.
 */
function toPixartPath(path) {
  const match = path && path.match(/^assets\/([^/]+)\/(.*)$/);
  if (!match || !TEXTURE_STYLES.includes(match[1])) return null;
  return TEXTURE_PATH_PREFIX + match[2];
}


/**
 * Sets the saved texture style and language on the html element right when the page is loaded, before anything is
 * drawn. Otherwise the page shows the Pixart menu for a moment until initMenu() or initImprint() runs.
 */
function applyStoredStyleEarly() {
  const style = loadSettings().textureStyle;
  document.documentElement.dataset.texture = TEXTURE_STYLES.includes(style) ? style : DEFAULT_TEXTURE_STYLE;
  document.documentElement.lang = loadLanguage() || 'de';
}


/**
 * Ignores a skipped page transition. The browser cancels the transition between game and imprint (@view-transition in
 * base.css) if the window size changes meanwhile (phones). The page still changes, so this should not cause an error
 * in the console.
 * @param {PageRevealEvent|PageSwapEvent} event - The event when the page is shown or left.
 */
function ignoreSkippedTransition(event) {
  event.viewTransition?.ready.catch(() => {});
}


window.addEventListener('pagereveal', ignoreSkippedTransition);
window.addEventListener('pageswap', ignoreSkippedTransition);

applyStoredStyleEarly();
