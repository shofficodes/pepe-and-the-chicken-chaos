/** Pepe falls asleep after this many ms without input (15 s at the latest). */
const CHARACTER_SLEEP_DELAY = 2500;

/** Knockback when Pepe gets hurt (pixels per frame, slows down quickly). */
const CHARACTER_KNOCKBACK_SPEED_X = 6;
/** Small hop upwards (jump: 30). It is a multiple of the gravity 2.5, otherwise Pepe lands below the ground line. */
const CHARACTER_KNOCKBACK_SPEED_Y = 12.5;
/** The knockback slows down by this value per frame (about 45 px, 0.25 s without control). */
const CHARACTER_KNOCKBACK_FRICTION = 0.4;
/** For this long (ms after the hit) Pepe can neither walk back to the enemy nor stomp anything. */
const CHARACTER_KNOCKBACK_LOCK = 600;

/**
 * Jump physics per chapter (index = chapter from 0). The jump speed is a multiple of the gravity, otherwise Pepe
 * misses the ground line. Moon: low gravity, jumps are about 230 instead of 195 px high and last about 1.4 instead of
 * 1 s.
 */
const CHAPTER_PHYSICS = [
  /** Desert. */
  { gravity: 2.5, jumpSpeed: 30 },
  /** Hills. */
  { gravity: 2.5, jumpSpeed: 30 },
  /** Moon. */
  { gravity: 1.5, jumpSpeed: 25.5 }
];

/** The feet may be this far (px) below the top edge of the enemy before the impact, because the enemy moves as well. */
const STOMP_TOLERANCE = 15;

/** positionY of the character on the ground. */
const CHARACTER_GROUND_Y = 350;
/** The hitbox has to be this far on the platform, otherwise the character falls off the edge. */
const PLATFORM_EDGE_INSET = 8;
/** After jumping through a platform from below, the next jump is possible up to this far above the top edge. */
const PLATFORM_JUMP_WINDOW = 60;

/**
 * The images of Sharkie have an empty bottom margin, without compensation he floats above the ground and the
 * platforms. The image is drawn lower by this share of its height, frames is used for images with a smaller margin.
 */
const CHARACTER_IMAGE_DROPS = {
  sharkie: {
    normal: 0.17,
    frames: {
      'jump_2.png': 0.06,
      'jump_3.png': 0.05,
      'jump_4.png': 0.14,
      'jump_5.png': 0.14,
      'hurt_2.png': 0.12,
      'hurt_3.png': 0.05,
      'fall_asleep_2.png': 0.14,
      'fall_asleep_3.png': 0.01,
      'sleep_1.png': 0,
      'sleep_2.png': 0,
      'sleep_3.png': 0,
      'sleep_4.png': 0,
      'dead_1.png': 0.07,
      'dead_2.png': 0.03,
      'dead_3.png': 0.01,
      'dead_4.png': 0,
      'dead_5.png': 0
    }
  }
};
/** Top margin of the hitbox (before scaling) in styles where the figure does not fill the image up to the top. */
const CHARACTER_OFFSET_TOPS = { sharkie: 35 };


/** Holds the images, values and the skin of Pepe. */
class CharacterBase extends MovableObject {
  characterImgs = [
    'assets/pixart/imgs/character/walk/walk_1.png',
    'assets/pixart/imgs/character/walk/walk_2.png',
    'assets/pixart/imgs/character/walk/walk_3.png',
    'assets/pixart/imgs/character/walk/walk_4.png',
    'assets/pixart/imgs/character/walk/walk_5.png',
    'assets/pixart/imgs/character/walk/walk_6.png'
  ];
  characterImgsJump = [
    'assets/pixart/imgs/character/jump/jump_1.png',
    'assets/pixart/imgs/character/jump/jump_2.png',
    'assets/pixart/imgs/character/jump/jump_3.png',
    'assets/pixart/imgs/character/jump/jump_4.png',
    'assets/pixart/imgs/character/jump/jump_5.png',
    'assets/pixart/imgs/character/jump/jump_6.png'
  ];
  /** Every frame twice, so that standing looks calmer than walking: breathe, blink, look around. */
  characterImgsIdle = [
    'assets/pixart/imgs/character/idle/idle_1.png',
    'assets/pixart/imgs/character/idle/idle_1.png',
    'assets/pixart/imgs/character/idle/idle_2.png',
    'assets/pixart/imgs/character/idle/idle_2.png',
    'assets/pixart/imgs/character/idle/idle_3.png',
    'assets/pixart/imgs/character/idle/idle_3.png',
    'assets/pixart/imgs/character/idle/idle_4.png',
    'assets/pixart/imgs/character/idle/idle_3.png',
    'assets/pixart/imgs/character/idle/idle_1.png',
    'assets/pixart/imgs/character/idle/idle_1.png',
    'assets/pixart/imgs/character/idle/idle_2.png',
    'assets/pixart/imgs/character/idle/idle_2.png',
    'assets/pixart/imgs/character/idle/idle_5.png',
    'assets/pixart/imgs/character/idle/idle_5.png',
    'assets/pixart/imgs/character/idle/idle_6.png',
    'assets/pixart/imgs/character/idle/idle_6.png'
  ];
  /** Yawn, close the eyes, head drops (every frame twice = slower). */
  characterImgsFallAsleep = [
    'assets/pixart/imgs/character/sleep/fall_asleep_1.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_1.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_2.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_2.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_3.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_3.png'
  ];
  /** Sleep with rising Zs (every frame three times = calm breathing). */
  characterImgsSleep = [
    'assets/pixart/imgs/character/sleep/sleep_1.png',
    'assets/pixart/imgs/character/sleep/sleep_1.png',
    'assets/pixart/imgs/character/sleep/sleep_1.png',
    'assets/pixart/imgs/character/sleep/sleep_2.png',
    'assets/pixart/imgs/character/sleep/sleep_2.png',
    'assets/pixart/imgs/character/sleep/sleep_2.png',
    'assets/pixart/imgs/character/sleep/sleep_3.png',
    'assets/pixart/imgs/character/sleep/sleep_3.png',
    'assets/pixart/imgs/character/sleep/sleep_3.png',
    'assets/pixart/imgs/character/sleep/sleep_4.png',
    'assets/pixart/imgs/character/sleep/sleep_4.png',
    'assets/pixart/imgs/character/sleep/sleep_4.png'
  ];
  characterImgsHurt = [
    'assets/pixart/imgs/character/hurt/hurt_1.png',
    'assets/pixart/imgs/character/hurt/hurt_2.png',
    'assets/pixart/imgs/character/hurt/hurt_3.png'
  ];
  characterImgsDead = [
    'assets/pixart/imgs/character/dead/dead_1.png',
    'assets/pixart/imgs/character/dead/dead_2.png',
    'assets/pixart/imgs/character/dead/dead_3.png',
    'assets/pixart/imgs/character/dead/dead_4.png',
    'assets/pixart/imgs/character/dead/dead_5.png'
  ];
  world;
  /** positionY on the ground, higher if Pepe is larger. */
  groundY = CHARACTER_GROUND_Y;
  jumpSpeed = 30;
  /** Platform of the last landing. */
  currentPlatform = null;
  /** Platform from which Pepe already jumped again in the air. */
  boostPlatform = null;
  speed = 5;
  deadFrame = 0;
  chiliAmmo = 3;
  maxChiliAmmo = 5;
  coins = 0;
  hasMasterCoin = false;
  /** Last input or last hit. */
  lastActionTime = new Date().getTime();
  /** The animation of falling asleep is finished, the sleep loop is running. */
  hasFallenAsleep = false;
  /** Current knockback, negative = to the left. There is no control while it lasts. */
  knockbackSpeedX = 0;
  /** Direction of the last knockback (-1 left, 1 right). */
  knockbackDirection = 0;
  /** Time of the last knockback. */
  knockbackTime = 0;
  offset = {
    top: 9,
    left: 22,
    right: 19,
    bottom: 3
  };


  /**
   * Switches all animations to the skin selected in the shop. It has to run before the images are loaded.
   * @param {object} character - The entry from SHOP_CHARACTERS.
   */
  applySkin(character) {
    const toSkin = path => skinAsset(path, character);
    this.characterImgs = this.characterImgs.map(toSkin);
    this.characterImgsJump = this.characterImgsJump.map(toSkin);
    this.characterImgsIdle = this.characterImgsIdle.map(toSkin);
    this.characterImgsFallAsleep = this.characterImgsFallAsleep.map(toSkin);
    this.characterImgsSleep = this.characterImgsSleep.map(toSkin);
    this.characterImgsHurt = this.characterImgsHurt.map(toSkin);
    this.characterImgsDead = this.characterImgsDead.map(toSkin);
  }


  /** Preloads the images of all animations. */
  loadAnimations() {
    this.loadImages(this.characterImgs);
    this.loadImages(this.characterImgsJump);
    this.loadImages(this.characterImgsIdle);
    this.loadImages(this.characterImgsFallAsleep);
    this.loadImages(this.characterImgsSleep);
    this.loadImages(this.characterImgsHurt);
    this.loadImages(this.characterImgsDead);
  }


  /**
   * Enlarges Pepe and his hitbox if the texture style requires it (getCharacterScale). The bottom edge stays on the
   * ground line, so groundY moves up.
   */
  applyStyleScale() {
    const scale = getCharacterScale();
    if (scale === 1) return;
    this.offset.top = CHARACTER_OFFSET_TOPS[currentTextureStyle] ?? this.offset.top;
    const bottomY = this.groundY + this.height;
    this.width *= scale;
    this.height *= scale;
    for (const side of Object.keys(this.offset)) {
      this.offset[side] *= scale;
    }
    this.groundY = bottomY - this.height;
    this.positionY = this.groundY;
  }


  /**
   * Compensates the empty margin below the figure (CHARACTER_IMAGE_DROPS), so that it touches the ground.
   * @returns {number} The distance in px.
   */
  getImageDrop() {
    const drops = CHARACTER_IMAGE_DROPS[currentTextureStyle];
    if (!drops) return 0;
    const file = this.img.src.split('/').pop();
    return (drops.frames[file] ?? drops.normal) * this.height;
  }


  /**
   * Checks whether something is happening that keeps Pepe awake.
   * @returns {boolean} True if the player is active (walking, jumping, throwing) or Pepe gets hit.
   */
  isActive() {
    const keyboard = this.world.keyboard;
    return keyboard.left || keyboard.right || keyboard.up || keyboard.space || keyboard.d || this.isHurt();
  }


  /**
   * Remembers the time of the last activity. If Pepe is asleep, he wakes up and falls asleep from the beginning next
   * time.
   */
  wakeUp() {
    this.lastActionTime = new Date().getTime();
    if (this.hasFallenAsleep) soundManager.stop('snore');
    this.hasFallenAsleep = false;
    this.onceFrame = 0;
  }


  /**
   * Checks whether Pepe has been inactive long enough to fall asleep.
   * @returns {boolean} True if he is asleep.
   */
  isSleeping() {
    return new Date().getTime() - this.lastActionTime > CHARACTER_SLEEP_DELAY;
  }


  /** Plays the animation of falling asleep once and then the sleep loop. After winning Pepe sleeps without snoring. */
  playSleepAnimation() {
    if (this.hasFallenAsleep) {
      this.playAnimation(this.characterImgsSleep);
    } else {
      this.playOnce(this.characterImgsFallAsleep, () => {
        this.hasFallenAsleep = true;
        this.currentImage = 0;
        if (!this.world.isWon) soundManager.play('snore');
      });
    }
  }


  /**
   * Checks whether all images of the death animation were shown.
   * @returns {boolean} True at the end of the animation.
   */
  isDeadAnimationFinished() {
    return this.deadFrame >= this.characterImgsDead.length;
  }


  /** Shows the next image of the death animation, the last one stays. */
  playDeadAnimation() {
    if (this.deadFrame < this.characterImgsDead.length) {
      this.img = this.imageCache[this.characterImgsDead[this.deadFrame]];
      this.deadFrame++;
    }
  }
}
