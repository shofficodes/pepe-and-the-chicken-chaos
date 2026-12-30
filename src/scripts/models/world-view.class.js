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
    this.ctx.imageSmoothingEnabled = currentTextureStyle != 'pixart' || renderScale == 1;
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
    this.foreground = currentTextureStyle === 'cartoon';
    this.addObjectsToMap(this.level.obstacles);
    this.addObjectsToMap(this.level.throwableObjects);
    this.addObjectsToMap(this.level.coins);
    if (this.masterCoin) this.addToMap(this.masterCoin);
  }

  // Pro Bild und Größe nur einmal berechnen. Die Spielwelt besitzt den Cache.
  contours = new Map();
  foreground = false;

  drawPlatforms() {
    this.level.platforms.forEach(platform => {
      if (currentTextureStyle === 'cartoon' && platform.tiles.every(t => t.naturalWidth)) {
        this.drawContour(platform, true);
      }
      platform.draw(this.ctx);
    });
  }

  drawContour(obj, platform = false) {
    const { width, height, positionX: x, positionY } = obj;
    // flipImage negiert x zum Zeichnen. Für die Sichtprüfung zählt die Weltposition.
    const screenX = (obj.otherDirection && !platform ? -x : x) + this.cameraX;
    if (screenX + width < -4 || screenX > getGameCanvasWidth(this.canvas) + 4) return;
    if (!platform && !obj.img.naturalWidth) return;
    const y = positionY + (platform ? 0 : obj.getImageDrop());
    const key = [platform ? obj.tiles[0].src : obj.img.src, width, height, obj === this.character].join('|');
    if (!this.contours.has(key)) {
      this.contours.set(key, this.createContour(obj, platform));
    }
    this.ctx.drawImage(this.contours.get(key), x - 4, y - 4, width + 8, height + 8);
  }

  // Plattformen als Ganzes umranden, damit die Kacheln keine Trennlinien bekommen.
  createContour(obj, platform) {
    const mask = document.createElement('canvas');
    mask.width = Math.ceil((obj.width + 8) * 2);
    mask.height = Math.ceil((obj.height + 8) * 2);
    const ctx = mask.getContext('2d');
    ctx.scale(2, 2);
    ctx.imageSmoothingQuality = 'high';
    if (platform) {
      ctx.translate(4 - obj.positionX, 4 - obj.positionY);
      obj.draw(ctx);
    } else {
      ctx.drawImage(obj.img, 4, 4, obj.width, obj.height);
    }
    const result = mask.cloneNode();
    const out = result.getContext('2d');
    const radius = platform ? 1.1 : Math.min(1.65, Math.max(1, obj.height / 44));
    // Pepe bekommt eine schmalere, halbtransparente Kontur.
    const player = obj === this.character;
    this.paintRing(out, mask, player ? 0.9 : radius, player ? '#41233780' : '#412337e6');
    out.globalCompositeOperation = 'destination-over';
    this.paintRing(out, mask, player ? 1.4 : radius + 0.95, player ? '#fff0c466' : '#fff0c4d9');
    out.globalCompositeOperation = 'destination-out';
    out.drawImage(mask, 0, 0);
    return result;
  }

  paintRing(out, mask, radius, color) {
    const layer = mask.cloneNode();
    const ctx = layer.getContext('2d');
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      ctx.drawImage(mask, Math.cos(angle) * radius * 2, Math.sin(angle) * radius * 2);
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, mask.width, mask.height);
    out.drawImage(layer, 0, 0);
  }

  /** Zeichnet Character, Gegner samt Vorwarnung und alles, was fliegt. */
  drawFigures() {
    this.addToMap(this.character);
    this.addObjectsToMap(this.level.enemies);
    this.level.enemies.filter(enemy => enemy instanceof Chicken).forEach(chicken => chicken.drawAlert(this.ctx));
    this.addObjectsToMap(this.thrownObjects);
    this.addObjectsToMap(this.eggs);
    this.foreground = false;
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
    let endboss = this.level.enemies.find(enemy => enemy instanceof Endboss);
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
    objects.forEach(object => this.addToMap(object));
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
    if (this.foreground) this.drawContour(object);
    this.ctx.filter = object.filter || 'none';
    let y = object.positionY + object.getImageDrop();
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
