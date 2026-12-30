/** Musik und Soundeffekte. Gespielt werden sie vom SoundManager. */

/** Sounds für alle Grafikstile ohne eigenen Eintrag in STYLE_AUDIO_FOLDERS */
const DEFAULT_AUDIO_FOLDER = 'assets/pixart/audio/';
/** Grafikstile mit eigenen Sounds, der Ordner enthält alle Dateien aus SOUNDS */
const STYLE_AUDIO_FOLDERS = { sharkie: 'assets/sharkie/audio/' };
/** Die Regler im Optionsmenü gehen von 0 bis 100, die Lautstärke im Browser von 0 bis 1 */
const FULL_VOLUME_PERCENT = 100;

/**
 * Alle Sounds: file = Datei im Sound-Ordner, volume = Grundlautstärke von 0 bis 1,
 * setting = zuständiger Regler (Standard: soundVolume), loop = läuft in Dauerschleife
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
