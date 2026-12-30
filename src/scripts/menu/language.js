let currentLanguage = loadLanguage() || 'de';


/**
 * Returns the text for a key in the current language. Texts of the texture style come first.
 * @param {string} key - The translation key.
 * @returns {string|undefined} The text, undefined without an entry.
 */
function t(key) {
  return STYLE_TRANSLATIONS[currentTextureStyle]?.[currentLanguage][key] ?? TRANSLATIONS[currentLanguage][key];
}


/**
 * Changes the language, saves it and updates all texts.
 * @param {string} language - The language code, de or en.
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
 * Renders all texts again, e.g. after changing the language or the texture style. data-i18n fills the text of an
 * element, data-i18n-label its label for screen readers.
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
