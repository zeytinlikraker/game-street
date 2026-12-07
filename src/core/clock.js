const SKIES = {
  night: ['#14122a', '#1d1a3a', '#2a2548', '#3d3260', '#5a4570'],
  dawn: ['#3b3a6b', '#6b5a8a', '#b3718a', '#e29a7a', '#f3c68a'],
  day: ['#6db7e6', '#85c6ec', '#a0d4f0', '#bde2f2', '#d9eef0'],
  dusk: ['#2f3a6e', '#5a4a86', '#a05a86', '#e0805e', '#f2b06a'],
};

const DARKNESS = { night: 1, dawn: 0.5, day: 0, dusk: 0.5 };

const KEYS = [
  [0, 'night'],
  [5, 'night'],
  [6.5, 'dawn'],
  [8, 'day'],
  [17, 'day'],
  [18.5, 'dusk'],
  [20, 'night'],
  [24, 'night'],
];

export function hourOf(date) {
  return date.getHours() + date.getMinutes() / 60;
}

export function mixColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function skyAt(hour) {
  let i = 0;
  while (i < KEYS.length - 2 && hour >= KEYS[i + 1][0]) i++;
  const [h0, n0] = KEYS[i];
  const [h1, n1] = KEYS[i + 1];
  const t = Math.min(1, Math.max(0, (hour - h0) / (h1 - h0)));
  return {
    sky: SKIES[n0].map((c, k) => mixColor(c, SKIES[n1][k], t)),
    dark: DARKNESS[n0] + (DARKNESS[n1] - DARKNESS[n0]) * t,
  };
}

export function isDark(hour) {
  return skyAt(hour).dark >= 0.5;
}

export const TIME_HOURS = { day: 12, dusk: 18.75, night: 23 };

export function effectiveHour(date, mode) {
  return mode in TIME_HOURS ? TIME_HOURS[mode] : hourOf(date);
}

export function formatClock(hour) {
  const total = Math.round(hour * 60) % 1440;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

export function gloom(color, raining) {
  return raining ? mixColor(color, '#596074', 0.35) : color;
}
