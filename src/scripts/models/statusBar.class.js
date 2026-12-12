class StatusBar extends DrawableObject {
    IMAGES = [];

    percentage = 100;

    constructor(type = 'health', positionY = 20, percentage = 100) {
        super();
        this.IMAGES = [0, 20, 40, 60, 80, 100].map(p => `assets/pixart/imgs/statusbar/${type}/${p}.png`);
        this.loadImages(this.IMAGES);
        this.setPercentage(percentage);
        this.positionX = 20;
        this.positionY = positionY;
        this.width = 175;
        this.height = 50;
    }

    setPercentage(percentage) {
        this.percentage = percentage;
        let path = this.IMAGES[this.resolveImageIndex()];
        this.img = this.imageCache[path];
    }

    isHiddenByBlink() {
        let blinkPhase = Math.floor(new Date().getTime() / 250) % 2;
        let isEmpty = this.resolveImageIndex() == 0;
        let isDead = this.percentage == 0;
        return isEmpty && !isDead && blinkPhase == 0;
    }

    resolveImageIndex() {
        if (this.percentage == 100) {
            return 5;
        } else if (this.percentage > 80) {
            return 4;
        } else if (this.percentage > 60) {
            return 3;
        } else if (this.percentage > 40) {
            return 2;
        } else if (this.percentage > 20) {
            return 1;
        } else {
            return 0;
        }
    }
}