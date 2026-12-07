export function brightnessFor({ dark, raining }) {
  return Math.round(2600 - dark * 900 - (raining ? 300 : 0));
}

export function volumeCurve(value) {
  return value * value;
}
