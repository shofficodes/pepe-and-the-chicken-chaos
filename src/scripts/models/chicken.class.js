/** Represents a chicken: it jumps over obstacles and is defeated by two stomps or one chili. */
class Chicken extends ChickenMovement {
  /**
   * Starts a jump to the left. Higher jumps take longer, so the forward speed is lower.
   * @param {number} distance - The jump distance in px to the free landing spot.
   * @param {number} [speedY] - The upward speed (a multiple of the gravity, otherwise the chicken misses the ground line).
   */
  startLeap(distance, speedY = CHICKEN_LEAP_SPEED_Y) {
    this.isLeaping = true;
    this.leapTargetX = this.positionX - distance;
    this.leapSpeedX = distance / ((CHICKEN_LEAP_FRAMES * speedY) / CHICKEN_LEAP_SPEED_Y);
    this.speedY = speedY;
    this.stopCharge();
  }


  /** Moves to the left in the air. The chicken has landed as soon as the gravity puts it back on the ground. */
  updateLeap() {
    if (!this.isAboveGround() && this.speedY <= 0) {
      this.isLeaping = false;
      return;
    }
    this.positionX = Math.max(this.positionX - this.leapSpeedX, this.leapTargetX);
  }


  /**
   * Jumps over the patrolling chicken. Without a free landing spot it waits. If that takes too long, the patrolling
   * chicken gives up and walks to the left, so that no chicken gets stuck.
   * @param {Chicken} patroller - The patrolling chicken in the way.
   * @param {Chicken[]} walkers - All ground chickens.
   * @param {Cactus[]} cacti - The cacti where it must not land.
   */
  leapOrWait(patroller, walkers, cacti) {
    const distance = this.findLeapDistance(patroller.getHitboxLeft(), walkers, cacti, { canCrossCactus: false });
    if (distance) {
      this.blockedSince = null;
      this.startLeap(distance);
    } else if (this.hasWaitedTooLong()) {
      patroller.stopPatrol();
    }
  }


  /**
   * Counts the waiting time behind an obstacle and starts over afterwards.
   * @returns {boolean} True if the chicken found no landing spot for longer than CHICKEN_PATROL_GIVE_UP.
   */
  hasWaitedTooLong() {
    const now = new Date().getTime();
    if (this.blockedSince === null) this.blockedSince = now;
    if (now - this.blockedSince <= CHICKEN_PATROL_GIVE_UP) return false;
    this.blockedSince = null;
    return true;
  }


  /**
   * Jumps over the cactus and lands with the same distance behind it, so that the curve does not touch it. Without
   * enough space it waits until the chickens ahead have moved on.
   * @param {{cactus: Cactus, gap: number}} ahead - The cactus ahead of the chicken and the gap to it.
   * @param {Chicken[]} walkers - All ground chickens.
   * @param {Cactus[]} cacti - The cacti of the level.
   */
  leapOverCactus(ahead, walkers, cacti) {
    const distance = this.findLeapDistance(ahead.cactus.getHitboxLeft(), walkers, cacti, {
      landingGap: Math.max(ahead.gap, CHICKEN_LEAP_MARGIN),
      margin: CHICKEN_CACTUS_LANDING_MARGIN
    });
    const speedY = distance ? this.findCactusLeapSpeed(distance, ahead) : null;
    if (speedY) {
      this.blockedSince = null;
      this.startLeap(distance, speedY);
    } else if (this.hasWaitedTooLong()) {
      this.stopPatrolsBehind(ahead.cactus, walkers);
    }
  }


  /**
   * Finds the lowest jump whose curve does not touch the cactus. The longer the jump, the steeper it has to be.
   * @param {number} distance - The jump distance in px.
   * @param {{cactus: Cactus, gap: number}} ahead - The cactus and the gap to it.
   * @returns {number|null} The upward speed, null if even the highest jump touches the cactus.
   */
  findCactusLeapSpeed(distance, ahead) {
    const width = this.getHitboxRight() - this.getHitboxLeft();
    const overlapEnd = ahead.gap + ahead.cactus.getHitboxRight() - ahead.cactus.getHitboxLeft() + width;
    const cactusHeight = this.positionY + this.height - ahead.cactus.getHitboxTop();
    let speedY = CHICKEN_CACTUS_LEAP_SPEED_Y;
    while (speedY <= CHICKEN_CACTUS_LEAP_MAX_SPEED_Y) {
      if (this.leapClears(distance, speedY, ahead.gap, overlapEnd, cactusHeight)) return speedY;
      speedY += this.acceleration;
    }
    return null;
  }


  /**
   * Simulates the jump step by step (like applyGravity, 25 per second).
   * @param {number} distance - The jump distance.
   * @param {number} speedY - The upward speed.
   * @param {number} overlapStart - The distance from which on the chicken is horizontally above the cactus.
   * @param {number} overlapEnd - The distance up to which it is above the cactus.
   * @param {number} cactusHeight - The minimum height above the cactus.
   * @returns {boolean} True if every step above the cactus is high enough.
   */
  leapClears(distance, speedY, overlapStart, overlapEnd, cactusHeight) {
    const steps = (2 * speedY) / this.acceleration;
    let height = 0;
    let rise = speedY;
    for (let step = 1; step <= steps; step++) {
      const nextHeight = height + rise;
      const isOverCactus = (step / steps) * distance > overlapStart && ((step - 1) / steps) * distance < overlapEnd;
      if (isOverCactus && Math.min(height, nextHeight) < cactusHeight) return false;
      height = nextHeight;
      rise -= this.acceleration;
    }
    return true;
  }


  /**
   * Stops patrols behind the cactus, because they block the landing spot. They walk to the left afterwards.
   * @param {Cactus} cactus - The cactus.
   * @param {Chicken[]} walkers - All ground chickens.
   */
  stopPatrolsBehind(cactus, walkers) {
    for (const other of walkers) {
      const isBehindCactus = other.getHitboxRight() <= cactus.getHitboxLeft();
      const isInReach = other.getHitboxLeft() >= this.getHitboxLeft() - CHICKEN_LEAP_MAX_DISTANCE;
      if (other.isPatrolling && isBehindCactus && isInReach) other.stopPatrol();
    }
  }


  /**
   * Finds the first free landing spot to the left of the obstacle, if necessary behind several chickens.
   * @param {number} obstacleLeft - The left edge of the chicken or cactus to jump over.
   * @param {Chicken[]} walkers - All ground chickens.
   * @param {Cactus[]} cacti - The cacti where it must not land.
   * @param {Object} options - The values that differ from CHICKEN_LEAP_DEFAULTS.
   * @param {number} [options.landingGap] - The minimum gap between the obstacle and the landing spot.
   * @param {number} [options.margin] - The gap to other chickens at the landing spot.
   * @param {boolean} [options.canCrossCactus] - False when jumping over a chicken, because the flat curve would touch a cactus behind it.
   * @returns {number|null} The jump distance in px, null if nothing is free up to CHICKEN_LEAP_MAX_DISTANCE.
   */
  findLeapDistance(obstacleLeft, walkers, cacti, options) {
    const { landingGap, margin, canCrossCactus } = { ...CHICKEN_LEAP_DEFAULTS, ...options };
    const left = this.getHitboxLeft();
    const width = this.getHitboxRight() - left;
    let distance = left - (obstacleLeft - landingGap - width);
    for (; distance <= CHICKEN_LEAP_MAX_DISTANCE; distance += CHICKEN_LEAP_SEARCH_STEP) {
      const landLeft = left - distance;
      if (!canCrossCactus && Cactus.touchesAny(cacti, landLeft, left, CHICKEN_LEAP_MARGIN)) return null;
      const isFree = this.isLandingFree(landLeft, landLeft + width, walkers, margin);
      if (isFree && !Cactus.touchesAny(cacti, landLeft, landLeft + width, CHICKEN_LEAP_MARGIN)) return distance;
    }
    return null;
  }


  /**
   * Checks whether there is no other chicken at a landing spot.
   * @param {number} landLeft - The left edge of the landing spot.
   * @param {number} landRight - The right edge of the landing spot.
   * @param {Chicken[]} walkers - All ground chickens.
   * @param {number} margin - The gap to other chickens.
   * @returns {boolean} True if the spot is free.
   */
  isLandingFree(landLeft, landRight, walkers, margin) {
    return walkers.every(
      other => other === this || other.getHitboxRight() + margin < landLeft || other.getHitboxLeft() > landRight + margin
    );
  }


  /**
   * Places ground chickens randomly with the minimum distance CHICKEN_SPAWN_GAP, or closer if there is not enough
   * space.
   * @param {number} amount - The number of chickens.
   * @param {number} minX - The first possible position.
   * @param {number} maxX - The last possible position.
   * @param {number} speedFactor - The speed factor of the level.
   * @returns {Chicken[]}
   */
  static spawnRandom(amount, minX, maxX, speedFactor = 1) {
    if (amount <= 0) return [];
    const gap = Math.min(CHICKEN_SPAWN_GAP, (maxX - minX) / amount);
    const freeSpace = maxX - minX - (amount - 1) * gap;
    const offsets = Array.from({ length: amount }, () => Math.random() * freeSpace).sort((a, b) => a - b);
    return offsets.map(function (offset, i) {
      const chicken = new Chicken(minX + offset + i * gap, speedFactor);
      chicken.assignRandomRole();
      return chicken;
    });
  }


  /** Decides randomly whether the chicken can charge, patrols or just walks. */
  assignRandomRole() {
    const role = Math.random();
    this.canCharge = role < CHICKEN_CHARGER_SHARE;
    if (!this.canCharge && role < CHICKEN_CHARGER_SHARE + CHICKEN_PATROL_SHARE) this.startPatrol();
  }


  /**
   * Separates chickens that overlap after they were moved out of the cacti (Cactus.moveOutOfCacti). Each one is moved
   * to the right until the gap CHICKEN_FOLLOW_GAP is free, but never into a cactus.
   * @param {MovableObjects[]} enemies - The ground enemies (chicks are skipped).
   * @param {Cactus[]} cacti - The cacti of the level.
   */
  static keepApart(enemies, cacti) {
    const chickens = enemies
      .filter(enemy => enemy instanceof Chicken && !enemy.platform)
      .sort((chickenA, chickenB) => chickenA.positionX - chickenB.positionX);
    for (let i = 1; i < chickens.length; i++) {
      const shift = chickens[i - 1].getHitboxRight() + CHICKEN_FOLLOW_GAP - chickens[i].getHitboxLeft();
      if (shift <= 0) continue;
      chickens[i].positionX += shift;
      chickens[i].patrolHomeX += shift;
      Cactus.moveOutOfCacti([chickens[i]], cacti);
    }
  }


  /**
   * Places one chicken each at a random position on randomly chosen platforms.
   * @param {Platform[]} platforms - The platforms of the level.
   * @param {number} amount - The maximum number (one per platform).
   * @param {number} speedFactor - The speed factor of the level.
   * @returns {Chicken[]} The instances of the calling class (e.g. HunterChicken.spawnOnPlatforms).
   */
  static spawnOnPlatforms(platforms, amount, speedFactor = 1) {
    const chosen = [...platforms].sort(() => Math.random() - RANDOM_SORT_OFFSET).slice(0, amount);
    return chosen.map(platform => {
      const chicken = new this(0, speedFactor);
      const x = platform.positionX + Math.random() * Math.max(platform.width - chicken.width, 0);
      chicken.placeOnPlatform(platform, x);
      chicken.otherDirection = Math.random() < START_RIGHT_CHANCE;
      return chicken;
    });
  }
}
