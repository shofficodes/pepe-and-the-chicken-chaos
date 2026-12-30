/** Base class for everything that is drawn on the canvas. */
class DrawableObject {
  positionX = 50;
  positionY = 350;
  height = 100;
  width = 100;
  img;
  imageCache = [];
  currentImage = 0;


  /**
   * Sets the current image in the selected texture style.
   * @param {string} path - The path as in the code (assets/pixart/...).
   */
  loadImage(path) {
    this.img = this.createImage(path);
  }


  /**
   * Loads several images into the imageCache. The key is always the path from the code, even in other texture styles.
   * @param {string[]} paths - The paths as in the code (assets/pixart/...).
   */
  loadImages(paths) {
    for (const path of paths) {
      this.imageCache[path] = this.createImage(path);
    }
  }


  /**
   * Creates an image in the selected texture style. The loading screen waits for the images of a new level.
   * @param {string} path - The path as in the code (assets/pixart/...).
   * @returns {HTMLImageElement} The image.
   */
  createImage(path) {
    const img = new Image();
    img.src = styledAsset(path);
    if (isLoading) levelImages.push(img);
    return img;
  }


  /**
   * Returns how far the image is drawn below positionY.
   * @returns {number} The distance in px, usually 0.
   */
  getImageDrop() {
    return 0;
  }


  /**
   * Draws the hitbox as a blue frame (option "Show hitboxes").
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   */
  drawFrame(ctx) {
    if (!areHitboxesVisible || !this.hasVisibleHitbox()) return;
    const width = this.width - this.offset.left - this.offset.right;
    const height = this.height - this.offset.top - this.offset.bottom;
    ctx.beginPath();
    ctx.lineWidth = '2';
    ctx.strokeStyle = 'blue';
    ctx.rect(this.positionX + this.offset.left, this.positionY + this.offset.top, width, height);
    ctx.stroke();
  }


  /**
   * Checks whether a hitbox is shown for this object.
   * @returns {boolean} True for the character, chickens, chicks, the endboss and cacti.
   */
  hasVisibleHitbox() {
    return [Character, Chicken, Chick, Endboss, Cactus].some(type => this instanceof type);
  }
}
