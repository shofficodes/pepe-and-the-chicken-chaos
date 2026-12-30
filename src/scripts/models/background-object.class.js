/** Represents a layer of the background. */
class BackgroundObject extends MovableObjects {
  width = GAME_WIDTH;
  height = GAME_HEIGHT;


  /**
   * Loads a background image and sets its position.
   * @param {string} imagePath - The path of the image.
   * @param {number} x - The left edge.
   * @param {number} y - The top edge.
   */
  constructor(imagePath, x, y) {
    super().loadImage(imagePath);
    this.positionX = x;
    this.positionY = y;
  }
}
