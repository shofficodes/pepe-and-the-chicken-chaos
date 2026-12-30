/** Represents a coin to collect. */
class Coin extends MovableObjects {
  width = 50;
  height = 50;
  /** Coin settings. */

  /** Speed of the rotation. */
  animationFps = 10;
  /**
   * Pepe (hitbox from y=359 when standing) only reaches coins from y≈316 on while walking and up to y≈120 while
   * jumping.
   */

  /** Jump coins: highest position. */
  static JUMP_MIN_Y = 200;
  /** Jump coins: lowest position, safely above the head of Pepe. */
  static JUMP_MAX_Y = 290;
  /** Ground coins: can be collected while walking. */
  static GROUND_MIN_Y = 330;
  /** Just above the ground. */
  static GROUND_MAX_Y = 390;
  /** Maximum number of coins per level that need no jump. */
  static MAX_GROUND_COINS = 3;
  static WIDTH = 50;
  static HEIGHT = 50;
  /** Coins on platforms float this far above the top edge (can be collected while standing). */
  static PLATFORM_GAP = 14;
  /** Speed of the collect animation. */
  collectFps = 15;
  offset = {
    top: 6,
    left: 6,
    right: 6,
    bottom: 6
  };
  spinImages = [
    'assets/pixart/imgs/coin/spin/coin_1.png',
    'assets/pixart/imgs/coin/spin/coin_2.png',
    'assets/pixart/imgs/coin/spin/coin_3.png',
    'assets/pixart/imgs/coin/spin/coin_4.png',
    'assets/pixart/imgs/coin/spin/coin_5.png',
    'assets/pixart/imgs/coin/spin/coin_6.png'
  ];
  collectImages = [
    'assets/pixart/imgs/coin/collect/collect_1.png',
    'assets/pixart/imgs/coin/collect/collect_2.png',
    'assets/pixart/imgs/coin/collect/collect_3.png',
    'assets/pixart/imgs/coin/collect/collect_4.png',
    'assets/pixart/imgs/coin/collect/collect_5.png'
  ];
  isCollected = false;
  isFinished = false;
  collectFrame = 0;
  spinIntervalId;
  collectIntervalId;


  /**
   * Creates a coin.
   * @param {number} x - The left edge.
   * @param {boolean} isGroundCoin - True if it is reachable while walking instead of only by jumping.
   * @param {number} [y] - The fixed height (e.g. on a platform), otherwise random.
   */
  constructor(x, isGroundCoin = false, y = null) {
    super().loadImage(this.spinImages[0]);
    this.positionX = x;
    this.positionY = y ?? Coin.randomY(isGroundCoin);
    this.loadImages(this.spinImages);
    this.loadImages(this.collectImages);
    this.animate();
  }


  /**
   * Picks a random height.
   * @param {boolean} isGroundCoin - True if it is reachable while walking instead of only by jumping.
   * @returns {number} The positionY of the coin.
   */
  static randomY(isGroundCoin) {
    if (isGroundCoin) return Coin.randomBetween(Coin.GROUND_MIN_Y, Coin.GROUND_MAX_Y);
    return Coin.randomBetween(Coin.JUMP_MIN_Y, Coin.JUMP_MAX_Y);
  }


  /** Rotates the coin. */
  animate() {
    this.spinIntervalId = setStoppableInterval(() => this.playAnimation(this.spinImages), SECOND / this.animationFps);
  }


  /**
   * Checks whether the character collects the coin.
   * @param {Character} character - The player character.
   * @returns {boolean} True on contact.
   */
  canBeCollectedBy(character) {
    return !this.isCollected && character.isColliding(this);
  }


  /** Stops the rotation and plays the collect animation once. */
  collect() {
    this.isCollected = true;
    clearInterval(this.spinIntervalId);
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
   * Picks a random number between two limits.
   * @param {number} min - The lower limit.
   * @param {number} max - The upper limit.
   * @returns {number} The random number.
   */
  static randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }


  /**
   * Picks up to MAX_GROUND_COINS random coins that are reachable while walking. All others need a jump.
   * @param {number} amount - The number of chickens.
   * @returns {number[]} The indices in the row of coins.
   */
  static pickGroundCoinIndexes(amount) {
    const indexes = [...Array(amount).keys()].sort(() => Math.random() - RANDOM_SORT_OFFSET);
    return indexes.slice(0, Math.min(Coin.MAX_GROUND_COINS, amount));
  }


  /**
   * Places the coins randomly with at least one coin width between them.
   * @param {number} amount - The number of chickens.
   * @param {number} minX - The left limit.
   * @param {number} maxX - The right limit.
   * @returns {Coin[]} The new coins.
   */
  static spawnRandom(amount, minX, maxX) {
    const minDistance = Coin.WIDTH * 2;
    const freeSpace = maxX - minX - (amount - 1) * minDistance - Coin.WIDTH;
    const offsets = [];
    for (let i = 0; i < amount; i++) {
      offsets.push(Math.random() * freeSpace);
    }
    offsets.sort((a, b) => a - b);
    const groundCoins = Coin.pickGroundCoinIndexes(amount);
    return offsets.map((offset, i) => new Coin(minX + offset + i * minDistance, groundCoins.includes(i)));
  }


  /**
   * Places one coin each centered above randomly chosen platforms as a reward for the risk.
   * @param {Platform[]} platforms - The platforms of the level.
   * @param {number} amount - The maximum number (never more than platforms).
   * @returns {Coin[]}
   */
  static spawnOnPlatforms(platforms, amount) {
    const chosen = [...platforms].sort(() => Math.random() - RANDOM_SORT_OFFSET).slice(0, amount);
    return chosen.map(function (platform) {
      const x = platform.positionX + platform.width / 2 - Coin.WIDTH / 2;
      return new Coin(x, false, Coin.getYOnPlatform(platform));
    });
  }


  /**
   * Lifts random coins that would be inside a platform onto the platform.
   * @param {Coin[]} coins - The coins.
   * @param {Platform[]} platforms - The platforms of the level.
   */
  static moveOutOfPlatforms(coins, platforms) {
    for (const coin of coins) {
      const platform = platforms.find(platform => coin.isInsidePlatform(platform));
      if (platform) coin.positionY = Coin.getYOnPlatform(platform);
    }
  }


  /**
   * Checks whether the coin is inside the platform or right above it.
   * @param {Platform} platform - The platform.
   * @returns {boolean} True if it has to be moved.
   */
  isInsidePlatform(platform) {
    const overlapsX =
      this.positionX + Coin.WIDTH > platform.positionX && this.positionX < platform.positionX + platform.width;
    const isBelowTop = this.positionY > Coin.getYOnPlatform(platform);
    return overlapsX && isBelowTop && this.positionY < platform.positionY + platform.height;
  }


  /**
   * Calculates the height of a coin above a platform.
   * @param {Platform} platform - The platform.
   * @returns {number} The positionY of the coin.
   */
  static getYOnPlatform(platform) {
    return platform.positionY - Coin.PLATFORM_GAP - Coin.HEIGHT;
  }
}
