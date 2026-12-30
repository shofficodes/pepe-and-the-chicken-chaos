/** Besonderer Coin, einer pro Level. */
class MasterCoin extends MovableObjects {
  /** MasterCoin-Einstellungen (zum Optimieren) */

  /** normale Größe (etwas größer als ein Coin) */
  size = 60;
  /** so groß wird er kurz beim Aufploppen */
  popScale = 1.6;
  /** Dauer des Aufploppens in ms */
  popDuration = 400;
  /** Anteil der Zeit, in dem er wächst, danach schrumpft er */
  popPeak = 0.6;
  /** Geschwindigkeit der Drehung */
  animationFps = 10;
  /** Geschwindigkeit der Einsammel-Animation */
  collectFps = 15;
  offset = {
    top: 8,
    left: 8,
    right: 8,
    bottom: 8
  };
  /** halbe Bildschirmbreite vor dem Character */
  static SPAWN_DISTANCE = 360;
  /** mindestens 3 Coin-Breiten Abstand zum Endboss */
  static BOSS_DISTANCE = 3 * Coin.WIDTH;
  static SIZE = 60;
  /** Plattformen näher am Character zählen nicht */
  static PLATFORM_MIN_DISTANCE = 200;
  /** auf einer Plattform: so weit schwebt er über der Oberkante */
  static PLATFORM_GAP = 14;
  spinImages = [
    'assets/pixart/imgs/coin_complete/spin/coin_1.png',
    'assets/pixart/imgs/coin_complete/spin/coin_2.png',
    'assets/pixart/imgs/coin_complete/spin/coin_3.png',
    'assets/pixart/imgs/coin_complete/spin/coin_4.png',
    'assets/pixart/imgs/coin_complete/spin/coin_5.png',
    'assets/pixart/imgs/coin_complete/spin/coin_6.png'
  ];
  collectImages = [
    'assets/pixart/imgs/coin/collect/collect_1.png',
    'assets/pixart/imgs/coin/collect/collect_2.png',
    'assets/pixart/imgs/coin/collect/collect_3.png',
    'assets/pixart/imgs/coin/collect/collect_4.png',
    'assets/pixart/imgs/coin/collect/collect_5.png'
  ];
  popTime = 0;
  popIntervalId;
  spinIntervalId;
  collectIntervalId;
  isCollected = false;
  isFinished = false;
  collectFrame = 0;


  /**
   * Der Mittelpunkt bleibt fest, damit der Coin beim Aufploppen aus der Mitte heraus wächst.
   * @param {number} x - linke Kante bei normaler Größe
   * @param {number} [y] - obere Kante bei normaler Größe
   */
  constructor(x, y = 300) {
    super().loadImage(this.spinImages[0]);
    this.loadImages(this.spinImages);
    this.loadImages(this.collectImages);
    this.centerX = x + this.size / 2;
    this.centerY = y + this.size / 2;
    this.setSize(0);
    this.animate();
  }


  /** Dreht den MasterCoin und lässt ihn aufploppen. */
  animate() {
    this.spinIntervalId = setStoppableInterval(() => this.playAnimation(this.spinImages), SECOND / this.animationFps);
    this.popIntervalId = setStoppableInterval(() => this.updatePop(), FRAME_INTERVAL);
  }


  /** Lässt den Coin von 0 über popScale zurück auf die normale Größe wachsen. */
  updatePop() {
    this.popTime += FRAME_INTERVAL;
    const progress = Math.min(this.popTime / this.popDuration, 1);
    this.setSize(this.size * this.getPopScale(progress));
    if (progress === 1) clearInterval(this.popIntervalId);
  }


  /**
   * Berechnet die Größe beim Aufploppen: bis popPeak wachsen, danach auf normale Größe schrumpfen.
   * @param {number} progress - Fortschritt von 0 bis 1
   * @returns {number} Größenfaktor (1 = normal)
   */
  getPopScale(progress) {
    if (progress < this.popPeak) return (progress / this.popPeak) * this.popScale;
    const shrinkProgress = (progress - this.popPeak) / (1 - this.popPeak);
    return this.popScale - shrinkProgress * (this.popScale - 1);
  }


  /**
   * Prüft, ob der Character den MasterCoin einsammelt.
   * @param {Character} character - der Spieler
   * @returns {boolean} true bei Berührung
   */
  canBeCollectedBy(character) {
    return !this.isCollected && character.isColliding(this);
  }


  /** Stoppt Drehung und Aufploppen und spielt die Einsammel-Animation einmal ab. */
  collect() {
    this.isCollected = true;
    clearInterval(this.spinIntervalId);
    clearInterval(this.popIntervalId);
    this.setSize(this.size);
    this.collectIntervalId = setStoppableInterval(() => this.playCollectAnimation(), SECOND / this.collectFps);
  }


  /** Zeigt das nächste Bild der Einsammel-Animation und beendet sie nach dem letzten. */
  playCollectAnimation() {
    if (this.collectFrame < this.collectImages.length) {
      this.img = this.imageCache[this.collectImages[this.collectFrame]];
      this.collectFrame++;
    } else {
      this.isFinished = true;
      clearInterval(this.collectIntervalId);
    }
  }


  /**
   * Ändert die Größe, die Mitte bleibt an derselben Stelle.
   * @param {number} size - Größe in px
   */
  setSize(size) {
    this.width = size;
    this.height = size;
    this.positionX = this.centerX - size / 2;
    this.positionY = this.centerY - size / 2;
  }


  /**
   * Berechnet die Position: halbe Bildschirmbreite vor dem Character, aber nie näher als BOSS_DISTANCE am Endboss.
   * @param {number} characterX - Position des Characters
   * @param {number} endbossX - Position des Endbosses
   * @returns {number} x in px
   */
  static spawnX(characterX, endbossX) {
    return Math.min(characterX + MasterCoin.SPAWN_DISTANCE, MasterCoin.getMaxX(endbossX));
  }


  /**
   * Liegt vor dem Character eine Plattform im Bildschirm (und vor dem Endboss), erscheint der MasterCoin oben drauf.
   * @param {number} characterX - Position des Characters
   * @param {number} endbossX - Position des Endbosses
   * @param {Platform[]} platforms - Plattformen des Levels
   * @returns {{x: number, y: number} | null} Position über der Plattform oder null, wenn keine passt
   */
  static findPlatformSpot(characterX, endbossX, platforms) {
    const maxX = MasterCoin.getMaxX(endbossX);
    const platform = platforms.find(function (platform) {
      const distance = platform.positionX + platform.width / 2 - characterX;
      const isInSight = distance > MasterCoin.PLATFORM_MIN_DISTANCE && distance < MasterCoin.SPAWN_DISTANCE * 2;
      return isInSight && distance + characterX < maxX;
    });
    if (!platform) return null;
    return {
      x: platform.positionX + platform.width / 2 - MasterCoin.SIZE / 2,
      y: platform.positionY - MasterCoin.PLATFORM_GAP - MasterCoin.SIZE
    };
  }


  /**
   * Zufälliger Punkt, an dem der Spawn ausgelöst wird, so dass der Coin immer volle
   * SPAWN_DISTANCE vor dem Character und trotzdem vor dem Endboss landet.
   * @param {number} minX - linker Rand
   * @param {number} endbossX - Position des Endbosses
   * @returns {number} x in px
   */
  static randomTriggerX(minX, endbossX) {
    const maxX = MasterCoin.getMaxX(endbossX) - MasterCoin.SPAWN_DISTANCE;
    return minX + Math.random() * (maxX - minX);
  }


  /**
   * Berechnet, wie weit rechts der MasterCoin höchstens liegen darf.
   * @param {number} endbossX - Position des Endbosses
   * @returns {number} späteste linke Kante, BOSS_DISTANCE vor dem Endboss
   */
  static getMaxX(endbossX) {
    return endbossX - MasterCoin.BOSS_DISTANCE - MasterCoin.SIZE;
  }
}
