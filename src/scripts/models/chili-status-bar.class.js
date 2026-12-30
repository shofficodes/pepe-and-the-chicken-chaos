/** Zeigt den Chili-Vorrat mit dem Icon der ausgewählten Waffe. */
class ChiliStatusBar extends StatusBar {
  /** Maße im Statusbar-Bild (240x56): links das Chili-Icon, ab x=48 die Leiste */
  static SOURCE_WIDTH = 240;
  static SOURCE_HEIGHT = 56;
  static ICON_SOURCE_WIDTH = 44;
  weapon;
  /** eigenes Bild der Waffe (z. B. Kaktus), sonst wird das Chili-Icon umgefärbt */
  weaponIcon;


  /** Erstellt die Chili-Leiste mit dem Icon der ausgewählten Waffe. */
  constructor() {
    super('chili', CHILI_BAR_POSITION_Y, CHILI_BAR_START);
    this.weapon = getEquippedItem('weapon');
    if (this.weapon.throwImg) {
      this.weaponIcon = new Image();
      this.weaponIcon.src = styledAsset(this.weapon.throwImg);
    }
  }


  /**
   * Bestimmt das Bild zum Füllstand.
   * @returns {number} Index in images
   */
  resolveImageIndex() {
    return Math.round(this.percentage / STATUS_BAR_STEP);
  }


  /**
   * Zeichnet Leiste und Icon getrennt, damit nur das Icon die ausgewählte Waffe zeigt.
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
   */
  draw(ctx) {
    if (!this.img.complete || !this.img.naturalWidth) return;
    const iconWidth = (ChiliStatusBar.ICON_SOURCE_WIDTH * this.width) / ChiliStatusBar.SOURCE_WIDTH;
    this.drawBar(ctx, iconWidth);
    ctx.filter = this.weapon.filter;
    if (this.weaponIcon) {
      this.drawWeaponIcon(ctx, iconWidth);
    } else {
      this.drawChiliIcon(ctx, iconWidth);
    }
    ctx.filter = 'none';
  }


  /**
   * Die Bilder der anderen Grafikstile sind höher aufgelöst als die Pixel-Art.
   * @returns {number} Bildpixel pro Pixel der Maße SOURCE_WIDTH und SOURCE_HEIGHT
   */
  getSourceScale() {
    return this.img.naturalWidth / ChiliStatusBar.SOURCE_WIDTH;
  }


  /**
   * Zeichnet die Leiste rechts neben dem Icon.
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
   * @param {number} iconWidth - Breite des Icons im Spiel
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
   * Zeichnet das Chili-Icon aus dem Statusbar-Bild, umgefärbt durch den Filter der Waffe.
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
   * @param {number} iconWidth - Breite des Icons im Spiel
   */
  drawChiliIcon(ctx, iconWidth) {
    const scale = this.getSourceScale();
    const sourceWidth = ChiliStatusBar.ICON_SOURCE_WIDTH * scale;
    const sourceHeight = ChiliStatusBar.SOURCE_HEIGHT * scale;
    ctx.drawImage(this.img, 0, 0, sourceWidth, sourceHeight, this.positionX, this.positionY, iconWidth, this.height);
  }


  /**
   * Passt ein eigenes Waffenbild proportional in den Icon-Bereich ein.
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
   * @param {number} iconWidth - Breite des Icon-Bereichs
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
