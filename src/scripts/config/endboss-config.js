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
