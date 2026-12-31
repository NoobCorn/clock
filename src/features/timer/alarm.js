import { ALARM_SOUNDS } from '../../config/alarm-sounds.js';
import { state } from '../../state.js';
import { saveSettings } from '../../storage.js';
import { ensureAudioCtx } from '../../utils/audio.js';

// The sound can be chosen in two places: the settings panel and below the timer.
const alarmSoundSelect = document.getElementById('alarmSoundSelect');
const timerAlarmSoundSelect = document.getElementById('timerAlarmSoundSelect');
const previewAlarmBtn = document.getElementById('previewAlarmBtn');
const timerPreviewAlarmBtn = document.getElementById('timerPreviewAlarmBtn');
const timerAlarmBanner = document.getElementById('timerAlarmBanner');
const ringProgress = document.getElementById('ringProgress');

let alarmIntervalId = null;

export function setupAlarmSounds() {
  renderAlarmSounds();

  alarmSoundSelect.addEventListener('change', (e) => setAlarmSound(e.target.value));
  timerAlarmSoundSelect.addEventListener('change', (e) => setAlarmSound(e.target.value));
  previewAlarmBtn.addEventListener('click', previewSelectedSound);
  timerPreviewAlarmBtn.addEventListener('click', previewSelectedSound);
}

function renderAlarmSounds() {
  const optionsHTML = ALARM_SOUNDS.map(
    (sound) => `<option value="${sound.name}">${sound.name}</option>`,
  ).join('');
  alarmSoundSelect.innerHTML = optionsHTML;
  timerAlarmSoundSelect.innerHTML = optionsHTML;
  alarmSoundSelect.value = state.alarmSound;
  timerAlarmSoundSelect.value = state.alarmSound;
}

function setAlarmSound(name) {
  state.alarmSound = name;
  alarmSoundSelect.value = name;
  timerAlarmSoundSelect.value = name;
  saveSettings();
}

/** Shows the saved sound, or the first one if the saved sound no longer exists. */
export function applyAlarmSound() {
  if (!ALARM_SOUNDS.some((s) => s.name === state.alarmSound)) {
    state.alarmSound = ALARM_SOUNDS[0].name;
  }
  alarmSoundSelect.value = state.alarmSound;
  timerAlarmSoundSelect.value = state.alarmSound;
}

function previewSelectedSound() {
  const ctx = ensureAudioCtx();
  getSelectedAlarmSound().play(ctx, ctx.currentTime);
}

function getSelectedAlarmSound() {
  return ALARM_SOUNDS.find((s) => s.name === state.alarmSound) || ALARM_SOUNDS[0];
}

/** Rings until `stopAlarm` is called. */
export function startAlarm() {
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  stopAlarm();

  state.timerAlarming = true;
  timerAlarmBanner.classList.add('active');
  ringProgress.classList.add('alarm-pulse');

  const sound = getSelectedAlarmSound();
  const playCycle = () => sound.play(ctx, ctx.currentTime);
  playCycle();
  alarmIntervalId = setInterval(playCycle, sound.period);
}

export function stopAlarm() {
  if (alarmIntervalId) {
    clearInterval(alarmIntervalId);
    alarmIntervalId = null;
  }
  state.timerAlarming = false;
  timerAlarmBanner.classList.remove('active');
  ringProgress.classList.remove('alarm-pulse');
}
