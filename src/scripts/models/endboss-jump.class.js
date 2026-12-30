/** Handles jump attacks and dodging of the endboss. */
class EndbossJump extends EndbossBase {
  /**
   * Checks whether the character is at medium distance and the cooldown of the jump attack is over.
   * @returns {boolean} True if the endboss should jump onto the character.
   */
  canJumpAttack() {
    const isCooledDown = new Date().getTime() - this.lastJumpTime > this.settings.jumpCooldown;
    const gap = this.getGapToCharacter();
    const isInRange = gap >= ENDBOSS_JUMP_MIN_RANGE && gap < ENDBOSS_JUMP_RANGE;
    return isCooledDown && isInRange && !this.world.character.isDead();
  }


  /**
   * Checks whether the endboss dodges a flying chili with a jump backwards (not every time, with a cooldown).
   * @returns {boolean} True if the endboss should dodge.
   */
  canDodge() {
    const isCooledDown = new Date().getTime() - this.lastJumpTime > ENDBOSS_DODGE_COOLDOWN;
    const chili = this.world.thrownObjects.find(
      thrownChili => this.isChiliIncoming(thrownChili) && !this.checkedChilis.includes(thrownChili)
    );
    if (!chili || !isCooledDown) return false;
    this.checkedChilis.push(chili);
    return Math.random() < this.settings.dodgeChance;
  }


  /**
   * Checks whether a chili is about to hit the endboss.
   * @param {ThrowableObject} chili - The thrown chili.
   * @returns {boolean} True if it is flying towards the endboss and close enough.
   */
  isChiliIncoming(chili) {
    const chiliX = chili.positionX + chili.width / 2;
    const distance = this.getCenterX(this) - chiliX;
    const isMovingTowards = chili.otherDirection ? distance < 0 : distance > 0;
    const gap = Math.abs(distance) - (this.width - this.offset.left - this.offset.right) / 2;
    return chili.isFlying && isMovingTowards && gap < ENDBOSS_DODGE_DISTANCE;
  }


  /**
   * Starts a jump with a crouch.
   * @param {string} type - Either 'attack' (onto the character) or 'dodge' (backwards).
   */
  startJump(type) {
    this.jumpType = type;
    this.jumpPhase = 'crouch';
    this.setState('jump');
  }


  /** Takes off after crouching. An attack is aimed at the current position of the character. */
  launch() {
    this.jumpPhase = 'air';
    this.speedY = ENDBOSS_JUMP_SPEED;
    this.jumpSpeedX = -ENDBOSS_DODGE_SPEED_X;
    this.jumpTargetX = this.getCenterX(this.world.character);
    this.lastJumpTime = new Date().getTime();
  }


  /**
   * Steers the jump attack in every frame. The front edge lands where the character stood at take-off. If the
   * character runs towards the boss, it corrects backwards. So running away works, running through below does not.
   * @returns {number} The pixels per frame, positive = forwards.
   */
  getJumpSpeedX() {
    const direction = this.otherDirection ? 1 : -1;
    const characterX = this.getCenterX(this.world.character);
    const targetX = direction * characterX < direction * this.jumpTargetX ? characterX : this.jumpTargetX;
    const frontX = this.otherDirection ? this.positionX + this.width - this.offset.right : this.getBodyLeft();
    const speedX = (direction * (targetX - frontX)) / this.getFramesUntilLanding();
    return Math.max(-ENDBOSS_JUMP_MAX_SPEED_X, Math.min(speedX, ENDBOSS_JUMP_MAX_SPEED_X));
  }


  /**
   * Calculates how long the boss stays in the air.
   * @returns {number} The frames until the landing (based on height, speed and gravity).
   */
  getFramesUntilLanding() {
    const height = ENDBOSS_GROUND_Y - this.positionY;
    return Math.max(1, (this.speedY + Math.sqrt(this.speedY ** 2 + 2 * ENDBOSS_GRAVITY * height)) / ENDBOSS_GRAVITY);
  }


  /**
   * Moves the boss through the air, forwards when attacking and backwards when dodging. The landing starts on the
   * ground.
   */
  updateJump() {
    if (this.jumpPhase !== 'air') return;
    if (this.jumpType === 'attack') this.jumpSpeedX = this.getJumpSpeedX();
    this.positionX += this.otherDirection ? this.jumpSpeedX : -this.jumpSpeedX;
    this.stayInTerritory();
    if (this.fall()) {
      this.land();
    }
  }


  /**
   * Lands after an attack. The character gets squashed if he is on the ground below, a jump at the right time avoids
   * it.
   */
  land() {
    this.jumpPhase = 'land';
    this.onceFrame = 0;
    const character = this.world.character;
    if (this.jumpType === 'attack' && !character.isAboveGround() && character.isColliding(this)) {
      this.world.hurtCharacter(this.settings.jumpDamage, this);
    }
  }


  /** Shows the jump image for the phase and the flight direction (rising, top, falling). */
  playJumpAnimation() {
    if (this.jumpPhase === 'crouch') {
      const crouchImages = this.jumpType === 'attack' ? this.jumpCrouchImages : this.dodgeCrouchImages;
      this.playOnce(crouchImages, () => this.launch());
    } else if (this.jumpPhase === 'land') {
      this.playOnce(this.jumpLandImages, () => this.setState('walk'));
    } else {
      this.img = this.imageCache[this.getJumpAirImage()];
    }
  }


  /**
   * Chooses the image for the flight.
   * @returns {string} The path of the image: rising, top or falling.
   */
  getJumpAirImage() {
    const [risingImage, topImage, fallingImage] = this.jumpAirImages;
    if (this.speedY > ENDBOSS_JUMP_TOP_SPEED) return risingImage;
    if (this.speedY < -ENDBOSS_JUMP_TOP_SPEED) return fallingImage;
    return topImage;
  }
}
