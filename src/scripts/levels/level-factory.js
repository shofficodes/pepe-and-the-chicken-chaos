let currentLevel;

let currentLevelNumber = 1;

/**
 * Prüft, ob ein Level angelegt ist.
 * @param {number} levelNumber - Levelnummer ab 1
 * @returns {boolean} true, wenn es in LEVEL_CONFIGS steht
 */
function hasLevel(levelNumber) {
  return levelNumber >= 1 && levelNumber <= LEVEL_CONFIGS.length;
}

/**
 * Baut das gewählte Level neu auf.
 * @param {number} levelNumber - Levelnummer ab 1
 */
function initLevel(levelNumber) {
  currentLevel = createLevel(
    LEVEL_CONFIGS[levelNumber - 1],
    getChapterIndex(levelNumber),
    isChapterFinale(levelNumber)
  );
}

/**
 * @param {number} levelNumber - Levelnummer ab 1
 * @returns {boolean} true, wenn es das letzte Level seines Kapitels ist (dort wartet ein härterer Boss)
 */
function isChapterFinale(levelNumber) {
  return getCompletedChapterIndex(levelNumber) !== null;
}

/**
 * @param {number} levelNumber - Levelnummer ab 1
 * @returns {number} Kapitel ab 0, zu dem das Level gehört (Kapitel und Levelanzahl stehen in CHAPTERS)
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
 * Füllt die Level-Regeln aus level-N.js mit den Standardwerten auf und passt das Tempo an die Schwierigkeit an.
 * @param {Object} config - LEVELn_CONFIG
 * @param {number} chapterIndex - Kapitel ab 0
 * @returns {Object} alle Regeln des Levels, endX ist das Ende der Laufstrecke (dahinter wartet der Endboss)
 */
function resolveLevelRules(config, chapterIndex) {
  let segments = config.segments ?? DEFAULT_LEVEL_SEGMENTS;
  let difficultySpeed = DIFFICULTY_SPEED_FACTORS[loadSettings().difficulty] ?? 1;
  let rules = {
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
 * Ergänzt die Anzahlen, die von Levellänge, Hühnern und Plattformen abhängen.
 * Hühner auf Plattformen gibt es erst ab PLATFORM_CHICKENS_FROM_CHAPTER.
 * @param {Object} config - LEVELn_CONFIG
 * @param {Object} rules - Ergebnis von resolveLevelRules
 * @param {number} chapterIndex - Kapitel ab 0
 * @returns {Object} chicks, chilis, platformChickens, vultures und cacti
 */
function resolveSpawnCounts(config, rules, chapterIndex) {
  let hasPlatformChickens = chapterIndex >= PLATFORM_CHICKENS_FROM_CHAPTER;
  let platformChickens = hasPlatformChickens ? Math.min(PLATFORM_HUNTERS_PER_LEVEL, rules.platforms) : 0;
  return {
    chicks: config.chicks ?? Math.round(DEFAULT_CHICKS_PER_SEGMENT * rules.segments),
    chilis: config.chilis ?? Math.ceil(rules.chickens * DEFAULT_CHILIS_PER_CHICKEN),
    platformChickens: config.platformChickens ?? platformChickens,
    vultures: config.vultures ?? VULTURES_PER_CHAPTER[chapterIndex],
    cacti: config.cacti ?? Math.round((CACTI_PER_SEGMENT[chapterIndex] || 0) * rules.segments)
  };
}

/**
 * Baut ein Level aus seinen Regeln auf.
 * @param {Object} config - LEVELn_CONFIG
 * @param {number} chapterIndex - Kapitel ab 0
 * @param {boolean} [isFinale] - letztes Level des Kapitels: härterer Endboss
 * @returns {Level} das fertige Level
 */
function createLevel(config, chapterIndex, isFinale = false) {
  let rules = resolveLevelRules(config, chapterIndex);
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
 * Erstellt alles, was im Level steht, läuft oder fliegt. Der Endboss wartet hinter der Laufstrecke.
 * @param {Object} config - LEVELn_CONFIG
 * @param {Object} rules - Regeln des Levels
 * @param {number} chapterIndex - Kapitel ab 0
 * @param {boolean} isFinale - letztes Level des Kapitels: härterer Endboss
 * @returns {Object} Plattformen, Kakteen, Coins, Gegner, Chilis und Hintergrund
 */
function createLevelObjects(config, rules, chapterIndex, isFinale) {
  let platforms = createPlatforms(rules, chapterIndex);
  let obstacles = Cactus.spawnRandom(rules.cacti, CACTUS_SPAWN_MIN_X, rules.endX - CACTUS_BOSS_DISTANCE);
  let { coins, enemies, throwableObjects } = createGroundObjects(config, rules, platforms, obstacles);
  enemies.push(...createHunters(rules, platforms), ...createVultures(rules));
  enemies.push(new Endboss(rules.endX + 1, chapterIndex, isFinale, rules.difficultySpeed));
  return { platforms, obstacles, coins, enemies, throwableObjects, ...createBackground(config, rules) };
}

/**
 * Verteilt die Plattformen, in den Hügeln werden manche zu Treppen.
 * @param {Object} rules - Regeln des Levels
 * @param {number} chapterIndex - Kapitel ab 0
 * @returns {Platform[]} die Plattformen von links nach rechts
 */
function createPlatforms(rules, chapterIndex) {
  let style = PLATFORM_STYLES[chapterIndex];
  let splitGap = PLATFORM_SPLIT_GAPS[chapterIndex];
  let maxTiles = PLATFORM_MAX_TILES_BY_CHAPTER[chapterIndex];
  let maxX = rules.endX - PLATFORM_BOSS_DISTANCE;
  let platforms = Platform.spawnRandom(rules.platforms, ENEMY_SPAWN_MIN_X, maxX, { style, splitGap, maxTiles });
  return Platform.buildStairs(platforms, PLATFORM_STAIRS_SHARE[chapterIndex], style);
}

/**
 * Verteilt Coins, Boden-Gegner und Chilis. Nichts davon steckt im Kaktus, und verschobene Hühner stehen nicht aufeinander.
 * Coins, die schon gespeichert sind, erscheinen nicht noch einmal.
 * @param {Object} config - LEVELn_CONFIG
 * @param {Object} rules - Regeln des Levels
 * @param {Platform[]} platforms - Plattformen des Levels
 * @param {Cactus[]} cacti - Kakteen des Levels
 * @returns {{coins: Coin[], enemies: MovableObjects[], throwableObjects: ThrowableObject[]}} die neuen Objekte
 */
function createGroundObjects(config, rules, platforms, cacti) {
  let maxX = rules.endX - LEVEL_END_MARGIN;
  let coins = createCoins(LEVEL_COINS - loadSavedCoins(config.id), platforms, maxX);
  let enemies = [
    ...Chicken.spawnRandom(rules.chickens, ENEMY_SPAWN_MIN_X, maxX, rules.speed),
    ...Chick.spawnRandom(rules.chicks, ENEMY_SPAWN_MIN_X, maxX, rules.speed)
  ];
  let throwableObjects = ThrowableObject.spawnRandom(rules.chilis, ITEM_SPAWN_MIN_X, maxX);
  Cactus.moveOutOfCacti([...coins, ...enemies, ...throwableObjects], cacti);
  Chicken.keepApart(enemies, cacti);
  return { coins, enemies, throwableObjects };
}

/**
 * Setzt Jäger auf Plattformen, die breit genug sind.
 * @param {Object} rules - Regeln des Levels
 * @param {Platform[]} platforms - Plattformen des Levels
 * @returns {HunterChicken[]} die neuen Jäger
 */
function createHunters(rules, platforms) {
  let widePlatforms = platforms.filter(platform => platform.width >= HUNTER_MIN_PLATFORM_WIDTH);
  return HunterChicken.spawnOnPlatforms(widePlatforms, rules.platformChickens, rules.speed);
}

/**
 * Verteilt die Geier zwischen Start und Endboss.
 * @param {Object} rules - Regeln des Levels
 * @returns {Vulture[]} die neuen Geier
 */
function createVultures(rules) {
  return Vulture.spawnRandom(rules.vultures, VULTURE_SPAWN_MIN_X, rules.endX - VULTURE_BOSS_DISTANCE, rules.speed);
}

/**
 * Erstellt Wolken und Hintergrund. Ein Abschnitt mehr als nötig, damit breite Touch-Bildschirme am Levelende keine Lücke zeigen.
 * @param {Object} config - LEVELn_CONFIG
 * @param {Object} rules - Regeln des Levels
 * @returns {{clouds: Clouds[], backgroundObjects: BackgroundObject[]}} die neuen Objekte
 */
function createBackground(config, rules) {
  let layers = BACKGROUND_LAYER_FILES.map(file => `${config.backgroundFolder}/${file}`);
  let cloudImages = CLOUD_FILES.map(file => `${config.backgroundFolder}/${file}`);
  let maxX = rules.endX + BACKGROUND_WIDTH;
  return {
    clouds: Clouds.spawnRandom(cloudImages, -BACKGROUND_WIDTH, maxX, LEVEL_CLOUDS_PER_SCREEN),
    backgroundObjects: createBackgroundObjects(layers, -1, rules.segments + 1)
  };
}

/**
 * Ein Teil der Coins liegt auf Plattformen, der Rest zufällig im Level (aber nie in einer Plattform).
 * @param {number} amount - so viele Coins fehlen noch in diesem Level
 * @param {Platform[]} platforms - Plattformen des Levels
 * @param {number} maxX - späteste Position
 * @returns {Coin[]} die neuen Coins
 */
function createCoins(amount, platforms, maxX) {
  let onPlatforms = Math.min(platforms.length, Math.floor(amount * PLATFORM_COIN_SHARE));
  let platformCoins = Coin.spawnOnPlatforms(platforms, onPlatforms);
  let otherCoins = Coin.spawnRandom(amount - onPlatforms, ITEM_SPAWN_MIN_X, maxX);
  Coin.moveOutOfPlatforms(otherCoins, platforms);
  return [...platformCoins, ...otherCoins];
}

/**
 * Legt alle Ebenen für jeden Abschnitt von firstSegment bis lastSegment nebeneinander.
 * @param {string[]} layers - Bilder der Ebenen von hinten nach vorne
 * @param {number} firstSegment - erster Abschnitt
 * @param {number} lastSegment - letzter Abschnitt
 * @returns {BackgroundObject[]} alle Hintergrundbilder
 */
function createBackgroundObjects(layers, firstSegment, lastSegment) {
  let backgroundObjects = [];
  for (let i = firstSegment; i <= lastSegment; i++) {
    layers.forEach(path => {
      backgroundObjects.push(new BackgroundObject(styledBackgroundLayer(path, i), BACKGROUND_WIDTH * i, 0));
    });
  }
  return backgroundObjects;
}
