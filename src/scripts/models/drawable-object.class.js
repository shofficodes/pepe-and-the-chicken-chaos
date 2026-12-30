/** Basis für alles, was auf das Canvas gezeichnet wird. */
class DrawableObject {
  positionX = 50;
  positionY = 350;
  height = 100;
  width = 100;
  img;
  imageCache = [];
  currentImage = 0;


  /**
   * Setzt das aktuelle Bild im gewählten Grafikstil.
   * @param {string} path - Pfad wie im Code (assets/pixart/...)
   */
  loadImage(path) {
    this.img = new Image();
    this.img.src = styledAsset(path);
  }


  /**
   * Lädt mehrere Bilder in den imageCache. Der Schlüssel bleibt der Pfad aus dem Code, auch bei anderen Grafikstilen.
   * @param {string[]} paths - Pfade wie im Code (assets/pixart/...)
   */
  loadImages(paths) {
    for (const path of paths) {
      const img = new Image();
      img.src = styledAsset(path);
      this.imageCache[path] = img;
    }
  }


  /**
   * So weit wird das Bild unter positionY gezeichnet.
   * @returns {number} Abstand in px, normalerweise 0
   */
  getImageDrop() {
    return 0;
  }


  /**
   * Zeichnet die Hitbox als blauen Rahmen (Option "Hitboxen anzeigen").
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
   */
  drawFrame(ctx) {
    if (!areHitboxesVisible || !this.hasVisibleHitbox()) return;
    const width = this.width - this.offset.left - this.offset.right;
    const height = this.height - this.offset.top - this.offset.bottom;
    ctx.beginPath();
    ctx.lineWidth = '2';
    ctx.strokeStyle = 'blue';
    ctx.rect(this.positionX + this.offset.left, this.positionY + this.offset.top, width, height);
    ctx.stroke();
  }


  /**
   * Prüft, ob für dieses Objekt eine Hitbox angezeigt wird.
   * @returns {boolean} true für Character, Hühner, Küken, Endboss und Kakteen
   */
  hasVisibleHitbox() {
    return [Character, Chicken, Chick, Endboss, Cactus].some(type => this instanceof type);
  }
}
