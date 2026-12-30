/** Flight altitude (top edge): below the status bars, can only be stomped from platforms. */
const VULTURE_MIN_Y = 90;
const VULTURE_MAX_Y = 120;
/** Speed in px per frame (times the level speed). */
const VULTURE_SPEED = 1.3;
/** Flight range to the left and right of the starting point. */
const VULTURE_PATROL_RANGE = 300;
/** Pepe is this close horizontally: drop an egg. */
const VULTURE_DROP_RANGE = 160;
/** Pause until the next egg in ms (divided by the level speed). */
const VULTURE_DROP_COOLDOWN = 3000;
/** Random extra time. */
const VULTURE_DROP_RANDOM = 1000;
/** The egg is released in frame 3 of the drop animation. */
const VULTURE_RELEASE_FRAME = 3;
const VULTURE_EGG_SIZE = 36;
const VULTURE_EGG_DAMAGE = 15;
/** Speed of the fall after a stomp. */
const VULTURE_FALL_ACCELERATION = 0.5;
/** The bottom edge is on the ground then. */
const VULTURE_GROUND_BOTTOM = 450;
/** Time on the ground in ms. */
const VULTURE_CORPSE_TIME = 600;
/** Time between two images in ms (10 per second). */
const VULTURE_ANIMATION_INTERVAL = SECOND / 10;


/**
 * Represents a vulture that circles above the level and drops eggs on Pepe. It is defeated by a chili or a stomp,
 * then it crashes.
 */
class Vulture extends MovableObject {
  /** 48 x 32 logical pixels, same scale as the chickens. */
  width = 150;
  height = 100;
  flyImages = [
    'assets/pixart/imgs/enemies/vulture/fly/1.png',
    'assets/pixart/imgs/enemies/vulture/fly/2.png',
    'assets/pixart/imgs/enemies/vulture/fly/3.png',
    'assets/pixart/imgs/enemies/vulture/fly/4.png',
    'assets/pixart/imgs/enemies/vulture/fly/5.png',
    'assets/pixart/imgs/enemies/vulture/fly/6.png'
  ];
  dropImages = [
    'assets/pixart/imgs/enemies/vulture/drop/1.png',
    'assets/pixart/imgs/enemies/vulture/drop/2.png',
    'assets/pixart/imgs/enemies/vulture/drop/3.png',
    'assets/pixart/imgs/enemies/vulture/drop/4.png'
  ];
  hurtImages = [
    'assets/pixart/imgs/enemies/vulture/hurt/1.png',
    'assets/pixart/imgs/enemies/vulture/hurt/2.png',
    'assets/pixart/imgs/enemies/vulture/hurt/3.png'
  ];
  deadImages = [
    'assets/pixart/imgs/enemies/vulture/dead/1.png',
    'assets/pixart/imgs/enemies/vulture/dead/2.png',
    'assets/pixart/imgs/enemies/vulture/dead/3.png',
    'assets/pixart/imgs/enemies/vulture/dead/4.png'
  ];
  explodeImages = [
    'assets/pixart/imgs/enemies/vulture/explode/1.png',
    'assets/pixart/imgs/enemies/vulture/explode/2.png',
    'assets/pixart/imgs/enemies/vulture/explode/3.png',
    'assets/pixart/imgs/enemies/vulture/explode/4.png',
    'assets/pixart/imgs/enemies/vulture/explode/5.png',
    'assets/pixart/imgs/enemies/vulture/explode/6.png'
  ];
  /** Hitbox only around the body and head, the wings do not count. */
  offset = {
    top: 31,
    left: 22,
    right: 16,
    bottom: 31
  };
  hp = 1;
  /** Set by World.setWorld (position of Pepe and the list of eggs). */
  world;
  homeX = 0;
  speedFactor = 1;
  isDropping = false;
  hasReleasedEgg = false;
  nextDropTime = 0;
  /** After a stomp: hurt animation, then crash animation. */
  isFalling = false;
  /** After a chili hit. */
  isExploding = false;
  isRemoveScheduled = false;


  /**
   * Creates a vulture above its territory.
   * @param {number} x - The starting point (center of the territory).
   * @param {number} speedFactor - The speed factor of the level (flies faster and throws more often).
   */
  constructor(x, speedFactor = 1) {
    super().loadImage('assets/pixart/imgs/enemies/vulture/fly/1.png');
    this.loadAnimations();
    this.positionX = x;
    this.homeX = x;
    this.positionY = VULTURE_MIN_Y + Math.random() * (VULTURE_MAX_Y - VULTURE_MIN_Y);
    this.speedFactor = speedFactor;
    this.speed = VULTURE_SPEED * speedFactor;
    this.otherDirection = Math.random() < START_RIGHT_CHANCE;
    this.planNextDrop();
    this.animate();
  }


  /** Preloads the images of all animations. */
  loadAnimations() {
    this.loadImages(this.flyImages);
    this.loadImages(this.dropImages);
    this.loadImages(this.hurtImages);
    this.loadImages(this.deadImages);
    this.loadImages(this.explodeImages);
  }


  /** Starts the movement and the animation. */
  animate() {
    setStoppableInterval(() => this.update(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), VULTURE_ANIMATION_INTERVAL);
  }


  /** Moves the vulture: it flies through its territory, drops eggs or crashes. */
  update() {
    if (this.isExploding) return;
    if (this.isFalling) {
      this.fall();
      return;
    }
    this.fly();
    if (this.canStartDrop()) this.startDrop();
  }


  /** Flies back and forth above the territory (otherDirection = true: to the right). */
  fly() {
    if (this.positionX <= this.homeX - VULTURE_PATROL_RANGE) this.otherDirection = true;
    if (this.positionX >= this.homeX + VULTURE_PATROL_RANGE) this.otherDirection = false;
    this.moveInDirection();
  }


  /**
   * Checks whether the vulture can drop an egg: Pepe is alive and close enough and the pause is over.
   * @returns {boolean} True if it can drop an egg.
   */
  canStartDrop() {
    if (!this.world || this.isDropping || this.world.isWon || !this.world.canEnemiesAttack()) return false;
    const character = this.world.character;
    if (character.isDead() || new Date().getTime() < this.nextDropTime) return false;
    return Math.abs(this.getCharacterCenterX() - this.getCenterX()) <= VULTURE_DROP_RANGE;
  }


  /** Starts to drop an egg. */
  startDrop() {
    this.isDropping = true;
    this.hasReleasedEgg = false;
    this.onceFrame = 0;
  }


  /** Drops an egg below the body, aimed at the current center of Pepe. */
  releaseEgg() {
    this.hasReleasedEgg = true;
    const x = this.getCenterX() - VULTURE_EGG_SIZE / 2;
    const y = this.positionY + this.height - this.offset.bottom;
    this.world.eggs.push(new Egg(x, y, this.getCharacterCenterX(), VULTURE_EGG_DAMAGE, VULTURE_EGG_SIZE, 0));
  }


  /** Ends the drop and plans the next one. */
  finishDrop() {
    this.isDropping = false;
    this.planNextDrop();
  }


  /** Sets the time of the next drop. */
  planNextDrop() {
    this.nextDropTime =
      new Date().getTime() + VULTURE_DROP_COOLDOWN / this.speedFactor + Math.random() * VULTURE_DROP_RANDOM;
  }


  /** Falls to the ground after a stomp, stays there for a moment and disappears. */
  fall() {
    if (this.positionY + this.height >= VULTURE_GROUND_BOTTOM) {
      this.positionY = VULTURE_GROUND_BOTTOM - this.height;
      this.scheduleRemove();
      return;
    }
    this.speedY += VULTURE_FALL_ACCELERATION;
    this.positionY += this.speedY;
  }


  /** Lets the crashed vulture disappear after a short time. */
  scheduleRemove() {
    if (this.isRemoveScheduled) return;
    this.isRemoveScheduled = true;
    setTimeout(() => (this.hp = 0), VULTURE_CORPSE_TIME);
  }


  /** Shows the next image: explosion, crash, drop or flight. */
  updateAnimation() {
    if (this.isExploding) {
      this.playOnce(this.explodeImages, () => (this.hp = 0));
    } else if (this.isFalling) {
      this.playFallAnimation();
    } else if (this.isDropping) {
      this.playOnce(this.dropImages, () => this.finishDrop());
      if (this.onceFrame === VULTURE_RELEASE_FRAME && !this.hasReleasedEgg) this.releaseEgg();
    } else {
      this.playAnimation(this.flyImages);
    }
  }


  /** Shows the hurt frames first, then the crash frames (the last one stays). */
  playFallAnimation() {
    const frames = [...this.hurtImages, ...this.deadImages];
    const i = Math.min(this.onceFrame, frames.length - 1);
    this.img = this.imageCache[frames[i]];
    this.onceFrame++;
  }


  /**
   * Checks whether the character falls onto the vulture.
   * @param {Character} character - The player character.
   * @returns {boolean} True if the vulture gets hit.
   */
  canBeStompedBy(character) {
    return !this.isDefeated() && character.isFallingOn(this);
  }


  /**
   * Checks whether contact is harmless.
   * @returns {boolean} True if it is defeated.
   */
  isHarmless() {
    return this.isDefeated();
  }


  /**
   * Checks whether the vulture is crashing or exploding.
   * @returns {boolean} True if it is defeated.
   */
  isDefeated() {
    return this.isFalling || this.isExploding;
  }


  /** Handles a stomp: the vulture crashes. */
  stomp() {
    if (this.isDefeated()) return;
    soundManager.play('vultureHit');
    this.isFalling = true;
    this.isDropping = false;
    this.speedY = 0;
    this.onceFrame = 0;
  }


  /** Handles a chili hit: the vulture explodes in the air. */
  hit() {
    if (this.isDefeated()) return;
    soundManager.play('vultureHit');
    this.isExploding = true;
    this.isDropping = false;
    this.onceFrame = 0;
  }


  /**
   * Returns the center of the vulture.
   * @returns {number} The x position in px.
   */
  getCenterX() {
    return this.positionX + this.width / 2;
  }


  /**
   * Returns the center of the character.
   * @returns {number} The x position in px.
   */
  getCharacterCenterX() {
    const character = this.world.character;
    return character.positionX + character.width / 2;
  }


  /**
   * Spreads vultures evenly across the area, each with its own territory.
   * @param {number} amount - The number of chickens.
   * @param {number} minX - The first possible starting point.
   * @param {number} maxX - The last possible starting point.
   * @param {number} speedFactor - The speed factor of the level.
   * @returns {Vulture[]}
   */
  static spawnRandom(amount, minX, maxX, speedFactor = 1) {
    const slot = (maxX - minX) / Math.max(amount, 1);
    return Array.from({ length: amount }, (_, i) => new Vulture(minX + i * slot + Math.random() * slot, speedFactor));
  }
}
