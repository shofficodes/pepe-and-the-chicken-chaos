/** Only in the cartoon style, there is no Pixart version. */
const LEVEL_MENU_ASSETS = 'assets/cartoon/imgs/ui/level_menu/';
const CHAPTER_ARTS = ['desert', 'hills', 'moon'];


/**
 * Creates a chapter with its title and level buttons.
 * @param {Object} chapter - The entry from CHAPTERS.
 * @param {number} chapterIndex - The chapter from 0.
 * @returns {string} The HTML.
 */
function chapterTemplate(chapter, chapterIndex) {
  let buttons = '';
  for (let level = 1; level <= chapter.levels; level++) {
    buttons += levelButtonTemplate(chapterIndex + 1, level);
  }
  if (currentTextureStyle === 'cartoon') {
    return cartoonChapterTemplate(chapter, chapterIndex, buttons);
  }
  return `
        <div class="chapter">
            <h3 class="chapterTitle">${t('chapter')} ${chapterIndex + 1}: ${t(chapter.titleKey)}</h3>
            <div class="chapterLevels">${buttons}</div>
        </div>`;
}


/**
 * Creates a card with a landscape image, chapter badge and name, the levels are below in a 2x2 grid.
 * @param {Object} chapter - The entry from CHAPTERS.
 * @param {number} chapterIndex - The chapter from 0.
 * @param {string} buttons - The HTML of the level buttons.
 * @returns {string} The HTML.
 */
function cartoonChapterTemplate(chapter, chapterIndex, buttons) {
  return `
        <div class="chapter">
            <img class="chapterArt" data-cartoon-only src="${LEVEL_MENU_ASSETS}art/${CHAPTER_ARTS[chapterIndex]}.png" alt="">
            <span class="chapterBadge">${t('chapter')} ${chapterIndex + 1}</span>
            <h3 class="chapterTitle">${t(chapter.titleKey)}</h3>
            <div class="chapterLevels">${buttons}</div>
        </div>`;
}


/**
 * Creates the button of a level. Levels are playable if they are part of LEVEL_CONFIGS and unlocked, the others are
 * locked.
 * @param {number} chapterNumber - The chapter from 1.
 * @param {number} level - The level within the chapter from 1.
 * @returns {string} The HTML.
 */
function levelButtonTemplate(chapterNumber, level) {
  const levelNumber = getLevelNumber(chapterNumber, level);
  const levelId = getLevelId(chapterNumber, level);
  if (hasLevel(levelNumber) && isLevelUnlocked(levelNumber)) {
    const current = isCurrentLevel(levelNumber, levelId) ? ' current' : '';
    return `
            <button class="levelButton${current}" data-action="startLevel" data-level="${levelNumber}">
                ${level}
                ${levelProgressTemplate(levelId)}
            </button>`;
  }
  return `<button class="levelButton locked">${level}${levelLockTemplate()}</button>`;
}


/**
 * Checks whether it is the next level to play: the highest unlocked one that is not completed yet.
 * @param {number} levelNumber - The level number from 1.
 * @param {string} levelId - The key of the level, e.g. level1.
 * @returns {boolean} True for the next level.
 */
function isCurrentLevel(levelNumber, levelId) {
  return levelNumber === getHighestUnlockedLevel() && !isLevelCompleted(levelId);
}


/**
 * Creates the progress on a level button: a check mark if completed and the MasterCoin at the top right if collected.
 * @param {string} levelId - The key of the level, e.g. level1.
 * @returns {string} The HTML.
 */
function levelProgressTemplate(levelId) {
  let html = '';
  if (isLevelCompleted(levelId)) {
    html += levelBadgeTemplate('levelCheck', 'check.png', 'ui/icons/check.png', 'levelCompleted');
  }
  if (hasSavedMasterCoin(levelId)) {
    html += levelBadgeTemplate('levelMasterCoin', 'star_coin.png', 'coin_complete/spin/coin_1.png', 'masterCoin');
  }
  return html;
}


/**
 * Creates an image on a level button, with its own graphic in the cartoon style.
 * @param {string} className - The CSS class.
 * @param {string} cartoonFile - The file in level_menu/badges.
 * @param {string} file - The file in assets/pixart/imgs for all other styles.
 * @param {string} altKey - The translation key of the alternative text.
 * @returns {string} The HTML.
 */
function levelBadgeTemplate(className, cartoonFile, file, altKey) {
  if (currentTextureStyle === 'cartoon') {
    return `<img class="${className}" data-cartoon-only src="${LEVEL_MENU_ASSETS}badges/${cartoonFile}" alt="${t(altKey)}">`;
  }
  return `<img class="${className}" src="${styledAsset(`assets/pixart/imgs/${file}`)}" alt="${t(altKey)}">`;
}


/**
 * Creates the lock on locked levels. It only exists in the cartoon style, the others show locked levels in grey.
 * @returns {string} The HTML.
 */
function levelLockTemplate() {
  if (currentTextureStyle !== 'cartoon') return '';
  return `<img class="levelLock" data-cartoon-only src="${LEVEL_MENU_ASSETS}badges/lock.png" alt="${t('locked')}">`;
}
