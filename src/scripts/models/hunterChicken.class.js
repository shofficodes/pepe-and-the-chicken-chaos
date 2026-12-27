const HUNTER_THROW_RANGE = 450;        // so nah (waagerecht) muss Pepe sein, damit der Jäger wirft
const HUNTER_THROW_COOLDOWN = 2500;    // ms Pause zwischen zwei Würfen (wird durch das Level-Tempo geteilt)
const HUNTER_THROW_COOLDOWN_RANDOM = 1000;   // zufälliger Zuschlag, damit mehrere Jäger nicht im Takt werfen
const HUNTER_RELEASE_FRAME = 4;        // in Frame 4 der Wurf-Animation verlässt das Ei den Flügel
const HUNTER_EGG_SIZE = 36;
const HUNTER_EGG_DAMAGE = 10;

/**
 * Huhn im Jägeroutfit: patrouilliert auf Plattformen wie das Huhn und wirft Eier auf Pepe.
 * Besiegen wie beim Huhn: 2x draufspringen oder 1 Chili.
 */
class HunterChicken extends Chicken {
    chickenImages = [
        'assets/pixart/imgs/enemies/hunter_chicken/walk/1.png',
        'assets/pixart/imgs/enemies/hunter_chicken/walk/2.png',
        'assets/pixart/imgs/enemies/hunter_chicken/walk/3.png',
        'assets/pixart/imgs/enemies/hunter_chicken/walk/4.png',
        'assets/pixart/imgs/enemies/hunter_chicken/walk/5.png',
        'assets/pixart/imgs/enemies/hunter_chicken/walk/6.png'
    ];
    throwImages = [
        'assets/pixart/imgs/enemies/hunter_chicken/throw/1.png',
        'assets/pixart/imgs/enemies/hunter_chicken/throw/2.png',
        'assets/pixart/imgs/enemies/hunter_chicken/throw/3.png',
        'assets/pixart/imgs/enemies/hunter_chicken/throw/4.png',
        'assets/pixart/imgs/enemies/hunter_chicken/throw/5.png',
        'assets/pixart/imgs/enemies/hunter_chicken/throw/6.png'
    ];
    hurtImages = [
        'assets/pixart/imgs/enemies/hunter_chicken/hurt/1.png',
        'assets/pixart/imgs/enemies/hunter_chicken/hurt/2.png',
        'assets/pixart/imgs/enemies/hunter_chicken/hurt/3.png'
    ];
    explodeImages = [
        'assets/pixart/imgs/enemies/hunter_chicken/explode/1.png',
        'assets/pixart/imgs/enemies/hunter_chicken/explode/2.png',
        'assets/pixart/imgs/enemies/hunter_chicken/explode/3.png',
        'assets/pixart/imgs/enemies/hunter_chicken/explode/4.png',
        'assets/pixart/imgs/enemies/hunter_chicken/explode/5.png',
        'assets/pixart/imgs/enemies/hunter_chicken/explode/6.png'
    ];
    deadImages = [
        'assets/pixart/imgs/enemies/hunter_chicken/dead/1.png',
        'assets/pixart/imgs/enemies/hunter_chicken/dead/2.png',
        'assets/pixart/imgs/enemies/hunter_chicken/dead/3.png',
        'assets/pixart/imgs/enemies/hunter_chicken/dead/4.png'
    ];

    isThrowing = false;
    hasReleasedEgg = false;
    nextThrowTime = 0;
    throwCooldown;

    /**
     * @param {number} x - Startposition
     * @param {number} speedFactor - Tempo-Faktor des Levels (wirft auch entsprechend öfter)
     */
    constructor(x, speedFactor = 1) {
        super(x, speedFactor);
        // die Felder dieser Klasse werden erst nach super() gesetzt: Bilder hier laden
        this.loadImage(this.chickenImages[0]);
        this.loadImages(this.chickenImages);
        this.loadImages(this.throwImages);
        this.loadImages(this.hurtImages);
        this.loadImages(this.deadImages);
        this.loadImages(this.explodeImages);
        this.throwCooldown = HUNTER_THROW_COOLDOWN / speedFactor;
    }

    // Laufen wie das Huhn, aber in Wurfreichweite bleibt der Jäger stehen und wirft
    animate() {
        setStoppableInterval(() => {
            if (this.isTakingHit || this.isDefeated()) return;
            if (this.canStartThrow()) this.startThrow();
            if (this.isThrowing) return;
            if (this.platform) {
                this.patrol();
            } else {
                this.moveLeft();
            }
        }, 1000 / 60);
        setStoppableInterval(() => this.updateAnimation(), 1000 / 9);
    }

    canStartThrow() {
        if (!this.world || this.isThrowing || this.world.isWon || !this.world.canEnemiesAttack()) return false;
        let character = this.world.character;
        if (character.isDead() || new Date().getTime() < this.nextThrowTime) return false;
        return Math.abs(this.getCharacterCenterX() - this.getCenterX()) <= HUNTER_THROW_RANGE;
    }

    // dreht sich zu Pepe und holt aus (otherDirection = true: schaut nach rechts)
    startThrow() {
        this.otherDirection = this.getCharacterCenterX() > this.getCenterX();
        this.isThrowing = true;
        this.hasReleasedEgg = false;
        this.onceFrame = 0;
    }

    updateAnimation() {
        if (this.isThrowing && !this.isTakingHit && !this.isDefeated()) {
            this.playOnce(this.throwImages, () => this.finishThrow());
            if (this.onceFrame === HUNTER_RELEASE_FRAME && !this.hasReleasedEgg) this.releaseEgg();
        } else {
            if (this.isThrowing) this.cancelThrow();
            super.updateAnimation();
        }
    }

    // Ei startet vorne auf Flügelhöhe und zielt auf Pepes aktuelle Mitte
    releaseEgg() {
        this.hasReleasedEgg = true;
        let front = this.otherDirection ? this.positionX + this.width - 20 : this.positionX + 20 - HUNTER_EGG_SIZE;
        let y = this.positionY + 40;
        let egg = new Egg(front, y, this.getCharacterCenterX(), HUNTER_EGG_DAMAGE, HUNTER_EGG_SIZE);
        this.world.eggs.push(egg);
    }

    finishThrow() {
        this.isThrowing = false;
        this.nextThrowTime = new Date().getTime() + this.throwCooldown + Math.random() * HUNTER_THROW_COOLDOWN_RANDOM;
    }

    // Treffer während des Ausholens: Wurf fällt aus, die Pause beginnt trotzdem
    cancelThrow() {
        this.finishThrow();
        this.onceFrame = 0;
    }

    getCenterX() {
        return this.positionX + this.width / 2;
    }

    getCharacterCenterX() {
        let character = this.world.character;
        return character.positionX + character.width / 2;
    }
}
