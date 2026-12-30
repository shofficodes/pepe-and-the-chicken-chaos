/** Images of the level that are still loading. */
let levelImages = [];

/** True while the images are loading, all intervals of the game wait until then. */
let isLoading = false;


/** Shows the loading screen. From now on all new images are collected (DrawableObject.createImage). */
function startLoading() {
  levelImages = [];
  isLoading = true;
  document.getElementById('loadingProgress').value = 0;
  document.getElementById('loadingScreen').classList.remove('d-none');
}


/** Counts every image that is loaded. A missing image counts as well, otherwise the level would never start. */
function waitForLevelImages() {
  document.getElementById('loadingProgress').max = levelImages.length;
  for (const img of levelImages) {
    img.addEventListener('load', updateLoadingProgress, { once: true });
    img.addEventListener('error', updateLoadingProgress, { once: true });
  }
}


/** Moves the progress bar one step further and starts the level after the last image. */
function updateLoadingProgress() {
  const progress = document.getElementById('loadingProgress');
  progress.value++;
  if (progress.value === progress.max) finishLoading();
}


/** Hides the loading screen and starts the level, paused if the player is not looking at it right now. */
function finishLoading() {
  isLoading = false;
  levelImages = [];
  document.getElementById('loadingScreen').classList.add('d-none');
  world.character.wakeUp();
  if (document.hidden) pauseGame();
  pauseInPortrait();
}
