/** Base class for everything that moves: hp, collision and animations. */
class MovableObjects extends DrawableObject {
  speed = 0.15;
  otherDirection = false;
  hp = 100;
  offset = {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0
  };
  /** Current frame of an animation that is played once. */
  onceFrame = 0;
  speedY = 0;
  acceleration = 2.5;
  /** The upward speed. */
  jumpSpeed = 30;


  /**
   * Checks whether the hitboxes of two objects touch.
   * @param {DrawableObject} other - The other object.
   * @returns {boolean} True if they overlap.
   */
  isColliding(other) {
    return (
      this.positionX + this.width - this.offset.right > other.positionX + other.offset.left &&
      this.positionY + this.height - this.offset.bottom > other.positionY + other.offset.top &&
      this.positionX + this.offset.left < other.positionX + other.width - other.offset.right &&
      this.positionY + this.offset.top < other.positionY + other.height - other.offset.bottom
    );
  }


  /**
   * Plays an animation exactly once and calls onFinished afterwards.
   * @param {string[]} images - The images of the animation.
   * @param {Function} onFinished - The function that is called after the last image.
   */
  playOnce(images, onFinished) {
    if (this.onceFrame < images.length) {
      this.img = this.imageCache[images[this.onceFrame]];
      this.onceFrame++;
    } else {
      onFinished();
    }
  }


  /**
   * Shows the next image of an animation that repeats endlessly.
   * @param {string[]} images - The images of the animation.
   */
  playAnimation(images) {
    const i = this.currentImage % images.length;
    this.img = this.imageCache[images[i]];
    this.currentImage++;
  }


  /** Lets the object fall while it is in the air or jumping upwards. */
  applyGravity() {
    setStoppableInterval(() => {
      if (this.isAboveGround() || this.speedY > 0) {
        this.positionY -= this.speedY;
        this.speedY -= this.acceleration;
      }
    }, GRAVITY_INTERVAL);
  }


  /**
   * Checks whether the object is in the air.
   * @returns {boolean} True if the object is above the ground line.
   */
  isAboveGround() {
    return this.positionY < GROUND_Y;
  }


  /** Moves the object one step in its viewing direction (otherDirection = true: to the right). */
  moveInDirection() {
    if (this.otherDirection) {
      this.moveRight();
    } else {
      this.moveLeft();
    }
  }


  /** Moves the object one step to the left. */
  moveLeft() {
    this.positionX -= this.speed;
  }


  /** Moves the object one step to the right. */
  moveRight() {
    this.positionX += this.speed;
  }


  /** Jumps upwards. */
  jump() {
    this.speedY = this.jumpSpeed;
  }


  /**
   * Reduces the hp, down to 0 at most.
   * @param {number} [damage] - The hp to remove.
   */
  hit(damage = 10) {
    this.hp -= damage;
    if (this.hp < 0) {
      this.hp = 0;
    } else {
      this.lastHit = new Date().getTime();
    }
  }


  /**
   * Checks whether there are no hp left.
   * @returns {boolean} True at 0 hp.
   */
  isDead() {
    return this.hp === 0;
  }


  /**
   * Checks whether the object has left the level on the left side.
   * @returns {boolean} True if it is no longer visible.
   */
  hasLeftLevel() {
    return this.positionX + this.width < 0;
  }


  /**
   * Checks whether the enemy can be stomped. By default enemies can not, chickens and chicks override this.
   * @param {Character} character - The player character.
   * @returns {boolean} True if the enemy gets stomped.
   */
  canBeStompedBy(character) {
    return false;
  }


  /**
   * Checks whether contact is harmless (enemies override this).
   * @returns {boolean} True if the enemy does not hurt.
   */
  isHarmless() {
    return false;
  }


  /**
   * Checks whether the object was hit a moment ago.
   * @returns {boolean} True shortly after a hit (HURT_DURATION).
   */
  isHurt() {
    return new Date().getTime() - this.lastHit < HURT_DURATION;
  }
}
