/** Küken: kleiner, schneller Gegner, der ab und zu hüpft. */
class Chick extends MovableObjects {
  walkImages = [
    'assets/pixart/imgs/enemies/chick/walk/1.png',
    'assets/pixart/imgs/enemies/chick/walk/2.png',
    'assets/pixart/imgs/enemies/chick/walk/3.png',
    'assets/pixart/imgs/enemies/chick/walk/4.png',
    'assets/pixart/imgs/enemies/chick/walk/5.png',
    'assets/pixart/imgs/enemies/chick/walk/6.png'
  ];
  deadImage = 'assets/pixart/imgs/enemies/chick/dead/1.png';
  explodeImages = [
    'assets/pixart/imgs/enemies/chick/explode/1.png',
    'assets/pixart/imgs/enemies/chick/explode/2.png',
    'assets/pixart/imgs/enemies/chick/explode/3.png',
    'assets/pixart/imgs/enemies/chick/explode/4.png',
    'assets/pixart/imgs/enemies/chick/explode/5.png',
    'assets/pixart/imgs/enemies/chick/explode/6.png'
  ];
  hp = 1;
  /** durch Draufspringen besiegt */
  isSquashed = false;
  /** durch Chili besiegt */
  isExploding = false;
  nextHopTime = 0;
  /** springt gerade über einen Kaktus */
  isLeaping = false;
  leapSpeedX = 0;
  /** wird von World.setWorld gesetzt (Kakteen des Levels) */
  world;
  /** das Küken füllt nur die untere Hälfte des 128er-Bildes */
  offset = {
    top: 56,
    left: 26,
    right: 26,
    bottom: 0
  };


  /**
   * Erstellt ein Küken am Boden.
   * @param {number} x - Startposition
   * @param {number} speedFactor - Tempo-Faktor des Levels (1 = Grundtempo)
   */
  constructor(x, speedFactor = 1) {
    super().loadImage('assets/pixart/imgs/enemies/chick/walk/1.png');
    this.positionX = x;
    this.loadImages(this.walkImages);
    this.loadImages([this.deadImage]);
    this.loadImages(this.explodeImages);
    this.speed = (CHICK_MIN_SPEED + Math.random() * CHICK_SPEED_RANGE) * speedFactor;
    this.planNextHop();
    this.applyGravity();
    this.animate();
  }


  /** Startet die beiden Intervalle für Bewegung und Animation. */
  animate() {
    setStoppableInterval(() => this.updateMovement(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), FAST_ANIMATION_INTERVAL);
  }


  /**
   * Ein Bewegungsschritt. Während der Schonfrist wird der nächste Hüpfer laufend verschoben,
   * sonst hüpfen danach alle Küken gleichzeitig.
   */
  updateMovement() {
    if (this.isDefeated()) return;
    if (this.isWaitingForPlayer()) {
      this.planNextHop();
    } else if (this.isLeaping) {
      this.updateLeap();
    } else {
      this.walk();
    }
  }


  /** Läuft nach links, springt über Kakteen und hüpft zwischendurch zufällig. */
  walk() {
    const cactus = this.findCactusAhead();
    if (cactus && cactus.gap < CHICK_CACTUS_LEAP_GAP && this.isOnGround()) {
      this.leapOver(cactus);
      return;
    }
    this.moveLeft();
    const isCactusClose = cactus && cactus.gap < CHICK_NO_HOP_DISTANCE;
    if (this.canHop() && !isCactusClose) this.hop();
  }


  /** Zeigt die Animation zum aktuellen Zustand. */
  updateAnimation() {
    if (this.isExploding) {
      this.playOnce(this.explodeImages, () => (this.hp = 0));
    } else if (this.isWaitingForPlayer() && !this.isSquashed) {
      this.img = this.imageCache[this.walkImages[0]];
    } else if (!this.isSquashed) {
      this.playAnimation(this.walkImages);
    }
  }


  /**
   * Schonfrist nach dem Spawn: Küken bleiben stehen, bis Pepe losgelaufen ist.
   * @returns {boolean} true während der Schonfrist
   */
  isWaitingForPlayer() {
    return !this.world.canEnemiesAttack();
  }


  /**
   * Prüft, ob das Küken hüpfen darf: nur vom Boden aus und wenn die zufällige Pause vorbei ist.
   * @returns {boolean} true, wenn es hüpfen darf
   */
  canHop() {
    return this.isOnGround() && new Date().getTime() >= this.nextHopTime;
  }


  /**
   * Prüft, ob das Küken gelandet ist.
   * @returns {boolean} true am Boden
   */
  isOnGround() {
    return !this.isAboveGround() && this.speedY <= 0;
  }


  /**
   * @returns {{cactus: Cactus, gap: number}|null} nächster Kaktus links vom Küken
   */
  findCactusAhead() {
    if (!this.world) return null;
    return Cactus.findLeft(this.world.level.obstacles, this.positionX + this.offset.left);
  }


  /**
   * Springt über den Kaktus und landet mit gleichem Abstand dahinter.
   * @param {{cactus: Cactus, gap: number}} ahead - Kaktus und die Luft bis dorthin
   */
  leapOver(ahead) {
    const width = this.width - this.offset.left - this.offset.right;
    const cactusWidth = ahead.cactus.getHitboxRight() - ahead.cactus.getHitboxLeft();
    this.isLeaping = true;
    this.leapSpeedX = (2 * ahead.gap + cactusWidth + width) / CHICK_LEAP_FRAMES;
    this.speedY = CHICK_LEAP_SPEED_Y;
  }


  /** Gelandet ist es, sobald die Schwerkraft es wieder auf den Boden gesetzt hat. */
  updateLeap() {
    if (this.isOnGround()) {
      this.isLeaping = false;
      this.planNextHop();
      return;
    }
    this.positionX -= this.leapSpeedX;
  }


  /**
   * Kleiner Hüpfer: das Küken läuft in der Luft weiter, Draufspringen klappt so nicht immer im gleichen Moment.
   */
  hop() {
    this.speedY = CHICK_HOP_SPEED;
    this.planNextHop();
  }


  /** Legt den Zeitpunkt des nächsten Hüpfers zufällig fest. */
  planNextHop() {
    this.nextHopTime = new Date().getTime() + CHICK_HOP_MIN_DELAY + Math.random() * CHICK_HOP_RANDOM_DELAY;
  }


  /**
   * Prüft, ob der Character gerade von oben auf das Küken fällt.
   * @param {Character} character - der Spieler
   * @returns {boolean} true, wenn das Küken zerdrückt wird
   */
  canBeStompedBy(character) {
    return !this.isDefeated() && character.isFallingOn(this);
  }


  /**
   * Besiegte Küken verletzen nicht mehr.
   * @returns {boolean} true, wenn es besiegt ist
   */
  isHarmless() {
    return this.isDefeated();
  }


  /**
   * Prüft, ob das Küken zertreten oder von einer Chili getroffen wurde.
   * @returns {boolean} true, wenn es besiegt ist
   */
  isDefeated() {
    return this.isSquashed || this.isExploding;
  }


  /** Chili-Treffer: Küken explodiert */
  hit() {
    if (this.isDefeated()) return;
    soundManager.play('chickHit');
    this.isExploding = true;
    this.onceFrame = 0;
  }


  /**
   * Zerdrückt das Küken: bleibt kurz platt liegen und wird dann entfernt.
   */
  stomp() {
    soundManager.play('chickHit');
    this.isSquashed = true;
    this.img = this.imageCache[this.deadImage];
    setTimeout(() => (this.hp = 0), CHICK_SQUASH_DURATION);
  }


  /**
   * Verteilt Küken zufällig zwischen minX und maxX.
   * @param {number} amount - Anzahl der Küken
   * @param {number} minX - linker Rand
   * @param {number} maxX - rechter Rand
   * @param {number} [speedFactor] - Tempo-Faktor des Levels (1 = Grundtempo)
   * @returns {Chick[]} die neuen Küken
   */
  static spawnRandom(amount, minX, maxX, speedFactor = 1) {
    const chicks = [];
    for (let i = 0; i < amount; i++) {
      chicks.push(new Chick(minX + Math.random() * (maxX - minX), speedFactor));
    }
    return chicks;
  }
}
