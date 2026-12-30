/** Clouds: width, minimum distance and random extra distance in cloud widths. */
const CLOUD_WIDTH = 120;
const CLOUD_MIN_DISTANCE = 90;
const CLOUD_RANDOM_WIDTHS = 3;


/** Represents a cloud that moves to the left. */
class Cloud extends MovableObject {
  width = CLOUD_WIDTH;
  height = 80;
  positionY = 75;


  /**
   * Loads a cloud, sets its position and lets it move.
   * @param {string} path - The path of the image.
   * @param {number} x - The starting position.
   */
  constructor(path, x) {
    super().loadImage(path);
    this.positionX = x;
    this.animate();
  }


  /** Moves the cloud steadily to the left. */
  animate() {
    setStoppableInterval(() => this.moveLeft(), FRAME_INTERVAL);
  }


  /**
   * Places as many clouds as fit into the area, maxPerScreen per screen at most.
   * @param {string[]} paths - The images to choose from.
   * @param {number} minX - The left limit.
   * @param {number} maxX - The right limit.
   * @param {number} maxPerScreen - The maximum number per screen.
   * @returns {Cloud[]} The new clouds.
   */
  static spawnRandom(paths, minX, maxX, maxPerScreen) {
    const positions = [];
    let x = minX + Math.random() * CLOUD_WIDTH;
    while (x <= maxX) {
      positions.push(x);
      x = Cloud.findNextX(positions, maxPerScreen);
    }
    return positions.map((x, i) => new Cloud(paths[i % paths.length], x));
  }


  /**
   * Finds the position of the next cloud: random distance, but never more than maxPerScreen on one screen.
   * @param {number[]} positions - The positions of the previous clouds.
   * @param {number} maxPerScreen - The maximum number of clouds per screen.
   * @returns {number} The position of the next cloud.
   */
  static findNextX(positions, maxPerScreen) {
    const lastX = positions[positions.length - 1];
    const nextX = lastX + CLOUD_MIN_DISTANCE + Math.random() * CLOUD_WIDTH * CLOUD_RANDOM_WIDTHS;
    const cloudOneScreenBack = positions[positions.length - maxPerScreen];
    if (cloudOneScreenBack === undefined) return nextX;
    return Math.max(nextX, cloudOneScreenBack + GAME_WIDTH + CLOUD_WIDTH);
  }
}
