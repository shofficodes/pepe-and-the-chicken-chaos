/**
 * Plattform: zweite Ebene über dem Boden. Wird aus Kacheln zusammengesetzt: links + n x mitte + rechts.
 * positionY ist die begehbare Oberkante (oberste Pixelzeile der Kacheln).
 */

/** eine Kachel ist 64 x 64 px (16 x 16 logische Pixel) */
const PLATFORM_TILE_SIZE = 64;
/** Optik pro Kapitel (Index = Kapitel ab 0) */
const PLATFORM_STYLES = ['desert', 'hills', 'moon'];
/** kürzeste Plattform: links + 1 x mitte + rechts */
const PLATFORM_MIN_TILES = 3;
const PLATFORM_MAX_TILES = 5;
/** Oberkante 163 - 183 px über dem Boden (Füße bei y 447), */
const PLATFORM_MIN_Y = 264;
/** Pepe springt max. 195 px hoch: höher ist nicht mehr erreichbar */
const PLATFORM_MAX_Y = 284;
/** Lücke, über die Pepe von Plattform zu Plattform springen kann */
const PLATFORM_LINK_GAP_MIN = 140;
const PLATFORM_LINK_GAP_MAX = 200;
/** höchstens so oft pro Level direkt von Plattform zu Plattform */
const PLATFORM_MAX_LINKS = 2;
/** alle anderen Lücken sind zu breit zum Rüberspringen (pro Kapitel; Mond: weitere Sprünge) */
const PLATFORM_SPLIT_GAPS = [450, 450, 600];
/** Hügel: breitere Plattformen, daraus werden Treppen */
const PLATFORM_MAX_TILES_BY_CHAPTER = [5, 6, 5];
/** so viele Plattformen (ab PLATFORM_STAIRS_MIN_TILES) werden zur Treppe, pro Kapitel */
const PLATFORM_STAIRS_SHARE = [0, 0.7, 0];
/** eine Treppe: untere Stufe mind. 2 Kacheln, obere mind. 3 (1 Kachel überlappt) */
const PLATFORM_STAIRS_MIN_TILES = 4;
/** untere Stufe: 139 - 147 px über dem Boden, vom Boden aus erreichbar */
const PLATFORM_STEP_LOW_Y = [300, 308];
/**
 * obere Stufe: 203 - 207 px, nur über die untere Stufe erreichbar (Sprung max. 195);
 * höher geht nicht, sonst steht Pepe hinter der Anzeige oben links
 */
const PLATFORM_STEP_HIGH_Y = [240, 244];
/** Chance, dass eine Treppe nach rechts aufwärts führt */
const STAIRS_ASCENDING_CHANCE = 0.5;
