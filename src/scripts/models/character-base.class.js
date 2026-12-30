/** Bilder, Werte und Skin von Pepe. */
class CharacterBase extends MovableObjects {
  characterImgs = [
    'assets/pixart/imgs/character/walk/walk_1.png',
    'assets/pixart/imgs/character/walk/walk_2.png',
    'assets/pixart/imgs/character/walk/walk_3.png',
    'assets/pixart/imgs/character/walk/walk_4.png',
    'assets/pixart/imgs/character/walk/walk_5.png',
    'assets/pixart/imgs/character/walk/walk_6.png'
  ];
  characterImgsJump = [
    'assets/pixart/imgs/character/jump/jump_1.png',
    'assets/pixart/imgs/character/jump/jump_2.png',
    'assets/pixart/imgs/character/jump/jump_3.png',
    'assets/pixart/imgs/character/jump/jump_4.png',
    'assets/pixart/imgs/character/jump/jump_5.png',
    'assets/pixart/imgs/character/jump/jump_6.png'
  ];
  /** Frames doppelt, damit das Stehen ruhiger wirkt als das Laufen: atmen, blinzeln, umschauen */
  characterImgsIdle = [
    'assets/pixart/imgs/character/idle/idle_1.png',
    'assets/pixart/imgs/character/idle/idle_1.png',
    'assets/pixart/imgs/character/idle/idle_2.png',
    'assets/pixart/imgs/character/idle/idle_2.png',
    'assets/pixart/imgs/character/idle/idle_3.png',
    'assets/pixart/imgs/character/idle/idle_3.png',
    'assets/pixart/imgs/character/idle/idle_4.png',
    'assets/pixart/imgs/character/idle/idle_3.png',
    'assets/pixart/imgs/character/idle/idle_1.png',
    'assets/pixart/imgs/character/idle/idle_1.png',
    'assets/pixart/imgs/character/idle/idle_2.png',
    'assets/pixart/imgs/character/idle/idle_2.png',
    'assets/pixart/imgs/character/idle/idle_5.png',
    'assets/pixart/imgs/character/idle/idle_5.png',
    'assets/pixart/imgs/character/idle/idle_6.png',
    'assets/pixart/imgs/character/idle/idle_6.png'
  ];
  /** gähnen, Augen zu, Kopf sackt ab (jeder Frame doppelt = langsamer) */
  characterImgsFallAsleep = [
    'assets/pixart/imgs/character/sleep/fall_asleep_1.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_1.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_2.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_2.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_3.png',
    'assets/pixart/imgs/character/sleep/fall_asleep_3.png'
  ];
  /** schlafen mit aufsteigenden Zs (jeder Frame dreifach = ruhiges Atmen) */
  characterImgsSleep = [
    'assets/pixart/imgs/character/sleep/sleep_1.png',
    'assets/pixart/imgs/character/sleep/sleep_1.png',
    'assets/pixart/imgs/character/sleep/sleep_1.png',
    'assets/pixart/imgs/character/sleep/sleep_2.png',
    'assets/pixart/imgs/character/sleep/sleep_2.png',
    'assets/pixart/imgs/character/sleep/sleep_2.png',
    'assets/pixart/imgs/character/sleep/sleep_3.png',
    'assets/pixart/imgs/character/sleep/sleep_3.png',
    'assets/pixart/imgs/character/sleep/sleep_3.png',
    'assets/pixart/imgs/character/sleep/sleep_4.png',
    'assets/pixart/imgs/character/sleep/sleep_4.png',
    'assets/pixart/imgs/character/sleep/sleep_4.png'
  ];
  characterImgsHurt = [
    'assets/pixart/imgs/character/hurt/hurt_1.png',
    'assets/pixart/imgs/character/hurt/hurt_2.png',
    'assets/pixart/imgs/character/hurt/hurt_3.png'
  ];
  characterImgsDead = [
    'assets/pixart/imgs/character/dead/dead_1.png',
    'assets/pixart/imgs/character/dead/dead_2.png',
    'assets/pixart/imgs/character/dead/dead_3.png',
    'assets/pixart/imgs/character/dead/dead_4.png',
    'assets/pixart/imgs/character/dead/dead_5.png'
  ];
  world;
  /** positionY auf dem Boden, bei größerem Pepe entsprechend höher */
  groundY = CHARACTER_GROUND_Y;
  jumpSpeed = 30;
  /** Plattform, auf der er zuletzt gelandet ist */
  currentPlatform = null;
  /** Plattform, von der aus er schon in der Luft weitergesprungen ist */
  boostPlatform = null;
  speed = 5;
  deadFrame = 0;
  chiliAmmo = 3;
  maxChiliAmmo = 5;
  coins = 0;
  hasMasterCoin = false;
  /** letzte Eingabe oder letzter Treffer */
  lastActionTime = new Date().getTime();
  /** Einschlaf-Animation ist durch, jetzt läuft die Schlafschleife */
  hasFallenAsleep = false;
  /** aktueller Rückstoß, negativ = nach links; solange er läuft, gibt es keine Steuerung */
  knockbackSpeedX = 0;
  /** Richtung des letzten Rückstoßes (-1 links, 1 rechts) */
  knockbackDirection = 0;
  /** Zeitpunkt des letzten Rückstoßes */
  knockbackTime = 0;
  offset = {
    top: 9,
    left: 22,
    right: 19,
    bottom: 3
  };


  /**
   * Stellt alle Animationen auf den im Shop ausgewählten Skin um. Muss vor dem Laden der Bilder laufen.
   * @param {object} character - Eintrag aus SHOP_CHARACTERS
   */
  applySkin(character) {
    const toSkin = path => skinAsset(path, character);
    this.characterImgs = this.characterImgs.map(toSkin);
    this.characterImgsJump = this.characterImgsJump.map(toSkin);
    this.characterImgsIdle = this.characterImgsIdle.map(toSkin);
    this.characterImgsFallAsleep = this.characterImgsFallAsleep.map(toSkin);
    this.characterImgsSleep = this.characterImgsSleep.map(toSkin);
    this.characterImgsHurt = this.characterImgsHurt.map(toSkin);
    this.characterImgsDead = this.characterImgsDead.map(toSkin);
  }


  /** Lädt die Bilder aller Animationen vor. */
  loadAnimations() {
    this.loadImages(this.characterImgs);
    this.loadImages(this.characterImgsJump);
    this.loadImages(this.characterImgsIdle);
    this.loadImages(this.characterImgsFallAsleep);
    this.loadImages(this.characterImgsSleep);
    this.loadImages(this.characterImgsHurt);
    this.loadImages(this.characterImgsDead);
  }


  /**
   * Vergrößert Pepe samt Hitbox, wenn der Grafikstil es vorsieht (getCharacterScale).
   * Die Unterkante bleibt auf der Bodenlinie, darum wandert groundY nach oben.
   */
  applyStyleScale() {
    const scale = getCharacterScale();
    if (scale === 1) return;
    this.offset.top = CHARACTER_OFFSET_TOPS[currentTextureStyle] ?? this.offset.top;
    const bottomY = this.groundY + this.height;
    this.width *= scale;
    this.height *= scale;
    for (const side of Object.keys(this.offset)) {
      this.offset[side] *= scale;
    }
    this.groundY = bottomY - this.height;
    this.positionY = this.groundY;
  }


  /**
   * Gleicht den leeren Rand unter der Figur aus (CHARACTER_IMAGE_DROPS), damit sie den Boden berührt.
   * @returns {number} Abstand in px
   */
  getImageDrop() {
    const drops = CHARACTER_IMAGE_DROPS[currentTextureStyle];
    if (!drops) return 0;
    const file = this.img.src.split('/').pop();
    return (drops.frames[file] ?? drops.normal) * this.height;
  }


  /**
   * @returns {boolean} true, wenn der Spieler gerade etwas tut (laufen, springen, werfen) oder Pepe getroffen wird
   */
  isActive() {
    const keyboard = this.world.keyboard;
    return keyboard.left || keyboard.right || keyboard.up || keyboard.space || keyboard.d || this.isHurt();
  }


  /**
   * Merkt sich die Zeit; schläft Pepe gerade, wacht er auf und die Einschlaf-Animation beginnt beim nächsten Mal von vorn.
   */
  wakeUp() {
    this.lastActionTime = new Date().getTime();
    if (this.hasFallenAsleep) soundManager.stop('snore');
    this.hasFallenAsleep = false;
    this.onceFrame = 0;
  }


  /**
   * Prüft, ob Pepe lange genug nichts gemacht hat, um einzuschlafen.
   * @returns {boolean} true, wenn er schläft
   */
  isSleeping() {
    return new Date().getTime() - this.lastActionTime > CHARACTER_SLEEP_DELAY;
  }


  /** Erst einmal einschlafen, danach in der Schlafschleife bleiben. Nach dem Sieg schläft Pepe ohne Schnarchen. */
  playSleepAnimation() {
    if (this.hasFallenAsleep) {
      this.playAnimation(this.characterImgsSleep);
    } else {
      this.playOnce(this.characterImgsFallAsleep, () => {
        this.hasFallenAsleep = true;
        this.currentImage = 0;
        if (!this.world.isWon) soundManager.play('snore');
      });
    }
  }


  /**
   * Prüft, ob alle Bilder der Todesanimation gezeigt wurden.
   * @returns {boolean} true am Ende der Animation
   */
  isDeadAnimationFinished() {
    return this.deadFrame >= this.characterImgsDead.length;
  }


  /** Zeigt das nächste Bild der Todesanimation, das letzte bleibt stehen. */
  playDeadAnimation() {
    if (this.deadFrame < this.characterImgsDead.length) {
      this.img = this.imageCache[this.characterImgsDead[this.deadFrame]];
      this.deadFrame++;
    }
  }
}
