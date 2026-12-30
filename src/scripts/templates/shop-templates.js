/** nur im Grafikstil Cartoon */
const SHOP_MENU_ASSETS = 'assets/cartoon/imgs/ui/shop_menu/';


/**
 * Karte eines Shop-Gegenstands mit Bild, Name und Button.
 * @param {Object} item - Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 * @returns {string} HTML
 */
function shopItemTemplate(item) {
  const name = getItemName(item);
  return `
        <div class="shop-item">
            ${shopItemImageTemplate(item, name)}
            <span class="shop-item-name">${name}</span>
            ${shopActionTemplate(item)}
        </div>`;
}


/**
 * Cartoon: eigenes Bild (cartoonArt) oder Skin vor der Wüsten-Kulisse der Karte, sonst: Spielgrafik (Skin bzw. Waffe mit Farbfilter)
 * @param {Object} item - Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 * @param {string} name - angezeigter Name
 * @returns {string} HTML
 */
function shopItemImageTemplate(item, name) {
  const skinImg = styledAsset(skinAsset(item.img, item));
  if (currentTextureStyle === 'cartoon') {
    const src = item.cartoonArt ? `${SHOP_MENU_ASSETS}art/${item.cartoonArt}.png` : skinImg;
    return `
            <div class="shop-item-scene">
                <img class="shop-item-img" data-cartoon-only src="${src}" alt="${name}">
            </div>`;
  }
  return `<img class="shop-item-img" src="${skinImg}" style="filter: ${item.filter || 'none'}" alt="${name}">`;
}


/**
 * Unterer Teil einer Shop-Karte: Zustand eigener Gegenstände, Fortschritt bei zu wenig MasterCoins, sonst der Kauf-Button.
 * @param {Object} item - Eintrag aus SHOP_CHARACTERS oder SHOP_WEAPONS
 * @returns {string} HTML
 */
function shopActionTemplate(item) {
  if (isItemOwned(item)) return shopOwnedTemplate(item);
  if (!isItemAvailable(item)) return shopLockedTemplate(item);
  return shopBuyTemplate(item);
}


/**
 * Ausgerüstet, gerade gekauft (kurz "Freigeschaltet") oder Auswählen-Button.
 * @param {Object} item - ein freigeschalteter Gegenstand
 * @returns {string} HTML
 */
function shopOwnedTemplate(item) {
  const checkIcon = shopIconTemplate('level_menu/badges/check.png');
  if (isItemEquipped(item)) {
    return `<span class="shop-owned">${checkIcon}${t('equipped')}</span>`;
  }
  if (item.id === justUnlockedItemId) {
    return `<span class="shop-owned shop-unlocked">${checkIcon}${t('unlocked')}</span>`;
  }
  return `<button class="shop-buy-btn shop-select-btn" data-action="equipItem" data-item-id="${item.id}">${t('select')}</button>`;
}


/**
 * Kauf-Button mit Preis, grau, wenn das Guthaben nicht reicht.
 * @param {Object} item - ein kaufbarer Gegenstand
 * @returns {string} HTML
 */
function shopBuyTemplate(item) {
  const disabledClass = canAfford(item) ? '' : 'disabled';
  return `
        <button class="shop-buy-btn ${disabledClass}" data-action="unlockItem" data-item-id="${item.id}">
            <img ${shopCoinImageAttributes()} alt="${t('buy')}: ">${item.price}
        </button>`;
}


/**
 * Noch gesperrt: zeigt gesammelte und benötigte MasterCoins statt des Preises.
 * @param {Object} item - ein gesperrter Gegenstand
 * @returns {string} HTML
 */
function shopLockedTemplate(item) {
  const collected = Math.min(getMasterCoinCount(), item.requiredMasterCoins);
  if (currentTextureStyle === 'cartoon') return cartoonShopLockedTemplate(item, collected);
  return `
        <span class="shop-locked">
            ${collected}/${item.requiredMasterCoins}
            <img src="${styledAsset('assets/pixart/imgs/coin_complete/spin/coin_1.png')}" alt="MasterCoins">
        </span>`;
}


/**
 * Wie shopLockedTemplate, im Cartoon-Stil mit Schloss davor.
 * @param {Object} item - ein gesperrter Gegenstand
 * @param {number} collected - gesammelte MasterCoins
 * @returns {string} HTML
 */
function cartoonShopLockedTemplate(item, collected) {
  return `
            <span class="shop-locked">
                ${shopIconTemplate('level_menu/badges/lock.png')}
                ${collected} / ${item.requiredMasterCoins}
                ${shopIconTemplate('level_menu/badges/star_coin.png', 'MasterCoins')}
            </span>`;
}


/**
 * Kleines Symbol auf den Shop-Buttons, nur im Cartoon-Stil (die anderen zeigen dort nur Text).
 * @param {string} path - Datei unter assets/cartoon/imgs/ui
 * @param {string} [alt] - Alternativtext, leer bei reiner Dekoration
 * @returns {string} HTML
 */
function shopIconTemplate(path, alt = '') {
  if (currentTextureStyle !== 'cartoon') return '';
  return `<img class="shop-icon" data-cartoon-only src="assets/cartoon/imgs/ui/${path}" alt="${alt}">`;
}


/**
 * Attribute für das Coin-Bild auf dem Kauf-Button.
 * @returns {string} class, data- und src-Attribute
 */
function shopCoinImageAttributes() {
  if (currentTextureStyle === 'cartoon') {
    return `class="shop-icon" data-cartoon-only src="${SHOP_MENU_ASSETS}art/coin.png"`;
  }
  return `src="${styledAsset('assets/pixart/imgs/coin/spin/coin_1.png')}"`;
}
