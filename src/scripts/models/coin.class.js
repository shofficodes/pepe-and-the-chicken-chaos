/** Coin zum Einsammeln. */
class Coin extends MovableObjects {
  width = 50;
  height = 50;
  /** Coin-Einstellungen (zum Optimieren) */

  /** Geschwindigkeit der Drehung */
  animationFps = 10;
  /** Pepe (Hitbox ab y=359 im Stand) erreicht im Laufen nur Coins ab y≈316, im Sprung bis y≈120 */

  /** Sprung-Coins: höchste Position */
  static JUMP_MIN_Y = 200;
  /** Sprung-Coins: tiefste Position, sicher über Pepes Kopf */
  static JUMP_MAX_Y = 290;
  /** Boden-Coins: im Laufen einsammelbar */
  static GROUND_MIN_Y = 330;
  /** knapp über dem Boden */
  static GROUND_MAX_Y = 390;
  /** höchstens so viele Coins pro Level ohne Springen */
  static MAX_GROUND_COINS = 3;
  static WIDTH = 50;
  static HEIGHT = 50;
  /** Coins auf Plattformen schweben so weit über der Oberkante (im Stehen einsammelbar) */
  static PLATFORM_GAP = 14;
  /** Geschwindigkeit der Einsammel-Animation */
  collectFps = 15;
  offset = {
    top: 6,
    left: 6,
    right: 6,
    bottom: 6
  };
  spinImages = [
    'assets/pixart/imgs/coin/spin/coin_1.png',
    'assets/pixart/imgs/coin/spin/coin_2.png',
    'assets/pixart/imgs/coin/spin/coin_3.png',
    'assets/pixart/imgs/coin/spin/coin_4.png',
    'assets/pixart/imgs/coin/spin/coin_5.png',
    'assets/pixart/imgs/coin/spin/coin_6.png'
  ];
  collectImages = [
    'assets/pixart/imgs/coin/collect/collect_1.png',
    'assets/pixart/imgs/coin/collect/collect_2.png',
    'assets/pixart/imgs/coin/collect/collect_3.png',
    'assets/pixart/imgs/coin/collect/collect_4.png',
    'assets/pixart/imgs/coin/collect/collect_5.png'
  ];
  isCollected = false;
  isFinished = false;
  collectFrame = 0;
  spinIntervalId;
  collectIntervalId;


  /**
   * Erstellt einen Coin.
   * @param {number} x - linke Kante
   * @param {boolean} isGroundCoin - auf Laufhöhe statt nur per Sprung erreichbar
   * @param {number} [y] - feste Höhe (z. B. auf einer Plattform), sonst zufällig
   */
  constructor(x, isGroundCoin = false, y = null) {
    super().loadImage(this.spinImages[0]);
    this.positionX = x;
    this.positionY = y ?? Coin.randomY(isGroundCoin);
    this.loadImages(this.spinImages);
    this.loadImages(this.collectImages);
    this.animate();
  }


  /**
   * Wählt eine zufällige Höhe.
   * @param {boolean} isGroundCoin - auf Laufhöhe statt nur per Sprung erreichbar
   * @returns {number} positionY des Coins
   */
  static randomY(isGroundCoin) {
    if (isGroundCoin) return Coin.randomBetween(Coin.GROUND_MIN_Y, Coin.GROUND_MAX_Y);
    return Coin.randomBetween(Coin.JUMP_MIN_Y, Coin.JUMP_MAX_Y);
  }


  /** Dreht den Coin. */
  animate() {
    this.spinIntervalId = setStoppableInterval(() => this.playAnimation(this.spinImages), SECOND / this.animationFps);
  }


  /**
   * Prüft, ob der Character den Coin einsammelt.
   * @param {Character} character - der Spieler
   * @returns {boolean} true bei Berührung
   */
  canBeCollectedBy(character) {
    return !this.isCollected && character.isColliding(this);
  }


  /** Stoppt die Drehung und spielt die Einsammel-Animation einmal ab. */
  collect() {
    this.isCollected = true;
    clearInterval(this.spinIntervalId);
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
   * Wählt eine zufällige Zahl zwischen zwei Grenzen.
   * @param {number} min - untere Grenze
   * @param {number} max - obere Grenze
   * @returns {number} Zufallszahl
   */
  static randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }


  /**
   * Wählt höchstens MAX_GROUND_COINS zufällige Coins aus, die auf Laufhöhe liegen. Alle anderen sind nur per Sprung
   * erreichbar.
   * @param {number} amount - Anzahl
   * @returns {number[]} Stellen in der Reihe der Coins
   */
  static pickGroundCoinIndexes(amount) {
    const indexes = [...Array(amount).keys()].sort(() => Math.random() - RANDOM_SORT_OFFSET);
    return indexes.slice(0, Math.min(Coin.MAX_GROUND_COINS, amount));
  }


  /**
   * Verteilt die Coins zufällig, mit mindestens einer Coin-Breite Abstand zueinander.
   * @param {number} amount - Anzahl
   * @param {number} minX - linker Rand
   * @param {number} maxX - rechter Rand
   * @returns {Coin[]} die neuen Coins
   */
  static spawnRandom(amount, minX, maxX) {
    const minDistance = Coin.WIDTH * 2;
    const freeSpace = maxX - minX - (amount - 1) * minDistance - Coin.WIDTH;
    const offsets = [];
    for (let i = 0; i < amount; i++) {
      offsets.push(Math.random() * freeSpace);
    }
    offsets.sort((a, b) => a - b);
    const groundCoins = Coin.pickGroundCoinIndexes(amount);
    return offsets.map((offset, i) => new Coin(minX + offset + i * minDistance, groundCoins.includes(i)));
  }


  /**
   * Belohnung für das Risiko: je ein Coin mittig über zufällig gewählten Plattformen.
   * @param {Platform[]} platforms - Plattformen des Levels
   * @param {number} amount - höchstens so viele (nie mehr als Plattformen)
   * @returns {Coin[]}
   */
  static spawnOnPlatforms(platforms, amount) {
    const chosen = [...platforms].sort(() => Math.random() - RANDOM_SORT_OFFSET).slice(0, amount);
    return chosen.map(function (platform) {
      const x = platform.positionX + platform.width / 2 - Coin.WIDTH / 2;
      return new Coin(x, false, Coin.getYOnPlatform(platform));
    });
  }


  /**
   * Zufällige Coins, die in einer Plattform stecken würden, werden auf die Plattform gesetzt.
   * @param {Coin[]} coins - die Coins
   * @param {Platform[]} platforms - Plattformen des Levels
   */
  static moveOutOfPlatforms(coins, platforms) {
    for (const coin of coins) {
      const platform = platforms.find(platform => coin.isInsidePlatform(platform));
      if (platform) coin.positionY = Coin.getYOnPlatform(platform);
    }
  }


  /**
   * Prüft, ob der Coin in der Plattform oder im Platz direkt darüber steckt.
   * @param {Platform} platform - die Plattform
   * @returns {boolean} true, wenn er verschoben werden muss
   */
  isInsidePlatform(platform) {
    const overlapsX =
      this.positionX + Coin.WIDTH > platform.positionX && this.positionX < platform.positionX + platform.width;
    const isBelowTop = this.positionY > Coin.getYOnPlatform(platform);
    return overlapsX && isBelowTop && this.positionY < platform.positionY + platform.height;
  }


  /**
   * Berechnet die Höhe eines Coins über einer Plattform.
   * @param {Platform} platform - die Plattform
   * @returns {number} positionY des Coins
   */
  static getYOnPlatform(platform) {
    return platform.positionY - Coin.PLATFORM_GAP - Coin.HEIGHT;
  }
}
