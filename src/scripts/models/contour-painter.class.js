/** Zeichnet Konturen um Plattformen, Figuren und Gegenstände (Werte in contour-config.js). */
class ContourPainter {
  world;
  /** fertige Konturen, pro Bild und Größe nur einmal berechnet */
  contours = new Map();

  /**
   * @param {WorldView} world - Spielwelt, auf deren Canvas gezeichnet wird
   */
  constructor(world) {
    this.world = world;
  }

  /**
   * Prüft, ob der gewählte Grafikstil Konturen hat.
   * @returns {boolean} true, wenn Konturen gezeichnet werden
   */
  isEnabled() {
    return CONTOUR_STYLES.includes(currentTextureStyle);
  }

  /**
   * Zeichnet die Kontur einer Figur oder eines Gegenstands. Beim Spiegeln ist positionX negiert (WorldView.flipImage),
   * für die Sichtprüfung zählt die Position in der Spielwelt.
   * @param {DrawableObject} object - das Objekt, dessen Bild danach gezeichnet wird
   */
  drawAroundObject(object) {
    let worldX = object.otherDirection ? -object.positionX : object.positionX;
    if (!object.img.naturalWidth || !this.isOnScreen(worldX, object.width)) return;
    let isCharacter = object === this.world.character;
    let key = [object.img.src, object.width, object.height, isCharacter].join('|');
    let contour = this.getContour(key, () => {
      let rings = isCharacter ? CONTOUR_CHARACTER_RINGS : this.createRings(this.getRadius(object.height));
      return this.createContour(this.createObjectMask(object), rings);
    });
    this.drawContour(contour, object, object.positionY + object.getImageDrop());
  }

  /**
   * Zeichnet die Kontur um eine ganze Plattform, damit zwischen den Kacheln keine Trennlinien entstehen.
   * @param {Platform} platform - die Plattform, die danach gezeichnet wird
   */
  drawAroundPlatform(platform) {
    let isLoaded = platform.tiles.every(tile => tile.naturalWidth);
    if (!isLoaded || !this.isOnScreen(platform.positionX, platform.width)) return;
    let key = [platform.tiles[0].src, platform.width, platform.height].join('|');
    let contour = this.getContour(key, () => {
      return this.createContour(this.createPlatformMask(platform), this.createRings(CONTOUR_PLATFORM_RADIUS));
    });
    this.drawContour(contour, platform, platform.positionY);
  }

  /**
   * Prüft, ob ein Objekt samt Kontur gerade im Bild ist.
   * @param {number} worldX - linke Kante in der Spielwelt
   * @param {number} width - Breite in px
   * @returns {boolean} true, wenn es zu sehen ist
   */
  isOnScreen(worldX, width) {
    let screenX = worldX + this.world.cameraX;
    return screenX + width >= -CONTOUR_PADDING && screenX <= getGameCanvasWidth(this.world.canvas) + CONTOUR_PADDING;
  }

  /**
   * Holt eine Kontur aus dem Speicher oder berechnet sie beim ersten Mal.
   * @param {string} key - Bild und Größe
   * @param {function(): HTMLCanvasElement} create - berechnet die Kontur
   * @returns {HTMLCanvasElement} die Kontur
   */
  getContour(key, create) {
    if (!this.contours.has(key)) this.contours.set(key, create());
    return this.contours.get(key);
  }

  /**
   * Zeichnet eine fertige Kontur auf das Spielfeld.
   * @param {HTMLCanvasElement} contour - die Kontur
   * @param {DrawableObject} object - Objekt, zu dem sie gehört
   * @param {number} y - obere Kante des Bilds
   */
  drawContour(contour, object, y) {
    let x = object.positionX - CONTOUR_PADDING;
    let width = object.width + 2 * CONTOUR_PADDING;
    let height = object.height + 2 * CONTOUR_PADDING;
    this.world.ctx.drawImage(contour, x, y - CONTOUR_PADDING, width, height);
  }

  /**
   * Bestimmt die Breite der dunklen Kontur: große Figuren bekommen eine breitere.
   * @param {number} height - Bildhöhe in px
   * @returns {number} Breite in px
   */
  getRadius(height) {
    return Math.min(CONTOUR_MAX_RADIUS, Math.max(CONTOUR_MIN_RADIUS, height / CONTOUR_HEIGHT_DIVISOR));
  }

  /**
   * @param {number} radius - Breite der dunklen Kontur in px
   * @returns {{dark: Object, light: Object}} Breite und Farbe beider Ringe
   */
  createRings(radius) {
    return {
      dark: { radius, color: CONTOUR_DARK_COLOR },
      light: { radius: radius + CONTOUR_LIGHT_EXTRA, color: CONTOUR_LIGHT_COLOR }
    };
  }

  /**
   * Erstellt eine leere Zeichenfläche mit Platz für die Kontur, das Objekt beginnt bei (0, 0).
   * @param {DrawableObject} object - das Objekt
   * @returns {CanvasRenderingContext2D} die Zeichenfläche
   */
  createMaskContext(object) {
    let canvas = document.createElement('canvas');
    canvas.width = Math.ceil((object.width + 2 * CONTOUR_PADDING) * CONTOUR_RESOLUTION);
    canvas.height = Math.ceil((object.height + 2 * CONTOUR_PADDING) * CONTOUR_RESOLUTION);
    let ctx = canvas.getContext('2d');
    ctx.scale(CONTOUR_RESOLUTION, CONTOUR_RESOLUTION);
    ctx.translate(CONTOUR_PADDING, CONTOUR_PADDING);
    ctx.imageSmoothingQuality = 'high';
    return ctx;
  }

  /**
   * @param {DrawableObject} object - Figur oder Gegenstand
   * @returns {HTMLCanvasElement} Zeichenfläche mit dem aktuellen Bild
   */
  createObjectMask(object) {
    let ctx = this.createMaskContext(object);
    ctx.drawImage(object.img, 0, 0, object.width, object.height);
    return ctx.canvas;
  }

  /**
   * @param {Platform} platform - die Plattform
   * @returns {HTMLCanvasElement} Zeichenfläche mit allen Kacheln
   */
  createPlatformMask(platform) {
    let ctx = this.createMaskContext(platform);
    ctx.translate(-platform.positionX, -platform.positionY);
    platform.draw(ctx);
    return ctx.canvas;
  }

  /**
   * Legt den hellen Ring hinter den dunklen und schneidet das Objekt aus, damit nur die Kontur übrig bleibt.
   * @param {HTMLCanvasElement} mask - Zeichenfläche mit dem Objekt
   * @param {{dark: Object, light: Object}} rings - Breite und Farbe beider Ringe
   * @returns {HTMLCanvasElement} die Kontur
   */
  createContour(mask, rings) {
    let contour = mask.cloneNode();
    let ctx = contour.getContext('2d');
    ctx.drawImage(this.createRing(mask, rings.dark), 0, 0);
    ctx.globalCompositeOperation = 'destination-over';
    ctx.drawImage(this.createRing(mask, rings.light), 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(mask, 0, 0);
    return contour;
  }

  /**
   * Zeichnet das Objekt im Kreis versetzt und färbt die so vergrößerte Form ein.
   * @param {HTMLCanvasElement} mask - Zeichenfläche mit dem Objekt
   * @param {{radius: number, color: string}} ring - Breite in px und Farbe
   * @returns {HTMLCanvasElement} die eingefärbte Form
   */
  createRing(mask, { radius, color }) {
    let layer = mask.cloneNode();
    let ctx = layer.getContext('2d');
    let distance = radius * CONTOUR_RESOLUTION;
    for (let i = 0; i < CONTOUR_STEPS; i++) {
      let angle = (i / CONTOUR_STEPS) * 2 * Math.PI;
      ctx.drawImage(mask, Math.cos(angle) * distance, Math.sin(angle) * distance);
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, mask.width, mask.height);
    return layer;
  }
}
