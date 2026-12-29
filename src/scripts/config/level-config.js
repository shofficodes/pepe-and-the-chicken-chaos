/** Level-Regeln für alle Level (zum Optimieren) */

/** Breite eines Hintergrund-Abschnitts */
const BACKGROUND_WIDTH = 719;
/** 1/3 Abschnitt links vom Start zum Ausweichen */
const LEVEL_START_X = -Math.round(BACKGROUND_WIDTH / 3);
/** Startposition des Characters (DrawableObject) */
const CHARACTER_START_X = 50;
/** Character steht 100 px vom linken Canvas-Rand (character.class.js) */
const CAMERA_OFFSET_X = 100;
/** rechte Kante der Pause-Buttons im Canvas ((720 + 260) / 2) */
const ENEMY_SPAWN_CANVAS_X = 490;
/** = 440, kein Gegner direkt vor den Füßen */
const ENEMY_SPAWN_MIN_X = CHARACTER_START_X - CAMERA_OFFSET_X + ENEMY_SPAWN_CANVAS_X;
/** Standardwerte, pro Level in level-N.js überschreibbar (segments, chickens, chicks, chilis, speed, platforms, platformChickens, vultures, cacti) */

/** Levellänge in Hintergrund-Abschnitten */
const DEFAULT_LEVEL_SEGMENTS = 6;
/** 3 Chickens pro Abschnitt */
const DEFAULT_CHICKENS_PER_SEGMENT = 3;
/** ca. 1,2 Küken pro Abschnitt (schnell, durch Draufspringen oder Chili besiegbar) */
const DEFAULT_CHICKS_PER_SEGMENT = 1.2;
/** Boden-Chilis: 4 Munition pro 3 Chickens */
const DEFAULT_CHILIS_PER_CHICKEN = 4 / 3;
/** Gegnertempo je nach Option "Schwierigkeit" (Schaden: world.class.js) */
const DIFFICULTY_SPEED_FACTORS = { easy: 0.8, normal: 1, hard: 1.2 };
/** Faktor auf das Grundtempo von Chickens und Küken */
const DEFAULT_ENEMY_SPEED = 1;
/** Plattformen (zweite Ebene) pro Abschnitt */
const DEFAULT_PLATFORMS_PER_SEGMENT = 1;
/** vor dem Endboss bleibt der Boden frei von Plattformen */
const PLATFORM_BOSS_DISTANCE = 400;
/** Jäger nur auf Plattformen ab 3 Kacheln (schmale Treppenstufen sind zu eng) */
const HUNTER_MIN_PLATFORM_WIDTH = 192;
/** so viele HunterChickens patrouillieren pro Level auf Plattformen (höchstens 1 pro Plattform) */
const PLATFORM_HUNTERS_PER_LEVEL = 3;
/** Geier pro Level je Kapitel */
const VULTURES_PER_CHAPTER = [1, 2, 2];
/** erster Geier erst ein Stück nach dem Start */
const VULTURE_SPAWN_MIN_X = 900;
/** Abstand des Reviers zum Endboss */
const VULTURE_BOSS_DISTANCE = 700;
/** Kakteen pro Abschnitt je Kapitel (nur die Wüste hat welche) */
const CACTI_PER_SEGMENT = [0.8, 0, 0];
/** erster Kaktus erst ein Stück nach dem Start */
const CACTUS_SPAWN_MIN_X = 600;
/** vor dem Endboss bleibt der Boden frei von Kakteen */
const CACTUS_BOSS_DISTANCE = 700;
/** Kapitel ab 0: schon ab Kapitel 1 Hühner auf Plattformen */
const PLATFORM_CHICKENS_FROM_CHAPTER = 0;
/** bis zu 40 % der Coins liegen als Belohnung auf Plattformen */
const PLATFORM_COIN_SHARE = 0.4;
/** höchstens 4 Wolken pro Bildschirm */
const LEVEL_CLOUDS_PER_SCREEN = 4;
/** Coins im ganzen Level */
const LEVEL_COINS = 10;
/** Dateinamen sind in jedem Level-Ordner gleich, nur der Ordner unterscheidet sich */
const BACKGROUND_LAYER_FILES = [
  'layers/1_sky.png',
  'layers/2_mountains_far.png',
  'layers/3_mesas_mid.png',
  'layers/4_dunes_near.png',
  'layers/5_ground.png'
];
const CLOUD_FILES = ['clouds/cloud_1.png', 'clouds/cloud_2.png', 'clouds/cloud_3.png'];
/** Reihenfolge = Levelnummer (Index 0 = Level 1) */
const LEVEL_CONFIGS = [
  /** Kapitel 1: Die Wüste */
  LEVEL1_CONFIG,
  LEVEL2_CONFIG,
  LEVEL3_CONFIG,
  LEVEL4_CONFIG,
  /** Kapitel 2: Die Hügel */
  LEVEL5_CONFIG,
  LEVEL6_CONFIG,
  LEVEL7_CONFIG,
  LEVEL8_CONFIG,
  /** Kapitel 3: Der Mond */
  LEVEL9_CONFIG,
  LEVEL10_CONFIG,
  LEVEL11_CONFIG,
  LEVEL12_CONFIG
];
/** Coins und Chilis erscheinen frühestens hier */
const ITEM_SPAWN_MIN_X = 200;
/** so weit vor dem Levelende erscheint nichts mehr */
const LEVEL_END_MARGIN = 19;
