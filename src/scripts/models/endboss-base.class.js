/** Number of chili hits to defeat the endboss (same in every chapter, matches the status bar). */
const ENDBOSS_HP = 5;

/** Values that increase per chapter (index 0 = chapter 1). Pepe has 100 hp, contact with an enemy costs 10. */
const ENDBOSS_CHAPTER_SETTINGS = [
  /** The desert. */
  {
    walkSpeed: 1.5,
    attackCooldown: 1500,
    throwCooldown: 2500,
    jumpCooldown: 4000,
    dodgeChance: 0.5,
    peckDamage: 25,
    eggDamage: 15,
    jumpDamage: 30
  },
  /** The hills. */
  {
    walkSpeed: 2,
    attackCooldown: 1250,
    throwCooldown: 2000,
    jumpCooldown: 3200,
    dodgeChance: 0.6,
    peckDamage: 30,
    eggDamage: 20,
    jumpDamage: 35
  },
  /** The moon. */
  {
    walkSpeed: 2.5,
    attackCooldown: 1000,
    throwCooldown: 1600,
    jumpCooldown: 2600,
    dodgeChance: 0.7,
    peckDamage: 35,
    eggDamage: 25,
    jumpDamage: 40
  }
];
/** Final: in the last level of a chapter the boss is noticeably harder (hp stay at 5 to match the status bar). */

/** Faster, more damage, shorter pauses. */
const ENDBOSS_FINALE_BOOST = 1.3;
/** Dodges more often. */
const ENDBOSS_FINALE_DODGE_BONUS = 0.15;
/** Never invincible. */
const ENDBOSS_MAX_DODGE_CHANCE = 0.9;
/** Empty left margin of the frame (space for lunges), it is compensated when placing the boss. */
const ENDBOSS_FRAME_PADDING = 47;
/** Faster than Pepe, so he can not catch the boss on its way back. */
const ENDBOSS_RETURN_SPEED = 8;
/** Territory: 1.5 canvas widths to the left of the starting point. */
const ENDBOSS_TERRITORY = GAME_WIDTH * 1.5;
/** The boss may jump this far behind its starting point when dodging. */
const ENDBOSS_TERRITORY_BACK = 150;
/** The boss attacks from this distance on (hitbox edge to hitbox edge). */
const ENDBOSS_ATTACK_RANGE = 120;
/** Lunge during the attack frames 3-5. */
const ENDBOSS_CHARGE_SPEED = 6;
/** The head reaches this far beyond the hitbox while pecking. */
const ENDBOSS_PECK_REACH = 45;
/** The boss walks this close to the character and then waits for the next attack. */
const ENDBOSS_STOP_GAP = 20;
/** The boss throws eggs at medium distance (between attack and throw range). */
const ENDBOSS_THROW_RANGE = 450;
/** The egg leaves the beak in this throw frame. */
const ENDBOSS_EGG_RELEASE_FRAME = 5;
/** positionY of the boss on the ground. */
const ENDBOSS_GROUND_Y = 200;
/** Upward jump speed (about 160 px high, about 0.8 s in the air). */
const ENDBOSS_JUMP_SPEED = 14;
const ENDBOSS_GRAVITY = 0.6;
/**
 * Minimum distance for the jump attack: the boss lands on the character at most, never behind, and nobody can run
 * through below.
 */
const ENDBOSS_JUMP_MIN_RANGE = 150;
/** The boss does not jump from further away. */
const ENDBOSS_JUMP_RANGE = 350;
/** Maximum forward speed in the air, even if the character is further away. */
const ENDBOSS_JUMP_MAX_SPEED_X = 9;
/** A chili has to be this close before the boss dodges (at point-blank range it still hits). */
const ENDBOSS_DODGE_DISTANCE = 150;
/** When dodging the boss jumps backwards, so that the chili and its splash land in front of it. */
const ENDBOSS_DODGE_SPEED_X = 6;
/** Pause after a jump before the boss dodges again. */
const ENDBOSS_DODGE_COOLDOWN = 3000;
/** The last death frame stays visible for this long, then the level is won. */
const ENDBOSS_CORPSE_TIME = 1000;
/** The endboss notices the character at this distance (character to beak). */
const ENDBOSS_SIGHT_DISTANCE = 420;
/** The boss lunges and pecks in these frames of the attack animation. */
const ENDBOSS_CHARGE_FIRST_FRAME = 3;
const ENDBOSS_PECK_FIRST_FRAME = 4;
const ENDBOSS_ATTACK_LAST_FRAME = 5;
/** Below this speed (up or down) the image of the highest point of the jump is shown. */
const ENDBOSS_JUMP_TOP_SPEED = 4;
/** Egg throw: how far the head reaches beyond the hitbox and how low the beak is. */
const ENDBOSS_HEAD_FORWARD = 40;
const ENDBOSS_BEAK_OFFSET_Y = 85;


/** Holds the images, state and position of the endboss. */
class EndbossBase extends MovableObject {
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
   * @param {MovableObject} object - The character or the endboss.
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
