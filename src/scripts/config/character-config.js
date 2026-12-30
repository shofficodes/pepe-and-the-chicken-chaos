/** nach so vielen ms ohne Eingabe schläft Pepe ein (DA: spätestens nach 15 s) */
const CHARACTER_SLEEP_DELAY = 2500;

/** Rückstoß nach hinten bei Schaden (Pixel pro Frame, wird schnell langsamer) */
const CHARACTER_KNOCKBACK_SPEED_X = 6;
/** kleiner Hüpfer nach oben (Sprung: 30); Vielfaches der Schwerkraft 2,5, sonst landet Pepe unter der Bodenlinie */
const CHARACTER_KNOCKBACK_SPEED_Y = 12.5;
/** so viel langsamer wird der Rückstoß pro Frame (ca. 45 px, 0,25 s ohne Steuerung) */
const CHARACTER_KNOCKBACK_FRICTION = 0.4;
/** so lange (ms ab Treffer) kann Pepe nicht zurück Richtung Gegner laufen und nichts zertreten */
const CHARACTER_KNOCKBACK_LOCK = 600;

/**
 * Sprung-Physik pro Kapitel (Index = Kapitel ab 0). Sprungkraft ein Vielfaches der Schwerkraft, sonst landet Pepe neben der Bodenlinie.
 * Mond: geringe Schwerkraft, Sprung ca. 230 statt 195 px hoch und ca. 1,4 statt 1 s in der Luft
 */
const CHAPTER_PHYSICS = [
  /** Wüste */
  { gravity: 2.5, jumpSpeed: 30 },
  /** Hügel */
  { gravity: 2.5, jumpSpeed: 30 },
  /** Mond */
  { gravity: 1.5, jumpSpeed: 25.5 }
];

/** so weit (px) dürfen die Füße vor dem Aufprall schon unter der Oberkante des Gegners sein (er läuft oder hüpft ja selbst) */
const STOMP_TOLERANCE = 15;

/** positionY, wenn der Character auf dem Boden steht */
const CHARACTER_GROUND_Y = 350;
/** so weit muss die Hitbox auf der Plattform sein, sonst fällt er an der Kante herunter */
const PLATFORM_EDGE_INSET = 8;
/** nach dem Durchspringen von unten: so weit über der Oberkante darf direkt weitergesprungen werden */
const PLATFORM_JUMP_WINDOW = 60;

/**
 * Sharkies Bilder haben unten einen leeren Rand, ohne Ausgleich schwebt er über Boden und Plattformen.
 * So weit (Anteil der Bildhöhe) wird das Bild tiefer gezeichnet, frames gilt für Bilder mit kleinerem Rand.
 */
const CHARACTER_IMAGE_DROPS = {
  sharkie: {
    normal: 0.17,
    frames: {
      'jump_2.png': 0.06,
      'jump_3.png': 0.05,
      'jump_4.png': 0.14,
      'jump_5.png': 0.14,
      'hurt_2.png': 0.12,
      'hurt_3.png': 0.05,
      'fall_asleep_2.png': 0.14,
      'fall_asleep_3.png': 0.01,
      'sleep_1.png': 0,
      'sleep_2.png': 0,
      'sleep_3.png': 0,
      'sleep_4.png': 0,
      'dead_1.png': 0.07,
      'dead_2.png': 0.03,
      'dead_3.png': 0.01,
      'dead_4.png': 0,
      'dead_5.png': 0
    }
  }
};
/** oberer Hitbox-Rand (vor der Vergrößerung) in Stilen, deren Figur nicht bis oben ins Bild reicht */
const CHARACTER_OFFSET_TOPS = { sharkie: 35 };
