/** Holds all objects and rules of a level. */
class Level {
  enemies;
  clouds;
  backgroundObjects;
  throwableObjects;
  levelEndX;
  levelStartX = 0;
  coins = [];
  coinsTotal = 0;
  id = '';
  platforms = [];
  /** Cacti (desert only). */
  obstacles = [];
  /** Set by createLevel (jump physics, gaps between platforms). */
  chapterIndex = 0;


  /**
   * Creates a level from its settings.
   * @param {Partial<Level>} settings - The values for the fields of this class (see createLevel).
   */
  constructor(settings) {
    Object.assign(this, settings);
  }
}
