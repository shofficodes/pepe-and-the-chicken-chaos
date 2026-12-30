/**
 * misst die Bilder pro Sekunde der ganzen Seite (Menü und Spiel) und zeigt sie oben rechts an
 * sichtbar nur mit der Option "FPS anzeigen" (menu.js, applySettings)
 */

/** ms, so oft wird der angezeigte Wert erneuert */
const FPS_UPDATE_INTERVAL = 500;

let fpsFrameCount = 0;

let fpsLastUpdate = performance.now();


/**
 * Zählt ein Bild und erneuert alle FPS_UPDATE_INTERVAL ms die Anzeige.
 * @param {number} now - Zeitstempel des Bildes in ms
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
