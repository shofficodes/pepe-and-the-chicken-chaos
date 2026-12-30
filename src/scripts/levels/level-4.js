/**
 * Chapter 1, level 4: desert at noon, red canyon.
 * The default rules are defined in level-factory.js, a level can override:
 * segments, chickens, chicks, chilis, speed, platforms, platformChickens, vultures, cacti
 */
const LEVEL4_CONFIG = {
  /** Key for the saved coins and the progress. */
  id: 'level4',
  backgroundFolder: 'assets/pixart/imgs/backgrounds/level4',
  /** Level length in background segments. */
  segments: 5,
  chickens: 12,
  chicks: 2,
  /** Speed factor for chickens and chicks. */
  speed: 1.1
};
