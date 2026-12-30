/** Spielwelt: prüft in jedem Schritt Treffer, Schaden und Sieg. */
class World extends WorldItems {
  /**
   * Baut die Spielwelt auf und startet Zeichnen und Prüfungen.
   * @param {HTMLCanvasElement} canvas - Zeichenfläche des Spiels
   * @param {Keyboard} keyboard - gedrückte Tasten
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


  /** Startet das Intervall, das alle Spielregeln prüft. */
  startGameLoop() {
    setStoppableInterval(() => this.update(), FRAME_INTERVAL);
  }


  /** Ein Spielschritt: Eingabe, Gegenstände, Kämpfe, danach Nachschub und Sieg prüfen. */
  update() {
    this.updateSpawnGrace();
    this.handleThrowInput();
    this.updateItems();
    this.updateFights();
    ChickenQueue.update(this.level.enemies, this.level.obstacles);
    this.checkChiliRefill();
    this.checkWin();
  }


  /** Prüft alle Treffer und entfernt besiegte Gegner. */
  updateFights() {
    this.checkChiliHits();
    this.checkEggHits();
    this.checkStomps();
    this.checkCactusHits();
    this.removeInactiveEnemies();
  }


  /** Schonfrist nach dem Spawn: läuft erst ab, wenn der Spieler zum ersten Mal nach links oder rechts läuft */
  updateSpawnGrace() {
    if (this.keyboard.left || this.keyboard.right) this.hasStartedRunning = true;
    if (this.hasStartedRunning && this.graceFramesLeft > 0) this.graceFramesLeft--;
  }


  /**
   * @returns {boolean} false während der Schonfrist: kein Gegner wirft, stürmt oder läuft auf Pepe zu
   */
  canEnemiesAttack() {
    return this.graceFramesLeft <= 0;
  }


  /**
   * Nach dem Sieg liest die Welt nur noch eine leere Tastatur: kein Laufen, Springen oder Werfen mehr,
   * die Welt selbst (Animationen, Wolken) läuft weiter.
   */
  disableControls() {
    this.keyboard = new Keyboard();
  }


  /** Prüft, ob der Endboss besiegt ist, und beendet dann das Level. */
  checkWin() {
    const isBossLeft = this.level.enemies.some(enemy => enemy instanceof Endboss);
    if (isBossLeft || this.isWon || this.character.isDead()) return;
    this.isWon = true;
    this.disableControls();
    const isFirstWin = !isLevelCompleted(this.level.id);
    this.saveProgress();
    youWin(isFirstWin);
  }


  /** Speichert das geschaffte Level, seine Coins und den MasterCoin. */
  saveProgress() {
    saveLevelCompleted(this.level.id);
    saveCoins(this.level.id, this.character.coins);
    if (this.character.hasMasterCoin) saveMasterCoin(this.level.id);
  }


  /**
   * Fliegende Eier, die den Character treffen, zerplatzen und machen Schaden. Fertige Eier werden entfernt.
   */
  checkEggHits() {
    for (const egg of this.eggs) {
      if (egg.hits(this.character)) {
        egg.splash();
        this.hurtCharacter(egg.damage, egg);
      }
    }
    this.eggs = this.eggs.filter(egg => !egg.isFinished);
  }


  /** Prüft alle geworfenen Chilis auf Treffer. */
  checkChiliHits() {
    for (const chili of this.thrownObjects) {
      for (const enemy of this.level.enemies) {
        if (chili.canHit(enemy)) {
          chili.hitEnemy(enemy);
        }
      }
    }
  }


  /** Entfernt besiegte Gegner und solche, die aus dem Level gelaufen sind. */
  removeInactiveEnemies() {
    this.level.enemies = this.level.enemies.filter(enemy => !enemy.isDead() && !enemy.hasLeftLevel());
  }


  /**
   * Gegner, auf die der Character von oben fällt, werden getroffen (Küken: sofort besiegt, Huhn: 2 Sprünge)
   * Kettensprünge: nach jedem Treffer prallt der Character ab und kann direkt auf den nächsten (oder denselben) Gegner fallen
   */
  checkStomps() {
    if (this.character.isDead() || this.character.isRecoveringFromHit()) return;
    const enemy = this.level.enemies.find(enemy => enemy.canBeStompedBy(this.character));
    if (enemy) {
      enemy.stomp();
      this.character.speedY = STOMP_BOUNCE;
    }
  }


  /** Kaktus berührt: Schaden und Rückstoß, danach ist Pepe kurz geschützt (sonst träfe ihn derselbe Kaktus mehrmals) */
  checkCactusHits() {
    if (this.isWon || this.character.isDead() || this.character.isHurt()) return;
    const cactus = this.level.obstacles.find(obstacle => this.character.isColliding(obstacle));
    if (cactus) this.hurtCharacter(CACTUS_DAMAGE, cactus);
  }


  /**
   * Gegner verletzen nicht, wenn sie gerade getroffen/besiegt werden oder der Character auf sie fällt.
   * @param {MovableObjects} enemy - der Gegner
   * @returns {boolean} true, wenn der Gegner nicht verletzt
   */
  isHarmless(enemy) {
    return enemy.isHarmless() || enemy.canBeStompedBy(this.character);
  }


  /** Prüft regelmäßig, ob ein Gegner Pepe berührt und verletzt. */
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
   * Fügt dem Character Schaden zu und aktualisiert die Lebensanzeige.
   * @param {number} damage - abgezogene Lebenspunkte (Standard wie bei Gegnerkontakt)
   * @param {MovableObjects} [source] - Verursacher, von ihm weg wird Pepe zurückgestoßen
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


  /** Spielt nach einem Treffer den passenden Sound, beim Tod enden auch Musik und Schnarchen. */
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
   * @param {MovableObjects} object - Gegner, Ei usw.
   * @returns {number} Mitte der Hitbox (die Bilder haben teils leere Ränder)
   */
  getHitboxCenterX(object) {
    const left = object.positionX + object.offset.left;
    const right = object.positionX + object.width - object.offset.right;
    return (left + right) / 2;
  }


  /** Gibt dem Character und allen Gegnern, die ihn kennen müssen, Zugriff auf die Welt. */
  setWorld() {
    this.character.world = this;
    for (const enemy of this.level.enemies) {
      enemy.world = this;
    }
  }
}
