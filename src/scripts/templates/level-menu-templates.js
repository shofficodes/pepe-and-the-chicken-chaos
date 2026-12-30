/** nur im Grafikstil Cartoon, kein Pixart-Gegenstück */
const LEVEL_MENU_ASSETS = 'assets/cartoon/imgs/ui/level_menu/';
const CHAPTER_ARTS = ['desert', 'hills', 'moon'];


/**
 * Kapitel mit Überschrift und seinen Level-Buttons.
 * @param {Object} chapter - Eintrag aus CHAPTERS
 * @param {number} chapterIndex - Kapitel ab 0
 * @returns {string} HTML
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
            <h3 class="chapter-title">${t('chapter')} ${chapterIndex + 1}: ${t(chapter.titleKey)}</h3>
            <div class="chapter-levels">${buttons}</div>
        </div>`;
}


/**
 * Karte mit Landschaftsbild, Kapitel-Schild und Name, darunter die Level im 2x2-Raster.
 * @param {Object} chapter - Eintrag aus CHAPTERS
 * @param {number} chapterIndex - Kapitel ab 0
 * @param {string} buttons - HTML der Level-Buttons
 * @returns {string} HTML
 */
function cartoonChapterTemplate(chapter, chapterIndex, buttons) {
  return `
        <div class="chapter">
            <img class="chapter-art" data-cartoon-only src="${LEVEL_MENU_ASSETS}art/${CHAPTER_ARTS[chapterIndex]}.png" alt="">
            <span class="chapter-badge">${t('chapter')} ${chapterIndex + 1}</span>
            <h3 class="chapter-title">${t(chapter.titleKey)}</h3>
            <div class="chapter-levels">${buttons}</div>
        </div>`;
}


/**
 * Button eines Levels. Spielbar sind Level, die in LEVEL_CONFIGS angelegt und freigeschaltet sind, die anderen
 * sind gesperrt.
 * @param {number} chapterNumber - Kapitel ab 1
 * @param {number} level - Level im Kapitel ab 1
 * @returns {string} HTML
 */
function levelButtonTemplate(chapterNumber, level) {
  const levelNumber = getLevelNumber(chapterNumber, level);
  const levelId = getLevelId(chapterNumber, level);
  if (hasLevel(levelNumber) && isLevelUnlocked(levelNumber)) {
    const current = isCurrentLevel(levelNumber, levelId) ? ' current' : '';
    return `
            <button class="level-btn${current}" data-action="startLevel" data-level="${levelNumber}">
                ${level}
                ${levelProgressTemplate(levelId)}
            </button>`;
  }
  return `<button class="level-btn locked">${level}${levelLockTemplate()}</button>`;
}


/**
 * Prüft, ob es das nächste zu spielende Level ist: das höchste freigeschaltete, solange es noch nicht geschafft
 * ist.
 * @param {number} levelNumber - Levelnummer ab 1
 * @param {string} levelId - Schlüssel des Levels, z. B. level1
 * @returns {boolean} true für das nächste Level
 */
function isCurrentLevel(levelNumber, levelId) {
  return levelNumber === getHighestUnlockedLevel() && !isLevelCompleted(levelId);
}


/**
 * Zeigt den Fortschritt auf einem Level-Button: Haken für abgeschlossen, MasterCoin oben rechts, wenn er gesammelt ist.
 * @param {string} levelId - Schlüssel des Levels, z. B. level1
 * @returns {string} HTML
 */
function levelProgressTemplate(levelId) {
  let html = '';
  if (isLevelCompleted(levelId)) {
    html += levelBadgeTemplate('level-check', 'check.png', 'ui/icons/check.png', 'levelCompleted');
  }
  if (hasSavedMasterCoin(levelId)) {
    html += levelBadgeTemplate('level-master-coin', 'star_coin.png', 'coin_complete/spin/coin_1.png', 'masterCoin');
  }
  return html;
}


/**
 * Bild auf einem Level-Button, im Cartoon-Stil mit eigener Grafik.
 * @param {string} className - CSS-Klasse
 * @param {string} cartoonFile - Datei unter level_menu/badges
 * @param {string} file - Datei unter assets/pixart/imgs für alle anderen Stile
 * @param {string} altKey - Übersetzungsschlüssel für den Alternativtext
 * @returns {string} HTML
 */
function levelBadgeTemplate(className, cartoonFile, file, altKey) {
  if (currentTextureStyle === 'cartoon') {
    return `<img class="${className}" data-cartoon-only src="${LEVEL_MENU_ASSETS}badges/${cartoonFile}" alt="${t(altKey)}">`;
  }
  return `<img class="${className}" src="${styledAsset(`assets/pixart/imgs/${file}`)}" alt="${t(altKey)}">`;
}


/**
 * Schloss auf gesperrten Leveln. Gibt es nur im Cartoon-Stil, die anderen zeigen gesperrte Level nur grau.
 * @returns {string} HTML
 */
function levelLockTemplate() {
  if (currentTextureStyle !== 'cartoon') return '';
  return `<img class="level-lock" data-cartoon-only src="${LEVEL_MENU_ASSETS}badges/lock.png" alt="${t('locked')}">`;
}
