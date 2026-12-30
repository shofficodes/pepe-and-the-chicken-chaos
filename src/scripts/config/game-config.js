/** Values that are needed by several files. This file is loaded first. */

/** Width and height of the game in game pixels. */
const GAME_WIDTH = 720;
const GAME_HEIGHT = 480;

/** One second in ms. */
const SECOND = 1000;
/** Time between two steps of the game logic in ms (60 per second). */
const FRAME_INTERVAL = SECOND / 60;
/** Time between two steps of the gravity in ms (25 per second). */
const GRAVITY_INTERVAL = SECOND / 25;
/** Time between two images of a figure in ms (9 per second). */
const ANIMATION_INTERVAL = SECOND / 9;
/** Time between two images of chicks and eggs in ms (15 per second). */
const FAST_ANIMATION_INTERVAL = SECOND / 15;

/** positionY of the figures on the ground. */
const GROUND_Y = 350;
/** A figure counts as hurt for this long (ms) after a hit. */
const HURT_DURATION = 500;
/** Edge length of one pixel of the pixel art in game pixels. */
const PIXEL_SIZE = 4;

/** Shifts Math.random() to -0.5 to 0.5, so that sort() shuffles a list. */
const RANDOM_SORT_OFFSET = 0.5;
/** Chance that a figure walks to the right first. */
const START_RIGHT_CHANCE = 0.5;

/** Status bars: images per bar in percent, full value and distance to the edge. */
const STATUS_BAR_STEPS = [0, 20, 40, 60, 80, 100];
const STATUS_BAR_FULL = 100;
const STATUS_BAR_MARGIN = 20;
/** Percent per segment for bars with five segments (chilis, endboss). */
const STATUS_BAR_STEP = 20;
/** Duration of a blink phase of the empty health bar in ms. */
const STATUS_BAR_BLINK_INTERVAL = 250;
