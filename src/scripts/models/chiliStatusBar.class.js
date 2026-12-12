class ChiliStatusBar extends StatusBar {
    // Maße im Statusbar-Bild (240x56): links das Chili-Icon, ab x=48 die Leiste
    static SOURCE_WIDTH = 240;
    static SOURCE_HEIGHT = 56;
    static ICON_SOURCE_WIDTH = 44;

    weapon;
    weaponIcon;   // eigenes Bild der Waffe (z. B. Kaktus), sonst wird das Chili-Icon umgefärbt

    constructor() {
        super('chili', 70, 60);
        this.weapon = getEquippedItem('weapon');
        if (this.weapon.throwImg) {
            this.weaponIcon = new Image();
            this.weaponIcon.src = styledAsset(this.weapon.throwImg);
        }
    }

    resolveImageIndex() {
        return Math.round(this.percentage / 20);
    }

    // zeichnet Leiste und Icon getrennt, damit nur das Icon die ausgewählte Waffe zeigt
    draw(ctx) {
        if (!this.img.complete || !this.img.naturalWidth) return;
        let scale = this.width / ChiliStatusBar.SOURCE_WIDTH;
        let iconWidth = ChiliStatusBar.ICON_SOURCE_WIDTH * scale;
        let source = this.img.naturalWidth / ChiliStatusBar.SOURCE_WIDTH;   // Cartoon-Bilder sind größer aufgelöst
        ctx.drawImage(this.img,
            ChiliStatusBar.ICON_SOURCE_WIDTH * source, 0, (ChiliStatusBar.SOURCE_WIDTH - ChiliStatusBar.ICON_SOURCE_WIDTH) * source, ChiliStatusBar.SOURCE_HEIGHT * source,
            this.positionX + iconWidth, this.positionY, this.width - iconWidth, this.height);
        ctx.filter = this.weapon.filter;
        if (this.weaponIcon) {
            this.drawWeaponIcon(ctx, iconWidth);
        } else {
            ctx.drawImage(this.img,
                0, 0, ChiliStatusBar.ICON_SOURCE_WIDTH * source, ChiliStatusBar.SOURCE_HEIGHT * source,
                this.positionX, this.positionY, iconWidth, this.height);
        }
        ctx.filter = 'none';
    }

    // eigenes Waffenbild proportional in den Icon-Bereich einpassen
    drawWeaponIcon(ctx, iconWidth) {
        if (!this.weaponIcon.complete || !this.weaponIcon.naturalWidth) return;
        let fit = Math.min(iconWidth / this.weaponIcon.naturalWidth, this.height / this.weaponIcon.naturalHeight);
        let width = this.weaponIcon.naturalWidth * fit;
        let height = this.weaponIcon.naturalHeight * fit;
        ctx.drawImage(this.weaponIcon,
            this.positionX + (iconWidth - width) / 2, this.positionY + (this.height - height) / 2, width, height);
    }
}
