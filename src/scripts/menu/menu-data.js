/** Contents of the menu. */
const CHAPTERS = [
  { titleKey: 'chapter1', levels: 4 },
  { titleKey: 'chapter2', levels: 4 },
  { titleKey: 'chapter3', levels: 4 }
];

/**
 * The id is used to save an unlocked item, so it must not change anymore.
 * skins: folder of the skin per texture style (assets/<style>/imgs/character/<folder>/), a skin does not exist in
 * missing styles
 * A purchase counts for all styles, the names per style are defined in STYLE_TRANSLATIONS (key = id)
 * Prices: there are at most 270 coins (12 levels x 10 + 3 chapter bonuses x 50), everything together costs 265
 * folder: folder with the images of a weapon (assets/<style>/imgs/throwable/<folder>/), otherwise the chili is used
 * requiredMasterCoins: number of MasterCoins to be able to buy the item (they are not used up)
 * nameKey: the name is translated (t(nameKey)), otherwise name is a proper name in both languages
 * throwImg replaces the chili rotation in the game with an own image
 * iconImg: chili icon of the weapon in the chili bar
 * cartoonArt: own image in the cartoon shop (assets/cartoon/imgs/ui/shop_menu/art/<name>.png),
 * skins show their game graphic
 */
const SHOP_CHARACTERS = [
  {
    id: 'pepe',
    name: 'Pepe',
    price: 0,
    img: 'assets/pixart/imgs/character/walk/walk_1.png',
    owned: true,
    cartoonArt: 'pepe'
  },
  {
    id: 'rosa',
    name: 'Rosa',
    requiredMasterCoins: 3,
    price: 25,
    img: 'assets/pixart/imgs/character/walk/walk_1.png',
    owned: false,
    skins: { pixart: 'catrina', cartoon: 'rosa', el_pollo_loco: 'rosa', sharkie: 'korallina' }
  },
  {
    id: 'bandido',
    name: 'El Bandido',
    requiredMasterCoins: 6,
    price: 40,
    img: 'assets/pixart/imgs/character/walk/walk_1.png',
    owned: false,
    skins: { pixart: 'charro', cartoon: 'bandido', el_pollo_loco: 'bandido', sharkie: 'tigerriff' }
  },
  {
    id: 'luchador',
    name: 'El Luchador',
    requiredMasterCoins: 9,
    price: 50,
    img: 'assets/pixart/imgs/character/walk/walk_1.png',
    owned: false,
    skins: { pixart: 'luchador' }
  },
  {
    id: 'abuelo',
    name: 'Abuelo',
    requiredMasterCoins: 12,
    price: 60,
    img: 'assets/pixart/imgs/character/walk/walk_1.png',
    owned: false,
    skins: { pixart: 'jaguar', cartoon: 'abuelo', el_pollo_loco: 'abuelo', sharkie: 'abyss' }
  }
];

const SHOP_WEAPONS = [
  {
    id: 'chili',
    name: 'Chili',
    price: 0,
    img: 'assets/pixart/imgs/throwable/rotation/rotation_1.png',
    owned: true,
    cartoonArt: 'chili'
  },
  {
    id: 'jalapeno',
    name: 'Jalapeño',
    requiredMasterCoins: 3,
    price: 30,
    img: 'assets/pixart/imgs/throwable/jalapeno/rotation/rotation_1.png',
    iconImg: 'assets/pixart/imgs/throwable/jalapeno/icon.png',
    folder: 'jalapeno',
    owned: false,
    cartoonArt: 'jalapeno'
  },
  {
    id: 'kaktus',
    nameKey: 'cactus',
    requiredMasterCoins: 6,
    price: 60,
    img: 'assets/pixart/imgs/backgrounds/objects/cactus_small.png',
    throwImg: 'assets/pixart/imgs/backgrounds/objects/cactus_small.png',
    owned: false,
    cartoonArt: 'cactus'
  }
];

/** Default items until something else is selected. */
const DEFAULT_EQUIPPED_ITEMS = { character: 'pepe', weapon: 'chili' };

/** Bonus coins for completing a chapter (only once per chapter). */
const CHAPTER_BONUS_COINS = 50;
