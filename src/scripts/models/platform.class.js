/** Plattform aus einzelnen Kacheln, auf der man landen kann. */
class Platform extends DrawableObject {
  tiles = [];


  /**
   * @param {number} x - linke Kante
   * @param {number} y - begehbare Oberkante
   * @param {number} tileCount - Breite in Kacheln (mindestens 2: links + rechts)
   * @param {string} style - Ordner unter assets/pixart/imgs/platforms (desert, hills, moon)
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
   * Stellt die Kacheln zusammen: Rand links, Mitte, Rand rechts.
   * @param {number} tileCount - Anzahl der Kacheln
   * @param {string} style - Ordner der Plattform-Optik
   * @returns {HTMLImageElement[]} Bilder von links nach rechts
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
   * Lädt ein Bild im gewählten Grafikstil.
   * @param {string} path - Pfad des Bilds
   * @returns {HTMLImageElement} das Bild
   */
  createImage(path) {
    const img = new Image();
    img.src = styledAsset(path);
    return img;
  }


  /**
   * Zeichnet alle Kacheln nebeneinander.
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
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
   * Verteilt Plattformen über den Bereich. Höchstens PLATFORM_MAX_LINKS Lücken sind schmal genug zum
   * Rüberspringen, alle anderen mindestens splitGap breit. Reicht der Platz nicht, werden
   * Plattformen schmaler und notfalls weniger.
   * @param {number} amount - gewünschte Anzahl Plattformen
   * @param {number} minX - frühester Start
   * @param {number} maxX - späteste rechte Kante
   * @param {{style: string, splitGap: number, maxTiles: number}} options - Optik des Kapitels, Mindestbreite der Lücken,
   * über die man nicht springen kann, und breiteste Plattform in Kacheln
   * @returns {Platform[]} die neuen Plattformen von links nach rechts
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
   * Lost die Breiten aus und verkleinert sie, bis alle Plattformen samt Lücken in den Bereich passen.
   * @param {number} amount - gewünschte Anzahl Plattformen
   * @param {number} maxTiles - breiteste Plattform in Kacheln
   * @param {number} range - verfügbare Breite in px
   * @param {number} splitGap - Breite der Trennungen
   * @returns {number[]} Breiten in Kacheln
   */
  static createTileCounts(amount, maxTiles, range, splitGap) {
    const tiles = Array.from({ length: amount }, () => Platform.randomInt(PLATFORM_MIN_TILES, maxTiles));
    while (tiles.length > 0 && Platform.neededSpace(tiles, splitGap) > range) {
      Platform.shrink(tiles);
    }
    return tiles;
  }


  /**
   * Stellt die Plattformen nebeneinander auf, jede in zufälliger Höhe.
   * @param {number[]} tiles - Breiten in Kacheln
   * @param {number[]} gaps - Lücken dazwischen in px
   * @param {number} startX - linke Kante der ersten Plattform
   * @param {string} style - Optik des Kapitels
   * @returns {Platform[]} die neuen Plattformen von links nach rechts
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
   * Macht aus breiten Plattformen Treppen: eine niedrige Stufe und eine hohe, die eine Kachel überlappen.
   * Die Treppe bleibt auf der Fläche der alten Plattform, so gelten die Lücken-Regeln weiter.
   * @param {Platform[]} platforms - aus spawnRandom
   * @param {number} share - Anteil der breiten Plattformen, die zur Treppe werden (aufgerundet)
   * @param {string} style - Optik des Kapitels
   * @returns {Platform[]} nach x sortiert
   */
  static buildStairs(platforms, share, style) {
    const wide = platforms.filter(platform => platform.width >= PLATFORM_STAIRS_MIN_TILES * PLATFORM_TILE_SIZE);
    const chosen = wide.sort(() => Math.random() - RANDOM_SORT_OFFSET).slice(0, Math.ceil(wide.length * share));
    return platforms.flatMap(function (platform) {
      return chosen.includes(platform) ? Platform.createStairs(platform, style) : [platform];
    });
  }


  /**
   * Ersetzt eine Plattform durch zwei Stufen, aufwärts nach rechts oder nach links.
   * @param {Platform} platform - die breite Plattform
   * @param {string} style - Optik des Kapitels
   * @returns {Platform[]} beide Stufen, nach x sortiert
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
   * @param {number[]} range - [kleinstes, größtes] y
   * @returns {number} zufällige Höhe im 4-px-Raster
   */
  static randomY(range) {
    return Platform.randomInt(range[0] / PIXEL_SIZE, range[1] / PIXEL_SIZE) * PIXEL_SIZE;
  }


  /**
   * @param {number[]} tiles - Breiten in Kacheln
   * @param {number} splitGap - Breite der Trennungen
   * @returns {number} Platz in px bei kleinstmöglichen Lücken
   */
  static neededSpace(tiles, splitGap) {
    const gapCount = Math.max(tiles.length - 1, 0);
    const links = Math.min(PLATFORM_MAX_LINKS, gapCount);
    return Platform.sum(tiles) * PLATFORM_TILE_SIZE + links * PLATFORM_LINK_GAP_MIN + (gapCount - links) * splitGap;
  }


  /**
   * Macht die breiteste Plattform eine Kachel schmaler. Sind alle schon minimal, fällt eine Plattform weg.
   * @param {number[]} tiles - Kacheln pro Plattform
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
   * Mindestlücken: zufällig gewählte schmale Verbindungen, sonst breite Trennungen.
   * @param {number} count - Anzahl Lücken
   * @param {number} splitGap - Breite der Trennungen
   * @returns {number[]} Lücken in px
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
   * Verteilt den freien Platz zufällig: Verbindungen höchstens bis PLATFORM_LINK_GAP_MAX, der Rest geht
   * an die breiten Lücken und an den Rand vor der ersten Plattform.
   * @param {number} free - freier Platz in px
   * @param {number[]} gaps - Lücken, werden verändert
   * @returns {number} Abstand vor der ersten Plattform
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
   * Verbreitert die schmalen Verbindungen zufällig, höchstens bis PLATFORM_LINK_GAP_MAX.
   * @param {number} free - freier Platz in px
   * @param {number[]} gaps - Lücken, werden verändert
   * @returns {number} übriger Platz in px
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
   * Summiert Zahlen.
   * @param {number[]} values - die Zahlen
   * @returns {number} Summe
   */
  static sum(values) {
    return values.reduce((a, b) => a + b, 0);
  }


  /**
   * Wählt eine zufällige ganze Zahl, beide Grenzen eingeschlossen.
   * @param {number} min - untere Grenze
   * @param {number} max - obere Grenze
   * @returns {number} Zufallszahl
   */
  static randomInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }
}
