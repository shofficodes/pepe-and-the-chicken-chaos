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


/** Represents a cactus: an obstacle on the ground that hurts on contact. */
class Cactus extends DrawableObject {
  /**
   * Creates a cactus on the ground.
   * @param {number} x - The left edge.
   * @param {Object} type - The entry from CACTUS_TYPES.
   */
  constructor(x, type = CACTUS_TYPES[0]) {
    super().loadImage(type.path);
    this.positionX = x;
    this.width = type.width;
    this.height = type.height;
    this.positionY = CACTUS_GROUND_BOTTOM - type.height;
    this.offset = { ...type.offset };
  }


  /**
   * Returns the left edge of the hitbox.
   * @returns {number} The x position in px.
   */
  getHitboxLeft() {
    return this.positionX + this.offset.left;
  }


  /**
   * Returns the right edge of the hitbox.
   * @returns {number} The x position in px.
   */
  getHitboxRight() {
    return this.positionX + this.width - this.offset.right;
  }


  /**
   * Returns the top edge of the hitbox.
   * @returns {number} The y position in px.
   */
  getHitboxTop() {
    return this.positionY + this.offset.top;
  }


  /**
   * Finds the next cactus on the left.
   * @param {Cactus[]} cacti - The cacti of the level.
   * @param {number} x - The left edge of the hitbox of the walking enemy.
   * @returns {{cactus: Cactus, gap: number}|null} The next cactus to the left of x and the gap to it.
   */
  static findLeft(cacti, x) {
    let next = null;
    for (const cactus of cacti) {
      const gap = x - cactus.getHitboxRight();
      if (gap >= 0 && (!next || gap < next.gap)) next = { cactus: cactus, gap: gap };
    }
    return next;
  }


  /**
   * Finds the next cactus on the right.
   * @param {Cactus[]} cacti - The cacti of the level.
   * @param {number} x - The right edge of the hitbox of the walking enemy.
   * @returns {{cactus: Cactus, gap: number}|null} The next cactus to the right of x and the gap to it.
   */
  static findRight(cacti, x) {
    let next = null;
    for (const cactus of cacti) {
      const gap = cactus.getHitboxLeft() - x;
      if (gap >= 0 && (!next || gap < next.gap)) next = { cactus: cactus, gap: gap };
    }
    return next;
  }


  /**
   * Checks whether an area touches a cactus.
   * @param {Cactus[]} cacti - The cacti of the level.
   * @param {number} left - The left edge of the area.
   * @param {number} right - The right edge.
   * @param {number} [margin] - The additional distance.
   * @returns {boolean} True if the area touches a cactus.
   */
  static touchesAny(cacti, left, right, margin = 0) {
    return cacti.some(cactus => right + margin > cactus.getHitboxLeft() && left - margin < cactus.getHitboxRight());
  }


  /**
   * Moves objects on the ground (coins, chilis, enemies) to the right if they spawn inside or right behind a cactus.
   * Enemies walk to the left, so they get a run-up for the jump. Objects that float high enough above it stay as a
   * reward for jumping.
   * @param {DrawableObject[]} objects - The objects on the ground.
   * @param {Cactus[]} cacti - The cacti of the level.
   */
  static moveOutOfCacti(objects, cacti) {
    for (const object of objects) {
      for (const cactus of cacti) {
        const isLow = object.positionY + object.height > cactus.getHitboxTop();
        const overlaps =
          object.positionX + object.width > cactus.positionX &&
          object.positionX < cactus.positionX + cactus.width + CACTUS_ITEM_CLEARANCE;
        if (!isLow || !overlaps) continue;
        const shift = cactus.positionX + cactus.width + CACTUS_ITEM_CLEARANCE - object.positionX;
        object.positionX += shift;
        if (object.patrolHomeX !== undefined) object.patrolHomeX += shift;
      }
    }
  }


  /**
   * Places cacti randomly with the minimum distance CACTUS_MIN_GAP, or fewer if there is not enough space.
   * @param {number} amount - The desired number.
   * @param {number} minX - The first possible position.
   * @param {number} maxX - The last possible position.
   * @returns {Cactus[]}
   */
  static spawnRandom(amount, minX, maxX) {
    const count = Math.min(amount, Math.floor((maxX - minX) / CACTUS_MIN_GAP) + 1);
    if (count <= 0) return [];
    const freeSpace = maxX - minX - (count - 1) * CACTUS_MIN_GAP;
    const offsets = Array.from({ length: count }, () => Math.random() * freeSpace).sort((a, b) => a - b);
    return offsets.map((offset, i) => new Cactus(minX + offset + i * CACTUS_MIN_GAP, Cactus.randomType()));
  }


  /**
   * Picks a random type of cactus.
   * @returns {Object} The entry from CACTUS_TYPES.
   */
  static randomType() {
    return Math.random() < CACTUS_TYPES[0].share ? CACTUS_TYPES[0] : CACTUS_TYPES[1];
  }
}
