let currentLevel;

let currentLevelNumber = 1;


/**
 * Checks whether a level exists.
 * @param {number} levelNumber - The level number from 1.
 * @returns {boolean} True if it is part of LEVEL_CONFIGS.
 */
function hasLevel(levelNumber) {
  return levelNumber >= 1 && levelNumber <= LEVEL_CONFIGS.length;
}


/**
 * Builds the selected level.
 * @param {number} levelNumber - The level number from 1.
 */
function initLevel(levelNumber) {
  currentLevel = createLevel(
    LEVEL_CONFIGS[levelNumber - 1],
    getChapterIndex(levelNumber),
    isChapterFinale(levelNumber)
  );
}


/**
 * Checks whether a level is the final of its chapter.
 * @param {number} levelNumber - The level number from 1.
 * @returns {boolean} True if it is the last level of its chapter, where a harder boss is waiting.
 */
function isChapterFinale(levelNumber) {
  return getCompletedChapterIndex(levelNumber) !== null;
}


/**
 * Returns the chapter of a level.
 * @param {number} levelNumber - The level number from 1.
 * @returns {number} The chapter of the level from 0. The chapters and their number of levels are defined in CHAPTERS.
 */
function getChapterIndex(levelNumber) {
  let lastLevelOfChapter = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    lastLevelOfChapter += CHAPTERS[i].levels;
    if (levelNumber <= lastLevelOfChapter) return i;
  }
  return CHAPTERS.length - 1;
}


/**
 * Fills the level rules from level-N.js with the default values and adjusts the speed to the difficulty.
 * @param {Object} config - The LEVELn_CONFIG.
 * @param {number} chapterIndex - The chapter from 0.
 * @returns {Object} All rules of the level, endX is the end of the track where the endboss is waiting.
 */
function resolveLevelRules(config, chapterIndex) {
  const segments = config.segments ?? DEFAULT_LEVEL_SEGMENTS;
  const difficultySpeed = DIFFICULTY_SPEED_FACTORS[loadSettings().difficulty] ?? 1;
  const rules = {
    segments,
    endX: BACKGROUND_WIDTH * segments,
    chickens: config.chickens ?? DEFAULT_CHICKENS_PER_SEGMENT * segments,
    platforms: config.platforms ?? DEFAULT_PLATFORMS_PER_SEGMENT * segments,
    difficultySpeed,
    speed: (config.speed ?? DEFAULT_ENEMY_SPEED) * difficultySpeed
  };
  return { ...rules, ...resolveSpawnCounts(config, rules, chapterIndex) };
}


/**
 * Adds the amounts that depend on the level length, the chickens and the platforms. Chickens stand on platforms from
 * PLATFORM_CHICKENS_FROM_CHAPTER on.
 * @param {Object} config - The LEVELn_CONFIG.
 * @param {Object} rules - The result of resolveLevelRules.
 * @param {number} chapterIndex - The chapter from 0.
 * @returns {Object} The values for chicks, chilis, platformChickens, vultures and cacti.
 */
function resolveSpawnCounts(config, rules, chapterIndex) {
  const hasPlatformChickens = chapterIndex >= PLATFORM_CHICKENS_FROM_CHAPTER;
  const platformChickens = hasPlatformChickens ? Math.min(PLATFORM_HUNTERS_PER_LEVEL, rules.platforms) : 0;
  return {
    chicks: config.chicks ?? Math.round(DEFAULT_CHICKS_PER_SEGMENT * rules.segments),
    chilis: config.chilis ?? Math.ceil(rules.chickens * DEFAULT_CHILIS_PER_CHICKEN),
    platformChickens: config.platformChickens ?? platformChickens,
    vultures: config.vultures ?? VULTURES_PER_CHAPTER[chapterIndex],
    cacti: config.cacti ?? Math.round((CACTI_PER_SEGMENT[chapterIndex] || 0) * rules.segments)
  };
}


/**
 * Builds a level from its rules.
 * @param {Object} config - The LEVELn_CONFIG.
 * @param {number} chapterIndex - The chapter from 0.
 * @param {boolean} [isFinale] - True for the last level of the chapter with the harder endboss.
 * @returns {Level} The finished level.
 */
function createLevel(config, chapterIndex, isFinale = false) {
  const rules = resolveLevelRules(config, chapterIndex);
  return new Level({
    id: config.id,
    chapterIndex,
    levelStartX: LEVEL_START_X,
    levelEndX: rules.endX,
    coinsTotal: LEVEL_COINS,
    ...createLevelObjects(config, rules, chapterIndex, isFinale)
  });
}


/**
 * Creates everything that stands, walks or flies in the level. The endboss waits behind the track.
 * @param {Object} config - The LEVELn_CONFIG.
 * @param {Object} rules - The rules of the level.
 * @param {number} chapterIndex - The chapter from 0.
 * @param {boolean} isFinale - True for the last level of the chapter with the harder endboss.
 * @returns {Object} The platforms, cacti, coins, enemies, chilis and the background.
 */
function createLevelObjects(config, rules, chapterIndex, isFinale) {
  const platforms = createPlatforms(rules, chapterIndex);
  const obstacles = Cactus.spawnRandom(rules.cacti, CACTUS_SPAWN_MIN_X, rules.endX - CACTUS_BOSS_DISTANCE);
  const { coins, enemies, throwableObjects } = createGroundObjects(config, rules, platforms, obstacles);
  enemies.push(...createHunters(rules, platforms), ...createVultures(rules));
  enemies.push(new Endboss(rules.endX + 1, chapterIndex, isFinale, rules.difficultySpeed));
  return { platforms, obstacles, coins, enemies, throwableObjects, ...createBackground(config, rules) };
}


/**
 * Places the platforms. In the hills some of them become stairs.
 * @param {Object} rules - The rules of the level.
 * @param {number} chapterIndex - The chapter from 0.
 * @returns {Platform[]} The platforms from left to right.
 */
function createPlatforms(rules, chapterIndex) {
  const style = PLATFORM_STYLES[chapterIndex];
  const splitGap = PLATFORM_SPLIT_GAPS[chapterIndex];
  const maxTiles = PLATFORM_MAX_TILES_BY_CHAPTER[chapterIndex];
  const maxX = rules.endX - PLATFORM_BOSS_DISTANCE;
  const platforms = Platform.spawnRandom(rules.platforms, ENEMY_SPAWN_MIN_X, maxX, { style, splitGap, maxTiles });
  return Platform.buildStairs(platforms, PLATFORM_STAIRS_SHARE[chapterIndex], style);
}


/**
 * Places coins, ground enemies and chilis. None of them is inside a cactus and moved chickens do not overlap. Coins
 * that are already saved do not appear again.
 * @param {Object} config - The LEVELn_CONFIG.
 * @param {Object} rules - The rules of the level.
 * @param {Platform[]} platforms - The platforms of the level.
 * @param {Cactus[]} cacti - The cacti of the level.
 * @returns {{coins: Coin[], enemies: MovableObjects[], throwableObjects: ThrowableObject[]}} The new objects.
 */
function createGroundObjects(config, rules, platforms, cacti) {
  const maxX = rules.endX - LEVEL_END_MARGIN;
  const coins = createCoins(LEVEL_COINS - loadSavedCoins(config.id), platforms, maxX);
  const enemies = [
    ...Chicken.spawnRandom(rules.chickens, ENEMY_SPAWN_MIN_X, maxX, rules.speed),
    ...Chick.spawnRandom(rules.chicks, ENEMY_SPAWN_MIN_X, maxX, rules.speed)
  ];
  const throwableObjects = ThrowableObject.spawnRandom(rules.chilis, ITEM_SPAWN_MIN_X, maxX);
  Cactus.moveOutOfCacti([...coins, ...enemies, ...throwableObjects], cacti);
  Chicken.keepApart(enemies, cacti);
  return { coins, enemies, throwableObjects };
}


/**
 * Places hunters on platforms that are wide enough.
 * @param {Object} rules - The rules of the level.
 * @param {Platform[]} platforms - The platforms of the level.
 * @returns {HunterChicken[]} The new hunters.
 */
function createHunters(rules, platforms) {
  const widePlatforms = platforms.filter(platform => platform.width >= HUNTER_MIN_PLATFORM_WIDTH);
  return HunterChicken.spawnOnPlatforms(widePlatforms, rules.platformChickens, rules.speed);
}


/**
 * Spreads the vultures between the start and the endboss.
 * @param {Object} rules - The rules of the level.
 * @returns {Vulture[]} The new vultures.
 */
function createVultures(rules) {
  return Vulture.spawnRandom(rules.vultures, VULTURE_SPAWN_MIN_X, rules.endX - VULTURE_BOSS_DISTANCE, rules.speed);
}


/**
 * Creates the clouds and the background. There is one extra segment, so that wide touch screens show no gap at the
 * end of the level.
 * @param {Object} config - The LEVELn_CONFIG.
 * @param {Object} rules - The rules of the level.
 * @returns {{clouds: Clouds[], backgroundObjects: BackgroundObject[]}} The new objects.
 */
function createBackground(config, rules) {
  const layers = BACKGROUND_LAYER_FILES.map(file => `${config.backgroundFolder}/${file}`);
  const cloudImages = CLOUD_FILES.map(file => `${config.backgroundFolder}/${file}`);
  const maxX = rules.endX + BACKGROUND_WIDTH;
  return {
    clouds: Clouds.spawnRandom(cloudImages, -BACKGROUND_WIDTH, maxX, LEVEL_CLOUDS_PER_SCREEN),
    backgroundObjects: createBackgroundObjects(layers, -1, rules.segments + 1)
  };
}


/**
 * Places some of the coins on platforms and the rest randomly in the level, but never inside a platform.
 * @param {number} amount - The number of coins that are still missing in this level.
 * @param {Platform[]} platforms - The platforms of the level.
 * @param {number} maxX - The last possible position.
 * @returns {Coin[]} The new coins.
 */
function createCoins(amount, platforms, maxX) {
  const onPlatforms = Math.min(platforms.length, Math.floor(amount * PLATFORM_COIN_SHARE));
  const platformCoins = Coin.spawnOnPlatforms(platforms, onPlatforms);
  const otherCoins = Coin.spawnRandom(amount - onPlatforms, ITEM_SPAWN_MIN_X, maxX);
  Coin.moveOutOfPlatforms(otherCoins, platforms);
  return [...platformCoins, ...otherCoins];
}


/**
 * Lines up all layers for each segment from firstSegment to lastSegment.
 * @param {string[]} layers - The images of the layers from back to front.
 * @param {number} firstSegment - The first segment.
 * @param {number} lastSegment - The last segment.
 * @returns {BackgroundObject[]} All background images.
 */
function createBackgroundObjects(layers, firstSegment, lastSegment) {
  const backgroundObjects = [];
  for (let i = firstSegment; i <= lastSegment; i++) {
    for (const path of layers) {
      backgroundObjects.push(new BackgroundObject(styledBackgroundLayer(path, i), BACKGROUND_WIDTH * i, 0));
    }
  }
  return backgroundObjects;
}
