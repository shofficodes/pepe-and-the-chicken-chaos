/**
 * Hochformat-Hinweis: das Overlay (#rotateHint) blendet style.css per Media Query ein,
 * hier wird nur ein laufendes Spiel pausiert, sobald das Gerät ins Hochformat gedreht wird
 */
const PORTRAIT_TOUCH_QUERY = window.matchMedia('(orientation: portrait) and (hover: none) and (pointer: coarse)');


/**
 * Pausiert das Spiel, wenn das Gerät im Hochformat ist und gerade ein Level läuft.
 * Fortgesetzt wird bewusst nicht automatisch: nach dem Zurückdrehen tippt man selbst auf Weiter.
 */
function pauseInPortrait() {
  if (PORTRAIT_TOUCH_QUERY.matches && canTogglePause() && !isPaused) {
    pauseGame();
  }
}


PORTRAIT_TOUCH_QUERY.addEventListener('change', pauseInPortrait);
