/** Werte, die mehrere Dateien brauchen. Diese Datei wird als erste geladen. */

/** Breite und Höhe des Spiels in Spiel-Pixeln */
const GAME_WIDTH = 720;
const GAME_HEIGHT = 480;

/** eine Sekunde in ms */
const SECOND = 1000;
/** ms zwischen zwei Schritten der Spiellogik (60 pro Sekunde) */
const FRAME_INTERVAL = SECOND / 60;
/** ms zwischen zwei Schritten der Schwerkraft (25 pro Sekunde) */
const GRAVITY_INTERVAL = SECOND / 25;
/** ms zwischen zwei Bildern einer Figur (9 pro Sekunde) */
const ANIMATION_INTERVAL = SECOND / 9;
/** ms zwischen zwei Bildern bei Küken und Eiern (15 pro Sekunde) */
const FAST_ANIMATION_INTERVAL = SECOND / 15;

/** positionY der Figuren auf dem Boden */
const GROUND_Y = 350;
/** so lange (ms) gilt eine Figur nach einem Treffer als verletzt */
const HURT_DURATION = 500;
/** Kantenlänge eines Pixels der Pixel-Art in Spiel-Pixeln */
const PIXEL_SIZE = 4;

/** verschiebt Math.random() auf -0,5 bis 0,5, damit sort() eine Liste mischt */
const RANDOM_SORT_OFFSET = 0.5;
/** Chance, dass eine Figur zuerst nach rechts läuft */
const START_RIGHT_CHANCE = 0.5;

/** Wolken: Breite, Mindestabstand und zufälliger Zuschlag in Wolkenbreiten */
const CLOUD_WIDTH = 120;
const CLOUD_MIN_DISTANCE = 90;
const CLOUD_RANDOM_WIDTHS = 3;

/** Mindestabstand zwischen zwei Chilis beim Verteilen (1,5 Breiten) */
const THROWABLE_MIN_DISTANCE = 90;

/** Statusleisten: Bilder pro Leiste in Prozent, voller Wert und Abstand zum Rand */
const STATUS_BAR_STEPS = [0, 20, 40, 60, 80, 100];
const STATUS_BAR_FULL = 100;
const STATUS_BAR_MARGIN = 20;
/** Prozent pro Balken bei Leisten mit fünf Balken (Chilis, Endboss) */
const STATUS_BAR_STEP = 20;
/** ms pro Blinkphase der leeren Lebensanzeige */
const STATUS_BAR_BLINK_INTERVAL = 250;

/** Kapitel-Bonus im Dialog: Start nach dem Aufploppen, Tempo und Schritt beim Hochzählen (ms, ms, Coins) */
const BONUS_COUNT_DELAY = 600;
const BONUS_COUNT_INTERVAL = 30;
const BONUS_COUNT_STEP = 2;
/** Chili-Leiste: Höhe auf dem Canvas und Füllung am Anfang in Prozent */
const CHILI_BAR_POSITION_Y = 70;
const CHILI_BAR_START = 60;
