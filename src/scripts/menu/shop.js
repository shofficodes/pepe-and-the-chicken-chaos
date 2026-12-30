let currentShopTab = 'characters';

/** Only this item shows the "Unlocked" message for a moment. */
let justUnlockedItemId = null;

const UNLOCKED_MESSAGE_DURATION = 3000;


/**
 * Changes the tab of the shop.
 * @param {string} tab - Either characters or weapons.
 */
function showShopTab(tab) {
  currentShopTab = tab;
  renderShop();
}


/**
 * Calculates the balance: all saved coins plus chapter bonuses minus the prices of all unlocked items.
 * @returns {number} The available coins.
 */
function getCoinBalance() {
  const unlockedItems = loadUnlockedItems();
  const spent = [...SHOP_CHARACTERS, ...SHOP_WEAPONS]
    .filter(item => unlockedItems.includes(item.id))
    .reduce((sum, item) => sum + item.price, 0);
  return getTotalCollectedCoins() + getTotalBonusCoins() - spent;
}


/**
 * Returns the translated name (nameKey), the name of the texture style (id) or the proper name (name) of an item.
 * @param {Object} item - The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 * @returns {string} The displayed name.
 */
function getItemName(item) {
  return t(item.nameKey || item.id) || item.name;
}


/**
 * Checks whether an item is available from the start or already purchased.
 * @param {Object} item - The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 * @returns {boolean} True if it can be selected.
 */
function isItemOwned(item) {
  return item.owned || loadUnlockedItems().includes(item.id);
}


/**
 * Checks whether enough MasterCoins are collected to buy the item.
 * @param {Object} item - The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 * @returns {boolean} True if it can be purchased.
 */
function isItemAvailable(item) {
  return getMasterCoinCount() >= (item.requiredMasterCoins || 0);
}


/**
 * Checks whether the balance is high enough for an item.
 * @param {Object} item - The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 * @returns {boolean} True if there are enough coins.
 */
function canAfford(item) {
  return getCoinBalance() >= item.price;
}


/**
 * Returns the items of a type. Skins without images in the selected texture style are left out (El Luchador only
 * exists in Pixart).
 * @param {string} type - Either character or weapon.
 * @returns {Object[]} The entries from SHOP_CHARACTERS or SHOP_WEAPONS.
 */
function getShopItems(type) {
  if (type === 'weapon') return SHOP_WEAPONS;
  return SHOP_CHARACTERS.filter(item => !item.skins || item.skins[currentTextureStyle]);
}


/**
 * Determines whether an item is a character or a weapon.
 * @param {Object} item - The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 * @returns {string} Either character or weapon.
 */
function getShopItemType(item) {
  return SHOP_CHARACTERS.includes(item) ? 'character' : 'weapon';
}


/**
 * Returns the selected item or the default item if nothing valid is saved.
 * @param {string} type - Either character or weapon.
 * @returns {Object} The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 */
function getEquippedItem(type) {
  const items = getShopItems(type);
  const equippedId = loadEquippedItemId(type) || DEFAULT_EQUIPPED_ITEMS[type];
  const item = items.find(shopItem => shopItem.id === equippedId);
  return item && isItemOwned(item) ? item : items.find(shopItem => shopItem.id === DEFAULT_EQUIPPED_ITEMS[type]);
}


/**
 * Checks whether an item is currently selected.
 * @param {Object} item - The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 * @returns {boolean} True if it is selected.
 */
function isItemEquipped(item) {
  return getEquippedItem(getShopItemType(item)) === item;
}


/**
 * Finds a shop item.
 * @param {string} itemId - The id of the item.
 * @returns {Object} The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 */
function findShopItem(itemId) {
  return [...SHOP_CHARACTERS, ...SHOP_WEAPONS].find(item => item.id === itemId);
}


/**
 * Equips an unlocked item.
 * @param {string} itemId - The id of the item.
 */
function equipItem(itemId) {
  const item = findShopItem(itemId);
  if (!isItemOwned(item)) return;
  saveEquippedItem(getShopItemType(item), itemId);
  justUnlockedItemId = null;
  renderShop();
}


/**
 * Unlocks an item. The select button appears after the "Unlocked" message.
 * @param {string} itemId - The id of the item.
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
 * Hides the "Unlocked" message if it still belongs to this item.
 * @param {string} itemId - The id of the item.
 */
function hideUnlockedMessage(itemId) {
  if (justUnlockedItemId !== itemId) return;
  justUnlockedItemId = null;
  renderShop();
}


/** Shows the coins and MasterCoins in the shop. */
function renderShopBalance() {
  document.getElementById('shopCoinBalance').textContent = getCoinBalance();
  document.getElementById('shopMasterCoinCount').textContent = getMasterCoinCount();
}


/** Renders the selected tab of the shop. */
function renderShop() {
  const items = getShopItems(currentShopTab === 'characters' ? 'character' : 'weapon');
  let html = '';
  for (const item of items) {
    html += shopItemTemplate(item);
  }
  renderShopBalance();
  document.getElementById('shopItems').innerHTML = html;
  for (const tabButton of document.querySelectorAll('.shopTab')) {
    tabButton.classList.toggle('active', tabButton.dataset.tab === currentShopTab);
  }
}
