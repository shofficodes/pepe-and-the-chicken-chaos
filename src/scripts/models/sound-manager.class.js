/** Lädt alle Sounds aus SOUNDS passend zum Grafikstil und spielt sie mit den Einstellungen aus dem Optionsmenü ab. */
class SoundManager {
  audios = {};
  /** Sounds, die beim Pausieren liefen und danach weiterlaufen */
  pausedAudios = [];
  /** Ordner der geladenen Sounds */
  folder = '';


  /** Legt für jeden Sound ein Audio-Element an, die Dateien lädt loadStyle. */
  constructor() {
    for (const name of Object.keys(SOUNDS)) {
      this.audios[name] = this.createAudio(SOUNDS[name]);
    }
  }


  /**
   * Erstellt das Audio-Element zu einem Sound.
   * @param {{loop: boolean}} sound - Eintrag aus SOUNDS
   * @returns {HTMLAudioElement} Audio-Element, noch ohne Datei
   */
  createAudio(sound) {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop = !!sound.loop;
    return audio;
  }


  /**
   * Lädt die Sounds des Grafikstils, falls sie noch nicht geladen sind. Läuft die Musik gerade, spielt die neue weiter.
   * @param {string} style - Grafikstil, z. B. sharkie
   */
  loadStyle(style) {
    const folder = STYLE_AUDIO_FOLDERS[style] || DEFAULT_AUDIO_FOLDER;
    if (folder === this.folder) return;
    const isMusicPlaying = !this.audios.music.paused;
    this.folder = folder;
    for (const name of Object.keys(SOUNDS)) {
      this.audios[name].src = folder + SOUNDS[name].file;
    }
    if (isMusicPlaying) this.play('music');
  }


  /**
   * Spielt einen Sound von vorne ab.
   * @param {string} name - Schlüssel aus SOUNDS
   */
  play(name) {
    const audio = this.audios[name];
    audio.onended = null;
    audio.currentTime = 0;
    this.startAudio(audio);
  }


  /**
   * Spielt einen Sound, sobald ein anderer zu Ende ist. Läuft der andere nicht, startet er sofort.
   * @param {string} name - Schlüssel aus SOUNDS
   * @param {string} previousName - Sound, auf den gewartet wird
   */
  playAfter(name, previousName) {
    const previous = this.audios[previousName];
    if (previous.paused) {
      this.play(name);
    } else {
      previous.onended = () => this.play(name);
    }
  }


  /** Startet die Musik von vorne, falls sie nicht schon läuft. */
  playMusic() {
    if (this.audios.music.paused) this.play('music');
  }


  /**
   * Startet ein Audio-Element. Vor dem ersten Klick blockiert der Browser Töne, das soll keinen Fehler auslösen.
   * @param {HTMLAudioElement} audio - das Audio-Element
   */
  startAudio(audio) {
    audio.play().catch(() => {});
  }


  /**
   * Beendet einen Sound und spult ihn zurück. Ein Sound, der auf sein Ende wartet (playAfter), startet dann nicht mehr.
   * @param {string} name - Schlüssel aus SOUNDS
   */
  stop(name) {
    const audio = this.audios[name];
    audio.onended = null;
    audio.pause();
    audio.currentTime = 0;
    this.pausedAudios = this.pausedAudios.filter(paused => paused !== audio);
  }


  /** Beendet alle Sounds außer der Musik. */
  stopEffects() {
    for (const name of Object.keys(this.audios)) {
      if (name !== 'music') this.stop(name);
    }
  }


  /**
   * Startet die Musik bei der ersten Eingabe. iOS gibt jedes Audio-Element einzeln frei,
   * deshalb werden die Effekte dabei neu geladen und dürfen danach auch ohne Eingabe spielen.
   * @returns {Promise<void>} erfüllt, sobald die Musik läuft, abgelehnt, wenn der Browser sie noch blockiert
   */
  unlock() {
    for (const name of Object.keys(this.audios)) {
      if (name !== 'music') this.audios[name].load();
    }
    return this.audios.music.play();
  }


  /** Hält alle laufenden Sounds an. */
  pause() {
    const playing = Object.values(this.audios).filter(audio => !audio.paused);
    for (const audio of playing) {
      audio.pause();
    }
    this.pausedAudios.push(...playing);
  }


  /** Setzt die Sounds fort, die beim Pausieren liefen. */
  resume() {
    for (const audio of this.pausedAudios) {
      this.startAudio(audio);
    }
    this.pausedAudios = [];
  }


  /**
   * Übernimmt Grafikstil, Lautstärke und Stummschaltung. iOS ignoriert volume, deshalb schaltet ein Regler auf 0
   * den Ton ganz ab.
   * @param {Object} settings - Einstellungen wie in DEFAULT_SETTINGS
   */
  applySettings(settings) {
    this.loadStyle(settings.textureStyle);
    for (const [name, sound] of Object.entries(SOUNDS)) {
      const percent = settings[sound.setting || 'soundVolume'];
      this.audios[name].volume = (sound.volume * percent) / FULL_VOLUME_PERCENT;
      this.audios[name].muted = settings.isMuted || percent === 0;
    }
  }
}
