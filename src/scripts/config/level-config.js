/** Level rules for all levels. */

/** Width of a background segment. */
const BACKGROUND_WIDTH = 719;
/** 1/3 of a segment to the left of the start, so that Pepe can step back. */
const LEVEL_START_X = -Math.round(BACKGROUND_WIDTH / 3);
/** Starting position of the character (DrawableObject). */
const CHARACTER_START_X = 50;
/** The character is 100 px away from the left canvas edge (character.class.js). */
const CAMERA_OFFSET_X = 100;
/** Right edge of the pause buttons in the canvas ((720 + 260) / 2). */
const ENEMY_SPAWN_CANVAS_X = 490;
/** = 440, no enemy spawns right in front of the character. */
const ENEMY_SPAWN_MIN_X = CHARACTER_START_X - CAMERA_OFFSET_X + ENEMY_SPAWN_CANVAS_X;
/**
 * Default values, each level can override them in level-N.js (segments, chickens, chicks, chilis, speed, platforms,
 * platformChickens, vultures, cacti).
 */

/** Level length in background segments. */
const DEFAULT_LEVEL_SEGMENTS = 6;
/** 3 chickens per segment. */
const DEFAULT_CHICKENS_PER_SEGMENT = 3;
/** About 1.2 chicks per segment (fast, defeated by a stomp or a chili). */
const DEFAULT_CHICKS_PER_SEGMENT = 1.2;
/** Ground chilis: 4 pieces of ammo per 3 chickens. */
const DEFAULT_CHILIS_PER_CHICKEN = 4 / 3;
/** Enemy speed for each difficulty option (damage: world.class.js). */
const DIFFICULTY_SPEED_FACTORS = { easy: 0.8, normal: 1, hard: 1.2 };
/** Factor for the base speed of chickens and chicks. */
const DEFAULT_ENEMY_SPEED = 1;
/** Platforms (second layer) per segment. */
const DEFAULT_PLATFORMS_PER_SEGMENT = 1;
/** No platforms in this area in front of the endboss. */
const PLATFORM_BOSS_DISTANCE = 400;
/** Hunters only appear on platforms with 3 or more tiles, the narrow steps of stairs are too small. */
const HUNTER_MIN_PLATFORM_WIDTH = 192;
/** Number of HunterChickens per level that patrol on platforms (at most 1 per platform). */
const PLATFORM_HUNTERS_PER_LEVEL = 3;
/** Vultures per level for each chapter. */
const VULTURES_PER_CHAPTER = [1, 2, 2];
/** The first vulture appears a bit after the start. */
const VULTURE_SPAWN_MIN_X = 900;
/** Distance between the territory and the endboss. */
const VULTURE_BOSS_DISTANCE = 700;
/** Cacti per segment for each chapter (only the desert has any). */
const CACTI_PER_SEGMENT = [0.8, 0, 0];
/** The first cactus appears a bit after the start. */
const CACTUS_SPAWN_MIN_X = 600;
/** No cacti in this area in front of the endboss. */
const CACTUS_BOSS_DISTANCE = 700;
/** Chapter from 0: chickens stand on platforms from chapter 1 on. */
const PLATFORM_CHICKENS_FROM_CHAPTER = 0;
/** Up to 40 % of the coins are placed on platforms as a reward. */
const PLATFORM_COIN_SHARE = 0.4;
/** At most 4 clouds per screen. */
const LEVEL_CLOUDS_PER_SCREEN = 4;
/** Coins in the whole level. */
const LEVEL_COINS = 10;
/** The file names are the same in every level folder, only the folder differs. */
const BACKGROUND_LAYER_FILES = [
  'layers/1_sky.png',
  'layers/2_mountains_far.png',
  'layers/3_mesas_mid.png',
  'layers/4_dunes_near.png',
  'layers/5_ground.png'
];
const CLOUD_FILES = ['clouds/cloud_1.png', 'clouds/cloud_2.png', 'clouds/cloud_3.png'];
/** Order = level number (index 0 = level 1). */
const LEVEL_CONFIGS = [
  /** Chapter 1: The desert. */
  LEVEL1_CONFIG,
  LEVEL2_CONFIG,
  LEVEL3_CONFIG,
  LEVEL4_CONFIG,
  /** Chapter 2: The hills. */
  LEVEL5_CONFIG,
  LEVEL6_CONFIG,
  LEVEL7_CONFIG,
  LEVEL8_CONFIG,
  /** Chapter 3: The moon. */
  LEVEL9_CONFIG,
  LEVEL10_CONFIG,
  LEVEL11_CONFIG,
  LEVEL12_CONFIG
];
/** Coins and chilis appear from here on. */
const ITEM_SPAWN_MIN_X = 200;
/** Nothing appears this close to the end of the level. */
const LEVEL_END_MARGIN = 19;
