/** Represents Pepe, the player character, with his controls and animations. */
class Character extends CharacterPhysics {
  /** Loads the selected skin and starts the gravity and the animation. */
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
   * Jumps with the jump speed of the chapter. While the key is held down, this runs several times until the gravity
   * takes effect, but the sound only starts once.
   */
  jump() {
    if (this.speedY !== this.jumpSpeed) soundManager.play('jump');
    this.speedY = this.jumpSpeed;
  }


  /** Starts the two intervals for movement and animation. */
  animate() {
    setStoppableInterval(() => this.updateMovement(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), ANIMATION_INTERVAL);
  }


  /** Runs one movement step: knockback or controls, then the camera follows. */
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


  /** Walks to the left or right while the key is pressed and the direction is not blocked. */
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
   * Jumps from the ground, from a platform or right after jumping through a platform. A new jump from standing allows
   * the follow-up jump again.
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


  /** Shows the animation of the current state. The game is over after the death animation. */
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


  /** Shows the animation for jumping, walking, sleeping or standing. */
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
