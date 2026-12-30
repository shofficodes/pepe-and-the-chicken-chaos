/** Inhalt der Spielwelt und alles, was gezeichnet wird. */
class WorldView {
  character = new Character();
  level = currentLevel;
  ctx;
  canvas;
  keyboard;
  cameraX = 0;
  animationFrameId;
  statusBar = new StatusBar();
  chiliBar = new ChiliStatusBar();
  endbossBar = new EndbossStatusBar();
  coinCounter = new CoinCounter(this.level.coinsTotal);
  thrownObjects = [];
  /** Eier von Endboss, HunterChickens und Geiern */
  eggs = [];
  damageFactor = DIFFICULTY_DAMAGE_FACTORS[loadSettings().difficulty];
  throwKeyWasPressed = false;
  isWon = false;
  /** Pepe ist seit dem Spawn einmal losgelaufen */
  hasStartedRunning = false;
  /** zählt erst ab dem Loslaufen herunter, in der Pause steht der Zähler */
  graceFramesLeft = SPAWN_GRACE_FRAMES;
  masterCoin = null;
  masterCoinTriggerX = null;
  endbossX;
  contourPainter = new ContourPainter(this);
  /** true, solange Figuren und Gegenstände gezeichnet werden, Hintergrund und Anzeigen bekommen keine Kontur */
  hasContours = false;


  /** Zeichnet das ganze Bild und fordert das nächste an. */
  draw() {
    this.prepareCanvas();
    this.ctx.translate(this.cameraX, 0);
    this.drawScenery();
    this.drawFigures();
    this.ctx.translate(-this.cameraX, 0);
    this.drawHud();
    this.animationFrameId = requestAnimationFrame(() => this.draw());
  }


  /**
   * Leert den Canvas und stellt ihn auf Spiel-Pixel um (Option "Auflösung").
   * Pixel-Art bleibt beim Vergrößern scharf, die anderen Grafikstile werden geglättet.
   */
  prepareCanvas() {
    this.ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    this.ctx.imageSmoothingEnabled = currentTextureStyle !== 'pixart' || renderScale === 1;
    this.ctx.imageSmoothingQuality = 'high';
    this.ctx.clearRect(0, 0, getGameCanvasWidth(this.canvas), GAME_HEIGHT);
  }


  /**
   * Zeichnet alles hinter den Figuren. Wolken verdecken so weder Geier noch Endboss,
   * und Hühner springen sichtbar über die Kakteen.
   */
  drawScenery() {
    this.addObjectsToMap(this.level.backgroundObjects);
    this.addObjectsToMap(this.level.clouds);
    this.drawPlatforms();
    this.hasContours = this.contourPainter.isEnabled();
    this.addObjectsToMap(this.level.obstacles);
    this.addObjectsToMap(this.level.throwableObjects);
    this.addObjectsToMap(this.level.coins);
    if (this.masterCoin) this.addToMap(this.masterCoin);
  }


  /** Zeichnet die Plattformen, je nach Grafikstil mit Kontur. */
  drawPlatforms() {
    for (const platform of this.level.platforms) {
      if (this.contourPainter.isEnabled()) this.contourPainter.drawAroundPlatform(platform);
      platform.draw(this.ctx);
    }
  }


  /** Zeichnet Character, Gegner samt Vorwarnung und alles, was fliegt. */
  drawFigures() {
    this.addToMap(this.character);
    this.addObjectsToMap(this.level.enemies);
    for (const chicken of this.level.enemies.filter(enemy => enemy instanceof Chicken)) {
      chicken.drawAlert(this.ctx);
    }
    this.addObjectsToMap(this.thrownObjects);
    this.addObjectsToMap(this.eggs);
    this.hasContours = false;
  }


  /** Zeichnet die Anzeigen am oberen Rand, sie bewegen sich nicht mit der Kamera. */
  drawHud() {
    if (!this.statusBar.isHiddenByBlink()) this.addToMap(this.statusBar);
    this.chiliBar.draw(this.ctx);
    this.addToMap(this.coinCounter);
    this.coinCounter.drawText(this.ctx);
    this.drawEndbossBar();
  }


  /** Die Lebensanzeige des Endbosses erscheint erst, wenn der Kampf beginnt. */
  drawEndbossBar() {
    const endboss = this.level.enemies.find(enemy => enemy instanceof Endboss);
    if (!endboss || !endboss.isFighting()) return;
    this.endbossBar.setPercentage(endboss.getHealthPercentage());
    this.endbossBar.alignRight(getGameCanvasWidth(this.canvas));
    this.addToMap(this.endbossBar);
  }


  /**
   * Zeichnet mehrere Objekte.
   * @param {DrawableObject[]} objects - die Objekte
   */
  addObjectsToMap(objects) {
    for (const object of objects) {
      this.addToMap(object);
    }
  }


  /**
   * Zeichnet ein Objekt, bei otherDirection gespiegelt.
   * @param {DrawableObject} object - das Objekt
   */
  addToMap(object) {
    if (object.otherDirection) this.flipImage(object);
    this.drawImage(object);
    if (object.otherDirection) this.flipImageBack(object);
    object.drawFrame(this.ctx);
  }


  /**
   * Zeichnet das Bild eines Objekts, Waffen in der Farbe aus dem Shop.
   * @param {DrawableObject} object - das Objekt
   */
  drawImage(object) {
    if (this.hasContours) this.contourPainter.drawAroundObject(object);
    this.ctx.filter = object.filter || 'none';
    const y = object.positionY + object.getImageDrop();
    this.ctx.drawImage(object.img, object.positionX, y, object.width, object.height);
    this.ctx.filter = 'none';
  }


  /**
   * Spiegelt die Zeichenfläche waagerecht.
   * @param {DrawableObject} object - das Objekt, das danach gezeichnet wird
   */
  flipImage(object) {
    this.ctx.save();
    this.ctx.translate(object.width, 0);
    this.ctx.scale(-1, 1);
    object.positionX = object.positionX * -1;
  }


  /**
   * Nimmt die Spiegelung wieder zurück.
   * @param {DrawableObject} object - das gezeichnete Objekt
   */
  flipImageBack(object) {
    object.positionX = object.positionX * -1;
    this.ctx.restore();
  }
}
