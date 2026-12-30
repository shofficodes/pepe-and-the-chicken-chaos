let currentLanguage = loadLanguage() || 'de';


/** Prepares the menu when the page is loaded. URL parameters like ?from=arcade are kept in the link to the imprint. */
function initMenu() {
  setLanguage(currentLanguage);
  initOptions();
  initOptionEvents();
  showMenuScreen('mainMenu');
  document.getElementById('quitItem').classList.toggle('d-none', !isStartedFromArcade());
  document.querySelector('.imprintLink').href = 'imprint.html' + window.location.search;
}


/**
 * Checks whether the game was started from the arcade machine (the URL contains ?from=arcade).
 * @returns {boolean} True if the quit button can lead back to the arcade.
 */
function isStartedFromArcade() {
  return new URLSearchParams(window.location.search).get('from') === 'arcade';
}


/** Leaves the game and returns to the arcade machine (repo arcade-machine, the game is located in games/). */
function quitToArcade() {
  window.location.href = '../../index.html';
}


/**
 * Shows a screen of the menu. The level menu and the shop are rendered again, so that check marks, MasterCoins and
 * the balance are up to date. The CSS of the cartoon main menu needs data-screen.
 * @param {string} screenId - The id of the screen, e.g. mainMenu.
 */
function showMenuScreen(screenId) {
  for (const screen of document.querySelectorAll('.menuScreen')) {
    screen.classList.add('d-none');
  }
  document.getElementById(screenId).classList.remove('d-none');
  document.getElementById('menu').dataset.screen = screenId;
  if (screenId === 'levelMenu') renderLevelMenu();
  if (screenId === 'shopMenu') renderShop();
}


/**
 * Converts the chapter and the level to the continuous level number (chapter 2 level 1 = 5).
 * @param {number} chapterNumber - The chapter from 1.
 * @param {number} level - The level within the chapter from 1.
 * @returns {number} The level number from 1.
 */
function getLevelNumber(chapterNumber, level) {
  const levelsBefore = CHAPTERS.slice(0, chapterNumber - 1).reduce((sum, chapter) => sum + chapter.levels, 0);
  return levelsBefore + level;
}


/**
 * Returns the chapter index if levelNumber is the last level of a chapter (level 4, 8, 12), otherwise null.
 * @param {number} levelNumber - The level number from 1.
 * @returns {number|null} The chapter from 0.
 */
function getCompletedChapterIndex(levelNumber) {
  let lastLevelOfChapter = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    lastLevelOfChapter += CHAPTERS[i].levels;
    if (levelNumber === lastLevelOfChapter) return i;
  }
  return null;
}


/**
 * Returns the key that is used to save a level.
 * @param {number} chapterNumber - The chapter from 1.
 * @param {number} level - The level within the chapter from 1.
 * @returns {string} The key, e.g. level5.
 */
function getLevelId(chapterNumber, level) {
  return `level${getLevelNumber(chapterNumber, level)}`;
}


/**
 * Checks whether a level is unlocked. Level 1 is always open, every other level once the previous one is completed.
 * @param {number} levelNumber - The level number from 1.
 * @returns {boolean} True if the level can be played.
 */
function isLevelUnlocked(levelNumber) {
  return levelNumber === 1 || isLevelCompleted(`level${levelNumber - 1}`);
}


/**
 * Returns the highest unlocked level (start button in the main menu).
 * @returns {number} The level number from 1.
 */
function getHighestUnlockedLevel() {
  let highest = 1;
  for (let levelNumber = 1; hasLevel(levelNumber); levelNumber++) {
    if (isLevelUnlocked(levelNumber)) highest = levelNumber;
  }
  return highest;
}


/**
 * Closes the menu and starts a level.
 * @param {number} [levelNumber] - The level number from 1.
 */
function startGame(levelNumber = 1) {
  document.getElementById('menu').classList.add('d-none');
  init(levelNumber);
}


/**
 * Returns the text for a key in the current language. Texts of the texture style come first.
 * @param {string} key - The translation key.
 * @returns {string|undefined} The text, undefined without an entry.
 */
function t(key) {
  return STYLE_TRANSLATIONS[currentTextureStyle]?.[currentLanguage][key] ?? TRANSLATIONS[currentLanguage][key];
}


/**
 * Changes the language, saves it and updates all texts.
 * @param {string} language - The language code, de or en.
 */
function setLanguage(language) {
  currentLanguage = language;
  saveLanguage(language);
  document.documentElement.lang = language;
  for (const flag of document.querySelectorAll('.flagButton')) {
    flag.classList.toggle('active', flag.dataset.language === language);
  }
  renderTexts();
}


/**
 * Renders all texts again, e.g. after changing the language or the texture style. data-i18n fills the text of an
 * element, data-i18n-label its label for screen readers.
 */
function renderTexts() {
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll('[data-i18n-label]')) {
    element.setAttribute('aria-label', t(element.dataset.i18nLabel));
  }
  renderLevelMenu();
  renderShop();
}


/** Renders the level menu. */
function renderLevelMenu() {
  let html = '';
  for (const [i, chapter] of CHAPTERS.entries()) {
    html += chapterTemplate(chapter, i);
  }
  document.getElementById('chapterList').innerHTML = html;
}


/** Opens the guide. */
function openGuideDialog() {
  document.getElementById('guideDialog').classList.remove('d-none');
}


/** Closes the guide. */
function closeGuideDialog() {
  document.getElementById('guideDialog').classList.add('d-none');
}


/** Escape closes the guide (there is no pause in the menu that uses the key). */
window.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') closeGuideDialog();
});
window.addEventListener('load', initMenu);
