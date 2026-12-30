/** Handles walking, charging and patrolling of the chickens. */
class ChickenMovement extends ChickenBase {
  /** Runs one movement step: patrol on the platform or walk on the ground. */
  updateMovement() {
    if (this.isTakingHit || this.isDefeated()) {
      this.stopCharge();
    } else if (this.platform) {
      this.patrol();
    } else {
      this.moveOnGround();
    }
  }


  /** Chooses the movement on the ground: jump, patrol or walk to the left. */
  moveOnGround() {
    if (this.isLeaping) {
      this.updateLeap();
    } else if (this.isPatrolling) {
      this.groundPatrol();
    } else if (!this.isWaitingForPlayer()) {
      this.walkOrCharge();
    }
  }


  /** Walks to the left while there is space ahead and charges when Pepe is close enough. */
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
   * Checks whether the gap ahead would be too small after the next step.
   * @returns {boolean} True if the chicken has to wait or turn around.
   */
  isBlockedAhead() {
    return this.gapAhead - this.speed < CHICKEN_FOLLOW_GAP;
  }


  /**
   * Checks whether Pepe is on the ground in front of the chicken (left) and close enough for a charge.
   * @returns {boolean} True if the charge starts.
   */
  shouldStartCharge() {
    if (!this.canCharge || !this.world || this.world.isWon || this.isQueued) return false;
    const character = this.world.character;
    if (character.isDead() || character.currentPlatform || new Date().getTime() < this.nextChargeTime) return false;
    const distance = this.getHitboxLeft() - (character.positionX + character.width - character.offset.right);
    return distance >= 0 && distance <= CHICKEN_CHARGE_TRIGGER;
  }


  /** Stops for a moment with a "!" and then starts the charge. */
  startAlert() {
    this.chargeState = 'alert';
    setTimeout(() => {
      if (this.chargeState !== 'alert') return;
      this.chargeState = 'charge';
      this.chargeStartX = this.positionX;
    }, CHICKEN_ALERT_TIME);
  }


  /**
   * Charges to the left until the distance is covered or a chicken is in the way. The gap is updated here until the
   * next check, otherwise it runs into the chicken in front.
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


  /** Ends the warning or the charge and starts the pause until the next one. */
  stopCharge() {
    if (this.chargeState === 'none') return;
    this.chargeState = 'none';
    this.nextChargeTime = new Date().getTime() + CHICKEN_CHARGE_COOLDOWN;
  }


  /** Starts the patrol at the current position in a random direction. */
  startPatrol() {
    this.isPatrolling = true;
    this.patrolHomeX = this.positionX;
    this.otherDirection = Math.random() < START_RIGHT_CHANCE;
  }


  /** Ends the patrol on the ground, afterwards the chicken walks to the left as usual. */
  stopPatrol() {
    this.isPatrolling = false;
    this.otherDirection = false;
  }


  /**
   * Walks back and forth around the starting point (otherDirection = true: to the right). If there is no space ahead,
   * the chicken turns around, as long as there is enough space behind it. Otherwise it waits, so that it does not
   * tremble at the edge of its territory.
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


  /** Turns around at the left and right edge of the territory. */
  turnAtPatrolEdge() {
    if (this.positionX <= this.patrolHomeX - CHICKEN_PATROL_RANGE) this.setPatrolDirection(true);
    if (this.positionX >= this.patrolHomeX + CHICKEN_PATROL_RANGE) this.setPatrolDirection(false);
  }


  /**
   * Calculates the space behind the chicken: up to the edge of the territory and up to the next chicken.
   * @returns {number} The free distance in px.
   */
  getPatrolRoomBehind() {
    const roomInZone = this.otherDirection
      ? this.positionX - (this.patrolHomeX - CHICKEN_PATROL_RANGE)
      : this.patrolHomeX + CHICKEN_PATROL_RANGE - this.positionX;
    return Math.min(roomInZone, this.gapBehind - CHICKEN_FOLLOW_GAP);
  }


  /**
   * Turns the chicken around and swaps the two side offsets of the hitbox.
   * @param {boolean} walksRight - True if it walks to the right.
   */
  setPatrolDirection(walksRight) {
    if (this.otherDirection === walksRight) return;
    this.otherDirection = walksRight;
    [this.gapAhead, this.gapBehind] = [this.gapBehind, this.gapAhead];
  }


  /** Moves one step in the current direction (otherDirection = true: to the right, mirrored image). */
  patrol() {
    if (this.getHitboxLeft() <= this.platform.positionX) this.otherDirection = true;
    if (this.getHitboxRight() >= this.platform.positionX + this.platform.width) this.otherDirection = false;
    this.moveInDirection();
  }
}
