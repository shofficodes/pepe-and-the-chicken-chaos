/** Huhn: springt über Hindernisse, besiegt durch zwei Sprünge oder eine Chili. */
class Chicken extends ChickenMovement {
  /**
   * Startet einen Sprung nach links. Höhere Sprünge dauern länger, darum sinkt das Tempo nach vorne.
   * @param {number} distance - Sprungweite in px bis zum freien Landeplatz
   * @param {number} [speedY] - Absprung nach oben (Vielfaches der Schwerkraft, sonst landet es neben der Bodenlinie)
   */
  startLeap(distance, speedY = CHICKEN_LEAP_SPEED_Y) {
    this.isLeaping = true;
    this.leapTargetX = this.positionX - distance;
    this.leapSpeedX = distance / ((CHICKEN_LEAP_FRAMES * speedY) / CHICKEN_LEAP_SPEED_Y);
    this.speedY = speedY;
    this.stopCharge();
  }


  /**
   * In der Luft nach links, gelandet ist es, sobald die Schwerkraft es wieder auf den Boden gesetzt hat.
   */
  updateLeap() {
    if (!this.isAboveGround() && this.speedY <= 0) {
      this.isLeaping = false;
      return;
    }
    this.positionX = Math.max(this.positionX - this.leapSpeedX, this.leapTargetX);
  }


  /**
   * Springt über das patrouillierende Huhn. Ist kein Landeplatz frei, wartet es; dauert das zu lange,
   * gibt das patrouillierende Huhn auf und läuft vorneweg nach links (so hängt nie ein Huhn fest).
   * @param {Chicken} patroller - das patrouillierende Huhn im Weg
   * @param {Chicken[]} walkers - alle Boden-Hühner
   * @param {Cactus[]} cacti - dort landet es nicht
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
   * Zählt die Wartezeit hinter einem Hindernis und beginnt danach wieder von vorn.
   * @returns {boolean} true, wenn das Huhn länger als CHICKEN_PATROL_GIVE_UP keinen Landeplatz gefunden hat
   */
  hasWaitedTooLong() {
    const now = new Date().getTime();
    if (this.blockedSince === null) this.blockedSince = now;
    if (now - this.blockedSince <= CHICKEN_PATROL_GIVE_UP) return false;
    this.blockedSince = null;
    return true;
  }


  /**
   * Springt über den Kaktus und landet mit gleichem Abstand dahinter (so streift der Bogen ihn nicht).
   * Ist dort kein Platz, wartet es vor dem Kaktus, bis die Hühner davor weitergelaufen sind.
   * @param {{cactus: Cactus, gap: number}} ahead - Kaktus vor dem Huhn und die Luft bis dorthin
   * @param {Chicken[]} walkers - alle Boden-Hühner
   * @param {Cactus[]} cacti - Kakteen des Levels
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
   * Wählt den niedrigsten Sprung, dessen Bogen den Kaktus nicht streift (je weiter der Sprung, desto steiler muss er sein).
   * @param {number} distance - Sprungweite in px
   * @param {{cactus: Cactus, gap: number}} ahead - Kaktus und die Luft bis dorthin
   * @returns {number|null} Absprung nach oben, null wenn selbst der höchste Sprung den Kaktus streift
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
   * Rechnet den Sprung Schwerkraft-Schritt für Schritt nach (wie applyGravity, 25 pro Sekunde).
   * @param {number} distance - Sprungweite
   * @param {number} speedY - Absprung nach oben
   * @param {number} overlapStart - ab dieser Strecke ist das Huhn waagerecht über dem Kaktus ...
   * @param {number} overlapEnd - ... bis zu dieser
   * @param {number} cactusHeight - so hoch muss es dabei mindestens sein
   * @returns {boolean} true, wenn es in jedem Schritt über dem Kaktus hoch genug ist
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
   * Patrouillen hinter dem Kaktus belegen den Landeplatz: sie geben auf und laufen nach links weiter.
   * @param {Cactus} cactus - der Kaktus
   * @param {Chicken[]} walkers - alle Boden-Hühner
   */
  stopPatrolsBehind(cactus, walkers) {
    for (const other of walkers) {
      const isBehindCactus = other.getHitboxRight() <= cactus.getHitboxLeft();
      const isInReach = other.getHitboxLeft() >= this.getHitboxLeft() - CHICKEN_LEAP_MAX_DISTANCE;
      if (other.isPatrolling && isBehindCactus && isInReach) other.stopPatrol();
    }
  }


  /**
   * Sucht links hinter dem Hindernis den ersten freien Landeplatz (notfalls hinter mehreren Hühnern).
   * @param {number} obstacleLeft - linke Kante des Huhns oder Kaktus, über das gesprungen wird
   * @param {Chicken[]} walkers - alle Boden-Hühner
   * @param {Cactus[]} cacti - dort landet es nicht
   * @param {Object} options - Abweichungen von CHICKEN_LEAP_DEFAULTS
   * @param {number} [options.landingGap] - so viel Luft bleibt mindestens zwischen Hindernis und Landeplatz
   * @param {number} [options.margin] - so viel Luft bleibt am Landeplatz zu anderen Hühnern
   * @param {boolean} [options.canCrossCactus] - false beim Sprung über ein Huhn: der flache Bogen würde einen Kaktus dahinter streifen
   * @returns {number|null} Sprungweite in px, null wenn bis CHICKEN_LEAP_MAX_DISTANCE nichts frei ist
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
   * Prüft, ob an einem Landeplatz kein anderes Huhn steht.
   * @param {number} landLeft - linke Kante des Landeplatzes
   * @param {number} landRight - rechte Kante des Landeplatzes
   * @param {Chicken[]} walkers - alle Boden-Hühner
   * @param {number} margin - so viel Luft bleibt zu anderen Hühnern
   * @returns {boolean} true, wenn der Platz frei ist
   */
  isLandingFree(landLeft, landRight, walkers, margin) {
    return walkers.every(
      other => other === this || other.getHitboxRight() + margin < landLeft || other.getHitboxLeft() > landRight + margin
    );
  }


  /**
   * Verteilt Boden-Hühner zufällig, aber mit Mindestabstand CHICKEN_SPAWN_GAP (reicht der Platz nicht, entsprechend enger).
   * @param {number} amount - Anzahl
   * @param {number} minX - frühester Spawn
   * @param {number} maxX - spätester Spawn
   * @param {number} speedFactor - Tempo-Faktor des Levels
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


  /** Lost aus, ob das Huhn losstürmen kann, patrouilliert oder einfach nur läuft. */
  assignRandomRole() {
    const role = Math.random();
    this.canCharge = role < CHICKEN_CHARGER_SHARE;
    if (!this.canCharge && role < CHICKEN_CHARGER_SHARE + CHICKEN_PATROL_SHARE) this.startPatrol();
  }


  /**
   * Nach dem Verschieben aus den Kakteen (Cactus.moveOutOfCacti) können Hühner aufeinander stehen:
   * schiebt jedes so weit nach rechts, dass zum Vordermann CHICKEN_FOLLOW_GAP Luft bleibt (und nie in einen Kaktus).
   * @param {MovableObjects[]} enemies - Boden-Gegner (Küken werden übersprungen)
   * @param {Cactus[]} cacti - Kakteen des Levels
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
   * Je ein Huhn auf zufällig gewählten Plattformen, an zufälliger Stelle.
   * @param {Platform[]} platforms - Plattformen des Levels
   * @param {number} amount - höchstens so viele (eins pro Plattform)
   * @param {number} speedFactor - Tempo-Faktor des Levels
   * @returns {Chicken[]} Instanzen der aufrufenden Klasse (z. B. HunterChicken.spawnOnPlatforms)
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
