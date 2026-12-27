const CHICKEN_PLATFORM_SINK = 3;        // wie am Boden: Füße stehen 3 px unter der Oberkante (Bodenlinie 447, Huhn endet bei 450)
const CHICKEN_SPAWN_GAP = 160;          // Mindestabstand (linke Kante zu linker Kante) zwischen Boden-Hühnern beim Spawn
const CHICKEN_FOLLOW_GAP = 20;          // so viel Luft lässt ein Huhn zum Vordermann, sonst wartet es kurz
const CHICKEN_CHARGER_SHARE = 0.35;     // so viele Boden-Hühner können losstürmen
const CHICKEN_CHARGE_TRIGGER = 300;     // Pepe ist so nah vor dem Huhn (Abstand der Hitboxen): Vorwarnung
const CHICKEN_ALERT_TIME = 700;         // ms "!" über dem Kopf, das Huhn bleibt stehen
const CHICKEN_CHARGE_SPEED = 5;         // px pro Frame beim Ansturm (mal Level-Tempo)
const CHICKEN_CHARGE_DISTANCE = 360;    // so weit stürmt es (weiter als CHARGE_TRIGGER: wer stehen bleibt, wird getroffen), danach normal weiter
const CHICKEN_CHARGE_COOLDOWN = 3500;   // ms bis zum nächsten möglichen Ansturm
const CHICKEN_PATROL_SHARE = 0.3;       // so viele Boden-Hühner patrouillieren hin und her (nie dieselben wie die Stürmer)
const CHICKEN_PATROL_RANGE = 120;       // Patrouille: so weit links und rechts vom Startpunkt
const CHICKEN_PATROL_MIN_ROOM = 40;     // umdrehen nur, wenn hinter dem Huhn so viel Platz ist (sonst flackert es auf der Stelle)
const CHICKEN_LEAP_SPEED_Y = 25;        // ein laufendes Huhn springt über ein patrouillierendes (ca. 135 px hoch, 0,8 s)
const CHICKEN_LEAP_FRAMES = 48;         // so viele Frames (60 fps) ist es dabei in der Luft
const CHICKEN_CACTUS_LANDING_MARGIN = 25;  // hinter dem Kaktus reicht weniger Luft zum Nächsten: der läuft ja weiter weg
const CHICKEN_CACTUS_LEAP_SPEED_Y = 30; // über einen Kaktus höher (ca. 195 px, 1 s), sonst streift es ihn kurz nach dem Absprung ...
const CHICKEN_CACTUS_LEAP_MAX_SPEED_Y = 40;   // ... bei weitem Sprung noch höher, damit es steil genug über den Kaktus kommt
const CHICKEN_LEAP_MAX_DISTANCE = 480;  // weitester Sprung (auch über zwei Hühner hinweg)
const CHICKEN_LEAP_MARGIN = 45;         // Sicherheitsabstand am Landeplatz: andere Hühner laufen während des Sprungs weiter
const CHICKEN_PATROL_GIVE_UP = 2500;    // ms: findet ein wartendes Huhn so lange keinen Landeplatz, gibt die Patrouille auf und läuft mit
const CHICKEN_CACTUS_LEAP_GAP = 75;     // so viel Luft halten Hühner zum Kaktus: dort springen laufende ab (näher dran streift der Bogen ihn), patrouillierende drehen um

class Chicken extends MovableObjects {
    chickenImages = [
        'assets/pixart/imgs/enemies/chicken/chicken_normal/1.png',
        'assets/pixart/imgs/enemies/chicken/chicken_normal/2.png',
        'assets/pixart/imgs/enemies/chicken/chicken_normal/3.png',
        'assets/pixart/imgs/enemies/chicken/chicken_normal/4.png',
        'assets/pixart/imgs/enemies/chicken/chicken_normal/5.png',
        'assets/pixart/imgs/enemies/chicken/chicken_normal/6.png'
    ];
    hurtImages = [
        'assets/pixart/imgs/enemies/chicken/chicken_hurt/1.png',
        'assets/pixart/imgs/enemies/chicken/chicken_hurt/2.png',
        'assets/pixart/imgs/enemies/chicken/chicken_hurt/3.png'
    ];
    explodeImages = [
        'assets/pixart/imgs/enemies/chicken/chicken_explode/1.png',
        'assets/pixart/imgs/enemies/chicken/chicken_explode/2.png',
        'assets/pixart/imgs/enemies/chicken/chicken_explode/3.png',
        'assets/pixart/imgs/enemies/chicken/chicken_explode/4.png',
        'assets/pixart/imgs/enemies/chicken/chicken_explode/5.png',
        'assets/pixart/imgs/enemies/chicken/chicken_explode/6.png'
    ];
    deadImages = [
        'assets/pixart/imgs/enemies/chicken/chicken_dead/1.png',
        'assets/pixart/imgs/enemies/chicken/chicken_dead/2.png',
        'assets/pixart/imgs/enemies/chicken/chicken_dead/3.png',
        'assets/pixart/imgs/enemies/chicken/chicken_dead/4.png'
    ];

    hp = 1;
    stompCount = 0;          // 1. Sprung: Schaden, 2. Sprung: besiegt
    isTakingHit = false;     // Hurt-Animation läuft
    isDying = false;         // Death-Animation läuft (nach 2. Sprung)
    isExploding = false;     // Explosions-Animation läuft (nach Chili-Treffer)
    isRemoveScheduled = false;
    platform = null;         // Plattform, auf der das Huhn patrouilliert (null = läuft am Boden nach links)
    alertImage = 'assets/pixart/imgs/enemies/chicken/alert.png';
    canCharge = false;       // nur ein Teil der Boden-Hühner stürmt los (siehe spawnRandom)
    chargeState = 'none';    // none | alert | charge
    chargeStartX = 0;
    nextChargeTime = 0;
    speedFactor = 1;
    world;                   // wird von World.setWorld gesetzt (Pepes Position)
    isPatrolling = false;    // läuft am Boden um patrolHomeX hin und her
    patrolHomeX = 0;
    isLeaping = false;       // springt gerade über ein patrouillierendes Huhn oder einen Kaktus
    leapSpeedX = 0;          // so weit pro Frame, dass es genau am freien Landeplatz aufkommt
    leapTargetX = 0;         // weiter fliegt es nicht (die Timer laufen nie ganz gleichmäßig)
    blockedSince = null;     // seit wann es hinter einem patrouillierenden Huhn ohne Landeplatz wartet
    isQueued = false;        // Vordermann ist zu nah: Huhn bleibt kurz stehen (wird von World über Chicken.updateQueue gesetzt)
    gapAhead = Infinity;     // Luft bis zum nächsten Huhn in Laufrichtung (ebenfalls von Chicken.updateQueue)
    gapBehind = Infinity;    // Luft zum Huhn auf der anderen Seite (für die Patrouille)

    offset = {
        top: 16,
        left: 6,
        right: 6,
        bottom: 0
    };

    /**
     * @param {number} x - Startposition
     * @param {number} speedFactor - Tempo-Faktor des Levels (1 = Grundtempo)
     */
    constructor(x, speedFactor = 1) {
        super().loadImage('assets/pixart/imgs/enemies/chicken/chicken_normal/1.png');

        this.positionX = x;

        this.loadImages(this.chickenImages);
        this.loadImages(this.hurtImages);
        this.loadImages(this.deadImages);
        this.loadImages(this.explodeImages);
        this.loadImages([this.alertImage]);
        this.speedFactor = speedFactor;
        this.speed = (0.15 + Math.random() * 0.5) * speedFactor;
        this.applyGravity();
        this.animate();
    }

    animate() {
        setStoppableInterval(() => {
            if (this.isTakingHit || this.isDefeated()) {
                this.stopCharge();
            } else if (this.platform) {
                this.patrol();
            } else {
                this.walkOrCharge();
            }
        }, 1000 / 60);
        setStoppableInterval(() => this.updateAnimation(), 1000 / 9);
    }

    walkOrCharge() {
        if (this.isLeaping) {
            this.updateLeap();
            return;
        }
        if (this.isPatrolling) {
            this.groundPatrol();
            return;
        }
        if (this.isWaitingForPlayer()) return;
        if (this.chargeState == 'none' && this.shouldStartCharge()) this.startAlert();
        if (this.chargeState == 'charge') {
            this.updateCharge();
        } else if (this.chargeState == 'none' && this.gapAhead - this.speed >= CHICKEN_FOLLOW_GAP) {
            this.moveLeft();
            this.gapAhead -= this.speed;
        }
    }

    // Schonfrist nach dem Spawn: Boden-Hühner bleiben stehen, nur Patrouillen laufen weiter in ihrem Revier
    isWaitingForPlayer() {
        return !this.platform && !this.isPatrolling && !this.world.canEnemiesAttack();
    }

    // Pepe steht am Boden vor dem Huhn (links) und ist nah genug
    shouldStartCharge() {
        if (!this.canCharge || !this.world || this.world.isWon || this.isQueued) return false;
        let character = this.world.character;
        if (character.isDead() || character.currentPlatform || new Date().getTime() < this.nextChargeTime) return false;
        let distance = this.getHitboxLeft() - (character.positionX + character.width - character.offset.right);
        return distance >= 0 && distance <= CHICKEN_CHARGE_TRIGGER;
    }

    startAlert() {
        this.chargeState = 'alert';
        setTimeout(() => {
            if (this.chargeState != 'alert') return;
            this.chargeState = 'charge';
            this.chargeStartX = this.positionX;
        }, CHICKEN_ALERT_TIME);
    }

    // stürmt nach links, bis die Strecke geschafft ist oder ein Huhn im Weg steht
    updateCharge() {
        let step = CHICKEN_CHARGE_SPEED * this.speedFactor;
        if (this.gapAhead - step < CHICKEN_FOLLOW_GAP || this.chargeStartX - this.positionX >= CHICKEN_CHARGE_DISTANCE) {
            this.stopCharge();
            return;
        }
        this.positionX -= step;
        this.gapAhead -= step;   // bis zur nächsten Abstandsprüfung selbst mitrechnen, sonst rennt es in den Vordermann
    }

    stopCharge() {
        if (this.chargeState == 'none') return;
        this.chargeState = 'none';
        this.nextChargeTime = new Date().getTime() + CHICKEN_CHARGE_COOLDOWN;
    }

    /**
     * Zeichnet während der Vorwarnung ein "!" über den Kopf (der Kopf ist links im Bild).
     * @param {CanvasRenderingContext2D} ctx
     */
    drawAlert(ctx) {
        if (this.chargeState != 'alert') return;
        ctx.drawImage(this.imageCache[this.alertImage], this.positionX + 13, this.positionY - 22, 24, 36);
    }

    /**
     * Hin und her um den Startpunkt (otherDirection = true: läuft nach rechts). Ist in Laufrichtung kein Platz,
     * dreht das Huhn um, sofern hinter ihm genug Platz ist (im Revier und bis zum nächsten Huhn), sonst wartet es.
     */
    groundPatrol() {
        let atLeftEdge = this.positionX <= this.patrolHomeX - CHICKEN_PATROL_RANGE;
        let atRightEdge = this.positionX >= this.patrolHomeX + CHICKEN_PATROL_RANGE;
        if (atLeftEdge) this.setPatrolDirection(true);
        if (atRightEdge) this.setPatrolDirection(false);
        let zoneBehind = this.otherDirection
            ? this.positionX - (this.patrolHomeX - CHICKEN_PATROL_RANGE)
            : this.patrolHomeX + CHICKEN_PATROL_RANGE - this.positionX;
        let roomBehind = Math.min(zoneBehind, this.gapBehind - CHICKEN_FOLLOW_GAP);
        if (this.gapAhead - this.speed < CHICKEN_FOLLOW_GAP && roomBehind >= CHICKEN_PATROL_MIN_ROOM) {
            this.setPatrolDirection(!this.otherDirection);
        }
        if (this.gapAhead - this.speed < CHICKEN_FOLLOW_GAP) return;   // auch nach dem Umdrehen kein Platz: warten (sonst zittert es am Reviersrand hin und her)
        if (this.otherDirection) {
            this.moveRight();
        } else {
            this.moveLeft();
        }
        this.gapAhead -= this.speed;
        this.gapBehind += this.speed;
    }

    // beim Umdrehen tauschen die beiden Abstände die Rolle
    setPatrolDirection(walksRight) {
        if (this.otherDirection == walksRight) return;
        this.otherDirection = walksRight;
        [this.gapAhead, this.gapBehind] = [this.gapBehind, this.gapAhead];
    }

    /**
     * @param {number} distance - Sprungweite in px bis zum freien Landeplatz
     * @param {number} [speedY] - Absprung nach oben (Vielfaches der Schwerkraft, sonst landet es neben der Bodenlinie)
     */
    startLeap(distance, speedY = CHICKEN_LEAP_SPEED_Y) {
        this.isLeaping = true;
        this.leapTargetX = this.positionX - distance;
        this.leapSpeedX = distance / (CHICKEN_LEAP_FRAMES * speedY / CHICKEN_LEAP_SPEED_Y);   // höher = länger in der Luft
        this.speedY = speedY;
        this.stopCharge();
    }

    // in der Luft nach links, gelandet ist es, sobald die Schwerkraft es wieder auf den Boden gesetzt hat
    updateLeap() {
        if (!this.isAboveGround() && this.speedY <= 0) {
            this.isLeaping = false;
            return;
        }
        this.positionX = Math.max(this.positionX - this.leapSpeedX, this.leapTargetX);
    }

    /**
     * Boden-Hühner laufen nicht ineinander: ist das nächste Huhn in Laufrichtung zu nah, wartet ein laufendes
     * Huhn, bis wieder CHICKEN_FOLLOW_GAP Luft ist, ein patrouillierendes dreht um. Steht ein patrouillierendes
     * Huhn im Weg, springt das laufende darüber (sonst käme es nie vorbei). Kakteen zählen wie ein Huhn im Weg:
     * laufende Hühner springen darüber, patrouillierende drehen um.
     * @param {MovableObjects[]} enemies - alle Gegner des Levels
     * @param {Cactus[]} [cacti] - Kakteen des Levels
     */
    static updateQueue(enemies, cacti = []) {
        let walkers = enemies
            .filter(enemy => enemy instanceof Chicken && !enemy.platform && !enemy.isDefeated() && !enemy.isLeaping)
            .sort((a, b) => a.positionX - b.positionX);
        walkers.forEach((chicken, i) => {
            let walksRight = chicken.isPatrolling && chicken.otherDirection;
            let neighbor = walksRight ? walkers[i + 1] : walkers[i - 1];
            let gapLeft = walkers[i - 1] ? chicken.getHitboxLeft() - walkers[i - 1].getHitboxRight() : Infinity;
            let gapRight = walkers[i + 1] ? walkers[i + 1].getHitboxLeft() - chicken.getHitboxRight() : Infinity;
            let cactusLeft = Cactus.findLeft(cacti, chicken.getHitboxLeft());
            let cactusRight = Cactus.findRight(cacti, chicken.getHitboxRight());
            let cactusAhead = walksRight ? cactusRight : cactusLeft;
            let chickenGap = walksRight ? gapRight : gapLeft;
            let cactusGap = Chicken.toCactusGap(cactusAhead);
            let gap = Math.min(chickenGap, cactusGap);
            chicken.gapAhead = gap;
            chicken.gapBehind = Math.min(walksRight ? gapLeft : gapRight, Chicken.toCactusGap(walksRight ? cactusLeft : cactusRight));
            chicken.isQueued = gap - Math.max(chicken.speed, 1) < CHICKEN_FOLLOW_GAP;   // gleiche Grenze, an der es auch stehen bleibt
            let isCactusFirst = cactusGap <= chickenGap;
            let isBehindPatroller = chicken.isQueued && !isCactusFirst && !chicken.isPatrolling && neighbor.isPatrolling && !chicken.isTakingHit;
            if (chicken.isWaitingForPlayer()) {
                chicken.blockedSince = null;   // während der Schonfrist springt es auch nicht in Pepes Richtung
            } else if (isCactusFirst && chicken.isQueued && !chicken.isPatrolling && !chicken.isTakingHit) {
                chicken.leapOverCactus(cactusAhead, walkers, cacti);
            } else if (isBehindPatroller) {
                chicken.leapOrWait(neighbor, walkers, cacti);
            } else {
                chicken.blockedSince = null;
            }
        });
    }

    /**
     * Springt über das patrouillierende Huhn. Ist kein Landeplatz frei, wartet es; dauert das zu lange,
     * gibt das patrouillierende Huhn auf und läuft vorneweg nach links (so hängt nie ein Huhn fest).
     * @param {Chicken} patroller
     * @param {Chicken[]} walkers - alle Boden-Hühner
     * @param {Cactus[]} cacti - dort landet es nicht
     */
    leapOrWait(patroller, walkers, cacti) {
        let distance = this.findLeapDistance(patroller.getHitboxLeft(), walkers, cacti, { canCrossCactus: false });
        if (distance) {
            this.blockedSince = null;
            this.startLeap(distance);
            return;
        }
        let now = new Date().getTime();
        if (this.blockedSince === null) this.blockedSince = now;
        if (now - this.blockedSince > CHICKEN_PATROL_GIVE_UP) {
            patroller.isPatrolling = false;
            patroller.otherDirection = false;
            this.blockedSince = null;
        }
    }

    /**
     * Ein Kaktus zählt wie ein Huhn im Weg, nur mit mehr Abstand: so stehen Hühner davor nie zu nah zum Absprung.
     * @param {{cactus: Cactus, gap: number}|null} found - Ergebnis von Cactus.findLeft/findRight
     * @returns {number} Luft wie zu einem Huhn (Infinity ohne Kaktus)
     */
    static toCactusGap(found) {
        return found ? found.gap - (CHICKEN_CACTUS_LEAP_GAP - CHICKEN_FOLLOW_GAP) : Infinity;
    }

    /**
     * Springt über den Kaktus und landet mit gleichem Abstand dahinter (so streift der Bogen ihn nicht).
     * Ist dort kein Platz, wartet es vor dem Kaktus, bis die Hühner davor weitergelaufen sind.
     * @param {{cactus: Cactus, gap: number}} ahead - Kaktus vor dem Huhn und die Luft bis dorthin
     * @param {Chicken[]} walkers - alle Boden-Hühner
     * @param {Cactus[]} cacti
     */
    leapOverCactus(ahead, walkers, cacti) {
        let landingGap = Math.max(ahead.gap, CHICKEN_LEAP_MARGIN);
        let distance = this.findLeapDistance(ahead.cactus.getHitboxLeft(), walkers, cacti, { landingGap: landingGap, margin: CHICKEN_CACTUS_LANDING_MARGIN });
        let speedY = distance ? this.findCactusLeapSpeed(distance, ahead) : null;
        if (speedY) {
            this.blockedSince = null;
            this.startLeap(distance, speedY);
            return;
        }
        let now = new Date().getTime();
        if (this.blockedSince === null) this.blockedSince = now;
        if (now - this.blockedSince > CHICKEN_PATROL_GIVE_UP) {
            this.stopPatrolsBehind(ahead.cactus, walkers);
            this.blockedSince = null;
        }
    }

    /**
     * Wählt den niedrigsten Sprung, dessen Bogen den Kaktus nicht streift (je weiter der Sprung, desto steiler muss er sein).
     * @param {number} distance - Sprungweite in px
     * @param {{cactus: Cactus, gap: number}} ahead - Kaktus und die Luft bis dorthin
     * @returns {number|null} Absprung nach oben, null wenn selbst der höchste Sprung den Kaktus streift
     */
    findCactusLeapSpeed(distance, ahead) {
        let width = this.getHitboxRight() - this.getHitboxLeft();
        let overlapEnd = ahead.gap + ahead.cactus.getHitboxRight() - ahead.cactus.getHitboxLeft() + width;
        let cactusHeight = this.positionY + this.height - ahead.cactus.getHitboxTop();
        for (let speedY = CHICKEN_CACTUS_LEAP_SPEED_Y; speedY <= CHICKEN_CACTUS_LEAP_MAX_SPEED_Y; speedY += this.acceleration) {
            if (this.leapClears(distance, speedY, ahead.gap, overlapEnd, cactusHeight)) return speedY;
        }
        return null;
    }

    /**
     * Rechnet den Sprung Schwerkraft-Schritt für Schritt nach (wie applyGravity, 25 pro Sekunde).
     * @param {number} distance - Sprungweite
     * @param {number} speedY - Absprung nach oben
     * @param {number} overlapStart - ab dieser Strecke ist das Huhn waagerecht über dem Kaktus ...
     * @param {number} overlapEnd - ... bis zu dieser
     * @param {number} cactusHeight - so hoch muss es dabei mindestens sein
     * @returns {boolean} true, wenn es in jedem Schritt über dem Kaktus hoch genug ist
     */
    leapClears(distance, speedY, overlapStart, overlapEnd, cactusHeight) {
        let steps = 2 * speedY / this.acceleration;
        let height = 0;
        let rise = speedY;
        for (let step = 1; step <= steps; step++) {
            let nextHeight = height + rise;
            let isOverCactus = step / steps * distance > overlapStart && (step - 1) / steps * distance < overlapEnd;
            if (isOverCactus && Math.min(height, nextHeight) < cactusHeight) return false;
            height = nextHeight;
            rise -= this.acceleration;
        }
        return true;
    }

    /**
     * Patrouillen hinter dem Kaktus belegen den Landeplatz: sie geben auf und laufen nach links weiter.
     * @param {Cactus} cactus
     * @param {Chicken[]} walkers - alle Boden-Hühner
     */
    stopPatrolsBehind(cactus, walkers) {
        walkers.forEach(other => {
            let isInLandingZone = other.getHitboxRight() <= cactus.getHitboxLeft() && other.getHitboxLeft() >= this.getHitboxLeft() - CHICKEN_LEAP_MAX_DISTANCE;
            if (other.isPatrolling && isInLandingZone) {
                other.isPatrolling = false;
                other.otherDirection = false;
            }
        });
    }

    /**
     * Sucht links hinter dem Hindernis den ersten freien Landeplatz (notfalls hinter mehreren Hühnern).
     * @param {number} obstacleLeft - linke Kante des Huhns oder Kaktus, über das gesprungen wird
     * @param {Chicken[]} walkers - alle Boden-Hühner
     * @param {Cactus[]} [cacti] - dort landet es nicht
     * @param {Object} [options]
     * @param {number} [options.landingGap] - so viel Luft bleibt mindestens zwischen Hindernis und Landeplatz
     * @param {number} [options.margin] - so viel Luft bleibt am Landeplatz zu anderen Hühnern
     * @param {boolean} [options.canCrossCactus] - false beim Sprung über ein Huhn: der flache Bogen würde einen Kaktus dahinter streifen
     * @returns {number|null} Sprungweite in px, null wenn bis CHICKEN_LEAP_MAX_DISTANCE nichts frei ist
     */
    findLeapDistance(obstacleLeft, walkers, cacti = [], { landingGap = CHICKEN_LEAP_MARGIN, margin = CHICKEN_LEAP_MARGIN, canCrossCactus = true } = {}) {
        let width = this.getHitboxRight() - this.getHitboxLeft();
        let minDistance = this.getHitboxLeft() - (obstacleLeft - landingGap - width);
        for (let distance = minDistance; distance <= CHICKEN_LEAP_MAX_DISTANCE; distance += 10) {
            let landLeft = this.getHitboxLeft() - distance;
            let landRight = landLeft + width;
            if (!canCrossCactus && Cactus.touchesAny(cacti, landLeft, this.getHitboxLeft(), CHICKEN_LEAP_MARGIN)) return null;
            let isFree = walkers.every(other => other == this ||
                other.getHitboxRight() + margin < landLeft || other.getHitboxLeft() > landRight + margin);
            if (isFree && !Cactus.touchesAny(cacti, landLeft, landRight, CHICKEN_LEAP_MARGIN)) return distance;
        }
        return null;
    }

    startPatrol() {
        this.isPatrolling = true;
        this.patrolHomeX = this.positionX;
        this.otherDirection = Math.random() < 0.5;
    }

    getHitboxLeft() {
        return this.positionX + this.offset.left;
    }

    getHitboxRight() {
        return this.positionX + this.width - this.offset.right;
    }

    /**
     * Setzt das Huhn auf eine Plattform: dort läuft es hin und her und dreht an der Kante um.
     * @param {Platform} platform
     * @param {number} x - Startposition auf der Plattform
     */
    placeOnPlatform(platform, x) {
        this.platform = platform;
        this.positionX = x;
        this.positionY = platform.positionY - this.height + CHICKEN_PLATFORM_SINK;
        this.speedY = 0;
    }

    // auf einer Plattform wirkt keine Schwerkraft
    isAboveGround() {
        return this.platform ? false : super.isAboveGround();
    }

    // otherDirection = true: läuft nach rechts (Bild gespiegelt)
    patrol() {
        let left = this.positionX + this.offset.left;
        let right = this.positionX + this.width - this.offset.right;
        if (left <= this.platform.positionX) this.otherDirection = true;
        if (right >= this.platform.positionX + this.platform.width) this.otherDirection = false;
        if (this.otherDirection) {
            this.moveRight();
        } else {
            this.moveLeft();
        }
    }

    updateAnimation() {
        if (this.isExploding) {
            this.playOnce(this.explodeImages, () => this.hp = 0);
        } else if (this.isDying) {
            this.playOnce(this.deadImages, () => this.scheduleRemove());
        } else if (this.isTakingHit) {
            this.playOnce(this.hurtImages, () => this.isTakingHit = false);
        } else if (this.chargeState == 'alert' || this.isWaitingForPlayer()) {
            this.img = this.imageCache[this.chickenImages[0]];   // bleibt stehen
        } else {
            this.playAnimation(this.chickenImages);
            if (this.chargeState == 'charge') this.playAnimation(this.chickenImages);   // doppelt so schnelle Schritte
        }
    }

    // auch während der Hurt-Animation: so kann der Character nach dem Abprallen direkt ein 2. Mal landen
    canBeStompedBy(character) {
        return !this.isDefeated() && character.isFallingOn(this);
    }

    // während Hurt-, Death- und Explosions-Animation verletzt das Huhn nicht
    isHarmless() {
        return this.isTakingHit || this.isDefeated();
    }

    isDefeated() {
        return this.isDying || this.isExploding;
    }

    // Character springt auf das Huhn: 1. Mal Schaden, 2. Mal besiegt
    stomp() {
        this.stompCount++;
        if (this.stompCount >= 2) {
            this.die();
        } else {
            this.isTakingHit = true;
            this.onceFrame = 0;
        }
    }

    // Chili-Treffer: Huhn explodiert
    hit() {
        if (this.isDefeated()) return;
        this.isExploding = true;
        this.isTakingHit = false;
        this.onceFrame = 0;
    }

    die() {
        if (this.isDefeated()) return;
        this.isDying = true;
        this.isTakingHit = false;
        this.onceFrame = 0;
    }

    // letzter Death-Frame bleibt kurz liegen, danach wird das Huhn entfernt
    scheduleRemove() {
        if (this.isRemoveScheduled) return;
        this.isRemoveScheduled = true;
        setTimeout(() => this.hp = 0, 500);
    }

    /**
     * Verteilt Boden-Hühner zufällig, aber mit Mindestabstand CHICKEN_SPAWN_GAP (reicht der Platz nicht, entsprechend enger).
     * @param {number} amount - Anzahl
     * @param {number} minX - frühester Spawn
     * @param {number} maxX - spätester Spawn
     * @param {number} speedFactor - Tempo-Faktor des Levels
     * @returns {Chicken[]}
     */
    static spawnRandom(amount, minX, maxX, speedFactor = 1) {
        if (amount <= 0) return [];
        let gap = Math.min(CHICKEN_SPAWN_GAP, (maxX - minX) / amount);
        let freeSpace = (maxX - minX) - (amount - 1) * gap;
        let offsets = Array.from({ length: amount }, () => Math.random() * freeSpace).sort((a, b) => a - b);
        return offsets.map((offset, i) => {
            let chicken = new Chicken(minX + offset + i * gap, speedFactor);
            let role = Math.random();
            chicken.canCharge = role < CHICKEN_CHARGER_SHARE;
            if (!chicken.canCharge && role < CHICKEN_CHARGER_SHARE + CHICKEN_PATROL_SHARE) chicken.startPatrol();
            return chicken;
        });
    }

    /**
     * Nach dem Verschieben aus den Kakteen (Cactus.moveOutOfCacti) können Hühner aufeinander stehen:
     * schiebt jedes so weit nach rechts, dass zum Vordermann CHICKEN_FOLLOW_GAP Luft bleibt (und nie in einen Kaktus).
     * @param {MovableObjects[]} enemies - Boden-Gegner (Küken werden übersprungen)
     * @param {Cactus[]} cacti
     */
    static keepApart(enemies, cacti) {
        let chickens = enemies.filter(enemy => enemy instanceof Chicken && !enemy.platform).sort((a, b) => a.positionX - b.positionX);
        for (let i = 1; i < chickens.length; i++) {
            let shift = chickens[i - 1].getHitboxRight() + CHICKEN_FOLLOW_GAP - chickens[i].getHitboxLeft();
            if (shift <= 0) continue;
            chickens[i].positionX += shift;
            chickens[i].patrolHomeX += shift;
            Cactus.moveOutOfCacti([chickens[i]], cacti);
        }
    }

    /**
     * Je ein Huhn auf zufällig gewählten Plattformen, an zufälliger Stelle.
     * @param {Platform[]} platforms
     * @param {number} amount - höchstens so viele (eins pro Plattform)
     * @param {number} speedFactor - Tempo-Faktor des Levels
     * @returns {Chicken[]} Instanzen der aufrufenden Klasse (z. B. HunterChicken.spawnOnPlatforms)
     */
    static spawnOnPlatforms(platforms, amount, speedFactor = 1) {
        let chosen = [...platforms].sort(() => Math.random() - 0.5).slice(0, amount);
        return chosen.map(platform => {
            let chicken = new this(0, speedFactor);
            let x = platform.positionX + Math.random() * Math.max(platform.width - chicken.width, 0);
            chicken.placeOnPlatform(platform, x);
            chicken.otherDirection = Math.random() < 0.5;
            return chicken;
        });
    }

}
