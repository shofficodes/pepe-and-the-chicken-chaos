/** Pepe has to be this close (horizontally) before the hunter throws. */
const HUNTER_THROW_RANGE = 450;
/** Pause between two throws in ms (divided by the level speed). */
const HUNTER_THROW_COOLDOWN = 2500;
/** Random extra time, so that several hunters do not throw in sync. */
const HUNTER_THROW_COOLDOWN_RANDOM = 1000;
/** The egg leaves the wing in frame 4 of the throw animation. */
const HUNTER_RELEASE_FRAME = 4;
const HUNTER_EGG_SIZE = 36;
const HUNTER_EGG_DAMAGE = 10;
/** Starting point of the egg: distance to the image edge and to the top edge. */
const HUNTER_WING_INSET = 20;
const HUNTER_WING_OFFSET_Y = 40;


/**
 * Represents a chicken in a hunter outfit. It patrols on platforms and throws eggs at Pepe. It is defeated like a
 * chicken: two stomps or one chili.
 */
class HunterChicken extends Chicken {
  chickenImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/walk/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/3.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/4.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/5.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/6.png'
  ];
  throwImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/throw/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/3.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/4.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/5.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/6.png'
  ];
  hurtImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/hurt/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/hurt/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/hurt/3.png'
  ];
  explodeImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/explode/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/3.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/4.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/5.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/6.png'
  ];
  deadImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/dead/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/dead/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/dead/3.png',
    'assets/pixart/imgs/enemies/hunter_chicken/dead/4.png'
  ];
  isThrowing = false;
  hasReleasedEgg = false;
  nextThrowTime = 0;
  throwCooldown;


  /**
   * Loads the images here, because the fields of this class are only set after super().
   * @param {number} x - The starting position.
   * @param {number} speedFactor - The speed factor of the level (also throws more often).
   */
  constructor(x, speedFactor = 1) {
    super(x, speedFactor);
    this.loadImage(this.chickenImages[0]);
    this.loadAnimations();
    this.loadImages(this.throwImages);
    this.throwCooldown = HUNTER_THROW_COOLDOWN / speedFactor;
  }


  /** Runs one movement step: walks like a chicken, but stops and throws within range. */
  updateMovement() {
    if (this.isTakingHit || this.isDefeated()) return;
    if (this.canStartThrow()) this.startThrow();
    if (this.isThrowing) return;
    if (this.platform) {
      this.patrol();
    } else {
      this.moveLeft();
    }
  }


  /** Walks like a chicken, but stops within range and throws. */
  animate() {
    setStoppableInterval(() => {
      if (this.isTakingHit || this.isDefeated()) return;
      if (this.canStartThrow()) this.startThrow();
      if (this.isThrowing) return;
      if (this.platform) {
        this.patrol();
      } else {
        this.moveLeft();
      }
    }, FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), ANIMATION_INTERVAL);
  }


  /**
   * Checks whether the hunter can throw an egg: Pepe is alive and close enough and the pause is over.
   * @returns {boolean} True if it can throw.
   */
  canStartThrow() {
    if (!this.world || this.isThrowing || this.world.isWon || !this.world.canEnemiesAttack()) return false;
    const character = this.world.character;
    if (character.isDead() || new Date().getTime() < this.nextThrowTime) return false;
    return Math.abs(this.getCharacterCenterX() - this.getCenterX()) <= HUNTER_THROW_RANGE;
  }


  /** Turns to Pepe and winds up (otherDirection = true: looks to the right). */
  startThrow() {
    this.otherDirection = this.getCharacterCenterX() > this.getCenterX();
    this.isThrowing = true;
    this.hasReleasedEgg = false;
    this.onceFrame = 0;
  }


  /** Shows the next image. While throwing, the egg is released in the matching image. */
  updateAnimation() {
    if (this.isThrowing && !this.isTakingHit && !this.isDefeated()) {
      this.playOnce(this.throwImages, () => this.finishThrow());
      if (this.onceFrame === HUNTER_RELEASE_FRAME && !this.hasReleasedEgg) this.releaseEgg();
    } else {
      if (this.isThrowing) this.cancelThrow();
      super.updateAnimation();
    }
  }


  /** Throws an egg from the height of the wing to the current center of Pepe. */
  releaseEgg() {
    this.hasReleasedEgg = true;
    const x = this.otherDirection
      ? this.positionX + this.width - HUNTER_WING_INSET
      : this.positionX + HUNTER_WING_INSET - HUNTER_EGG_SIZE;
    const y = this.positionY + HUNTER_WING_OFFSET_Y;
    this.world.eggs.push(new Egg(x, y, this.getCharacterCenterX(), HUNTER_EGG_DAMAGE, HUNTER_EGG_SIZE));
  }


  /** Ends the throw and sets the time of the next one. */
  finishThrow() {
    this.isThrowing = false;
    this.nextThrowTime = new Date().getTime() + this.throwCooldown + Math.random() * HUNTER_THROW_COOLDOWN_RANDOM;
  }


  /** Cancels the throw if the hunter gets hit while winding up, the pause starts anyway. */
  cancelThrow() {
    this.finishThrow();
    this.onceFrame = 0;
  }


  /**
   * Returns the center of the hunter.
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
}
