// Cars drive on the road: right-bound in the near (lower) lane, left-bound in the far lane.
export const LANES = { '1': 208, '-1': 194 };
export const CAR_COLORS = ['#d6405e', '#4a8fd6', '#f2c14e', '#e8913c', '#5aa86a'];
export const MAX_CARS = 3;
export const CAR_LENGTH = 22;
const GAP = 46;

export function nextCarDelay(rand) {
  return 4 + rand() * 7;
}

export function planCar(rand, [min, max]) {
  const dir = rand() < 0.5 ? 1 : -1;
  return {
    dir,
    color: Math.floor(rand() * CAR_COLORS.length),
    speed: 38 + rand() * 30,
    x: dir > 0 ? min - CAR_LENGTH : max + CAR_LENGTH,
    endX: dir > 0 ? max + CAR_LENGTH : min - CAR_LENGTH,
    feetY: LANES[dir],
  };
}

export function stepCar(car, dt) {
  car.x += car.dir * car.speed * dt;
  return car.dir > 0 ? car.x >= car.endX : car.x <= car.endX;
}

// A new car may enter only when no car in the same lane is still near the entrance.
export function laneClear(cars, plan) {
  return cars.every((c) => c.dir !== plan.dir || Math.abs(c.x - plan.x) > GAP);
}
