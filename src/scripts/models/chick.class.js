const CHICK_MIN_SPEED = 1.38;         // Küken sind deutlich schneller als Hühner (0.15 - 0.65)
const CHICK_SPEED_RANGE = 0.69;       // ergibt 1.38 - 2.07
const CHICK_SQUASH_DURATION = 600;    // so lange bleibt das plattgedrückte Küken liegen (ms)
const CHICK_HOP_SPEED = 15;           // Absprung nach oben: ca. 55 px hoch, ca. 0,5 s in der Luft
const CHICK_HOP_MIN_DELAY = 1200;     // ms zwischen zwei Hüpfern ...
const CHICK_HOP_RANDOM_DELAY = 2000;  // ... plus bis zu so viel Zufall, damit man den Takt nicht lernen kann
const CHICK_CACTUS_LEAP_GAP = 60;     // so nah am Kaktus springt das Küken ab (landet mit gleichem Abstand dahinter)
const CHICK_LEAP_SPEED_Y = 25;        // Sprung über den Kaktus wie bei den Hühnern: ca. 135 px hoch, ...
const CHICK_LEAP_FRAMES = 48;         // ... so viele Frames (60 fps) in der Luft
const CHICK_NO_HOP_DISTANCE = 150;    // so kurz vor einem Kaktus hüpft es nicht mehr zufällig (sonst landet es darin)

class Chick extends MovableObjects {
    walkImages = [
        'assets/pixart/imgs/enemies/chick/walk/1.png',
        'assets/pixart/imgs/enemies/chick/walk/2.png',
        'assets/pixart/imgs/enemies/chick/walk/3.png',
        'assets/pixart/imgs/enemies/chick/walk/4.png',
        'assets/pixart/imgs/enemies/chick/walk/5.png',
        'assets/pixart/imgs/enemies/chick/walk/6.png'
    ];
    deadImage = 'assets/pixart/imgs/enemies/chick/dead/1.png';
    explodeImages = [
        'assets/pixart/imgs/enemies/chick/explode/1.png',
        'assets/pixart/imgs/enemies/chick/explode/2.png',
        'assets/pixart/imgs/enemies/chick/explode/3.png',
        'assets/pixart/imgs/enemies/chick/explode/4.png',
        'assets/pixart/imgs/enemies/chick/explode/5.png',
        'assets/pixart/imgs/enemies/chick/explode/6.png'
    ];

    hp = 1;
    isSquashed = false;      // durch Draufspringen besiegt
    isExploding = false;     // durch Chili besiegt
    nextHopTime = 0;
    isLeaping = false;       // springt gerade über einen Kaktus
    leapSpeedX = 0;
    world;                   // wird von World.setWorld gesetzt (Kakteen des Levels)

    // das Küken füllt nur die untere Hälfte des 128er-Bildes
    offset = {
        top: 56,
        left: 26,
        right: 26,
        bottom: 0
    };

    /**
     * @param {number} x - Startposition
     * @param {number} speedFactor - Tempo-Faktor des Levels (1 = Grundtempo)
     */
    constructor(x, speedFactor = 1) {
        super().loadImage('assets/pixart/imgs/enemies/chick/walk/1.png');
        this.positionX = x;
        this.loadImages(this.walkImages);
        this.loadImages([this.deadImage]);
        this.loadImages(this.explodeImages);
        this.speed = (CHICK_MIN_SPEED + Math.random() * CHICK_SPEED_RANGE) * speedFactor;
        this.planNextHop();
        this.applyGravity();
        this.animate();
    }

    animate() {
        setStoppableInterval(() => {
            if (this.isDefeated()) return;
            if (this.isWaitingForPlayer()) {
                this.planNextHop();   // sonst hüpfen nach der Schonfrist alle Küken gleichzeitig
                return;
            }
            if (this.isLeaping) {
                this.updateLeap();
                return;
            }
            let cactus = this.findCactusAhead();
            if (cactus && cactus.gap < CHICK_CACTUS_LEAP_GAP && this.isOnGround()) {
                this.leapOver(cactus);
                return;
            }
            this.moveLeft();
            if (this.canHop() && !(cactus && cactus.gap < CHICK_NO_HOP_DISTANCE)) this.hop();
        }, 1000 / 60);
        setStoppableInterval(() => {
            if (this.isExploding) this.playOnce(this.explodeImages, () => this.hp = 0);
            else if (this.isWaitingForPlayer() && !this.isSquashed) this.img = this.imageCache[this.walkImages[0]];
            else if (!this.isSquashed) this.playAnimation(this.walkImages);
        }, 1000 / 15);
    }

    // Schonfrist nach dem Spawn: Küken bleiben stehen, bis Pepe losgelaufen ist
    isWaitingForPlayer() {
        return !this.world.canEnemiesAttack();
    }

    // nur vom Boden aus und wenn die zufällige Pause vorbei ist
    canHop() {
        return this.isOnGround() && new Date().getTime() >= this.nextHopTime;
    }

    isOnGround() {
        return !this.isAboveGround() && this.speedY <= 0;
    }

    /**
     * @returns {{cactus: Cactus, gap: number}|null} nächster Kaktus links vom Küken
     */
    findCactusAhead() {
        if (!this.world) return null;
        return Cactus.findLeft(this.world.level.obstacles, this.positionX + this.offset.left);
    }

    /**
     * Springt über den Kaktus und landet mit gleichem Abstand dahinter.
     * @param {{cactus: Cactus, gap: number}} ahead - Kaktus und die Luft bis dorthin
     */
    leapOver(ahead) {
        let width = this.width - this.offset.left - this.offset.right;
        let cactusWidth = ahead.cactus.getHitboxRight() - ahead.cactus.getHitboxLeft();
        this.isLeaping = true;
        this.leapSpeedX = (2 * ahead.gap + cactusWidth + width) / CHICK_LEAP_FRAMES;
        this.speedY = CHICK_LEAP_SPEED_Y;
    }

    // gelandet ist es, sobald die Schwerkraft es wieder auf den Boden gesetzt hat
    updateLeap() {
        if (this.isOnGround()) {
            this.isLeaping = false;
            this.planNextHop();
            return;
        }
        this.positionX -= this.leapSpeedX;
    }

    // kleiner Hüpfer: das Küken läuft in der Luft weiter, Draufspringen klappt so nicht immer im gleichen Moment
    hop() {
        this.speedY = CHICK_HOP_SPEED;
        this.planNextHop();
    }

    planNextHop() {
        this.nextHopTime = new Date().getTime() + CHICK_HOP_MIN_DELAY + Math.random() * CHICK_HOP_RANDOM_DELAY;
    }

    /**
     * Prüft, ob der Character gerade von oben auf das Küken fällt.
     * @param {Character} character - der Spieler
     * @returns {boolean} true, wenn das Küken zerdrückt wird
     */
    canBeStompedBy(character) {
        return !this.isDefeated() && character.isFallingOn(this);
    }

    // besiegte Küken verletzen nicht mehr
    isHarmless() {
        return this.isDefeated();
    }

    isDefeated() {
        return this.isSquashed || this.isExploding;
    }

    // Chili-Treffer: Küken explodiert
    hit() {
        if (this.isDefeated()) return;
        this.isExploding = true;
        this.onceFrame = 0;
    }

    /**
     * Zerdrückt das Küken: bleibt kurz platt liegen und wird dann entfernt.
     */
    stomp() {
        this.isSquashed = true;
        this.img = this.imageCache[this.deadImage];
        setTimeout(() => this.hp = 0, CHICK_SQUASH_DURATION);
    }

    /**
     * Verteilt Küken zufällig zwischen minX und maxX.
     * @param {number} amount - Anzahl der Küken
     * @param {number} minX - linker Rand
     * @param {number} maxX - rechter Rand
     * @returns {Chick[]} die neuen Küken
     */
    static spawnRandom(amount, minX, maxX, speedFactor = 1) {
        let chicks = [];
        for (let i = 0; i < amount; i++) {
            chicks.push(new Chick(minX + Math.random() * (maxX - minX), speedFactor));
        }
        return chicks;
    }
}
