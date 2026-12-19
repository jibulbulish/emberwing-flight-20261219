// Screenshot states (?shot=1..4): frozen, real moments of the game exactly as
// it plays — the cover chase view to the first gate, the river run at dusk,
// the turn over Emberfall town, and the landing approach to runway 36.

export function applyShot(f, name) {
  if (name === '1') {
    Object.assign(f, {
      x: -18, y: 160, z: 500, heading: 0.03, pitch: 0.03, roll: -0.12,
      speed: 56, throttle: 0.78, fuel: 94, hull: 100, gearDown: false,
      time: 38, score: 0, ring: 0, ringsHit: 0, vspeed: 1.6,
      message: 'Gate 1 ahead — thread the golden ring', messageUntil: 1e9,
    });
  } else if (name === '2') {
    Object.assign(f, {
      x: -430, y: 168, z: 1960, heading: -0.52, pitch: -0.02, roll: 0.38,
      speed: 61, throttle: 0.82, fuel: 81, hull: 100, gearDown: false,
      time: 96, score: 1850, ring: 2, ringsHit: 2, vspeed: -1.2,
      message: 'Gate 2 threaded  +640', messageUntil: 1e9,
    });
  } else if (name === '3') {
    Object.assign(f, {
      x: 330, y: 238, z: 760, heading: 0.85, pitch: 0.05, roll: -0.46,
      speed: 49, throttle: 0.66, fuel: 67, hull: 96, gearDown: false,
      time: 171, score: 4720, ring: 8, ringsHit: 8, vspeed: 2.4,
      message: 'Over Emberfall — gate 9 by the water tower', messageUntil: 1e9,
    });
  } else if (name === '4') {
    Object.assign(f, {
      x: -12, y: 92, z: -700, heading: 0.015, pitch: -0.055, roll: 0.05,
      speed: 34, throttle: 0.34, fuel: 52, hull: 100, gearDown: true, flaps: 1,
      time: 264, score: 9340, ring: 0, ringsHit: 12, vspeed: -2.1,
      message: 'Final approach, runway 36 — PAPI whites, gear down', messageUntil: 1e9,
    });
  }
  return f;
}
