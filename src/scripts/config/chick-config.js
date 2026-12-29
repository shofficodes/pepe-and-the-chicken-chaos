/** Küken sind deutlich schneller als Hühner (0.15 - 0.65) */
const CHICK_MIN_SPEED = 1.38;
/** ergibt 1.38 - 2.07 */
const CHICK_SPEED_RANGE = 0.69;
/** so lange bleibt das plattgedrückte Küken liegen (ms) */
const CHICK_SQUASH_DURATION = 600;
/** Absprung nach oben: ca. 55 px hoch, ca. 0,5 s in der Luft */
const CHICK_HOP_SPEED = 15;
/** ms zwischen zwei Hüpfern */
const CHICK_HOP_MIN_DELAY = 1200;
/** plus bis zu so viel Zufall, damit man den Takt nicht lernen kann */
const CHICK_HOP_RANDOM_DELAY = 2000;
/** so nah am Kaktus springt das Küken ab (landet mit gleichem Abstand dahinter) */
const CHICK_CACTUS_LEAP_GAP = 60;
/** Sprung über den Kaktus wie bei den Hühnern: ca. 135 px hoch, */
const CHICK_LEAP_SPEED_Y = 25;
/** so viele Frames (60 fps) in der Luft */
const CHICK_LEAP_FRAMES = 48;
/** so kurz vor einem Kaktus hüpft es nicht mehr zufällig (sonst landet es darin) */
const CHICK_NO_HOP_DISTANCE = 150;
