// Kaktus: statisches Hindernis in der Wüste. Berührung verletzt Pepe, Hühner und Küken springen darüber.
const CACTUS_GROUND_BOTTOM = 450;   // Unterkante wie bei den Hühnern (steht 3 px im Boden, Füße bei 447)
const CACTUS_DAMAGE = 10;           // Schaden bei Berührung (danach kurz geschützt, siehe World.checkCactusHits)
const CACTUS_MIN_GAP = 450;         // Mindestabstand zwischen zwei Kakteen (linke Kante zu linker Kante)
const CACTUS_ITEM_CLEARANCE = 80;   // Coins, Chilis und Gegner, die beim Spawn im Kaktus stecken, rücken so weit hinter ihn (Hühner springen von dort ab)
const CACTUS_TYPES = [
    // Saguaro mit Armen: Hitbox ohne die äußeren Armspitzen, oben ab der Blüte
    { path: 'assets/pixart/imgs/obstacles/cactus/saguaro.png', width: 92, height: 112, offset: { top: 8, left: 14, right: 16, bottom: 0 }, share: 0.6 },
    // zwei kleine Kugelkakteen: flach, leichter zu überspringen
    { path: 'assets/pixart/imgs/obstacles/cactus/barrel.png', width: 80, height: 60, offset: { top: 12, left: 6, right: 8, bottom: 0 }, share: 0.4 }
];

class Cactus extends DrawableObject {
    /**
     * @param {number} x - linke Kante
     * @param {Object} type - Eintrag aus CACTUS_TYPES
     */
    constructor(x, type = CACTUS_TYPES[0]) {
        super().loadImage(type.path);
        this.positionX = x;
        this.width = type.width;
        this.height = type.height;
        this.positionY = CACTUS_GROUND_BOTTOM - type.height;
        this.offset = { ...type.offset };
    }

    getHitboxLeft() {
        return this.positionX + this.offset.left;
    }

    getHitboxRight() {
        return this.positionX + this.width - this.offset.right;
    }

    getHitboxTop() {
        return this.positionY + this.offset.top;
    }

    /**
     * @param {Cactus[]} cacti
     * @param {number} x - linke Kante der Hitbox des Läufers
     * @returns {{cactus: Cactus, gap: number}|null} nächster Kaktus links von x und die Luft bis dorthin
     */
    static findLeft(cacti, x) {
        let next = null;
        cacti.forEach(cactus => {
            let gap = x - cactus.getHitboxRight();
            if (gap >= 0 && (!next || gap < next.gap)) next = { cactus: cactus, gap: gap };
        });
        return next;
    }

    /**
     * @param {Cactus[]} cacti
     * @param {number} x - rechte Kante der Hitbox des Läufers
     * @returns {{cactus: Cactus, gap: number}|null} nächster Kaktus rechts von x und die Luft bis dorthin
     */
    static findRight(cacti, x) {
        let next = null;
        cacti.forEach(cactus => {
            let gap = cactus.getHitboxLeft() - x;
            if (gap >= 0 && (!next || gap < next.gap)) next = { cactus: cactus, gap: gap };
        });
        return next;
    }

    /**
     * @param {Cactus[]} cacti
     * @param {number} left - linke Kante eines Bereichs
     * @param {number} right - rechte Kante
     * @param {number} [margin] - zusätzlicher Abstand
     * @returns {boolean} true, wenn der Bereich einen Kaktus berührt
     */
    static touchesAny(cacti, left, right, margin = 0) {
        return cacti.some(cactus => right + margin > cactus.getHitboxLeft() && left - margin < cactus.getHitboxRight());
    }

    /**
     * Schiebt Objekte am Boden (Coins, Chilis, Gegner), die beim Spawn im Kaktus oder direkt dahinter stecken, nach rechts weg
     * (Gegner laufen nach links: so haben sie Anlauf zum Drüberspringen).
     * Was hoch genug darüber schwebt, bleibt (Belohnung fürs Drüberspringen).
     * @param {DrawableObject[]} objects
     * @param {Cactus[]} cacti
     */
    static moveOutOfCacti(objects, cacti) {
        objects.forEach(object => {
            cacti.forEach(cactus => {
                let isLow = object.positionY + object.height > cactus.getHitboxTop();
                let overlaps = object.positionX + object.width > cactus.positionX && object.positionX < cactus.positionX + cactus.width + CACTUS_ITEM_CLEARANCE;
                if (!isLow || !overlaps) return;
                let shift = cactus.positionX + cactus.width + CACTUS_ITEM_CLEARANCE - object.positionX;
                object.positionX += shift;
                if (object.patrolHomeX !== undefined) object.patrolHomeX += shift;   // patrouillierende Hühner: Revier mitschieben
            });
        });
    }

    /**
     * Verteilt Kakteen zufällig mit Mindestabstand CACTUS_MIN_GAP (reicht der Platz nicht, entsprechend weniger).
     * @param {number} amount - gewünschte Anzahl
     * @param {number} minX - frühester Spawn
     * @param {number} maxX - spätester Spawn
     * @returns {Cactus[]}
     */
    static spawnRandom(amount, minX, maxX) {
        let count = Math.min(amount, Math.floor((maxX - minX) / CACTUS_MIN_GAP) + 1);
        if (count <= 0) return [];
        let freeSpace = (maxX - minX) - (count - 1) * CACTUS_MIN_GAP;
        let offsets = Array.from({ length: count }, () => Math.random() * freeSpace).sort((a, b) => a - b);
        return offsets.map((offset, i) => new Cactus(minX + offset + i * CACTUS_MIN_GAP, Cactus.randomType()));
    }

    static randomType() {
        return Math.random() < CACTUS_TYPES[0].share ? CACTUS_TYPES[0] : CACTUS_TYPES[1];
    }
}
