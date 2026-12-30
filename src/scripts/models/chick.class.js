/** Chicks are much faster than chickens (0.15 - 0.65). */
const CHICK_MIN_SPEED = 1.38;
/** Results in 1.38 - 2.07. */
const CHICK_SPEED_RANGE = 0.69;
/** The flattened chick stays on the ground for this long (ms). */
const CHICK_SQUASH_DURATION = 600;
/** Jump speed of a hop: about 55 px high, about 0.5 s in the air. */
const CHICK_HOP_SPEED = 15;
/** Pause between two hops in ms. */
const CHICK_HOP_MIN_DELAY = 1200;
/** Random extra time, so that the rhythm can not be learned. */
const CHICK_HOP_RANDOM_DELAY = 2000;
/** The chick jumps this close to the cactus and lands with the same distance behind it. */
const CHICK_CACTUS_LEAP_GAP = 60;
/** Jump over the cactus like the chickens: about 135 px high. */
const CHICK_LEAP_SPEED_Y = 25;
/** Number of frames (60 fps) in the air. */
const CHICK_LEAP_FRAMES = 48;
/** This close to a cactus the chick stops hopping randomly, otherwise it would land inside. */
const CHICK_NO_HOP_DISTANCE = 150;


/** Represents a chick: a small, fast enemy that hops now and then. */
class Chick extends MovableObject {
  walkImages = [
    'assets/pixart/imgs/enemies/chick/walk/1.png',
    'assets/pixart/imgs/enemies/chick/walk/2.png',
    'assets/pixart/imgs/enemies/chick/walk/3.png',
    'assets/pixart/imgs/enemies/chick/walk/4.png',
    'assets/pixart/imgs/enemies/chick/walk/5.png',
    'assets/pixart/imgs/enemies/chick/walk/6.png'
  ];
  deadImage = 'assets/pixart/imgs/enemies/chick/dead/1.png';
  explodeImages = [
    'assets/pixart/imgs/enemies/chick/explode/1.png',
    'assets/pixart/imgs/enemies/chick/explode/2.png',
    'assets/pixart/imgs/enemies/chick/explode/3.png',
    'assets/pixart/imgs/enemies/chick/explode/4.png',
    'assets/pixart/imgs/enemies/chick/explode/5.png',
    'assets/pixart/imgs/enemies/chick/explode/6.png'
  ];
  hp = 1;
  /** Defeated by a stomp. */
  isSquashed = false;
  /** Defeated by a chili. */
  isExploding = false;
  nextHopTime = 0;
  /** Currently jumping over a cactus. */
  isLeaping = false;
  leapSpeedX = 0;
  /** Set by World.setWorld (cacti of the level). */
  world;
  /** The chick only fills the lower half of the 128 px image. */
  offset = {
    top: 56,
    left: 26,
    right: 26,
    bottom: 0
  };


  /**
   * Creates a chick on the ground.
   * @param {number} x - The starting position.
   * @param {number} speedFactor - The speed factor of the level (1 = base speed).
   */
  constructor(x, speedFactor = 1) {
    super().loadImage('assets/pixart/imgs/enemies/chick/walk/1.png');
    this.positionX = x;
    this.loadImages(this.walkImages);
    this.loadImages([this.deadImage]);
    this.loadImages(this.explodeImages);
    this.speed = (CHICK_MIN_SPEED + Math.random() * CHICK_SPEED_RANGE) * speedFactor;
    this.planNextHop();
    this.applyGravity();
    this.animate();
  }


  /** Starts the two intervals for movement and animation. */
  animate() {
    setStoppableInterval(() => this.updateMovement(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), FAST_ANIMATION_INTERVAL);
  }


  /**
   * Runs one movement step. During the grace period the next hop is postponed, otherwise all chicks would hop at the
   * same time afterwards.
   */
  updateMovement() {
    if (this.isDefeated()) return;
    if (this.isWaitingForPlayer()) {
      this.planNextHop();
    } else if (this.isLeaping) {
      this.updateLeap();
    } else {
      this.walk();
    }
  }


  /** Walks to the left, jumps over cacti and hops randomly in between. */
  walk() {
    const cactus = this.findCactusAhead();
    if (cactus && cactus.gap < CHICK_CACTUS_LEAP_GAP && this.isOnGround()) {
      this.leapOver(cactus);
      return;
    }
    this.moveLeft();
    const isCactusClose = cactus && cactus.gap < CHICK_NO_HOP_DISTANCE;
    if (this.canHop() && !isCactusClose) this.hop();
  }


  /** Shows the animation of the current state. */
  updateAnimation() {
    if (this.isExploding) {
      this.playOnce(this.explodeImages, () => (this.hp = 0));
    } else if (this.isWaitingForPlayer() && !this.isSquashed) {
      this.img = this.imageCache[this.walkImages[0]];
    } else if (!this.isSquashed) {
      this.playAnimation(this.walkImages);
    }
  }


  /**
   * Checks whether the chick waits for the player. During the grace period after the spawn it stands still.
   * @returns {boolean} True during the grace period.
   */
  isWaitingForPlayer() {
    return !this.world.canEnemiesAttack();
  }


  /**
   * Checks whether the chick can hop: only from the ground and after the random pause.
   * @returns {boolean} True if it can hop.
   */
  canHop() {
    return this.isOnGround() && new Date().getTime() >= this.nextHopTime;
  }


  /**
   * Checks whether the chick has landed.
   * @returns {boolean} True on the ground.
   */
  isOnGround() {
    return !this.isAboveGround() && this.speedY <= 0;
  }


  /**
   * Finds the next cactus in walking direction.
   * @returns {{cactus: Cactus, gap: number}|null} The next cactus to the left of the chick.
   */
  findCactusAhead() {
    if (!this.world) return null;
    return Cactus.findLeft(this.world.level.obstacles, this.positionX + this.offset.left);
  }


  /**
   * Jumps over the cactus and lands with the same distance behind it.
   * @param {{cactus: Cactus, gap: number}} ahead - The cactus and the gap to it.
   */
  leapOver(ahead) {
    const width = this.width - this.offset.left - this.offset.right;
    const cactusWidth = ahead.cactus.getHitboxRight() - ahead.cactus.getHitboxLeft();
    this.isLeaping = true;
    this.leapSpeedX = (2 * ahead.gap + cactusWidth + width) / CHICK_LEAP_FRAMES;
    this.speedY = CHICK_LEAP_SPEED_Y;
  }


  /** Moves the chick through the jump, it has landed as soon as the gravity puts it back on the ground. */
  updateLeap() {
    if (this.isOnGround()) {
      this.isLeaping = false;
      this.planNextHop();
      return;
    }
    this.positionX -= this.leapSpeedX;
  }


  /** Makes a small hop. The chick keeps moving in the air, so the right moment for a stomp varies. */
  hop() {
    this.speedY = CHICK_HOP_SPEED;
    this.planNextHop();
  }


  /** Sets a random time for the next hop. */
  planNextHop() {
    this.nextHopTime = new Date().getTime() + CHICK_HOP_MIN_DELAY + Math.random() * CHICK_HOP_RANDOM_DELAY;
  }


  /**
   * Checks whether the character is falling onto the chick from above.
   * @param {Character} character - The player character.
   * @returns {boolean} True if the chick gets squashed.
   */
  canBeStompedBy(character) {
    return !this.isDefeated() && character.isFallingOn(this);
  }


  /**
   * Checks whether the chick is harmless. Defeated chicks no longer hurt.
   * @returns {boolean} True if it is defeated.
   */
  isHarmless() {
    return this.isDefeated();
  }


  /**
   * Checks whether the chick was stomped or hit by a chili.
   * @returns {boolean} True if it is defeated.
   */
  isDefeated() {
    return this.isSquashed || this.isExploding;
  }


  /** Handles a chili hit: the chick explodes. */
  hit() {
    if (this.isDefeated()) return;
    soundManager.play('chickHit');
    this.isExploding = true;
    this.onceFrame = 0;
  }


  /** Squashes the chick. It stays flat for a moment and is then removed. */
  stomp() {
    soundManager.play('chickHit');
    this.isSquashed = true;
    this.img = this.imageCache[this.deadImage];
    setTimeout(() => (this.hp = 0), CHICK_SQUASH_DURATION);
  }


  /**
   * Places chicks randomly between minX and maxX.
   * @param {number} amount - The number of chicks.
   * @param {number} minX - The left limit.
   * @param {number} maxX - The right limit.
   * @param {number} [speedFactor] - The speed factor of the level (1 = base speed).
   * @returns {Chick[]} The new chicks.
   */
  static spawnRandom(amount, minX, maxX, speedFactor = 1) {
    const chicks = [];
    for (let i = 0; i < amount; i++) {
      chicks.push(new Chick(minX + Math.random() * (maxX - minX), speedFactor));
    }
    return chicks;
  }
}
