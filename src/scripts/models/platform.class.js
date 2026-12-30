/** One tile is 64 x 64 px (16 x 16 logical pixels). */
const PLATFORM_TILE_SIZE = 64;
/** Look per chapter (index = chapter from 0). */
const PLATFORM_STYLES = ['desert', 'hills', 'moon'];
/** Shortest platform: left + 1 x middle + right. */
const PLATFORM_MIN_TILES = 3;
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


/** Represents a platform made of single tiles that can be landed on. */
class Platform extends DrawableObject {
  tiles = [];


  /**
   * Creates a platform and loads its tiles.
   * @param {number} x - The left edge.
   * @param {number} y - The walkable top edge.
   * @param {number} tileCount - The width in tiles (at least 2: left + right).
   * @param {string} style - The folder in assets/pixart/imgs/platforms (desert, hills, moon).
   */
  constructor(x, y, tileCount, style) {
    super();
    this.positionX = x;
    this.positionY = y;
    this.width = Math.max(tileCount, 2) * PLATFORM_TILE_SIZE;
    this.height = PLATFORM_TILE_SIZE;
    this.tiles = this.createTiles(Math.max(tileCount, 2), style);
  }


  /**
   * Combines the tiles: left edge, middle, right edge.
   * @param {number} tileCount - The number of tiles.
   * @param {string} style - The folder of the platform look.
   * @returns {HTMLImageElement[]} The images from left to right.
   */
  createTiles(tileCount, style) {
    const folder = `assets/pixart/imgs/platforms/${style}`;
    const left = this.createImage(`${folder}/left.png`);
    const middle = this.createImage(`${folder}/middle.png`);
    const right = this.createImage(`${folder}/right.png`);
    const tiles = [left];
    for (let i = 0; i < tileCount - 2; i++) {
      tiles.push(middle);
    }
    tiles.push(right);
    return tiles;
  }


  /**
   * Loads an image in the selected texture style.
   * @param {string} path - The path of the image.
   * @returns {HTMLImageElement} The image.
   */
  createImage(path) {
    const img = new Image();
    img.src = styledAsset(path);
    return img;
  }


  /**
   * Draws all tiles side by side.
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   */
  draw(ctx) {
    for (const [i, tile] of this.tiles.entries()) {
      ctx.drawImage(
        tile,
        this.positionX + i * PLATFORM_TILE_SIZE,
        this.positionY,
        PLATFORM_TILE_SIZE,
        PLATFORM_TILE_SIZE
      );
    }
  }


  /**
   * Spreads platforms across the area. At most PLATFORM_MAX_LINKS gaps are narrow enough to jump across, all others
   * are at least splitGap wide. If there is not enough space, the platforms get narrower and, if necessary, fewer.
   * @param {number} amount - The desired number of platforms.
   * @param {number} minX - The first possible start.
   * @param {number} maxX - The last possible right edge.
   * @param {{style: string, splitGap: number, maxTiles: number}} options - The look of the chapter, the minimum width
   * of gaps that can not be jumped across and the widest platform in tiles.
   * @returns {Platform[]} The new platforms from left to right.
   */
  static spawnRandom(amount, minX, maxX, { style, splitGap, maxTiles }) {
    const range = maxX - minX;
    const tiles = Platform.createTileCounts(amount, maxTiles, range, splitGap);
    const gaps = Platform.createGaps(tiles.length - 1, splitGap);
    const usedSpace = Platform.sum(tiles) * PLATFORM_TILE_SIZE;
    const slack = Platform.distribute(range - usedSpace - Platform.sum(gaps), gaps);
    return Platform.placeInRow(tiles, gaps, minX + slack, style);
  }


  /**
   * Picks random widths and reduces them until all platforms and gaps fit into the area.
   * @param {number} amount - The desired number of platforms.
   * @param {number} maxTiles - The widest platform in tiles.
   * @param {number} range - The available width in px.
   * @param {number} splitGap - The width of the wide gaps.
   * @returns {number[]} The widths in tiles.
   */
  static createTileCounts(amount, maxTiles, range, splitGap) {
    const tiles = Array.from({ length: amount }, () => Platform.randomInt(PLATFORM_MIN_TILES, maxTiles));
    while (tiles.length > 0 && Platform.neededSpace(tiles, splitGap) > range) {
      Platform.shrink(tiles);
    }
    return tiles;
  }


  /**
   * Lines up the platforms, each at a random height.
   * @param {number[]} tiles - The widths in tiles.
   * @param {number[]} gaps - The gaps in between in px.
   * @param {number} startX - The left edge of the first platform.
   * @param {string} style - The look of the chapter.
   * @returns {Platform[]} The new platforms from left to right.
   */
  static placeInRow(tiles, gaps, startX, style) {
    let x = startX;
    return tiles.map(function (tileCount, i) {
      const y = Platform.randomY([PLATFORM_MIN_Y, PLATFORM_MAX_Y]);
      const platform = new Platform(Math.round(x), y, tileCount, style);
      x += tileCount * PLATFORM_TILE_SIZE + (gaps[i] || 0);
      return platform;
    });
  }


  /**
   * Turns wide platforms into stairs: a low and a high step that overlap by one tile. The stairs stay in the area of
   * the old platform, so the rules for the gaps still apply.
   * @param {Platform[]} platforms - The platforms from spawnRandom.
   * @param {number} share - The share of the wide platforms that become stairs (rounded up).
   * @param {string} style - The look of the chapter.
   * @returns {Platform[]} The platforms, sorted by x.
   */
  static buildStairs(platforms, share, style) {
    const wide = platforms.filter(platform => platform.width >= PLATFORM_STAIRS_MIN_TILES * PLATFORM_TILE_SIZE);
    const chosen = wide.sort(() => Math.random() - RANDOM_SORT_OFFSET).slice(0, Math.ceil(wide.length * share));
    return platforms.flatMap(function (platform) {
      return chosen.includes(platform) ? Platform.createStairs(platform, style) : [platform];
    });
  }


  /**
   * Replaces a platform with two steps that lead up to the right or to the left.
   * @param {Platform} platform - The wide platform.
   * @param {string} style - The look of the chapter.
   * @returns {Platform[]} Both steps, sorted by x.
   */
  static createStairs(platform, style) {
    const tiles = platform.width / PLATFORM_TILE_SIZE;
    const lowTiles = Platform.randomInt(2, tiles - 2);
    const highTiles = tiles - lowTiles + 1;
    const isAscending = Math.random() < STAIRS_ASCENDING_CHANCE;
    const secondX = platform.positionX + ((isAscending ? lowTiles : highTiles) - 1) * PLATFORM_TILE_SIZE;
    const lowX = isAscending ? platform.positionX : secondX;
    const highX = isAscending ? secondX : platform.positionX;
    return [
      new Platform(lowX, Platform.randomY(PLATFORM_STEP_LOW_Y), lowTiles, style),
      new Platform(highX, Platform.randomY(PLATFORM_STEP_HIGH_Y), highTiles, style)
    ].sort((platformA, platformB) => platformA.positionX - platformB.positionX);
  }


  /**
   * Picks a random height for a platform.
   * @param {number[]} range - The [smallest, largest] y.
   * @returns {number} The random height in steps of 4 px.
   */
  static randomY(range) {
    return Platform.randomInt(range[0] / PIXEL_SIZE, range[1] / PIXEL_SIZE) * PIXEL_SIZE;
  }


  /**
   * Calculates how much space the platforms and gaps need.
   * @param {number[]} tiles - The widths in tiles.
   * @param {number} splitGap - The width of the wide gaps.
   * @returns {number} The space in px with the smallest possible gaps.
   */
  static neededSpace(tiles, splitGap) {
    const gapCount = Math.max(tiles.length - 1, 0);
    const links = Math.min(PLATFORM_MAX_LINKS, gapCount);
    return Platform.sum(tiles) * PLATFORM_TILE_SIZE + links * PLATFORM_LINK_GAP_MIN + (gapCount - links) * splitGap;
  }


  /**
   * Makes the widest platform one tile narrower. If all are already at the minimum, one platform is removed.
   * @param {number[]} tiles - The tiles per platform.
   */
  static shrink(tiles) {
    const widest = tiles.indexOf(Math.max(...tiles));
    if (tiles[widest] > PLATFORM_MIN_TILES) {
      tiles[widest]--;
    } else {
      tiles.pop();
    }
  }


  /**
   * Creates the minimum gaps: some randomly chosen narrow ones, otherwise wide ones.
   * @param {number} count - The number of gaps.
   * @param {number} splitGap - The width of the wide gaps.
   * @returns {number[]} The gaps in px.
   */
  static createGaps(count, splitGap) {
    const gaps = Array(count).fill(splitGap);
    const indices = [...gaps.keys()].sort(() => Math.random() - RANDOM_SORT_OFFSET).slice(0, PLATFORM_MAX_LINKS);
    for (const i of indices) {
      gaps[i] = PLATFORM_LINK_GAP_MIN;
    }
    return gaps;
  }


  /**
   * Distributes the free space randomly. Narrow gaps get up to PLATFORM_LINK_GAP_MAX, the rest goes to the wide gaps
   * and to the space before the first platform.
   * @param {number} free - The free space in px.
   * @param {number[]} gaps - The gaps, they are changed.
   * @returns {number} The distance before the first platform.
   */
  static distribute(free, gaps) {
    const rest = Platform.widenLinks(free, gaps);
    const splits = gaps.map((gap, i) => (gap > PLATFORM_LINK_GAP_MAX ? i : -1)).filter(i => i >= 0);
    const [startWeight, endWeight, ...splitWeights] = Array.from({ length: splits.length + 2 }, () => Math.random());
    const total = Platform.sum([startWeight, endWeight, ...splitWeights]) || 1;
    for (const [i, gapIndex] of splits.entries()) {
      gaps[gapIndex] += (rest * splitWeights[i]) / total;
    }
    return (rest * startWeight) / total;
  }


  /**
   * Widens the narrow gaps randomly, up to PLATFORM_LINK_GAP_MAX.
   * @param {number} free - The free space in px.
   * @param {number[]} gaps - The gaps, they are changed.
   * @returns {number} The remaining space in px.
   */
  static widenLinks(free, gaps) {
    let rest = free;
    for (const [i, gap] of gaps.entries()) {
      if (gap !== PLATFORM_LINK_GAP_MIN) continue;
      const extra = Math.min(rest, Math.random() * (PLATFORM_LINK_GAP_MAX - PLATFORM_LINK_GAP_MIN));
      gaps[i] += extra;
      rest -= extra;
    }
    return rest;
  }


  /**
   * Adds up numbers.
   * @param {number[]} values - The numbers.
   * @returns {number} The sum.
   */
  static sum(values) {
    return values.reduce((a, b) => a + b, 0);
  }


  /**
   * Picks a random integer, both limits included.
   * @param {number} min - The lower limit.
   * @param {number} max - The upper limit.
   * @returns {number} The random number.
   */
  static randomInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }
}
