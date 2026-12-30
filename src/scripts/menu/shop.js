let currentShopTab = 'characters';

/** nur dieser Gegenstand zeigt kurz "Freigeschaltet" */
let justUnlockedItemId = null;

const UNLOCKED_MESSAGE_DURATION = 3000;


/**
 * Wechselt den Reiter im Shop.
 * @param {string} tab - characters oder weapons
 */
function showShopTab(tab) {
  currentShopTab = tab;
  renderShop();
}


/**
 * Guthaben = alle gesicherten Coins plus Kapitel-Boni minus die Preise aller freigeschalteten Gegenstände.
 * @returns {number} verfügbare Coins
 */
function getCoinBalance() {
  const unlockedItems = loadUnlockedItems();
  const spent = [...SHOP_CHARACTERS, ...SHOP_WEAPONS]
    .filter(item => unlockedItems.includes(item.id))
    .reduce((sum, item) => sum + item.price, 0);
  return getTotalCollectedCoins() + getTotalBonusCoins() - spent;
}


/**
 * Übersetzbarer Name (nameKey), eigener Name des Grafikstils (id) oder Eigenname (name)
 * @param {Object} item - Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 * @returns {string} angezeigter Name
 */
function getItemName(item) {
  return t(item.nameKey || item.id) || item.name;
}


/**
 * Prüft, ob ein Gegenstand von Anfang an dabei oder schon gekauft ist.
 * @param {Object} item - Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 * @returns {boolean} true, wenn er ausgewählt werden kann
 */
function isItemOwned(item) {
  return item.owned || loadUnlockedItems().includes(item.id);
}


/**
 * Prüft, ob genug MasterCoins gesammelt sind, damit der Gegenstand im Shop kaufbar ist.
 * @param {Object} item - Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 * @returns {boolean} true, wenn er kaufbar ist
 */
function isItemAvailable(item) {
  return getMasterCoinCount() >= (item.requiredMasterCoins || 0);
}


/**
 * Prüft, ob das Guthaben für einen Gegenstand reicht.
 * @param {Object} item - Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 * @returns {boolean} true, wenn genug Coins da sind
 */
function canAfford(item) {
  return getCoinBalance() >= item.price;
}


/**
 * Liefert die Gegenstände eines Typs. Skins ohne Bilder im gewählten Grafikstil fehlen (El Luchador gibt es nur in
 * Pixart).
 * @param {string} type - character oder weapon
 * @returns {Object[]} Einträge aus SHOP_CHARACTERS oder SHOP_WEAPONS
 */
function getShopItems(type) {
  if (type === 'weapon') return SHOP_WEAPONS;
  return SHOP_CHARACTERS.filter(item => !item.skins || item.skins[currentTextureStyle]);
}


/**
 * Bestimmt, ob ein Gegenstand ein Charakter oder eine Waffe ist.
 * @param {Object} item - Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 * @returns {string} character oder weapon
 */
function getShopItemType(item) {
  return SHOP_CHARACTERS.includes(item) ? 'character' : 'weapon';
}


/**
 * Liefert den ausgewählten Gegenstand, fällt auf den Standard zurück, falls nichts (Gültiges) gespeichert ist.
 * @param {string} type - character oder weapon
 * @returns {Object} Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 */
function getEquippedItem(type) {
  const items = getShopItems(type);
  const equippedId = loadEquippedItemId(type) || DEFAULT_EQUIPPED_ITEMS[type];
  const item = items.find(shopItem => shopItem.id === equippedId);
  return item && isItemOwned(item) ? item : items.find(shopItem => shopItem.id === DEFAULT_EQUIPPED_ITEMS[type]);
}


/**
 * Prüft, ob ein Gegenstand gerade ausgewählt ist.
 * @param {Object} item - Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 * @returns {boolean} true, wenn er ausgewählt ist
 */
function isItemEquipped(item) {
  return getEquippedItem(getShopItemType(item)) === item;
}


/**
 * Sucht einen Shop-Gegenstand.
 * @param {string} itemId - id des Gegenstands
 * @returns {Object} Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 */
function findShopItem(itemId) {
  return [...SHOP_CHARACTERS, ...SHOP_WEAPONS].find(item => item.id === itemId);
}


/**
 * Rüstet einen freigeschalteten Gegenstand aus.
 * @param {string} itemId - id des Gegenstands
 */
function equipItem(itemId) {
  const item = findShopItem(itemId);
  if (!isItemOwned(item)) return;
  saveEquippedItem(getShopItemType(item), itemId);
  justUnlockedItemId = null;
  renderShop();
}


/**
 * Schaltet einen Gegenstand frei. Nach der Meldung "Freigeschaltet" erscheint der Auswählen-Button.
 * @param {string} itemId - id des Gegenstands
 */
function unlockItem(itemId) {
  const item = findShopItem(itemId);
  if (isItemOwned(item) || !isItemAvailable(item) || !canAfford(item)) return;
  saveUnlockedItem(itemId);
  justUnlockedItemId = itemId;
  renderShop();
  setTimeout(() => hideUnlockedMessage(itemId), UNLOCKED_MESSAGE_DURATION);
}


/**
 * Beendet die Meldung "Freigeschaltet", falls sie noch zu diesem Gegenstand gehört.
 * @param {string} itemId - id des Gegenstands
 */
function hideUnlockedMessage(itemId) {
  if (justUnlockedItemId !== itemId) return;
  justUnlockedItemId = null;
  renderShop();
}


/** Zeigt Coins und MasterCoins im Shop an. */
function renderShopBalance() {
  document.getElementById('shopCoinBalance').textContent = getCoinBalance();
  document.getElementById('shopMasterCoinCount').textContent = getMasterCoinCount();
}


/** Zeichnet den gewählten Reiter des Shops neu. */
function renderShop() {
  const items = getShopItems(currentShopTab === 'characters' ? 'character' : 'weapon');
  let html = '';
  for (const item of items) {
    html += shopItemTemplate(item);
  }
  renderShopBalance();
  document.getElementById('shopItems').innerHTML = html;
  for (const tabButton of document.querySelectorAll('.shop-tab')) {
    tabButton.classList.toggle('active', tabButton.dataset.tab === currentShopTab);
  }
}
