/** Coins, MasterCoin und Chilis der Spielwelt. */
class WorldItems extends WorldView {
  /** Entfernt verbrauchte Chilis und prüft alles, was eingesammelt werden kann. */
  updateItems() {
    this.thrownObjects = this.thrownObjects.filter(chili => !chili.isFinished);
    this.checkCollectChilis();
    this.checkCollectCoins();
    this.checkMasterCoinTrigger();
    this.checkCollectMasterCoin();
  }


  /** Zeigt den Chili-Vorrat in der Leiste an. */
  updateChiliBar() {
    const percentage = (this.character.chiliAmmo / this.character.maxChiliAmmo) * STATUS_BAR_FULL;
    this.chiliBar.setPercentage(percentage);
  }


  /** Startet mit den Coins, die in diesem Level schon gesichert wurden. */
  restoreSavedCoins() {
    this.character.coins = loadSavedCoins(this.level.id);
    this.coinCounter.setCollected(this.character.coins);
  }


  /**
   * Alle Coins schon gesichert: MasterCoin wird an einem zufälligen Punkt im Level ausgelöst
   * ist der MasterCoin schon gesichert, spawnt er gar nicht mehr.
   */
  prepareMasterCoin() {
    this.endbossX = this.level.enemies.find(enemy => enemy instanceof Endboss).positionX;
    this.character.hasMasterCoin = hasSavedMasterCoin(this.level.id);
    this.coinCounter.setMasterCoin(this.character.hasMasterCoin);
    if (this.character.coins >= this.level.coinsTotal && !this.character.hasMasterCoin) {
      this.masterCoinTriggerX = MasterCoin.randomTriggerX(MASTER_COIN_TRIGGER_MIN_X, this.endbossX);
    }
  }


  /** Lässt den MasterCoin erscheinen, sobald Pepe die ausgeloste Stelle erreicht. */
  checkMasterCoinTrigger() {
    const isTriggered = this.masterCoinTriggerX !== null && this.character.positionX >= this.masterCoinTriggerX;
    if (isTriggered && !this.masterCoin) {
      this.spawnMasterCoin();
    }
  }


  /** Prüft, ob Pepe den MasterCoin einsammelt. */
  checkCollectMasterCoin() {
    if (!this.masterCoin) return;
    if (!this.character.isDead() && this.masterCoin.canBeCollectedBy(this.character)) {
      this.masterCoin.collect();
      soundManager.play('coin');
      this.character.hasMasterCoin = true;
      this.coinCounter.setMasterCoin(true);
    }
    if (this.masterCoin.isFinished) {
      this.masterCoin = null;
      this.masterCoinTriggerX = null;
    }
  }


  /**
   * Bevorzugt oben auf einer Plattform vor dem Character, sonst wie bisher halbe Bildschirmbreite voraus.
   */
  spawnMasterCoin() {
    const spot = MasterCoin.findPlatformSpot(this.character.positionX, this.endbossX, this.level.platforms);
    if (spot) {
      this.masterCoin = new MasterCoin(spot.x, spot.y);
    } else {
      this.masterCoin = new MasterCoin(MasterCoin.spawnX(this.character.positionX, this.endbossX));
    }
  }


  /** Sammelt alle Coins ein, die der Character berührt. */
  checkCollectCoins() {
    for (const coin of this.level.coins) {
      if (!this.character.isDead() && coin.canBeCollectedBy(this.character)) this.collectCoin(coin);
    }
    this.level.coins = this.level.coins.filter(coin => !coin.isFinished);
  }


  /**
   * Zählt einen Coin. Sind alle gesammelt, erscheint der MasterCoin.
   * @param {Coin} coin - der eingesammelte Coin
   */
  collectCoin(coin) {
    coin.collect();
    soundManager.play('coin');
    this.character.coins++;
    this.coinCounter.setCollected(this.character.coins);
    const hasAllCoins = this.character.coins === this.level.coinsTotal;
    if (hasAllCoins && !this.masterCoin && !this.character.hasMasterCoin) this.spawnMasterCoin();
  }


  /** Sammelt Chilis ein, solange im Vorrat Platz ist. */
  checkCollectChilis() {
    this.level.throwableObjects = this.level.throwableObjects.filter(chili => {
      const canCollect = this.character.chiliAmmo < this.character.maxChiliAmmo;
      if (canCollect && this.character.isColliding(chili)) {
        this.character.chiliAmmo++;
        this.updateChiliBar();
        soundManager.play('coin');
        return false;
      }
      return true;
    });
  }


  /** Wirft pro Tastendruck eine Chili, Gedrückthalten wirft nicht weiter. */
  handleThrowInput() {
    const isThrowKeyPressed = this.keyboard.d;
    if (isThrowKeyPressed && !this.throwKeyWasPressed && !this.character.isDead()) {
      this.throwChili();
    }
    this.throwKeyWasPressed = isThrowKeyPressed;
  }


  /** Wirft eine Chili in Blickrichtung, wenn Munition da ist. */
  throwChili() {
    if (this.character.chiliAmmo <= 0) return;
    this.character.chiliAmmo--;
    this.updateChiliBar();
    const throwLeft = this.character.otherDirection;
    const x = this.character.positionX + (throwLeft ? 0 : this.character.width / 2);
    const y = this.character.positionY + this.character.getImageDrop() + this.character.height * THROW_HEIGHT_SHARE;
    const chili = new ThrowableObject(x, y);
    chili.throw(throwLeft);
    this.thrownObjects.push(chili);
    soundManager.play('throw');
  }


  /** Ist nur noch der Endboss übrig und keine Chili mehr da, erscheinen ein bis drei neue. */
  checkChiliRefill() {
    if (!this.isOnlyBossLeft() || !this.isOutOfChilis() || this.character.isDead()) return;
    const amount = 1 + Math.floor(Math.random() * MAX_REFILL_CHILIS);
    this.level.throwableObjects = ThrowableObject.spawnRandom(amount, 0, this.level.levelEndX);
    Cactus.moveOutOfCacti(this.level.throwableObjects, this.level.obstacles);
  }


  /**
   * @returns {boolean} true, wenn alle anderen Gegner besiegt sind
   */
  isOnlyBossLeft() {
    return this.level.enemies.length > 0 && this.level.enemies.every(enemy => enemy instanceof Endboss);
  }


  /**
   * @returns {boolean} true, wenn es weder Munition noch liegende oder fliegende Chilis gibt
   */
  isOutOfChilis() {
    const isLevelEmpty = this.level.throwableObjects.length === 0 && this.thrownObjects.length === 0;
    return this.character.chiliAmmo === 0 && isLevelEmpty;
  }
}
