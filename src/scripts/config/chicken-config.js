/** wie am Boden: Füße stehen 3 px unter der Oberkante (Bodenlinie 447, Huhn endet bei 450) */
const CHICKEN_PLATFORM_SINK = 3;
/** Mindestabstand (linke Kante zu linker Kante) zwischen Boden-Hühnern beim Spawn */
const CHICKEN_SPAWN_GAP = 160;
/** so viel Luft lässt ein Huhn zum Vordermann, sonst wartet es kurz */
const CHICKEN_FOLLOW_GAP = 20;
/** so viele Boden-Hühner können losstürmen */
const CHICKEN_CHARGER_SHARE = 0.35;
/** Pepe ist so nah vor dem Huhn (Abstand der Hitboxen): Vorwarnung */
const CHICKEN_CHARGE_TRIGGER = 300;
/** ms "!" über dem Kopf, das Huhn bleibt stehen */
const CHICKEN_ALERT_TIME = 700;
/** px pro Frame beim Ansturm (mal Level-Tempo) */
const CHICKEN_CHARGE_SPEED = 5;
/** so weit stürmt es (weiter als CHARGE_TRIGGER: wer stehen bleibt, wird getroffen), danach normal weiter */
const CHICKEN_CHARGE_DISTANCE = 360;
/** ms bis zum nächsten möglichen Ansturm */
const CHICKEN_CHARGE_COOLDOWN = 3500;
/** so viele Boden-Hühner patrouillieren hin und her (nie dieselben wie die Stürmer) */
const CHICKEN_PATROL_SHARE = 0.3;
/** Patrouille: so weit links und rechts vom Startpunkt */
const CHICKEN_PATROL_RANGE = 120;
/** umdrehen nur, wenn hinter dem Huhn so viel Platz ist (sonst flackert es auf der Stelle) */
const CHICKEN_PATROL_MIN_ROOM = 40;
/** ein laufendes Huhn springt über ein patrouillierendes (ca. 135 px hoch, 0,8 s) */
const CHICKEN_LEAP_SPEED_Y = 25;
/** so viele Frames (60 fps) ist es dabei in der Luft */
const CHICKEN_LEAP_FRAMES = 48;
/** hinter dem Kaktus reicht weniger Luft zum Nächsten: der läuft ja weiter weg */
const CHICKEN_CACTUS_LANDING_MARGIN = 25;
/** über einen Kaktus höher (ca. 195 px, 1 s), sonst streift es ihn kurz nach dem Absprung */
const CHICKEN_CACTUS_LEAP_SPEED_Y = 30;
/** bei weitem Sprung noch höher, damit es steil genug über den Kaktus kommt */
const CHICKEN_CACTUS_LEAP_MAX_SPEED_Y = 40;
/** weitester Sprung (auch über zwei Hühner hinweg) */
const CHICKEN_LEAP_MAX_DISTANCE = 480;
/** Sicherheitsabstand am Landeplatz: andere Hühner laufen während des Sprungs weiter */
const CHICKEN_LEAP_MARGIN = 45;
/** ms: findet ein wartendes Huhn so lange keinen Landeplatz, gibt die Patrouille auf und läuft mit */
const CHICKEN_PATROL_GIVE_UP = 2500;
/** so viel Luft halten Hühner zum Kaktus: dort springen laufende ab (näher dran streift der Bogen ihn), patrouillierende drehen um */
const CHICKEN_CACTUS_LEAP_GAP = 75;
/** Grundtempo in px pro Frame: Minimum und zufälliger Zuschlag */
const CHICKEN_MIN_SPEED = 0.15;
const CHICKEN_SPEED_RANGE = 0.5;
/** so viele Sprünge braucht es, bis ein Huhn besiegt ist */
const CHICKEN_MAX_STOMPS = 2;
/** ms bleibt ein besiegtes Huhn liegen */
const CHICKEN_CORPSE_TIME = 500;
/** Schrittweite in px bei der Suche nach einem Landeplatz */
const CHICKEN_LEAP_SEARCH_STEP = 10;
/** Standardwerte für Chicken.findLeapDistance */
const CHICKEN_LEAP_DEFAULTS = {
  landingGap: CHICKEN_LEAP_MARGIN,
  margin: CHICKEN_LEAP_MARGIN,
  canCrossCactus: true
};
/** Lage und Größe des "!" über dem Kopf (der Kopf ist links im Bild) */
const CHICKEN_ALERT_ICON = { x: 13, y: -22, width: 24, height: 36 };
