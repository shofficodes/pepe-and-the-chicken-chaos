/** Lädt alle Sounds aus SOUNDS einmal und spielt sie mit den Einstellungen aus dem Optionsmenü ab. */
class SoundManager {
  audios = {};
  /** Sounds, die beim Pausieren liefen und danach weiterlaufen */
  pausedAudios = [];

  /** Legt für jeden Sound ein Audio-Element an. */
  constructor() {
    Object.keys(SOUNDS).forEach(name => (this.audios[name] = this.createAudio(SOUNDS[name])));
  }

  /**
   * Erstellt das Audio-Element zu einem Sound.
   * @param {{file: string, loop: boolean}} sound - Eintrag aus SOUNDS
   * @returns {HTMLAudioElement} das geladene Audio-Element
   */
  createAudio(sound) {
    let audio = new Audio(AUDIO_FOLDER + sound.file);
    audio.preload = 'auto';
    audio.loop = !!sound.loop;
    return audio;
  }

  /**
   * Spielt einen Sound von vorne ab.
   * @param {string} name - Schlüssel aus SOUNDS
   */
  play(name) {
    let audio = this.audios[name];
    audio.currentTime = 0;
    this.startAudio(audio);
  }

  /**
   * Startet ein Audio-Element. Vor dem ersten Klick blockiert der Browser Töne, das soll keinen Fehler auslösen.
   * @param {HTMLAudioElement} audio - das Audio-Element
   */
  startAudio(audio) {
    audio.play().catch(() => {});
  }

  /**
   * Beendet einen Sound und spult ihn zurück.
   * @param {string} name - Schlüssel aus SOUNDS
   */
  stop(name) {
    let audio = this.audios[name];
    audio.pause();
    audio.currentTime = 0;
    this.pausedAudios = this.pausedAudios.filter(paused => paused != audio);
  }

  /** Beendet alle Sounds außer der Musik. */
  stopEffects() {
    Object.keys(this.audios).forEach(name => name != 'music' && this.stop(name));
  }

  /**
   * Startet die Musik bei der ersten Eingabe. iOS gibt jedes Audio-Element einzeln frei,
   * deshalb werden die Effekte dabei neu geladen und dürfen danach auch ohne Eingabe spielen.
   * @returns {Promise<void>} erfüllt, sobald die Musik läuft, abgelehnt, wenn der Browser sie noch blockiert
   */
  unlock() {
    Object.keys(this.audios).forEach(name => name != 'music' && this.audios[name].load());
    return this.audios.music.play();
  }

  /** Hält alle laufenden Sounds an. */
  pause() {
    let playing = Object.values(this.audios).filter(audio => !audio.paused);
    playing.forEach(audio => audio.pause());
    this.pausedAudios.push(...playing);
  }

  /** Setzt die Sounds fort, die beim Pausieren liefen. */
  resume() {
    this.pausedAudios.forEach(audio => this.startAudio(audio));
    this.pausedAudios = [];
  }

  /**
   * Übernimmt Lautstärke und Stummschaltung. iOS ignoriert volume, deshalb schaltet ein Regler auf 0 den Ton ganz ab.
   * @param {{musicVolume: number, soundVolume: number, isMuted: boolean}} settings - Einstellungen aus dem Speicher
   */
  applySettings(settings) {
    Object.entries(SOUNDS).forEach(([name, sound]) => {
      let percent = settings[sound.setting || 'soundVolume'];
      this.audios[name].volume = (sound.volume * percent) / FULL_VOLUME_PERCENT;
      this.audios[name].muted = settings.isMuted || percent == 0;
    });
  }
}
