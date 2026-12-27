const LEVEL_MENU_ASSETS = 'assets/cartoon/imgs/ui/level_menu/';   // nur im Grafikstil Cartoon, kein Pixart-Gegenstück
const CHAPTER_ARTS = ['desert', 'hills', 'moon'];

function chapterTemplate(chapter, chapterIndex) {
    let buttons = '';
    for (let level = 1; level <= chapter.levels; level++) {
        buttons += levelButtonTemplate(chapterIndex + 1, level);
    }
    if (currentTextureStyle == 'cartoon') {
        return cartoonChapterTemplate(chapter, chapterIndex, buttons);
    }
    return `
        <div class="chapter">
            <h3 class="chapter-title">${t('chapter')} ${chapterIndex + 1}: ${t(chapter.titleKey)}</h3>
            <div class="chapter-levels">${buttons}</div>
        </div>`;
}

// Karte mit Landschaftsbild, Kapitel-Schild und Name, darunter die Level im 2x2-Raster
function cartoonChapterTemplate(chapter, chapterIndex, buttons) {
    return `
        <div class="chapter">
            <img class="chapter-art" data-cartoon-only src="${LEVEL_MENU_ASSETS}art/${CHAPTER_ARTS[chapterIndex]}.png" alt="">
            <span class="chapter-badge">${t('chapter')} ${chapterIndex + 1}</span>
            <h3 class="chapter-title">${t(chapter.titleKey)}</h3>
            <div class="chapter-levels">${buttons}</div>
        </div>`;
}

// spielbar sind Level, die in LEVEL_CONFIGS angelegt und freigeschaltet sind, die anderen sind gesperrt
function levelButtonTemplate(chapterNumber, level) {
    let levelNumber = getLevelNumber(chapterNumber, level);
    let levelId = getLevelId(chapterNumber, level);
    if (hasLevel(levelNumber) && isLevelUnlocked(levelNumber)) {
        let current = isCurrentLevel(levelNumber, levelId) ? ' current' : '';
        return `
            <button class="level-btn${current}" onclick="startGame(${levelNumber})">
                ${level}
                ${levelProgressTemplate(levelId)}
            </button>`;
    }
    return `<button class="level-btn locked">${level}${levelLockTemplate()}</button>`;
}

// das nächste zu spielende Level: höchstes freigeschaltetes, solange es noch nicht geschafft ist
function isCurrentLevel(levelNumber, levelId) {
    return levelNumber == getHighestUnlockedLevel() && !isLevelCompleted(levelId);
}

// Haken für abgeschlossen, MasterCoin oben rechts, wenn er gesammelt ist
function levelProgressTemplate(levelId) {
    let isCartoon = currentTextureStyle == 'cartoon';
    let html = '';
    if (isLevelCompleted(levelId)) {
        let src = isCartoon ? `${LEVEL_MENU_ASSETS}badges/check.png` : styledAsset('assets/pixart/imgs/ui/icons/check.png');
        html += `<img class="level-check" ${isCartoon ? 'data-cartoon-only' : ''} src="${src}" alt="">`;
    }
    if (hasSavedMasterCoin(levelId)) {
        let src = isCartoon ? `${LEVEL_MENU_ASSETS}badges/star_coin.png` : styledAsset('assets/pixart/imgs/coin_complete/spin/coin_1.png');
        html += `<img class="level-master-coin" ${isCartoon ? 'data-cartoon-only' : ''} src="${src}" alt="">`;
    }
    return html;
}

// Schloss gibt es nur im Cartoon-Stil, Pixart zeigt gesperrte Level nur grau
function levelLockTemplate() {
    if (currentTextureStyle != 'cartoon') return '';
    return `<img class="level-lock" data-cartoon-only src="${LEVEL_MENU_ASSETS}badges/lock.png" alt="">`;
}

const SHOP_MENU_ASSETS = 'assets/cartoon/imgs/ui/shop_menu/';   // nur im Grafikstil Cartoon

function shopItemTemplate(item) {
    let name = getItemName(item);
    return `
        <div class="shop-item">
            ${shopItemImageTemplate(item, name)}
            <span class="shop-item-name">${name}</span>
            ${shopActionTemplate(item)}
        </div>`;
}

// Cartoon: eigenes Bild (cartoonArt) oder Skin vor der Wüsten-Kulisse der Karte, sonst: Spielgrafik (Skin bzw. Waffe mit Farbfilter)
function shopItemImageTemplate(item, name) {
    let skinImg = styledAsset(skinAsset(item.img, item));
    if (currentTextureStyle == 'cartoon') {
        let src = item.cartoonArt ? `${SHOP_MENU_ASSETS}art/${item.cartoonArt}.png` : skinImg;
        return `
            <div class="shop-item-scene">
                <img class="shop-item-img" data-cartoon-only src="${src}" alt="${name}">
            </div>`;
    }
    return `<img class="shop-item-img" src="${skinImg}" style="filter: ${item.filter || 'none'}" alt="${name}">`;
}

// kleines Symbol auf den Shop-Buttons, nur im Cartoon-Stil (Pixart zeigt dort nur Text)
function shopIconTemplate(path) {
    if (currentTextureStyle != 'cartoon') return '';
    return `<img class="shop-icon" data-cartoon-only src="assets/cartoon/imgs/ui/${path}" alt="">`;
}

// ausgewählt: Ausgerüstet, gerade gekauft: kurz Freigeschaltet, freigeschaltet: Auswählen-Button,
// zu wenig MasterCoins: Fortschritt statt Preis, sonst Kauf-Button (grau, wenn zu teuer)
function shopActionTemplate(item) {
    if (isItemEquipped(item)) {
        return `<span class="shop-owned">${shopIconTemplate('level_menu/badges/check.png')}${t('equipped')}</span>`;
    }
    if (isItemOwned(item) && item.id == justUnlockedItemId) {
        return `<span class="shop-owned shop-unlocked">${shopIconTemplate('level_menu/badges/check.png')}${t('unlocked')}</span>`;
    }
    if (isItemOwned(item)) {
        return `<button class="shop-buy-btn shop-select-btn" onclick="equipItem('${item.id}')">${t('select')}</button>`;
    }
    if (!isItemAvailable(item)) {
        return shopLockedTemplate(item);
    }
    let disabledClass = canAfford(item) ? '' : 'disabled';
    return `
        <button class="shop-buy-btn ${disabledClass}" onclick="unlockItem('${item.id}')">
            <img ${shopCoinImageAttributes()} alt="">${item.price}
        </button>`;
}

function shopCoinImageAttributes() {
    if (currentTextureStyle == 'cartoon') {
        return `class="shop-icon" data-cartoon-only src="${SHOP_MENU_ASSETS}art/coin.png"`;
    }
    return `src="${styledAsset('assets/pixart/imgs/coin/spin/coin_1.png')}"`;
}

// noch gesperrt: zeigt gesammelte/benötigte MasterCoins statt des Preises (Cartoon mit Schloss davor)
function shopLockedTemplate(item) {
    let collected = Math.min(getMasterCoinCount(), item.requiredMasterCoins);
    if (currentTextureStyle == 'cartoon') {
        return `
            <span class="shop-locked">
                ${shopIconTemplate('level_menu/badges/lock.png')}
                ${collected} / ${item.requiredMasterCoins}
                ${shopIconTemplate('level_menu/badges/star_coin.png')}
            </span>`;
    }
    return `
        <span class="shop-locked">
            ${collected}/${item.requiredMasterCoins}
            <img src="${styledAsset('assets/pixart/imgs/coin_complete/spin/coin_1.png')}" alt="">
        </span>`;
}
