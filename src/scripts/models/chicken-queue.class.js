/**
 * Boden-Hühner laufen nicht ineinander: ist das nächste Huhn in Laufrichtung zu nah, wartet ein laufendes
 * Huhn, bis wieder CHICKEN_FOLLOW_GAP Luft ist, ein patrouillierendes dreht um. Steht ein patrouillierendes
 * Huhn im Weg, springt das laufende darüber (sonst käme es nie vorbei). Kakteen zählen wie ein Huhn im Weg:
 * laufende Hühner springen darüber, patrouillierende drehen um.
 */
class ChickenQueue {
  /**
   * Prüft für alle Boden-Hühner die Abstände und lässt sie darauf reagieren.
   * @param {MovableObjects[]} enemies - alle Gegner des Levels
   * @param {Cactus[]} [cacti] - Kakteen des Levels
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
   * Sucht alle Hühner, die gerade am Boden laufen oder patrouillieren.
   * @param {MovableObjects[]} enemies - alle Gegner des Levels
   * @returns {Chicken[]} von links nach rechts sortiert
   */
  static findWalkers(enemies) {
    return enemies
      .filter(enemy => enemy instanceof Chicken && !enemy.platform && !enemy.isDefeated() && !enemy.isLeaping)
      .sort((chickenA, chickenB) => chickenA.positionX - chickenB.positionX);
  }


  /**
   * Bestimmt, was in Laufrichtung und was hinter dem Huhn liegt.
   * @param {Chicken[]} walkers - alle Boden-Hühner von links nach rechts
   * @param {number} index - Platz des Huhns in walkers
   * @param {Cactus[]} cacti - Kakteen des Levels
   * @returns {{ahead: Object, behind: Object}} Ergebnisse von lookLeft und lookRight, nach Laufrichtung sortiert
   */
  static lookAround(walkers, index, cacti) {
    const chicken = walkers[index];
    const left = ChickenQueue.lookLeft(chicken, walkers[index - 1], cacti);
    const right = ChickenQueue.lookRight(chicken, walkers[index + 1], cacti);
    const walksRight = chicken.isPatrolling && chicken.otherDirection;
    return walksRight ? { ahead: right, behind: left } : { ahead: left, behind: right };
  }


  /**
   * Misst die Luft nach links.
   * @param {Chicken} chicken - das Huhn
   * @param {Chicken} [neighbor] - nächstes Huhn links davon
   * @param {Cactus[]} cacti - Kakteen des Levels
   * @returns {{neighbor: Chicken, chickenGap: number, cactus: Object|null, cactusGap: number}} nächstes Huhn und nächster Kaktus mit Abstand
   */
  static lookLeft(chicken, neighbor, cacti) {
    const chickenGap = neighbor ? chicken.getHitboxLeft() - neighbor.getHitboxRight() : Infinity;
    const cactus = Cactus.findLeft(cacti, chicken.getHitboxLeft());
    return { neighbor, chickenGap, cactus, cactusGap: ChickenQueue.toCactusGap(cactus) };
  }


  /**
   * Misst die Luft nach rechts.
   * @param {Chicken} chicken - das Huhn
   * @param {Chicken} [neighbor] - nächstes Huhn rechts davon
   * @param {Cactus[]} cacti - Kakteen des Levels
   * @returns {{neighbor: Chicken, chickenGap: number, cactus: Object|null, cactusGap: number}} nächstes Huhn und nächster Kaktus mit Abstand
   */
  static lookRight(chicken, neighbor, cacti) {
    const chickenGap = neighbor ? neighbor.getHitboxLeft() - chicken.getHitboxRight() : Infinity;
    const cactus = Cactus.findRight(cacti, chicken.getHitboxRight());
    return { neighbor, chickenGap, cactus, cactusGap: ChickenQueue.toCactusGap(cactus) };
  }


  /**
   * Ein Kaktus zählt wie ein Huhn im Weg, nur mit mehr Abstand: so stehen Hühner davor nie zu nah zum Absprung.
   * @param {{cactus: Cactus, gap: number}|null} found - Ergebnis von Cactus.findLeft/findRight
   * @returns {number} Luft wie zu einem Huhn (Infinity ohne Kaktus)
   */
  static toCactusGap(found) {
    return found ? found.gap - (CHICKEN_CACTUS_LEAP_GAP - CHICKEN_FOLLOW_GAP) : Infinity;
  }


  /**
   * Lässt ein wartendes Huhn über das Hindernis springen. Während der Schonfrist springt es nicht in Pepes Richtung.
   * @param {Chicken} chicken - das Huhn
   * @param {Object} ahead - nächstes Huhn und nächster Kaktus in Laufrichtung
   * @param {Chicken[]} walkers - alle Boden-Hühner
   * @param {Cactus[]} cacti - Kakteen des Levels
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
