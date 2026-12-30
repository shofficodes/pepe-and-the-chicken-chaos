/** Laufen, Ansturm und Patrouille der Hühner. */
class ChickenMovement extends ChickenBase {
  /** Ein Bewegungsschritt: auf der Plattform patrouillieren oder am Boden laufen. */
  updateMovement() {
    if (this.isTakingHit || this.isDefeated()) {
      this.stopCharge();
    } else if (this.platform) {
      this.patrol();
    } else {
      this.moveOnGround();
    }
  }


  /** Wählt die Bewegung am Boden: springen, patrouillieren oder nach links laufen. */
  moveOnGround() {
    if (this.isLeaping) {
      this.updateLeap();
    } else if (this.isPatrolling) {
      this.groundPatrol();
    } else if (!this.isWaitingForPlayer()) {
      this.walkOrCharge();
    }
  }


  /** Läuft nach links, solange vorne Platz ist, und stürmt los, wenn Pepe nah genug ist. */
  walkOrCharge() {
    if (this.chargeState === 'none' && this.shouldStartCharge()) this.startAlert();
    if (this.chargeState === 'charge') {
      this.updateCharge();
    } else if (this.chargeState === 'none' && !this.isBlockedAhead()) {
      this.moveLeft();
      this.gapAhead -= this.speed;
    }
  }


  /**
   * Prüft, ob nach dem nächsten Schritt zu wenig Luft nach vorne bliebe.
   * @returns {boolean} true, wenn das Huhn warten oder umdrehen muss
   */
  isBlockedAhead() {
    return this.gapAhead - this.speed < CHICKEN_FOLLOW_GAP;
  }


  /**
   * Prüft, ob Pepe am Boden vor dem Huhn (links) steht und nah genug für einen Ansturm ist.
   * @returns {boolean} true, wenn der Ansturm beginnt
   */
  shouldStartCharge() {
    if (!this.canCharge || !this.world || this.world.isWon || this.isQueued) return false;
    const character = this.world.character;
    if (character.isDead() || character.currentPlatform || new Date().getTime() < this.nextChargeTime) return false;
    const distance = this.getHitboxLeft() - (character.positionX + character.width - character.offset.right);
    return distance >= 0 && distance <= CHICKEN_CHARGE_TRIGGER;
  }


  /** Bleibt kurz mit "!" stehen und startet danach den Ansturm. */
  startAlert() {
    this.chargeState = 'alert';
    setTimeout(() => {
      if (this.chargeState !== 'alert') return;
      this.chargeState = 'charge';
      this.chargeStartX = this.positionX;
    }, CHICKEN_ALERT_TIME);
  }


  /**
   * Stürmt nach links, bis die Strecke geschafft ist oder ein Huhn im Weg steht. Der Abstand wird bis zur
   * nächsten Prüfung selbst mitgerechnet, sonst rennt es in den Vordermann.
   */
  updateCharge() {
    const step = CHICKEN_CHARGE_SPEED * this.speedFactor;
    const isBlocked = this.gapAhead - step < CHICKEN_FOLLOW_GAP;
    if (isBlocked || this.chargeStartX - this.positionX >= CHICKEN_CHARGE_DISTANCE) {
      this.stopCharge();
      return;
    }
    this.positionX -= step;
    this.gapAhead -= step;
  }


  /** Beendet Vorwarnung oder Ansturm und startet die Pause bis zum nächsten. */
  stopCharge() {
    if (this.chargeState === 'none') return;
    this.chargeState = 'none';
    this.nextChargeTime = new Date().getTime() + CHICKEN_CHARGE_COOLDOWN;
  }


  /** Startet die Patrouille an der aktuellen Stelle in zufälliger Richtung. */
  startPatrol() {
    this.isPatrolling = true;
    this.patrolHomeX = this.positionX;
    this.otherDirection = Math.random() < START_RIGHT_CHANCE;
  }


  /** Beendet die Patrouille am Boden, das Huhn läuft danach normal nach links. */
  stopPatrol() {
    this.isPatrolling = false;
    this.otherDirection = false;
  }


  /**
   * Hin und her um den Startpunkt (otherDirection = true: läuft nach rechts). Ist in Laufrichtung kein Platz,
   * dreht das Huhn um, sofern hinter ihm genug Platz ist (im Revier und bis zum nächsten Huhn). Ist auch danach
   * kein Platz, wartet es, sonst zittert es am Rand des Reviers hin und her.
   */
  groundPatrol() {
    this.turnAtPatrolEdge();
    if (this.isBlockedAhead() && this.getPatrolRoomBehind() >= CHICKEN_PATROL_MIN_ROOM) {
      this.setPatrolDirection(!this.otherDirection);
    }
    if (this.isBlockedAhead()) return;
    this.moveInDirection();
    this.gapAhead -= this.speed;
    this.gapBehind += this.speed;
  }


  /** Dreht am linken und rechten Rand des Reviers um. */
  turnAtPatrolEdge() {
    if (this.positionX <= this.patrolHomeX - CHICKEN_PATROL_RANGE) this.setPatrolDirection(true);
    if (this.positionX >= this.patrolHomeX + CHICKEN_PATROL_RANGE) this.setPatrolDirection(false);
  }


  /**
   * Berechnet den Platz hinter dem Huhn: bis zum Rand des Reviers und bis zum nächsten Huhn.
   * @returns {number} freie Strecke in px
   */
  getPatrolRoomBehind() {
    const roomInZone = this.otherDirection
      ? this.positionX - (this.patrolHomeX - CHICKEN_PATROL_RANGE)
      : this.patrolHomeX + CHICKEN_PATROL_RANGE - this.positionX;
    return Math.min(roomInZone, this.gapBehind - CHICKEN_FOLLOW_GAP);
  }


  /**
   * Dreht das Huhn um, dabei tauschen die beiden Abstände der Hitbox die Rolle.
   * @param {boolean} walksRight - true, wenn es nach rechts läuft
   */
  setPatrolDirection(walksRight) {
    if (this.otherDirection === walksRight) return;
    this.otherDirection = walksRight;
    [this.gapAhead, this.gapBehind] = [this.gapBehind, this.gapAhead];
  }


  /** OtherDirection = true: läuft nach rechts (Bild gespiegelt) */
  patrol() {
    if (this.getHitboxLeft() <= this.platform.positionX) this.otherDirection = true;
    if (this.getHitboxRight() >= this.platform.positionX + this.platform.width) this.otherDirection = false;
    this.moveInDirection();
  }
}
