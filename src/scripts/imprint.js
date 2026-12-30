/**
 * Takes over the language and the texture style of the game. The back link keeps the URL parameters, e.g.
 * ?from=arcade, so that the game still shows the quit button.
 */
function initImprint() {
  const language = loadLanguage() || 'de';
  document.documentElement.lang = language;
  applyTextureStyle(loadSettings().textureStyle);
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = TRANSLATIONS[language][element.dataset.i18n];
  }
  document.getElementById('imprintBack').href = 'index.html' + window.location.search;
}


window.addEventListener('load', initImprint);
