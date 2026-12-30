/** Minimum distance between two chilis when they are placed (1.5 widths). */
const THROWABLE_MIN_DISTANCE = 90;
const THROWABLE_GROUND_IMAGE = 'assets/pixart/imgs/throwable/ground/ground.png';


/** Represents a chili that lies on the ground, gets collected and thrown. */
class ThrowableObject extends MovableObject {
  width = 60;
  height = 60;
  positionY = 390;
  offset = {
    top: 25,
    left: 5,
    right: 5,
    bottom: 5
  };
  /** Throw settings. */

  /** Pixels per frame forwards. */
  throwSpeedX = 7.5;
  /** Initial upward speed. */
  throwSpeedY = 12.5;
  /** The chili is pulled down by this value per frame. */
  gravity = 0.8;
  /** Height at which the chili hits the ground. */
  groundY = 390;
  /** Speed of the rotation and the splash. */
  animationFps = 15;
  /** Size of the splash animation. */
  splashSize = 120;
  /** The splash reaches this far (share of the height) above the point of impact. */
  splashAnchorY = 0.75;
  /** Hitbox margin of the flying chili. */
  flightOffset = 10;
  /** Hitbox margin of the splash. */
  splashOffset = 15;
  rotationImages = [
    'assets/pixart/imgs/throwable/rotation/rotation_1.png',
    'assets/pixart/imgs/throwable/rotation/rotation_2.png',
    'assets/pixart/imgs/throwable/rotation/rotation_3.png',
    'assets/pixart/imgs/throwable/rotation/rotation_4.png'
  ];
  splashImages = [
    'assets/pixart/imgs/throwable/splash/splash_1.png',
    'assets/pixart/imgs/throwable/splash/splash_2.png',
    'assets/pixart/imgs/throwable/splash/splash_3.png',
    'assets/pixart/imgs/throwable/splash/splash_4.png',
    'assets/pixart/imgs/throwable/splash/splash_5.png',
    'assets/pixart/imgs/throwable/splash/splash_6.png'
  ];
  isFlying = false;
  isSplashing = false;
  isFinished = false;
  splashFrame = 0;
  hitEnemies = [];
  flightIntervalId;
  animationIntervalId;


  /**
   * Creates a chili on the ground that looks like the selected weapon.
   * @param {number} x - The left edge.
   * @param {number} [y] - The top edge.
   */
  constructor(x, y = 390) {
    super();
    this.positionX = x;
    this.positionY = y;
    this.setWeapon(getEquippedItem('weapon'));
  }


  /**
   * Loads the images of the weapon selected in the shop: its own image (throwImg) or the images from its folder.
   * @param {Object} weapon - The entry from SHOP_WEAPONS.
   */
  setWeapon(weapon) {
    const toWeapon = path => weaponAsset(path, weapon);
    this.loadImage(weapon.throwImg || toWeapon(THROWABLE_GROUND_IMAGE));
    this.rotationImages = weapon.throwImg ? [weapon.throwImg] : this.rotationImages.map(toWeapon);
    this.splashImages = this.splashImages.map(toWeapon);
  }


  /**
   * Throws the chili forwards.
   * @param {boolean} throwLeft - True for a throw to the left.
   */
  throw(throwLeft) {
    this.loadImages(this.rotationImages);
    this.loadImages(this.splashImages);
    this.img = this.imageCache[this.rotationImages[0]];
    this.otherDirection = throwLeft;
    this.setOffset(this.flightOffset);
    this.speedY = this.throwSpeedY;
    this.isFlying = true;
    this.flightIntervalId = setStoppableInterval(() => this.updateFlight(), FRAME_INTERVAL);
    this.animationIntervalId = setStoppableInterval(() => this.updateAnimation(), SECOND / this.animationFps);
  }


  /** Moves the chili along its curve, it bursts on the ground. */
  updateFlight() {
    if (!this.isFlying) return;
    const direction = this.otherDirection ? -1 : 1;
    this.positionX += this.throwSpeedX * direction;
    this.positionY -= this.speedY;
    this.speedY -= this.gravity;

    if (this.positionY >= this.groundY) {
      this.positionY = this.groundY;
      this.startSplash();
    }
  }


  /** Starts the splash, the center stays in the same place. */
  startSplash() {
    this.isFlying = false;
    this.isSplashing = true;
    soundManager.play('splash');
    clearInterval(this.flightIntervalId);
    const centerX = this.positionX + this.width / 2;
    const bottomY = this.positionY + this.height;
    this.width = this.splashSize;
    this.height = this.splashSize;
    this.positionX = centerX - this.width / 2;
    this.positionY = bottomY - this.height * this.splashAnchorY;
    this.setOffset(this.splashOffset);
  }


  /**
   * Sets the hitbox margin on all sides.
   * @param {number} size - The distance in px.
   */
  setOffset(size) {
    this.offset = { top: size, left: size, right: size, bottom: size };
  }


  /**
   * Checks whether the chili hits an enemy. Every enemy is only hit once.
   * @param {MovableObject} enemy - The enemy.
   * @returns {boolean} True on a hit.
   */
  canHit(enemy) {
    const isActive = this.isFlying || this.isSplashing;
    return isActive && !this.hitEnemies.includes(enemy) && this.isColliding(enemy);
  }


  /**
   * Hits an enemy: the chili bursts and removes one hp.
   * @param {MovableObject} enemy - The enemy.
   */
  hitEnemy(enemy) {
    if (this.isFlying) {
      this.startSplash();
    }
    this.hitEnemies.push(enemy);
    enemy.hit(1);
  }


  /** Shows the next image: rotation in the air, then bursting. */
  updateAnimation() {
    if (this.isFlying) {
      this.playAnimation(this.rotationImages);
    } else if (this.isSplashing) {
      this.playSplashAnimation();
    }
  }


  /** Shows the next image of the splash and ends the animation after the last one. */
  playSplashAnimation() {
    if (this.splashFrame < this.splashImages.length) {
      this.img = this.imageCache[this.splashImages[this.splashFrame]];
      this.splashFrame++;
    } else {
      this.isSplashing = false;
      this.isFinished = true;
      clearInterval(this.animationIntervalId);
    }
  }


  /**
   * Places chilis randomly with the minimum distance THROWABLE_MIN_DISTANCE.
   * @param {number} amount - The number of chickens.
   * @param {number} minX - The left limit.
   * @param {number} maxX - The right limit.
   * @returns {ThrowableObject[]} The new chilis.
   */
  static spawnRandom(amount, minX, maxX) {
    const freeSpace = maxX - minX - (amount - 1) * THROWABLE_MIN_DISTANCE;
    const offsets = [];
    for (let i = 0; i < amount; i++) {
      offsets.push(Math.random() * freeSpace);
    }
    offsets.sort((a, b) => a - b);
    return offsets.map((offset, i) => new ThrowableObject(minX + offset + i * THROWABLE_MIN_DISTANCE));
  }
}
