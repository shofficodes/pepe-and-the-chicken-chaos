/**
 * Platform: second layer above the ground. It is built from tiles: left + n x middle + right. positionY is the
 * walkable top edge (top pixel row of the tiles).
 */

/** One tile is 64 x 64 px (16 x 16 logical pixels). */
const PLATFORM_TILE_SIZE = 64;
/** Look per chapter (index = chapter from 0). */
const PLATFORM_STYLES = ['desert', 'hills', 'moon'];
/** Shortest platform: left + 1 x middle + right. */
const PLATFORM_MIN_TILES = 3;
const PLATFORM_MAX_TILES = 5;
/** Top edge 163 - 183 px above the ground (feet at y 447). */
const PLATFORM_MIN_Y = 264;
/** Pepe jumps up to 195 px high, anything higher is out of reach. */
const PLATFORM_MAX_Y = 284;
/** Gap that Pepe can jump across from platform to platform. */
const PLATFORM_LINK_GAP_MIN = 140;
const PLATFORM_LINK_GAP_MAX = 200;
/** Maximum number of direct jumps from platform to platform per level. */
const PLATFORM_MAX_LINKS = 2;
/** All other gaps are too wide to jump across (per chapter, jumps are longer on the moon). */
const PLATFORM_SPLIT_GAPS = [450, 450, 600];
/** Hills: wider platforms that are turned into stairs. */
const PLATFORM_MAX_TILES_BY_CHAPTER = [5, 6, 5];
/** Share of the platforms (from PLATFORM_STAIRS_MIN_TILES on) that become stairs, per chapter. */
const PLATFORM_STAIRS_SHARE = [0, 0.7, 0];
/** Stairs: lower step with at least 2 tiles, upper step with at least 3 (1 tile overlaps). */
const PLATFORM_STAIRS_MIN_TILES = 4;
/** Lower step: 139 - 147 px above the ground, reachable from the ground. */
const PLATFORM_STEP_LOW_Y = [300, 308];
/**
 * Upper step: 203 - 207 px, only reachable from the lower step (jump up to 195). Higher is not possible, otherwise
 * Pepe is hidden behind the status bars.
 */
const PLATFORM_STEP_HIGH_Y = [240, 244];
/** Chance that the stairs lead up to the right. */
const STAIRS_ASCENDING_CHANCE = 0.5;
