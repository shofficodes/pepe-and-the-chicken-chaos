let currentLanguage = loadLanguage() || 'de';
let currentShopTab = 'characters';
let justUnlockedItemId = null;   // nur dieser Gegenstand zeigt kurz "Freigeschaltet"
const UNLOCKED_MESSAGE_DURATION = 3000;

function initMenu() {
    setLanguage(currentLanguage);
    initOptions();
    showMenuScreen('mainMenu');
    document.getElementById('quitBtn').classList.toggle('d-none', !isStartedFromArcade());
    document.querySelector('.imprint-link').href = 'imprint.html' + window.location.search;   // ?from=arcade bleibt erhalten
}

/**
 * Prüft, ob das Spiel aus dem Arcade-Automaten gestartet wurde (URL enthält ?from=arcade).
 * @returns {boolean} true, wenn der Beenden-Button zurück zum Arcade führen kann
 */
function isStartedFromArcade() {
    return new URLSearchParams(window.location.search).get('from') === 'arcade';
}

/**
 * Verlässt das Spiel und kehrt zum Arcade-Automaten zurück (Repo arcade-machine, Spiel liegt in games/).
 */
function quitToArcade() {
    window.location.href = '../../index.html';
}

function showMenuScreen(screenId) {
    document.querySelectorAll('.menu-screen').forEach(screen => screen.classList.add('d-none'));
    document.getElementById(screenId).classList.remove('d-none');
    if (screenId == 'levelMenu') {
        renderLevelMenu();   // neu zeichnen, damit Haken und MasterCoins aktuell sind
    }
    if (screenId == 'shopMenu') {
        renderShop();        // neu zeichnen, damit der Kontostand aktuell ist
    }
}

// Kapitel 1 Level 1 = 1, Kapitel 2 Level 1 = 5 usw.
function getLevelNumber(chapterNumber, level) {
    let levelsBefore = CHAPTERS.slice(0, chapterNumber - 1).reduce((sum, chapter) => sum + chapter.levels, 0);
    return levelsBefore + level;
}

// liefert den Kapitel-Index, wenn levelNumber das letzte Level eines Kapitels ist (Level 4, 8, 12), sonst null
function getCompletedChapterIndex(levelNumber) {
    let lastLevelOfChapter = 0;
    for (let i = 0; i < CHAPTERS.length; i++) {
        lastLevelOfChapter += CHAPTERS[i].levels;
        if (levelNumber == lastLevelOfChapter) return i;
    }
    return null;
}

function getLevelId(chapterNumber, level) {
    return `level${getLevelNumber(chapterNumber, level)}`;
}

// Level 1 ist immer offen, jedes weitere erst, wenn das Level davor abgeschlossen ist (Boss besiegt)
function isLevelUnlocked(levelNumber) {
    return levelNumber == 1 || isLevelCompleted(`level${levelNumber - 1}`);
}

// höchstes freigeschaltetes und angelegtes Level (Start-Button im Hauptmenü)
function getHighestUnlockedLevel() {
    let highest = 1;
    for (let levelNumber = 1; hasLevel(levelNumber); levelNumber++) {
        if (isLevelUnlocked(levelNumber)) highest = levelNumber;
    }
    return highest;
}

// ohne Angabe startet Level 1
function startGame(levelNumber = 1) {
    document.getElementById('menu').classList.add('d-none');
    init(levelNumber);
}

// liefert den Text zum Schlüssel in der aktuellen Sprache
function t(key) {
    return TRANSLATIONS[currentLanguage][key];
}

function setLanguage(language) {
    currentLanguage = language;
    saveLanguage(language);
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach(element => {
        element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll('.flag-btn').forEach(flag => {
        flag.classList.toggle('active', flag.dataset.language == language);
    });
    renderLevelMenu();
    renderShop();
}

function renderLevelMenu() {
    let html = '';
    CHAPTERS.forEach((chapter, i) => html += chapterTemplate(chapter, i));
    document.getElementById('chapterList').innerHTML = html;
}

function showShopTab(tab) {
    currentShopTab = tab;
    renderShop();
}

// Guthaben = alle gesicherten Coins plus Kapitel-Boni minus die Preise aller freigeschalteten Gegenstände
function getCoinBalance() {
    let unlockedItems = loadUnlockedItems();
    let spent = [...SHOP_CHARACTERS, ...SHOP_WEAPONS]
        .filter(item => unlockedItems.includes(item.id))
        .reduce((sum, item) => sum + item.price, 0);
    return getTotalCollectedCoins() + getTotalBonusCoins() - spent;
}

// übersetzbarer Name (nameKey) oder Eigenname (name)
function getItemName(item) {
    return item.nameKey ? t(item.nameKey) : item.name;
}

function isItemOwned(item) {
    return item.owned || loadUnlockedItems().includes(item.id);
}

// genug MasterCoins gesammelt, damit der Gegenstand im Shop kaufbar ist
function isItemAvailable(item) {
    return getMasterCoinCount() >= (item.requiredMasterCoins || 0);
}

function canAfford(item) {
    return getCoinBalance() >= item.price;
}

function getShopItems(type) {
    return type == 'character' ? SHOP_CHARACTERS : SHOP_WEAPONS;
}

function getShopItemType(item) {
    return SHOP_CHARACTERS.includes(item) ? 'character' : 'weapon';
}

// liefert den ausgewählten Gegenstand, fällt auf den Standard zurück, falls nichts (Gültiges) gespeichert ist
function getEquippedItem(type) {
    let items = getShopItems(type);
    let equippedId = loadEquippedItemId(type) || DEFAULT_EQUIPPED_ITEMS[type];
    let item = items.find(shopItem => shopItem.id == equippedId);
    return item && isItemOwned(item) ? item : items.find(shopItem => shopItem.id == DEFAULT_EQUIPPED_ITEMS[type]);
}

function isItemEquipped(item) {
    return getEquippedItem(getShopItemType(item)) == item;
}

function equipItem(itemId) {
    let item = [...SHOP_CHARACTERS, ...SHOP_WEAPONS].find(shopItem => shopItem.id == itemId);
    if (!isItemOwned(item)) return;
    saveEquippedItem(getShopItemType(item), itemId);
    justUnlockedItemId = null;
    renderShop();
}

// schaltet den Gegenstand frei, nach der Meldung "Freigeschaltet" erscheint der Auswählen-Button
function unlockItem(itemId) {
    let item = [...SHOP_CHARACTERS, ...SHOP_WEAPONS].find(shopItem => shopItem.id == itemId);
    if (isItemOwned(item) || !isItemAvailable(item) || !canAfford(item)) return;
    saveUnlockedItem(itemId);
    justUnlockedItemId = itemId;
    renderShop();
    setTimeout(() => {
        if (justUnlockedItemId == itemId) {
            justUnlockedItemId = null;
            renderShop();
        }
    }, UNLOCKED_MESSAGE_DURATION);
}

function renderShopBalance() {
    document.getElementById('shopCoinBalance').textContent = getCoinBalance();
    document.getElementById('shopMasterCoinCount').textContent = getMasterCoinCount();
}

function renderShop() {
    let items = currentShopTab == 'characters' ? SHOP_CHARACTERS : SHOP_WEAPONS;
    let html = '';
    items.forEach(item => html += shopItemTemplate(item));
    renderShopBalance();
    document.getElementById('shopItems').innerHTML = html;
    document.querySelectorAll('.shop-tab').forEach(tabButton => {
        tabButton.classList.toggle('active', tabButton.dataset.tab == currentShopTab);
    });
}

// --- Spielstand zurücksetzen (zwei Schritte: Hinweis, dann endgültige Nachfrage) ---
let resetStep = 1;

// setzt die Schalter im Optionsmenü auf die gespeicherten Einstellungen
function initOptions() {
    let settings = loadSettings();
    document.querySelectorAll('[data-setting]').forEach(input => {
        let value = settings[input.dataset.setting];
        if (input.type == 'checkbox') {
            input.checked = value;
        } else {
            input.value = value;
        }
    });
    CUSTOM_SELECTS.forEach(name => renderCustomSelect(name, settings[name]));
    applySettings(settings);
}

// eigene Dropdowns im Optionsmenü, Name = Einstellung (IDs im HTML: <name>Label, <name>List)
const CUSTOM_SELECTS = ['difficulty', 'textureStyle', 'renderScale'];

/**
 * Zeigt den gewählten Wert im Dropdown an (Text und Markierung in der Liste).
 * Übersetzte Einträge (data-i18n) geben ihren Schlüssel ans Label weiter, damit es beim Sprachwechsel mitwechselt.
 * @param {string} name - Einstellung, z. B. difficulty
 * @param {string|number} value - gespeicherter Wert
 */
function renderCustomSelect(name, value) {
    let label = document.getElementById(`${name}Label`);
    let items = document.querySelectorAll(`#${name}List li`);
    items.forEach(item => {
        let isSelected = item.dataset.value == String(value);
        item.classList.toggle('selected', isSelected);
        if (!isSelected) return;
        label.textContent = item.textContent;
        if (item.dataset.i18n) label.dataset.i18n = item.dataset.i18n;
        else delete label.dataset.i18n;
    });
}

// öffnet bzw. schließt die Liste; der Klick soll nicht gleich das Schließen per Klick daneben auslösen
function toggleCustomSelect(event, name) {
    event.stopPropagation();
    CUSTOM_SELECTS.filter(other => other != name).forEach(closeCustomSelect);
    document.getElementById(`${name}List`).classList.toggle('d-none');
}

function closeCustomSelect(name) {
    document.getElementById(`${name}List`).classList.add('d-none');
}

/**
 * Speichert den gewählten Wert und wendet ihn sofort an.
 * @param {string} name - Einstellung
 * @param {string} value - Wert aus data-value
 */
function selectCustomOption(name, value) {
    let storedValue = name == 'renderScale' ? Number(value) : value;
    saveSetting(name, storedValue);
    renderCustomSelect(name, storedValue);
    closeCustomSelect(name);
    applySettings(loadSettings());
}

// Klick irgendwo anders schließt die Listen
document.addEventListener('click', () => CUSTOM_SELECTS.forEach(closeCustomSelect));

/**
 * Speichert eine geänderte Einstellung und wendet sie sofort an.
 * @param {HTMLInputElement|HTMLSelectElement} input - Schalter mit data-setting="name"
 */
function changeSetting(input) {
    let value = input.type == 'checkbox' ? input.checked : input.value;
    saveSetting(input.dataset.setting, value);
    applySettings(loadSettings());
}

function applySettings(settings) {
    DEBUG_HITBOXES = settings.showHitboxes;
    applyTextureStyle(settings.textureStyle);   // Menübilder sofort, das Spiel ab dem nächsten Levelstart
    setRenderScale(settings.renderScale);       // Canvas-Auflösung sofort, auch im laufenden Spiel
    document.getElementById('fpsCounter').classList.toggle('d-none', !settings.showFps);
}

function openGuideDialog() {
    document.getElementById('guideDialog').classList.remove('d-none');
}

function closeGuideDialog() {
    document.getElementById('guideDialog').classList.add('d-none');
}

// Esc schließt die Anleitung (im Menü gibt es keine Pause, die Esc sonst belegt)
window.addEventListener('keydown', (e) => {
    if (e.key == 'Escape') closeGuideDialog();
});

function openResetDialog() {
    resetStep = 1;
    renderResetDialog();
    document.getElementById('resetDialog').classList.remove('d-none');
}

function closeResetDialog() {
    document.getElementById('resetDialog').classList.add('d-none');
}

function confirmReset() {
    if (resetStep == 1) {
        resetStep = 2;
        renderResetDialog();
        return;
    }
    resetSaveData();
    closeResetDialog();
    renderLevelMenu();
    renderShop();
}

// Texte über data-i18n setzen, damit sie auch beim Sprachwechsel stimmen
function renderResetDialog() {
    let isFinalStep = resetStep == 2;
    setI18nText('resetDialogTitle', isFinalStep ? 'resetFinalTitle' : 'resetTitle');
    setI18nText('resetDialogText', isFinalStep ? 'resetFinalInfo' : 'resetInfo');
    setI18nText('resetConfirmBtn', isFinalStep ? 'deleteForever' : 'continue');
}

function setI18nText(elementId, key) {
    let element = document.getElementById(elementId);
    element.dataset.i18n = key;
    element.textContent = t(key);
}
