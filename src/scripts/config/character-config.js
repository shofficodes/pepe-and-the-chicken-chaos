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
