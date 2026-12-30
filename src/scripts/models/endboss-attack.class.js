/** Handles pecking and egg throwing of the endboss. */
class EndbossAttack extends EndbossJump {
  /**
   * Checks whether the character is in throwing range (too far away for an attack) and the cooldown is over.
   * @returns {boolean} True if the endboss should throw an egg.
   */
  canThrow() {
    const isCooledDown = new Date().getTime() - this.lastThrowTime > this.settings.throwCooldown;
    const gap = this.getGapToCharacter();
    const isInRange = gap >= ENDBOSS_ATTACK_RANGE && gap < ENDBOSS_THROW_RANGE;
    return isCooledDown && isInRange && !this.world.character.isDead();
  }


  /** Starts the egg throw. */
  startThrow() {
    this.hasThrownEgg = false;
    this.setState('throw');
  }


  /** Runs the egg throw. In the release frame the egg is thrown to the current position of the character. */
  updateThrow() {
    if (this.onceFrame >= ENDBOSS_EGG_RELEASE_FRAME && !this.hasThrownEgg) {
      this.hasThrownEgg = true;
      this.world.eggs.push(this.createEgg());
    }
  }


  /**
   * Creates an egg in front of the beak. In the release frame the head reaches beyond the hitbox.
   * @returns {Egg} The thrown egg.
   */
  createEgg() {
    const bodyRight = this.positionX + this.width - this.offset.right;
    const beakX = this.otherDirection ? bodyRight + ENDBOSS_HEAD_FORWARD : this.getBodyLeft() - ENDBOSS_HEAD_FORWARD;
    const x = beakX - EGG_DEFAULT_SIZE / 2;
    const y = this.positionY + ENDBOSS_BEAK_OFFSET_Y;
    return new Egg(x, y, this.getCenterX(this.world.character), this.settings.eggDamage);
  }


  /** Ends the egg throw and starts the pause until the next one. */
  finishThrow() {
    this.lastThrowTime = new Date().getTime();
    this.setState('walk');
  }


  /**
   * Checks whether the character is close enough for an attack and the cooldown is over.
   * @returns {boolean} True if the endboss should attack.
   */
  canAttack() {
    const isCooledDown = new Date().getTime() - this.lastAttackTime > this.settings.attackCooldown;
    return isCooledDown && !this.world.character.isDead() && this.getGapToCharacter() < ENDBOSS_ATTACK_RANGE;
  }


  /** Starts the attack with the beak. */
  startAttack() {
    this.hasPecked = false;
    this.setState('attack');
  }


  /**
   * Runs the attack: the boss lunges forward in the frames 3-5 and pecks in the frames 4-5. onceFrame is the number
   * of the current frame.
   */
  updateAttack() {
    const isCharging = this.onceFrame >= ENDBOSS_CHARGE_FIRST_FRAME && this.onceFrame <= ENDBOSS_ATTACK_LAST_FRAME;
    const isPecking = this.onceFrame >= ENDBOSS_PECK_FIRST_FRAME && this.onceFrame <= ENDBOSS_ATTACK_LAST_FRAME;
    if (isCharging) this.chargeForward();
    if (isPecking) this.peck();
  }


  /** Lunges forward and stops right in front of the character instead of running through. */
  chargeForward() {
    if (this.getGapToCharacter() <= ENDBOSS_CHARGE_SPEED) return;
    this.speed = ENDBOSS_CHARGE_SPEED;
    this.moveInDirection();
    this.stayInTerritory();
  }


  /** Hits the character with the beak, only once per attack. */
  peck() {
    if (this.hasPecked || this.getGapToCharacter() >= ENDBOSS_PECK_REACH) return;
    this.hasPecked = true;
    this.world.hurtCharacter(this.settings.peckDamage, this);
  }


  /** Ends the attack and starts the pause until the next one. */
  finishAttack() {
    this.lastAttackTime = new Date().getTime();
    this.setState('walk');
  }
}
