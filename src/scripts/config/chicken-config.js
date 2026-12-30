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
