export function stepSwim({ x, vx }, min, max, dt) {
  let nx = x + vx * dt;
  let nvx = vx;
  if (nx >= max) {
    nx = max;
    nvx = -Math.abs(vx);
  } else if (nx <= min) {
    nx = min;
    nvx = Math.abs(vx);
  }
  return { x: nx, vx: nvx };
}

export function bobOffset(t, amp, freq, phase) {
  return Math.sin(t * freq + phase) * amp;
}
