/** Damage that Pepe takes for each difficulty option. */
const DIFFICULTY_DAMAGE_FACTORS = { easy: 0.5, normal: 1, hard: 1.5 };
/** Upward bounce when the character lands on an enemy. */
const STOMP_BOUNCE = 15;
/** Grace period: enemies start to attack this many frames (60 fps, about 1.5 s) after the first step. */
const SPAWN_GRACE_FRAMES = 90;
/** Damage when Pepe touches an enemy, checked every CONTACT_CHECK_INTERVAL ms. */
const CONTACT_DAMAGE = 10;
const CONTACT_CHECK_INTERVAL = 200;
/** Chilis start this far (share of the height) below the top edge of Pepe. */
const THROW_HEIGHT_SHARE = 0.2;
/** Maximum number of new chilis if none are left in front of the endboss. */
const MAX_REFILL_CHILIS = 3;
/** The MasterCoin is triggered from here on. */
const MASTER_COIN_TRIGGER_MIN_X = 200;


/** Holds the contents of the game world and draws everything. */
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
  /** Eggs of the endboss, HunterChickens and vultures. */
  eggs = [];
  damageFactor = DIFFICULTY_DAMAGE_FACTORS[loadSettings().difficulty];
  throwKeyWasPressed = false;
  isWon = false;
  /** Pepe has moved once since the spawn. */
  hasStartedRunning = false;
  /** Only counts down after the first step, it stops during a pause. */
  graceFramesLeft = SPAWN_GRACE_FRAMES;
  masterCoin = null;
  masterCoinTriggerX = null;
  endbossX;
  contourPainter = new ContourPainter(this);
  /** True while figures and items are drawn, the background and the status bars get no contour. */
  hasContours = false;


  /** Draws the whole image and requests the next one. */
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
   * Clears the canvas and scales it to game pixels (option "Resolution"). Pixel art stays sharp when enlarged, the
   * other texture styles are smoothed.
   */
  prepareCanvas() {
    this.ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    this.ctx.imageSmoothingEnabled = currentTextureStyle !== 'pixart' || renderScale === 1;
    this.ctx.imageSmoothingQuality = 'high';
    this.ctx.clearRect(0, 0, getGameCanvasWidth(this.canvas), GAME_HEIGHT);
  }


  /**
   * Draws everything behind the figures. This way clouds hide neither vultures nor the endboss and chickens jump
   * visibly over the cacti.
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


  /** Draws the platforms, with a contour depending on the texture style. */
  drawPlatforms() {
    for (const platform of this.level.platforms) {
      if (this.contourPainter.isEnabled()) this.contourPainter.drawAroundPlatform(platform);
      platform.draw(this.ctx);
    }
  }


  /** Draws the character, the enemies with their warning and everything that flies. */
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


  /** Draws the status bars at the top edge, they do not move with the camera. */
  drawHud() {
    if (!this.statusBar.isHiddenByBlink()) this.addToMap(this.statusBar);
    this.chiliBar.draw(this.ctx);
    this.addToMap(this.coinCounter);
    this.coinCounter.drawText(this.ctx);
    this.drawEndbossBar();
  }


  /** Draws the health bar of the endboss as soon as the fight starts. */
  drawEndbossBar() {
    const endboss = this.level.enemies.find(enemy => enemy instanceof Endboss);
    if (!endboss || !endboss.isFighting()) return;
    this.endbossBar.setPercentage(endboss.getHealthPercentage());
    this.endbossBar.alignRight(getGameCanvasWidth(this.canvas));
    this.addToMap(this.endbossBar);
  }


  /**
   * Draws several objects.
   * @param {DrawableObject[]} objects - The objects.
   */
  addObjectsToMap(objects) {
    for (const object of objects) {
      this.addToMap(object);
    }
  }


  /**
   * Draws an object, mirrored if otherDirection is set.
   * @param {DrawableObject} object - The object.
   */
  addToMap(object) {
    if (object.otherDirection) this.flipImage(object);
    this.drawImage(object);
    if (object.otherDirection) this.flipImageBack(object);
    object.drawFrame(this.ctx);
  }


  /**
   * Draws the image of an object, weapons in the color from the shop. Images that could not be loaded are skipped,
   * otherwise the drawing would stop with an error.
   * @param {DrawableObject} object - The object.
   */
  drawImage(object) {
    if (!object.img.naturalWidth) return;
    if (this.hasContours) this.contourPainter.drawAroundObject(object);
    this.ctx.filter = object.filter || 'none';
    const y = object.positionY + object.getImageDrop();
    this.ctx.drawImage(object.img, object.positionX, y, object.width, object.height);
    this.ctx.filter = 'none';
  }


  /**
   * Mirrors the canvas horizontally.
   * @param {DrawableObject} object - The object that is drawn afterwards.
   */
  flipImage(object) {
    this.ctx.save();
    this.ctx.translate(object.width, 0);
    this.ctx.scale(-1, 1);
    object.positionX = object.positionX * -1;
  }


  /**
   * Reverts the mirroring.
   * @param {DrawableObject} object - The drawn object.
   */
  flipImageBack(object) {
    object.positionX = object.positionX * -1;
    this.ctx.restore();
  }
}
