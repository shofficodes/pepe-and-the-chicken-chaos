/** Only in the cartoon style. */
const SHOP_MENU_ASSETS = 'assets/cartoon/imgs/ui/shop_menu/';


/**
 * Creates the card of a shop item with image, name and button.
 * @param {Object} item - The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 * @returns {string} The HTML.
 */
function shopItemTemplate(item) {
  const name = getItemName(item);
  return `
        <div class="shopItem">
            ${shopItemImageTemplate(item, name)}
            <span class="shopItemName">${name}</span>
            ${shopActionTemplate(item)}
        </div>`;
}


/**
 * Creates the image of a shop item. Cartoon: own image (cartoonArt) or skin in front of the desert scene, otherwise
 * the game graphic (skin or weapon with a color filter).
 * @param {Object} item - The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 * @param {string} name - The displayed name.
 * @returns {string} The HTML.
 */
function shopItemImageTemplate(item, name) {
  const skinImg = styledAsset(skinAsset(item.img, item));
  if (currentTextureStyle === 'cartoon') {
    const src = item.cartoonArt ? `${SHOP_MENU_ASSETS}art/${item.cartoonArt}.png` : skinImg;
    return `
            <div class="shopItemScene">
                <img class="shopItemImage" data-cartoon-only src="${src}" alt="${name}">
            </div>`;
  }
  return `<img class="shopItemImage" src="${skinImg}" style="filter: ${item.filter || 'none'}" alt="${name}">`;
}


/**
 * Creates the lower part of a shop card: state of owned items, progress if MasterCoins are missing, otherwise the buy
 * button.
 * @param {Object} item - The entry from SHOP_CHARACTERS or SHOP_WEAPONS.
 * @returns {string} The HTML.
 */
function shopActionTemplate(item) {
  if (isItemOwned(item)) return shopOwnedTemplate(item);
  if (!isItemAvailable(item)) return shopLockedTemplate(item);
  return shopBuyTemplate(item);
}


/**
 * Creates the state of an owned item: equipped, just purchased ("Unlocked" for a moment) or the select button.
 * @param {Object} item - The unlocked item.
 * @returns {string} The HTML.
 */
function shopOwnedTemplate(item) {
  const checkIcon = shopIconTemplate('level_menu/badges/check.png');
  if (isItemEquipped(item)) {
    return `<span class="shopOwned">${checkIcon}${t('equipped')}</span>`;
  }
  if (item.id === justUnlockedItemId) {
    return `<span class="shopOwned shopUnlocked">${checkIcon}${t('unlocked')}</span>`;
  }
  return `<button class="shopBuyButton shopSelectButton" data-action="equipItem" data-item-id="${item.id}">${t('select')}</button>`;
}


/**
 * Creates the buy button with the price, grey if the balance is too low.
 * @param {Object} item - The purchasable item.
 * @returns {string} The HTML.
 */
function shopBuyTemplate(item) {
  const disabledClass = canAfford(item) ? '' : 'disabled';
  return `
        <button class="shopBuyButton ${disabledClass}" data-action="unlockItem" data-item-id="${item.id}">
            <img ${shopCoinImageAttributes()} alt="${t('buy')}: ">${item.price}
        </button>`;
}


/**
 * Creates the state of a locked item: collected and required MasterCoins instead of the price.
 * @param {Object} item - The locked item.
 * @returns {string} The HTML.
 */
function shopLockedTemplate(item) {
  const collected = Math.min(getMasterCoinCount(), item.requiredMasterCoins);
  if (currentTextureStyle === 'cartoon') return cartoonShopLockedTemplate(item, collected);
  return `
        <span class="shopLocked">
            ${collected}/${item.requiredMasterCoins}
            <img src="${styledAsset('assets/pixart/imgs/coin_complete/spin/coin_1.png')}" alt="MasterCoins">
        </span>`;
}


/**
 * Creates the same as shopLockedTemplate for the cartoon style, with a lock in front.
 * @param {Object} item - The locked item.
 * @param {number} collected - The collected MasterCoins.
 * @returns {string} The HTML.
 */
function cartoonShopLockedTemplate(item, collected) {
  return `
            <span class="shopLocked">
                ${shopIconTemplate('level_menu/badges/lock.png')}
                ${collected} / ${item.requiredMasterCoins}
                ${shopIconTemplate('level_menu/badges/star_coin.png', 'MasterCoins')}
            </span>`;
}


/**
 * Creates a small icon for the shop buttons, only in the cartoon style (the others only show text).
 * @param {string} path - The file in assets/cartoon/imgs/ui.
 * @param {string} [alt] - The alternative text, empty for pure decoration.
 * @returns {string} The HTML.
 */
function shopIconTemplate(path, alt = '') {
  if (currentTextureStyle !== 'cartoon') return '';
  return `<img class="shopIcon" data-cartoon-only src="assets/cartoon/imgs/ui/${path}" alt="${alt}">`;
}


/**
 * Returns the attributes for the coin image on the buy button.
 * @returns {string} The class, data and src attributes.
 */
function shopCoinImageAttributes() {
  if (currentTextureStyle === 'cartoon') {
    return `class="shopIcon" data-cartoon-only src="${SHOP_MENU_ASSETS}art/coin.png"`;
  }
  return `src="${styledAsset('assets/pixart/imgs/coin/spin/coin_1.png')}"`;
}
