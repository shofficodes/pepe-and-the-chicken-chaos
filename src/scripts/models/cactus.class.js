/** Kaktus: Hindernis am Boden, verletzt bei Berührung. */
class Cactus extends DrawableObject {
  /**
   * Erstellt einen Kaktus am Boden.
   * @param {number} x - linke Kante
   * @param {Object} type - Eintrag aus CACTUS_TYPES
   */
  constructor(x, type = CACTUS_TYPES[0]) {
    super().loadImage(type.path);
    this.positionX = x;
    this.width = type.width;
    this.height = type.height;
    this.positionY = CACTUS_GROUND_BOTTOM - type.height;
    this.offset = { ...type.offset };
  }


  /**
   * Liefert die linke Kante der Hitbox.
   * @returns {number} x in px
   */
  getHitboxLeft() {
    return this.positionX + this.offset.left;
  }


  /**
   * Liefert die rechte Kante der Hitbox.
   * @returns {number} x in px
   */
  getHitboxRight() {
    return this.positionX + this.width - this.offset.right;
  }


  /**
   * Liefert die obere Kante der Hitbox.
   * @returns {number} y in px
   */
  getHitboxTop() {
    return this.positionY + this.offset.top;
  }


  /**
   * Sucht den nächsten Kaktus links.
   * @param {Cactus[]} cacti - Kakteen des Levels
   * @param {number} x - linke Kante der Hitbox des Läufers
   * @returns {{cactus: Cactus, gap: number}|null} nächster Kaktus links von x und die Luft bis dorthin
   */
  static findLeft(cacti, x) {
    let next = null;
    for (const cactus of cacti) {
      const gap = x - cactus.getHitboxRight();
      if (gap >= 0 && (!next || gap < next.gap)) next = { cactus: cactus, gap: gap };
    }
    return next;
  }


  /**
   * Sucht den nächsten Kaktus rechts.
   * @param {Cactus[]} cacti - Kakteen des Levels
   * @param {number} x - rechte Kante der Hitbox des Läufers
   * @returns {{cactus: Cactus, gap: number}|null} nächster Kaktus rechts von x und die Luft bis dorthin
   */
  static findRight(cacti, x) {
    let next = null;
    for (const cactus of cacti) {
      const gap = cactus.getHitboxLeft() - x;
      if (gap >= 0 && (!next || gap < next.gap)) next = { cactus: cactus, gap: gap };
    }
    return next;
  }


  /**
   * Prüft, ob ein Bereich einen Kaktus berührt.
   * @param {Cactus[]} cacti - Kakteen des Levels
   * @param {number} left - linke Kante eines Bereichs
   * @param {number} right - rechte Kante
   * @param {number} [margin] - zusätzlicher Abstand
   * @returns {boolean} true, wenn der Bereich einen Kaktus berührt
   */
  static touchesAny(cacti, left, right, margin = 0) {
    return cacti.some(cactus => right + margin > cactus.getHitboxLeft() && left - margin < cactus.getHitboxRight());
  }


  /**
   * Schiebt Objekte am Boden (Coins, Chilis, Gegner), die beim Spawn im Kaktus oder direkt dahinter stecken, nach rechts weg
   * (Gegner laufen nach links: so haben sie Anlauf zum Drüberspringen).
   * Was hoch genug darüber schwebt, bleibt (Belohnung fürs Drüberspringen).
   * @param {DrawableObject[]} objects - Objekte am Boden
   * @param {Cactus[]} cacti - Kakteen des Levels
   */
  static moveOutOfCacti(objects, cacti) {
    for (const object of objects) {
      for (const cactus of cacti) {
        const isLow = object.positionY + object.height > cactus.getHitboxTop();
        const overlaps =
          object.positionX + object.width > cactus.positionX &&
          object.positionX < cactus.positionX + cactus.width + CACTUS_ITEM_CLEARANCE;
        if (!isLow || !overlaps) continue;
        const shift = cactus.positionX + cactus.width + CACTUS_ITEM_CLEARANCE - object.positionX;
        object.positionX += shift;
        if (object.patrolHomeX !== undefined) object.patrolHomeX += shift;
      }
    }
  }


  /**
   * Verteilt Kakteen zufällig mit Mindestabstand CACTUS_MIN_GAP (reicht der Platz nicht, entsprechend weniger).
   * @param {number} amount - gewünschte Anzahl
   * @param {number} minX - frühester Spawn
   * @param {number} maxX - spätester Spawn
   * @returns {Cactus[]}
   */
  static spawnRandom(amount, minX, maxX) {
    const count = Math.min(amount, Math.floor((maxX - minX) / CACTUS_MIN_GAP) + 1);
    if (count <= 0) return [];
    const freeSpace = maxX - minX - (count - 1) * CACTUS_MIN_GAP;
    const offsets = Array.from({ length: count }, () => Math.random() * freeSpace).sort((a, b) => a - b);
    return offsets.map((offset, i) => new Cactus(minX + offset + i * CACTUS_MIN_GAP, Cactus.randomType()));
  }


  /**
   * Wählt zufällig eine Kaktus-Art.
   * @returns {Object} Eintrag aus CACTUS_TYPES
   */
  static randomType() {
    return Math.random() < CACTUS_TYPES[0].share ? CACTUS_TYPES[0] : CACTUS_TYPES[1];
  }
}
