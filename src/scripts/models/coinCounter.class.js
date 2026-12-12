class CoinCounter extends DrawableObject {
    collected = 0;
    total = 0;
    hasMasterCoin = false;
    masterCoinImg;

    // --- Anzeige-Einstellungen (zum Optimieren) ---
    fontSize = 22;
    fontFamily = "'Silkscreen', monospace";   // Pixel-Schrift aus assets/pixart/fonts
    textColor = '#ffffff';
    outlineColor = '#222034';   // gleiche Outline-Farbe wie die Sprites
    textGap = 4;                // Abstand zwischen Coin und Text
    masterCoinGap = 6;          // Abstand zwischen Text und MasterCoin

    constructor(total, positionY = 115) {
        super().loadImage('assets/pixart/imgs/coin/spin/coin_1.png');
        this.total = total;
        this.positionX = 20;
        this.positionY = positionY;
        this.width = 50;
        this.height = 50;
        this.masterCoinImg = new Image();
        this.masterCoinImg.src = styledAsset('assets/pixart/imgs/coin_complete/spin/coin_1.png');
        document.fonts.load(`${this.fontSize}px ${this.fontFamily}`);   // Schrift vorladen, sonst zeichnet das Canvas die Ersatzschrift
    }

    setCollected(collected) {
        this.collected = collected;
    }

    setMasterCoin(hasMasterCoin) {
        this.hasMasterCoin = hasMasterCoin;
    }

    drawText(ctx) {
        let text = `${this.collected}/${this.total}`;
        let x = this.positionX + this.width + this.textGap;
        let y = this.positionY + this.height / 2;
        ctx.save();
        ctx.font = `${this.fontSize}px ${this.fontFamily}`;
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'miter';
        ctx.strokeStyle = this.outlineColor;
        ctx.strokeText(text, x, y);
        ctx.fillStyle = this.textColor;
        ctx.fillText(text, x, y);
        let textWidth = ctx.measureText(text).width;
        ctx.restore();
        this.drawMasterCoin(ctx, x + textWidth + this.masterCoinGap);
    }

    // erscheint nur, wenn der MasterCoin gesammelt ist (in diesem Durchlauf oder gespeichert)
    drawMasterCoin(ctx, x) {
        if (!this.hasMasterCoin) return;
        ctx.drawImage(this.masterCoinImg, x, this.positionY, this.width, this.height);
    }
}
