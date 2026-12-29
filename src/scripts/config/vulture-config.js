/** Flughöhe (Oberkante): unter der Anzeige oben links, Draufspringen nur von Plattformen aus */
const VULTURE_MIN_Y = 90;
const VULTURE_MAX_Y = 120;
/** px pro Frame (mal Level-Tempo) */
const VULTURE_SPEED = 1.3;
/** kreist so weit links und rechts vom Startpunkt */
const VULTURE_PATROL_RANGE = 300;
/** Pepe ist waagerecht so nah: Ei fallen lassen */
const VULTURE_DROP_RANGE = 160;
/** ms bis zum nächsten Ei (durch das Level-Tempo geteilt) */
const VULTURE_DROP_COOLDOWN = 3000;
/** plus bis zu so viel Zufall */
const VULTURE_DROP_RANDOM = 1000;
/** in Frame 3 der Abwurf-Animation lässt er das Ei los */
const VULTURE_RELEASE_FRAME = 3;
const VULTURE_EGG_SIZE = 36;
const VULTURE_EGG_DAMAGE = 15;
/** Absturz nach dem Draufspringen */
const VULTURE_FALL_ACCELERATION = 0.5;
/** Unterkante liegt dann auf dem Boden */
const VULTURE_GROUND_BOTTOM = 450;
/** ms bleibt er am Boden liegen */
const VULTURE_CORPSE_TIME = 600;
/** ms zwischen zwei Bildern (10 pro Sekunde) */
const VULTURE_ANIMATION_INTERVAL = SECOND / 10;
