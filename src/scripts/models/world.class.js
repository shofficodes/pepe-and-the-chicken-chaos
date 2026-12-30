/** Represents the game world and checks hits, damage and the win in every step. */
class World extends WorldItems {
  /**
   * Builds the game world and starts the drawing and the checks.
   * @param {HTMLCanvasElement} canvas - The canvas of the game.
   * @param {Keyboard} keyboard - The pressed keys.
   */
  constructor(canvas, keyboard) {
    super();
    this.canvas = canvas;
    this.keyboard = keyboard;
    this.ctx = canvas.getContext('2d');
    this.character.applyChapterPhysics(this.level.chapterIndex);
    this.draw();
    this.setWorld();
    this.restoreSavedCoins();
    this.prepareMasterCoin();
    this.checkCollisions();
    this.startGameLoop();
    this.updateChiliBar();
  }


  /** Starts the interval that checks all game rules. */
  startGameLoop() {
    setStoppableInterval(() => this.update(), FRAME_INTERVAL);
  }


  /** Runs one game step: input, items and fights, then new chilis and the win. */
  update() {
    this.updateSpawnGrace();
    this.handleThrowInput();
    this.updateItems();
    this.updateFights();
    ChickenQueue.update(this.level.enemies, this.level.obstacles);
    this.checkChiliRefill();
    this.checkWin();
  }


  /** Checks all hits and removes defeated enemies. */
  updateFights() {
    this.checkChiliHits();
    this.checkEggHits();
    this.checkStomps();
    this.checkCactusHits();
    this.removeInactiveEnemies();
  }


  /** Updates the grace period after the spawn. It starts to run out when the player walks for the first time. */
  updateSpawnGrace() {
    if (this.keyboard.left || this.keyboard.right) this.hasStartedRunning = true;
    if (this.hasStartedRunning && this.graceFramesLeft > 0) this.graceFramesLeft--;
  }


  /**
   * Checks whether the grace period is over.
   * @returns {boolean} False during the grace period: no enemy throws, charges or walks towards Pepe.
   */
  canEnemiesAttack() {
    return this.graceFramesLeft <= 0;
  }


  /**
   * Replaces the keyboard with an empty one after the win. Pepe can no longer walk, jump or throw, but the world
   * itself (animations, clouds) keeps running.
   */
  disableControls() {
    this.keyboard = new Keyboard();
  }


  /** Checks whether the endboss is defeated and ends the level. */
  checkWin() {
    const isBossLeft = this.level.enemies.some(enemy => enemy instanceof Endboss);
    if (isBossLeft || this.isWon || this.character.isDead()) return;
    this.isWon = true;
    this.disableControls();
    const isFirstWin = !isLevelCompleted(this.level.id);
    this.saveProgress();
    youWin(isFirstWin);
  }


  /** Saves the completed level, its coins and the MasterCoin. */
  saveProgress() {
    saveLevelCompleted(this.level.id);
    saveCoins(this.level.id, this.character.coins);
    if (this.character.hasMasterCoin) saveMasterCoin(this.level.id);
  }


  /** Lets flying eggs burst when they hit the character and removes finished eggs. */
  checkEggHits() {
    for (const egg of this.eggs) {
      if (egg.hits(this.character)) {
        egg.splash();
        this.hurtCharacter(egg.damage, egg);
      }
    }
    this.eggs = this.eggs.filter(egg => !egg.isFinished);
  }


  /** Checks all thrown chilis for hits. */
  checkChiliHits() {
    for (const chili of this.thrownObjects) {
      for (const enemy of this.level.enemies) {
        if (chili.canHit(enemy)) {
          chili.hitEnemy(enemy);
        }
      }
    }
  }


  /** Removes defeated enemies and those that have left the level. */
  removeInactiveEnemies() {
    this.level.enemies = this.level.enemies.filter(enemy => !enemy.isDead() && !enemy.hasLeftLevel());
  }


  /**
   * Checks whether the character falls onto an enemy (chick: defeated immediately, chicken: 2 stomps). He bounces off
   * after every hit and can land directly on the next or the same enemy.
   */
  checkStomps() {
    if (this.character.isDead() || this.character.isRecoveringFromHit()) return;
    const enemy = this.level.enemies.find(enemy => enemy.canBeStompedBy(this.character));
    if (enemy) {
      enemy.stomp();
      this.character.speedY = STOMP_BOUNCE;
    }
  }


  /** Checks whether Pepe touches a cactus: damage and knockback, then a short protection against the same cactus. */
  checkCactusHits() {
    if (this.isWon || this.character.isDead() || this.character.isHurt()) return;
    const cactus = this.level.obstacles.find(obstacle => this.character.isColliding(obstacle));
    if (cactus) this.hurtCharacter(CACTUS_DAMAGE, cactus);
  }


  /**
   * Checks whether an enemy is harmless, because it was just hit or defeated or the character falls onto it.
   * @param {MovableObjects} enemy - The enemy.
   * @returns {boolean} True if the enemy does not hurt.
   */
  isHarmless(enemy) {
    return enemy.isHarmless() || enemy.canBeStompedBy(this.character);
  }


  /** Checks regularly whether an enemy touches and hurts Pepe. */
  checkCollisions() {
    setStoppableInterval(() => {
      for (const enemy of this.level.enemies) {
        if (!this.isWon && !this.isHarmless(enemy) && this.character.isColliding(enemy)) {
          this.hurtCharacter(CONTACT_DAMAGE, enemy);
        }
      }
    }, CONTACT_CHECK_INTERVAL);
  }


  /**
   * Damages the character and updates the health bar.
   * @param {number} damage - The hp to remove (default as for contact with an enemy).
   * @param {MovableObjects} [source] - The source from which Pepe is pushed away.
   */
  hurtCharacter(damage = CONTACT_DAMAGE, source) {
    if (this.isWon || this.character.isDead()) return;
    this.character.hit(Math.round(damage * this.damageFactor));
    this.statusBar.setPercentage(this.character.hp);
    this.playHurtSound();
    if (!this.character.isDead()) {
      this.character.knockBack(source ? this.getHitboxCenterX(source) : undefined);
    }
  }


  /** Plays the matching sound after a hit. When Pepe dies, the music and the snoring stop as well. */
  playHurtSound() {
    if (this.character.isDead()) {
      soundManager.stop('music');
      soundManager.stop('snore');
      soundManager.play('dead');
    } else {
      soundManager.play('hurt');
    }
  }


  /**
   * Returns the horizontal center of a hitbox.
   * @param {MovableObjects} object - The enemy, egg etc.
   * @returns {number} The center of the hitbox (some images have empty margins).
   */
  getHitboxCenterX(object) {
    const left = object.positionX + object.offset.left;
    const right = object.positionX + object.width - object.offset.right;
    return (left + right) / 2;
  }


  /** Gives the character and all enemies that have to know him access to the world. */
  setWorld() {
    this.character.world = this;
    for (const enemy of this.level.enemies) {
      enemy.world = this;
    }
  }
}
