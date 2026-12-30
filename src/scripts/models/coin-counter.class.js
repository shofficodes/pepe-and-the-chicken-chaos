/** Represents the counter for collected coins on the canvas. */
class CoinCounter extends DrawableObject {
  collected = 0;
  total = 0;
  hasMasterCoin = false;
  masterCoinImg;
  /** Display settings. */
  fontSize = 22;
  cartoonFontSize = 24;
  outlineWidth = 5;
  fontWeight = 'normal';
  /** Pixel font from assets/pixart/fonts. */
  fontFamily = "'Silkscreen', monospace";
  /** Same as in the cartoon menus. */
  cartoonFontFamily = "'Balsamiq Sans', sans-serif";
  textColor = '#ffffff';
  /** Same outline color as the sprites. */
  outlineColor = '#222034';
  /** Distance between the coin and the text. */
  textGap = 4;
  /** Distance between the text and the MasterCoin. */
  masterCoinGap = 6;


  /**
   * Creates the counter and preloads the font, otherwise the canvas draws the fallback font first.
   * @param {number} total - Coins in the whole level.
   * @param {number} [positionY] - The height of the display.
   */
  constructor(total, positionY = 115) {
    super().loadImage('assets/pixart/imgs/coin/spin/coin_1.png');
    this.total = total;
    this.positionX = STATUS_BAR_MARGIN;
    this.positionY = positionY;
    this.width = Coin.WIDTH;
    this.height = Coin.HEIGHT;
    this.masterCoinImg = new Image();
    this.masterCoinImg.src = styledAsset('assets/pixart/imgs/coin_complete/spin/coin_1.png');
    if (document.documentElement.dataset.texture === 'cartoon') this.useCartoonFont();
    document.fonts.load(this.getFont());
  }


  /** Uses the font of the cartoon menus. */
  useCartoonFont() {
    this.fontFamily = this.cartoonFontFamily;
    this.fontWeight = 'bold';
    this.fontSize = this.cartoonFontSize;
  }


  /**
   * Combines weight, size and family of the font.
   * @returns {string} The font for ctx.font.
   */
  getFont() {
    return `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
  }


  /**
   * Sets the number of collected coins.
   * @param {number} collected - The collected coins.
   */
  setCollected(collected) {
    this.collected = collected;
  }


  /**
   * Sets whether the MasterCoin appears next to the counter.
   * @param {boolean} hasMasterCoin - True if it is collected.
   */
  setMasterCoin(hasMasterCoin) {
    this.hasMasterCoin = hasMasterCoin;
  }


  /**
   * Draws "collected/total" next to the coin and the MasterCoin behind it.
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   */
  drawText(ctx) {
    const text = `${this.collected}/${this.total}`;
    const x = this.positionX + this.width + this.textGap;
    const textWidth = this.drawOutlinedText(ctx, text, x, this.positionY + this.height / 2);
    this.drawMasterCoin(ctx, x + textWidth + this.masterCoinGap);
  }


  /**
   * Draws a text with an outline.
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   * @param {string} text - The text.
   * @param {number} x - The left edge.
   * @param {number} y - The center of the text.
   * @returns {number} The width of the text in px.
   */
  drawOutlinedText(ctx, text, x, y) {
    ctx.save();
    ctx.font = this.getFont();
    ctx.textBaseline = 'middle';
    ctx.lineWidth = this.outlineWidth;
    ctx.lineJoin = 'miter';
    ctx.strokeStyle = this.outlineColor;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = this.textColor;
    ctx.fillText(text, x, y);
    const textWidth = ctx.measureText(text).width;
    ctx.restore();
    return textWidth;
  }


  /**
   * Draws the MasterCoin if it is collected (in this run or saved).
   * @param {CanvasRenderingContext2D} ctx - The canvas context.
   * @param {number} x - The left edge.
   */
  drawMasterCoin(ctx, x) {
    if (!this.hasMasterCoin) return;
    ctx.drawImage(this.masterCoinImg, x, this.positionY, this.width, this.height);
  }
}
