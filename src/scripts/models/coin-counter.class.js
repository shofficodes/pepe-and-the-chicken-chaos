/** Zähler für gesammelte Coins, auf das Canvas gezeichnet. */
class CoinCounter extends DrawableObject {
  collected = 0;
  total = 0;
  hasMasterCoin = false;
  masterCoinImg;
  /** Anzeige-Einstellungen (zum Optimieren) */
  fontSize = 22;
  cartoonFontSize = 24;
  outlineWidth = 5;
  fontWeight = 'normal';
  /** Pixel-Schrift aus assets/pixart/fonts */
  fontFamily = "'Silkscreen', monospace";
  /** wie die Cartoon-Menüs */
  cartoonFontFamily = "'Chalkboard SE', 'Arial Rounded MT Bold', sans-serif";
  textColor = '#ffffff';
  /** gleiche Outline-Farbe wie die Sprites */
  outlineColor = '#222034';
  /** Abstand zwischen Coin und Text */
  textGap = 4;
  /** Abstand zwischen Text und MasterCoin */
  masterCoinGap = 6;

  /**
   * Die Schrift wird vorgeladen, sonst zeichnet das Canvas zuerst die Ersatzschrift.
   * @param {number} total - Coins im ganzen Level
   * @param {number} [positionY] - Höhe der Anzeige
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
    if (document.documentElement.dataset.texture == 'cartoon') this.useCartoonFont();
    document.fonts.load(this.getFont());
  }

  /** Schrift wie in den Cartoon-Menüs. */
  useCartoonFont() {
    this.fontFamily = this.cartoonFontFamily;
    this.fontWeight = 'bold';
    this.fontSize = this.cartoonFontSize;
  }

  /**
   * Setzt Stärke, Größe und Familie der Schrift zusammen.
   * @returns {string} Schrift für ctx.font
   */
  getFont() {
    return `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
  }

  /**
   * Setzt die Anzahl der gesammelten Coins.
   * @param {number} collected - gesammelte Coins
   */
  setCollected(collected) {
    this.collected = collected;
  }

  /**
   * Legt fest, ob der MasterCoin neben dem Zähler erscheint.
   * @param {boolean} hasMasterCoin - true, wenn er gesammelt ist
   */
  setMasterCoin(hasMasterCoin) {
    this.hasMasterCoin = hasMasterCoin;
  }

  /**
   * Zeichnet "gesammelt/gesamt" neben den Coin und dahinter den MasterCoin.
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
   */
  drawText(ctx) {
    let text = `${this.collected}/${this.total}`;
    let x = this.positionX + this.width + this.textGap;
    let textWidth = this.drawOutlinedText(ctx, text, x, this.positionY + this.height / 2);
    this.drawMasterCoin(ctx, x + textWidth + this.masterCoinGap);
  }

  /**
   * Zeichnet einen Text mit Umrandung.
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
   * @param {string} text - der Text
   * @param {number} x - linke Kante
   * @param {number} y - Mitte des Textes
   * @returns {number} Breite des Textes in px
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
    let textWidth = ctx.measureText(text).width;
    ctx.restore();
    return textWidth;
  }

  /**
   * Zeichnet den MasterCoin, wenn er gesammelt ist (in diesem Durchlauf oder gespeichert).
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
   * @param {number} x - linke Kante
   */
  drawMasterCoin(ctx, x) {
    if (!this.hasMasterCoin) return;
    ctx.drawImage(this.masterCoinImg, x, this.positionY, this.width, this.height);
  }
}
