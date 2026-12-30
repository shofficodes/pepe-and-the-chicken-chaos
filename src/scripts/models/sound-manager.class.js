/** Sounds for all texture styles without an entry in STYLE_AUDIO_FOLDERS. */
const DEFAULT_AUDIO_FOLDER = 'assets/pixart/audio/';
/** Texture styles with their own sounds, the folder contains all files from SOUNDS. */
const STYLE_AUDIO_FOLDERS = { sharkie: 'assets/sharkie/audio/' };
/** The sliders in the options menu go from 0 to 100, the volume in the browser from 0 to 1. */
const FULL_VOLUME_PERCENT = 100;

/**
 * All sounds: file = file in the sound folder, volume = base volume from 0 to 1, setting = matching slider (default:
 * soundVolume), loop = plays endlessly.
 */
const SOUNDS = {
  music: { file: 'game_music.mp3', volume: 0.5, setting: 'musicVolume', loop: true },
  jump: { file: 'jump.mp3', volume: 0.6 },
  hurt: { file: 'hurt.mp3', volume: 0.9 },
  dead: { file: 'dead.mp3', volume: 1 },
  snore: { file: 'snore.mp3', volume: 0.35, loop: true },
  coin: { file: 'coin.mp3', volume: 0.7 },
  throw: { file: 'throw.mp3', volume: 0.7 },
  splash: { file: 'splash.mp3', volume: 0.7 },
  chickenHit: { file: 'chicken_hit.mp3', volume: 0.8 },
  chickHit: { file: 'chick_hit.mp3', volume: 0.7 },
  vultureHit: { file: 'vulture_hit.mp3', volume: 0.8 },
  endbossAlert: { file: 'endboss_alert.mp3', volume: 1 },
  endbossHurt: { file: 'endboss_hurt.mp3', volume: 0.9 },
  endbossDead: { file: 'endboss_dead.mp3', volume: 1 },
  win: { file: 'win.mp3', volume: 0.9 },
  gameOver: { file: 'game_over.mp3', volume: 0.9 }
};


/** Loads all sounds from SOUNDS for the texture style and plays them with the settings of the options menu. */
class SoundManager {
  audios = {};
  /** Sounds that were playing when the game was paused and continue afterwards. */
  pausedAudios = [];
  /** Folder of the loaded sounds. */
  folder = '';


  /** Creates an audio element for every sound, loadStyle loads the files. */
  constructor() {
    for (const name of Object.keys(SOUNDS)) {
      this.audios[name] = this.createAudio(SOUNDS[name]);
    }
  }


  /**
   * Creates the audio element of a sound.
   * @param {{loop: boolean}} sound - The entry from SOUNDS.
   * @returns {HTMLAudioElement} The audio element, still without a file.
   */
  createAudio(sound) {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop = !!sound.loop;
    return audio;
  }


  /**
   * Loads the sounds of the texture style if they are not loaded yet. If music is playing, the new music continues.
   * @param {string} style - The texture style, e.g. sharkie.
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
   * Plays a sound from the beginning.
   * @param {string} name - The key from SOUNDS.
   */
  play(name) {
    const audio = this.audios[name];
    audio.onended = null;
    audio.currentTime = 0;
    this.startAudio(audio);
  }


  /**
   * Plays a sound as soon as another one has ended. If the other one is not playing, it starts immediately.
   * @param {string} name - The key from SOUNDS.
   * @param {string} previousName - The sound to wait for.
   */
  playAfter(name, previousName) {
    const previous = this.audios[previousName];
    if (previous.paused) {
      this.play(name);
    } else {
      previous.onended = () => this.play(name);
    }
  }


  /** Starts the music from the beginning if it is not already playing. */
  playMusic() {
    if (this.audios.music.paused) this.play('music');
  }


  /**
   * Starts an audio element. Browsers block sounds before the first click, this should not cause an error.
   * @param {HTMLAudioElement} audio - The audio element.
   */
  startAudio(audio) {
    audio.play().catch(() => {});
  }


  /**
   * Stops a sound and rewinds it. A sound that is waiting for its end (playAfter) does not start anymore.
   * @param {string} name - The key from SOUNDS.
   */
  stop(name) {
    const audio = this.audios[name];
    audio.onended = null;
    audio.pause();
    audio.currentTime = 0;
    this.pausedAudios = this.pausedAudios.filter(paused => paused !== audio);
  }


  /** Stops all sounds except the music. */
  stopEffects() {
    for (const name of Object.keys(this.audios)) {
      if (name !== 'music') this.stop(name);
    }
  }


  /**
   * Starts the music with the first input. iOS unlocks every audio element separately, so the effects are loaded
   * again here and can play without input afterwards.
   * @returns {Promise<void>} Resolves as soon as the music is playing, rejects if the browser still blocks it.
   */
  unlock() {
    for (const name of Object.keys(this.audios)) {
      if (name !== 'music') this.audios[name].load();
    }
    return this.audios.music.play();
  }


  /** Pauses all playing sounds. */
  pause() {
    const playing = Object.values(this.audios).filter(audio => !audio.paused);
    for (const audio of playing) {
      audio.pause();
    }
    this.pausedAudios.push(...playing);
  }


  /** Continues the sounds that were playing before the pause. */
  resume() {
    for (const audio of this.pausedAudios) {
      this.startAudio(audio);
    }
    this.pausedAudios = [];
  }


  /**
   * Applies the texture style, volume and mute setting. iOS ignores the volume, so a slider at 0 mutes the sound
   * completely.
   * @param {Object} settings - The settings as in DEFAULT_SETTINGS.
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
