/** Wolke, die nach links zieht. */
class Clouds extends MovableObjects {
  width = CLOUD_WIDTH;
  height = 80;
  positionY = 75;


  /**
   * Lädt eine Wolke, setzt sie an ihre Position und lässt sie ziehen.
   * @param {string} path - Pfad des Bilds
   * @param {number} x - Startposition
   */
  constructor(path, x) {
    super().loadImage(path);
    this.positionX = x;
    this.animate();
  }


  /** Bewegt die Wolke gleichmäßig nach links. */
  animate() {
    setStoppableInterval(() => this.moveLeft(), FRAME_INTERVAL);
  }


  /**
   * Setzt so viele Wolken wie in den Bereich passen, maximal maxPerScreen pro Bildschirm.
   * @param {string[]} paths - Bilder zur Auswahl
   * @param {number} minX - linker Rand
   * @param {number} maxX - rechter Rand
   * @param {number} maxPerScreen - höchstens so viele pro Bildschirm
   * @returns {Clouds[]} die neuen Wolken
   */
  static spawnRandom(paths, minX, maxX, maxPerScreen) {
    const positions = [];
    let x = minX + Math.random() * CLOUD_WIDTH;
    while (x <= maxX) {
      positions.push(x);
      x = Clouds.findNextX(positions, maxPerScreen);
    }
    return positions.map((x, i) => new Clouds(paths[i % paths.length], x));
  }


  /**
   * Wählt die Position der nächsten Wolke: zufälliger Abstand, aber nie mehr als maxPerScreen auf einem Bildschirm.
   * @param {number[]} positions - Positionen der bisherigen Wolken
   * @param {number} maxPerScreen - höchstens so viele Wolken pro Bildschirm
   * @returns {number} Position der nächsten Wolke
   */
  static findNextX(positions, maxPerScreen) {
    const lastX = positions[positions.length - 1];
    const nextX = lastX + CLOUD_MIN_DISTANCE + Math.random() * CLOUD_WIDTH * CLOUD_RANDOM_WIDTHS;
    const cloudOneScreenBack = positions[positions.length - maxPerScreen];
    if (cloudOneScreenBack === undefined) return nextX;
    return Math.max(nextX, cloudOneScreenBack + GAME_WIDTH + CLOUD_WIDTH);
  }
}
