/** Chili: liegt am Boden, wird eingesammelt und geworfen. */
class ThrowableObject extends MovableObjects {
  width = 60;
  height = 60;
  positionY = 390;
  offset = {
    top: 25,
    left: 5,
    right: 5,
    bottom: 5
  };
  /** Wurf-Einstellungen (zum Optimieren) */

  /** Pixel pro Frame nach vorne */
  throwSpeedX = 7.5;
  /** Startgeschwindigkeit nach oben */
  throwSpeedY = 12.5;
  /** wie stark die Chili pro Frame nach unten gezogen wird */
  gravity = 0.8;
  /** Höhe, auf der die Chili aufschlägt */
  groundY = 390;
  /** Geschwindigkeit von Rotation und Splash */
  animationFps = 15;
  /** Größe der Splash-Animation */
  splashSize = 120;
  /** so weit (Anteil der Höhe) ragt der Splash über den Aufschlagpunkt */
  splashAnchorY = 0.75;
  /** Hitbox-Rand der fliegenden Chili */
  flightOffset = 10;
  /** Hitbox-Rand des Splashs */
  splashOffset = 15;
  rotationImages = [
    'assets/pixart/imgs/throwable/rotation/rotation_1.png',
    'assets/pixart/imgs/throwable/rotation/rotation_2.png',
    'assets/pixart/imgs/throwable/rotation/rotation_3.png',
    'assets/pixart/imgs/throwable/rotation/rotation_4.png'
  ];
  splashImages = [
    'assets/pixart/imgs/throwable/splash/splash_1.png',
    'assets/pixart/imgs/throwable/splash/splash_2.png',
    'assets/pixart/imgs/throwable/splash/splash_3.png',
    'assets/pixart/imgs/throwable/splash/splash_4.png',
    'assets/pixart/imgs/throwable/splash/splash_5.png',
    'assets/pixart/imgs/throwable/splash/splash_6.png'
  ];
  isFlying = false;
  isSplashing = false;
  isFinished = false;
  splashFrame = 0;
  hitEnemies = [];
  flightIntervalId;
  animationIntervalId;


  /**
   * Erstellt eine Chili am Boden mit dem Aussehen der ausgewählten Waffe.
   * @param {number} x - linke Kante
   * @param {number} [y] - obere Kante
   */
  constructor(x, y = 390) {
    super().loadImage('assets/pixart/imgs/throwable/ground/ground.png');

    this.positionX = x;
    this.positionY = y;
    this.setWeapon(getEquippedItem('weapon'));
  }


  /**
   * Übernimmt Farbe und ggf. eigenes Bild (am Boden und im Flug) der im Shop ausgewählten Waffe.
   * @param {Object} weapon - Eintrag aus SHOP_WEAPONS
   */
  setWeapon(weapon) {
    this.filter = weapon.filter;
    if (weapon.throwImg) {
      this.loadImage(weapon.throwImg);
      this.rotationImages = [weapon.throwImg];
    }
  }


  /**
   * Wirft die Chili nach vorne.
   * @param {boolean} throwLeft - true für einen Wurf nach links
   */
  throw(throwLeft) {
    this.loadImages(this.rotationImages);
    this.loadImages(this.splashImages);
    this.img = this.imageCache[this.rotationImages[0]];
    this.otherDirection = throwLeft;
    this.setOffset(this.flightOffset);
    this.speedY = this.throwSpeedY;
    this.isFlying = true;
    this.flightIntervalId = setStoppableInterval(() => this.updateFlight(), FRAME_INTERVAL);
    this.animationIntervalId = setStoppableInterval(() => this.updateAnimation(), SECOND / this.animationFps);
  }


  /** Bewegt die Chili auf ihrer Flugbahn, am Boden zerplatzt sie. */
  updateFlight() {
    if (!this.isFlying) return;
    const direction = this.otherDirection ? -1 : 1;
    this.positionX += this.throwSpeedX * direction;
    this.positionY -= this.speedY;
    this.speedY -= this.gravity;

    if (this.positionY >= this.groundY) {
      this.positionY = this.groundY;
      this.startSplash();
    }
  }


  /** Startet das Zerplatzen, die Mitte bleibt an derselben Stelle. */
  startSplash() {
    this.isFlying = false;
    this.isSplashing = true;
    soundManager.play('splash');
    clearInterval(this.flightIntervalId);
    const centerX = this.positionX + this.width / 2;
    const bottomY = this.positionY + this.height;
    this.width = this.splashSize;
    this.height = this.splashSize;
    this.positionX = centerX - this.width / 2;
    this.positionY = bottomY - this.height * this.splashAnchorY;
    this.setOffset(this.splashOffset);
  }


  /**
   * Setzt den Abstand der Hitbox auf allen Seiten.
   * @param {number} size - Abstand in px
   */
  setOffset(size) {
    this.offset = { top: size, left: size, right: size, bottom: size };
  }


  /**
   * Prüft, ob die Chili einen Gegner trifft. Jeder Gegner wird nur einmal getroffen.
   * @param {MovableObjects} enemy - der Gegner
   * @returns {boolean} true bei einem Treffer
   */
  canHit(enemy) {
    const isActive = this.isFlying || this.isSplashing;
    return isActive && !this.hitEnemies.includes(enemy) && this.isColliding(enemy);
  }


  /**
   * Trifft einen Gegner: Die Chili zerplatzt und zieht ein Leben ab.
   * @param {MovableObjects} enemy - der Gegner
   */
  hitEnemy(enemy) {
    if (this.isFlying) {
      this.startSplash();
    }
    this.hitEnemies.push(enemy);
    enemy.hit(1);
  }


  /** Zeigt das nächste Bild: Drehen im Flug, danach Zerplatzen. */
  updateAnimation() {
    if (this.isFlying) {
      this.playAnimation(this.rotationImages);
    } else if (this.isSplashing) {
      this.playSplashAnimation();
    }
  }


  /** Zeigt das nächste Bild beim Zerplatzen und beendet die Animation nach dem letzten. */
  playSplashAnimation() {
    if (this.splashFrame < this.splashImages.length) {
      this.img = this.imageCache[this.splashImages[this.splashFrame]];
      this.splashFrame++;
    } else {
      this.isSplashing = false;
      this.isFinished = true;
      clearInterval(this.animationIntervalId);
    }
  }


  /**
   * Verteilt Chilis zufällig mit Mindestabstand THROWABLE_MIN_DISTANCE.
   * @param {number} amount - Anzahl
   * @param {number} minX - linker Rand
   * @param {number} maxX - rechter Rand
   * @returns {ThrowableObject[]} die neuen Chilis
   */
  static spawnRandom(amount, minX, maxX) {
    const freeSpace = maxX - minX - (amount - 1) * THROWABLE_MIN_DISTANCE;
    const offsets = [];
    for (let i = 0; i < amount; i++) {
      offsets.push(Math.random() * freeSpace);
    }
    offsets.sort((a, b) => a - b);
    return offsets.map((offset, i) => new ThrowableObject(minX + offset + i * THROWABLE_MIN_DISTANCE));
  }
}
