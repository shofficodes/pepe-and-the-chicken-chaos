/** Cactus: static obstacle in the desert. It hurts Pepe on contact, chickens and chicks jump over it. */

/** Same bottom edge as the chickens (3 px inside the ground, feet at 447). */
const CACTUS_GROUND_BOTTOM = 450;
/** Damage on contact, followed by a short protection (see World.checkCactusHits). */
const CACTUS_DAMAGE = 10;
/** Minimum distance between two cacti (left edge to left edge). */
const CACTUS_MIN_GAP = 450;
/** Coins, chilis and enemies that spawn inside a cactus are moved this far behind it, chickens jump from there. */
const CACTUS_ITEM_CLEARANCE = 80;
const CACTUS_TYPES = [
  /** Saguaro with arms: hitbox without the outer tips of the arms, starts at the blossom. */
  {
    path: 'assets/pixart/imgs/obstacles/cactus/saguaro.png',
    width: 92,
    height: 112,
    offset: { top: 8, left: 14, right: 16, bottom: 0 },
    share: 0.6
  },
  /** Two small round cacti: flat and easier to jump over. */
  {
    path: 'assets/pixart/imgs/obstacles/cactus/barrel.png',
    width: 80,
    height: 60,
    offset: { top: 12, left: 6, right: 8, bottom: 0 },
    share: 0.4
  }
];
