// --- Menü-Inhalte (zum Optimieren) ---
const CHAPTERS = [
    { titleKey: 'chapter1', levels: 4 },
    { titleKey: 'chapter2', levels: 4 },
    { titleKey: 'chapter3', levels: 4 }
];

// id wird zum Speichern der Freischaltung genutzt, darf sich also nicht mehr ändern
// filter färbt den Standard-Character als Platzhalter um, bis es eigene Sprites gibt (gilt auch im Spiel)
// requiredMasterCoins: so viele MasterCoins braucht man, bevor der Gegenstand kaufbar ist (werden nicht verbraucht)
// nameKey: Name wird übersetzt (t(nameKey)), sonst gilt name als Eigenname in beiden Sprachen
// throwImg ersetzt im Spiel die Chili-Rotation durch ein eigenes Bild
const SHOP_CHARACTERS = [
    { id: 'pepe', name: 'Pepe', price: 0, img: 'assets/pixart/imgs/character/walk/walk_1.png', filter: 'none', owned: true },
    { id: 'rosa', name: 'Rosa', requiredMasterCoins: 3, price: 25, img: 'assets/pixart/imgs/character/walk/walk_1.png', filter: 'hue-rotate(120deg)', owned: false },
    { id: 'bandido', name: 'El Bandido', requiredMasterCoins: 6, price: 50, img: 'assets/pixart/imgs/character/walk/walk_1.png', filter: 'grayscale(1) brightness(0.8)', owned: false },
    { id: 'abuelo', name: 'Abuelo', requiredMasterCoins: 12, price: 100, img: 'assets/pixart/imgs/character/walk/walk_1.png', filter: 'sepia(1) saturate(2)', owned: false }
];

const SHOP_WEAPONS = [
    { id: 'chili', name: 'Chili', price: 0, img: 'assets/pixart/imgs/throwable/rotation/rotation_1.png', filter: 'none', owned: true },
    { id: 'jalapeno', name: 'Jalapeño', requiredMasterCoins: 3, price: 30, img: 'assets/pixart/imgs/throwable/rotation/rotation_1.png', filter: 'hue-rotate(100deg)', owned: false },
    { id: 'kaktus', nameKey: 'cactus', requiredMasterCoins: 6, price: 60, img: 'assets/pixart/imgs/backgrounds/objects/cactus_small.png', throwImg: 'assets/pixart/imgs/backgrounds/objects/cactus_small.png', filter: 'none', owned: false }
];

// Standard-Gegenstände, solange nichts anderes ausgewählt ist
const DEFAULT_EQUIPPED_ITEMS = { character: 'pepe', weapon: 'chili' };

// Bonus-Coins beim ersten Abschluss eines Kapitels (einmalig pro Kapitel)
const CHAPTER_BONUS_COINS = 50;
