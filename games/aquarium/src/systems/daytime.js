export function periodAt(hour) {
  if (hour >= 6 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

export function currentPeriod(date = new Date()) {
  return periodAt(date.getHours());
}

export function resolvePeriod(setting, date = new Date()) {
  return setting && setting !== 'auto' ? setting : currentPeriod(date);
}
