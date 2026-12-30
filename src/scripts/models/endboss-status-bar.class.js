/** Represents the health bar of the endboss. */
class EndbossStatusBar extends StatusBar {
  /** Creates the health bar of the endboss. */
  constructor() {
    super('endboss');
  }


  /**
   * Places the bar at the top right, mirrored to the health bar of the character. This runs before every drawing,
   * because the canvas can be wider than 720 on touch devices.
   * @param {number} canvasWidth - The width of the canvas in game pixels.
   */
  alignRight(canvasWidth) {
    this.positionX = canvasWidth - STATUS_BAR_MARGIN - this.width;
  }


  /**
   * Determines the image for the fill level: one segment per hp (5 hp = 5 segments).
   * @returns {number} The index in images.
   */
  resolveImageIndex() {
    return Math.round(this.percentage / STATUS_BAR_STEP);
  }
}
