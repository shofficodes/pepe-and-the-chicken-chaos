/** Chili bar: height on the canvas and initial fill level in percent. */
const CHILI_BAR_POSITION_Y = 70;
const CHILI_BAR_START = 60;


/** Shows the chili ammo with the icon of the selected weapon. */
class ChiliStatusBar extends StatusBar {
  /** Dimensions in the status bar image (240x56): chili icon on the left, the bar starts at x=48. */
  static SOURCE_WIDTH = 240;
  static SOURCE_HEIGHT = 56;
  static ICON_SOURCE_WIDTH = 44;
  /** Own image of the weapon (e.g. cactus) instead of the chili icon. */
  weaponIcon;
  /** Chili icon in another color (e.g. jalapeno), otherwise the one from the status bar image is shown. */
  chiliIcon;


  /** Creates the chili bar with the icon of the selected weapon. */
  constructor() {
    super('chili', CHILI_BAR_POSITION_Y, CHILI_BAR_START);
    const weapon = getEquippedItem('weapon');
    if (weapon.throwImg) this.weaponIcon = this.createImage(weapon.throwImg);
    if (weapon.iconImg) this.chiliIcon = this.createImage(weapon.iconImg);
  }


  /**
   * Determines the image for the fill level.
   * @returns {number} The index in images.
   */
  resolveImageIndex() {
    return Math.round(this.percentage / STATUS_BAR_STEP);
  }


  /**
   * Draws the bar and the icon separately, so that only the icon shows the selected weapon.
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   */
  draw(ctx) {
    if (!this.img.complete || !this.img.naturalWidth) return;
    const iconWidth = (ChiliStatusBar.ICON_SOURCE_WIDTH * this.width) / ChiliStatusBar.SOURCE_WIDTH;
    this.drawBar(ctx, iconWidth);
    if (this.weaponIcon) {
      this.drawWeaponIcon(ctx, iconWidth);
    } else {
      this.drawChiliIcon(ctx, iconWidth);
    }
  }


  /**
   * Returns the scale of the image. The images of the other texture styles have a higher resolution than the pixel
   * art.
   * @returns {number} The image pixels per pixel of SOURCE_WIDTH and SOURCE_HEIGHT.
   */
  getSourceScale() {
    return this.img.naturalWidth / ChiliStatusBar.SOURCE_WIDTH;
  }


  /**
   * Draws the bar to the right of the icon.
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   * @param {number} iconWidth - The width of the icon in the game.
   */
  drawBar(ctx, iconWidth) {
    const scale = this.getSourceScale();
    const sourceX = ChiliStatusBar.ICON_SOURCE_WIDTH * scale;
    const sourceWidth = (ChiliStatusBar.SOURCE_WIDTH - ChiliStatusBar.ICON_SOURCE_WIDTH) * scale;
    const sourceHeight = ChiliStatusBar.SOURCE_HEIGHT * scale;
    const x = this.positionX + iconWidth;
    const width = this.width - iconWidth;
    ctx.drawImage(this.img, sourceX, 0, sourceWidth, sourceHeight, x, this.positionY, width, this.height);
  }


  /**
   * Draws the chili icon: the one of the weapon or the one from the status bar image.
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   * @param {number} iconWidth - The width of the icon in the game.
   */
  drawChiliIcon(ctx, iconWidth) {
    if (this.chiliIcon?.naturalWidth) {
      ctx.drawImage(this.chiliIcon, this.positionX, this.positionY, iconWidth, this.height);
      return;
    }
    const scale = this.getSourceScale();
    const sourceWidth = ChiliStatusBar.ICON_SOURCE_WIDTH * scale;
    const sourceHeight = ChiliStatusBar.SOURCE_HEIGHT * scale;
    ctx.drawImage(this.img, 0, 0, sourceWidth, sourceHeight, this.positionX, this.positionY, iconWidth, this.height);
  }


  /**
   * Fits an own weapon image proportionally into the icon area.
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   * @param {number} iconWidth - The width of the icon area.
   */
  drawWeaponIcon(ctx, iconWidth) {
    const icon = this.weaponIcon;
    if (!icon.complete || !icon.naturalWidth) return;
    const fit = Math.min(iconWidth / icon.naturalWidth, this.height / icon.naturalHeight);
    const width = icon.naturalWidth * fit;
    const height = icon.naturalHeight * fit;
    const x = this.positionX + (iconWidth - width) / 2;
    const y = this.positionY + (this.height - height) / 2;
    ctx.drawImage(icon, x, y, width, height);
  }
}
