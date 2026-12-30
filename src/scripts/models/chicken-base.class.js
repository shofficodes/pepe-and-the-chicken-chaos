/** Bilder, Werte und Treffer der Hühner. */
class ChickenBase extends MovableObjects {
  chickenImages = [
    'assets/pixart/imgs/enemies/chicken/chicken_normal/1.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/2.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/3.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/4.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/5.png',
    'assets/pixart/imgs/enemies/chicken/chicken_normal/6.png'
  ];
  hurtImages = [
    'assets/pixart/imgs/enemies/chicken/chicken_hurt/1.png',
    'assets/pixart/imgs/enemies/chicken/chicken_hurt/2.png',
    'assets/pixart/imgs/enemies/chicken/chicken_hurt/3.png'
  ];
  explodeImages = [
    'assets/pixart/imgs/enemies/chicken/chicken_explode/1.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/2.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/3.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/4.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/5.png',
    'assets/pixart/imgs/enemies/chicken/chicken_explode/6.png'
  ];
  deadImages = [
    'assets/pixart/imgs/enemies/chicken/chicken_dead/1.png',
    'assets/pixart/imgs/enemies/chicken/chicken_dead/2.png',
    'assets/pixart/imgs/enemies/chicken/chicken_dead/3.png',
    'assets/pixart/imgs/enemies/chicken/chicken_dead/4.png'
  ];
  hp = 1;
  /** 1. Sprung: Schaden, 2. Sprung: besiegt */
  stompCount = 0;
  /** Hurt-Animation läuft */
  isTakingHit = false;
  /** Death-Animation läuft (nach 2. Sprung) */
  isDying = false;
  /** Explosions-Animation läuft (nach Chili-Treffer) */
  isExploding = false;
  isRemoveScheduled = false;
  /** Plattform, auf der das Huhn patrouilliert (null = läuft am Boden nach links) */
  platform = null;
  alertImage = 'assets/pixart/imgs/enemies/chicken/alert.png';
  /** nur ein Teil der Boden-Hühner stürmt los (siehe spawnRandom) */
  canCharge = false;
  /** none | alert | charge */
  chargeState = 'none';
  chargeStartX = 0;
  nextChargeTime = 0;
  speedFactor = 1;
  /** wird von World.setWorld gesetzt (Pepes Position) */
  world;
  /** läuft am Boden um patrolHomeX hin und her */
  isPatrolling = false;
  patrolHomeX = 0;
  /** springt gerade über ein patrouillierendes Huhn oder einen Kaktus */
  isLeaping = false;
  /** so weit pro Frame, dass es genau am freien Landeplatz aufkommt */
  leapSpeedX = 0;
  /** weiter fliegt es nicht (die Timer laufen nie ganz gleichmäßig) */
  leapTargetX = 0;
  /** seit wann es hinter einem patrouillierenden Huhn ohne Landeplatz wartet */
  blockedSince = null;
  /** Vordermann ist zu nah: Huhn bleibt kurz stehen (wird von World über Chicken.updateQueue gesetzt) */
  isQueued = false;
  /** Luft bis zum nächsten Huhn in Laufrichtung (ebenfalls von Chicken.updateQueue) */
  gapAhead = Infinity;
  /** Luft zum Huhn auf der anderen Seite (für die Patrouille) */
  gapBehind = Infinity;
  offset = {
    top: 16,
    left: 6,
    right: 6,
    bottom: 0
  };


  /**
   * Erstellt ein Huhn am Boden.
   * @param {number} x - Startposition
   * @param {number} speedFactor - Tempo-Faktor des Levels (1 = Grundtempo)
   */
  constructor(x, speedFactor = 1) {
    super().loadImage('assets/pixart/imgs/enemies/chicken/chicken_normal/1.png');
    this.positionX = x;
    this.loadAnimations();
    this.loadImages([this.alertImage]);
    this.speedFactor = speedFactor;
    this.speed = (CHICKEN_MIN_SPEED + Math.random() * CHICKEN_SPEED_RANGE) * speedFactor;
    this.applyGravity();
    this.animate();
  }


  /** Lädt die Bilder aller Animationen vor. */
  loadAnimations() {
    this.loadImages(this.chickenImages);
    this.loadImages(this.hurtImages);
    this.loadImages(this.deadImages);
    this.loadImages(this.explodeImages);
  }


  /** Startet die beiden Intervalle für Bewegung und Animation. */
  animate() {
    setStoppableInterval(() => this.updateMovement(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), ANIMATION_INTERVAL);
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
   * Setzt das Huhn auf eine Plattform: dort läuft es hin und her und dreht an der Kante um.
   * @param {Platform} platform - die Plattform
   * @param {number} x - Startposition auf der Plattform
   */
  placeOnPlatform(platform, x) {
    this.platform = platform;
    this.positionX = x;
    this.positionY = platform.positionY - this.height + CHICKEN_PLATFORM_SINK;
    this.speedY = 0;
  }


  /**
   * Prüft, ob das Huhn in der Luft ist. Auf einer Plattform wirkt keine Schwerkraft.
   * @returns {boolean} true in der Luft
   */
  isAboveGround() {
    return this.platform ? false : super.isAboveGround();
  }


  /**
   * Schonfrist nach dem Spawn: Boden-Hühner bleiben stehen, nur Patrouillen laufen weiter in ihrem Revier.
   * @returns {boolean} true während der Schonfrist
   */
  isWaitingForPlayer() {
    return !this.platform && !this.isPatrolling && !this.world.canEnemiesAttack();
  }


  /** Zeigt die Animation zum aktuellen Zustand (besiegt, getroffen oder in Bewegung). */
  updateAnimation() {
    if (this.isExploding) {
      this.playOnce(this.explodeImages, () => (this.hp = 0));
    } else if (this.isDying) {
      this.playOnce(this.deadImages, () => this.scheduleRemove());
    } else if (this.isTakingHit) {
      this.playOnce(this.hurtImages, () => (this.isTakingHit = false));
    } else {
      this.playWalkAnimation();
    }
  }


  /** Steht bei Vorwarnung und Schonfrist still, beim Ansturm laufen die Schritte doppelt so schnell. */
  playWalkAnimation() {
    if (this.chargeState === 'alert' || this.isWaitingForPlayer()) {
      this.img = this.imageCache[this.chickenImages[0]];
      return;
    }
    this.playAnimation(this.chickenImages);
    if (this.chargeState === 'charge') this.playAnimation(this.chickenImages);
  }


  /**
   * Prüft, ob der Character auf das Huhn fällt. Das gilt auch während der Hurt-Animation: So kann er nach dem
   * Abprallen direkt ein zweites Mal landen.
   * @param {Character} character - der Spieler
   * @returns {boolean} true, wenn das Huhn getroffen wird
   */
  canBeStompedBy(character) {
    return !this.isDefeated() && character.isFallingOn(this);
  }


  /**
   * Während Hurt-, Death- und Explosions-Animation verletzt das Huhn nicht.
   * @returns {boolean} true, wenn es nicht verletzt
   */
  isHarmless() {
    return this.isTakingHit || this.isDefeated();
  }


  /**
   * Prüft, ob das Huhn stirbt oder explodiert.
   * @returns {boolean} true, wenn es besiegt ist
   */
  isDefeated() {
    return this.isDying || this.isExploding;
  }


  /** Character springt auf das Huhn: 1. Mal Schaden, 2. Mal besiegt */
  stomp() {
    soundManager.play('chickenHit');
    this.stompCount++;
    if (this.stompCount >= CHICKEN_MAX_STOMPS) {
      this.die();
    } else {
      this.isTakingHit = true;
      this.onceFrame = 0;
    }
  }


  /** Chili-Treffer: Huhn explodiert */
  hit() {
    if (this.isDefeated()) return;
    soundManager.play('chickenHit');
    this.isExploding = true;
    this.isTakingHit = false;
    this.onceFrame = 0;
  }


  /** Startet die Todesanimation. */
  die() {
    if (this.isDefeated()) return;
    this.isDying = true;
    this.isTakingHit = false;
    this.onceFrame = 0;
  }


  /** Letzter Death-Frame bleibt kurz liegen, danach wird das Huhn entfernt. */
  scheduleRemove() {
    if (this.isRemoveScheduled) return;
    this.isRemoveScheduled = true;
    setTimeout(() => (this.hp = 0), CHICKEN_CORPSE_TIME);
  }


  /**
   * Zeichnet während der Vorwarnung ein "!" über den Kopf (der Kopf ist links im Bild).
   * @param {CanvasRenderingContext2D} ctx - Zeichenfläche
   */
  drawAlert(ctx) {
    if (this.chargeState !== 'alert') return;
    const { x, y, width, height } = CHICKEN_ALERT_ICON;
    ctx.drawImage(this.imageCache[this.alertImage], this.positionX + x, this.positionY + y, width, height);
  }
}
