/** Schaden, den Pepe nimmt, je nach Option "Schwierigkeit" */
const DIFFICULTY_DAMAGE_FACTORS = { easy: 0.5, normal: 1, hard: 1.5 };
/** Rückstoß nach oben, wenn der Character auf einen Gegner springt */
const STOMP_BOUNCE = 15;
/** Schonfrist: so viele Frames (60 fps, ca. 1,5 s) nach dem Loslaufen beginnen die Gegner anzugreifen */
const SPAWN_GRACE_FRAMES = 90;
/** Schaden, wenn Pepe einen Gegner berührt, geprüft alle CONTACT_CHECK_INTERVAL ms */
const CONTACT_DAMAGE = 10;
const CONTACT_CHECK_INTERVAL = 200;
/** Chilis starten so weit (Anteil der Höhe) unter Pepes Oberkante */
const THROW_HEIGHT_SHARE = 0.2;
/** höchstens so viele Chilis erscheinen neu, wenn vor dem Endboss keine mehr übrig sind */
const MAX_REFILL_CHILIS = 3;
/** frühestens hier wird der MasterCoin ausgelöst */
const MASTER_COIN_TRIGGER_MIN_X = 200;
