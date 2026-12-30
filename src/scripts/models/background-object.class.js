/** Eine Ebene des Hintergrunds. */
class BackgroundObject extends MovableObjects {
  width = GAME_WIDTH;
  height = GAME_HEIGHT;


  /**
   * Lädt ein Hintergrundbild und setzt es an seine Position.
   * @param {string} imagePath - Pfad des Bilds
   * @param {number} x - linke Kante
   * @param {number} y - obere Kante
   */
  constructor(imagePath, x, y) {
    super().loadImage(imagePath);
    this.positionX = x;
    this.positionY = y;
  }
}
