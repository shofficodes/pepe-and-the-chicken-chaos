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
