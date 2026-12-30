/** Bilder, Zustand und Lage des Endbosses. */
class EndbossBase extends MovableObjects {
  height = 250;
  /** Frames sind 320x256 px, gleiches Seitenverhältnis wie 250x250 bei 256x256 */
  width = 312;
  positionY = 200;
  hp = ENDBOSS_HP;
  /** idle | alert | walk | return | attack | throw | jump | hurt | dead */
  state = 'idle';
  /** Startpunkt (linke Kante der Hitbox), hierhin kehrt er zurück */
  homeX;
  /** wird von der World gesetzt, damit der Endboss den Character sieht */
  world;
  offset = {
    top: 0,
    /** 8 px wie bisher + 47 px leerer Rand links im Frame */
    left: 55,
    /** leerer Rand rechts im Frame */
    right: 16,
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
  /** wütender Blick: einmal komplett, danach Rotwerden und Dampf (Frames 2-4) noch einmal */
  alertImages = [
    'assets/pixart/imgs/enemies/endboss/alert/1.png',
    'assets/pixart/imgs/enemies/endboss/alert/2.png',
    'assets/pixart/imgs/enemies/endboss/alert/3.png',
    'assets/pixart/imgs/enemies/endboss/alert/4.png',
    'assets/pixart/imgs/enemies/endboss/alert/2.png',
    'assets/pixart/imgs/enemies/endboss/alert/3.png',
    'assets/pixart/imgs/enemies/endboss/alert/4.png'
  ];
  /** zweimal hintereinander: so lange (ca. 0,7 s) ist er nach einem Treffer unverwundbar */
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
  /** ausholen (1-2), losstürmen (3), hacken (4-5), aufrichten (6) */
  attackImages = [
    'assets/pixart/imgs/enemies/endboss/attack/1.png',
    'assets/pixart/imgs/enemies/endboss/attack/2.png',
    'assets/pixart/imgs/enemies/endboss/attack/3.png',
    'assets/pixart/imgs/enemies/endboss/attack/4.png',
    'assets/pixart/imgs/enemies/endboss/attack/5.png',
    'assets/pixart/imgs/enemies/endboss/attack/6.png'
  ];
  lastAttackTime = 0;
  /** pro Angriff trifft der Hacker höchstens einmal */
  hasPecked = false;
  /** aufplustern (1), zurücklehnen (2-3), Ei rausschleudern (4-5), aufrichten (6) */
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
  /** in die Knie gehen: Vorwarnung vor dem Sprungangriff */
  jumpCrouchImages = ['assets/pixart/imgs/enemies/endboss/jump/1.png', 'assets/pixart/imgs/enemies/endboss/jump/2.png'];
  /** beim Ausweichen nur kurz, sonst ist die Chili schon da */
  dodgeCrouchImages = ['assets/pixart/imgs/enemies/endboss/jump/2.png'];
  /** steigen, oben mit angezogenen Krallen, fallen */
  jumpAirImages = [
    'assets/pixart/imgs/enemies/endboss/jump/3.png',
    'assets/pixart/imgs/enemies/endboss/jump/4.png',
    'assets/pixart/imgs/enemies/endboss/jump/5.png'
  ];
  /** Landung mit Staubwolke */
  jumpLandImages = ['assets/pixart/imgs/enemies/endboss/jump/6.png', 'assets/pixart/imgs/enemies/endboss/jump/6.png'];
  /** crouch | air | land */
  jumpPhase = 'crouch';
  /** attack (auf den Character) | dodge (nach hinten weg) */
  jumpType = 'attack';
  /** positiv = nach vorne, negativ = nach hinten */
  jumpSpeedX = 0;
  /** Mitte des Characters beim Absprung: weiter fliegt der Angriff nicht */
  jumpTargetX = 0;
  lastJumpTime = 0;
  /** für jede Chili wird nur einmal gewürfelt, ob er ausweicht */
  checkedChilis = [];
  /** Werte des aktuellen Kapitels (ENDBOSS_CHAPTER_SETTINGS), im Finale verstärkt */
  settings;


  /** Lädt die Bilder aller Animationen vor. */
  loadAnimations() {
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
  }


  /**
   * Wechselt den Zustand und startet dessen Animation von vorne.
   * @param {string} state - neuer Zustand, z. B. 'alert' oder 'walk'
   */
  setState(state) {
    if (this.state === state) return;
    this.state = state;
    this.onceFrame = 0;
    this.currentImage = 0;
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


  /**
   * Liefert die Mitte der Hitbox auf der x-Achse.
   * @param {MovableObjects} object - Character oder Endboss
   * @returns {number} x-Position der Hitbox-Mitte
   */
  getCenterX(object) {
    const hitboxWidth = object.width - object.offset.left - object.offset.right;
    return object.positionX + object.offset.left + hitboxWidth / 2;
  }


  /**
   * Abstand zwischen der Vorderkante des Endbosses und der Hitbox des Characters (negativ = überlappen).
   * @returns {number} Abstand in Pixeln
   */
  getGapToCharacter() {
    const character = this.world.character;
    const characterLeft = character.positionX + character.offset.left;
    const characterRight = character.positionX + character.width - character.offset.right;
    const bodyRight = this.positionX + this.width - this.offset.right;
    return this.otherDirection ? characterLeft - bodyRight : this.getBodyLeft() - characterRight;
  }


  /**
   * Dreht den Endboss nach rechts oder links. Das Bild wird gespiegelt, deshalb tauschen auch
   * die Ränder links/rechts, und die Position wird so verschoben, dass das Huhn an seinem Platz bleibt.
   * @param {boolean} right - true: schaut nach rechts, false: schaut nach links
   */
  faceRight(right) {
    if (this.otherDirection === right) return;
    const { left, right: rightEdge } = this.offset;
    this.positionX += left - rightEdge;
    this.offset.left = rightEdge;
    this.offset.right = left;
    this.otherDirection = right;
  }


  /** Nicht aus dem Revier laufen. */
  stayInTerritory() {
    this.positionX += Math.max(0, this.getTerritoryLeft() - this.getBodyLeft());
    this.positionX -= Math.max(0, this.getBodyLeft() - (this.homeX + ENDBOSS_TERRITORY_BACK));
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
   * Prüft, ob der Character nah genug ist, dass der Endboss ihn bemerkt.
   * @returns {boolean} true, wenn der Character in Sichtweite ist
   */
  seesCharacter() {
    if (!this.world) return false;
    const distance = this.positionX + this.offset.left - this.world.character.positionX;
    return distance < ENDBOSS_SIGHT_DISTANCE;
  }


  /**
   * Prüft, ob der Kampf läuft: sobald er den Character bemerkt hat, bis er wieder ruhig am Startpunkt steht.
   * @returns {boolean} true während des Kampfs
   */
  isFighting() {
    return this.state !== 'idle';
  }


  /**
   * Prüft, ob er gerade nicht getroffen werden kann (auf dem Rückweg, während der Hurt-Animation und im Tod).
   * @returns {boolean} true, wenn Treffer nichts bewirken
   */
  isInvulnerable() {
    return this.state === 'return' || this.state === 'hurt' || this.state === 'dead';
  }


  /**
   * Prüft, ob eine Berührung verletzt. In der Luft zählt nur die Landung, nicht die Berührung.
   * @returns {boolean} true, wenn er nicht verletzt
   */
  isHarmless() {
    const isInAir = this.state === 'jump' && this.jumpPhase === 'air';
    return this.isInvulnerable() || isInAir;
  }


  /**
   * @returns {number} Leben in Prozent für die Statusbar (im Tod 0, obwohl hp erst nach der Animation auf 0 geht)
   */
  getHealthPercentage() {
    return this.state === 'dead' ? 0 : (this.hp / ENDBOSS_HP) * STATUS_BAR_FULL;
  }
}
