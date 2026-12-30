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
