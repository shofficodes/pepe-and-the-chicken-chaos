/** Holds the images, state and position of the endboss. */
class EndbossBase extends MovableObjects {
  height = 250;
  /** Frames are 320x256 px, same aspect ratio as 250x250 for 256x256. */
  width = 312;
  positionY = 200;
  hp = ENDBOSS_HP;
  /** idle | alert | walk | return | attack | throw | jump | hurt | dead. */
  state = 'idle';
  /** Starting point (left edge of the hitbox) to which the boss returns. */
  homeX;
  /** Set by the world, so that the endboss sees the character. */
  world;
  offset = {
    top: 0,
    /** 8 px plus 47 px of empty left margin in the frame. */
    left: 55,
    /** Empty right margin in the frame. */
    right: 16,
    bottom: 0
  };
  walkImages = [
    'assets/pixart/imgs/enemies/endboss/walk/1.png',
    'assets/pixart/imgs/enemies/endboss/walk/2.png',
    'assets/pixart/imgs/enemies/endboss/walk/3.png',
    'assets/pixart/imgs/enemies/endboss/walk/4.png',
    'assets/pixart/imgs/enemies/endboss/walk/5.png',
    'assets/pixart/imgs/enemies/endboss/walk/6.png'
  ];
  /** Angry look: once completely, then turning red and steaming (frames 2-4) once more. */
  alertImages = [
    'assets/pixart/imgs/enemies/endboss/alert/1.png',
    'assets/pixart/imgs/enemies/endboss/alert/2.png',
    'assets/pixart/imgs/enemies/endboss/alert/3.png',
    'assets/pixart/imgs/enemies/endboss/alert/4.png',
    'assets/pixart/imgs/enemies/endboss/alert/2.png',
    'assets/pixart/imgs/enemies/endboss/alert/3.png',
    'assets/pixart/imgs/enemies/endboss/alert/4.png'
  ];
  /** Twice in a row: the boss is invulnerable for this long (about 0.7 s) after a hit. */
  hurtImages = [
    'assets/pixart/imgs/enemies/endboss/hurt/1.png',
    'assets/pixart/imgs/enemies/endboss/hurt/2.png',
    'assets/pixart/imgs/enemies/endboss/hurt/3.png',
    'assets/pixart/imgs/enemies/endboss/hurt/1.png',
    'assets/pixart/imgs/enemies/endboss/hurt/2.png',
    'assets/pixart/imgs/enemies/endboss/hurt/3.png'
  ];
  deadImages = [
    'assets/pixart/imgs/enemies/endboss/dead/1.png',
    'assets/pixart/imgs/enemies/endboss/dead/2.png',
    'assets/pixart/imgs/enemies/endboss/dead/3.png',
    'assets/pixart/imgs/enemies/endboss/dead/4.png',
    'assets/pixart/imgs/enemies/endboss/dead/5.png'
  ];
  isRemoveScheduled = false;
  /** Wind up (1-2), lunge (3), peck (4-5), straighten up (6). */
  attackImages = [
    'assets/pixart/imgs/enemies/endboss/attack/1.png',
    'assets/pixart/imgs/enemies/endboss/attack/2.png',
    'assets/pixart/imgs/enemies/endboss/attack/3.png',
    'assets/pixart/imgs/enemies/endboss/attack/4.png',
    'assets/pixart/imgs/enemies/endboss/attack/5.png',
    'assets/pixart/imgs/enemies/endboss/attack/6.png'
  ];
  lastAttackTime = 0;
  /** The beak hits only once per attack. */
  hasPecked = false;
  /** Puff up (1), lean back (2-3), throw the egg (4-5), straighten up (6). */
  throwImages = [
    'assets/pixart/imgs/enemies/endboss/throw/1.png',
    'assets/pixart/imgs/enemies/endboss/throw/2.png',
    'assets/pixart/imgs/enemies/endboss/throw/3.png',
    'assets/pixart/imgs/enemies/endboss/throw/4.png',
    'assets/pixart/imgs/enemies/endboss/throw/5.png',
    'assets/pixart/imgs/enemies/endboss/throw/6.png'
  ];
  lastThrowTime = 0;
  hasThrownEgg = false;
  /** Crouch as a warning before the jump attack. */
  jumpCrouchImages = ['assets/pixart/imgs/enemies/endboss/jump/1.png', 'assets/pixart/imgs/enemies/endboss/jump/2.png'];
  /** Only short when dodging, otherwise the chili is already there. */
  dodgeCrouchImages = ['assets/pixart/imgs/enemies/endboss/jump/2.png'];
  /** Rise, claws pulled in at the top, fall. */
  jumpAirImages = [
    'assets/pixart/imgs/enemies/endboss/jump/3.png',
    'assets/pixart/imgs/enemies/endboss/jump/4.png',
    'assets/pixart/imgs/enemies/endboss/jump/5.png'
  ];
  /** Landing with a dust cloud. */
  jumpLandImages = ['assets/pixart/imgs/enemies/endboss/jump/6.png', 'assets/pixart/imgs/enemies/endboss/jump/6.png'];
  /** crouch | air | land. */
  jumpPhase = 'crouch';
  /** attack (onto the character) | dodge (backwards). */
  jumpType = 'attack';
  /** Positive = forwards, negative = backwards. */
  jumpSpeedX = 0;
  /** Center of the character at take-off, the attack does not fly any further. */
  jumpTargetX = 0;
  lastJumpTime = 0;
  /** The chance to dodge is only rolled once per chili. */
  checkedChilis = [];
  /** Values of the current chapter (ENDBOSS_CHAPTER_SETTINGS), stronger in the final. */
  settings;


  /** Preloads the images of all animations. */
  loadAnimations() {
    this.loadImages(this.walkImages);
    this.loadImages(this.alertImages);
    this.loadImages(this.hurtImages);
    this.loadImages(this.deadImages);
    this.loadImages(this.attackImages);
    this.loadImages(this.throwImages);
    this.loadImages(this.jumpCrouchImages);
    this.loadImages(this.dodgeCrouchImages);
    this.loadImages(this.jumpAirImages);
    this.loadImages(this.jumpLandImages);
  }


  /**
   * Changes the state and starts its animation from the beginning.
   * @param {string} state - The new state, e.g. 'alert' or 'walk'.
   */
  setState(state) {
    if (this.state === state) return;
    this.state = state;
    this.onceFrame = 0;
    this.currentImage = 0;
  }


  /**
   * Returns the left edge of the body without the empty margin.
   * @returns {number} The left edge of the hitbox.
   */
  getBodyLeft() {
    return this.positionX + this.offset.left;
  }


  /**
   * Returns the left limit of the territory.
   * @returns {number} The left limit of the territory, the endboss does not walk any further.
   */
  getTerritoryLeft() {
    return this.homeX - ENDBOSS_TERRITORY;
  }


  /**
   * Returns the center of the hitbox on the x axis.
   * @param {MovableObjects} object - The character or the endboss.
   * @returns {number} The x position of the center of the hitbox.
   */
  getCenterX(object) {
    const hitboxWidth = object.width - object.offset.left - object.offset.right;
    return object.positionX + object.offset.left + hitboxWidth / 2;
  }


  /**
   * Calculates the distance between the front edge of the endboss and the hitbox of the character (negative =
   * overlapping).
   * @returns {number} The distance in pixels.
   */
  getGapToCharacter() {
    const character = this.world.character;
    const characterLeft = character.positionX + character.offset.left;
    const characterRight = character.positionX + character.width - character.offset.right;
    const bodyRight = this.positionX + this.width - this.offset.right;
    return this.otherDirection ? characterLeft - bodyRight : this.getBodyLeft() - characterRight;
  }


  /**
   * Turns the endboss to the right or left. The image is mirrored, so the left and right offsets are swapped and the
   * position is moved to keep the boss in place.
   * @param {boolean} right - True: looks to the right, false: looks to the left.
   */
  faceRight(right) {
    if (this.otherDirection === right) return;
    const { left, right: rightEdge } = this.offset;
    this.positionX += left - rightEdge;
    this.offset.left = rightEdge;
    this.offset.right = left;
    this.otherDirection = right;
  }


  /** Keeps the endboss inside its territory. */
  stayInTerritory() {
    this.positionX += Math.max(0, this.getTerritoryLeft() - this.getBodyLeft());
    this.positionX -= Math.max(0, this.getBodyLeft() - (this.homeX + ENDBOSS_TERRITORY_BACK));
  }


  /**
   * Applies the gravity to the endboss. It is positioned higher than the other objects, so it has its own ground
   * height.
   * @returns {boolean} True if it touches the ground in this frame.
   */
  fall() {
    this.positionY -= this.speedY;
    this.speedY -= ENDBOSS_GRAVITY;
    if (this.positionY < ENDBOSS_GROUND_Y) return false;
    this.positionY = ENDBOSS_GROUND_Y;
    this.speedY = 0;
    return true;
  }


  /**
   * Checks whether the character is close enough for the endboss to notice.
   * @returns {boolean} True if the character is in sight.
   */
  seesCharacter() {
    if (!this.world) return false;
    const distance = this.positionX + this.offset.left - this.world.character.positionX;
    return distance < ENDBOSS_SIGHT_DISTANCE;
  }


  /**
   * Checks whether the fight is running: from noticing the character until the boss is back at its starting point.
   * @returns {boolean} True during the fight.
   */
  isFighting() {
    return this.state !== 'idle';
  }


  /**
   * Checks whether the endboss is invulnerable (on the way back, during the hurt animation and when dead).
   * @returns {boolean} True if hits have no effect.
   */
  isInvulnerable() {
    return this.state === 'return' || this.state === 'hurt' || this.state === 'dead';
  }


  /**
   * Checks whether contact is harmless. In the air only the landing hurts.
   * @returns {boolean} True if it does not hurt.
   */
  isHarmless() {
    const isInAir = this.state === 'jump' && this.jumpPhase === 'air';
    return this.isInvulnerable() || isInAir;
  }


  /**
   * Calculates the remaining hp in percent.
   * @returns {number} The hp in percent for the status bar (0 when dead, although hp only drops to 0 after the animation).
   */
  getHealthPercentage() {
    return this.state === 'dead' ? 0 : (this.hp / ENDBOSS_HP) * STATUS_BAR_FULL;
  }
}
