let currentLanguage = loadLanguage() || 'de';


/** Bereitet das Menü beim Laden der Seite vor. URL-Parameter wie ?from=arcade bleiben im Link zum Impressum erhalten. */
function initMenu() {
  setLanguage(currentLanguage);
  initOptions();
  initOptionEvents();
  showMenuScreen('mainMenu');
  document.getElementById('quitItem').classList.toggle('d-none', !isStartedFromArcade());
  document.querySelector('.imprintLink').href = 'imprint.html' + window.location.search;
}


/**
 * Prüft, ob das Spiel aus dem Arcade-Automaten gestartet wurde (URL enthält ?from=arcade).
 * @returns {boolean} true, wenn der Beenden-Button zurück zum Arcade führen kann
 */
function isStartedFromArcade() {
  return new URLSearchParams(window.location.search).get('from') === 'arcade';
}


/**
 * Verlässt das Spiel und kehrt zum Arcade-Automaten zurück (Repo arcade-machine, Spiel liegt in games/).
 */
function quitToArcade() {
  window.location.href = '../../index.html';
}


/**
 * Zeigt einen Bildschirm des Menüs. Levelauswahl und Shop werden dabei neu gezeichnet, damit Haken,
 * MasterCoins und Kontostand aktuell sind. data-screen braucht das CSS für das Cartoon-Hauptmenü.
 * @param {string} screenId - id des Bildschirms, z. B. mainMenu
 */
function showMenuScreen(screenId) {
  for (const screen of document.querySelectorAll('.menuScreen')) {
    screen.classList.add('d-none');
  }
  document.getElementById(screenId).classList.remove('d-none');
  document.getElementById('menu').dataset.screen = screenId;
  if (screenId === 'levelMenu') renderLevelMenu();
  if (screenId === 'shopMenu') renderShop();
}


/**
 * Rechnet Kapitel und Level in die fortlaufende Nummer um (Kapitel 2 Level 1 = 5).
 * @param {number} chapterNumber - Kapitel ab 1
 * @param {number} level - Level im Kapitel ab 1
 * @returns {number} Levelnummer ab 1
 */
function getLevelNumber(chapterNumber, level) {
  const levelsBefore = CHAPTERS.slice(0, chapterNumber - 1).reduce((sum, chapter) => sum + chapter.levels, 0);
  return levelsBefore + level;
}


/**
 * Liefert den Kapitel-Index, wenn levelNumber das letzte Level eines Kapitels ist (Level 4, 8, 12), sonst null.
 * @param {number} levelNumber - Levelnummer ab 1
 * @returns {number|null} Kapitel ab 0
 */
function getCompletedChapterIndex(levelNumber) {
  let lastLevelOfChapter = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    lastLevelOfChapter += CHAPTERS[i].levels;
    if (levelNumber === lastLevelOfChapter) return i;
  }
  return null;
}


/**
 * Liefert den Schlüssel, unter dem ein Level gespeichert wird.
 * @param {number} chapterNumber - Kapitel ab 1
 * @param {number} level - Level im Kapitel ab 1
 * @returns {string} z. B. level5
 */
function getLevelId(chapterNumber, level) {
  return `level${getLevelNumber(chapterNumber, level)}`;
}


/**
 * Level 1 ist immer offen, jedes weitere erst, wenn das Level davor abgeschlossen ist (Boss besiegt)
 * @param {number} levelNumber - Levelnummer ab 1
 * @returns {boolean} true, wenn das Level gespielt werden darf
 */
function isLevelUnlocked(levelNumber) {
  return levelNumber === 1 || isLevelCompleted(`level${levelNumber - 1}`);
}


/**
 * Höchstes freigeschaltetes und angelegtes Level (Start-Button im Hauptmenü)
 * @returns {number} Levelnummer ab 1
 */
function getHighestUnlockedLevel() {
  let highest = 1;
  for (let levelNumber = 1; hasLevel(levelNumber); levelNumber++) {
    if (isLevelUnlocked(levelNumber)) highest = levelNumber;
  }
  return highest;
}


/**
 * Schließt das Menü und startet ein Level.
 * @param {number} [levelNumber] - Levelnummer ab 1
 */
function startGame(levelNumber = 1) {
  document.getElementById('menu').classList.add('d-none');
  init(levelNumber);
}


/**
 * Liefert den Text zum Schlüssel in der aktuellen Sprache, eigene Texte des Grafikstils gehen vor.
 * @param {string} key - Übersetzungsschlüssel
 * @returns {string|undefined} Text, undefined ohne Eintrag
 */
function t(key) {
  return STYLE_TRANSLATIONS[currentTextureStyle]?.[currentLanguage][key] ?? TRANSLATIONS[currentLanguage][key];
}


/**
 * Wechselt die Sprache, speichert sie und erneuert alle Texte.
 * @param {string} language - Sprachkürzel, de oder en
 */
function setLanguage(language) {
  currentLanguage = language;
  saveLanguage(language);
  document.documentElement.lang = language;
  for (const flag of document.querySelectorAll('.flagButton')) {
    flag.classList.toggle('active', flag.dataset.language === language);
  }
  renderTexts();
}


/**
 * Zeichnet alle Texte neu, nötig nach einem Wechsel von Sprache oder Grafikstil.
 * data-i18n füllt den Text eines Elements, data-i18n-label seine Beschriftung für Screenreader.
 */
function renderTexts() {
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll('[data-i18n-label]')) {
    element.setAttribute('aria-label', t(element.dataset.i18nLabel));
  }
  renderLevelMenu();
  renderShop();
}


/** Zeichnet die Levelauswahl neu. */
function renderLevelMenu() {
  let html = '';
  for (const [i, chapter] of CHAPTERS.entries()) {
    html += chapterTemplate(chapter, i);
  }
  document.getElementById('chapterList').innerHTML = html;
}


/** Öffnet die Anleitung. */
function openGuideDialog() {
  document.getElementById('guideDialog').classList.remove('d-none');
}


/** Schließt die Anleitung. */
function closeGuideDialog() {
  document.getElementById('guideDialog').classList.add('d-none');
}


/** Esc schließt die Anleitung (im Menü gibt es keine Pause, die Esc sonst belegt) */
window.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') closeGuideDialog();
});
window.addEventListener('load', initMenu);
