/** Menü-Inhalte (zum Optimieren) */
const CHAPTERS = [
  { titleKey: 'chapter1', levels: 4 },
  { titleKey: 'chapter2', levels: 4 },
  { titleKey: 'chapter3', levels: 4 }
];

/**
 * id wird zum Speichern der Freischaltung genutzt, darf sich also nicht mehr ändern
 * skins: Ordner des Skins je Grafikstil (assets/<stil>/imgs/character/<ordner>/), fehlt ein Stil, gibt es den Skin dort nicht
 * ein Kauf gilt für alle Stile, die Namen je Stil stehen in STYLE_TRANSLATIONS (Schlüssel = id)
 * Preise: insgesamt gibt es höchstens 270 Coins (12 Level x 10 + 3 Kapitel-Boni x 50), alles zusammen kostet 265
 * filter färbt eine Waffe als Platzhalter um, bis es eigene Sprites gibt (gilt auch im Spiel)
 * requiredMasterCoins: so viele MasterCoins braucht man, bevor der Gegenstand kaufbar ist (werden nicht verbraucht)
 * nameKey: Name wird übersetzt (t(nameKey)), sonst gilt name als Eigenname in beiden Sprachen
 * throwImg ersetzt im Spiel die Chili-Rotation durch ein eigenes Bild
 * cartoonArt: eigenes Bild im Cartoon-Shop (assets/cartoon/imgs/ui/shop_menu/art/<name>.png), dort ohne CSS-Filter; Skins zeigen ihre Spielgrafik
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
    filter: 'none',
    owned: true,
    cartoonArt: 'chili'
  },
  {
    id: 'jalapeno',
    name: 'Jalapeño',
    requiredMasterCoins: 3,
    price: 30,
    img: 'assets/pixart/imgs/throwable/rotation/rotation_1.png',
    filter: 'hue-rotate(100deg)',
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
    filter: 'none',
    owned: false,
    cartoonArt: 'cactus'
  }
];

/** Standard-Gegenstände, solange nichts anderes ausgewählt ist */
const DEFAULT_EQUIPPED_ITEMS = { character: 'pepe', weapon: 'chili' };

/** Bonus-Coins beim ersten Abschluss eines Kapitels (einmalig pro Kapitel) */
const CHAPTER_BONUS_COINS = 50;
