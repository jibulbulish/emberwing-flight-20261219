// Kestrel Vale: a deterministic procedural valley — layered ridges, a winding
// river, a lake, pine forest, the town of Emberfall and one grass-and-asphalt
// runway. Everything is an analytic height function, so the world is the same
// on every machine and needs no assets.

export const WATER_Y = 6;
export const RUNWAY = { x: 0, z: 0, heading: 0, length: 620, width: 46 };

function ridge(x, z, fx, fz, phase) {
  return Math.abs(Math.sin(x * fx + z * fz + phase));
}

export function terrainHeight(x, z) {
  // Valley floor rolling gently, walls rising to snow ridges on both sides.
  const across = Math.abs(x) / 2600;
  const walls = Math.pow(Math.max(0, across - 0.18), 1.7) * 1500;
  const far = Math.pow(Math.max(0, (Math.abs(z) - 5200) / 2600), 1.6) * 900;
  let h = 26
    + Math.sin(x * 0.0011 + 1.7) * 34
    + Math.cos(z * 0.0009 - 0.6) * 30
    + Math.sin((x + z) * 0.0021) * 16
    + walls + far;
  // Craggy detail that grows with altitude so peaks look torn, meadows smooth.
  const crag = Math.min(1, h / 420);
  h += (ridge(x, z, 0.0042, 0.0031, 0.8) - 0.5) * 150 * crag;
  h += (ridge(x, z, 0.011, -0.008, 2.4) - 0.5) * 46 * crag;
  // The river carves a soft channel down the valley, bending as it goes.
  const riverX = Math.sin(z * 0.00055) * 620 - 420;
  const riverD = Math.abs(x - riverX);
  if (riverD < 260) h = h * (riverD / 260) + (WATER_Y - 4) * (1 - riverD / 260);
  // Lake Embermere, south-west of the field.
  const lakeD = Math.hypot(x + 1500, z - 2300);
  if (lakeD < 780) h = Math.min(h, WATER_Y - 3 + Math.max(0, lakeD - 560) * 0.06);
  // Flatten the airfield plateau around the runway.
  const fieldD = Math.max(Math.abs(x - RUNWAY.x) / 340, Math.abs(z - RUNWAY.z) / 560);
  if (fieldD < 1.6) {
    const t = Math.min(1, Math.max(0, (fieldD - 0.75) / 0.85));
    h = 30 * (1 - t) + h * t;
  }
  return h;
}

export function isWater(x, z) {
  return terrainHeight(x, z) < WATER_Y + 0.5;
}

// Deterministic scatter: pines on the slopes, houses in Emberfall, hay bales
// and windmills on the meadow. A seeded hash keeps every flight identical.
function hash2(i, j) {
  let n = (i * 374761393 + j * 668265263) | 0;
  n = (n ^ (n >> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

export function scatterNear(cx, cz, radius) {
  const out = [];
  const cell = 90;
  const i0 = Math.floor((cx - radius) / cell), i1 = Math.floor((cx + radius) / cell);
  const j0 = Math.floor((cz - radius) / cell), j1 = Math.floor((cz + radius) / cell);
  for (let i = i0; i <= i1; i++) {
    for (let j = j0; j <= j1; j++) {
      const r = hash2(i, j);
      const x = i * cell + hash2(j, i + 91) * cell;
      const z = j * cell + hash2(i + 57, j) * cell;
      const h = terrainHeight(x, z);
      if (h < WATER_Y + 2) continue;
      const townD = Math.hypot(x - 780, z - 1150);
      if (townD < 520 && r < 0.62) {
        out.push({ kind: 'house', x, z, y: h, s: 13 + r * 16, rot: hash2(i, j + 7) * 3.14, warm: hash2(j, i + 3) });
      } else if (h > 60 && h < 520 && r < 0.55) {
        out.push({ kind: 'pine', x, z, y: h, s: 15 + r * 22 });
      } else if (h <= 60 && r < 0.10) {
        out.push({ kind: 'bale', x, z, y: h, s: 4 + r * 30 });
      }
    }
  }
  // Two windmills on named knolls, always there to navigate by.
  out.push({ kind: 'windmill', x: -640, z: 760, y: terrainHeight(-640, 760), s: 34 });
  out.push({ kind: 'windmill', x: 980, z: -1240, y: terrainHeight(980, -1240), s: 30 });
  out.push({ kind: 'lighthouse', x: -880, z: 1780, y: terrainHeight(-880, 1780), s: 40 });
  return out;
}

// The ring course: twelve gates that tour the vale — down the river, over the
// lake, through the town gap, up to the ridge and home to the runway.
export const RINGS = [
  { x: 0, y: 150, z: 900 }, { x: -260, y: 170, z: 1700 },
  { x: -700, y: 150, z: 2350 }, { x: -1350, y: 190, z: 2500 },
  { x: -1650, y: 260, z: 1650 }, { x: -1200, y: 340, z: 800 },
  { x: -520, y: 300, z: 250 }, { x: 240, y: 240, z: 620 },
  { x: 760, y: 210, z: 1180 }, { x: 1150, y: 300, z: 520 },
  { x: 900, y: 420, z: -420 }, { x: 320, y: 300, z: -760 },
];
export const RING_RADIUS = 46;
