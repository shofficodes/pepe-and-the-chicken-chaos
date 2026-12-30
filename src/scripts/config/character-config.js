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
