/**
 * Chapter 1, level 1: desert by day.
 * The default rules are defined in level-factory.js, a level can override:
 * segments, chickens, chicks, chilis, speed, platforms, platformChickens, vultures, cacti
 */
const LEVEL1_CONFIG = {
  /** Key for the saved coins and the progress. */
  id: 'level1',
  backgroundFolder: 'assets/pixart/imgs/backgrounds/level1',
  /** Level length in background segments. */
  segments: 4,
  chickens: 6,
  chicks: 0,
  /** Speed factor for chickens and chicks. */
  speed: 0.9
};
