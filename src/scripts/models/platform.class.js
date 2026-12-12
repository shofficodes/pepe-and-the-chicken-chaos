// Plattform: zweite Ebene über dem Boden. Wird aus Kacheln zusammengesetzt: links + n x mitte + rechts.
// positionY ist die begehbare Oberkante (oberste Pixelzeile der Kacheln).
const PLATFORM_TILE_SIZE = 64;                          // eine Kachel ist 64 x 64 px (16 x 16 logische Pixel)
const PLATFORM_STYLES = ['desert', 'hills', 'moon'];    // Optik pro Kapitel (Index = Kapitel ab 0)
const PLATFORM_MIN_TILES = 3;                           // kürzeste Plattform: links + 1 x mitte + rechts
const PLATFORM_MAX_TILES = 5;
const PLATFORM_MIN_Y = 264;                             // Oberkante 163 - 183 px über dem Boden (Füße bei y 447),
const PLATFORM_MAX_Y = 284;                             // Pepe springt max. 195 px hoch: höher ist nicht mehr erreichbar
const PLATFORM_LINK_GAP_MIN = 140;                      // Lücke, über die Pepe von Plattform zu Plattform springen kann
const PLATFORM_LINK_GAP_MAX = 200;
const PLATFORM_MAX_LINKS = 2;                           // höchstens so oft pro Level direkt von Plattform zu Plattform
const PLATFORM_SPLIT_GAPS = [450, 450, 600];            // alle anderen Lücken sind zu breit zum Rüberspringen (pro Kapitel; Mond: weitere Sprünge)
const PLATFORM_MAX_TILES_BY_CHAPTER = [5, 6, 5];        // Hügel: breitere Plattformen, daraus werden Treppen
const PLATFORM_STAIRS_SHARE = [0, 0.7, 0];              // so viele Plattformen (ab PLATFORM_STAIRS_MIN_TILES) werden zur Treppe, pro Kapitel
const PLATFORM_STAIRS_MIN_TILES = 4;                    // eine Treppe: untere Stufe mind. 2 Kacheln, obere mind. 3 (1 Kachel überlappt)
const PLATFORM_STEP_LOW_Y = [300, 308];                 // untere Stufe: 139 - 147 px über dem Boden, vom Boden aus erreichbar
const PLATFORM_STEP_HIGH_Y = [240, 244];                // obere Stufe: 203 - 207 px, nur über die untere Stufe erreichbar (Sprung max. 195);
                                                        // höher geht nicht, sonst steht Pepe hinter der Anzeige oben links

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

    createTiles(tileCount, style) {
        let folder = `assets/pixart/imgs/platforms/${style}`;
        let left = this.createImage(`${folder}/left.png`);
        let middle = this.createImage(`${folder}/middle.png`);
        let right = this.createImage(`${folder}/right.png`);
        let tiles = [left];
        for (let i = 0; i < tileCount - 2; i++) tiles.push(middle);
        tiles.push(right);
        return tiles;
    }

    createImage(path) {
        let img = new Image();
        img.src = styledAsset(path);
        return img;
    }

    draw(ctx) {
        this.tiles.forEach((tile, i) => {
            ctx.drawImage(tile, this.positionX + i * PLATFORM_TILE_SIZE, this.positionY, PLATFORM_TILE_SIZE, PLATFORM_TILE_SIZE);
        });
    }

    /**
     * Verteilt Plattformen über den Bereich. Höchstens PLATFORM_MAX_LINKS Lücken sind schmal genug zum
     * Rüberspringen, alle anderen mindestens splitGap breit. Reicht der Platz nicht, werden
     * Plattformen schmaler und notfalls weniger.
     * @param {number} amount - gewünschte Anzahl Plattformen
     * @param {number} minX - frühester Start
     * @param {number} maxX - späteste rechte Kante
     * @param {string} style - Optik des Kapitels
     * @param {number} splitGap - Mindestbreite der Lücken, über die man nicht springen kann
     * @param {number} [maxTiles] - breiteste Plattform in Kacheln
     * @returns {Platform[]}
     */
    static spawnRandom(amount, minX, maxX, style, splitGap = PLATFORM_SPLIT_GAPS[0], maxTiles = PLATFORM_MAX_TILES) {
        let range = maxX - minX;
        let tiles = Array.from({ length: amount }, () => Platform.randomInt(PLATFORM_MIN_TILES, maxTiles));
        while (tiles.length > 0 && Platform.neededSpace(tiles, splitGap) > range) {
            Platform.shrink(tiles);
        }
        let gaps = Platform.createGaps(tiles.length - 1, splitGap);
        let slack = Platform.distribute(range - Platform.sum(tiles) * PLATFORM_TILE_SIZE - Platform.sum(gaps), gaps);
        let platforms = [];
        let x = minX + slack;
        tiles.forEach((tileCount, i) => {
            let y = Platform.randomY([PLATFORM_MIN_Y, PLATFORM_MAX_Y]);
            platforms.push(new Platform(Math.round(x), y, tileCount, style));
            x += tileCount * PLATFORM_TILE_SIZE + (gaps[i] || 0);
        });
        return platforms;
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
        let wide = platforms.filter(platform => platform.width >= PLATFORM_STAIRS_MIN_TILES * PLATFORM_TILE_SIZE);
        let chosen = wide.sort(() => Math.random() - 0.5).slice(0, Math.ceil(wide.length * share));
        return platforms.flatMap(platform => {
            let tiles = platform.width / PLATFORM_TILE_SIZE;
            if (!chosen.includes(platform)) return [platform];
            let lowTiles = Platform.randomInt(2, tiles - 2);
            let highTiles = tiles - lowTiles + 1;
            let isAscending = Math.random() < 0.5;   // aufwärts nach rechts oder nach links
            let lowX = isAscending ? platform.positionX : platform.positionX + (highTiles - 1) * PLATFORM_TILE_SIZE;
            let highX = isAscending ? platform.positionX + (lowTiles - 1) * PLATFORM_TILE_SIZE : platform.positionX;
            return [
                new Platform(lowX, Platform.randomY(PLATFORM_STEP_LOW_Y), lowTiles, style),
                new Platform(highX, Platform.randomY(PLATFORM_STEP_HIGH_Y), highTiles, style)
            ].sort((a, b) => a.positionX - b.positionX);
        });
    }

    /**
     * @param {number[]} range - [kleinstes, größtes] y
     * @returns {number} zufällige Höhe im 4-px-Raster
     */
    static randomY(range) {
        return Platform.randomInt(range[0] / 4, range[1] / 4) * 4;
    }

    /**
     * @param {number[]} tiles - Breiten in Kacheln
     * @param {number} splitGap - Breite der Trennungen
     * @returns {number} Platz in px bei kleinstmöglichen Lücken
     */
    static neededSpace(tiles, splitGap) {
        let gapCount = Math.max(tiles.length - 1, 0);
        let links = Math.min(PLATFORM_MAX_LINKS, gapCount);
        return Platform.sum(tiles) * PLATFORM_TILE_SIZE + links * PLATFORM_LINK_GAP_MIN + (gapCount - links) * splitGap;
    }

    // breiteste Plattform eine Kachel schmaler, sind alle schon minimal: eine Plattform weniger
    static shrink(tiles) {
        let widest = tiles.indexOf(Math.max(...tiles));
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
        let gaps = Array(count).fill(splitGap);
        let indices = [...gaps.keys()].sort(() => Math.random() - 0.5).slice(0, PLATFORM_MAX_LINKS);
        indices.forEach(i => gaps[i] = PLATFORM_LINK_GAP_MIN);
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
        gaps.forEach((gap, i) => {
            if (gap !== PLATFORM_LINK_GAP_MIN) return;
            let extra = Math.min(free, Math.random() * (PLATFORM_LINK_GAP_MAX - PLATFORM_LINK_GAP_MIN));
            gaps[i] += extra;
            free -= extra;
        });
        let splits = gaps.map((gap, i) => gap > PLATFORM_LINK_GAP_MAX ? i : -1).filter(i => i >= 0);
        let weights = [Math.random(), Math.random(), ...splits.map(() => Math.random())];   // Rand vorne, Rand hinten, Trennungen
        let total = Platform.sum(weights) || 1;
        splits.forEach((gapIndex, i) => gaps[gapIndex] += free * weights[i + 2] / total);
        return free * weights[0] / total;
    }

    static sum(values) {
        return values.reduce((a, b) => a + b, 0);
    }

    static randomInt(min, max) {
        return min + Math.floor(Math.random() * (max - min + 1));
    }
}
