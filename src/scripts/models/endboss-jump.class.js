/** Sprungangriff und Ausweichen des Endbosses. */
class EndbossJump extends EndbossBase {
  /**
   * Prüft, ob der Character auf mittlerer Distanz ist und die Abklingzeit des Sprungangriffs vorbei ist.
   * @returns {boolean} true, wenn der Endboss auf den Character springen soll
   */
  canJumpAttack() {
    const isCooledDown = new Date().getTime() - this.lastJumpTime > this.settings.jumpCooldown;
    const gap = this.getGapToCharacter();
    const isInRange = gap >= ENDBOSS_JUMP_MIN_RANGE && gap < ENDBOSS_JUMP_RANGE;
    return isCooledDown && isInRange && !this.world.character.isDead();
  }


  /**
   * Weicht einer fliegenden Chili mit einem Sprung nach hinten aus (nicht immer, mit Abklingzeit).
   * @returns {boolean} true, wenn der Endboss ausweichen soll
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
   * @param {ThrowableObject} chili - eine geworfene Chili
   * @returns {boolean} true, wenn sie fliegt, auf den Endboss zukommt und nah genug ist
   */
  isChiliIncoming(chili) {
    const chiliX = chili.positionX + chili.width / 2;
    const distance = this.getCenterX(this) - chiliX;
    const isMovingTowards = chili.otherDirection ? distance < 0 : distance > 0;
    const gap = Math.abs(distance) - (this.width - this.offset.left - this.offset.right) / 2;
    return chili.isFlying && isMovingTowards && gap < ENDBOSS_DODGE_DISTANCE;
  }


  /**
   * @param {string} type - 'attack' (auf den Character) oder 'dodge' (nach hinten weg)
   */
  startJump(type) {
    this.jumpType = type;
    this.jumpPhase = 'crouch';
    this.setState('jump');
  }


  /**
   * Nach dem In-die-Knie-Gehen: abspringen, beim Angriff gezielt auf die Stelle, an der der Character gerade steht.
   */
  launch() {
    this.jumpPhase = 'air';
    this.speedY = ENDBOSS_JUMP_SPEED;
    this.jumpSpeedX = -ENDBOSS_DODGE_SPEED_X;
    this.jumpTargetX = this.getCenterX(this.world.character);
    this.lastJumpTime = new Date().getTime();
  }


  /**
   * Lenkt den Sprungangriff in jedem Frame: Er landet mit der Vorderkante auf der Stelle, an der der Character
   * beim Absprung stand. Läuft der Character auf ihn zu (unter ihm durch), korrigiert er nach hinten.
   * Weglaufen funktioniert also, Unterlaufen nicht.
   * @returns {number} Pixel pro Frame, positiv = nach vorne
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
   * @returns {number} Frames bis zur Landung (aus Höhe, Geschwindigkeit und Schwerkraft)
   */
  getFramesUntilLanding() {
    const height = ENDBOSS_GROUND_Y - this.positionY;
    return Math.max(1, (this.speedY + Math.sqrt(this.speedY ** 2 + 2 * ENDBOSS_GRAVITY * height)) / ENDBOSS_GRAVITY);
  }


  /** Flug: steigt, fällt und fliegt dabei nach vorne (Angriff) oder nach hinten (Ausweichen); beim Aufkommen beginnt die Landung */
  updateJump() {
    if (this.jumpPhase !== 'air') return;
    if (this.jumpType === 'attack') this.jumpSpeedX = this.getJumpSpeedX();
    this.positionX += this.otherDirection ? this.jumpSpeedX : -this.jumpSpeedX;
    this.stayInTerritory();
    if (this.fall()) {
      this.land();
    }
  }


  /** Landung nach einem Angriff: steht der Character am Boden unter ihm, wird er zerquetscht (springt er rechtzeitig, passiert nichts) */
  land() {
    this.jumpPhase = 'land';
    this.onceFrame = 0;
    const character = this.world.character;
    if (this.jumpType === 'attack' && !character.isAboveGround() && character.isColliding(this)) {
      this.world.hurtCharacter(this.settings.jumpDamage, this);
    }
  }


  /**
   * Wählt das Sprungbild passend zur Phase und zur Flugrichtung (steigen, oben, fallen).
   */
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
   * Wählt das Bild für den Flug.
   * @returns {string} Pfad des Bildes: steigen, oben oder fallen
   */
  getJumpAirImage() {
    const [risingImage, topImage, fallingImage] = this.jumpAirImages;
    if (this.speedY > ENDBOSS_JUMP_TOP_SPEED) return risingImage;
    if (this.speedY < -ENDBOSS_JUMP_TOP_SPEED) return fallingImage;
    return topImage;
  }
}
