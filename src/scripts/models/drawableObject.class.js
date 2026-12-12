class DrawableObject {
    positionX = 50;
    positionY = 350;
    height = 100;
    width = 100;

    img;
    imageCache = [];
    currentImage = 0;

    loadImage(path) {
        this.img = new Image();
        this.img.src = styledAsset(path);   // gewählter Grafikstil
    }

    loadImages(arr) {
        arr.forEach(path => {
            let img = new Image();
            img.src = styledAsset(path);
            this.imageCache[path] = img;   // Schlüssel bleibt der Pfad aus dem Code
        });
    }

    drawFrame(ctx) {
        if (!DEBUG_HITBOXES) return;
        if (this instanceof Character || this instanceof Chicken || this instanceof Chick || this instanceof Endboss || this instanceof Cactus) {
            ctx.beginPath();
            ctx.lineWidth = '2';
            ctx.strokeStyle = 'blue';
            ctx.rect(
                this.positionX + this.offset.left,
                this.positionY + this.offset.top,
                this.width - this.offset.left - this.offset.right,
                this.height - this.offset.top - this.offset.bottom
            );
            ctx.stroke();
        }
    }
}