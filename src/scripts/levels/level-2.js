/**
 * Chapter 1, level 2: desert at dusk.
 * The default rules are defined in level-factory.js, a level can override:
 * segments, chickens, chicks, chilis, speed, platforms, platformChickens, vultures, cacti
 */
const LEVEL2_CONFIG = {
  /** Key for the saved coins and the progress. */
  id: 'level2',
  backgroundFolder: 'assets/pixart/imgs/backgrounds/level2',
  /** Level length in background segments. */
  segments: 4,
  chickens: 7,
  chicks: 1,
  /** Speed factor for chickens and chicks. */
  speed: 1.0
};
