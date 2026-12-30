/**
 * Huhn im Jägeroutfit: patrouilliert auf Plattformen wie das Huhn und wirft Eier auf Pepe.
 * Besiegen wie beim Huhn: 2x draufspringen oder 1 Chili.
 */
class HunterChicken extends Chicken {
  chickenImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/walk/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/3.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/4.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/5.png',
    'assets/pixart/imgs/enemies/hunter_chicken/walk/6.png'
  ];
  throwImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/throw/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/3.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/4.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/5.png',
    'assets/pixart/imgs/enemies/hunter_chicken/throw/6.png'
  ];
  hurtImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/hurt/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/hurt/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/hurt/3.png'
  ];
  explodeImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/explode/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/3.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/4.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/5.png',
    'assets/pixart/imgs/enemies/hunter_chicken/explode/6.png'
  ];
  deadImages = [
    'assets/pixart/imgs/enemies/hunter_chicken/dead/1.png',
    'assets/pixart/imgs/enemies/hunter_chicken/dead/2.png',
    'assets/pixart/imgs/enemies/hunter_chicken/dead/3.png',
    'assets/pixart/imgs/enemies/hunter_chicken/dead/4.png'
  ];
  isThrowing = false;
  hasReleasedEgg = false;
  nextThrowTime = 0;
  throwCooldown;


  /**
   * Die Felder dieser Klasse werden erst nach super() gesetzt, darum werden ihre Bilder hier geladen.
   * @param {number} x - Startposition
   * @param {number} speedFactor - Tempo-Faktor des Levels (wirft auch entsprechend öfter)
   */
  constructor(x, speedFactor = 1) {
    super(x, speedFactor);
    this.loadImage(this.chickenImages[0]);
    this.loadAnimations();
    this.loadImages(this.throwImages);
    this.throwCooldown = HUNTER_THROW_COOLDOWN / speedFactor;
  }


  /** Ein Bewegungsschritt: läuft wie das Huhn, bleibt in Wurfreichweite aber stehen und wirft. */
  updateMovement() {
    if (this.isTakingHit || this.isDefeated()) return;
    if (this.canStartThrow()) this.startThrow();
    if (this.isThrowing) return;
    if (this.platform) {
      this.patrol();
    } else {
      this.moveLeft();
    }
  }


  /** Laufen wie das Huhn, aber in Wurfreichweite bleibt der Jäger stehen und wirft */
  animate() {
    setStoppableInterval(() => {
      if (this.isTakingHit || this.isDefeated()) return;
      if (this.canStartThrow()) this.startThrow();
      if (this.isThrowing) return;
      if (this.platform) {
        this.patrol();
      } else {
        this.moveLeft();
      }
    }, FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), ANIMATION_INTERVAL);
  }


  /**
   * Prüft, ob der Jäger ein Ei werfen darf: Pepe lebt, ist nah genug und die Pause ist vorbei.
   * @returns {boolean} true, wenn er werfen darf
   */
  canStartThrow() {
    if (!this.world || this.isThrowing || this.world.isWon || !this.world.canEnemiesAttack()) return false;
    const character = this.world.character;
    if (character.isDead() || new Date().getTime() < this.nextThrowTime) return false;
    return Math.abs(this.getCharacterCenterX() - this.getCenterX()) <= HUNTER_THROW_RANGE;
  }


  /** Dreht sich zu Pepe und holt aus (otherDirection = true: schaut nach rechts) */
  startThrow() {
    this.otherDirection = this.getCharacterCenterX() > this.getCenterX();
    this.isThrowing = true;
    this.hasReleasedEgg = false;
    this.onceFrame = 0;
  }


  /** Zeigt das nächste Bild. Beim Werfen lässt er das Ei im passenden Bild los. */
  updateAnimation() {
    if (this.isThrowing && !this.isTakingHit && !this.isDefeated()) {
      this.playOnce(this.throwImages, () => this.finishThrow());
      if (this.onceFrame === HUNTER_RELEASE_FRAME && !this.hasReleasedEgg) this.releaseEgg();
    } else {
      if (this.isThrowing) this.cancelThrow();
      super.updateAnimation();
    }
  }


  /** Ei startet vorne auf Flügelhöhe und zielt auf Pepes aktuelle Mitte */
  releaseEgg() {
    this.hasReleasedEgg = true;
    const x = this.otherDirection
      ? this.positionX + this.width - HUNTER_WING_INSET
      : this.positionX + HUNTER_WING_INSET - HUNTER_EGG_SIZE;
    const y = this.positionY + HUNTER_WING_OFFSET_Y;
    this.world.eggs.push(new Egg(x, y, this.getCharacterCenterX(), HUNTER_EGG_DAMAGE, HUNTER_EGG_SIZE));
  }


  /** Beendet den Wurf und legt den Zeitpunkt des nächsten fest. */
  finishThrow() {
    this.isThrowing = false;
    this.nextThrowTime = new Date().getTime() + this.throwCooldown + Math.random() * HUNTER_THROW_COOLDOWN_RANDOM;
  }


  /** Treffer während des Ausholens: Wurf fällt aus, die Pause beginnt trotzdem */
  cancelThrow() {
    this.finishThrow();
    this.onceFrame = 0;
  }


  /**
   * Liefert die Mitte des Jägers.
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
}
