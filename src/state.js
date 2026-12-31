// The single shared state object. Tasks live separately in features/tasks/task-store.js.
export const state = {
  // Saved between visits, see src/storage.js.
  mode: 'clock',
  theme: 'Midnight',
  font: 'Inter',
  clockStyle: 'minimal',
  showSeconds: true,
  showDate: true,
  timeFormat: '12',
  timezone: 'local',
  gradientOn: false,
  gradientMovement: false,
  gradientStyle: 'linear',
  showDayProgress: false,
  showWeekProgress: false,
  showYearProgress: false,
  alarmSound: 'Classic Beep',

  // Timer, not saved: a running timer does not survive a reload.
  timerRunning: false,
  timerTime: 0, // seconds left
  timerTotal: 0, // seconds the ring started with
  timerEndAt: 0, // timestamp in milliseconds

  // Duration last chosen by the visitor (saved), restored by the reset button.
  lastSetHours: 0,
  lastSetMinutes: 5,
  lastSetSeconds: 0,

  timerAlarming: false,
};
