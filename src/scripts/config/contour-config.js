/**
 * Contour around game elements in the cartoon style: dark inside and bright outside, so that they stand out from the
 * background.
 */

/** Only these texture styles get contours. */
const CONTOUR_STYLES = ['cartoon'];
/** Space (px) for the contour around the image. */
const CONTOUR_PADDING = 4;
/** Contours are calculated at double size, so that they stay sharp at high resolutions. */
const CONTOUR_RESOLUTION = 2;
/** Number of times the shape is drawn in a circle, more steps result in a rounder contour. */
const CONTOUR_STEPS = 16;
const CONTOUR_DARK_COLOR = '#412337e6';
const CONTOUR_LIGHT_COLOR = '#fff0c4d9';
/** The bright ring is this much wider (px) than the dark one. */
const CONTOUR_LIGHT_EXTRA = 0.95;
/** Width (px) of the dark contour around enemies and items: image height / DIVISOR, limited to MIN and MAX. */
const CONTOUR_HEIGHT_DIVISOR = 44;
const CONTOUR_MIN_RADIUS = 1;
const CONTOUR_MAX_RADIUS = 1.65;
/** Width of the dark contour around platforms (px). */
const CONTOUR_PLATFORM_RADIUS = 1.1;
/** Pepe gets a thinner, semi-transparent contour. */
const CONTOUR_CHARACTER_RINGS = {
  dark: { radius: 0.9, color: '#41233780' },
  light: { radius: 1.4, color: '#fff0c466' }
};
