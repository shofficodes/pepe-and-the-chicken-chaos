let currentLevel;
let currentLevelNumber = 1;

// --- Level-Regeln für alle Level (zum Optimieren) ---
const BACKGROUND_WIDTH = 719;                                   // Breite eines Hintergrund-Abschnitts
const LEVEL_START_X = -Math.round(BACKGROUND_WIDTH / 3);        // 1/3 Abschnitt links vom Start zum Ausweichen
const CHARACTER_START_X = 50;                                   // Startposition des Characters (DrawableObject)
const CAMERA_OFFSET_X = 100;                                    // Character steht 100 px vom linken Canvas-Rand (character.class.js)
const ENEMY_SPAWN_CANVAS_X = 490;                               // rechte Kante der Pause-Buttons im Canvas ((720 + 260) / 2)
const ENEMY_SPAWN_MIN_X = CHARACTER_START_X - CAMERA_OFFSET_X + ENEMY_SPAWN_CANVAS_X;   // = 440, kein Gegner direkt vor den Füßen

// --- Standardwerte, pro Level in levelN.js überschreibbar (segments, chickens, chicks, chilis, speed, platforms, platformChickens, vultures, cacti) ---
const DEFAULT_LEVEL_SEGMENTS = 6;                               // Levellänge in Hintergrund-Abschnitten
const DEFAULT_CHICKENS_PER_SEGMENT = 3;                         // 3 Chickens pro Abschnitt
const DEFAULT_CHICKS_PER_SEGMENT = 1.2;                         // ca. 1,2 Küken pro Abschnitt (schnell, durch Draufspringen oder Chili besiegbar)
const DEFAULT_CHILIS_PER_CHICKEN = 4 / 3;                       // Boden-Chilis: 4 Munition pro 3 Chickens
const DIFFICULTY_SPEED_FACTORS = { easy: 0.8, normal: 1, hard: 1.2 };   // Gegnertempo je nach Option "Schwierigkeit" (Schaden: world.class.js)
const DEFAULT_ENEMY_SPEED = 1;                                  // Faktor auf das Grundtempo von Chickens und Küken
const DEFAULT_PLATFORMS_PER_SEGMENT = 1;                        // Plattformen (zweite Ebene) pro Abschnitt
const PLATFORM_BOSS_DISTANCE = 400;                             // vor dem Endboss bleibt der Boden frei von Plattformen
const HUNTER_MIN_PLATFORM_WIDTH = 192;                          // Jäger nur auf Plattformen ab 3 Kacheln (schmale Treppenstufen sind zu eng)
const PLATFORM_HUNTERS_PER_LEVEL = 3;                           // so viele HunterChickens patrouillieren pro Level auf Plattformen (höchstens 1 pro Plattform)
const VULTURES_PER_CHAPTER = [1, 2, 2];                        // Geier pro Level je Kapitel
const VULTURE_SPAWN_MIN_X = 900;                                // erster Geier erst ein Stück nach dem Start
const VULTURE_BOSS_DISTANCE = 700;                              // Abstand des Reviers zum Endboss
const CACTI_PER_SEGMENT = [0.8, 0, 0];                         // Kakteen pro Abschnitt je Kapitel (nur die Wüste hat welche)
const CACTUS_SPAWN_MIN_X = 600;                                 // erster Kaktus erst ein Stück nach dem Start
const CACTUS_BOSS_DISTANCE = 700;                               // vor dem Endboss bleibt der Boden frei von Kakteen
const PLATFORM_CHICKENS_FROM_CHAPTER = 0;                       // Kapitel ab 0: schon ab Kapitel 1 Hühner auf Plattformen
const PLATFORM_COIN_SHARE = 0.4;                                // bis zu 40 % der Coins liegen als Belohnung auf Plattformen
const LEVEL_CLOUDS_PER_SCREEN = 4;                              // höchstens 4 Wolken pro Bildschirm
const LEVEL_COINS = 10;                                         // Coins im ganzen Level

// Dateinamen sind in jedem Level-Ordner gleich, nur der Ordner unterscheidet sich
const BACKGROUND_LAYER_FILES = [
    'layers/1_sky.png',
    'layers/2_mountains_far.png',
    'layers/3_mesas_mid.png',
    'layers/4_dunes_near.png',
    'layers/5_ground.png'
];

const CLOUD_FILES = [
    'clouds/cloud_1.png',
    'clouds/cloud_2.png',
    'clouds/cloud_3.png'
];

// Reihenfolge = Levelnummer (Index 0 = Level 1)
const LEVEL_CONFIGS = [
    LEVEL1_CONFIG, LEVEL2_CONFIG, LEVEL3_CONFIG, LEVEL4_CONFIG,   // Kapitel 1: Die Wüste
    LEVEL5_CONFIG, LEVEL6_CONFIG, LEVEL7_CONFIG, LEVEL8_CONFIG,   // Kapitel 2: Die Hügel
    LEVEL9_CONFIG, LEVEL10_CONFIG, LEVEL11_CONFIG, LEVEL12_CONFIG // Kapitel 3: Der Mond
];

function hasLevel(levelNumber) {
    return levelNumber >= 1 && levelNumber <= LEVEL_CONFIGS.length;
}

function initLevel(levelNumber) {
    currentLevel = createLevel(LEVEL_CONFIGS[levelNumber - 1], getChapterIndex(levelNumber), isChapterFinale(levelNumber));
}

/**
 * @param {number} levelNumber - Levelnummer ab 1
 * @returns {boolean} true, wenn es das letzte Level seines Kapitels ist (dort wartet ein härterer Boss)
 */
function isChapterFinale(levelNumber) {
    let lastLevelOfChapter = 0;
    for (let i = 0; i < CHAPTERS.length; i++) {
        lastLevelOfChapter += CHAPTERS[i].levels;
        if (levelNumber == lastLevelOfChapter) return true;
    }
    return false;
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
 * Füllt die Level-Regeln aus levelN.js mit den Standardwerten auf.
 * Fehlt chickens/chicks/chilis, wird es aus der Levellänge bzw. der Chicken-Zahl berechnet.
 * @param {Object} config - LEVELn_CONFIG
 * @param {number} chapterIndex - Kapitel ab 0 (Hühner auf Plattformen erst ab PLATFORM_CHICKENS_FROM_CHAPTER)
 * @returns {{segments: number, endX: number, chickens: number, chicks: number, chilis: number, speed: number, platforms: number, platformChickens: number, vultures: number, cacti: number}}
 */
function resolveLevelRules(config, chapterIndex = 0) {
    let segments = config.segments ?? DEFAULT_LEVEL_SEGMENTS;
    let chickens = config.chickens ?? DEFAULT_CHICKENS_PER_SEGMENT * segments;
    let platforms = config.platforms ?? DEFAULT_PLATFORMS_PER_SEGMENT * segments;
    let defaultPlatformChickens = chapterIndex >= PLATFORM_CHICKENS_FROM_CHAPTER ? Math.min(PLATFORM_HUNTERS_PER_LEVEL, platforms) : 0;
    return {
        segments: segments,
        endX: BACKGROUND_WIDTH * segments,                      // so weit kann der Character laufen, dahinter wartet der Endboss
        chickens: chickens,
        chicks: config.chicks ?? Math.round(DEFAULT_CHICKS_PER_SEGMENT * segments),
        chilis: config.chilis ?? Math.ceil(chickens * DEFAULT_CHILIS_PER_CHICKEN),
        speed: config.speed ?? DEFAULT_ENEMY_SPEED,
        platforms: platforms,
        platformChickens: config.platformChickens ?? defaultPlatformChickens,
        vultures: config.vultures ?? VULTURES_PER_CHAPTER[chapterIndex],
        cacti: config.cacti ?? Math.round((CACTI_PER_SEGMENT[chapterIndex] || 0) * segments)
    };
}

function createLevel(config, chapterIndex, isFinale = false) {
    let rules = resolveLevelRules(config, chapterIndex);
    let difficultySpeed = DIFFICULTY_SPEED_FACTORS[loadSettings().difficulty] ?? 1;
    rules.speed *= difficultySpeed;   // alle Gegner: Leicht langsamer, Schwer schneller
    let spawnMaxX = rules.endX - 19;
    let layers = BACKGROUND_LAYER_FILES.map(file => `${config.backgroundFolder}/${file}`);
    let clouds = CLOUD_FILES.map(file => `${config.backgroundFolder}/${file}`);
    let missingCoins = LEVEL_COINS - loadSavedCoins(config.id);   // bereits gesicherte Coins werden nicht neu gespawnt
    let platforms = Platform.spawnRandom(rules.platforms, ENEMY_SPAWN_MIN_X, rules.endX - PLATFORM_BOSS_DISTANCE, PLATFORM_STYLES[chapterIndex],
        PLATFORM_SPLIT_GAPS[chapterIndex], PLATFORM_MAX_TILES_BY_CHAPTER[chapterIndex]);
    platforms = Platform.buildStairs(platforms, PLATFORM_STAIRS_SHARE[chapterIndex], PLATFORM_STYLES[chapterIndex]);   // Hügel: Treppen nach oben
    let cacti = Cactus.spawnRandom(rules.cacti, CACTUS_SPAWN_MIN_X, rules.endX - CACTUS_BOSS_DISTANCE);
    let coins = createCoins(missingCoins, platforms, spawnMaxX);
    let groundEnemies = [
        ...Chicken.spawnRandom(rules.chickens, ENEMY_SPAWN_MIN_X, spawnMaxX, rules.speed),
        ...Chick.spawnRandom(rules.chicks, ENEMY_SPAWN_MIN_X, spawnMaxX, rules.speed)
    ];
    let chilis = ThrowableObject.spawnRandom(rules.chilis, 200, spawnMaxX);
    Cactus.moveOutOfCacti([...coins, ...groundEnemies, ...chilis], cacti);   // nichts steckt im Kaktus
    Chicken.keepApart(groundEnemies, cacti);                                 // verschobene Hühner stehen nicht aufeinander
    let level = new Level(
        [
            ...groundEnemies,
            ...HunterChicken.spawnOnPlatforms(platforms.filter(p => p.width >= HUNTER_MIN_PLATFORM_WIDTH), rules.platformChickens, rules.speed),
            ...Vulture.spawnRandom(rules.vultures, VULTURE_SPAWN_MIN_X, rules.endX - VULTURE_BOSS_DISTANCE, rules.speed),
            new Endboss(rules.endX + 1, chapterIndex, isFinale, difficultySpeed)
        ],
        Clouds.spawnRandom(clouds, -BACKGROUND_WIDTH, rules.endX + BACKGROUND_WIDTH, LEVEL_CLOUDS_PER_SCREEN),
        createBackgroundObjects(layers, -1, rules.segments + 1),   // +1 Abschnitt, damit breite Touch-Bildschirme am Levelende keine Lücke zeigen
        chilis,
        rules.endX,
        coins,
        LEVEL_COINS,
        config.id,
        LEVEL_START_X,
        platforms,
        cacti
    );
    level.chapterIndex = chapterIndex;
    return level;
}

/**
 * Ein Teil der Coins liegt auf Plattformen, der Rest zufällig im Level (aber nie in einer Plattform).
 * @param {number} amount - so viele Coins fehlen noch in diesem Level
 * @param {Platform[]} platforms
 * @param {number} maxX - späteste Position
 * @returns {Coin[]}
 */
function createCoins(amount, platforms, maxX) {
    let onPlatforms = Math.min(platforms.length, Math.floor(amount * PLATFORM_COIN_SHARE));
    let platformCoins = Coin.spawnOnPlatforms(platforms, onPlatforms);
    let otherCoins = Coin.spawnRandom(amount - onPlatforms, 200, maxX);
    Coin.moveOutOfPlatforms(otherCoins, platforms);
    return [...platformCoins, ...otherCoins];
}

// legt alle Ebenen für jeden Abschnitt von firstSegment bis lastSegment nebeneinander
function createBackgroundObjects(layers, firstSegment, lastSegment) {
    let backgroundObjects = [];
    for (let i = firstSegment; i <= lastSegment; i++) {
        layers.forEach(path => {
            backgroundObjects.push(new BackgroundObject(styledBackgroundLayer(path, i), BACKGROUND_WIDTH * i, 0));
        });
    }
    return backgroundObjects;
}
