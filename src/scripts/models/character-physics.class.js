/** Schwerkraft, Plattformen und Rückstoß von Pepe. */
class CharacterPhysics extends CharacterBase {
  /** Fußhöhe vor dem letzten Schwerkraft-Schritt (siehe isFallingOn) */
  previousFeetY = 0;


  /**
   * Übernimmt Schwerkraft und Sprungkraft des Kapitels (siehe CHAPTER_PHYSICS).
   * @param {number} chapterIndex - Kapitel ab 0
   */
  applyChapterPhysics(chapterIndex) {
    const physics = CHAPTER_PHYSICS[chapterIndex] || CHAPTER_PHYSICS[0];
    this.acceleration = physics.gravity;
    this.jumpSpeed = physics.jumpSpeed;
  }


  /** Landet Pepe, wird erst geprüft, ob er auf einer Plattform oder auf dem Boden steht. */
  applyGravity() {
    setStoppableInterval(() => {
      if (!this.isAboveGround() && this.speedY <= 0) return;
      this.previousFeetY = this.getFeetY();
      this.positionY -= this.speedY;
      this.speedY -= this.acceleration;
      this.landOnPlatform(this.previousFeetY);
      this.landOnGround();
    }, GRAVITY_INTERVAL);
  }


  /**
   * Von einer Plattform aus passt die Höhe nicht mehr ins 2,5er-Raster der Schwerkraft: nie unter die Bodenlinie fallen.
   */
  landOnGround() {
    if (this.positionY > this.groundY) {
      this.positionY = this.groundY;
      this.speedY = 0;
    }
  }


  /**
   * Prüft, ob Pepe in der Luft ist (weder auf dem Boden noch auf einer Plattform).
   * @returns {boolean} true in der Luft
   */
  isAboveGround() {
    if (this.isStandingOnPlatform()) return false;
    return this.positionY < this.groundY;
  }


  /**
   * Liefert die Höhe der Füße (untere Kante der Hitbox).
   * @returns {number} y in px
   */
  getFeetY() {
    return this.positionY + this.height - this.offset.bottom;
  }


  /**
   * Prüft, ob Pepe von oben auf einen Gegner fällt. Waren die Füße schon vor dem letzten Schritt
   * unter der Oberkante des Gegners, hat Pepe ihn nur seitlich berührt.
   * @param {MovableObjects} target - der Gegner darunter
   * @returns {boolean} true, wenn Pepe von oben auf dem Gegner landet
   */
  isFallingOn(target) {
    if (this.speedY >= 0 || !this.isAboveGround() || !this.isColliding(target)) return false;
    const targetTop = target.positionY + target.offset.top;
    return this.previousFeetY <= targetTop + STOMP_TOLERANCE;
  }


  /**
   * Landet auf der Plattform, deren Oberkante die Füße in diesem Schritt von oben nach unten durchquert haben.
   * @param {number} feetBefore - Fußhöhe vor dem Schwerkraft-Schritt
   */
  landOnPlatform(feetBefore) {
    const feetNow = this.getFeetY();
    if (!this.world || feetNow <= feetBefore) return;
    const platform = this.world.level.platforms.find(
      platform => this.isOverPlatform(platform) && feetBefore <= platform.positionY && feetNow >= platform.positionY
    );
    if (!platform) return;
    this.positionY = platform.positionY - (this.height - this.offset.bottom);
    this.speedY = 0;
    this.currentPlatform = platform;
    this.boostPlatform = null;
  }


  /**
   * Springt er von unten durch eine Plattform, darf er direkt weiterspringen, sobald die Füße über der Oberkante sind,
   * ohne erst auf ihr zu landen. Einmal pro Plattform, bis er wieder irgendwo steht.
   * @returns {boolean}
   */
  canJumpFromPassedPlatform() {
    const platform = this.world.level.platforms.find(
      platform => platform !== this.boostPlatform && this.isOverPlatform(platform) && this.isJustAbove(platform)
    );
    if (!platform) return false;
    this.boostPlatform = platform;
    return true;
  }


  /**
   * Prüft, ob die Füße knapp über der Oberkante sind (höchstens PLATFORM_JUMP_WINDOW).
   * @param {Platform} platform - die Plattform
   * @returns {boolean} true, wenn direkt weitergesprungen werden darf
   */
  isJustAbove(platform) {
    const feet = this.getFeetY();
    return feet <= platform.positionY && feet >= platform.positionY - PLATFORM_JUMP_WINDOW;
  }


  /**
   * Prüft, ob Pepe genau auf der Oberkante steht und noch nicht über die Kante gelaufen ist.
   * @returns {boolean} true auf einer Plattform
   */
  isStandingOnPlatform() {
    const platform = this.currentPlatform;
    if (!platform) return false;
    const isOnTop = this.getFeetY() === platform.positionY && this.isOverPlatform(platform);
    if (!isOnTop && this.speedY <= 0) this.currentPlatform = null;
    return isOnTop;
  }


  /**
   * Prüft, ob Pepe waagerecht über einer Plattform ist.
   * @param {Platform} platform - die Plattform
   * @returns {boolean} true, wenn die Hitbox waagerecht über der Plattform ist
   */
  isOverPlatform(platform) {
    const left = this.positionX + this.offset.left;
    const right = this.positionX + this.width - this.offset.right;
    return (
      right > platform.positionX + PLATFORM_EDGE_INSET &&
      left < platform.positionX + platform.width - PLATFORM_EDGE_INSET
    );
  }


  /**
   * Schleudert Pepe nach einem Treffer ein Stück weg vom Gegner und leicht nach oben.
   * @param {number} [sourceX] - Mitte des Verursachers; ohne Angabe geht es entgegen der Blickrichtung
   */
  knockBack(sourceX) {
    const direction = this.getKnockbackDirection(sourceX);
    this.knockbackSpeedX = direction * CHARACTER_KNOCKBACK_SPEED_X;
    this.knockbackDirection = direction;
    this.knockbackTime = new Date().getTime();
    if (!this.isAboveGround()) {
      this.speedY = CHARACTER_KNOCKBACK_SPEED_Y;
    }
  }


  /**
   * Bestimmt, in welche Richtung der Rückstoß geht: weg vom Verursacher, sonst entgegen der Blickrichtung.
   * @param {number} [sourceX] - Mitte des Verursachers
   * @returns {number} -1 nach links, 1 nach rechts
   */
  getKnockbackDirection(sourceX) {
    if (sourceX === undefined) return this.otherDirection ? 1 : -1;
    const centerX = this.positionX + this.width / 2;
    return centerX < sourceX ? -1 : 1;
  }


  /**
   * Kurz nach einem Treffer darf Pepe nicht zurück zum Gegner laufen (weg von ihm schon).
   * @param {number} direction - gewünschte Laufrichtung (-1 links, 1 rechts)
   * @returns {boolean} true, wenn diese Richtung gerade gesperrt ist
   */
  isMoveLocked(direction) {
    return this.isRecoveringFromHit() && direction === -this.knockbackDirection;
  }


  /**
   * @returns {boolean} true kurz nach einem Treffer: dann kann Pepe auch keinen Gegner zertreten
   */
  isRecoveringFromHit() {
    return new Date().getTime() - this.knockbackTime < CHARACTER_KNOCKBACK_LOCK;
  }


  /** Bewegt Pepe mit dem Rückstoß, bremst ihn ab und hält ihn im Level. */
  updateKnockback() {
    const level = this.world.level;
    this.positionX = Math.min(Math.max(this.positionX + this.knockbackSpeedX, level.levelStartX), level.levelEndX);
    const speed = Math.max(0, Math.abs(this.knockbackSpeedX) - CHARACTER_KNOCKBACK_FRICTION);
    this.knockbackSpeedX = Math.sign(this.knockbackSpeedX) * speed;
  }
}
