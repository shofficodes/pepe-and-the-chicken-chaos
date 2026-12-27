const CHARACTER_SLEEP_DELAY = 2500;    // nach so vielen ms ohne Eingabe schläft Pepe ein (DA: spätestens nach 15 s)

const CHARACTER_KNOCKBACK_SPEED_X = 6;     // Rückstoß nach hinten bei Schaden (Pixel pro Frame, wird schnell langsamer)
const CHARACTER_KNOCKBACK_SPEED_Y = 12.5;  // kleiner Hüpfer nach oben (Sprung: 30); Vielfaches der Schwerkraft 2,5, sonst landet Pepe unter der Bodenlinie
const CHARACTER_KNOCKBACK_FRICTION = 0.4;  // so viel langsamer wird der Rückstoß pro Frame (ca. 45 px, 0,25 s ohne Steuerung)
const CHARACTER_KNOCKBACK_LOCK = 600;      // so lange (ms ab Treffer) kann Pepe nicht zurück Richtung Gegner laufen und nichts zertreten

// Sprung-Physik pro Kapitel (Index = Kapitel ab 0). Sprungkraft ein Vielfaches der Schwerkraft, sonst landet Pepe neben der Bodenlinie.
// Mond: geringe Schwerkraft, Sprung ca. 230 statt 195 px hoch und ca. 1,4 statt 1 s in der Luft
const CHAPTER_PHYSICS = [
    { gravity: 2.5, jumpSpeed: 30 },     // Wüste
    { gravity: 2.5, jumpSpeed: 30 },     // Hügel
    { gravity: 1.5, jumpSpeed: 25.5 }    // Mond
];

const CHARACTER_GROUND_Y = 350;           // positionY, wenn der Character auf dem Boden steht
const PLATFORM_EDGE_INSET = 8;           // so weit muss die Hitbox auf der Plattform sein, sonst fällt er an der Kante herunter
const PLATFORM_JUMP_WINDOW = 60;         // nach dem Durchspringen von unten: so weit über der Oberkante darf direkt weitergesprungen werden

class Character extends MovableObjects {
    characterImgs = [
        'assets/pixart/imgs/character/walk/walk_1.png',
        'assets/pixart/imgs/character/walk/walk_2.png',
        'assets/pixart/imgs/character/walk/walk_3.png',
        'assets/pixart/imgs/character/walk/walk_4.png',
        'assets/pixart/imgs/character/walk/walk_5.png',
        'assets/pixart/imgs/character/walk/walk_6.png'
    ];

    characterImgsJump = [
        'assets/pixart/imgs/character/jump/jump_1.png',
        'assets/pixart/imgs/character/jump/jump_2.png',
        'assets/pixart/imgs/character/jump/jump_3.png',
        'assets/pixart/imgs/character/jump/jump_4.png',
        'assets/pixart/imgs/character/jump/jump_5.png',
        'assets/pixart/imgs/character/jump/jump_6.png'
    ];

    // Frames doppelt, damit das Stehen ruhiger wirkt als das Laufen: atmen, blinzeln, umschauen
    characterImgsIdle = [
        'assets/pixart/imgs/character/idle/idle_1.png',
        'assets/pixart/imgs/character/idle/idle_1.png',
        'assets/pixart/imgs/character/idle/idle_2.png',
        'assets/pixart/imgs/character/idle/idle_2.png',
        'assets/pixart/imgs/character/idle/idle_3.png',
        'assets/pixart/imgs/character/idle/idle_3.png',
        'assets/pixart/imgs/character/idle/idle_4.png',
        'assets/pixart/imgs/character/idle/idle_3.png',
        'assets/pixart/imgs/character/idle/idle_1.png',
        'assets/pixart/imgs/character/idle/idle_1.png',
        'assets/pixart/imgs/character/idle/idle_2.png',
        'assets/pixart/imgs/character/idle/idle_2.png',
        'assets/pixart/imgs/character/idle/idle_5.png',
        'assets/pixart/imgs/character/idle/idle_5.png',
        'assets/pixart/imgs/character/idle/idle_6.png',
        'assets/pixart/imgs/character/idle/idle_6.png'
    ];

    characterImgsFallAsleep = [            // gähnen, Augen zu, Kopf sackt ab (jeder Frame doppelt = langsamer)
        'assets/pixart/imgs/character/sleep/fall_asleep_1.png',
        'assets/pixart/imgs/character/sleep/fall_asleep_1.png',
        'assets/pixart/imgs/character/sleep/fall_asleep_2.png',
        'assets/pixart/imgs/character/sleep/fall_asleep_2.png',
        'assets/pixart/imgs/character/sleep/fall_asleep_3.png',
        'assets/pixart/imgs/character/sleep/fall_asleep_3.png'
    ];

    characterImgsSleep = [                 // schlafen mit aufsteigenden Zs (jeder Frame dreifach = ruhiges Atmen)
        'assets/pixart/imgs/character/sleep/sleep_1.png',
        'assets/pixart/imgs/character/sleep/sleep_1.png',
        'assets/pixart/imgs/character/sleep/sleep_1.png',
        'assets/pixart/imgs/character/sleep/sleep_2.png',
        'assets/pixart/imgs/character/sleep/sleep_2.png',
        'assets/pixart/imgs/character/sleep/sleep_2.png',
        'assets/pixart/imgs/character/sleep/sleep_3.png',
        'assets/pixart/imgs/character/sleep/sleep_3.png',
        'assets/pixart/imgs/character/sleep/sleep_3.png',
        'assets/pixart/imgs/character/sleep/sleep_4.png',
        'assets/pixart/imgs/character/sleep/sleep_4.png',
        'assets/pixart/imgs/character/sleep/sleep_4.png'
    ];

    characterImgsHurt = [
        'assets/pixart/imgs/character/hurt/hurt_1.png',
        'assets/pixart/imgs/character/hurt/hurt_2.png',
        'assets/pixart/imgs/character/hurt/hurt_3.png'
    ];

    characterImgsDead = [
        'assets/pixart/imgs/character/dead/dead_1.png',
        'assets/pixart/imgs/character/dead/dead_2.png',
        'assets/pixart/imgs/character/dead/dead_3.png',
        'assets/pixart/imgs/character/dead/dead_4.png',
        'assets/pixart/imgs/character/dead/dead_5.png'
    ];

    constructor() {
        super();
        this.applySkin(getEquippedItem('character'));
        this.loadImage(this.characterImgs[0]);
        this.loadImages(this.characterImgs);
        this.loadImages(this.characterImgsJump);
        this.loadImages(this.characterImgsIdle);
        this.loadImages(this.characterImgsFallAsleep);
        this.loadImages(this.characterImgsSleep);
        this.loadImages(this.characterImgsHurt);
        this.loadImages(this.characterImgsDead);
        this.applyStyleScale();
        this.applyGravity();

        this.animate();
    }

    world;
    groundY = CHARACTER_GROUND_Y;            // positionY auf dem Boden, bei größerem Pepe entsprechend höher
    jumpSpeed = 30;
    currentPlatform = null;                  // Plattform, auf der er zuletzt gelandet ist
    boostPlatform = null;                    // Plattform, von der aus er schon in der Luft weitergesprungen ist

    /**
     * Stellt alle Animationen auf den im Shop ausgewählten Skin um. Muss vor dem Laden der Bilder laufen.
     * @param {object} character - Eintrag aus SHOP_CHARACTERS
     */
    applySkin(character) {
        let toSkin = path => skinAsset(path, character);
        this.characterImgs = this.characterImgs.map(toSkin);
        this.characterImgsJump = this.characterImgsJump.map(toSkin);
        this.characterImgsIdle = this.characterImgsIdle.map(toSkin);
        this.characterImgsFallAsleep = this.characterImgsFallAsleep.map(toSkin);
        this.characterImgsSleep = this.characterImgsSleep.map(toSkin);
        this.characterImgsHurt = this.characterImgsHurt.map(toSkin);
        this.characterImgsDead = this.characterImgsDead.map(toSkin);
    }

    /**
     * Vergrößert Pepe samt Hitbox, wenn der Grafikstil es vorsieht (getCharacterScale).
     * Die Unterkante bleibt auf der Bodenlinie, darum wandert groundY nach oben.
     */
    applyStyleScale() {
        let scale = getCharacterScale();
        if (scale == 1) return;
        let bottomY = this.groundY + this.height;
        this.width *= scale;
        this.height *= scale;
        Object.keys(this.offset).forEach(side => this.offset[side] *= scale);
        this.groundY = bottomY - this.height;
        this.positionY = this.groundY;
    }

    /**
     * Übernimmt Schwerkraft und Sprungkraft des Kapitels (siehe CHAPTER_PHYSICS).
     * @param {number} chapterIndex - Kapitel ab 0
     */
    applyChapterPhysics(chapterIndex) {
        let physics = CHAPTER_PHYSICS[chapterIndex] || CHAPTER_PHYSICS[0];
        this.acceleration = physics.gravity;
        this.jumpSpeed = physics.jumpSpeed;
    }

    jump() {
        this.speedY = this.jumpSpeed;
    }

    /**
     * Wie in MovableObjects, zusätzlich: fällt er von oben auf eine Plattform, bleibt er dort stehen.
     * Von unten springt er durch (beim Steigen wird nicht geprüft).
     */
    applyGravity() {
        setStoppableInterval(() => {
            if (this.isAboveGround() || this.speedY > 0) {
                let feetBefore = this.getFeetY();
                this.positionY -= this.speedY;
                this.speedY -= this.acceleration;
                this.landOnPlatform(feetBefore);
                this.landOnGround();
            }
        }, 1000 / 25);
    }

    // von einer Plattform aus passt die Höhe nicht mehr ins 2,5er-Raster der Schwerkraft: nie unter die Bodenlinie fallen
    landOnGround() {
        if (this.positionY > this.groundY) {
            this.positionY = this.groundY;
            this.speedY = 0;
        }
    }

    // auf dem Boden oder auf einer Plattform: nicht in der Luft
    isAboveGround() {
        if (this.isStandingOnPlatform()) return false;
        return this.positionY < this.groundY;
    }

    getFeetY() {
        return this.positionY + this.height - this.offset.bottom;
    }

    /**
     * Landet auf der Plattform, deren Oberkante die Füße in diesem Schritt von oben nach unten durchquert haben.
     * @param {number} feetBefore - Fußhöhe vor dem Schwerkraft-Schritt
     */
    landOnPlatform(feetBefore) {
        let feetNow = this.getFeetY();
        if (!this.world || feetNow <= feetBefore) return;   // steigt: von unten geht es durch
        let platform = this.world.level.platforms.find(p =>
            this.isOverPlatform(p) && feetBefore <= p.positionY && feetNow >= p.positionY);
        if (!platform) return;
        this.positionY = platform.positionY - (this.height - this.offset.bottom);
        this.speedY = 0;
        this.currentPlatform = platform;
        this.boostPlatform = null;
    }

    /**
     * Springt er von unten durch eine Plattform, darf er direkt weiterspringen, sobald die Füße über der Oberkante sind,
     * ohne erst auf ihr zu landen. Einmal pro Plattform, bis er wieder irgendwo steht.
     * @returns {boolean}
     */
    canJumpFromPassedPlatform() {
        let feet = this.getFeetY();
        let platform = this.world.level.platforms.find(p => p != this.boostPlatform && this.isOverPlatform(p) &&
            feet <= p.positionY && feet >= p.positionY - PLATFORM_JUMP_WINDOW);
        if (!platform) return false;
        this.boostPlatform = platform;
        return true;
    }

    // steht genau auf der Oberkante und ist noch nicht über die Kante gelaufen
    isStandingOnPlatform() {
        let platform = this.currentPlatform;
        if (!platform) return false;
        let isOnTop = this.getFeetY() == platform.positionY && this.isOverPlatform(platform);
        if (!isOnTop && this.speedY <= 0) this.currentPlatform = null;   // über die Kante gelaufen: fällt
        return isOnTop;
    }

    /**
     * @param {Platform} platform
     * @returns {boolean} true, wenn die Hitbox waagerecht über der Plattform ist
     */
    isOverPlatform(platform) {
        let left = this.positionX + this.offset.left;
        let right = this.positionX + this.width - this.offset.right;
        return right > platform.positionX + PLATFORM_EDGE_INSET && left < platform.positionX + platform.width - PLATFORM_EDGE_INSET;
    }
    speed = 5;
    deadFrame = 0;
    chiliAmmo = 3;
    maxChiliAmmo = 5;
    coins = 0;
    hasMasterCoin = false;
    lastActionTime = new Date().getTime();   // letzte Eingabe oder letzter Treffer
    hasFallenAsleep = false;                 // Einschlaf-Animation ist durch, jetzt läuft die Schlafschleife
    knockbackSpeedX = 0;                     // aktueller Rückstoß, negativ = nach links; solange er läuft, gibt es keine Steuerung
    knockbackDirection = 0;                  // Richtung des letzten Rückstoßes (-1 links, 1 rechts)
    knockbackTime = 0;                       // Zeitpunkt des letzten Rückstoßes

    offset = {
        top: 9,
        left: 22,
        right: 19,
        bottom: 3
    };

    animate() {
        setStoppableInterval(() => {
            if (this.isDead()) return;
            if (this.isActive()) {
                this.wakeUp();
            }
            if (this.knockbackSpeedX != 0) {
                this.updateKnockback();
                this.world.camera_x = -this.positionX + 100;
                return;
            }
            if (this.world.keyboard.left && this.positionX > this.world.level.levelStartX && !this.isMoveLocked(-1)) {
                this.moveLeft();
                this.otherDirection = true;
            }
            if (this.world.keyboard.right && this.world.level.levelEndX > this.positionX && !this.isMoveLocked(1)) {
                this.moveRight();
                this.otherDirection = false;
            }
            if (this.world.keyboard.up || this.world.keyboard.space) {
                if (this.isAboveGround() == false) {
                    this.boostPlatform = null;   // neuer Sprung vom Boden/von einer Plattform: Anschlusssprung wieder möglich
                    this.jump();
                } else if (this.canJumpFromPassedPlatform()) {
                    this.jump();
                }
            }
            this.world.camera_x = -this.positionX + 100;
        }, 1000 / 60);

        setStoppableInterval(() => {
            if (this.isDeadAnimationFinished()) {
                gameOver();
            } else if (this.isDead()) {
                this.playDeadAnimation();
            } else if (this.isHurt()) {
                this.playAnimation(this.characterImgsHurt);
            }
            else if (this.isAboveGround()) {
                this.playAnimation(this.characterImgsJump);
            } else if (this.world.keyboard.right || this.world.keyboard.left) {
                this.playAnimation(this.characterImgs);
            } else if (this.isSleeping()) {
                this.playSleepAnimation();
            } else {
                this.playAnimation(this.characterImgsIdle);
            }
        }, 1000 / 9);
    }

    /**
     * @returns {boolean} true, wenn der Spieler gerade etwas tut (laufen, springen, werfen) oder Pepe getroffen wird
     */
    isActive() {
        let keyboard = this.world.keyboard;
        return keyboard.left || keyboard.right || keyboard.up || keyboard.space || keyboard.d || this.isHurt();
    }

    // merkt sich die Zeit; schläft Pepe gerade, wacht er auf und die Einschlaf-Animation beginnt beim nächsten Mal von vorn
    wakeUp() {
        this.lastActionTime = new Date().getTime();
        this.hasFallenAsleep = false;
        this.onceFrame = 0;
    }

    isSleeping() {
        return new Date().getTime() - this.lastActionTime > CHARACTER_SLEEP_DELAY;
    }

    // erst einmal einschlafen, danach in der Schlafschleife bleiben
    playSleepAnimation() {
        if (this.hasFallenAsleep) {
            this.playAnimation(this.characterImgsSleep);
        } else {
            this.playOnce(this.characterImgsFallAsleep, () => {
                this.hasFallenAsleep = true;
                this.currentImage = 0;   // Schlafschleife beginnt mit dem ersten Z
            });
        }
    }

    /**
     * Schleudert Pepe nach einem Treffer ein Stück weg vom Gegner und leicht nach oben.
     * @param {number} [sourceX] - Mitte des Verursachers; ohne Angabe geht es entgegen der Blickrichtung
     */
    knockBack(sourceX) {
        let centerX = this.positionX + this.width / 2;
        let direction = sourceX === undefined ? (this.otherDirection ? 1 : -1) : (centerX < sourceX ? -1 : 1);
        this.knockbackSpeedX = direction * CHARACTER_KNOCKBACK_SPEED_X;
        this.knockbackDirection = direction;
        this.knockbackTime = new Date().getTime();
        if (!this.isAboveGround()) {
            this.speedY = CHARACTER_KNOCKBACK_SPEED_Y;
        }
    }

    /**
     * Kurz nach einem Treffer darf Pepe nicht zurück zum Gegner laufen (weg von ihm schon).
     * @param {number} direction - gewünschte Laufrichtung (-1 links, 1 rechts)
     * @returns {boolean} true, wenn diese Richtung gerade gesperrt ist
     */
    isMoveLocked(direction) {
        return this.isRecoveringFromHit() && direction == -this.knockbackDirection;
    }

    /**
     * @returns {boolean} true kurz nach einem Treffer: dann kann Pepe auch keinen Gegner zertreten
     */
    isRecoveringFromHit() {
        return new Date().getTime() - this.knockbackTime < CHARACTER_KNOCKBACK_LOCK;
    }

    // bewegt Pepe mit dem Rückstoß, bremst ihn ab und hält ihn im Level
    updateKnockback() {
        let level = this.world.level;
        this.positionX = Math.min(Math.max(this.positionX + this.knockbackSpeedX, level.levelStartX), level.levelEndX);
        let speed = Math.max(0, Math.abs(this.knockbackSpeedX) - CHARACTER_KNOCKBACK_FRICTION);
        this.knockbackSpeedX = Math.sign(this.knockbackSpeedX) * speed;
    }

    isDeadAnimationFinished() {
        return this.deadFrame >= this.characterImgsDead.length;
    }

    playDeadAnimation() {
        if (this.deadFrame < this.characterImgsDead.length) {
            this.img = this.imageCache[this.characterImgsDead[this.deadFrame]];
            this.deadFrame++;
        }
    }
}