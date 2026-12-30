/** Pepe has to be this close (horizontally) before the hunter throws. */
const HUNTER_THROW_RANGE = 450;
/** Pause between two throws in ms (divided by the level speed). */
const HUNTER_THROW_COOLDOWN = 2500;
/** Random extra time, so that several hunters do not throw in sync. */
const HUNTER_THROW_COOLDOWN_RANDOM = 1000;
/** The egg leaves the wing in frame 4 of the throw animation. */
const HUNTER_RELEASE_FRAME = 4;
const HUNTER_EGG_SIZE = 36;
const HUNTER_EGG_DAMAGE = 10;
/** Starting point of the egg: distance to the image edge and to the top edge. */
const HUNTER_WING_INSET = 20;
const HUNTER_WING_OFFSET_Y = 40;
