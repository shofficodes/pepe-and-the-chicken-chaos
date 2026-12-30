/** Represents a special coin, one per level. */
class MasterCoin extends MovableObjects {
  /** MasterCoin settings. */

  /** Normal size (slightly larger than a coin). */
  size = 60;
  /** Size at the peak of the pop-up. */
  popScale = 1.6;
  /** Duration of the pop-up in ms. */
  popDuration = 400;
  /** Share of the time in which the coin grows, afterwards it shrinks. */
  popPeak = 0.6;
  /** Speed of the rotation. */
  animationFps = 10;
  /** Speed of the collect animation. */
  collectFps = 15;
  offset = {
    top: 8,
    left: 8,
    right: 8,
    bottom: 8
  };
  /** Half a screen width in front of the character. */
  static SPAWN_DISTANCE = 360;
  /** At least 3 coin widths away from the endboss. */
  static BOSS_DISTANCE = 3 * Coin.WIDTH;
  static SIZE = 60;
  /** Platforms closer to the character do not count. */
  static PLATFORM_MIN_DISTANCE = 200;
  /** On a platform: distance to the top edge. */
  static PLATFORM_GAP = 14;
  spinImages = [
    'assets/pixart/imgs/coin_complete/spin/coin_1.png',
    'assets/pixart/imgs/coin_complete/spin/coin_2.png',
    'assets/pixart/imgs/coin_complete/spin/coin_3.png',
    'assets/pixart/imgs/coin_complete/spin/coin_4.png',
    'assets/pixart/imgs/coin_complete/spin/coin_5.png',
    'assets/pixart/imgs/coin_complete/spin/coin_6.png'
  ];
  collectImages = [
    'assets/pixart/imgs/coin/collect/collect_1.png',
    'assets/pixart/imgs/coin/collect/collect_2.png',
    'assets/pixart/imgs/coin/collect/collect_3.png',
    'assets/pixart/imgs/coin/collect/collect_4.png',
    'assets/pixart/imgs/coin/collect/collect_5.png'
  ];
  popTime = 0;
  popIntervalId;
  spinIntervalId;
  collectIntervalId;
  isCollected = false;
  isFinished = false;
  collectFrame = 0;


  /**
   * Creates the MasterCoin. Its center stays fixed, so that it grows from the middle.
   * @param {number} x - The left edge at normal size.
   * @param {number} [y] - The top edge at normal size.
   */
  constructor(x, y = 300) {
    super().loadImage(this.spinImages[0]);
    this.loadImages(this.spinImages);
    this.loadImages(this.collectImages);
    this.centerX = x + this.size / 2;
    this.centerY = y + this.size / 2;
    this.setSize(0);
    this.animate();
  }


  /** Rotates the MasterCoin and lets it pop up. */
  animate() {
    this.spinIntervalId = setStoppableInterval(() => this.playAnimation(this.spinImages), SECOND / this.animationFps);
    this.popIntervalId = setStoppableInterval(() => this.updatePop(), FRAME_INTERVAL);
  }


  /** Lets the coin grow from 0 to popScale and back to its normal size. */
  updatePop() {
    this.popTime += FRAME_INTERVAL;
    const progress = Math.min(this.popTime / this.popDuration, 1);
    this.setSize(this.size * this.getPopScale(progress));
    if (progress === 1) clearInterval(this.popIntervalId);
  }


  /**
   * Calculates the size during the pop-up: grow until popPeak, then shrink to the normal size.
   * @param {number} progress - The progress from 0 to 1.
   * @returns {number} The size factor (1 = normal).
   */
  getPopScale(progress) {
    if (progress < this.popPeak) return (progress / this.popPeak) * this.popScale;
    const shrinkProgress = (progress - this.popPeak) / (1 - this.popPeak);
    return this.popScale - shrinkProgress * (this.popScale - 1);
  }


  /**
   * Checks whether the character collects the MasterCoin.
   * @param {Character} character - The player character.
   * @returns {boolean} True on contact.
   */
  canBeCollectedBy(character) {
    return !this.isCollected && character.isColliding(this);
  }


  /** Stops the rotation and the pop-up and plays the collect animation once. */
  collect() {
    this.isCollected = true;
    clearInterval(this.spinIntervalId);
    clearInterval(this.popIntervalId);
    this.setSize(this.size);
    this.collectIntervalId = setStoppableInterval(() => this.playCollectAnimation(), SECOND / this.collectFps);
  }


  /** Shows the next image of the collect animation and ends it after the last one. */
  playCollectAnimation() {
    if (this.collectFrame < this.collectImages.length) {
      this.img = this.imageCache[this.collectImages[this.collectFrame]];
      this.collectFrame++;
    } else {
      this.isFinished = true;
      clearInterval(this.collectIntervalId);
    }
  }


  /**
   * Changes the size, the center stays in the same place.
   * @param {number} size - The size in px.
   */
  setSize(size) {
    this.width = size;
    this.height = size;
    this.positionX = this.centerX - size / 2;
    this.positionY = this.centerY - size / 2;
  }


  /**
   * Calculates the position: half a screen width in front of the character, but never closer than BOSS_DISTANCE to
   * the endboss.
   * @param {number} characterX - The position of the character.
   * @param {number} endbossX - The position of the endboss.
   * @returns {number} The x position in px.
   */
  static spawnX(characterX, endbossX) {
    return Math.min(characterX + MasterCoin.SPAWN_DISTANCE, MasterCoin.getMaxX(endbossX));
  }


  /**
   * Finds a spot on a platform that is on the screen in front of the character and in front of the endboss.
   * @param {number} characterX - The position of the character.
   * @param {number} endbossX - The position of the endboss.
   * @param {Platform[]} platforms - The platforms of the level.
   * @returns {{x: number, y: number} | null} The position above the platform or null if none fits.
   */
  static findPlatformSpot(characterX, endbossX, platforms) {
    const maxX = MasterCoin.getMaxX(endbossX);
    const platform = platforms.find(function (platform) {
      const distance = platform.positionX + platform.width / 2 - characterX;
      const isInSight = distance > MasterCoin.PLATFORM_MIN_DISTANCE && distance < MasterCoin.SPAWN_DISTANCE * 2;
      return isInSight && distance + characterX < maxX;
    });
    if (!platform) return null;
    return {
      x: platform.positionX + platform.width / 2 - MasterCoin.SIZE / 2,
      y: platform.positionY - MasterCoin.PLATFORM_GAP - MasterCoin.SIZE
    };
  }


  /**
   * Picks a random point that triggers the spawn, so that the coin always appears at full SPAWN_DISTANCE in front of
   * the character and still in front of the endboss.
   * @param {number} minX - The left limit.
   * @param {number} endbossX - The position of the endboss.
   * @returns {number} The x position in px.
   */
  static randomTriggerX(minX, endbossX) {
    const maxX = MasterCoin.getMaxX(endbossX) - MasterCoin.SPAWN_DISTANCE;
    return minX + Math.random() * (maxX - minX);
  }


  /**
   * Calculates how far to the right the MasterCoin can be.
   * @param {number} endbossX - The position of the endboss.
   * @returns {number} The last possible left edge, BOSS_DISTANCE in front of the endboss.
   */
  static getMaxX(endbossX) {
    return endbossX - MasterCoin.BOSS_DISTANCE - MasterCoin.SIZE;
  }
}
