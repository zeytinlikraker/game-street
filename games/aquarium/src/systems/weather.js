export function weatherFor(date = new Date()) {
  const day = date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate();
  return ((Math.imul(day, 2654435761) >>> 0) % 100) < 22 ? 'rain' : 'clear';
}
