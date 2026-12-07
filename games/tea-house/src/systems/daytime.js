export const PERIODS = ['morning', 'day', 'evening', 'night'];
export const SCENERY_OPTIONS = ['auto', ...PERIODS];

export function periodAt(hour) {
  if (hour >= 6 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

export const resolvePeriod = (setting, date = new Date()) =>
  setting === 'auto' ? periodAt(date.getHours()) : setting;
