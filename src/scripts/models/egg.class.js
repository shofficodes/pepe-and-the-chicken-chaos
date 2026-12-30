/** Initial upward speed. */
const EGG_SPEED_Y = 9;
/** The egg is pulled down by this value per frame. */
const EGG_GRAVITY = 0.6;
/** Limits of the throwing speed, so that eggs fly neither too short nor too far. */
const EGG_MIN_SPEED_X = 3;
const EGG_MAX_SPEED_X = 9;
/** Egg of the endboss, smaller throwers (HunterChicken) pass their own size. */
const EGG_DEFAULT_SIZE = 56;
/** Bottom edge of an egg on the ground (same as the chilis). */
const EGG_GROUND_BOTTOM = 450;


/** Represents an egg that enemies throw or drop. */
class Egg extends MovableObject {
  width = 56;
  height = 56;
  /** The bottom edge is on the ground then (same as the chilis). */
  groundY = 394;
  splashSize = 112;
  offset = {
    top: 12,
    left: 12,
    right: 12,
    bottom: 8
  };
  rotationImages = [
    'assets/pixart/imgs/enemies/endboss/egg/rotation/1.png',
    'assets/pixart/imgs/enemies/endboss/egg/rotation/2.png',
    'assets/pixart/imgs/enemies/endboss/egg/rotation/3.png',
    'assets/pixart/imgs/enemies/endboss/egg/rotation/4.png'
  ];
  splashImages = [
    'assets/pixart/imgs/enemies/endboss/egg/splash/1.png',
    'assets/pixart/imgs/enemies/endboss/egg/splash/2.png',
    'assets/pixart/imgs/enemies/endboss/egg/splash/3.png',
    'assets/pixart/imgs/enemies/endboss/egg/splash/4.png',
    'assets/pixart/imgs/enemies/endboss/egg/splash/5.png'
  ];
  isFlying = true;
  isFinished = false;
  /** Set by the endboss when throwing. */
  damage;
  speedX;
  flightIntervalId;
  animationIntervalId;


  /**
   * Throws an egg in a curve to a target position.
   * @param {number} x - The starting position (left).
   * @param {number} y - The starting position (top).
   * @param {number} targetX - The position where the egg should land (center of the character at the time of the throw).
   * @param {number} damage - The damage of a hit (increases per chapter, see ENDBOSS_CHAPTER_SETTINGS).
   * @param {number} size - The width and height in px (hitbox and splash grow with it).
   * @param {number} speedY - The initial upward speed (0 = drop, e.g. by the vulture).
   */
  constructor(x, y, targetX, damage, size = EGG_DEFAULT_SIZE, speedY = EGG_SPEED_Y) {
    super().loadImage('assets/pixart/imgs/enemies/endboss/egg/rotation/1.png');
    this.loadImages(this.rotationImages);
    this.loadImages(this.splashImages);
    this.setSize(size);
    this.positionX = x;
    this.positionY = y;
    this.damage = damage;
    this.speedY = speedY;
    this.speedX = this.aimAt(targetX);
    this.flightIntervalId = setStoppableInterval(() => this.updateFlight(), FRAME_INTERVAL);
    this.animationIntervalId = setStoppableInterval(() => this.updateAnimation(), FAST_ANIMATION_INTERVAL);
  }


  /**
   * Adjusts the image, hitbox, splash and landing height to the size.
   * @param {number} size - The width and height in px.
   */
  setSize(size) {
    const scale = size / EGG_DEFAULT_SIZE;
    this.width = size;
    this.height = size;
    this.splashSize = size * 2;
    this.groundY = EGG_GROUND_BOTTOM - size;
    for (const side of Object.keys(this.offset)) {
      this.offset[side] *= scale;
    }
  }


  /**
   * Calculates the forward speed with which the egg lands on the ground at targetX. Dropped eggs without upward speed
   * may also fall straight down.
   * @param {number} targetX - The target on the x axis.
   * @returns {number} The pixels per frame (negative = to the left).
   */
  aimAt(targetX) {
    const fallHeight = this.groundY - this.positionY;
    const frames = (this.speedY + Math.sqrt(this.speedY ** 2 + 2 * EGG_GRAVITY * fallHeight)) / EGG_GRAVITY;
    const distance = targetX - (this.positionX + this.width / 2);
    const minSpeed = this.speedY > 0 ? EGG_MIN_SPEED_X : 0;
    const speed = Math.min(EGG_MAX_SPEED_X, Math.max(minSpeed, Math.abs(distance) / frames));
    return Math.sign(distance) * speed;
  }


  /** Moves the egg along its curve, it bursts on the ground. */
  updateFlight() {
    this.positionX += this.speedX;
    this.positionY -= this.speedY;
    this.speedY -= EGG_GRAVITY;
    if (this.positionY >= this.groundY) {
      this.positionY = this.groundY;
      this.splash();
    }
  }


  /** Lets the egg burst on the ground or on the character. The larger image is anchored at the bottom center. */
  splash() {
    if (!this.isFlying) return;
    this.isFlying = false;
    clearInterval(this.flightIntervalId);
    const centerX = this.positionX + this.width / 2;
    const bottomY = this.positionY + this.height;
    this.width = this.splashSize;
    this.height = this.splashSize;
    this.positionX = centerX - this.width / 2;
    this.positionY = bottomY - this.height;
    this.onceFrame = 0;
  }


  /** Shows the next image: rotation in the air, then bursting. */
  updateAnimation() {
    if (this.isFlying) {
      this.playAnimation(this.rotationImages);
    } else {
      this.playOnce(this.splashImages, () => this.finish());
    }
  }


  /** Marks the egg as finished, so that the world removes it. */
  finish() {
    this.isFinished = true;
    clearInterval(this.animationIntervalId);
  }


  /**
   * Checks whether the egg hits the character.
   * @param {Character} character - The character.
   * @returns {boolean} True if the flying egg hits the character.
   */
  hits(character) {
    return this.isFlying && character.isColliding(this);
  }
}
