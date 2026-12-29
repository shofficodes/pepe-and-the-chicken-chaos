/** Kaktus: statisches Hindernis in der Wüste. Berührung verletzt Pepe, Hühner und Küken springen darüber. */

/** Unterkante wie bei den Hühnern (steht 3 px im Boden, Füße bei 447) */
const CACTUS_GROUND_BOTTOM = 450;
/** Schaden bei Berührung (danach kurz geschützt, siehe World.checkCactusHits) */
const CACTUS_DAMAGE = 10;
/** Mindestabstand zwischen zwei Kakteen (linke Kante zu linker Kante) */
const CACTUS_MIN_GAP = 450;
/** Coins, Chilis und Gegner, die beim Spawn im Kaktus stecken, rücken so weit hinter ihn (Hühner springen von dort ab) */
const CACTUS_ITEM_CLEARANCE = 80;
const CACTUS_TYPES = [
  /** Saguaro mit Armen: Hitbox ohne die äußeren Armspitzen, oben ab der Blüte */
  {
    path: 'assets/pixart/imgs/obstacles/cactus/saguaro.png',
    width: 92,
    height: 112,
    offset: { top: 8, left: 14, right: 16, bottom: 0 },
    share: 0.6
  },
  /** zwei kleine Kugelkakteen: flach, leichter zu überspringen */
  {
    path: 'assets/pixart/imgs/obstacles/cactus/barrel.png',
    width: 80,
    height: 60,
    offset: { top: 12, left: 6, right: 8, bottom: 0 },
    share: 0.4
  }
];
