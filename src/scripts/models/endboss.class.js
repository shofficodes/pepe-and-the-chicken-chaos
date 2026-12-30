/** Represents the endboss and decides what it does next. */
class Endboss extends EndbossAttack {
  /**
   * Increases the chapter values for the boss in the last level of the chapter.
   * @param {Object} settings - The values from ENDBOSS_CHAPTER_SETTINGS.
   * @returns {Object} The new, stronger values (the original stays unchanged).
   */
  static boostForFinale(settings) {
    const boost = ENDBOSS_FINALE_BOOST;
    return {
      walkSpeed: settings.walkSpeed * boost,
      attackCooldown: Math.round(settings.attackCooldown / boost),
      throwCooldown: Math.round(settings.throwCooldown / boost),
      jumpCooldown: Math.round(settings.jumpCooldown / boost),
      dodgeChance: Math.min(settings.dodgeChance + ENDBOSS_FINALE_DODGE_BONUS, ENDBOSS_MAX_DODGE_CHANCE),
      peckDamage: Math.round(settings.peckDamage * boost),
      eggDamage: Math.round(settings.eggDamage * boost),
      jumpDamage: Math.round(settings.jumpDamage * boost)
    };
  }


  /**
   * Adjusts the walking speed and the pauses to the difficulty. The damage is handled by World with the damage
   * factor.
   * @param {Object} settings - The chapter values, already increased in the final.
   * @param {number} speedFactor - The speed factor of the difficulty (1 = normal).
   * @returns {Object} The new values (the original stays unchanged).
   */
  static scaleForDifficulty(settings, speedFactor) {
    return {
      ...settings,
      walkSpeed: settings.walkSpeed * speedFactor,
      attackCooldown: Math.round(settings.attackCooldown / speedFactor),
      throwCooldown: Math.round(settings.throwCooldown / speedFactor),
      jumpCooldown: Math.round(settings.jumpCooldown / speedFactor)
    };
  }


  /**
   * Creates the endboss with the values of its chapter.
   * @param {number} x - The starting position (left edge of the hitbox).
   * @param {number} chapterIndex - The chapter from 0, it defines speed, pauses and damage.
   * @param {boolean} isFinale - True for the last level of the chapter with a stronger boss.
   * @param {number} [speedFactor] - The speed factor of the difficulty (1 = normal).
   */
  constructor(x, chapterIndex = 0, isFinale = false, speedFactor = 1) {
    super().loadImage(this.walkImages[0]);
    this.settings = Endboss.createSettings(chapterIndex, isFinale, speedFactor);
    this.positionX = x - ENDBOSS_FRAME_PADDING;
    this.homeX = this.getBodyLeft();
    this.loadAnimations();
    this.animate();
  }


  /**
   * Combines the values of the chapter, stronger in the final and adjusted to the difficulty.
   * @param {number} chapterIndex - The chapter from 0.
   * @param {boolean} isFinale - True for the last level of the chapter.
   * @param {number} speedFactor - The speed factor of the difficulty (1 = normal).
   * @returns {Object} The values as in ENDBOSS_CHAPTER_SETTINGS.
   */
  static createSettings(chapterIndex, isFinale, speedFactor) {
    const chapterSettings = ENDBOSS_CHAPTER_SETTINGS[chapterIndex];
    const settings = isFinale ? Endboss.boostForFinale(chapterSettings) : chapterSettings;
    return Endboss.scaleForDifficulty(settings, speedFactor);
  }


  /** Starts the behavior and the animation. */
  animate() {
    setStoppableInterval(() => this.updateBehavior(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), ANIMATION_INTERVAL);
  }


  /**
   * Decides what the endboss does next. If it was hit in the air, it falls to the ground during the hurt or death
   * animation.
   */
  updateBehavior() {
    if (this.state !== 'jump' && this.positionY < ENDBOSS_GROUND_Y) this.fall();
    const behaviors = {
      idle: () => this.watchForCharacter(),
      walk: () => this.walkTowardsCharacter(),
      return: () => this.returnHome(),
      attack: () => this.updateAttack(),
      throw: () => this.updateThrow(),
      jump: () => this.updateJump()
    };
    behaviors[this.state]?.();
  }


  /** Waits at the starting point until the character is in sight and then raises the alarm. */
  watchForCharacter() {
    if (!this.seesCharacter()) return;
    this.setState('alert');
    soundManager.play('endbossAlert');
  }


  /**
   * Turns to the character and walks towards him. The boss attacks when it is close enough and returns to its
   * starting point when the character leaves the territory.
   */
  walkTowardsCharacter() {
    const characterX = this.getCenterX(this.world.character);
    if (characterX < this.getTerritoryLeft()) {
      this.setState('return');
      return;
    }
    this.faceRight(characterX > this.getCenterX(this));
    if (this.getGapToCharacter() < 0) {
      this.backOff();
    } else if (!this.startNextAction()) {
      this.approachCharacter();
    }
  }


  /** Walks towards the character until the boss is right in front of him. */
  approachCharacter() {
    if (this.getGapToCharacter() < ENDBOSS_STOP_GAP) return;
    this.speed = this.settings.walkSpeed;
    this.moveInDirection();
    this.stayInTerritory();
  }


  /**
   * Starts the first possible action: dodge, peck, jump attack or throw an egg.
   * @returns {boolean} True if an action was started.
   */
  startNextAction() {
    if (this.canDodge()) {
      this.startJump('dodge');
    } else if (this.canAttack()) {
      this.startAttack();
    } else if (this.canJumpAttack()) {
      this.startJump('attack');
    } else if (this.canThrow()) {
      this.startThrow();
    } else {
      return false;
    }
    return true;
  }


  /** Steps back quickly if the boss stands inside the character, e.g. after a jump attack, to avoid permanent damage. */
  backOff() {
    this.speed = ENDBOSS_CHARGE_SPEED;
    this.otherDirection ? this.moveLeft() : this.moveRight();
    this.stayInTerritory();
  }


  /**
   * Returns quickly to the starting point. There the boss looks to the left again and waits until the character is in
   * sight.
   */
  returnHome() {
    const distance = this.homeX - this.getBodyLeft();
    this.faceRight(distance > 0);
    if (Math.abs(distance) <= ENDBOSS_RETURN_SPEED) {
      this.positionX += distance;
      this.faceRight(false);
      this.setState('idle');
      return;
    }
    this.speed = ENDBOSS_RETURN_SPEED;
    this.moveInDirection();
  }


  /**
   * Handles a chili hit: reduces the hp and plays the hurt animation. The last hit starts the death animation, hp
   * drops to 0 afterwards, so that the boss stays visible until the end.
   * @param {number} damage - The hp to remove.
   */
  hit(damage) {
    if (this.isInvulnerable()) return;
    if (this.hp - damage <= 0) {
      this.setState('dead');
      soundManager.play('endbossDead');
      return;
    }
    super.hit(damage);
    this.setState('hurt');
    soundManager.play('endbossHurt');
  }


  /** Keeps the last death frame for a moment, then removes the endboss and triggers the win. */
  scheduleRemove() {
    if (this.isRemoveScheduled) return;
    this.isRemoveScheduled = true;
    setTimeout(() => (this.hp = 0), ENDBOSS_CORPSE_TIME);
  }


  /** Shows the animation of the current state, in the state idle the boss stands still. */
  updateAnimation() {
    const animations = {
      dead: () => this.playOnce(this.deadImages, () => this.scheduleRemove()),
      alert: () => this.playOnce(this.alertImages, () => this.setState('walk')),
      attack: () => this.playOnce(this.attackImages, () => this.finishAttack()),
      throw: () => this.playOnce(this.throwImages, () => this.finishThrow()),
      jump: () => this.playJumpAnimation(),
      hurt: () => this.playOnce(this.hurtImages, () => this.setState('walk')),
      walk: () => this.playAnimation(this.walkImages),
      return: () => this.playAnimation(this.walkImages),
      idle: () => (this.img = this.imageCache[this.walkImages[0]])
    };
    animations[this.state]();
  }
}
