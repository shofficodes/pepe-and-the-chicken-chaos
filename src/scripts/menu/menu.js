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
    document.getElementById('menu').dataset.screen = screenId;   // CSS: Cartoon-Hauptmenü nur auf dem Hauptbildschirm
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

// liefert den Text zum Schlüssel in der aktuellen Sprache, eigene Texte des Grafikstils gehen vor
function t(key) {
    return STYLE_TRANSLATIONS[currentTextureStyle]?.[currentLanguage][key] ?? TRANSLATIONS[currentLanguage][key];
}

function setLanguage(language) {
    currentLanguage = language;
    saveLanguage(language);
    document.documentElement.lang = language;
    document.querySelectorAll('.flag-btn').forEach(flag => {
        flag.classList.toggle('active', flag.dataset.language == language);
    });
    renderTexts();
}

// schreibt alle Texte neu, nötig nach einem Wechsel von Sprache oder Grafikstil
function renderTexts() {
    document.querySelectorAll('[data-i18n]').forEach(element => {
        element.textContent = t(element.dataset.i18n);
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

// übersetzbarer Name (nameKey), eigener Name des Grafikstils (id) oder Eigenname (name)
function getItemName(item) {
    return t(item.nameKey || item.id) || item.name;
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

// Skins ohne Bilder im gewählten Grafikstil fehlen (El Luchador gibt es nur in Pixart)
function getShopItems(type) {
    if (type == 'weapon') return SHOP_WEAPONS;
    return SHOP_CHARACTERS.filter(item => !item.skins || item.skins[currentTextureStyle]);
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
    let items = getShopItems(currentShopTab == 'characters' ? 'character' : 'weapon');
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
    Object.keys(OPTION_STEPS).forEach(name => renderOptionStep(name, settings[name]));
    document.querySelectorAll('.option-control input[type="range"]').forEach(updateRangeValue);
    applySettings(settings);
}

/**
 * Zeigt den Wert eines Lautstärke-Reglers in Prozent an und füllt den Balken bis zum Regler (CSS --value).
 * @param {HTMLInputElement} input - Regler im Optionsmenü
 */
function updateRangeValue(input) {
    input.style.setProperty('--value', `${input.value}%`);
    input.nextElementSibling.textContent = `${input.value}%`;
}

// Stummschalten sperrt die Lautstärke-Regler (Sounds kommen später)
function updateVolumeSliders() {
    let muted = document.getElementById('muteToggle').checked;
    document.querySelectorAll('.option-control input[type="range"]').forEach(input => input.disabled = muted);
}

// Auswahl mit Pfeilen im Optionsmenü, Name = Einstellung (IDs im HTML: <name>Label, <name>Prev, <name>Next)
// i18n: Übersetzungsschlüssel, label: fester Text (Zahlen)
const OPTION_STEPS = {
    difficulty: [{ value: 'easy', i18n: 'easy' }, { value: 'normal', i18n: 'normal' }, { value: 'hard', i18n: 'hard' }],
    textureStyle: [{ value: 'pixart', i18n: 'pixart' }, { value: 'cartoon', i18n: 'cartoon' }, { value: 'el_pollo_loco', i18n: 'elPolloLoco' }, { value: 'sharkie', i18n: 'sharkie' }],
    renderScale: [
        { value: 1, label: '720 x 480' },
        { value: 2, label: '1440 x 960' },
        { value: 3, label: '2160 x 1440' },
        { value: 4, label: '2880 x 1920' }
    ]
};

/**
 * Zeigt den gewählten Wert an und sperrt den Pfeil am Anfang bzw. Ende der Liste.
 * Übersetzte Werte bekommen data-i18n, damit sie beim Sprachwechsel mitwechseln.
 * @param {string} name - Einstellung, z. B. difficulty
 * @param {string|number} value - gespeicherter Wert
 */
function renderOptionStep(name, value) {
    let steps = OPTION_STEPS[name];
    let index = Math.max(steps.findIndex(step => step.value == value), 0);
    let step = steps[index];
    let label = document.getElementById(`${name}Label`);
    if (step.i18n) {
        label.dataset.i18n = step.i18n;
        label.textContent = t(step.i18n);
    } else {
        delete label.dataset.i18n;
        label.textContent = step.label;
    }
    document.getElementById(`${name}Prev`).disabled = index == 0;
    document.getElementById(`${name}Next`).disabled = index == steps.length - 1;
}

/**
 * Geht in der Liste einen Wert weiter oder zurück, speichert ihn und wendet ihn sofort an.
 * @param {string} name - Einstellung
 * @param {number} direction - -1 zurück, 1 weiter
 */
function stepOption(name, direction) {
    let steps = OPTION_STEPS[name];
    let index = steps.findIndex(step => step.value == loadSettings()[name]);
    let next = steps[Math.min(Math.max(index + direction, 0), steps.length - 1)];
    saveSetting(name, next.value);
    renderOptionStep(name, next.value);
    applySettings(loadSettings());
}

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
    renderTexts();                              // manche Texte hängen vom Grafikstil ab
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
    document.getElementById('resetDialog').classList.toggle('final-step', isFinalStep);
    setI18nText('resetDialogTitle', isFinalStep ? 'resetFinalTitle' : 'resetTitle');
    setI18nText('resetDialogText', isFinalStep ? 'resetFinalInfo' : 'resetInfo');
    setI18nText('resetConfirmBtn', isFinalStep ? 'deleteForever' : 'continue');
}

function setI18nText(elementId, key) {
    let element = document.getElementById(elementId);
    element.dataset.i18n = key;
    element.textContent = t(key);
}
