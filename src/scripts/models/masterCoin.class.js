class MasterCoin extends MovableObjects {
    // --- MasterCoin-Einstellungen (zum Optimieren) ---
    size = 60;                 // normale Größe (etwas größer als ein Coin)
    popScale = 1.6;            // so groß wird er kurz beim Aufploppen
    popDuration = 400;         // Dauer des Aufploppens in ms
    animationFps = 10;         // Geschwindigkeit der Drehung
    collectFps = 15;           // Geschwindigkeit der Einsammel-Animation

    offset = {
        top: 8,
        left: 8,
        right: 8,
        bottom: 8
    };
    static SPAWN_DISTANCE = 360;           // halbe Bildschirmbreite vor dem Character
    static BOSS_DISTANCE = 3 * 50;         // mindestens 3 Coin-Breiten Abstand zum Endboss
    static SIZE = 60;
    static PLATFORM_GAP = 14;              // auf einer Plattform: so weit schwebt er über der Oberkante

    spinImages = [
        'assets/pixart/imgs/coin_complete/spin/coin_1.png',
        'assets/pixart/imgs/coin_complete/spin/coin_2.png',
        'assets/pixart/imgs/coin_complete/spin/coin_3.png',
        'assets/pixart/imgs/coin_complete/spin/coin_4.png',
        'assets/pixart/imgs/coin_complete/spin/coin_5.png',
        'assets/pixart/imgs/coin_complete/spin/coin_6.png'
    ];

    collectImages = [
        'assets/pixart/imgs/coin/collect/collect_1.png',
        'assets/pixart/imgs/coin/collect/collect_2.png',
        'assets/pixart/imgs/coin/collect/collect_3.png',
        'assets/pixart/imgs/coin/collect/collect_4.png',
        'assets/pixart/imgs/coin/collect/collect_5.png'
    ];

    popTime = 0;
    popIntervalId;
    spinIntervalId;
    collectIntervalId;
    isCollected = false;
    isFinished = false;
    collectFrame = 0;

    constructor(x, y = 300) {
        super().loadImage(this.spinImages[0]);
        this.loadImages(this.spinImages);
        this.loadImages(this.collectImages);

        // Mittelpunkt merken, damit der Coin beim Aufploppen aus der Mitte heraus wächst
        this.centerX = x + this.size / 2;
        this.centerY = y + this.size / 2;
        this.setSize(0);

        this.animate();
    }

    animate() {
        this.spinIntervalId = setStoppableInterval(() => this.playAnimation(this.spinImages), 1000 / this.animationFps);
        this.popIntervalId = setStoppableInterval(() => this.updatePop(), 1000 / 60);
    }

    // wächst von 0 über popScale zurück auf die normale Größe
    updatePop() {
        this.popTime += 1000 / 60;
        let progress = Math.min(this.popTime / this.popDuration, 1);
        let scale = progress < 0.6
            ? (progress / 0.6) * this.popScale
            : this.popScale - ((progress - 0.6) / 0.4) * (this.popScale - 1);
        this.setSize(this.size * scale);
        if (progress == 1) {
            clearInterval(this.popIntervalId);
        }
    }

    canBeCollectedBy(character) {
        return !this.isCollected && character.isColliding(this);
    }

    // stoppt Drehung und Aufploppen und spielt die Einsammel-Animation einmal ab
    collect() {
        this.isCollected = true;
        clearInterval(this.spinIntervalId);
        clearInterval(this.popIntervalId);
        this.setSize(this.size);
        this.collectIntervalId = setStoppableInterval(() => this.playCollectAnimation(), 1000 / this.collectFps);
    }

    playCollectAnimation() {
        if (this.collectFrame < this.collectImages.length) {
            this.img = this.imageCache[this.collectImages[this.collectFrame]];
            this.collectFrame++;
        } else {
            this.isFinished = true;
            clearInterval(this.collectIntervalId);
        }
    }

    setSize(size) {
        this.width = size;
        this.height = size;
        this.positionX = this.centerX - size / 2;
        this.positionY = this.centerY - size / 2;
    }

    // halbe Bildschirmbreite vor dem Character, aber nie näher als BOSS_DISTANCE am Endboss
    static spawnX(characterX, endbossX) {
        let maxX = endbossX - MasterCoin.BOSS_DISTANCE - MasterCoin.SIZE;
        return Math.min(characterX + MasterCoin.SPAWN_DISTANCE, maxX);
    }

    /**
     * Liegt vor dem Character eine Plattform im Bildschirm (und vor dem Endboss), erscheint der MasterCoin oben drauf.
     * @returns {{x: number, y: number} | null} Position über der Plattform oder null, wenn keine passt
     */
    static findPlatformSpot(characterX, endbossX, platforms) {
        let maxX = endbossX - MasterCoin.BOSS_DISTANCE - MasterCoin.SIZE;
        let platform = platforms.find(p => {
            let centerX = p.positionX + p.width / 2;
            return centerX > characterX + 200 && centerX < characterX + MasterCoin.SPAWN_DISTANCE * 2 && centerX < maxX;
        });
        if (!platform) return null;
        return {
            x: platform.positionX + platform.width / 2 - MasterCoin.SIZE / 2,
            y: platform.positionY - MasterCoin.PLATFORM_GAP - MasterCoin.SIZE
        };
    }

    // zufälliger Punkt, an dem der Spawn ausgelöst wird, so dass der Coin immer volle
    // SPAWN_DISTANCE vor dem Character und trotzdem vor dem Endboss landet
    static randomTriggerX(minX, endbossX) {
        let maxX = endbossX - MasterCoin.BOSS_DISTANCE - MasterCoin.SIZE - MasterCoin.SPAWN_DISTANCE;
        return minX + Math.random() * (maxX - minX);
    }
}
