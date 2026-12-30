/** Pepe, die Spielfigur: Steuerung und Animationen. */
class Character extends CharacterPhysics {
  /** Lädt den ausgewählten Skin und startet Schwerkraft und Animation. */
  constructor() {
    super();
    this.applySkin(getEquippedItem('character'));
    this.loadImage(this.characterImgs[0]);
    this.loadAnimations();
    this.applyStyleScale();
    this.applyGravity();
    this.animate();
  }


  /**
   * Springt mit der Sprungkraft des Kapitels. Bei gehaltener Taste läuft das mehrmals, bis die Schwerkraft greift,
   * der Sound soll dabei nur einmal starten.
   */
  jump() {
    if (this.speedY !== this.jumpSpeed) soundManager.play('jump');
    this.speedY = this.jumpSpeed;
  }


  /** Startet die beiden Intervalle für Bewegung und Animation. */
  animate() {
    setStoppableInterval(() => this.updateMovement(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), ANIMATION_INTERVAL);
  }


  /** Ein Bewegungsschritt: Rückstoß oder Steuerung, danach folgt die Kamera. */
  updateMovement() {
    if (this.isDead()) return;
    if (this.isActive()) this.wakeUp();
    if (this.knockbackSpeedX !== 0) {
      this.updateKnockback();
    } else {
      this.handleWalkInput();
      this.handleJumpInput();
    }
    this.world.cameraX = -this.positionX + CAMERA_OFFSET_X;
  }


  /** Läuft nach links oder rechts, solange die Taste gedrückt und die Richtung nicht gesperrt ist. */
  handleWalkInput() {
    const { keyboard, level } = this.world;
    if (keyboard.left && this.positionX > level.levelStartX && !this.isMoveLocked(-1)) {
      this.moveLeft();
      this.otherDirection = true;
    }
    if (keyboard.right && level.levelEndX > this.positionX && !this.isMoveLocked(1)) {
      this.moveRight();
      this.otherDirection = false;
    }
  }


  /**
   * Springt vom Boden, von einer Plattform oder direkt nach dem Durchspringen einer Plattform.
   * Ein neuer Sprung aus dem Stand macht den Anschlusssprung wieder möglich.
   */
  handleJumpInput() {
    if (!this.world.keyboard.up && !this.world.keyboard.space) return;
    if (!this.isAboveGround()) {
      this.boostPlatform = null;
      this.jump();
    } else if (this.canJumpFromPassedPlatform()) {
      this.jump();
    }
  }


  /** Zeigt die Animation zum aktuellen Zustand, nach der Tod-Animation ist das Spiel vorbei. */
  updateAnimation() {
    if (this.isDeadAnimationFinished()) {
      gameOver();
    } else if (this.isDead()) {
      this.playDeadAnimation();
    } else if (this.isHurt()) {
      this.playAnimation(this.characterImgsHurt);
    } else {
      this.playMovementAnimation();
    }
  }


  /** Springen, Laufen, Schlafen oder Stehen. */
  playMovementAnimation() {
    if (this.isAboveGround()) {
      this.playAnimation(this.characterImgsJump);
    } else if (this.world.keyboard.right || this.world.keyboard.left) {
      this.playAnimation(this.characterImgs);
    } else if (this.isSleeping()) {
      this.playSleepAnimation();
    } else {
      this.playAnimation(this.characterImgsIdle);
    }
  }
}
