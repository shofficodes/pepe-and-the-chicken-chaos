/** Handles the coins, the MasterCoin and the chilis of the game world. */
class WorldItems extends WorldView {
  /** Removes used chilis and checks everything that can be collected. */
  updateItems() {
    this.thrownObjects = this.thrownObjects.filter(chili => !chili.isFinished);
    this.checkCollectChilis();
    this.checkCollectCoins();
    this.checkMasterCoinTrigger();
    this.checkCollectMasterCoin();
  }


  /** Shows the chili ammo in the status bar. */
  updateChiliBar() {
    const percentage = (this.character.chiliAmmo / this.character.maxChiliAmmo) * STATUS_BAR_FULL;
    this.chiliBar.setPercentage(percentage);
  }


  /** Starts with the coins that are already saved in this level. */
  restoreSavedCoins() {
    this.character.coins = loadSavedCoins(this.level.id);
    this.coinCounter.setCollected(this.character.coins);
  }


  /**
   * Prepares the MasterCoin if all coins are already saved: it is triggered at a random point in the level. If it is
   * already saved too, it does not spawn anymore.
   */
  prepareMasterCoin() {
    this.endbossX = this.level.enemies.find(enemy => enemy instanceof Endboss).positionX;
    this.character.hasMasterCoin = hasSavedMasterCoin(this.level.id);
    this.coinCounter.setMasterCoin(this.character.hasMasterCoin);
    if (this.character.coins >= this.level.coinsTotal && !this.character.hasMasterCoin) {
      this.masterCoinTriggerX = MasterCoin.randomTriggerX(MASTER_COIN_TRIGGER_MIN_X, this.endbossX);
    }
  }


  /** Lets the MasterCoin appear as soon as Pepe reaches the random point. */
  checkMasterCoinTrigger() {
    const isTriggered = this.masterCoinTriggerX !== null && this.character.positionX >= this.masterCoinTriggerX;
    if (isTriggered && !this.masterCoin) {
      this.spawnMasterCoin();
    }
  }


  /** Checks whether Pepe collects the MasterCoin. */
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
   * Creates the MasterCoin, preferably on a platform in front of the character, otherwise half a screen width ahead.
   */
  spawnMasterCoin() {
    const spot = MasterCoin.findPlatformSpot(this.character.positionX, this.endbossX, this.level.platforms);
    if (spot) {
      this.masterCoin = new MasterCoin(spot.x, spot.y);
    } else {
      this.masterCoin = new MasterCoin(MasterCoin.spawnX(this.character.positionX, this.endbossX));
    }
  }


  /** Collects all coins that the character touches. */
  checkCollectCoins() {
    for (const coin of this.level.coins) {
      if (!this.character.isDead() && coin.canBeCollectedBy(this.character)) this.collectCoin(coin);
    }
    this.level.coins = this.level.coins.filter(coin => !coin.isFinished);
  }


  /**
   * Counts a coin. The MasterCoin appears once all coins are collected.
   * @param {Coin} coin - The collected coin.
   */
  collectCoin(coin) {
    coin.collect();
    soundManager.play('coin');
    this.character.coins++;
    this.coinCounter.setCollected(this.character.coins);
    const hasAllCoins = this.character.coins === this.level.coinsTotal;
    if (hasAllCoins && !this.masterCoin && !this.character.hasMasterCoin) this.spawnMasterCoin();
  }


  /** Collects chilis while there is space for more ammo. */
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


  /** Throws one chili per key press, holding the key does not throw again. */
  handleThrowInput() {
    const isThrowKeyPressed = this.keyboard.d;
    if (isThrowKeyPressed && !this.throwKeyWasPressed && !this.character.isDead()) {
      this.throwChili();
    }
    this.throwKeyWasPressed = isThrowKeyPressed;
  }


  /** Throws a chili in the viewing direction if there is ammo left. */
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


  /** Creates one to three new chilis if only the endboss is left and there are no chilis anymore. */
  checkChiliRefill() {
    if (!this.isOnlyBossLeft() || !this.isOutOfChilis() || this.character.isDead()) return;
    const amount = 1 + Math.floor(Math.random() * MAX_REFILL_CHILIS);
    this.level.throwableObjects = ThrowableObject.spawnRandom(amount, 0, this.level.levelEndX);
    Cactus.moveOutOfCacti(this.level.throwableObjects, this.level.obstacles);
  }


  /**
   * Checks whether the endboss is the only enemy left.
   * @returns {boolean} True if all other enemies are defeated.
   */
  isOnlyBossLeft() {
    return this.level.enemies.length > 0 && this.level.enemies.every(enemy => enemy instanceof Endboss);
  }


  /**
   * Checks whether all chilis are used up.
   * @returns {boolean} True if there is neither ammo nor a chili on the ground or in the air.
   */
  isOutOfChilis() {
    const isLevelEmpty = this.level.throwableObjects.length === 0 && this.thrownObjects.length === 0;
    return this.character.chiliAmmo === 0 && isLevelEmpty;
  }
}
