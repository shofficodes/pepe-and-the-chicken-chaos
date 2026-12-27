const DIFFICULTY_DAMAGE_FACTORS = { easy: 0.5, normal: 1, hard: 1.5 };   // Schaden, den Pepe nimmt, je nach Option "Schwierigkeit"
const STOMP_BOUNCE = 15;   // Rückstoß nach oben, wenn der Character auf einen Gegner springt
const SPAWN_GRACE_FRAMES = 90;   // Schonfrist: so viele Frames (60 fps, ca. 1,5 s) nach dem Loslaufen beginnen die Gegner anzugreifen

class World {
    character = new Character();
    level = currentLevel;


    ctx;
    canvas;
    keyboard; 
    camera_x = 0;
    animationFrameId;
    statusBar = new StatusBar();
    chiliBar = new ChiliStatusBar();
    endbossBar = new EndbossStatusBar();
    coinCounter = new CoinCounter(this.level.coinsTotal);
    thrownObjects = [];
    eggs = [];             // Eier von Endboss, HunterChickens und Geiern
    damageFactor = DIFFICULTY_DAMAGE_FACTORS[loadSettings().difficulty];
    throwKeyWasPressed = false;
    isWon = false;
    hasStartedRunning = false;               // Pepe ist seit dem Spawn einmal losgelaufen
    graceFramesLeft = SPAWN_GRACE_FRAMES;    // zählt erst ab dem Loslaufen herunter, in der Pause steht der Zähler
    masterCoin = null;
    masterCoinTriggerX = null;
    endbossX;

    constructor(canvas, keyboard) {
        this.canvas = canvas;
        this.keyboard = keyboard;
        this.ctx = canvas.getContext('2d');
        this.character.applyChapterPhysics(this.level.chapterIndex);
        this.draw();
        this.setWorld();
        this.restoreSavedCoins();
        this.prepareMasterCoin();
        this.checkCollisions();
        this.checkThrowObjects();
        this.updateChiliBar();
    }

    updateChiliBar() {
        let percentage = this.character.chiliAmmo / this.character.maxChiliAmmo * 100;
        this.chiliBar.setPercentage(percentage);
    }

    checkThrowObjects() {
        setStoppableInterval(() => {
            this.updateSpawnGrace();
            let throwKeyPressed = this.keyboard.d;
            if (throwKeyPressed && !this.throwKeyWasPressed && !this.character.isDead()) {
                this.throwChili();
            }
            this.throwKeyWasPressed = throwKeyPressed;
            this.thrownObjects = this.thrownObjects.filter(o => !o.isFinished);
            this.checkCollectChilis();
            this.checkCollectCoins();
            this.checkMasterCoinTrigger();
            this.checkCollectMasterCoin();
            this.checkChiliHits();
            this.checkEggHits();
            this.checkStomps();
            this.checkCactusHits();
            this.removeInactiveEnemies();
            Chicken.updateQueue(this.level.enemies, this.level.obstacles);
            this.checkChiliRefill();
            this.checkWin();
        }, 1000 / 60);
    }

    // Schonfrist nach dem Spawn: läuft erst ab, wenn der Spieler zum ersten Mal nach links oder rechts läuft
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

    // nach dem Sieg liest die Welt nur noch eine leere Tastatur: kein Laufen, Springen oder Werfen mehr,
    // die Welt selbst (Animationen, Wolken) läuft weiter
    disableControls() {
        this.keyboard = new Keyboard();
    }

    // startet mit den Coins, die in diesem Level schon gesichert wurden
    restoreSavedCoins() {
        this.character.coins = loadSavedCoins(this.level.id);
        this.coinCounter.setCollected(this.character.coins);
    }

    // alle Coins schon gesichert: MasterCoin wird an einem zufälligen Punkt im Level ausgelöst
    // ist der MasterCoin schon gesichert, spawnt er gar nicht mehr
    prepareMasterCoin() {
        this.endbossX = this.level.enemies.find(enemy => enemy instanceof Endboss).positionX;
        this.character.hasMasterCoin = hasSavedMasterCoin(this.level.id);
        this.coinCounter.setMasterCoin(this.character.hasMasterCoin);
        if (this.character.coins >= this.level.coinsTotal && !this.character.hasMasterCoin) {
            this.masterCoinTriggerX = MasterCoin.randomTriggerX(200, this.endbossX);
        }
    }

    checkMasterCoinTrigger() {
        let isTriggered = this.masterCoinTriggerX !== null && this.character.positionX >= this.masterCoinTriggerX;
        if (isTriggered && !this.masterCoin) {
            this.spawnMasterCoin();
        }
    }

    checkCollectMasterCoin() {
        if (!this.masterCoin) return;
        if (!this.character.isDead() && this.masterCoin.canBeCollectedBy(this.character)) {
            this.masterCoin.collect();
            this.character.hasMasterCoin = true;
            this.coinCounter.setMasterCoin(true);
        }
        if (this.masterCoin.isFinished) {
            this.masterCoin = null;
            this.masterCoinTriggerX = null;
        }
    }

    // bevorzugt oben auf einer Plattform vor dem Character, sonst wie bisher halbe Bildschirmbreite voraus
    spawnMasterCoin() {
        let spot = MasterCoin.findPlatformSpot(this.character.positionX, this.endbossX, this.level.platforms);
        if (spot) {
            this.masterCoin = new MasterCoin(spot.x, spot.y);
        } else {
            this.masterCoin = new MasterCoin(MasterCoin.spawnX(this.character.positionX, this.endbossX));
        }
    }

    checkWin() {
        let bossLeft = this.level.enemies.some(enemy => enemy instanceof Endboss);
        if (!bossLeft && !this.isWon && !this.character.isDead()) {
            this.isWon = true;
            this.disableControls();
            let isFirstWin = !isLevelCompleted(this.level.id);
            saveLevelCompleted(this.level.id);
            saveCoins(this.level.id, this.character.coins);
            if (this.character.hasMasterCoin) {
                saveMasterCoin(this.level.id);
            }
            youWin(isFirstWin);
        }
    }

    /**
     * Fliegende Eier, die den Character treffen, zerplatzen und machen Schaden. Fertige Eier werden entfernt.
     */
    checkEggHits() {
        this.eggs.forEach((egg) => {
            if (egg.hits(this.character)) {
                egg.splash();
                this.hurtCharacter(egg.damage, egg);
            }
        });
        this.eggs = this.eggs.filter(egg => !egg.isFinished);
    }

    checkChiliHits() {
        this.thrownObjects.forEach((chili) => {
            this.level.enemies.forEach((enemy) => {
                if (chili.canHit(enemy)) {
                    chili.hitEnemy(enemy);
                }
            });
        });
    }

    removeInactiveEnemies() {
        this.level.enemies = this.level.enemies.filter(enemy => !enemy.isDead() && !enemy.hasLeftLevel());
    }

    checkChiliRefill() {
        let onlyBossLeft = this.level.enemies.length > 0 && this.level.enemies.every(enemy => enemy instanceof Endboss);
        let noChiliLeft = this.character.chiliAmmo == 0 && this.level.throwableObjects.length == 0 && this.thrownObjects.length == 0;
        if (onlyBossLeft && noChiliLeft && !this.character.isDead()) {
            let amount = 1 + Math.floor(Math.random() * 3);
            this.level.throwableObjects = ThrowableObject.spawnRandom(amount, 0, this.level.levelEndX);
            Cactus.moveOutOfCacti(this.level.throwableObjects, this.level.obstacles);
        }
    }

    checkCollectCoins() {
        this.level.coins.forEach((coin) => {
            if (!this.character.isDead() && coin.canBeCollectedBy(this.character)) {
                coin.collect();
                this.character.coins++;
                this.coinCounter.setCollected(this.character.coins);
                if (this.character.coins == this.level.coinsTotal && !this.masterCoin && !this.character.hasMasterCoin) {
                    this.spawnMasterCoin();
                }
            }
        });
        this.level.coins = this.level.coins.filter(coin => !coin.isFinished);
    }

    checkCollectChilis() {
        this.level.throwableObjects = this.level.throwableObjects.filter((chili) => {
            let canCollect = this.character.chiliAmmo < this.character.maxChiliAmmo;
            if (canCollect && this.character.isColliding(chili)) {
                this.character.chiliAmmo++;
                this.updateChiliBar();
                return false;
            }
            return true;
        });
    }

    throwChili() {
        if (this.character.chiliAmmo <= 0) return;
        this.character.chiliAmmo--;
        this.updateChiliBar();

        let throwLeft = this.character.otherDirection;
        let x = this.character.positionX + (throwLeft ? 0 : this.character.width / 2);   // bei normaler Größe (100) wie bisher 50 / 20
        let y = this.character.positionY + this.character.height * 0.2;
        let chili = new ThrowableObject(x, y);
        chili.throw(throwLeft);
        this.thrownObjects.push(chili);
    }

    // Gegner, auf die der Character von oben fällt, werden getroffen (Küken: sofort besiegt, Huhn: 2 Sprünge)
    // Kettensprünge: nach jedem Treffer prallt der Character ab und kann direkt auf den nächsten (oder denselben) Gegner fallen
    checkStomps() {
        if (this.character.isDead() || this.character.isRecoveringFromHit()) return;
        let enemy = this.level.enemies.find(e => e.canBeStompedBy(this.character));
        if (enemy) {
            enemy.stomp();
            this.character.speedY = STOMP_BOUNCE;
        }
    }

    // Kaktus berührt: Schaden und Rückstoß, danach ist Pepe kurz geschützt (sonst träfe ihn derselbe Kaktus mehrmals)
    checkCactusHits() {
        if (this.isWon || this.character.isDead() || this.character.isHurt()) return;
        let cactus = this.level.obstacles.find(c => this.character.isColliding(c));
        if (cactus) this.hurtCharacter(CACTUS_DAMAGE, cactus);
    }

    // Gegner verletzen nicht, wenn sie gerade getroffen/besiegt werden oder der Character auf sie fällt
    isHarmless(enemy) {
        return enemy.isHarmless() || enemy.canBeStompedBy(this.character);
    }

    checkCollisions() {
        setStoppableInterval(() => {
            this.level.enemies.forEach((enemy) => {
                if (!this.isWon && !this.isHarmless(enemy) && this.character.isColliding(enemy)) {
                    this.hurtCharacter(10, enemy);
                }
            });
        }, 200);
    }

    /**
     * Fügt dem Character Schaden zu und aktualisiert die Lebensanzeige.
     * @param {number} damage - abgezogene Lebenspunkte (Standard wie bei Gegnerkontakt)
     * @param {MovableObjects} [source] - Verursacher, von ihm weg wird Pepe zurückgestoßen
     */
    hurtCharacter(damage = 10, source) {
        if (this.isWon || this.character.isDead()) return;
        this.character.hit(Math.round(damage * this.damageFactor));
        this.statusBar.setPercentage(this.character.hp);
        if (!this.character.isDead()) {
            this.character.knockBack(source ? this.getHitboxCenterX(source) : undefined);
        }
    }

    /**
     * @param {MovableObjects} object - Gegner, Ei usw.
     * @returns {number} Mitte der Hitbox (die Bilder haben teils leere Ränder)
     */
    getHitboxCenterX(object) {
        let left = object.positionX + object.offset.left;
        let right = object.positionX + object.width - object.offset.right;
        return (left + right) / 2;
    }

    setWorld() {
        this.character.world = this;
        this.level.enemies.filter(enemy => enemy instanceof Endboss || enemy instanceof Chicken || enemy instanceof Chick || enemy instanceof Vulture).forEach(enemy => enemy.world = this);
    }

    draw(){
        this.ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);   // Option "Auflösung": ab hier wird in Spiel-Pixeln gezeichnet
        this.ctx.imageSmoothingEnabled = currentTextureStyle != 'pixart' || renderScale == 1;   // Pixel-Art beim Vergrößern scharf lassen
        this.ctx.imageSmoothingQuality = 'high';
        this.ctx.clearRect(0, 0, getGameCanvasWidth(this.canvas), GAME_HEIGHT);

        this.ctx.translate(this.camera_x, 0);

        this.addObjectsToMap(this.level.backgroundObjects);
        this.addObjectsToMap(this.level.clouds);   // vor allen Figuren: Wolken verdecken weder Geier noch Endboss
        this.level.platforms.forEach(platform => platform.draw(this.ctx));   // eigenes Zeichnen: aus Kacheln zusammengesetzt
        this.addObjectsToMap(this.level.obstacles);   // Kakteen hinter allen Figuren: Hühner springen sichtbar darüber
        this.addObjectsToMap(this.level.throwableObjects);
        this.addObjectsToMap(this.level.coins);
        if (this.masterCoin) {
            this.addToMap(this.masterCoin);
        }
        this.addToMap(this.character);
        this.addObjectsToMap(this.level.enemies);
        this.level.enemies.forEach(enemy => { if (enemy instanceof Chicken) enemy.drawAlert(this.ctx); });   // "!" vor dem Ansturm
        this.addObjectsToMap(this.thrownObjects);
        this.addObjectsToMap(this.eggs);

        this.ctx.translate(-this.camera_x, 0);
        if (!this.statusBar.isHiddenByBlink()) {
            this.addToMap(this.statusBar);
        }
        this.chiliBar.draw(this.ctx);   // eigenes Zeichnen: Icon zeigt die ausgewählte Waffe
        this.addToMap(this.coinCounter);
        this.coinCounter.drawText(this.ctx);
        this.drawEndbossBar();

        let self = this;
        this.animationFrameId = requestAnimationFrame(function() {
            self.draw();
        });
    }

    // die Lebensanzeige des Endbosses erscheint erst, wenn der Kampf beginnt
    drawEndbossBar() {
        let endboss = this.level.enemies.find(enemy => enemy instanceof Endboss);
        if (!endboss || !endboss.isFighting()) return;
        this.endbossBar.setPercentage(endboss.getHealthPercentage());
        this.endbossBar.alignRight(getGameCanvasWidth(this.canvas));
        this.addToMap(this.endbossBar);
    }

    addObjectsToMap(objects) {
        objects.forEach(o => {
            this.addToMap(o);
        });
    }

    addToMap(movableObject) {
        if (movableObject.otherDirection) {
            this.ctx.save();
            this.ctx.translate(movableObject.width, 0);
            this.ctx.scale(-1, 1);
            movableObject.positionX = movableObject.positionX * -1;
        }
        this.ctx.filter = movableObject.filter || 'none';   // Farbe der Waffe aus dem Shop
        this.ctx.drawImage(movableObject.img, movableObject.positionX, movableObject.positionY, movableObject.width, movableObject.height);
        this.ctx.filter = 'none';
        if (movableObject.otherDirection) {
            movableObject.positionX = movableObject.positionX * -1;
            this.ctx.restore();
        }
        movableObject.drawFrame(this.ctx);
    }
}
