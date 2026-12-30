/** Alle Objekte und Regeln eines Levels. */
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
  /** Kakteen (nur Wüste) */
  obstacles = [];
  /** wird von createLevel gesetzt (Sprung-Physik, Plattform-Lücken) */
  chapterIndex = 0;


  /**
   * @param {Partial<Level>} settings - Werte für die Felder dieser Klasse (siehe createLevel)
   */
  constructor(settings) {
    Object.assign(this, settings);
  }
}
