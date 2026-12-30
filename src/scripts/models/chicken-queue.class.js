/**
 * Keeps ground chickens from walking into each other. If the next chicken ahead is too close, a walking chicken waits
 * for the gap CHICKEN_FOLLOW_GAP and a patrolling one turns around. A walking chicken jumps over a patrolling one,
 * otherwise it would never get past. Cacti are treated the same way: walking chickens jump over them, patrolling ones
 * turn around.
 */
class ChickenQueue {
  /**
   * Checks the gaps of all ground chickens and lets them react.
   * @param {MovableObjects[]} enemies - All enemies of the level.
   * @param {Cactus[]} [cacti] - The cacti of the level.
   */
  static update(enemies, cacti = []) {
    const walkers = ChickenQueue.findWalkers(enemies);
    for (const [i, chicken] of walkers.entries()) {
      const { ahead, behind } = ChickenQueue.lookAround(walkers, i, cacti);
      chicken.gapAhead = Math.min(ahead.chickenGap, ahead.cactusGap);
      chicken.gapBehind = Math.min(behind.chickenGap, behind.cactusGap);
      chicken.isQueued = chicken.gapAhead - Math.max(chicken.speed, 1) < CHICKEN_FOLLOW_GAP;
      ChickenQueue.react(chicken, ahead, walkers, cacti);
    }
  }


  /**
   * Finds all chickens that currently walk or patrol on the ground.
   * @param {MovableObjects[]} enemies - All enemies of the level.
   * @returns {Chicken[]} The chickens, sorted from left to right.
   */
  static findWalkers(enemies) {
    return enemies
      .filter(enemy => enemy instanceof Chicken && !enemy.platform && !enemy.isDefeated() && !enemy.isLeaping)
      .sort((chickenA, chickenB) => chickenA.positionX - chickenB.positionX);
  }


  /**
   * Determines what is ahead of and behind the chicken.
   * @param {Chicken[]} walkers - All ground chickens from left to right.
   * @param {number} index - The index of the chicken in walkers.
   * @param {Cactus[]} cacti - The cacti of the level.
   * @returns {{ahead: Object, behind: Object}} The results of lookLeft and lookRight, sorted by walking direction.
   */
  static lookAround(walkers, index, cacti) {
    const chicken = walkers[index];
    const left = ChickenQueue.lookLeft(chicken, walkers[index - 1], cacti);
    const right = ChickenQueue.lookRight(chicken, walkers[index + 1], cacti);
    const walksRight = chicken.isPatrolling && chicken.otherDirection;
    return walksRight ? { ahead: right, behind: left } : { ahead: left, behind: right };
  }


  /**
   * Measures the gap to the left.
   * @param {Chicken} chicken - The chicken.
   * @param {Chicken} [neighbor] - The next chicken on the left.
   * @param {Cactus[]} cacti - The cacti of the level.
   * @returns {{neighbor: Chicken, chickenGap: number, cactus: Object|null, cactusGap: number}} The next chicken and
   * the next cactus with their gaps.
   */
  static lookLeft(chicken, neighbor, cacti) {
    const chickenGap = neighbor ? chicken.getHitboxLeft() - neighbor.getHitboxRight() : Infinity;
    const cactus = Cactus.findLeft(cacti, chicken.getHitboxLeft());
    return { neighbor, chickenGap, cactus, cactusGap: ChickenQueue.toCactusGap(cactus) };
  }


  /**
   * Measures the gap to the right.
   * @param {Chicken} chicken - The chicken.
   * @param {Chicken} [neighbor] - The next chicken on the right.
   * @param {Cactus[]} cacti - The cacti of the level.
   * @returns {{neighbor: Chicken, chickenGap: number, cactus: Object|null, cactusGap: number}} The next chicken and
   * the next cactus with their gaps.
   */
  static lookRight(chicken, neighbor, cacti) {
    const chickenGap = neighbor ? neighbor.getHitboxLeft() - chicken.getHitboxRight() : Infinity;
    const cactus = Cactus.findRight(cacti, chicken.getHitboxRight());
    return { neighbor, chickenGap, cactus, cactusGap: ChickenQueue.toCactusGap(cactus) };
  }


  /**
   * Treats a cactus like a chicken in the way, but with a larger distance, so that chickens always have enough space
   * to jump.
   * @param {{cactus: Cactus, gap: number}|null} found - The result of Cactus.findLeft or Cactus.findRight.
   * @returns {number} The gap as if it were a chicken (Infinity without a cactus).
   */
  static toCactusGap(found) {
    return found ? found.gap - (CHICKEN_CACTUS_LEAP_GAP - CHICKEN_FOLLOW_GAP) : Infinity;
  }


  /**
   * Lets a waiting chicken jump over the obstacle. During the grace period it does not jump towards Pepe.
   * @param {Chicken} chicken - The chicken.
   * @param {Object} ahead - The next chicken and the next cactus in walking direction.
   * @param {Chicken[]} walkers - All ground chickens.
   * @param {Cactus[]} cacti - The cacti of the level.
   */
  static react(chicken, ahead, walkers, cacti) {
    const isStuck = chicken.isQueued && !chicken.isPatrolling && !chicken.isTakingHit;
    if (!isStuck || chicken.isWaitingForPlayer()) {
      chicken.blockedSince = null;
    } else if (ahead.cactusGap <= ahead.chickenGap) {
      chicken.leapOverCactus(ahead.cactus, walkers, cacti);
    } else if (ahead.neighbor.isPatrolling) {
      chicken.leapOrWait(ahead.neighbor, walkers, cacti);
    } else {
      chicken.blockedSince = null;
    }
  }
}
