const VULTURE_MIN_Y = 90;              // Flughöhe (Oberkante): unter der Anzeige oben links, Draufspringen nur von Plattformen aus
const VULTURE_MAX_Y = 120;
const VULTURE_SPEED = 1.3;             // px pro Frame (mal Level-Tempo)
const VULTURE_PATROL_RANGE = 300;      // kreist so weit links und rechts vom Startpunkt
const VULTURE_DROP_RANGE = 160;        // Pepe ist waagerecht so nah: Ei fallen lassen
const VULTURE_DROP_COOLDOWN = 3000;    // ms bis zum nächsten Ei (durch das Level-Tempo geteilt) ...
const VULTURE_DROP_RANDOM = 1000;      // ... plus bis zu so viel Zufall
const VULTURE_RELEASE_FRAME = 3;       // in Frame 3 der Abwurf-Animation lässt er das Ei los
const VULTURE_EGG_SIZE = 36;
const VULTURE_EGG_DAMAGE = 15;
const VULTURE_FALL_ACCELERATION = 0.5; // Absturz nach dem Draufspringen
const VULTURE_GROUND_BOTTOM = 450;     // Unterkante liegt dann auf dem Boden
const VULTURE_CORPSE_TIME = 600;       // ms bleibt er am Boden liegen

/**
 * Geier: kreist über dem Level und lässt Eier auf Pepe fallen.
 * Besiegen: Chili oder Draufspringen (dann stürzt er ab).
 */
class Vulture extends MovableObjects {
    width = 150;     // 48 x 32 logische Pixel, gleicher Maßstab wie die Hühner
    height = 100;

    flyImages = [
        'assets/pixart/imgs/enemies/vulture/fly/1.png',
        'assets/pixart/imgs/enemies/vulture/fly/2.png',
        'assets/pixart/imgs/enemies/vulture/fly/3.png',
        'assets/pixart/imgs/enemies/vulture/fly/4.png',
        'assets/pixart/imgs/enemies/vulture/fly/5.png',
        'assets/pixart/imgs/enemies/vulture/fly/6.png'
    ];
    dropImages = [
        'assets/pixart/imgs/enemies/vulture/drop/1.png',
        'assets/pixart/imgs/enemies/vulture/drop/2.png',
        'assets/pixart/imgs/enemies/vulture/drop/3.png',
        'assets/pixart/imgs/enemies/vulture/drop/4.png'
    ];
    hurtImages = [
        'assets/pixart/imgs/enemies/vulture/hurt/1.png',
        'assets/pixart/imgs/enemies/vulture/hurt/2.png',
        'assets/pixart/imgs/enemies/vulture/hurt/3.png'
    ];
    deadImages = [
        'assets/pixart/imgs/enemies/vulture/dead/1.png',
        'assets/pixart/imgs/enemies/vulture/dead/2.png',
        'assets/pixart/imgs/enemies/vulture/dead/3.png',
        'assets/pixart/imgs/enemies/vulture/dead/4.png'
    ];
    explodeImages = [
        'assets/pixart/imgs/enemies/vulture/explode/1.png',
        'assets/pixart/imgs/enemies/vulture/explode/2.png',
        'assets/pixart/imgs/enemies/vulture/explode/3.png',
        'assets/pixart/imgs/enemies/vulture/explode/4.png',
        'assets/pixart/imgs/enemies/vulture/explode/5.png',
        'assets/pixart/imgs/enemies/vulture/explode/6.png'
    ];

    // Hitbox nur um Körper und Kopf, die Flügel zählen nicht
    offset = {
        top: 31,
        left: 22,
        right: 16,
        bottom: 31
    };

    hp = 1;
    world;                   // wird von World.setWorld gesetzt (Pepes Position und die Eier-Liste)
    homeX = 0;
    speedFactor = 1;
    isDropping = false;
    hasReleasedEgg = false;
    nextDropTime = 0;
    isFalling = false;       // nach dem Draufspringen: Treffer-, dann Absturz-Animation
    isExploding = false;     // nach Chili-Treffer
    isRemoveScheduled = false;

    /**
     * @param {number} x - Startpunkt (Mitte des Reviers)
     * @param {number} speedFactor - Tempo-Faktor des Levels (fliegt schneller und wirft öfter)
     */
    constructor(x, speedFactor = 1) {
        super().loadImage('assets/pixart/imgs/enemies/vulture/fly/1.png');
        this.loadImages(this.flyImages);
        this.loadImages(this.dropImages);
        this.loadImages(this.hurtImages);
        this.loadImages(this.deadImages);
        this.loadImages(this.explodeImages);
        this.positionX = x;
        this.homeX = x;
        this.positionY = VULTURE_MIN_Y + Math.random() * (VULTURE_MAX_Y - VULTURE_MIN_Y);
        this.speedFactor = speedFactor;
        this.speed = VULTURE_SPEED * speedFactor;
        this.otherDirection = Math.random() < 0.5;
        this.planNextDrop();
        this.animate();
    }

    animate() {
        setStoppableInterval(() => this.update(), 1000 / 60);
        setStoppableInterval(() => this.updateAnimation(), 1000 / 10);
    }

    update() {
        if (this.isExploding) return;
        if (this.isFalling) {
            this.fall();
            return;
        }
        this.fly();
        if (this.canStartDrop()) this.startDrop();
    }

    // hin und her über dem Revier (otherDirection = true: fliegt nach rechts)
    fly() {
        if (this.positionX <= this.homeX - VULTURE_PATROL_RANGE) this.otherDirection = true;
        if (this.positionX >= this.homeX + VULTURE_PATROL_RANGE) this.otherDirection = false;
        if (this.otherDirection) {
            this.moveRight();
        } else {
            this.moveLeft();
        }
    }

    canStartDrop() {
        if (!this.world || this.isDropping || this.world.isWon || !this.world.canEnemiesAttack()) return false;
        let character = this.world.character;
        if (character.isDead() || new Date().getTime() < this.nextDropTime) return false;
        return Math.abs(this.getCharacterCenterX() - this.getCenterX()) <= VULTURE_DROP_RANGE;
    }

    startDrop() {
        this.isDropping = true;
        this.hasReleasedEgg = false;
        this.onceFrame = 0;
    }

    // Ei fällt unter dem Körper los und zielt auf Pepes aktuelle Mitte
    releaseEgg() {
        this.hasReleasedEgg = true;
        let x = this.getCenterX() - VULTURE_EGG_SIZE / 2;
        let y = this.positionY + this.height - this.offset.bottom;
        this.world.eggs.push(new Egg(x, y, this.getCharacterCenterX(), VULTURE_EGG_DAMAGE, VULTURE_EGG_SIZE, 0));
    }

    finishDrop() {
        this.isDropping = false;
        this.planNextDrop();
    }

    planNextDrop() {
        this.nextDropTime = new Date().getTime() + VULTURE_DROP_COOLDOWN / this.speedFactor + Math.random() * VULTURE_DROP_RANDOM;
    }

    // stürzt nach dem Draufspringen zu Boden, bleibt kurz liegen und verschwindet
    fall() {
        if (this.positionY + this.height >= VULTURE_GROUND_BOTTOM) {
            this.positionY = VULTURE_GROUND_BOTTOM - this.height;
            this.scheduleRemove();
            return;
        }
        this.speedY += VULTURE_FALL_ACCELERATION;
        this.positionY += this.speedY;
    }

    scheduleRemove() {
        if (this.isRemoveScheduled) return;
        this.isRemoveScheduled = true;
        setTimeout(() => this.hp = 0, VULTURE_CORPSE_TIME);
    }

    updateAnimation() {
        if (this.isExploding) {
            this.playOnce(this.explodeImages, () => this.hp = 0);
        } else if (this.isFalling) {
            this.playFallAnimation();
        } else if (this.isDropping) {
            this.playOnce(this.dropImages, () => this.finishDrop());
            if (this.onceFrame === VULTURE_RELEASE_FRAME && !this.hasReleasedEgg) this.releaseEgg();
        } else {
            this.playAnimation(this.flyImages);
        }
    }

    // erst die Treffer-Frames, danach die Absturz-Frames (der letzte bleibt stehen)
    playFallAnimation() {
        let frames = [...this.hurtImages, ...this.deadImages];
        let i = Math.min(this.onceFrame, frames.length - 1);
        this.img = this.imageCache[frames[i]];
        this.onceFrame++;
    }

    canBeStompedBy(character) {
        return !this.isDefeated() && character.isFallingOn(this);
    }

    isHarmless() {
        return this.isDefeated();
    }

    isDefeated() {
        return this.isFalling || this.isExploding;
    }

    // Draufspringen: stürzt ab
    stomp() {
        if (this.isDefeated()) return;
        this.isFalling = true;
        this.isDropping = false;
        this.speedY = 0;
        this.onceFrame = 0;
    }

    // Chili-Treffer: explodiert in der Luft
    hit() {
        if (this.isDefeated()) return;
        this.isExploding = true;
        this.isDropping = false;
        this.onceFrame = 0;
    }

    getCenterX() {
        return this.positionX + this.width / 2;
    }

    getCharacterCenterX() {
        let character = this.world.character;
        return character.positionX + character.width / 2;
    }

    /**
     * Verteilt Geier gleichmäßig über den Bereich (je ein eigenes Revier).
     * @param {number} amount
     * @param {number} minX - frühester Startpunkt
     * @param {number} maxX - spätester Startpunkt
     * @param {number} speedFactor - Tempo-Faktor des Levels
     * @returns {Vulture[]}
     */
    static spawnRandom(amount, minX, maxX, speedFactor = 1) {
        let slot = (maxX - minX) / Math.max(amount, 1);
        return Array.from({ length: amount }, (_, i) => new Vulture(minX + i * slot + Math.random() * slot, speedFactor));
    }
}
