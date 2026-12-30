/** Only these texture styles get contours. */
const CONTOUR_STYLES = ['cartoon'];
/** Space (px) for the contour around the image. */
const CONTOUR_PADDING = 4;
/** Contours are calculated at double size, so that they stay sharp at high resolutions. */
const CONTOUR_RESOLUTION = 2;
/** Number of times the shape is drawn in a circle, more steps result in a rounder contour. */
const CONTOUR_STEPS = 16;
const CONTOUR_DARK_COLOR = '#412337e6';
const CONTOUR_LIGHT_COLOR = '#fff0c4d9';
/** The bright ring is this much wider (px) than the dark one. */
const CONTOUR_LIGHT_EXTRA = 0.95;
/** Width (px) of the dark contour around enemies and items: image height / DIVISOR, limited to MIN and MAX. */
const CONTOUR_HEIGHT_DIVISOR = 44;
const CONTOUR_MIN_RADIUS = 1;
const CONTOUR_MAX_RADIUS = 1.65;
/** Width of the dark contour around platforms (px). */
const CONTOUR_PLATFORM_RADIUS = 1.1;
/** Pepe gets a thinner, semi-transparent contour. */
const CONTOUR_CHARACTER_RINGS = {
  dark: { radius: 0.9, color: '#41233780' },
  light: { radius: 1.4, color: '#fff0c466' }
};


/** Draws dark and bright contours around platforms, figures and items, so that they stand out from the background. */
class ContourPainter {
  world;
  /** Finished contours, calculated only once per image and size. */
  contours = new Map();


  /**
   * Creates the painter for a game world.
   * @param {WorldView} world - The game world with the canvas to draw on.
   */
  constructor(world) {
    this.world = world;
  }


  /**
   * Checks whether the selected texture style has contours.
   * @returns {boolean} True if contours are drawn.
   */
  isEnabled() {
    return CONTOUR_STYLES.includes(currentTextureStyle);
  }


  /**
   * Draws the contour of a figure or an item. positionX is negative while mirroring (WorldView.flipImage), so the
   * visibility check uses the position in the game world.
   * @param {DrawableObject} object - The object whose image is drawn afterwards.
   */
  drawAroundObject(object) {
    const worldX = object.otherDirection ? -object.positionX : object.positionX;
    if (!object.img.naturalWidth || !this.isOnScreen(worldX, object.width)) return;
    const isCharacter = object === this.world.character;
    const key = [object.img.src, object.width, object.height, isCharacter].join('|');
    const contour = this.getContour(key, () => {
      const rings = isCharacter ? CONTOUR_CHARACTER_RINGS : this.createRings(this.getRadius(object.height));
      return this.createContour(this.createObjectMask(object), rings);
    });
    this.drawContour(contour, object, object.positionY + object.getImageDrop());
  }


  /**
   * Draws the contour around a whole platform, so that there are no lines between the tiles.
   * @param {Platform} platform - The platform that is drawn afterwards.
   */
  drawAroundPlatform(platform) {
    const isLoaded = platform.tiles.every(tile => tile.naturalWidth);
    if (!isLoaded || !this.isOnScreen(platform.positionX, platform.width)) return;
    const key = [platform.tiles[0].src, platform.width, platform.height].join('|');
    const contour = this.getContour(key, () => {
      return this.createContour(this.createPlatformMask(platform), this.createRings(CONTOUR_PLATFORM_RADIUS));
    });
    this.drawContour(contour, platform, platform.positionY);
  }


  /**
   * Checks whether an object and its contour are currently visible.
   * @param {number} worldX - The left edge in the game world.
   * @param {number} width - The width in px.
   * @returns {boolean} True if it is visible.
   */
  isOnScreen(worldX, width) {
    const screenX = worldX + this.world.cameraX;
    return screenX + width >= -CONTOUR_PADDING && screenX <= getGameCanvasWidth(this.world.canvas) + CONTOUR_PADDING;
  }


  /**
   * Returns a contour from the cache or creates it the first time.
   * @param {string} key - The image and the size.
   * @param {function(): HTMLCanvasElement} create - The function that creates the contour.
   * @returns {HTMLCanvasElement} The contour.
   */
  getContour(key, create) {
    if (!this.contours.has(key)) this.contours.set(key, create());
    return this.contours.get(key);
  }


  /**
   * Draws a finished contour on the playing field.
   * @param {HTMLCanvasElement} contour - The contour.
   * @param {DrawableObject} object - The object it belongs to.
   * @param {number} y - The top edge of the image.
   */
  drawContour(contour, object, y) {
    const x = object.positionX - CONTOUR_PADDING;
    const width = object.width + 2 * CONTOUR_PADDING;
    const height = object.height + 2 * CONTOUR_PADDING;
    this.world.ctx.drawImage(contour, x, y - CONTOUR_PADDING, width, height);
  }


  /**
   * Determines the width of the dark contour, large figures get a wider one.
   * @param {number} height - The image height in px.
   * @returns {number} The width in px.
   */
  getRadius(height) {
    return Math.min(CONTOUR_MAX_RADIUS, Math.max(CONTOUR_MIN_RADIUS, height / CONTOUR_HEIGHT_DIVISOR));
  }


  /**
   * Returns the settings for the dark and the bright ring.
   * @param {number} radius - The width of the dark contour in px.
   * @returns {{dark: Object, light: Object}} The width and color of both rings.
   */
  createRings(radius) {
    return {
      dark: { radius, color: CONTOUR_DARK_COLOR },
      light: { radius: radius + CONTOUR_LIGHT_EXTRA, color: CONTOUR_LIGHT_COLOR }
    };
  }


  /**
   * Creates an empty canvas with space for the contour, the object starts at (0, 0).
   * @param {DrawableObject} object - The object.
   * @returns {CanvasRenderingContext2D} The canvas.
   */
  createMaskContext(object) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((object.width + 2 * CONTOUR_PADDING) * CONTOUR_RESOLUTION);
    canvas.height = Math.ceil((object.height + 2 * CONTOUR_PADDING) * CONTOUR_RESOLUTION);
    const ctx = canvas.getContext('2d');
    ctx.scale(CONTOUR_RESOLUTION, CONTOUR_RESOLUTION);
    ctx.translate(CONTOUR_PADDING, CONTOUR_PADDING);
    ctx.imageSmoothingQuality = 'high';
    return ctx;
  }


  /**
   * Draws a figure or an item on its own canvas.
   * @param {DrawableObject} object - The figure or item.
   * @returns {HTMLCanvasElement} The canvas with the current image.
   */
  createObjectMask(object) {
    const ctx = this.createMaskContext(object);
    ctx.drawImage(object.img, 0, 0, object.width, object.height);
    return ctx.canvas;
  }


  /**
   * Draws a whole platform on its own canvas.
   * @param {Platform} platform - The platform.
   * @returns {HTMLCanvasElement} The canvas with all tiles.
   */
  createPlatformMask(platform) {
    const ctx = this.createMaskContext(platform);
    ctx.translate(-platform.positionX, -platform.positionY);
    platform.draw(ctx);
    return ctx.canvas;
  }


  /**
   * Puts the bright ring behind the dark one and cuts out the object, so that only the contour is left.
   * @param {HTMLCanvasElement} mask - The canvas with the object.
   * @param {{dark: Object, light: Object}} rings - The width and color of both rings.
   * @returns {HTMLCanvasElement} The contour.
   */
  createContour(mask, rings) {
    const contour = mask.cloneNode();
    const ctx = contour.getContext('2d');
    ctx.drawImage(this.createRing(mask, rings.dark), 0, 0);
    ctx.globalCompositeOperation = 'destination-over';
    ctx.drawImage(this.createRing(mask, rings.light), 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(mask, 0, 0);
    return contour;
  }


  /**
   * Draws the object several times in a circle and colors the enlarged shape.
   * @param {HTMLCanvasElement} mask - The canvas with the object.
   * @param {{radius: number, color: string}} ring - The width in px and the color.
   * @returns {HTMLCanvasElement} The colored shape.
   */
  createRing(mask, { radius, color }) {
    const layer = mask.cloneNode();
    const ctx = layer.getContext('2d');
    const distance = radius * CONTOUR_RESOLUTION;
    for (let i = 0; i < CONTOUR_STEPS; i++) {
      const angle = (i / CONTOUR_STEPS) * 2 * Math.PI;
      ctx.drawImage(mask, Math.cos(angle) * distance, Math.sin(angle) * distance);
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, mask.width, mask.height);
    return layer;
  }
}
