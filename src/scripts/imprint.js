/**
 * Übernimmt Sprache und Grafikstil aus dem Spiel. Der Zurück-Link behält die URL-Parameter,
 * z. B. ?from=arcade (dann erscheint im Spiel wieder "Beenden").
 */
function initImprint() {
  let language = loadLanguage() || 'de';
  document.documentElement.lang = language;
  applyTextureStyle(loadSettings().textureStyle);
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = TRANSLATIONS[language][element.dataset.i18n];
  });
  document.getElementById('imprintBack').href = 'index.html' + window.location.search;
}
