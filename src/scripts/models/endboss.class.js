/** Endboss: entscheidet, was er als Nächstes tut. */
class Endboss extends EndbossAttack {
  /**
   * Verstärkt die Kapitelwerte für den Boss im letzten Level des Kapitels.
   * @param {Object} settings - Werte aus ENDBOSS_CHAPTER_SETTINGS
   * @returns {Object} neue, verstärkte Werte (das Original bleibt unverändert)
   */
  static boostForFinale(settings) {
    const boost = ENDBOSS_FINALE_BOOST;
    return {
      walkSpeed: settings.walkSpeed * boost,
      attackCooldown: Math.round(settings.attackCooldown / boost),
      throwCooldown: Math.round(settings.throwCooldown / boost),
      jumpCooldown: Math.round(settings.jumpCooldown / boost),
      dodgeChance: Math.min(settings.dodgeChance + ENDBOSS_FINALE_DODGE_BONUS, ENDBOSS_MAX_DODGE_CHANCE),
      peckDamage: Math.round(settings.peckDamage * boost),
      eggDamage: Math.round(settings.eggDamage * boost),
      jumpDamage: Math.round(settings.jumpDamage * boost)
    };
  }


  /**
   * Passt Lauftempo und Pausen an die Schwierigkeit an (Schaden regelt World über den Schadensfaktor).
   * @param {Object} settings - Kapitelwerte, ggf. schon fürs Finale verstärkt
   * @param {number} speedFactor - Tempo-Faktor der Schwierigkeit (1 = Normal)
   * @returns {Object} neue Werte (das Original bleibt unverändert)
   */
  static scaleForDifficulty(settings, speedFactor) {
    return {
      ...settings,
      walkSpeed: settings.walkSpeed * speedFactor,
      attackCooldown: Math.round(settings.attackCooldown / speedFactor),
      throwCooldown: Math.round(settings.throwCooldown / speedFactor),
      jumpCooldown: Math.round(settings.jumpCooldown / speedFactor)
    };
  }


  /**
   * @param {number} x - Startposition (linke Kante der Hitbox)
   * @param {number} chapterIndex - Kapitel ab 0, bestimmt Tempo, Pausen und Schaden
   * @param {boolean} isFinale - letztes Level des Kapitels: Boss wird verstärkt
   * @param {number} [speedFactor] - Tempo-Faktor der Schwierigkeit (1 = Normal)
   */
  constructor(x, chapterIndex = 0, isFinale = false, speedFactor = 1) {
    super().loadImage(this.walkImages[0]);
    this.settings = Endboss.createSettings(chapterIndex, isFinale, speedFactor);
    this.positionX = x - ENDBOSS_FRAME_PADDING;
    this.homeX = this.getBodyLeft();
    this.loadAnimations();
    this.animate();
  }


  /**
   * Stellt die Werte des Kapitels zusammen, im Finale verstärkt und an die Schwierigkeit angepasst.
   * @param {number} chapterIndex - Kapitel ab 0
   * @param {boolean} isFinale - letztes Level des Kapitels
   * @param {number} speedFactor - Tempo-Faktor der Schwierigkeit (1 = Normal)
   * @returns {Object} Werte wie in ENDBOSS_CHAPTER_SETTINGS
   */
  static createSettings(chapterIndex, isFinale, speedFactor) {
    const chapterSettings = ENDBOSS_CHAPTER_SETTINGS[chapterIndex];
    const settings = isFinale ? Endboss.boostForFinale(chapterSettings) : chapterSettings;
    return Endboss.scaleForDifficulty(settings, speedFactor);
  }


  /** Startet Verhalten und Animation. */
  animate() {
    setStoppableInterval(() => this.updateBehavior(), FRAME_INTERVAL);
    setStoppableInterval(() => this.updateAnimation(), ANIMATION_INTERVAL);
  }


  /**
   * Entscheidet, was der Endboss als Nächstes tut. Wurde er im Sprung getroffen,
   * fällt er während der Hurt- oder Tod-Animation zu Boden.
   */
  updateBehavior() {
    if (this.state !== 'jump' && this.positionY < ENDBOSS_GROUND_Y) this.fall();
    const behaviors = {
      idle: () => this.watchForCharacter(),
      walk: () => this.walkTowardsCharacter(),
      return: () => this.returnHome(),
      attack: () => this.updateAttack(),
      throw: () => this.updateThrow(),
      jump: () => this.updateJump()
    };
    behaviors[this.state]?.();
  }


  /** Wartet am Startpunkt, bis der Character in Sichtweite kommt, und schlägt dann Alarm. */
  watchForCharacter() {
    if (!this.seesCharacter()) return;
    this.setState('alert');
    soundManager.play('endbossAlert');
  }


  /**
   * Dreht sich zum Character und läuft auf ihn zu, bis er direkt vor ihm steht. Ist er nah genug, greift er an.
   * Verlässt der Character das Revier, kehrt der Endboss zum Startpunkt zurück.
   */
  walkTowardsCharacter() {
    const characterX = this.getCenterX(this.world.character);
    if (characterX < this.getTerritoryLeft()) {
      this.setState('return');
      return;
    }
    this.faceRight(characterX > this.getCenterX(this));
    if (this.getGapToCharacter() < 0) {
      this.backOff();
    } else if (!this.startNextAction()) {
      this.approachCharacter();
    }
  }


  /** Läuft auf den Character zu, bis er direkt vor ihm steht. */
  approachCharacter() {
    if (this.getGapToCharacter() < ENDBOSS_STOP_GAP) return;
    this.speed = this.settings.walkSpeed;
    this.moveInDirection();
    this.stayInTerritory();
  }


  /**
   * Startet die erste mögliche Aktion: ausweichen, hacken, Sprungangriff oder Ei werfen.
   * @returns {boolean} true, wenn eine Aktion begonnen hat
   */
  startNextAction() {
    if (this.canDodge()) {
      this.startJump('dodge');
    } else if (this.canAttack()) {
      this.startAttack();
    } else if (this.canJumpAttack()) {
      this.startJump('attack');
    } else if (this.canThrow()) {
      this.startThrow();
    } else {
      return false;
    }
    return true;
  }


  /** Steht er im Character (z. B. nach einem Sprungangriff), weicht er schnell zurück, damit kein Dauerschaden entsteht. */
  backOff() {
    this.speed = ENDBOSS_CHARGE_SPEED;
    this.otherDirection ? this.moveLeft() : this.moveRight();
    this.stayInTerritory();
  }


  /**
   * Läuft schnell zum Startpunkt zurück. Dort schaut er wieder nach links und wartet,
   * bis der Character erneut in Sichtweite kommt.
   */
  returnHome() {
    const distance = this.homeX - this.getBodyLeft();
    this.faceRight(distance > 0);
    if (Math.abs(distance) <= ENDBOSS_RETURN_SPEED) {
      this.positionX += distance;
      this.faceRight(false);
      this.setState('idle');
      return;
    }
    this.speed = ENDBOSS_RETURN_SPEED;
    this.moveInDirection();
  }


  /**
   * Chili-Treffer: zieht Leben ab und spielt die Hurt-Animation. Der letzte Treffer startet
   * die Tod-Animation; hp wird erst danach 0, damit er bis zum Ende sichtbar bleibt.
   * @param {number} damage - abgezogene Lebenspunkte
   */
  hit(damage) {
    if (this.isInvulnerable()) return;
    if (this.hp - damage <= 0) {
      this.setState('dead');
      soundManager.play('endbossDead');
      return;
    }
    super.hit(damage);
    this.setState('hurt');
    soundManager.play('endbossHurt');
  }


  /** Letzter Tod-Frame bleibt kurz liegen, danach wird der Endboss entfernt und der Sieg ausgelöst. */
  scheduleRemove() {
    if (this.isRemoveScheduled) return;
    this.isRemoveScheduled = true;
    setTimeout(() => (this.hp = 0), ENDBOSS_CORPSE_TIME);
  }


  /** Zeigt die Animation zum aktuellen Zustand, im Zustand idle steht er still. */
  updateAnimation() {
    const animations = {
      dead: () => this.playOnce(this.deadImages, () => this.scheduleRemove()),
      alert: () => this.playOnce(this.alertImages, () => this.setState('walk')),
      attack: () => this.playOnce(this.attackImages, () => this.finishAttack()),
      throw: () => this.playOnce(this.throwImages, () => this.finishThrow()),
      jump: () => this.playJumpAnimation(),
      hurt: () => this.playOnce(this.hurtImages, () => this.setState('walk')),
      walk: () => this.playAnimation(this.walkImages),
      return: () => this.playAnimation(this.walkImages),
      idle: () => (this.img = this.imageCache[this.walkImages[0]])
    };
    animations[this.state]();
  }
}
