const EGG_SPEED_Y = 9;        // Startgeschwindigkeit nach oben
const EGG_GRAVITY = 0.6;      // so stark wird das Ei pro Frame nach unten gezogen
const EGG_MIN_SPEED_X = 3;    // Grenzen der Wurfweite, damit Eier weder zu schwach noch zu weit fliegen
const EGG_MAX_SPEED_X = 9;
const EGG_DEFAULT_SIZE = 56;  // Endboss-Ei; kleinere Werfer (HunterChicken) übergeben eine eigene Größe
const EGG_GROUND_BOTTOM = 450; // Unterkante eines Eis am Boden (wie bei den Chilis)

class Egg extends MovableObjects {
    width = 56;
    height = 56;
    groundY = 394;        // Unterkante liegt dann auf dem Boden (wie bei den Chilis)
    splashSize = 112;

    offset = {
        top: 12,
        left: 12,
        right: 12,
        bottom: 8
    };

    rotationImages = [
        'assets/pixart/imgs/enemies/endboss/egg/rotation/1.png',
        'assets/pixart/imgs/enemies/endboss/egg/rotation/2.png',
        'assets/pixart/imgs/enemies/endboss/egg/rotation/3.png',
        'assets/pixart/imgs/enemies/endboss/egg/rotation/4.png'
    ];

    splashImages = [
        'assets/pixart/imgs/enemies/endboss/egg/splash/1.png',
        'assets/pixart/imgs/enemies/endboss/egg/splash/2.png',
        'assets/pixart/imgs/enemies/endboss/egg/splash/3.png',
        'assets/pixart/imgs/enemies/endboss/egg/splash/4.png',
        'assets/pixart/imgs/enemies/endboss/egg/splash/5.png'
    ];

    isFlying = true;
    isFinished = false;
    damage;                 // wird vom Endboss beim Wurf gesetzt
    speedX;
    flightIntervalId;
    animationIntervalId;

    /**
     * Wirft ein Ei im Bogen auf eine Zielposition.
     * @param {number} x - Startposition (links)
     * @param {number} y - Startposition (oben)
     * @param {number} targetX - hier soll das Ei landen (Mitte des Characters beim Wurf)
     * @param {number} damage - Schaden bei einem Treffer (steigt pro Kapitel, siehe ENDBOSS_CHAPTER_SETTINGS)
     * @param {number} size - Breite und Höhe in px (Hitbox und Platsch wachsen mit)
     * @param {number} speedY - Startgeschwindigkeit nach oben (0 = fallen lassen, z. B. vom Geier)
     */
    constructor(x, y, targetX, damage, size = EGG_DEFAULT_SIZE, speedY = EGG_SPEED_Y) {
        super().loadImage('assets/pixart/imgs/enemies/endboss/egg/rotation/1.png');
        this.loadImages(this.rotationImages);
        this.loadImages(this.splashImages);
        this.setSize(size);
        this.positionX = x;
        this.positionY = y;
        this.damage = damage;
        this.speedY = speedY;
        this.speedX = this.aimAt(targetX);
        this.flightIntervalId = setStoppableInterval(() => this.updateFlight(), 1000 / 60);
        this.animationIntervalId = setStoppableInterval(() => this.updateAnimation(), 1000 / 15);
    }

    /**
     * Passt Bild, Hitbox, Platsch und Landehöhe an die Größe an.
     * @param {number} size - Breite und Höhe in px
     */
    setSize(size) {
        let scale = size / EGG_DEFAULT_SIZE;
        this.width = size;
        this.height = size;
        this.splashSize = size * 2;
        this.groundY = EGG_GROUND_BOTTOM - size;
        this.offset = {
            top: 12 * scale,
            left: 12 * scale,
            right: 12 * scale,
            bottom: 8 * scale
        };
    }

    /**
     * Berechnet die Geschwindigkeit nach vorne, mit der das Ei bei targetX auf dem Boden landet.
     * @param {number} targetX - Ziel auf der x-Achse
     * @returns {number} Pixel pro Frame (negativ = nach links)
     */
    aimAt(targetX) {
        let fallHeight = this.groundY - this.positionY;
        let frames = (this.speedY + Math.sqrt(this.speedY ** 2 + 2 * EGG_GRAVITY * fallHeight)) / EGG_GRAVITY;
        let distance = targetX - (this.positionX + this.width / 2);
        let minSpeed = this.speedY > 0 ? EGG_MIN_SPEED_X : 0;   // fallen gelassene Eier dürfen auch senkrecht fallen
        let speed = Math.min(EGG_MAX_SPEED_X, Math.max(minSpeed, Math.abs(distance) / frames));
        return Math.sign(distance) * speed;
    }

    updateFlight() {
        this.positionX += this.speedX;
        this.positionY -= this.speedY;
        this.speedY -= EGG_GRAVITY;
        if (this.positionY >= this.groundY) {
            this.positionY = this.groundY;
            this.splash();
        }
    }

    /**
     * Ei zerplatzt (am Boden oder am Character): größeres Bild, unten mittig verankert.
     */
    splash() {
        if (!this.isFlying) return;
        this.isFlying = false;
        clearInterval(this.flightIntervalId);
        let centerX = this.positionX + this.width / 2;
        let bottomY = this.positionY + this.height;
        this.width = this.splashSize;
        this.height = this.splashSize;
        this.positionX = centerX - this.width / 2;
        this.positionY = bottomY - this.height;
        this.onceFrame = 0;
    }

    updateAnimation() {
        if (this.isFlying) {
            this.playAnimation(this.rotationImages);
        } else {
            this.playOnce(this.splashImages, () => this.finish());
        }
    }

    finish() {
        this.isFinished = true;
        clearInterval(this.animationIntervalId);
    }

    /**
     * @param {Character} character - der Character
     * @returns {boolean} true, wenn das fliegende Ei den Character trifft
     */
    hits(character) {
        return this.isFlying && character.isColliding(this);
    }
}
