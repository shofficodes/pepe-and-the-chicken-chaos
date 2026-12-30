/** Ei, das Gegner werfen oder abwerfen. */
class Egg extends MovableObjects {
  width = 56;
  height = 56;
  /** Unterkante liegt dann auf dem Boden (wie bei den Chilis) */
  groundY = 394;
  splashSize = 112;
  offset = {
    top: 12,
    left: 12,
    right: 12,
    bottom: 8
  };
  rotationImages = [
    'assets/pixart/imgs/enemies/endboss/egg/rotation/1.png',
    'assets/pixart/imgs/enemies/endboss/egg/rotation/2.png',
    'assets/pixart/imgs/enemies/endboss/egg/rotation/3.png',
    'assets/pixart/imgs/enemies/endboss/egg/rotation/4.png'
  ];
  splashImages = [
    'assets/pixart/imgs/enemies/endboss/egg/splash/1.png',
    'assets/pixart/imgs/enemies/endboss/egg/splash/2.png',
    'assets/pixart/imgs/enemies/endboss/egg/splash/3.png',
    'assets/pixart/imgs/enemies/endboss/egg/splash/4.png',
    'assets/pixart/imgs/enemies/endboss/egg/splash/5.png'
  ];
  isFlying = true;
  isFinished = false;
  /** wird vom Endboss beim Wurf gesetzt */
  damage;
  speedX;
  flightIntervalId;
  animationIntervalId;


  /**
   * Wirft ein Ei im Bogen auf eine Zielposition.
   * @param {number} x - Startposition (links)
   * @param {number} y - Startposition (oben)
   * @param {number} targetX - hier soll das Ei landen (Mitte des Characters beim Wurf)
   * @param {number} damage - Schaden bei einem Treffer (steigt pro Kapitel, siehe ENDBOSS_CHAPTER_SETTINGS)
   * @param {number} size - Breite und Höhe in px (Hitbox und Platsch wachsen mit)
   * @param {number} speedY - Startgeschwindigkeit nach oben (0 = fallen lassen, z. B. vom Geier)
   */
  constructor(x, y, targetX, damage, size = EGG_DEFAULT_SIZE, speedY = EGG_SPEED_Y) {
    super().loadImage('assets/pixart/imgs/enemies/endboss/egg/rotation/1.png');
    this.loadImages(this.rotationImages);
    this.loadImages(this.splashImages);
    this.setSize(size);
    this.positionX = x;
    this.positionY = y;
    this.damage = damage;
    this.speedY = speedY;
    this.speedX = this.aimAt(targetX);
    this.flightIntervalId = setStoppableInterval(() => this.updateFlight(), FRAME_INTERVAL);
    this.animationIntervalId = setStoppableInterval(() => this.updateAnimation(), FAST_ANIMATION_INTERVAL);
  }


  /**
   * Passt Bild, Hitbox, Platsch und Landehöhe an die Größe an.
   * @param {number} size - Breite und Höhe in px
   */
  setSize(size) {
    const scale = size / EGG_DEFAULT_SIZE;
    this.width = size;
    this.height = size;
    this.splashSize = size * 2;
    this.groundY = EGG_GROUND_BOTTOM - size;
    for (const side of Object.keys(this.offset)) {
      this.offset[side] *= scale;
    }
  }


  /**
   * Berechnet die Geschwindigkeit nach vorne, mit der das Ei bei targetX auf dem Boden landet.
   * Fallen gelassene Eier (ohne Schwung nach oben) dürfen auch senkrecht fallen.
   * @param {number} targetX - Ziel auf der x-Achse
   * @returns {number} Pixel pro Frame (negativ = nach links)
   */
  aimAt(targetX) {
    const fallHeight = this.groundY - this.positionY;
    const frames = (this.speedY + Math.sqrt(this.speedY ** 2 + 2 * EGG_GRAVITY * fallHeight)) / EGG_GRAVITY;
    const distance = targetX - (this.positionX + this.width / 2);
    const minSpeed = this.speedY > 0 ? EGG_MIN_SPEED_X : 0;
    const speed = Math.min(EGG_MAX_SPEED_X, Math.max(minSpeed, Math.abs(distance) / frames));
    return Math.sign(distance) * speed;
  }


  /** Bewegt das Ei auf seiner Flugbahn, am Boden zerplatzt es. */
  updateFlight() {
    this.positionX += this.speedX;
    this.positionY -= this.speedY;
    this.speedY -= EGG_GRAVITY;
    if (this.positionY >= this.groundY) {
      this.positionY = this.groundY;
      this.splash();
    }
  }


  /**
   * Ei zerplatzt (am Boden oder am Character): größeres Bild, unten mittig verankert.
   */
  splash() {
    if (!this.isFlying) return;
    this.isFlying = false;
    clearInterval(this.flightIntervalId);
    const centerX = this.positionX + this.width / 2;
    const bottomY = this.positionY + this.height;
    this.width = this.splashSize;
    this.height = this.splashSize;
    this.positionX = centerX - this.width / 2;
    this.positionY = bottomY - this.height;
    this.onceFrame = 0;
  }


  /** Zeigt das nächste Bild: Drehen im Flug, danach Zerplatzen. */
  updateAnimation() {
    if (this.isFlying) {
      this.playAnimation(this.rotationImages);
    } else {
      this.playOnce(this.splashImages, () => this.finish());
    }
  }


  /** Markiert das Ei als fertig, damit die Welt es entfernt. */
  finish() {
    this.isFinished = true;
    clearInterval(this.animationIntervalId);
  }


  /**
   * @param {Character} character - der Character
   * @returns {boolean} true, wenn das fliegende Ei den Character trifft
   */
  hits(character) {
    return this.isFlying && character.isColliding(this);
  }
}
