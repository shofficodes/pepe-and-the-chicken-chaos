/**
 * Geier: kreist über dem Level und lässt Eier auf Pepe fallen.
 * Besiegen: Chili oder Draufspringen (dann stürzt er ab).
 */
class Vulture extends MovableObjects {
  /** 48 x 32 logische Pixel, gleicher Maßstab wie die Hühner */
  width = 150;
  height = 100;
  flyImages = [
    'assets/pixart/imgs/enemies/vulture/fly/1.png',
    'assets/pixart/imgs/enemies/vulture/fly/2.png',
    'assets/pixart/imgs/enemies/vulture/fly/3.png',
    'assets/pixart/imgs/enemies/vulture/fly/4.png',
    'assets/pixart/imgs/enemies/vulture/fly/5.png',
    'assets/pixart/imgs/enemies/vulture/fly/6.png'
  ];
  dropImages = [
    'assets/pixart/imgs/enemies/vulture/drop/1.png',
    'assets/pixart/imgs/enemies/vulture/drop/2.png',
    'assets/pixart/imgs/enemies/vulture/drop/3.png',
    'assets/pixart/imgs/enemies/vulture/drop/4.png'
  ];
  hurtImages = [
    'assets/pixart/imgs/enemies/vulture/hurt/1.png',
    'assets/pixart/imgs/enemies/vulture/hurt/2.png',
    'assets/pixart/imgs/enemies/vulture/hurt/3.png'
  ];
  deadImages = [
    'assets/pixart/imgs/enemies/vulture/dead/1.png',
    'assets/pixart/imgs/enemies/vulture/dead/2.png',
    'assets/pixart/imgs/enemies/vulture/dead/3.png',
    'assets/pixart/imgs/enemies/vulture/dead/4.png'
  ];
  explodeImages = [
    'assets/pixart/imgs/enemies/vulture/explode/1.png',
    'assets/pixart/imgs/enemies/vulture/explode/2.png',
    'assets/pixart/imgs/enemies/vulture/explode/3.png',
    'assets/pixart/imgs/enemies/vulture/explode/4.png',
    'assets/pixart/imgs/enemies/vulture/explode/5.png',
    'assets/pixart/imgs/enemies/vulture/explode/6.png'
  ];
  /** Hitbox nur um Körper und Kopf, die Flügel zählen nicht */
  offset = {
    top: 31,
    left: 22,
    right: 16,
    bottom: 31
  };
  hp = 1;
  /** wird von World.setWorld gesetzt (Pepes Position und die Eier-Liste) */
  world;
  homeX = 0;
  speedFactor = 1;
  isDropping = false;
  hasReleasedEgg = false;
  nextDropTime = 0;
  /** nach dem Draufspringen: Treffer-, dann Absturz-Animation */
  isFalling = false;
  /** nach Chili-Treffer */
  isExploding = false;
  isRemoveScheduled = false;


  /**
   * @param {number} x - Startpunkt (Mitte des Reviers)
   * @param {number} speedFactor - Tempo-Faktor des Levels (fliegt schneller und wirft öfter)
   */
  constructor(x, speedFactor = 1) {
    super().loadImage('assets/pixart/imgs/enemies/vulture/fly/1.png');
    this.loadAnimations();
    this.positionX = x;
    this.homeX = x;
    this.positionY = VULTURE_MIN_Y + Math.random() * (VULTURE_MAX_Y - VULTURE_MIN_Y);
    this.speedFactor = speedFactor;
    this.speed = VULTURE_SPEED * speedFactor;
    this.otherDirection = Math.random() < START_RIGHT_CHANCE;
    this.planNextDrop();
    this.animate();
  }


  /** Lädt die Bilder aller Animationen vor. */
  loadAnimations() {
    this.loadImages(this.flyImages);
    this.loadImages(this.dropImages);
    this.loadImages(this.hurtImages);
    this.loadImages(this.deadImages);
    this.loadImages(this.explodeImages);
  }


  /** Startet Bewegung und Animation. */
  animate() {
    setStoppableInterval(() => this.update(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), VULTURE_ANIMATION_INTERVAL);
  }


  /** Bewegt den Geier: Er fliegt durch sein Revier, wirft Eier ab oder stürzt ab. */
  update() {
    if (this.isExploding) return;
    if (this.isFalling) {
      this.fall();
      return;
    }
    this.fly();
    if (this.canStartDrop()) this.startDrop();
  }


  /** Hin und her über dem Revier (otherDirection = true: fliegt nach rechts) */
  fly() {
    if (this.positionX <= this.homeX - VULTURE_PATROL_RANGE) this.otherDirection = true;
    if (this.positionX >= this.homeX + VULTURE_PATROL_RANGE) this.otherDirection = false;
    this.moveInDirection();
  }


  /**
   * Prüft, ob der Geier ein Ei abwerfen darf: Pepe lebt, ist nah genug und die Pause ist vorbei.
   * @returns {boolean} true, wenn er abwerfen darf
   */
  canStartDrop() {
    if (!this.world || this.isDropping || this.world.isWon || !this.world.canEnemiesAttack()) return false;
    const character = this.world.character;
    if (character.isDead() || new Date().getTime() < this.nextDropTime) return false;
    return Math.abs(this.getCharacterCenterX() - this.getCenterX()) <= VULTURE_DROP_RANGE;
  }


  /** Startet den Abwurf eines Eis. */
  startDrop() {
    this.isDropping = true;
    this.hasReleasedEgg = false;
    this.onceFrame = 0;
  }


  /** Ei fällt unter dem Körper los und zielt auf Pepes aktuelle Mitte */
  releaseEgg() {
    this.hasReleasedEgg = true;
    const x = this.getCenterX() - VULTURE_EGG_SIZE / 2;
    const y = this.positionY + this.height - this.offset.bottom;
    this.world.eggs.push(new Egg(x, y, this.getCharacterCenterX(), VULTURE_EGG_DAMAGE, VULTURE_EGG_SIZE, 0));
  }


  /** Beendet den Abwurf und plant den nächsten. */
  finishDrop() {
    this.isDropping = false;
    this.planNextDrop();
  }


  /** Legt den Zeitpunkt des nächsten Abwurfs fest. */
  planNextDrop() {
    this.nextDropTime =
      new Date().getTime() + VULTURE_DROP_COOLDOWN / this.speedFactor + Math.random() * VULTURE_DROP_RANDOM;
  }


  /** Stürzt nach dem Draufspringen zu Boden, bleibt kurz liegen und verschwindet. */
  fall() {
    if (this.positionY + this.height >= VULTURE_GROUND_BOTTOM) {
      this.positionY = VULTURE_GROUND_BOTTOM - this.height;
      this.scheduleRemove();
      return;
    }
    this.speedY += VULTURE_FALL_ACCELERATION;
    this.positionY += this.speedY;
  }


  /** Lässt den abgestürzten Geier nach kurzer Zeit verschwinden. */
  scheduleRemove() {
    if (this.isRemoveScheduled) return;
    this.isRemoveScheduled = true;
    setTimeout(() => (this.hp = 0), VULTURE_CORPSE_TIME);
  }


  /** Zeigt das nächste Bild: Explosion, Absturz, Abwurf oder Flug. */
  updateAnimation() {
    if (this.isExploding) {
      this.playOnce(this.explodeImages, () => (this.hp = 0));
    } else if (this.isFalling) {
      this.playFallAnimation();
    } else if (this.isDropping) {
      this.playOnce(this.dropImages, () => this.finishDrop());
      if (this.onceFrame === VULTURE_RELEASE_FRAME && !this.hasReleasedEgg) this.releaseEgg();
    } else {
      this.playAnimation(this.flyImages);
    }
  }


  /** Erst die Treffer-Frames, danach die Absturz-Frames (der letzte bleibt stehen) */
  playFallAnimation() {
    const frames = [...this.hurtImages, ...this.deadImages];
    const i = Math.min(this.onceFrame, frames.length - 1);
    this.img = this.imageCache[frames[i]];
    this.onceFrame++;
  }


  /**
   * Prüft, ob der Character auf den Geier fällt.
   * @param {Character} character - der Spieler
   * @returns {boolean} true, wenn der Geier getroffen wird
   */
  canBeStompedBy(character) {
    return !this.isDefeated() && character.isFallingOn(this);
  }


  /**
   * Prüft, ob eine Berührung ungefährlich ist.
   * @returns {boolean} true, wenn er besiegt ist
   */
  isHarmless() {
    return this.isDefeated();
  }


  /**
   * Prüft, ob der Geier abstürzt oder explodiert.
   * @returns {boolean} true, wenn er besiegt ist
   */
  isDefeated() {
    return this.isFalling || this.isExploding;
  }


  /** Draufspringen: stürzt ab */
  stomp() {
    if (this.isDefeated()) return;
    soundManager.play('vultureHit');
    this.isFalling = true;
    this.isDropping = false;
    this.speedY = 0;
    this.onceFrame = 0;
  }


  /** Chili-Treffer: explodiert in der Luft */
  hit() {
    if (this.isDefeated()) return;
    soundManager.play('vultureHit');
    this.isExploding = true;
    this.isDropping = false;
    this.onceFrame = 0;
  }


  /**
   * Liefert die Mitte des Geiers.
   * @returns {number} x in px
   */
  getCenterX() {
    return this.positionX + this.width / 2;
  }


  /**
   * Liefert die Mitte des Characters.
   * @returns {number} x in px
   */
  getCharacterCenterX() {
    const character = this.world.character;
    return character.positionX + character.width / 2;
  }


  /**
   * Verteilt Geier gleichmäßig über den Bereich (je ein eigenes Revier).
   * @param {number} amount - Anzahl
   * @param {number} minX - frühester Startpunkt
   * @param {number} maxX - spätester Startpunkt
   * @param {number} speedFactor - Tempo-Faktor des Levels
   * @returns {Vulture[]}
   */
  static spawnRandom(amount, minX, maxX, speedFactor = 1) {
    const slot = (maxX - minX) / Math.max(amount, 1);
    return Array.from({ length: amount }, (_, i) => new Vulture(minX + i * slot + Math.random() * slot, speedFactor));
  }
}
