/** Statusleiste, je nach Füllstand mit einem anderen Bild. */
class StatusBar extends DrawableObject {
  images = [];
  percentage = 100;


  /**
   * Lädt die Bilder der Leiste und setzt den Anfangswert.
   * @param {string} [type] - Ordner der Bilder, z. B. health
   * @param {number} [positionY] - Höhe auf dem Canvas
   * @param {number} [percentage] - Füllstand von 0 bis 100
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
   * Setzt den Füllstand und das passende Bild.
   * @param {number} percentage - Füllstand von 0 bis 100
   */
  setPercentage(percentage) {
    this.percentage = percentage;
    const path = this.images[this.resolveImageIndex()];
    this.img = this.imageCache[path];
  }


  /**
   * Prüft, ob die leere Leiste beim Blinken gerade unsichtbar ist.
   * @returns {boolean} true, wenn sie nicht gezeichnet wird
   */
  isHiddenByBlink() {
    const blinkPhase = Math.floor(new Date().getTime() / STATUS_BAR_BLINK_INTERVAL) % 2;
    const isEmpty = this.resolveImageIndex() === 0;
    const isDead = this.percentage === 0;
    return isEmpty && !isDead && blinkPhase === 0;
  }


  /**
   * Wählt das Bild zum aktuellen Wert: voll nur bei genau 100 Prozent, sonst eine Stufe je überschrittener Grenze.
   * @returns {number} Platz in images (0 = leer, 5 = voll)
   */
  resolveImageIndex() {
    if (this.percentage === STATUS_BAR_FULL) return STATUS_BAR_STEPS.length - 1;
    return STATUS_BAR_STEPS.filter(step => step > 0 && step < STATUS_BAR_FULL && this.percentage > step).length;
  }
}
