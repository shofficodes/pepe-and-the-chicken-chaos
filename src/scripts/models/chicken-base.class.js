/** Same as on the ground: the feet are 3 px below the top edge (ground line 447, chicken ends at 450). */
const CHICKEN_PLATFORM_SINK = 3;
/** Minimum distance (left edge to left edge) between ground chickens when they spawn. */
const CHICKEN_SPAWN_GAP = 160;
/** A chicken keeps this gap to the one in front, otherwise it waits for a moment. */
const CHICKEN_FOLLOW_GAP = 20;
/** Share of the ground chickens that can charge. */
const CHICKEN_CHARGER_SHARE = 0.35;
/** Pepe is this close in front of the chicken (distance of the hitboxes): warning starts. */
const CHICKEN_CHARGE_TRIGGER = 300;
/** Duration of the "!" above the head in ms, the chicken stands still. */
const CHICKEN_ALERT_TIME = 700;
/** Speed of the charge in px per frame (times the level speed). */
const CHICKEN_CHARGE_SPEED = 5;
/** Length of the charge. It is longer than CHARGE_TRIGGER, so standing still means getting hit. */
const CHICKEN_CHARGE_DISTANCE = 360;
/** Pause in ms until the next possible charge. */
const CHICKEN_CHARGE_COOLDOWN = 3500;
/** Share of the ground chickens that patrol (never the ones that charge). */
const CHICKEN_PATROL_SHARE = 0.3;
/** Patrol range to the left and right of the starting point. */
const CHICKEN_PATROL_RANGE = 120;
/** The chicken only turns around with this much space behind it, otherwise it flickers on the spot. */
const CHICKEN_PATROL_MIN_ROOM = 40;
/** A walking chicken jumps over a patrolling one (about 135 px high, 0.8 s). */
const CHICKEN_LEAP_SPEED_Y = 25;
/** Number of frames (60 fps) of this jump. */
const CHICKEN_LEAP_FRAMES = 48;
/** Behind a cactus less space to the next chicken is enough, because that one keeps walking away. */
const CHICKEN_CACTUS_LANDING_MARGIN = 25;
/** Jumps over a cactus are higher (about 195 px, 1 s), otherwise the chicken touches it right after take-off. */
const CHICKEN_CACTUS_LEAP_SPEED_Y = 30;
/** Long jumps are even higher, so that the curve is steep enough to clear the cactus. */
const CHICKEN_CACTUS_LEAP_MAX_SPEED_Y = 40;
/** Longest jump (even across two chickens). */
const CHICKEN_LEAP_MAX_DISTANCE = 480;
/** Safety distance at the landing spot, because other chickens keep walking during the jump. */
const CHICKEN_LEAP_MARGIN = 45;
/** If a waiting chicken finds no landing spot for this long (ms), the patrol gives up and walks along. */
const CHICKEN_PATROL_GIVE_UP = 2500;
/** Gap between chickens and a cactus: walking ones jump from there, patrolling ones turn around. */
const CHICKEN_CACTUS_LEAP_GAP = 75;
/** Base speed in px per frame: minimum and random extra. */
const CHICKEN_MIN_SPEED = 0.15;
const CHICKEN_SPEED_RANGE = 0.5;
/** Number of stomps to defeat a chicken. */
const CHICKEN_MAX_STOMPS = 2;
/** A defeated chicken stays on the ground for this many ms. */
const CHICKEN_CORPSE_TIME = 500;
/** Step size in px when searching for a landing spot. */
const CHICKEN_LEAP_SEARCH_STEP = 10;
/** Default values for Chicken.findLeapDistance. */
const CHICKEN_LEAP_DEFAULTS = {
  landingGap: CHICKEN_LEAP_MARGIN,
  margin: CHICKEN_LEAP_MARGIN,
  canCrossCactus: true
};
/** Position and size of the "!" above the head (the head is on the left side of the image). */
const CHICKEN_ALERT_ICON = { x: 13, y: -22, width: 24, height: 36 };


/** Holds the images, values and hits of the chickens. */
class ChickenBase extends MovableObject {
  chickenImages = [
    'assets/pixart/imgs/enemies/chicken/chicken_normal/1.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/2.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/3.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/4.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/5.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/6.png'
  ];
  hurtImages = [
    'assets/pixart/imgs/enemies/chicken/chicken_hurt/1.png',
    'assets/pixart/imgs/enemies/chicken/chicken_hurt/2.png',
    'assets/pixart/imgs/enemies/chicken/chicken_hurt/3.png'
  ];
  explodeImages = [
    'assets/pixart/imgs/enemies/chicken/chicken_explode/1.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/2.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/3.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/4.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/5.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/6.png'
  ];
  deadImages = [
    'assets/pixart/imgs/enemies/chicken/chicken_dead/1.png',
    'assets/pixart/imgs/enemies/chicken/chicken_dead/2.png',
    'assets/pixart/imgs/enemies/chicken/chicken_dead/3.png',
    'assets/pixart/imgs/enemies/chicken/chicken_dead/4.png'
  ];
  hp = 1;
  /** 1st stomp: hurt, 2nd stomp: defeated. */
  stompCount = 0;
  /** Hurt animation is running. */
  isTakingHit = false;
  /** Death animation is running (after the 2nd stomp). */
  isDying = false;
  /** Explosion animation is running (after a chili hit). */
  isExploding = false;
  isRemoveScheduled = false;
  /** Platform on which the chicken patrols (null = walks to the left on the ground). */
  platform = null;
  alertImage = 'assets/pixart/imgs/enemies/chicken/alert.png';
  /** Only some of the ground chickens charge (see spawnRandom). */
  canCharge = false;
  /** none | alert | charge. */
  chargeState = 'none';
  chargeStartX = 0;
  nextChargeTime = 0;
  speedFactor = 1;
  /** Set by World.setWorld (position of Pepe). */
  world;
  /** Walks back and forth around patrolHomeX on the ground. */
  isPatrolling = false;
  patrolHomeX = 0;
  /** Currently jumping over a patrolling chicken or a cactus. */
  isLeaping = false;
  /** Distance per frame, so that it lands exactly at the free spot. */
  leapSpeedX = 0;
  /** It does not fly any further, because the timers are never perfectly regular. */
  leapTargetX = 0;
  /** Time since it waits behind a patrolling chicken without a landing spot. */
  blockedSince = null;
  /** The chicken in front is too close: it stops for a moment (set by Chicken.updateQueue). */
  isQueued = false;
  /** Gap to the next chicken in walking direction (also set by Chicken.updateQueue). */
  gapAhead = Infinity;
  /** Gap to the chicken on the other side (for the patrol). */
  gapBehind = Infinity;
  offset = {
    top: 16,
    left: 6,
    right: 6,
    bottom: 0
  };


  /**
   * Creates a chicken on the ground.
   * @param {number} x - The starting position.
   * @param {number} speedFactor - The speed factor of the level (1 = base speed).
   */
  constructor(x, speedFactor = 1) {
    super().loadImage('assets/pixart/imgs/enemies/chicken/chicken_normal/1.png');
    this.positionX = x;
    this.loadAnimations();
    this.loadImages([this.alertImage]);
    this.speedFactor = speedFactor;
    this.speed = (CHICKEN_MIN_SPEED + Math.random() * CHICKEN_SPEED_RANGE) * speedFactor;
    this.applyGravity();
    this.animate();
  }


  /** Preloads the images of all animations. */
  loadAnimations() {
    this.loadImages(this.chickenImages);
    this.loadImages(this.hurtImages);
    this.loadImages(this.deadImages);
    this.loadImages(this.explodeImages);
  }


  /** Starts the two intervals for movement and animation. */
  animate() {
    setStoppableInterval(() => this.updateMovement(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), ANIMATION_INTERVAL);
  }


  /**
   * Returns the left edge of the hitbox.
   * @returns {number} The x position in px.
   */
  getHitboxLeft() {
    return this.positionX + this.offset.left;
  }


  /**
   * Returns the right edge of the hitbox.
   * @returns {number} The x position in px.
   */
  getHitboxRight() {
    return this.positionX + this.width - this.offset.right;
  }


  /**
   * Places the chicken on a platform, where it walks back and forth and turns around at the edge.
   * @param {Platform} platform - The platform.
   * @param {number} x - The starting position on the platform.
   */
  placeOnPlatform(platform, x) {
    this.platform = platform;
    this.positionX = x;
    this.positionY = platform.positionY - this.height + CHICKEN_PLATFORM_SINK;
    this.speedY = 0;
  }


  /**
   * Checks whether the chicken is in the air. There is no gravity on a platform.
   * @returns {boolean} True in the air.
   */
  isAboveGround() {
    return this.platform ? false : super.isAboveGround();
  }


  /**
   * Checks whether the chicken waits for the player. During the grace period ground chickens stand still, only
   * patrols keep walking.
   * @returns {boolean} True during the grace period.
   */
  isWaitingForPlayer() {
    return !this.platform && !this.isPatrolling && !this.world.canEnemiesAttack();
  }


  /** Shows the animation of the current state (defeated, hurt or moving). */
  updateAnimation() {
    if (this.isExploding) {
      this.playOnce(this.explodeImages, () => (this.hp = 0));
    } else if (this.isDying) {
      this.playOnce(this.deadImages, () => this.scheduleRemove());
    } else if (this.isTakingHit) {
      this.playOnce(this.hurtImages, () => (this.isTakingHit = false));
    } else {
      this.playWalkAnimation();
    }
  }


  /**
   * Shows the walking animation. The chicken stands still during the warning and the grace period, during a charge
   * the steps are twice as fast.
   */
  playWalkAnimation() {
    if (this.chargeState === 'alert' || this.isWaitingForPlayer()) {
      this.img = this.imageCache[this.chickenImages[0]];
      return;
    }
    this.playAnimation(this.chickenImages);
    if (this.chargeState === 'charge') this.playAnimation(this.chickenImages);
  }


  /**
   * Checks whether the character falls onto the chicken. This also counts during the hurt animation, so a second hit
   * is possible right after the bounce.
   * @param {Character} character - The player character.
   * @returns {boolean} True if the chicken gets hit.
   */
  canBeStompedBy(character) {
    return !this.isDefeated() && character.isFallingOn(this);
  }


  /**
   * Checks whether the chicken is harmless. It does not hurt during the hurt, death and explosion animation.
   * @returns {boolean} True if it does not hurt.
   */
  isHarmless() {
    return this.isTakingHit || this.isDefeated();
  }


  /**
   * Checks whether the chicken is dying or exploding.
   * @returns {boolean} True if it is defeated.
   */
  isDefeated() {
    return this.isDying || this.isExploding;
  }


  /** Handles a stomp of the character: the 1st one hurts, the 2nd one defeats the chicken. */
  stomp() {
    soundManager.play('chickenHit');
    this.stompCount++;
    if (this.stompCount >= CHICKEN_MAX_STOMPS) {
      this.die();
    } else {
      this.isTakingHit = true;
      this.onceFrame = 0;
    }
  }


  /** Handles a chili hit: the chicken explodes. */
  hit() {
    if (this.isDefeated()) return;
    soundManager.play('chickenHit');
    this.isExploding = true;
    this.isTakingHit = false;
    this.onceFrame = 0;
  }


  /** Starts the death animation. */
  die() {
    if (this.isDefeated()) return;
    this.isDying = true;
    this.isTakingHit = false;
    this.onceFrame = 0;
  }


  /** Keeps the last death frame for a moment and then removes the chicken. */
  scheduleRemove() {
    if (this.isRemoveScheduled) return;
    this.isRemoveScheduled = true;
    setTimeout(() => (this.hp = 0), CHICKEN_CORPSE_TIME);
  }


  /**
   * Draws a "!" above the head during the warning (the head is on the left side of the image).
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   */
  drawAlert(ctx) {
    if (this.chargeState !== 'alert') return;
    const { x, y, width, height } = CHICKEN_ALERT_ICON;
    ctx.drawImage(this.imageCache[this.alertImage], this.positionX + x, this.positionY + y, width, height);
  }
}
