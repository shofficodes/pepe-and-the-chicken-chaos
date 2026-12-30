/** Lebensanzeige des Endbosses. */
class EndbossStatusBar extends StatusBar {
  /** Erstellt die Lebensanzeige des Endbosses. */
  constructor() {
    super('endboss');
  }


  /**
   * Rechts oben, gespiegelt zur Lebensanzeige des Characters. Wird vor jedem Zeichnen gesetzt,
   * weil der Canvas auf Touch-Geräten breiter als 720 sein kann.
   * @param {number} canvasWidth - Breite des Canvas in Spiel-Pixeln
   */
  alignRight(canvasWidth) {
    this.positionX = canvasWidth - STATUS_BAR_MARGIN - this.width;
  }


  /**
   * Bestimmt das Bild zum Füllstand: ein Balken pro Lebenspunkt (5 Leben = 5 Balken).
   * @returns {number} Index in images
   */
  resolveImageIndex() {
    return Math.round(this.percentage / STATUS_BAR_STEP);
  }
}
