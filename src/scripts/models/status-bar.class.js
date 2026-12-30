/** Represents a status bar that shows a different image for each fill level. */
class StatusBar extends DrawableObject {
  images = [];
  percentage = 100;


  /**
   * Loads the images of the bar and sets the initial value.
   * @param {string} [type] - The folder of the images, e.g. health.
   * @param {number} [positionY] - The height on the canvas.
   * @param {number} [percentage] - The fill level from 0 to 100.
   */
  constructor(type = 'health', positionY = 20, percentage = 100) {
    super();
    this.images = STATUS_BAR_STEPS.map(step => `assets/pixart/imgs/statusbar/${type}/${step}.png`);
    this.loadImages(this.images);
    this.setPercentage(percentage);
    this.positionX = STATUS_BAR_MARGIN;
    this.positionY = positionY;
    this.width = 175;
    this.height = 50;
  }


  /**
   * Sets the fill level and the matching image.
   * @param {number} percentage - The fill level from 0 to 100.
   */
  setPercentage(percentage) {
    this.percentage = percentage;
    const path = this.images[this.resolveImageIndex()];
    this.img = this.imageCache[path];
  }


  /**
   * Checks whether the empty bar is currently invisible while blinking.
   * @returns {boolean} True if it is not drawn.
   */
  isHiddenByBlink() {
    const blinkPhase = Math.floor(new Date().getTime() / STATUS_BAR_BLINK_INTERVAL) % 2;
    const isEmpty = this.resolveImageIndex() === 0;
    const isDead = this.percentage === 0;
    return isEmpty && !isDead && blinkPhase === 0;
  }


  /**
   * Chooses the image for the current value: full only at exactly 100 percent, otherwise one step per passed limit.
   * @returns {number} The index in images (0 = empty, 5 = full).
   */
  resolveImageIndex() {
    if (this.percentage === STATUS_BAR_FULL) return STATUS_BAR_STEPS.length - 1;
    return STATUS_BAR_STEPS.filter(step => step > 0 && step < STATUS_BAR_FULL && this.percentage > step).length;
  }
}
