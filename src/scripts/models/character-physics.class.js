/** Handles gravity, platforms and knockback of Pepe. */
class CharacterPhysics extends CharacterBase {
  /** Height of the feet before the last gravity step (see isFallingOn). */
  previousFeetY = 0;


  /**
   * Applies the gravity and jump speed of the chapter (see CHAPTER_PHYSICS).
   * @param {number} chapterIndex - The chapter from 0.
   */
  applyChapterPhysics(chapterIndex) {
    const physics = CHAPTER_PHYSICS[chapterIndex] || CHAPTER_PHYSICS[0];
    this.acceleration = physics.gravity;
    this.jumpSpeed = physics.jumpSpeed;
  }


  /** Applies the gravity and lands Pepe on a platform or on the ground. */
  applyGravity() {
    setStoppableInterval(() => {
      if (!this.isAboveGround() && this.speedY <= 0) return;
      this.previousFeetY = this.getFeetY();
      this.positionY -= this.speedY;
      this.speedY -= this.acceleration;
      this.landOnPlatform(this.previousFeetY);
      this.landOnGround();
    }, GRAVITY_INTERVAL);
  }


  /**
   * Keeps Pepe above the ground line. Coming from a platform, his height no longer fits the 2.5 steps of the gravity.
   */
  landOnGround() {
    if (this.positionY > this.groundY) {
      this.positionY = this.groundY;
      this.speedY = 0;
    }
  }


  /**
   * Checks whether Pepe is in the air (neither on the ground nor on a platform).
   * @returns {boolean} True in the air.
   */
  isAboveGround() {
    if (this.isStandingOnPlatform()) return false;
    return this.positionY < this.groundY;
  }


  /**
   * Returns the height of the feet (bottom edge of the hitbox).
   * @returns {number} The y position in px.
   */
  getFeetY() {
    return this.positionY + this.height - this.offset.bottom;
  }


  /**
   * Checks whether Pepe falls onto an enemy from above. If the feet were already below the top edge of the enemy
   * before the last step, Pepe only touched it from the side.
   * @param {MovableObjects} target - The enemy below.
   * @returns {boolean} True if Pepe lands on the enemy from above.
   */
  isFallingOn(target) {
    if (this.speedY >= 0 || !this.isAboveGround() || !this.isColliding(target)) return false;
    const targetTop = target.positionY + target.offset.top;
    return this.previousFeetY <= targetTop + STOMP_TOLERANCE;
  }


  /**
   * Lands on the platform whose top edge was crossed by the feet from top to bottom in this step.
   * @param {number} feetBefore - The height of the feet before the gravity step.
   */
  landOnPlatform(feetBefore) {
    const feetNow = this.getFeetY();
    if (!this.world || feetNow <= feetBefore) return;
    const platform = this.world.level.platforms.find(
      platform => this.isOverPlatform(platform) && feetBefore <= platform.positionY && feetNow >= platform.positionY
    );
    if (!platform) return;
    this.positionY = platform.positionY - (this.height - this.offset.bottom);
    this.speedY = 0;
    this.currentPlatform = platform;
    this.boostPlatform = null;
  }


  /**
   * Allows the next jump as soon as the feet are above the top edge of a platform that Pepe jumps through from below.
   * This works once per platform until he stands somewhere again.
   * @returns {boolean}
   */
  canJumpFromPassedPlatform() {
    const platform = this.world.level.platforms.find(
      platform => platform !== this.boostPlatform && this.isOverPlatform(platform) && this.isJustAbove(platform)
    );
    if (!platform) return false;
    this.boostPlatform = platform;
    return true;
  }


  /**
   * Checks whether the feet are just above the top edge (PLATFORM_JUMP_WINDOW at most).
   * @param {Platform} platform - The platform.
   * @returns {boolean} True if the next jump is allowed.
   */
  isJustAbove(platform) {
    const feet = this.getFeetY();
    return feet <= platform.positionY && feet >= platform.positionY - PLATFORM_JUMP_WINDOW;
  }


  /**
   * Checks whether Pepe stands exactly on the top edge and has not walked off the platform.
   * @returns {boolean} True on a platform.
   */
  isStandingOnPlatform() {
    const platform = this.currentPlatform;
    if (!platform) return false;
    const isOnTop = this.getFeetY() === platform.positionY && this.isOverPlatform(platform);
    if (!isOnTop && this.speedY <= 0) this.currentPlatform = null;
    return isOnTop;
  }


  /**
   * Checks whether Pepe is horizontally above a platform.
   * @param {Platform} platform - The platform.
   * @returns {boolean} True if the hitbox is horizontally above the platform.
   */
  isOverPlatform(platform) {
    const left = this.positionX + this.offset.left;
    const right = this.positionX + this.width - this.offset.right;
    return (
      right > platform.positionX + PLATFORM_EDGE_INSET &&
      left < platform.positionX + platform.width - PLATFORM_EDGE_INSET
    );
  }


  /**
   * Pushes Pepe away from the enemy and slightly upwards after a hit.
   * @param {number} [sourceX] - The center of the source, without it Pepe is pushed against his viewing direction.
   */
  knockBack(sourceX) {
    const direction = this.getKnockbackDirection(sourceX);
    this.knockbackSpeedX = direction * CHARACTER_KNOCKBACK_SPEED_X;
    this.knockbackDirection = direction;
    this.knockbackTime = new Date().getTime();
    if (!this.isAboveGround()) {
      this.speedY = CHARACTER_KNOCKBACK_SPEED_Y;
    }
  }


  /**
   * Determines the direction of the knockback: away from the source, otherwise against the viewing direction.
   * @param {number} [sourceX] - The center of the source.
   * @returns {number} -1 to the left, 1 to the right.
   */
  getKnockbackDirection(sourceX) {
    if (sourceX === undefined) return this.otherDirection ? 1 : -1;
    const centerX = this.positionX + this.width / 2;
    return centerX < sourceX ? -1 : 1;
  }


  /**
   * Checks whether a direction is blocked. Shortly after a hit Pepe can not walk back to the enemy, only away from
   * it.
   * @param {number} direction - The desired direction (-1 left, 1 right).
   * @returns {boolean} True if this direction is currently blocked.
   */
  isMoveLocked(direction) {
    return this.isRecoveringFromHit() && direction === -this.knockbackDirection;
  }


  /**
   * Checks whether Pepe is still recovering from a hit.
   * @returns {boolean} True shortly after a hit, then Pepe can not stomp enemies either.
   */
  isRecoveringFromHit() {
    return new Date().getTime() - this.knockbackTime < CHARACTER_KNOCKBACK_LOCK;
  }


  /** Moves Pepe with the knockback, slows him down and keeps him inside the level. */
  updateKnockback() {
    const level = this.world.level;
    this.positionX = Math.min(Math.max(this.positionX + this.knockbackSpeedX, level.levelStartX), level.levelEndX);
    const speed = Math.max(0, Math.abs(this.knockbackSpeedX) - CHARACTER_KNOCKBACK_FRICTION);
    this.knockbackSpeedX = Math.sign(this.knockbackSpeedX) * speed;
  }
}
