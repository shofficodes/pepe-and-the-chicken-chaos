/**
 * Auswahl mit Pfeilen im Optionsmenü, Name = Einstellung (IDs im HTML: <name>Label, <name>Prev, <name>Next)
 * i18n: Übersetzungsschlüssel, label: fester Text (Zahlen)
 */
const OPTION_STEPS = {
  difficulty: [
    { value: 'easy', i18n: 'easy' },
    { value: 'normal', i18n: 'normal' },
    { value: 'hard', i18n: 'hard' }
  ],
  textureStyle: [
    { value: 'pixart', i18n: 'pixart' },
    { value: 'cartoon', i18n: 'cartoon' },
    { value: 'el_pollo_loco', i18n: 'elPolloLoco' },
    { value: 'sharkie', i18n: 'sharkie' }
  ],
  renderScale: [
    { value: 1, label: '720 x 480' },
    { value: 2, label: '1440 x 960' },
    { value: 3, label: '2160 x 1440' },
    { value: 4, label: '2880 x 1920' }
  ]
};


/** Setzt die Schalter im Optionsmenü auf die gespeicherten Einstellungen. */
function initOptions() {
  const settings = loadSettings();
  for (const input of document.querySelectorAll('[data-setting]')) {
    setInputValue(input, settings[input.dataset.setting]);
  }
  for (const name of Object.keys(OPTION_STEPS)) {
    renderOptionStep(name, settings[name]);
  }
  for (const slider of getVolumeSliders()) {
    updateRangeValue(slider);
  }
  applySettings(settings);
}


/** Meldet die Lautstärke-Regler und Schalter des Optionsmenüs an. */
function initOptionEvents() {
  for (const slider of getVolumeSliders()) {
    slider.addEventListener('input', () => changeVolume(slider));
  }
  for (const toggle of document.querySelectorAll('.toggle[data-setting]')) {
    toggle.addEventListener('change', () => changeSetting(toggle));
  }
  document.querySelector('[data-setting="soundVolume"]').addEventListener('change', playVolumePreview);
  document.getElementById('fullscreenToggle').addEventListener('change', event => setFullscreen(event.target.checked));
}


/**
 * Setzt den Schalter eines Eingabefelds auf den gespeicherten Wert.
 * @param {HTMLInputElement} input - Feld mit data-setting="name"
 * @param {string|number|boolean} value - gespeicherter Wert
 */
function setInputValue(input, value) {
  if (input.type === 'checkbox') {
    input.checked = value;
  } else {
    input.value = value;
  }
}


/**
 * @returns {NodeListOf<HTMLInputElement>} die Lautstärke-Regler im Optionsmenü
 */
function getVolumeSliders() {
  return document.querySelectorAll('.option-control input[type="range"]');
}


/**
 * Zeigt den Wert eines Lautstärke-Reglers in Prozent an und füllt den Balken bis zum Regler (CSS --value).
 * @param {HTMLInputElement} input - Regler im Optionsmenü
 */
function updateRangeValue(input) {
  input.style.setProperty('--value', `${input.value}%`);
  input.nextElementSibling.textContent = `${input.value}%`;
}


/**
 * Speichert die Lautstärke und wendet sie sofort an, noch während der Regler gezogen wird.
 * @param {HTMLInputElement} input - Regler mit data-setting="musicVolume" oder "soundVolume"
 */
function changeVolume(input) {
  updateRangeValue(input);
  saveSetting(input.dataset.setting, Number(input.value));
  soundManager.applySettings(loadSettings());
}


/** Spielt nach dem Loslassen des Effekt-Reglers einen Sound als Hörprobe. */
function playVolumePreview() {
  soundManager.play('coin');
}


/**
 * Sperrt die Lautstärke-Regler beim Stummschalten.
 * @param {boolean} isMuted - true, wenn der Ton aus ist
 */
function updateVolumeSliders(isMuted) {
  for (const input of getVolumeSliders()) {
    input.disabled = isMuted;
  }
}


/**
 * Zeigt den gewählten Wert an und sperrt den Pfeil am Anfang bzw. Ende der Liste.
 * @param {string} name - Einstellung, z. B. difficulty
 * @param {string|number} value - gespeicherter Wert
 */
function renderOptionStep(name, value) {
  const steps = OPTION_STEPS[name];
  const index = Math.max(
    steps.findIndex(step => step.value === value),
    0
  );
  renderOptionLabel(document.getElementById(`${name}Label`), steps[index]);
  document.getElementById(`${name}Prev`).disabled = index === 0;
  document.getElementById(`${name}Next`).disabled = index === steps.length - 1;
}


/**
 * Beschriftet einen Wert. Übersetzte Werte bekommen data-i18n, damit sie beim Sprachwechsel mitwechseln.
 * @param {HTMLElement} label - Element für den Text
 * @param {{i18n: string, label: string}} step - Eintrag aus OPTION_STEPS
 */
function renderOptionLabel(label, step) {
  if (step.i18n) {
    label.dataset.i18n = step.i18n;
    label.textContent = t(step.i18n);
  } else {
    delete label.dataset.i18n;
    label.textContent = step.label;
  }
}


/**
 * Geht in der Liste einen Wert weiter oder zurück, speichert ihn und wendet ihn sofort an.
 * @param {string} name - Einstellung
 * @param {number} direction - -1 zurück, 1 weiter
 */
function stepOption(name, direction) {
  const steps = OPTION_STEPS[name];
  const index = steps.findIndex(step => step.value === loadSettings()[name]);
  const next = steps[Math.min(Math.max(index + direction, 0), steps.length - 1)];
  saveSetting(name, next.value);
  renderOptionStep(name, next.value);
  applySettings(loadSettings());
}


/**
 * Speichert eine geänderte Einstellung und wendet sie sofort an.
 * @param {HTMLInputElement|HTMLSelectElement} input - Schalter mit data-setting="name"
 */
function changeSetting(input) {
  const value = input.type === 'checkbox' ? input.checked : input.value;
  saveSetting(input.dataset.setting, value);
  applySettings(loadSettings());
}


/**
 * Wendet alle Einstellungen an. Menübilder, Texte und Auflösung ändern sich sofort, die Bilder im Spiel
 * ab dem nächsten Levelstart.
 * @param {Object} settings - Einstellungen wie in DEFAULT_SETTINGS
 */
function applySettings(settings) {
  areHitboxesVisible = settings.showHitboxes;
  applySoundSettings(settings);
  applyTextureStyle(settings.textureStyle);
  renderTexts();
  setRenderScale(settings.renderScale);
  document.getElementById('fpsCounter').classList.toggle('d-none', !settings.showFps);
}
