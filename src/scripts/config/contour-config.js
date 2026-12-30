/** Kontur um Spielelemente im Cartoon-Stil: innen dunkel, außen hell, damit sie sich vom Hintergrund abheben */

/** Nur diese Grafikstile bekommen Konturen */
const CONTOUR_STYLES = ['cartoon'];
/** Platz (px) für die Kontur rund um das Bild */
const CONTOUR_PADDING = 4;
/** Konturen werden doppelt so groß berechnet, damit sie bei hoher Auflösung scharf bleiben */
const CONTOUR_RESOLUTION = 2;
/** so oft wird die Form im Kreis versetzt gezeichnet, mehr Schritte ergeben eine rundere Kontur */
const CONTOUR_STEPS = 16;
const CONTOUR_DARK_COLOR = '#412337e6';
const CONTOUR_LIGHT_COLOR = '#fff0c4d9';
/** so viel breiter (px) als der dunkle Ring ist der helle */
const CONTOUR_LIGHT_EXTRA = 0.95;
/** Breite (px) der dunklen Kontur um Gegner und Gegenstände: Bildhöhe / DIVISOR, begrenzt auf MIN bis MAX */
const CONTOUR_HEIGHT_DIVISOR = 44;
const CONTOUR_MIN_RADIUS = 1;
const CONTOUR_MAX_RADIUS = 1.65;
/** Breite der dunklen Kontur um Plattformen (px) */
const CONTOUR_PLATFORM_RADIUS = 1.1;
/** Pepe bekommt eine schmalere, halbtransparente Kontur */
const CONTOUR_CHARACTER_RINGS = {
  dark: { radius: 0.9, color: '#41233780' },
  light: { radius: 1.4, color: '#fff0c466' }
};
