/** so viele Chili-Treffer braucht der Endboss (in jedem Kapitel, passend zur Statusbar) */
const ENDBOSS_HP = 5;

/** Werte, die pro Kapitel steigen (Index 0 = Kapitel 1). Pepe hat 100 Leben, Gegnerkontakt kostet 10. */
const ENDBOSS_CHAPTER_SETTINGS = [
  /** Die Wüste */
  {
    walkSpeed: 1.5,
    attackCooldown: 1500,
    throwCooldown: 2500,
    jumpCooldown: 4000,
    dodgeChance: 0.5,
    peckDamage: 25,
    eggDamage: 15,
    jumpDamage: 30
  },
  /** Die Hügel */
  {
    walkSpeed: 2,
    attackCooldown: 1250,
    throwCooldown: 2000,
    jumpCooldown: 3200,
    dodgeChance: 0.6,
    peckDamage: 30,
    eggDamage: 20,
    jumpDamage: 35
  },
  /** Der Mond */
  {
    walkSpeed: 2.5,
    attackCooldown: 1000,
    throwCooldown: 1600,
    jumpCooldown: 2600,
    dodgeChance: 0.7,
    peckDamage: 35,
    eggDamage: 25,
    jumpDamage: 40
  }
];
/** Finale: im letzten Level eines Kapitels ist der Boss spürbar härter (HP bleiben 5, passend zur Statusbar) */

/** schneller, mehr Schaden, kürzere Pausen */
const ENDBOSS_FINALE_BOOST = 1.3;
/** weicht öfter aus */
const ENDBOSS_FINALE_DODGE_BONUS = 0.15;
/** nie unbesiegbar */
const ENDBOSS_MAX_DODGE_CHANCE = 0.9;
/** leerer Rand links im Frame (Platz für Ausfallschritte), wird beim Platzieren ausgeglichen */
const ENDBOSS_FRAME_PADDING = 47;
/** schneller als Pepe: er kann den Boss auf dem Rückweg nicht einholen */
const ENDBOSS_RETURN_SPEED = 8;
/** Revier: 1,5 Canvasbreiten links vom Startpunkt */
const ENDBOSS_TERRITORY = GAME_WIDTH * 1.5;
/** so weit darf er beim Ausweichen hinter seinen Startpunkt springen */
const ENDBOSS_TERRITORY_BACK = 150;
/** ab diesem Abstand (Hitbox-Kante zu Hitbox-Kante) greift er an */
const ENDBOSS_ATTACK_RANGE = 120;
/** Ansturm während der Angriffs-Frames 3-5 */
const ENDBOSS_CHARGE_SPEED = 6;
/** der Kopf schnellt beim Hacken so weit über die Hitbox hinaus */
const ENDBOSS_PECK_REACH = 45;
/** so dicht läuft er an den Character heran und wartet dann auf den nächsten Angriff */
const ENDBOSS_STOP_GAP = 20;
/** auf mittlere Distanz (zwischen Angriffs- und Wurfreichweite) wirft er Eier */
const ENDBOSS_THROW_RANGE = 450;
/** in diesem Wurf-Frame verlässt das Ei den Schnabel */
const ENDBOSS_EGG_RELEASE_FRAME = 5;
/** positionY, wenn er auf dem Boden steht */
const ENDBOSS_GROUND_Y = 200;
/** Absprunggeschwindigkeit nach oben (ca. 160 px Sprunghöhe, ca. 0,8 s in der Luft) */
const ENDBOSS_JUMP_SPEED = 14;
const ENDBOSS_GRAVITY = 0.6;
/** Mindestabstand für den Sprungangriff: er landet höchstens auf dem Character, nie dahinter, und man kann nicht unter ihm durchlaufen */
const ENDBOSS_JUMP_MIN_RANGE = 150;
/** weiter weg springt er nicht */
const ENDBOSS_JUMP_RANGE = 350;
/** schneller fliegt er nicht nach vorne, auch wenn der Character weiter weg steht */
const ENDBOSS_JUMP_MAX_SPEED_X = 9;
/** so nah muss eine Chili sein, damit er ausweicht (aus nächster Nähe trifft sie trotzdem) */
const ENDBOSS_DODGE_DISTANCE = 150;
/** beim Ausweichen springt er nach hinten weg, damit die Chili samt Splash vor ihm landet */
const ENDBOSS_DODGE_SPEED_X = 6;
/** Pause nach einem Sprung, bevor er wieder ausweicht */
const ENDBOSS_DODGE_COOLDOWN = 3000;
/** so lange bleibt der letzte Tod-Frame liegen, dann kommt der Sieg */
const ENDBOSS_CORPSE_TIME = 1000;
/** so nah muss der Character kommen, damit der Endboss ihn bemerkt (Abstand Character bis Schnabel) */
const ENDBOSS_SIGHT_DISTANCE = 420;
/** in diesen Frames der Angriffs-Animation stürmt er vor und hackt */
const ENDBOSS_CHARGE_FIRST_FRAME = 3;
const ENDBOSS_PECK_FIRST_FRAME = 4;
const ENDBOSS_ATTACK_LAST_FRAME = 5;
/** langsamer als das (nach oben oder unten) zeigt er das Bild vom höchsten Punkt des Sprungs */
const ENDBOSS_JUMP_TOP_SPEED = 4;
/** beim Eierwurf: so weit ragt der Kopf über die Hitbox hinaus, so tief sitzt der Schnabel */
const ENDBOSS_HEAD_FORWARD = 40;
const ENDBOSS_BEAK_OFFSET_Y = 85;
