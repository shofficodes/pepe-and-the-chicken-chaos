/** Damage that Pepe takes for each difficulty option. */
const DIFFICULTY_DAMAGE_FACTORS = { easy: 0.5, normal: 1, hard: 1.5 };
/** Upward bounce when the character lands on an enemy. */
const STOMP_BOUNCE = 15;
/** Grace period: enemies start to attack this many frames (60 fps, about 1.5 s) after the first step. */
const SPAWN_GRACE_FRAMES = 90;
/** Damage when Pepe touches an enemy, checked every CONTACT_CHECK_INTERVAL ms. */
const CONTACT_DAMAGE = 10;
const CONTACT_CHECK_INTERVAL = 200;
/** Chilis start this far (share of the height) below the top edge of Pepe. */
const THROW_HEIGHT_SHARE = 0.2;
/** Maximum number of new chilis if none are left in front of the endboss. */
const MAX_REFILL_CHILIS = 3;
/** The MasterCoin is triggered from here on. */
const MASTER_COIN_TRIGGER_MIN_X = 200;
