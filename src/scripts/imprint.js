// Impressum: eigene Seite, übernimmt die im Spiel gewählte Sprache (localStorage, coinStorage.js)

function initImprint() {
    let language = loadLanguage() || 'de';
    document.documentElement.lang = language;
    applyTextureStyle(loadSettings().textureStyle);   // gleicher Grafikstil wie im Spiel (html[data-texture])
    document.querySelectorAll('[data-i18n]').forEach(element => {
        element.textContent = TRANSLATIONS[language][element.dataset.i18n];
    });
    // zurück ins Spiel mit denselben URL-Parametern, z. B. ?from=arcade (dann erscheint dort wieder "Beenden")
    document.getElementById('imprintBack').href = 'index.html' + window.location.search;
}
