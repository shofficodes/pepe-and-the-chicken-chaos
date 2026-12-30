/**
 * speichert den gesamten Spielstand in einem einzigen localStorage-Eintrag
 * Format: {
 * savedCoins:      { "level1": 6, "level2": 3, ... },
 * masterCoins:     { "level1": true },
 * completedLevels: { "level1": true },
 * unlockedItems:   ["rosa", "jalapeno"],
 * equippedItems:   { character: "rosa", weapon: "chili" },
 * chapterBonuses:  { "chapter1": 50 },
 * language:        "en",
 * settings:        { difficulty: "normal", textureStyle: "cartoon", renderScale: 3, showFps: false, showHitboxes: false,
 *                    musicVolume: 70, soundVolume: 80, isMuted: false }
 * }
 */
const STORAGE_KEY = 'pepe-and-the-chicken-chaos';


/**
 * Erstellt einen leeren Spielstand.
 * @returns {Object} leere Werte für alle Bereiche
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
 * Fehlende Bereiche werden mit leeren Werten ergänzt.
 * @returns {Object} der gesamte Spielstand
 */
function loadSaveData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return Object.assign(createEmptySaveData(), saved ? JSON.parse(saved) : {});
}


/**
 * Schreibt den gesamten Spielstand in den localStorage.
 * @param {Object} saveData - der gesamte Spielstand
 */
function writeSaveData(saveData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
}


/**
 * Lädt die gesicherten Coins aller Level.
 * @returns {Object<string, number>} Coins pro Level
 */
function loadAllSavedCoins() {
  return loadSaveData().savedCoins;
}


/**
 * Lädt die gesicherten Coins eines Levels.
 * @param {string} levelId - Schlüssel des Levels, z. B. level1
 * @returns {number} Anzahl, 0 ohne Eintrag
 */
function loadSavedCoins(levelId) {
  return loadAllSavedCoins()[levelId] || 0;
}


/**
 * Speichert die Coins eines Levels. Ein höherer Stand wird nie mit einem niedrigeren überschrieben.
 * @param {string} levelId - Schlüssel des Levels, z. B. level1
 * @param {number} coins - Anzahl der Coins
 */
function saveCoins(levelId, coins) {
  const saveData = loadSaveData();
  saveData.savedCoins[levelId] = Math.max(saveData.savedCoins[levelId] || 0, coins);
  writeSaveData(saveData);
}


/**
 * Prüft, ob der MasterCoin eines Levels schon gesammelt wurde.
 * @param {string} levelId - Schlüssel des Levels, z. B. level1
 * @returns {boolean} true, wenn er gespeichert ist
 */
function hasSavedMasterCoin(levelId) {
  return loadSaveData().masterCoins[levelId] === true;
}


/**
 * Speichert, dass der MasterCoin eines Levels gesammelt wurde.
 * @param {string} levelId - Schlüssel des Levels, z. B. level1
 */
function saveMasterCoin(levelId) {
  const saveData = loadSaveData();
  saveData.masterCoins[levelId] = true;
  writeSaveData(saveData);
}


/**
 * Prüft, ob ein Level abgeschlossen ist.
 * @param {string} levelId - Schlüssel des Levels, z. B. level1
 * @returns {boolean} true, wenn der Endboss dort schon besiegt wurde
 */
function isLevelCompleted(levelId) {
  return loadSaveData().completedLevels[levelId] === true;
}


/**
 * Speichert, dass ein Level abgeschlossen ist.
 * @param {string} levelId - Schlüssel des Levels, z. B. level1
 */
function saveLevelCompleted(levelId) {
  const saveData = loadSaveData();
  saveData.completedLevels[levelId] = true;
  writeSaveData(saveData);
}


/**
 * Summe aller gesicherten Coins über alle Level.
 * @returns {number} alle gesicherten Coins
 */
function getTotalCollectedCoins() {
  return Object.values(loadAllSavedCoins()).reduce((sum, coins) => sum + coins, 0);
}


/**
 * Zählt die gesammelten MasterCoins.
 * @returns {number} Anzahl über alle Level
 */
function getMasterCoinCount() {
  return Object.values(loadSaveData().masterCoins).filter(Boolean).length;
}


/**
 * Lädt die freigeschalteten Shop-Gegenstände.
 * @returns {string[]} ids der Gegenstände
 */
function loadUnlockedItems() {
  return loadSaveData().unlockedItems;
}


/**
 * Speichert einen gekauften Shop-Gegenstand.
 * @param {string} itemId - id des Gegenstands
 */
function saveUnlockedItem(itemId) {
  const saveData = loadSaveData();
  if (!saveData.unlockedItems.includes(itemId)) {
    saveData.unlockedItems.push(itemId);
  }
  writeSaveData(saveData);
}


/**
 * Lädt den ausgewählten Charakter oder die ausgewählte Waffe.
 * @param {string} type - character oder weapon
 * @returns {string|undefined} id des Gegenstands
 */
function loadEquippedItemId(type) {
  return loadSaveData().equippedItems[type];
}


/**
 * Speichert den ausgewählten Charakter oder die ausgewählte Waffe.
 * @param {string} type - character oder weapon
 * @param {string} itemId - id des Gegenstands
 */
function saveEquippedItem(type, itemId) {
  const saveData = loadSaveData();
  saveData.equippedItems[type] = itemId;
  writeSaveData(saveData);
}


/**
 * Prüft, ob der Kapitel-Bonus schon gutgeschrieben wurde (es gibt ihn pro Kapitel nur einmal).
 * @param {string} chapterId - Schlüssel des Kapitels, z. B. chapter1
 * @returns {boolean} true, wenn er schon gutgeschrieben ist
 */
function hasChapterBonus(chapterId) {
  return loadSaveData().chapterBonuses[chapterId] !== undefined;
}


/**
 * Schreibt den Bonus eines Kapitels gut.
 * @param {string} chapterId - Schlüssel des Kapitels, z. B. chapter1
 * @param {number} coins - Anzahl der Coins
 */
function saveChapterBonus(chapterId, coins) {
  const saveData = loadSaveData();
  saveData.chapterBonuses[chapterId] = coins;
  writeSaveData(saveData);
}


/**
 * Summiert alle Kapitel-Boni.
 * @returns {number} Bonus-Coins über alle Kapitel
 */
function getTotalBonusCoins() {
  return Object.values(loadSaveData().chapterBonuses).reduce((sum, coins) => sum + coins, 0);
}


/**
 * Gewählte Sprache ('de' oder 'en'), undefined, solange noch keine gewählt wurde.
 * @returns {string|undefined} Sprachkürzel
 */
function loadLanguage() {
  return loadSaveData().language;
}


/**
 * Speichert die gewählte Sprache.
 * @param {string} language - Sprachkürzel, de oder en
 */
function saveLanguage(language) {
  const saveData = loadSaveData();
  saveData.language = language;
  writeSaveData(saveData);
}


/** Einstellungen aus dem Optionsmenü */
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
 * Fehlende Einstellungen (z. B. nach einem Update) bekommen ihren Standardwert.
 * @returns {Object} Einstellungen wie in DEFAULT_SETTINGS
 */
function loadSettings() {
  return Object.assign({}, DEFAULT_SETTINGS, loadSaveData().settings);
}


/**
 * Speichert eine einzelne Einstellung.
 * @param {string} name - Name der Einstellung
 * @param {string|number|boolean} value - neuer Wert
 */
function saveSetting(name, value) {
  const saveData = loadSaveData();
  saveData.settings = Object.assign({}, saveData.settings, { [name]: value });
  writeSaveData(saveData);
}


/** Löscht den gesamten Spielstand, Sprache und Einstellungen bleiben erhalten. */
function resetSaveData() {
  const saveData = loadSaveData();
  localStorage.removeItem(STORAGE_KEY);
  if (saveData.language) saveLanguage(saveData.language);
  if (saveData.settings) writeSaveData(Object.assign(loadSaveData(), { settings: saveData.settings }));
}
