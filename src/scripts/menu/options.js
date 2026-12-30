/**
 * Options with arrows, the name is the setting (ids in the HTML: <name>Label, <name>Prev, <name>Next).
 * i18n: translation key, label: fixed text (numbers)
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


/** Sets the controls of the options menu to the saved settings. */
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


/** Registers the events of the volume sliders and toggles in the options menu. */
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
 * Sets an input field to the saved value.
 * @param {HTMLInputElement} input - The field with data-setting="name".
 * @param {string|number|boolean} value - The saved value.
 */
function setInputValue(input, value) {
  if (input.type === 'checkbox') {
    input.checked = value;
  } else {
    input.value = value;
  }
}


/**
 * Returns the sliders for music and sound effects.
 * @returns {NodeListOf<HTMLInputElement>} The volume sliders of the options menu.
 */
function getVolumeSliders() {
  return document.querySelectorAll('.optionControl input[type="range"]');
}


/**
 * Shows the value of a volume slider in percent and fills the bar up to the handle (CSS --value).
 * @param {HTMLInputElement} input - The slider in the options menu.
 */
function updateRangeValue(input) {
  input.style.setProperty('--value', `${input.value}%`);
  input.nextElementSibling.textContent = `${input.value}%`;
}


/**
 * Saves the volume and applies it immediately while the slider is moved.
 * @param {HTMLInputElement} input - The slider with data-setting="musicVolume" or "soundVolume".
 */
function changeVolume(input) {
  updateRangeValue(input);
  saveSetting(input.dataset.setting, Number(input.value));
  soundManager.applySettings(loadSettings());
}


/** Plays a sound as a preview after the effects slider is released. */
function playVolumePreview() {
  soundManager.play('coin');
}


/**
 * Disables the volume sliders while the sound is muted.
 * @param {boolean} isMuted - True if the sound is off.
 */
function updateVolumeSliders(isMuted) {
  for (const input of getVolumeSliders()) {
    input.disabled = isMuted;
  }
}


/**
 * Shows the selected value and disables the arrow at the start or end of the list.
 * @param {string} name - The setting, e.g. difficulty.
 * @param {string|number} value - The saved value.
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
 * Labels a value. Translated values get data-i18n, so that they change with the language.
 * @param {HTMLElement} label - The element for the text.
 * @param {{i18n: string, label: string}} step - The entry from OPTION_STEPS.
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
 * Moves one value forward or back in the list, saves it and applies it immediately.
 * @param {string} name - The setting.
 * @param {number} direction - -1 for back, 1 for forward.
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
 * Saves a changed setting and applies it immediately.
 * @param {HTMLInputElement|HTMLSelectElement} input - The control with data-setting="name".
 */
function changeSetting(input) {
  const value = input.type === 'checkbox' ? input.checked : input.value;
  saveSetting(input.dataset.setting, value);
  applySettings(loadSettings());
}


/**
 * Applies all settings. Menu images, texts and the resolution change immediately, the images in the game with the
 * next level start.
 * @param {Object} settings - The settings as in DEFAULT_SETTINGS.
 */
function applySettings(settings) {
  areHitboxesVisible = settings.showHitboxes;
  applySoundSettings(settings);
  applyTextureStyle(settings.textureStyle);
  renderTexts();
  setRenderScale(settings.renderScale);
  document.getElementById('fpsCounter').classList.toggle('d-none', !settings.showFps);
}
