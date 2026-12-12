function chapterTemplate(chapter, chapterIndex) {
    let buttons = '';
    for (let level = 1; level <= chapter.levels; level++) {
        buttons += levelButtonTemplate(chapterIndex + 1, level);
    }
    return `
        <div class="chapter">
            <h3 class="chapter-title">${t('chapter')} ${chapterIndex + 1}: ${t(chapter.titleKey)}</h3>
            <div class="chapter-levels">${buttons}</div>
        </div>`;
}

// spielbar sind Level, die in LEVEL_CONFIGS angelegt und freigeschaltet sind, die anderen sind gesperrt
function levelButtonTemplate(chapterNumber, level) {
    let levelNumber = getLevelNumber(chapterNumber, level);
    let levelId = getLevelId(chapterNumber, level);
    if (hasLevel(levelNumber) && isLevelUnlocked(levelNumber)) {
        return `
            <button class="level-btn" onclick="startGame(${levelNumber})">
                ${level}
                ${levelProgressTemplate(levelId)}
            </button>`;
    }
    return `<button class="level-btn locked">${level}</button>`;
}

// Haken für abgeschlossen, MasterCoin oben rechts, wenn er gesammelt ist
function levelProgressTemplate(levelId) {
    let html = '';
    if (isLevelCompleted(levelId)) {
        html += `<img class="level-check" src="${styledAsset('assets/pixart/imgs/ui/icons/check.png')}" alt="">`;
    }
    if (hasSavedMasterCoin(levelId)) {
        html += `<img class="level-master-coin" src="${styledAsset('assets/pixart/imgs/coin_complete/spin/coin_1.png')}" alt="">`;
    }
    return html;
}

function shopItemTemplate(item) {
    let name = getItemName(item);
    return `
        <div class="shop-item">
            <img class="shop-item-img" src="${styledAsset(item.img)}" style="filter: ${item.filter}" alt="${name}">
            <span class="shop-item-name">${name}</span>
            ${shopActionTemplate(item)}
        </div>`;
}

// ausgewählt: Ausgerüstet, gerade gekauft: kurz Freigeschaltet, freigeschaltet: Auswählen-Button,
// zu wenig MasterCoins: Fortschritt statt Preis, sonst Kauf-Button (grau, wenn zu teuer)
function shopActionTemplate(item) {
    if (isItemEquipped(item)) {
        return `<span class="shop-owned">${t('equipped')}</span>`;
    }
    if (isItemOwned(item) && item.id == justUnlockedItemId) {
        return `<span class="shop-owned shop-unlocked">${t('unlocked')}</span>`;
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
            <img src="${styledAsset('assets/pixart/imgs/coin/spin/coin_1.png')}" alt="">${item.price}
        </button>`;
}

// noch gesperrt: zeigt gesammelte/benötigte MasterCoins statt des Preises
function shopLockedTemplate(item) {
    let collected = Math.min(getMasterCoinCount(), item.requiredMasterCoins);
    return `
        <span class="shop-locked">
            ${collected}/${item.requiredMasterCoins}
            <img src="${styledAsset('assets/pixart/imgs/coin_complete/spin/coin_1.png')}" alt="">
        </span>`;
}
