// Theme, gradient and font.
import { FONTS } from '../../config/fonts.js';
import { THEMES } from '../../config/themes.js';
import { state } from '../../state.js';
import { saveSettings } from '../../storage.js';

const gradientToggle = document.getElementById('gradientToggle');
const gradientOptions = document.getElementById('gradientOptions');
const gradientMovementToggle = document.getElementById('gradientMovementToggle');

export function setupAppearance() {
  renderThemes();
  renderFonts();

  gradientToggle.addEventListener('click', () => {
    state.gradientOn = !state.gradientOn;
    updateGradientToggle();
    applyThemeBackground();
    saveSettings();
  });

  gradientMovementToggle.addEventListener('click', () => {
    state.gradientMovement = !state.gradientMovement;
    updateGradientMovementToggle();
    applyThemeBackground();
    saveSettings();
  });

  document.querySelectorAll('.gradient-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gradient-option').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.gradientStyle = btn.dataset.gradient;
      applyThemeBackground();
      saveSettings();
    });
  });
}

/** Shows the saved theme and font, or the first ones (Midnight, Inter) if they do not exist. */
export function applyAppearance() {
  if (!THEMES.some((t) => t.name === state.theme)) state.theme = THEMES[0].name;
  if (!FONTS.some((f) => f.name === state.font)) state.font = FONTS[0].name;

  selectTheme(state.theme);
  selectFont(state.font);
  applyThemeBackground();
  updateGradientToggle();
  updateGradientMovementToggle();
}

function renderThemes() {
  const group = document.getElementById('themeGroup');
  group.innerHTML = THEMES.map(
    (theme) =>
      `<div class="theme-preview ${theme.class} ${state.theme === theme.name ? 'active' : ''}" 
             data-theme="${theme.name}" 
             title="${theme.name}">Aa</div>`,
  ).join('');

  group.querySelectorAll('.theme-preview').forEach((el) => {
    el.addEventListener('click', () => selectTheme(el.dataset.theme));
  });
}

function renderFonts() {
  const group = document.getElementById('fontGroup');
  group.innerHTML = FONTS.map(
    (font) =>
      `<div class="font-preview ${font.class} ${state.font === font.name ? 'active' : ''}" 
             data-font="${font.name}">
            ${font.name}
        </div>`,
  ).join('');

  group.querySelectorAll('.font-preview').forEach((el) => {
    el.addEventListener('click', () => selectFont(el.dataset.font));
  });
}

function selectTheme(themeName) {
  state.theme = themeName;
  const theme = THEMES.find((t) => t.name === themeName);

  document.documentElement.style.setProperty('--bg-primary', theme.gradient1);
  document.documentElement.style.setProperty('--text-primary', theme.textColor);
  document.documentElement.style.setProperty('--text-secondary', theme.textSecondary);
  document.documentElement.style.setProperty('--accent', theme.textColor);
  document.documentElement.style.setProperty('--gradient-1', theme.gradient1);
  document.documentElement.style.setProperty('--gradient-2', theme.gradient2);

  document.querySelectorAll('.theme-preview').forEach((el) => {
    el.classList.toggle('active', el.dataset.theme === themeName);
  });

  applyThemeBackground();
  saveSettings();
}

function selectFont(fontName) {
  state.font = fontName;
  const font = FONTS.find((f) => f.name === fontName);
  document.body.classList.remove(
    ...Array.from(document.body.classList).filter((c) => c.startsWith('font-')),
  );
  document.body.classList.add(font.class);

  document.querySelectorAll('.font-preview').forEach((el) => {
    el.classList.toggle('active', el.dataset.font === fontName);
  });

  saveSettings();
}

function applyThemeBackground() {
  const body = document.body;
  body.classList.remove(
    'gradient-on',
    'gradient-diagonal',
    'gradient-radial',
    'gradient-movement-off',
  );

  if (state.gradientOn) {
    body.classList.add('gradient-on', `gradient-${state.gradientStyle}`);
    if (!state.gradientMovement) {
      body.classList.add('gradient-movement-off');
    }
  }
}

function updateGradientToggle() {
  if (state.gradientOn) {
    gradientToggle.classList.add('on');
    gradientOptions.style.display = 'block';
  } else {
    gradientToggle.classList.remove('on');
    gradientOptions.style.display = 'none';
  }
}

function updateGradientMovementToggle() {
  if (state.gradientMovement) {
    gradientMovementToggle.classList.add('on');
  } else {
    gradientMovementToggle.classList.remove('on');
  }
}
