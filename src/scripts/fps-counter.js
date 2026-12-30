/**
 * Measures the frames per second of the whole page (menu and game) and shows them in the top right corner. It is only
 * visible with the option "Show FPS" (options.js, applySettings).
 */

/** The displayed value is updated every x ms. */
const FPS_UPDATE_INTERVAL = 500;

let fpsFrameCount = 0;

let fpsLastUpdate = performance.now();


/**
 * Counts a frame and updates the display every FPS_UPDATE_INTERVAL ms.
 * @param {number} now - The timestamp of the frame in ms.
 */
function updateFpsCounter(now) {
  fpsFrameCount++;
  const elapsed = now - fpsLastUpdate;
  if (elapsed >= FPS_UPDATE_INTERVAL) {
    const fps = Math.round((fpsFrameCount * SECOND) / elapsed);
    document.getElementById('fpsCounter').textContent = `${fps} FPS`;
    fpsFrameCount = 0;
    fpsLastUpdate = now;
  }
  requestAnimationFrame(updateFpsCounter);
}


requestAnimationFrame(updateFpsCounter);
