const ENDBOSS_HP = 5;                // so viele Chili-Treffer braucht der Endboss (in jedem Kapitel, passend zur Statusbar)

// Werte, die pro Kapitel steigen (Index 0 = Kapitel 1). Pepe hat 100 Leben, Gegnerkontakt kostet 10.
const ENDBOSS_CHAPTER_SETTINGS = [
    { walkSpeed: 1.5, attackCooldown: 1500, throwCooldown: 2500, jumpCooldown: 4000, dodgeChance: 0.5, peckDamage: 25, eggDamage: 15, jumpDamage: 30 },   // Die Wüste
    { walkSpeed: 2,   attackCooldown: 1250, throwCooldown: 2000, jumpCooldown: 3200, dodgeChance: 0.6, peckDamage: 30, eggDamage: 20, jumpDamage: 35 },   // Die Hügel
    { walkSpeed: 2.5, attackCooldown: 1000, throwCooldown: 1600, jumpCooldown: 2600, dodgeChance: 0.7, peckDamage: 35, eggDamage: 25, jumpDamage: 40 }    // Der Mond
];
// Finale: im letzten Level eines Kapitels ist der Boss spürbar härter (HP bleiben 5, passend zur Statusbar)
const ENDBOSS_FINALE_BOOST = 1.3;          // schneller, mehr Schaden, kürzere Pausen
const ENDBOSS_FINALE_DODGE_BONUS = 0.15;   // weicht öfter aus
const ENDBOSS_MAX_DODGE_CHANCE = 0.9;      // nie unbesiegbar
const ENDBOSS_FRAME_PADDING = 47;    // leerer Rand links im Frame (Platz für Ausfallschritte), wird beim Platzieren ausgeglichen
const ENDBOSS_RETURN_SPEED = 8;      // schneller als Pepe: er kann den Boss auf dem Rückweg nicht einholen
const ENDBOSS_TERRITORY = 720 * 1.5; // Revier: 1,5 Canvasbreiten links vom Startpunkt
const ENDBOSS_TERRITORY_BACK = 150;  // so weit darf er beim Ausweichen hinter seinen Startpunkt springen
const ENDBOSS_ATTACK_RANGE = 120;    // ab diesem Abstand (Hitbox-Kante zu Hitbox-Kante) greift er an
const ENDBOSS_CHARGE_SPEED = 6;      // Ansturm während der Angriffs-Frames 3-5
const ENDBOSS_PECK_REACH = 45;       // der Kopf schnellt beim Hacken so weit über die Hitbox hinaus
const ENDBOSS_STOP_GAP = 20;         // so dicht läuft er an den Character heran und wartet dann auf den nächsten Angriff
const ENDBOSS_THROW_RANGE = 450;     // auf mittlere Distanz (zwischen Angriffs- und Wurfreichweite) wirft er Eier
const ENDBOSS_EGG_RELEASE_FRAME = 5; // in diesem Wurf-Frame verlässt das Ei den Schnabel
const ENDBOSS_GROUND_Y = 200;        // positionY, wenn er auf dem Boden steht
const ENDBOSS_JUMP_SPEED = 14;       // Absprunggeschwindigkeit nach oben (ca. 160 px Sprunghöhe, ca. 0,8 s in der Luft)
const ENDBOSS_GRAVITY = 0.6;
const ENDBOSS_JUMP_MIN_RANGE = 150;  // Mindestabstand für den Sprungangriff: er landet höchstens auf dem Character, nie dahinter, und man kann nicht unter ihm durchlaufen
const ENDBOSS_JUMP_RANGE = 350;      // weiter weg springt er nicht
const ENDBOSS_JUMP_MAX_SPEED_X = 9;  // schneller fliegt er nicht nach vorne, auch wenn der Character weiter weg steht
const ENDBOSS_DODGE_DISTANCE = 150;  // so nah muss eine Chili sein, damit er ausweicht (aus nächster Nähe trifft sie trotzdem)
const ENDBOSS_DODGE_SPEED_X = 6;     // beim Ausweichen springt er nach hinten weg, damit die Chili samt Splash vor ihm landet
const ENDBOSS_DODGE_COOLDOWN = 3000; // Pause nach einem Sprung, bevor er wieder ausweicht
const ENDBOSS_CORPSE_TIME = 1000;    // so lange bleibt der letzte Tod-Frame liegen, dann kommt der Sieg
const ENDBOSS_SIGHT_DISTANCE = 420;  // so nah muss der Character kommen, damit der Endboss ihn bemerkt (Abstand Character bis Schnabel)

class Endboss extends MovableObjects {
    height = 250;
    width = 312;          // Frames sind 320x256 px, gleiches Seitenverhältnis wie 250x250 bei 256x256

    positionY = 200;
    hp = ENDBOSS_HP;
    state = 'idle';       // idle | alert | walk | return | attack | throw | jump | hurt | dead
    homeX;                // Startpunkt (linke Kante der Hitbox), hierhin kehrt er zurück
    world;                // wird von der World gesetzt, damit der Endboss den Character sieht

    offset = {
        top: 0,
        left: 55,         // 8 px wie bisher + 47 px leerer Rand links im Frame
        right: 16,        // leerer Rand rechts im Frame
        bottom: 0
    };

    walkImages = [
        'assets/pixart/imgs/enemies/endboss/walk/1.png',
        'assets/pixart/imgs/enemies/endboss/walk/2.png',
        'assets/pixart/imgs/enemies/endboss/walk/3.png',
        'assets/pixart/imgs/enemies/endboss/walk/4.png',
        'assets/pixart/imgs/enemies/endboss/walk/5.png',
        'assets/pixart/imgs/enemies/endboss/walk/6.png'
    ];

    // wütender Blick: einmal komplett, danach Rotwerden und Dampf (Frames 2-4) noch einmal
    alertImages = [
        'assets/pixart/imgs/enemies/endboss/alert/1.png',
        'assets/pixart/imgs/enemies/endboss/alert/2.png',
        'assets/pixart/imgs/enemies/endboss/alert/3.png',
        'assets/pixart/imgs/enemies/endboss/alert/4.png',
        'assets/pixart/imgs/enemies/endboss/alert/2.png',
        'assets/pixart/imgs/enemies/endboss/alert/3.png',
        'assets/pixart/imgs/enemies/endboss/alert/4.png'
    ];

    // zweimal hintereinander: so lange (ca. 0,7 s) ist er nach einem Treffer unverwundbar
    hurtImages = [
        'assets/pixart/imgs/enemies/endboss/hurt/1.png',
        'assets/pixart/imgs/enemies/endboss/hurt/2.png',
        'assets/pixart/imgs/enemies/endboss/hurt/3.png',
        'assets/pixart/imgs/enemies/endboss/hurt/1.png',
        'assets/pixart/imgs/enemies/endboss/hurt/2.png',
        'assets/pixart/imgs/enemies/endboss/hurt/3.png'
    ];

    deadImages = [
        'assets/pixart/imgs/enemies/endboss/dead/1.png',
        'assets/pixart/imgs/enemies/endboss/dead/2.png',
        'assets/pixart/imgs/enemies/endboss/dead/3.png',
        'assets/pixart/imgs/enemies/endboss/dead/4.png',
        'assets/pixart/imgs/enemies/endboss/dead/5.png'
    ];
    isRemoveScheduled = false;

    // ausholen (1-2), losstürmen (3), hacken (4-5), aufrichten (6)
    attackImages = [
        'assets/pixart/imgs/enemies/endboss/attack/1.png',
        'assets/pixart/imgs/enemies/endboss/attack/2.png',
        'assets/pixart/imgs/enemies/endboss/attack/3.png',
        'assets/pixart/imgs/enemies/endboss/attack/4.png',
        'assets/pixart/imgs/enemies/endboss/attack/5.png',
        'assets/pixart/imgs/enemies/endboss/attack/6.png'
    ];
    lastAttackTime = 0;
    hasPecked = false;    // pro Angriff trifft der Hacker höchstens einmal

    // aufplustern (1), zurücklehnen (2-3), Ei rausschleudern (4-5), aufrichten (6)
    throwImages = [
        'assets/pixart/imgs/enemies/endboss/throw/1.png',
        'assets/pixart/imgs/enemies/endboss/throw/2.png',
        'assets/pixart/imgs/enemies/endboss/throw/3.png',
        'assets/pixart/imgs/enemies/endboss/throw/4.png',
        'assets/pixart/imgs/enemies/endboss/throw/5.png',
        'assets/pixart/imgs/enemies/endboss/throw/6.png'
    ];
    lastThrowTime = 0;
    hasThrownEgg = false;

    jumpCrouchImages = [                    // in die Knie gehen: Vorwarnung vor dem Sprungangriff
        'assets/pixart/imgs/enemies/endboss/jump/1.png',
        'assets/pixart/imgs/enemies/endboss/jump/2.png'
    ];
    dodgeCrouchImages = [                   // beim Ausweichen nur kurz, sonst ist die Chili schon da
        'assets/pixart/imgs/enemies/endboss/jump/2.png'
    ];
    jumpAirImages = [                       // steigen, oben mit angezogenen Krallen, fallen
        'assets/pixart/imgs/enemies/endboss/jump/3.png',
        'assets/pixart/imgs/enemies/endboss/jump/4.png',
        'assets/pixart/imgs/enemies/endboss/jump/5.png'
    ];
    jumpLandImages = [                      // Landung mit Staubwolke
        'assets/pixart/imgs/enemies/endboss/jump/6.png',
        'assets/pixart/imgs/enemies/endboss/jump/6.png'
    ];
    jumpPhase = 'crouch';                   // crouch | air | land
    jumpType = 'attack';                    // attack (auf den Character) | dodge (nach hinten weg)
    jumpSpeedX = 0;                         // positiv = nach vorne, negativ = nach hinten
    jumpTargetX = 0;                        // Mitte des Characters beim Absprung: weiter fliegt der Angriff nicht
    lastJumpTime = 0;
    checkedChilis = [];                     // für jede Chili wird nur einmal gewürfelt, ob er ausweicht

    settings;               // Werte des aktuellen Kapitels (ENDBOSS_CHAPTER_SETTINGS), im Finale verstärkt

    /**
     * Verstärkt die Kapitelwerte für den Boss im letzten Level des Kapitels.
     * @param {Object} settings - Werte aus ENDBOSS_CHAPTER_SETTINGS
     * @returns {Object} neue, verstärkte Werte (das Original bleibt unverändert)
     */
    static boostForFinale(settings) {
        let boost = ENDBOSS_FINALE_BOOST;
        return {
            walkSpeed: settings.walkSpeed * boost,
            attackCooldown: Math.round(settings.attackCooldown / boost),
            throwCooldown: Math.round(settings.throwCooldown / boost),
            jumpCooldown: Math.round(settings.jumpCooldown / boost),
            dodgeChance: Math.min(settings.dodgeChance + ENDBOSS_FINALE_DODGE_BONUS, ENDBOSS_MAX_DODGE_CHANCE),
            peckDamage: Math.round(settings.peckDamage * boost),
            eggDamage: Math.round(settings.eggDamage * boost),
            jumpDamage: Math.round(settings.jumpDamage * boost)
        };
    }

    /**
     * Passt Lauftempo und Pausen an die Schwierigkeit an (Schaden regelt World über den Schadensfaktor).
     * @param {Object} settings - Kapitelwerte, ggf. schon fürs Finale verstärkt
     * @param {number} speedFactor - Tempo-Faktor der Schwierigkeit (1 = Normal)
     * @returns {Object} neue Werte (das Original bleibt unverändert)
     */
    static scaleForDifficulty(settings, speedFactor) {
        return {
            ...settings,
            walkSpeed: settings.walkSpeed * speedFactor,
            attackCooldown: Math.round(settings.attackCooldown / speedFactor),
            throwCooldown: Math.round(settings.throwCooldown / speedFactor),
            jumpCooldown: Math.round(settings.jumpCooldown / speedFactor)
        };
    }

    /**
     * @param {number} x - Startposition (linke Kante der Hitbox)
     * @param {number} chapterIndex - Kapitel ab 0, bestimmt Tempo, Pausen und Schaden
     * @param {boolean} isFinale - letztes Level des Kapitels: Boss wird verstärkt
     * @param {number} [speedFactor] - Tempo-Faktor der Schwierigkeit (1 = Normal)
     */
    constructor(x, chapterIndex = 0, isFinale = false, speedFactor = 1) {
        super().loadImage(this.walkImages[0]);
        let chapterSettings = ENDBOSS_CHAPTER_SETTINGS[chapterIndex];
        let settings = isFinale ? Endboss.boostForFinale(chapterSettings) : chapterSettings;
        this.settings = Endboss.scaleForDifficulty(settings, speedFactor);
        this.positionX = x - ENDBOSS_FRAME_PADDING;
        this.homeX = this.getBodyLeft();
        this.loadImages(this.walkImages);
        this.loadImages(this.alertImages);
        this.loadImages(this.hurtImages);
        this.loadImages(this.deadImages);
        this.loadImages(this.attackImages);
        this.loadImages(this.throwImages);
        this.loadImages(this.jumpCrouchImages);
        this.loadImages(this.dodgeCrouchImages);
        this.loadImages(this.jumpAirImages);
        this.loadImages(this.jumpLandImages);
        this.animate();
    }

    animate() {
        setStoppableInterval(() => this.updateBehavior(), 1000 / 60);
        setStoppableInterval(() => this.updateAnimation(), 1000 / 9);
    }

    /**
     * Entscheidet, was der Endboss als Nächstes tut.
     */
    updateBehavior() {
        if (this.state != 'jump' && this.positionY < ENDBOSS_GROUND_Y) {
            this.fall();   // z. B. im Sprung getroffen: fällt während Hurt/Tod zu Boden
        }
        if (this.state == 'idle' && this.seesCharacter()) {
            this.setState('alert');
        } else if (this.state == 'walk') {
            this.walkTowardsCharacter();
        } else if (this.state == 'return') {
            this.returnHome();
        } else if (this.state == 'attack') {
            this.updateAttack();
        } else if (this.state == 'throw') {
            this.updateThrow();
        } else if (this.state == 'jump') {
            this.updateJump();
        }
    }

    /**
     * Prüft, ob der Character auf mittlerer Distanz ist und die Abklingzeit des Sprungangriffs vorbei ist.
     * @returns {boolean} true, wenn der Endboss auf den Character springen soll
     */
    canJumpAttack() {
        let isCooledDown = new Date().getTime() - this.lastJumpTime > this.settings.jumpCooldown;
        let gap = this.getGapToCharacter();
        return isCooledDown && !this.world.character.isDead() && gap >= ENDBOSS_JUMP_MIN_RANGE && gap < ENDBOSS_JUMP_RANGE;
    }

    /**
     * Weicht einer fliegenden Chili mit einem Sprung nach hinten aus (nicht immer, mit Abklingzeit).
     * @returns {boolean} true, wenn der Endboss ausweichen soll
     */
    canDodge() {
        let isCooledDown = new Date().getTime() - this.lastJumpTime > ENDBOSS_DODGE_COOLDOWN;
        let chili = this.world.thrownObjects.find(c => this.isChiliIncoming(c) && !this.checkedChilis.includes(c));
        if (!chili || !isCooledDown) return false;
        this.checkedChilis.push(chili);
        return Math.random() < this.settings.dodgeChance;
    }

    /**
     * @param {ThrowableObject} chili - eine geworfene Chili
     * @returns {boolean} true, wenn sie fliegt, auf den Endboss zukommt und nah genug ist
     */
    isChiliIncoming(chili) {
        let chiliX = chili.positionX + chili.width / 2;
        let distance = this.getCenterX(this) - chiliX;
        let isMovingTowards = chili.otherDirection ? distance < 0 : distance > 0;
        let gap = Math.abs(distance) - (this.width - this.offset.left - this.offset.right) / 2;
        return chili.isFlying && isMovingTowards && gap < ENDBOSS_DODGE_DISTANCE;
    }

    /**
     * @param {string} type - 'attack' (auf den Character) oder 'dodge' (nach hinten weg)
     */
    startJump(type) {
        this.jumpType = type;
        this.jumpPhase = 'crouch';
        this.setState('jump');
    }

    // nach dem In-die-Knie-Gehen: abspringen, beim Angriff gezielt auf die Stelle, an der der Character gerade steht
    launch() {
        this.jumpPhase = 'air';
        this.speedY = ENDBOSS_JUMP_SPEED;
        this.jumpSpeedX = -ENDBOSS_DODGE_SPEED_X;
        this.jumpTargetX = this.getCenterX(this.world.character);
        this.lastJumpTime = new Date().getTime();
    }

    /**
     * Lenkt den Sprungangriff in jedem Frame: Er landet mit der Vorderkante auf der Stelle, an der der Character
     * beim Absprung stand. Läuft der Character auf ihn zu (unter ihm durch), korrigiert er nach hinten.
     * Weglaufen funktioniert also, Unterlaufen nicht.
     * @returns {number} Pixel pro Frame, positiv = nach vorne
     */
    getJumpSpeedX() {
        let direction = this.otherDirection ? 1 : -1;
        let characterX = this.getCenterX(this.world.character);
        let targetX = direction * characterX < direction * this.jumpTargetX ? characterX : this.jumpTargetX;
        let frontX = this.otherDirection ? this.positionX + this.width - this.offset.right : this.getBodyLeft();
        let speedX = direction * (targetX - frontX) / this.getFramesUntilLanding();
        return Math.max(-ENDBOSS_JUMP_MAX_SPEED_X, Math.min(speedX, ENDBOSS_JUMP_MAX_SPEED_X));
    }

    /**
     * @returns {number} Frames bis zur Landung (aus Höhe, Geschwindigkeit und Schwerkraft)
     */
    getFramesUntilLanding() {
        let height = ENDBOSS_GROUND_Y - this.positionY;
        return Math.max(1, (this.speedY + Math.sqrt(this.speedY ** 2 + 2 * ENDBOSS_GRAVITY * height)) / ENDBOSS_GRAVITY);
    }

    // Flug: steigt, fällt und fliegt dabei nach vorne (Angriff) oder nach hinten (Ausweichen); beim Aufkommen beginnt die Landung
    updateJump() {
        if (this.jumpPhase != 'air') return;
        if (this.jumpType == 'attack') this.jumpSpeedX = this.getJumpSpeedX();
        this.positionX += this.otherDirection ? this.jumpSpeedX : -this.jumpSpeedX;
        this.stayInTerritory();
        if (this.fall()) {
            this.land();
        }
    }

    // Landung nach einem Angriff: steht der Character am Boden unter ihm, wird er zerquetscht (springt er rechtzeitig, passiert nichts)
    land() {
        this.jumpPhase = 'land';
        this.onceFrame = 0;
        let character = this.world.character;
        if (this.jumpType == 'attack' && !character.isAboveGround() && character.isColliding(this)) {
            this.world.hurtCharacter(this.settings.jumpDamage, this);
        }
    }

    /**
     * Schwerkraft für den Endboss (er steht höher als die anderen Objekte, deshalb eigene Bodenhöhe).
     * @returns {boolean} true, wenn er in diesem Frame auf dem Boden aufkommt
     */
    fall() {
        this.positionY -= this.speedY;
        this.speedY -= ENDBOSS_GRAVITY;
        if (this.positionY < ENDBOSS_GROUND_Y) return false;
        this.positionY = ENDBOSS_GROUND_Y;
        this.speedY = 0;
        return true;
    }

    /**
     * Wählt das Sprungbild passend zur Phase und zur Flugrichtung (steigen, oben, fallen).
     */
    playJumpAnimation() {
        if (this.jumpPhase == 'crouch') {
            let crouchImages = this.jumpType == 'attack' ? this.jumpCrouchImages : this.dodgeCrouchImages;
            this.playOnce(crouchImages, () => this.launch());
        } else if (this.jumpPhase == 'land') {
            this.playOnce(this.jumpLandImages, () => this.setState('walk'));
        } else {
            let index = this.speedY > 4 ? 0 : this.speedY < -4 ? 2 : 1;
            this.img = this.imageCache[this.jumpAirImages[index]];
        }
    }

    /**
     * Prüft, ob der Character auf Wurfdistanz ist (zu weit für einen Angriff) und die Abklingzeit vorbei ist.
     * @returns {boolean} true, wenn der Endboss ein Ei werfen soll
     */
    canThrow() {
        let isCooledDown = new Date().getTime() - this.lastThrowTime > this.settings.throwCooldown;
        let gap = this.getGapToCharacter();
        return isCooledDown && !this.world.character.isDead() && gap >= ENDBOSS_ATTACK_RANGE && gap < ENDBOSS_THROW_RANGE;
    }

    startThrow() {
        this.hasThrownEgg = false;
        this.setState('throw');
    }

    // im Release-Frame fliegt das Ei los, gezielt auf die Stelle, an der der Character gerade steht
    updateThrow() {
        if (this.onceFrame >= ENDBOSS_EGG_RELEASE_FRAME && !this.hasThrownEgg) {
            this.hasThrownEgg = true;
            this.world.eggs.push(this.createEgg());
        }
    }

    /**
     * Erzeugt ein Ei vor dem Schnabel.
     * @returns {Egg} das geworfene Ei
     */
    createEgg() {
        let eggWidth = 56;
        let headForward = 40;                    // im Release-Frame ragt der Kopf so weit über die Hitbox hinaus
        let beakY = this.positionY + 85;
        let bodyRight = this.positionX + this.width - this.offset.right;
        let x = this.otherDirection ? bodyRight + headForward - eggWidth / 2 : this.getBodyLeft() - headForward - eggWidth / 2;
        return new Egg(x, beakY, this.getCenterX(this.world.character), this.settings.eggDamage);
    }

    finishThrow() {
        this.lastThrowTime = new Date().getTime();
        this.setState('walk');
    }

    /**
     * Prüft, ob der Character nah genug für einen Angriff ist und die Abklingzeit vorbei ist.
     * @returns {boolean} true, wenn der Endboss angreifen soll
     */
    canAttack() {
        let isCooledDown = new Date().getTime() - this.lastAttackTime > this.settings.attackCooldown;
        return isCooledDown && !this.world.character.isDead() && this.getGapToCharacter() < ENDBOSS_ATTACK_RANGE;
    }

    startAttack() {
        this.hasPecked = false;
        this.setState('attack');
    }

    /**
     * Während der Angriffs-Frames 3-5 stürmt er nach vorne, in den Frames 4-5 trifft der Hacker.
     * onceFrame ist die Nummer des gerade gezeigten Frames.
     */
    updateAttack() {
        if (this.onceFrame >= 3 && this.onceFrame <= 5 && this.getGapToCharacter() > ENDBOSS_CHARGE_SPEED) {   // bremst kurz vor dem Character, statt hindurchzulaufen
            this.speed = ENDBOSS_CHARGE_SPEED;
            this.otherDirection ? this.moveRight() : this.moveLeft();
            this.stayInTerritory();
        }
        if (this.onceFrame >= 4 && this.onceFrame <= 5 && !this.hasPecked && this.getGapToCharacter() < ENDBOSS_PECK_REACH) {
            this.hasPecked = true;
            this.world.hurtCharacter(this.settings.peckDamage, this);
        }
    }

    finishAttack() {
        this.lastAttackTime = new Date().getTime();
        this.setState('walk');
    }

    /**
     * Abstand zwischen der Vorderkante des Endbosses und der Hitbox des Characters (negativ = überlappen).
     * @returns {number} Abstand in Pixeln
     */
    getGapToCharacter() {
        let character = this.world.character;
        let characterLeft = character.positionX + character.offset.left;
        let characterRight = character.positionX + character.width - character.offset.right;
        let bodyRight = this.positionX + this.width - this.offset.right;
        return this.otherDirection ? characterLeft - bodyRight : this.getBodyLeft() - characterRight;
    }

    // nicht aus dem Revier laufen
    stayInTerritory() {
        this.positionX += Math.max(0, this.getTerritoryLeft() - this.getBodyLeft());
        this.positionX -= Math.max(0, this.getBodyLeft() - (this.homeX + ENDBOSS_TERRITORY_BACK));
    }

    /**
     * Dreht sich zum Character und läuft auf ihn zu, bis er direkt vor ihm steht. Ist er nah genug, greift er an.
     * Verlässt der Character das Revier, kehrt der Endboss zum Startpunkt zurück.
     */
    walkTowardsCharacter() {
        if (this.getCenterX(this.world.character) < this.getTerritoryLeft()) {
            this.setState('return');
            return;
        }
        let distance = this.getCenterX(this.world.character) - this.getCenterX(this);
        this.faceRight(distance > 0);
        if (this.getGapToCharacter() < 0) {
            this.backOff(distance);
            return;
        }
        if (this.canDodge()) {
            this.startJump('dodge');
            return;
        }
        if (this.canAttack()) {
            this.startAttack();
            return;
        }
        if (this.canJumpAttack()) {
            this.startJump('attack');
            return;
        }
        if (this.canThrow()) {
            this.startThrow();
            return;
        }
        if (this.getGapToCharacter() < ENDBOSS_STOP_GAP) return;
        this.speed = this.settings.walkSpeed;
        distance > 0 ? this.moveRight() : this.moveLeft();
        this.stayInTerritory();
    }

    /**
     * Steht er im Character (z. B. nach einem Sprungangriff), weicht er schnell zurück, damit kein Dauerschaden entsteht.
     * @param {number} distance - Abstand der Mittelpunkte, positiv = Character steht rechts
     */
    backOff(distance) {
        this.speed = ENDBOSS_CHARGE_SPEED;
        distance > 0 ? this.moveLeft() : this.moveRight();
        this.stayInTerritory();
    }

    /**
     * Läuft schnell zum Startpunkt zurück. Dort schaut er wieder nach links und wartet,
     * bis der Character erneut in Sichtweite kommt.
     */
    returnHome() {
        let distance = this.homeX - this.getBodyLeft();
        this.faceRight(distance > 0);
        if (Math.abs(distance) <= ENDBOSS_RETURN_SPEED) {
            this.positionX += distance;
            this.faceRight(false);
            this.setState('idle');
            return;
        }
        this.speed = ENDBOSS_RETURN_SPEED;
        distance > 0 ? this.moveRight() : this.moveLeft();
    }

    /**
     * @returns {number} linke Kante der Hitbox
     */
    getBodyLeft() {
        return this.positionX + this.offset.left;
    }

    /**
     * @returns {number} linke Grenze des Reviers, weiter läuft der Endboss nicht
     */
    getTerritoryLeft() {
        return this.homeX - ENDBOSS_TERRITORY;
    }

    // sobald er den Character bemerkt hat, bis er wieder ruhig am Startpunkt steht
    isFighting() {
        return this.state != 'idle';
    }

    /**
     * @returns {number} Leben in Prozent für die Statusbar (im Tod 0, obwohl hp erst nach der Animation auf 0 geht)
     */
    getHealthPercentage() {
        return this.state == 'dead' ? 0 : this.hp / ENDBOSS_HP * 100;
    }

    // auf dem Rückweg, während der Hurt-Animation und im Tod kann er nicht getroffen werden
    isInvulnerable() {
        return this.state == 'return' || this.state == 'hurt' || this.state == 'dead';
    }

    // dann verletzt er auch nicht; in der Luft zählt nur die Landung, nicht die Berührung
    isHarmless() {
        let isInAir = this.state == 'jump' && this.jumpPhase == 'air';
        return this.isInvulnerable() || isInAir;
    }

    /**
     * Chili-Treffer: zieht Leben ab und spielt die Hurt-Animation. Der letzte Treffer startet
     * die Tod-Animation; hp wird erst danach 0, damit er bis zum Ende sichtbar bleibt.
     * @param {number} damage - abgezogene Lebenspunkte
     */
    hit(damage) {
        if (this.isInvulnerable()) return;
        if (this.hp - damage <= 0) {
            this.setState('dead');
            return;
        }
        super.hit(damage);
        this.setState('hurt');
    }

    // letzter Tod-Frame bleibt kurz liegen, danach wird der Endboss entfernt und der Sieg ausgelöst
    scheduleRemove() {
        if (this.isRemoveScheduled) return;
        this.isRemoveScheduled = true;
        setTimeout(() => this.hp = 0, ENDBOSS_CORPSE_TIME);
    }

    /**
     * Liefert die Mitte der Hitbox auf der x-Achse.
     * @param {MovableObjects} object - Character oder Endboss
     * @returns {number} x-Position der Hitbox-Mitte
     */
    getCenterX(object) {
        let hitboxWidth = object.width - object.offset.left - object.offset.right;
        return object.positionX + object.offset.left + hitboxWidth / 2;
    }

    /**
     * Dreht den Endboss nach rechts oder links. Das Bild wird gespiegelt, deshalb tauschen auch
     * die Ränder links/rechts, und die Position wird so verschoben, dass das Huhn an seinem Platz bleibt.
     * @param {boolean} right - true: schaut nach rechts, false: schaut nach links
     */
    faceRight(right) {
        if (this.otherDirection == right) return;
        let { left, right: rightEdge } = this.offset;
        this.positionX += left - rightEdge;
        this.offset.left = rightEdge;
        this.offset.right = left;
        this.otherDirection = right;
    }

    /**
     * Prüft, ob der Character nah genug ist, dass der Endboss ihn bemerkt.
     * @returns {boolean} true, wenn der Character in Sichtweite ist
     */
    seesCharacter() {
        if (!this.world) return false;
        let distance = this.positionX + this.offset.left - this.world.character.positionX;
        return distance < ENDBOSS_SIGHT_DISTANCE;
    }

    /**
     * Zeigt die Animation zum aktuellen Zustand. Weitere Zustände kommen Schritt für Schritt dazu.
     */
    updateAnimation() {
        if (this.state == 'dead') {
            this.playOnce(this.deadImages, () => this.scheduleRemove());
        } else if (this.state == 'alert') {
            this.playOnce(this.alertImages, () => this.setState('walk'));
        } else if (this.state == 'attack') {
            this.playOnce(this.attackImages, () => this.finishAttack());
        } else if (this.state == 'throw') {
            this.playOnce(this.throwImages, () => this.finishThrow());
        } else if (this.state == 'jump') {
            this.playJumpAnimation();
        } else if (this.state == 'hurt') {
            this.playOnce(this.hurtImages, () => this.setState('walk'));
        } else if (this.state == 'walk' || this.state == 'return') {
            this.playAnimation(this.walkImages);
        } else {
            this.img = this.imageCache[this.walkImages[0]];   // idle: steht still
        }
    }

    /**
     * Wechselt den Zustand und startet dessen Animation von vorne.
     * @param {string} state - neuer Zustand, z. B. 'alert' oder 'walk'
     */
    setState(state) {
        if (this.state == state) return;
        this.state = state;
        this.onceFrame = 0;
        this.currentImage = 0;
    }
}
