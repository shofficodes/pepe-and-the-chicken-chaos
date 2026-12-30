/**
 * Stores the whole save state in a single localStorage entry.
 * Format:
 * {
 *   savedCoins:      { "level1": 6, "level2": 3, ... },
 *   masterCoins:     { "level1": true },
 *   completedLevels: { "level1": true },
 *   unlockedItems:   ["rosa", "jalapeno"],
 *   equippedItems:   { character: "rosa", weapon: "chili" },
 *   chapterBonuses:  { "chapter1": 50 },
 *   language:        "en",
 *   settings:        { difficulty: "normal", textureStyle: "cartoon", renderScale: 3, showFps: false,
 *                      showHitboxes: false, musicVolume: 70, soundVolume: 80, isMuted: false }
 * }
 */
const STORAGE_KEY = 'pepe-and-the-chicken-chaos';


/**
 * Creates an empty save state.
 * @returns {Object} Empty values for all sections.
 */
function createEmptySaveData() {
  return {
    savedCoins: {},
    masterCoins: {},
    completedLevels: {},
    unlockedItems: [],
    equippedItems: {},
    chapterBonuses: {}
  };
}


/**
 * Loads the save state and fills missing sections with empty values.
 * @returns {Object} The whole save state.
 */
function loadSaveData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return Object.assign(createEmptySaveData(), saved ? JSON.parse(saved) : {});
}


/**
 * Writes the whole save state to the localStorage.
 * @param {Object} saveData - The whole save state.
 */
function writeSaveData(saveData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
}


/**
 * Loads the saved coins of all levels.
 * @returns {Object<string, number>} The coins per level.
 */
function loadAllSavedCoins() {
  return loadSaveData().savedCoins;
}


/**
 * Loads the saved coins of a level.
 * @param {string} levelId - The key of the level, e.g. level1.
 * @returns {number} The number of coins, 0 without an entry.
 */
function loadSavedCoins(levelId) {
  return loadAllSavedCoins()[levelId] || 0;
}


/**
 * Saves the coins of a level. A higher value is never overwritten by a lower one.
 * @param {string} levelId - The key of the level, e.g. level1.
 * @param {number} coins - The number of coins.
 */
function saveCoins(levelId, coins) {
  const saveData = loadSaveData();
  saveData.savedCoins[levelId] = Math.max(saveData.savedCoins[levelId] || 0, coins);
  writeSaveData(saveData);
}


/**
 * Checks whether the MasterCoin of a level is already collected.
 * @param {string} levelId - The key of the level, e.g. level1.
 * @returns {boolean} True if it is saved.
 */
function hasSavedMasterCoin(levelId) {
  return loadSaveData().masterCoins[levelId] === true;
}


/**
 * Saves that the MasterCoin of a level is collected.
 * @param {string} levelId - The key of the level, e.g. level1.
 */
function saveMasterCoin(levelId) {
  const saveData = loadSaveData();
  saveData.masterCoins[levelId] = true;
  writeSaveData(saveData);
}


/**
 * Checks whether a level is completed.
 * @param {string} levelId - The key of the level, e.g. level1.
 * @returns {boolean} True if the endboss of the level is already defeated.
 */
function isLevelCompleted(levelId) {
  return loadSaveData().completedLevels[levelId] === true;
}


/**
 * Saves that a level is completed.
 * @param {string} levelId - The key of the level, e.g. level1.
 */
function saveLevelCompleted(levelId) {
  const saveData = loadSaveData();
  saveData.completedLevels[levelId] = true;
  writeSaveData(saveData);
}


/**
 * Adds up the saved coins of all levels.
 * @returns {number} All saved coins.
 */
function getTotalCollectedCoins() {
  return Object.values(loadAllSavedCoins()).reduce((sum, coins) => sum + coins, 0);
}


/**
 * Counts the collected MasterCoins.
 * @returns {number} The number across all levels.
 */
function getMasterCoinCount() {
  return Object.values(loadSaveData().masterCoins).filter(Boolean).length;
}


/**
 * Loads the unlocked shop items.
 * @returns {string[]} The ids of the items.
 */
function loadUnlockedItems() {
  return loadSaveData().unlockedItems;
}


/**
 * Saves a purchased shop item.
 * @param {string} itemId - The id of the item.
 */
function saveUnlockedItem(itemId) {
  const saveData = loadSaveData();
  if (!saveData.unlockedItems.includes(itemId)) {
    saveData.unlockedItems.push(itemId);
  }
  writeSaveData(saveData);
}


/**
 * Loads the selected character or weapon.
 * @param {string} type - Either character or weapon.
 * @returns {string|undefined} The id of the item.
 */
function loadEquippedItemId(type) {
  return loadSaveData().equippedItems[type];
}


/**
 * Saves the selected character or weapon.
 * @param {string} type - Either character or weapon.
 * @param {string} itemId - The id of the item.
 */
function saveEquippedItem(type, itemId) {
  const saveData = loadSaveData();
  saveData.equippedItems[type] = itemId;
  writeSaveData(saveData);
}


/**
 * Checks whether the chapter bonus is already credited. It is only given once per chapter.
 * @param {string} chapterId - The key of the chapter, e.g. chapter1.
 * @returns {boolean} True if it is already credited.
 */
function hasChapterBonus(chapterId) {
  return loadSaveData().chapterBonuses[chapterId] !== undefined;
}


/**
 * Credits the bonus of a chapter.
 * @param {string} chapterId - The key of the chapter, e.g. chapter1.
 * @param {number} coins - The number of coins.
 */
function saveChapterBonus(chapterId, coins) {
  const saveData = loadSaveData();
  saveData.chapterBonuses[chapterId] = coins;
  writeSaveData(saveData);
}


/**
 * Adds up all chapter bonuses.
 * @returns {number} The bonus coins of all chapters.
 */
function getTotalBonusCoins() {
  return Object.values(loadSaveData().chapterBonuses).reduce((sum, coins) => sum + coins, 0);
}


/**
 * Loads the selected language ('de' or 'en'). It is undefined until a language is chosen.
 * @returns {string|undefined} The language code.
 */
function loadLanguage() {
  return loadSaveData().language;
}


/**
 * Saves the selected language.
 * @param {string} language - The language code, de or en.
 */
function saveLanguage(language) {
  const saveData = loadSaveData();
  saveData.language = language;
  writeSaveData(saveData);
}


/** Settings of the options menu. */
const DEFAULT_SETTINGS = {
  difficulty: 'normal',
  textureStyle: 'cartoon',
  renderScale: 3,
  showFps: false,
  showHitboxes: false,
  musicVolume: 70,
  soundVolume: 80,
  isMuted: false
};


/**
 * Loads the settings. Missing settings, e.g. after an update, get their default value.
 * @returns {Object} The settings as in DEFAULT_SETTINGS.
 */
function loadSettings() {
  return Object.assign({}, DEFAULT_SETTINGS, loadSaveData().settings);
}


/**
 * Saves a single setting.
 * @param {string} name - The name of the setting.
 * @param {string|number|boolean} value - The new value.
 */
function saveSetting(name, value) {
  const saveData = loadSaveData();
  saveData.settings = Object.assign({}, saveData.settings, { [name]: value });
  writeSaveData(saveData);
}


/** Deletes the whole save state, but keeps the language and the settings. */
function resetSaveData() {
  const saveData = loadSaveData();
  localStorage.removeItem(STORAGE_KEY);
  if (saveData.language) saveLanguage(saveData.language);
  if (saveData.settings) writeSaveData(Object.assign(loadSaveData(), { settings: saveData.settings }));
}
