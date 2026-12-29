/** Basis für alles, was sich bewegt: Leben, Kollision und Animationen. */
class MovableObjects extends DrawableObject {
  speed = 0.15;
  otherDirection = false;
  hp = 100;
  offset = {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0
  };
  /** aktueller Frame einer einmal abgespielten Animation */
  onceFrame = 0;
  speedY = 0;
  acceleration = 2.5;
  /** Absprung nach oben */
  jumpSpeed = 30;

  /**
   * Prüft, ob sich die Hitboxen zweier Objekte berühren.
   * @param {DrawableObject} other - das andere Objekt
   * @returns {boolean} true, wenn sie sich überschneiden
   */
  isColliding(other) {
    return (
      this.positionX + this.width - this.offset.right > other.positionX + other.offset.left &&
      this.positionY + this.height - this.offset.bottom > other.positionY + other.offset.top &&
      this.positionX + this.offset.left < other.positionX + other.width - other.offset.right &&
      this.positionY + this.offset.top < other.positionY + other.height - other.offset.bottom
    );
  }

  /**
   * Spielt eine Animation genau einmal ab und ruft danach onFinished auf.
   * @param {string[]} images - Bilder der Animation
   * @param {Function} onFinished - wird nach dem letzten Bild aufgerufen
   */
  playOnce(images, onFinished) {
    if (this.onceFrame < images.length) {
      this.img = this.imageCache[images[this.onceFrame]];
      this.onceFrame++;
    } else {
      onFinished();
    }
  }

  /**
   * Zeigt das nächste Bild einer Animation, die sich endlos wiederholt.
   * @param {string[]} images - Bilder der Animation
   */
  playAnimation(images) {
    let i = this.currentImage % images.length;
    this.img = this.imageCache[images[i]];
    this.currentImage++;
  }

  /** Lässt das Objekt fallen, solange es in der Luft ist oder gerade nach oben springt. */
  applyGravity() {
    setStoppableInterval(() => {
      if (this.isAboveGround() || this.speedY > 0) {
        this.positionY -= this.speedY;
        this.speedY -= this.acceleration;
      }
    }, GRAVITY_INTERVAL);
  }

  /**
   * @returns {boolean} true, wenn das Objekt über der Bodenlinie ist
   */
  isAboveGround() {
    return this.positionY < GROUND_Y;
  }

  /** Bewegt das Objekt einen Schritt in Blickrichtung (otherDirection = true: nach rechts). */
  moveInDirection() {
    if (this.otherDirection) {
      this.moveRight();
    } else {
      this.moveLeft();
    }
  }

  /** Bewegt das Objekt einen Schritt nach links. */
  moveLeft() {
    this.positionX -= this.speed;
  }

  /** Bewegt das Objekt einen Schritt nach rechts. */
  moveRight() {
    this.positionX += this.speed;
  }

  /** Springt nach oben. */
  jump() {
    this.speedY = this.jumpSpeed;
  }

  /**
   * Zieht Leben ab, höchstens bis 0.
   * @param {number} [damage] - abgezogene Leben
   */
  hit(damage = 10) {
    this.hp -= damage;
    if (this.hp < 0) {
      this.hp = 0;
    } else {
      this.lastHit = new Date().getTime();
    }
  }

  /**
   * Prüft, ob keine Leben mehr übrig sind.
   * @returns {boolean} true bei 0 Leben
   */
  isDead() {
    return this.hp == 0;
  }

  /**
   * Prüft, ob das Objekt links aus dem Level gelaufen ist.
   * @returns {boolean} true, wenn es nicht mehr zu sehen ist
   */
  hasLeftLevel() {
    return this.positionX + this.width < 0;
  }

  /**
   * Standard: Gegner lassen sich nicht zertreten und verletzen immer (Huhn und Küken überschreiben das)
   * @param {Character} character - der Spieler
   * @returns {boolean} true, wenn der Gegner zertreten wird
   */
  canBeStompedBy(character) {
    return false;
  }

  /**
   * Prüft, ob eine Berührung ungefährlich ist (Gegner überschreiben das).
   * @returns {boolean} true, wenn der Gegner nicht verletzt
   */
  isHarmless() {
    return false;
  }

  /**
   * Prüft, ob dieses Objekt gerade von oben auf ein anderes fällt.
   * @param {MovableObjects} target - das Objekt darunter
   * @returns {boolean} true, wenn es fällt und das Ziel berührt
   */
  isFallingOn(target) {
    return this.speedY < 0 && this.isAboveGround() && this.isColliding(target);
  }

  /**
   * @returns {boolean} true kurz nach einem Treffer (HURT_DURATION)
   */
  isHurt() {
    return new Date().getTime() - this.lastHit < HURT_DURATION;
  }
}
