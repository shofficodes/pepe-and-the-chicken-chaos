/** Hacken und Eierwurf des Endbosses. */
class EndbossAttack extends EndbossJump {
  /**
   * Prüft, ob der Character auf Wurfdistanz ist (zu weit für einen Angriff) und die Abklingzeit vorbei ist.
   * @returns {boolean} true, wenn der Endboss ein Ei werfen soll
   */
  canThrow() {
    const isCooledDown = new Date().getTime() - this.lastThrowTime > this.settings.throwCooldown;
    const gap = this.getGapToCharacter();
    const isInRange = gap >= ENDBOSS_ATTACK_RANGE && gap < ENDBOSS_THROW_RANGE;
    return isCooledDown && isInRange && !this.world.character.isDead();
  }


  /** Startet den Eierwurf. */
  startThrow() {
    this.hasThrownEgg = false;
    this.setState('throw');
  }


  /** Im Release-Frame fliegt das Ei los, gezielt auf die Stelle, an der der Character gerade steht. */
  updateThrow() {
    if (this.onceFrame >= ENDBOSS_EGG_RELEASE_FRAME && !this.hasThrownEgg) {
      this.hasThrownEgg = true;
      this.world.eggs.push(this.createEgg());
    }
  }


  /**
   * Erzeugt ein Ei vor dem Schnabel. Im Release-Frame ragt der Kopf über die Hitbox hinaus.
   * @returns {Egg} das geworfene Ei
   */
  createEgg() {
    const bodyRight = this.positionX + this.width - this.offset.right;
    const beakX = this.otherDirection ? bodyRight + ENDBOSS_HEAD_FORWARD : this.getBodyLeft() - ENDBOSS_HEAD_FORWARD;
    const x = beakX - EGG_DEFAULT_SIZE / 2;
    const y = this.positionY + ENDBOSS_BEAK_OFFSET_Y;
    return new Egg(x, y, this.getCenterX(this.world.character), this.settings.eggDamage);
  }


  /** Beendet den Eierwurf und startet die Pause bis zum nächsten. */
  finishThrow() {
    this.lastThrowTime = new Date().getTime();
    this.setState('walk');
  }


  /**
   * Prüft, ob der Character nah genug für einen Angriff ist und die Abklingzeit vorbei ist.
   * @returns {boolean} true, wenn der Endboss angreifen soll
   */
  canAttack() {
    const isCooledDown = new Date().getTime() - this.lastAttackTime > this.settings.attackCooldown;
    return isCooledDown && !this.world.character.isDead() && this.getGapToCharacter() < ENDBOSS_ATTACK_RANGE;
  }


  /** Startet den Angriff mit dem Schnabel. */
  startAttack() {
    this.hasPecked = false;
    this.setState('attack');
  }


  /**
   * Während der Angriffs-Frames 3-5 stürmt er nach vorne, in den Frames 4-5 trifft der Hacker.
   * onceFrame ist die Nummer des gerade gezeigten Frames.
   */
  updateAttack() {
    const isCharging = this.onceFrame >= ENDBOSS_CHARGE_FIRST_FRAME && this.onceFrame <= ENDBOSS_ATTACK_LAST_FRAME;
    const isPecking = this.onceFrame >= ENDBOSS_PECK_FIRST_FRAME && this.onceFrame <= ENDBOSS_ATTACK_LAST_FRAME;
    if (isCharging) this.chargeForward();
    if (isPecking) this.peck();
  }


  /** Stürmt nach vorne und bremst kurz vor dem Character, statt hindurchzulaufen. */
  chargeForward() {
    if (this.getGapToCharacter() <= ENDBOSS_CHARGE_SPEED) return;
    this.speed = ENDBOSS_CHARGE_SPEED;
    this.moveInDirection();
    this.stayInTerritory();
  }


  /** Trifft den Character mit dem Schnabel, höchstens einmal pro Angriff. */
  peck() {
    if (this.hasPecked || this.getGapToCharacter() >= ENDBOSS_PECK_REACH) return;
    this.hasPecked = true;
    this.world.hurtCharacter(this.settings.peckDamage, this);
  }


  /** Beendet den Angriff und startet die Pause bis zum nächsten. */
  finishAttack() {
    this.lastAttackTime = new Date().getTime();
    this.setState('walk');
  }
}
