// Renderer: a software 3D chase camera over the vale. Terrain is a projected
// heightfield mesh shaded by altitude and slope, the river and lake catch the
// sunset, and the Emberwing herself is drawn as a lit, banking airframe with a
// spinning prop, nav lights and exhaust shimmer — no images, all geometry.

import { terrainHeight, scatterNear, RUNWAY, RINGS, RING_RADIUS, WATER_Y } from './world.js';

const W = 1280, H = 720;

export function makeCamera(f) {
  const back = 46, up = 15;
  const cx = f.x - Math.sin(f.heading) * back;
  const cz = f.z - Math.cos(f.heading) * back;
  const cy = Math.max(f.y + up, terrainHeight(cx, cz) + 9);
  return {
    x: cx, y: cy, z: cz,
    sinH: Math.sin(f.heading), cosH: Math.cos(f.heading),
    pitch: f.pitch * 0.55 - 0.10, roll: f.roll * 0.42,
  };
}

// World point -> screen point (null when behind the camera).
export function project(cam, x, y, z) {
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  const fwd = dx * cam.sinH + dz * cam.cosH;
  if (fwd < 4) return null;
  const side = dx * cam.cosH - dz * cam.sinH;
  const focal = 760;
  let sx = W / 2 + (side / fwd) * focal;
  let sy = H * 0.46 - ((dy / fwd) - Math.tan(cam.pitch)) * focal;
  // Bank the whole world a little against the wing, like a real chase cam.
  const rx = sx - W / 2, ry = sy - H / 2;
  const cr = Math.cos(cam.roll), sr = Math.sin(cam.roll);
  sx = W / 2 + rx * cr - ry * sr;
  sy = H / 2 + rx * sr + ry * cr;
  return { x: sx, y: sy, d: fwd, s: focal / fwd };
}

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}
function css(c, a = 1) { return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; }

// Golden-hour palette: meadow green, pine shadow, warm rock, snow, river glass.
function groundColor(h, slope, dist) {
  let c;
  if (h < WATER_Y + 1) c = [64, 128, 168];
  else if (h < 34) c = mix([86, 138, 66], [122, 158, 74], (h - 6) / 28);
  else if (h < 120) c = mix([74, 122, 62], [52, 96, 58], (h - 34) / 86);
  else if (h < 300) c = mix([52, 96, 58], [96, 92, 74], (h - 120) / 180);
  else if (h < 520) c = mix([96, 92, 74], [128, 112, 98], (h - 300) / 220);
  else c = mix([128, 112, 98], [240, 238, 246], Math.min(1, (h - 520) / 260));
  const shade = 1 - Math.min(0.42, slope * 0.55);
  c = [c[0] * shade, c[1] * shade, c[2] * shade];
  // Aerial perspective: far ridges melt into the amber haze.
  const haze = Math.min(0.72, dist / 7200);
  return mix(c, [238, 178, 132], haze);
}

export function drawSky(ctx, f) {
  // Dawn patrol: cobalt overhead melting through rose and apricot to a
  // honeyed horizon, so the vale below reads green and alive, not dusk-dim.
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.78);
  g.addColorStop(0, '#27407c'); g.addColorStop(0.30, '#5d6fb4');
  g.addColorStop(0.55, '#c97a8e'); g.addColorStop(0.78, '#f49c63');
  g.addColorStop(0.93, '#ffc46b'); g.addColorStop(1, '#ffe3a3');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // A faint rainbow stands over the eastern meadows after the night rain.
  ctx.save();
  ctx.globalAlpha = 0.20; ctx.lineWidth = 13;
  const rainbow = ['#ff6b6b', '#ffa94d', '#ffd93d', '#6bcb77', '#4d96ff', '#9b5de5'];
  rainbow.forEach((col, i) => {
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.arc(W * 0.86, H * 0.66, 300 - i * 14, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  });
  ctx.restore();
  // The sun climbs over the north-east ridge, ahead-left on the gate run;
  // it slides across the sky as you turn, with rays and a warm halo.
  const sunAz = -0.20;
  let rel = ((sunAz - f.heading) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
  const sx = W / 2 + Math.tan(rel) * 760, sy = H * 0.335;
  if (Math.abs(rel) < 1.2) {
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 340);
    glow.addColorStop(0, 'rgba(255,236,190,0.95)');
    glow.addColorStop(0.18, 'rgba(255,196,120,0.55)');
    glow.addColorStop(1, 'rgba(255,170,100,0)');
    ctx.fillStyle = glow; ctx.fillRect(sx - 340, sy - 340, 680, 680);
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill();
  }
  // Early stars up top, birds coming home across the light.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = ((i * 197.3) % W), y = ((i * 89.7) % 190);
    ctx.globalAlpha = 0.25 + (i % 5) * 0.13;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(40,32,54,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = 240 + i * 118 + Math.sin(f.time * 0.4 + i) * 22;
    const by = 168 + (i % 3) * 34 + Math.sin(f.time * 1.7 + i * 2) * 5;
    const flap = Math.sin(f.time * 6 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 13, by + flap); ctx.stroke();
  }
  // Three festival balloons drift over the vale, striped and bobbing, each
  // with its little wicker basket — landmarks you can steer by.
  const balloons = [
    { x: 300, y: 150, s: 1.0, cols: ['#e63946', '#f6ecd8', '#e63946', '#f6ecd8'] },
    { x: 980, y: 112, s: 0.72, cols: ['#2a9d8f', '#f4d35e', '#2a9d8f', '#f4d35e'] },
    { x: 1120, y: 205, s: 0.5, cols: ['#7b5ea7', '#f6ecd8', '#e88ca0', '#f6ecd8'] },
  ];
  for (const b of balloons) {
    const bob = Math.sin(f.time * 0.5 + b.x) * 7;
    const bx = b.x + Math.sin(f.time * 0.07 + b.y) * 16, by = b.y + bob, s = b.s;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(bx, by, 34 * s, 40 * s, 0, 0, 7); ctx.clip();
    b.cols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(bx - 34 * s + i * 17 * s, by - 42 * s, 17 * s, 84 * s);
    });
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.ellipse(bx - 13 * s, by - 16 * s, 9 * s, 18 * s, -0.4, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(60,42,30,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - 15 * s, by + 34 * s); ctx.lineTo(bx - 8 * s, by + 52 * s);
    ctx.moveTo(bx + 15 * s, by + 34 * s); ctx.lineTo(bx + 8 * s, by + 52 * s);
    ctx.stroke();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(bx - 9 * s, by + 52 * s, 18 * s, 13 * s);
    ctx.fillStyle = '#6e4525';
    ctx.fillRect(bx - 9 * s, by + 52 * s, 18 * s, 4 * s);
  }
}

export function drawTerrain(ctx, cam, f) {
  const step = 95, range = 4600;
  const quads = [];
  const gx0 = Math.floor((f.x - range) / step), gx1 = Math.ceil((f.x + range) / step);
  const gz0 = Math.floor((f.z - range) / step), gz1 = Math.ceil((f.z + range) / step);
  for (let i = gx0; i < gx1; i++) {
    for (let j = gz0; j < gz1; j++) {
      const x0 = i * step, z0 = j * step;
      const cx = x0 + step / 2, cz = z0 + step / 2;
      const fwd = (cx - cam.x) * cam.sinH + (cz - cam.z) * cam.cosH;
      if (fwd < 20 || fwd > range) continue;
      const side = Math.abs((cx - cam.x) * cam.cosH - (cz - cam.z) * cam.sinH);
      if (side > fwd * 1.25 + 320) continue;
      quads.push({ i, j, d: fwd });
    }
  }
  quads.sort((a, b) => b.d - a.d);
  for (const q of quads) {
    const x0 = q.i * step, z0 = q.j * step;
    const pts = [[x0, z0], [x0 + step, z0], [x0 + step, z0 + step], [x0, z0 + step]]
      .map(([x, z]) => project(cam, x, terrainHeight(x, z), z));
    if (pts.some(p => !p)) continue;
    const hc = terrainHeight(x0 + step / 2, z0 + step / 2);
    const slope = Math.abs(terrainHeight(x0 + step, z0) - terrainHeight(x0, z0)) / step
      + Math.abs(terrainHeight(x0, z0 + step) - terrainHeight(x0, z0)) / step;
    let col = groundColor(hc, slope, q.d);
    // Patchwork farmland on the flat valley floor: wheat gold, young green,
    // ploughed umber and lavender, in big hedged fields a pilot reads at once.
    if (hc > WATER_Y + 2 && hc < 62 && slope < 0.16 && q.d < 3400) {
      const fi = Math.floor(q.i / 3), fj = Math.floor(q.j / 3);
      let hn = (fi * 374761393 + fj * 668265263) | 0;
      hn = Math.imul(hn ^ (hn >> 13), 1274126177);
      const pick = ((hn ^ (hn >> 16)) >>> 0) % 6;
      const fields = [
        [196, 168, 84], [110, 168, 82], [128, 96, 64],
        [150, 132, 178], [88, 150, 96], [214, 188, 110],
      ];
      if (pick < 5) col = mix(col, fields[pick], 0.55);
    }
    // Sun glitter on the river and lake: bright flecks that twinkle as the
    // camera moves, so the water reads as water from a thousand feet.
    if (hc < WATER_Y + 1) {
      const tw = Math.sin(q.i * 12.9898 + q.j * 78.233 + f.time * 2.2) * 43758.5453;
      if (tw - Math.floor(tw) > 0.82) col = mix(col, [255, 226, 170], 0.65);
    }
    ctx.fillStyle = css(col);
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let k = 1; k < 4; k++) ctx.lineTo(pts[k].x, pts[k].y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

export function drawRunway(ctx, cam, f) {
  const hw = RUNWAY.width / 2, hl = RUNWAY.length / 2, y = 30.6;
  const corner = (dx, dz) => project(cam, RUNWAY.x + dx, y, RUNWAY.z + dz);
  const slab = [corner(-hw, -hl), corner(hw, -hl), corner(hw, hl), corner(-hw, hl)];
  if (slab.some(p => !p)) return;
  ctx.fillStyle = '#3c4048';
  ctx.beginPath(); slab.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.closePath(); ctx.fill();
  // Threshold bars, centreline dashes and the numbers of runway 36.
  ctx.fillStyle = '#f4f1e6';
  for (let k = -3; k <= 3; k++) {
    const a = corner(k * 6 - 1.6, -hl + 8), b = corner(k * 6 + 1.6, -hl + 8);
    const c = corner(k * 6 + 1.6, -hl + 44), d = corner(k * 6 - 1.6, -hl + 44);
    if ([a, b, c, d].some(p => !p)) continue;
    ctx.beginPath(); [a, b, c, d].forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath(); ctx.fill();
  }
  for (let z = -hl + 80; z < hl - 40; z += 74) {
    const a = corner(-1.1, z), b = corner(1.1, z), c = corner(1.1, z + 36), d = corner(-1.1, z + 36);
    if ([a, b, c, d].some(p => !p)) continue;
    ctx.beginPath(); [a, b, c, d].forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath(); ctx.fill();
  }
  // Edge lights and PAPI: four lamps that blush red when you sink low.
  for (let z = -hl; z <= hl; z += 62) {
    for (const dx of [-hw - 3, hw + 3]) {
      const p = corner(dx, z); if (!p) continue;
      ctx.fillStyle = 'rgba(255,214,140,0.95)';
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.4, p.s * 1.5), 0, 7); ctx.fill();
    }
  }
  const glide = Math.atan2(f.y - 30, Math.max(60, -f.z)) * 180 / Math.PI;
  for (let k = 0; k < 4; k++) {
    const p = corner(-hw - 16 - k * 7, -hl + 120); if (!p) continue;
    ctx.fillStyle = glide > 2.6 + k * 0.35 ? '#ffffff' : '#ff4b3e';
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(2, p.s * 2.2), 0, 7); ctx.fill();
  }
}

export function drawRings(ctx, cam, f) {
  RINGS.forEach((gate, idx) => {
    const next = idx === f.ring % RINGS.length;
    const done = f.ringsHit > 0 && idx < f.ring % RINGS.length;
    const c = project(cam, gate.x, gate.y, gate.z);
    if (!c || c.d > 5200) return;
    const r = RING_RADIUS * c.s;
    if (r < 3) return;
    // A pillar of light stands under the lit gate, rooting it in the vale
    // and calling you in from across the valley.
    if (next) {
      const foot = project(cam, gate.x, terrainHeight(gate.x, gate.z), gate.z);
      if (foot) {
        const beam = ctx.createLinearGradient(c.x, c.y, foot.x, foot.y);
        beam.addColorStop(0, 'rgba(255,209,102,0.34)');
        beam.addColorStop(1, 'rgba(255,209,102,0.02)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(c.x - r * 0.16, c.y); ctx.lineTo(c.x + r * 0.16, c.y);
        ctx.lineTo(foot.x + r * 0.5, foot.y); ctx.lineTo(foot.x - r * 0.5, foot.y);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.save();
    ctx.translate(c.x, c.y);
    // Soft inner glow so the ring feels like lit glass, not a wire hoop.
    if (next) {
      const halo = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r * 1.25);
      halo.addColorStop(0, 'rgba(255,209,102,0)');
      halo.addColorStop(0.72, 'rgba(255,209,102,0.20)');
      halo.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, 7); ctx.fill();
    }
    ctx.lineWidth = Math.max(2, r * 0.075);
    ctx.strokeStyle = next ? '#ffd166' : done ? 'rgba(120,220,170,0.5)' : 'rgba(190,200,230,0.55)';
    if (next) { ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 26; }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.shadowBlur = 0;
    // Chevrons marching around the lit gate, and its number at the crown.
    if (next) {
      ctx.fillStyle = '#fff3d6';
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * Math.PI * 2 + f.time * 1.6;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(2, r * 0.045), 0, 7); ctx.fill();
      }
      ctx.font = `700 ${Math.max(13, r * 0.34)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(String((f.ring % RINGS.length) + 1), 0, -r - 10);
    }
    ctx.restore();
  });
}

export function drawScatter(ctx, cam, f) {
  const items = scatterNear(f.x, f.z, 2600)
    .map(o => ({ o, p: project(cam, o.x, o.y, o.z) }))
    .filter(e => e.p && e.p.d > 30 && e.p.d < 3000)
    .sort((a, b) => b.p.d - a.p.d);
  for (const { o, p } of items) {
    const s = o.s * p.s;
    if (s < 2.2) continue;
    if (o.kind === 'pine') {
      ctx.fillStyle = '#274d33';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x - s * 0.34, p.y); ctx.lineTo(p.x + s * 0.34, p.y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#356b45';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x - s * 0.2, p.y - s * 0.42); ctx.lineTo(p.x + s * 0.2, p.y - s * 0.42);
      ctx.closePath(); ctx.fill();
    } else if (o.kind === 'house') {
      const w = s * 1.15, hgt = s * 0.72;
      ctx.fillStyle = o.warm > 0.5 ? '#e8dcc4' : '#d9c8ae';
      ctx.fillRect(p.x - w / 2, p.y - hgt, w, hgt);
      ctx.fillStyle = '#8a4a3a';
      ctx.beginPath();
      ctx.moveTo(p.x - w * 0.62, p.y - hgt); ctx.lineTo(p.x, p.y - hgt - s * 0.5);
      ctx.lineTo(p.x + w * 0.62, p.y - hgt); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,196,96,0.95)';
      const ww = Math.max(1.6, s * 0.13);
      ctx.fillRect(p.x - w * 0.3, p.y - hgt * 0.62, ww, ww * 1.25);
      ctx.fillRect(p.x + w * 0.16, p.y - hgt * 0.62, ww, ww * 1.25);
    } else if (o.kind === 'bale') {
      ctx.fillStyle = '#d9b45c';
      ctx.beginPath(); ctx.arc(p.x, p.y - s * 0.16, s * 0.2, 0, 7); ctx.fill();
    } else if (o.kind === 'windmill' || o.kind === 'lighthouse') {
      ctx.fillStyle = o.kind === 'lighthouse' ? '#f2ede2' : '#c9b896';
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.2, p.y); ctx.lineTo(p.x - s * 0.1, p.y - s);
      ctx.lineTo(p.x + s * 0.1, p.y - s); ctx.lineTo(p.x + s * 0.2, p.y);
      ctx.closePath(); ctx.fill();
      if (o.kind === 'lighthouse') {
        ctx.fillStyle = '#c94f42';
        ctx.fillRect(p.x - s * 0.155, p.y - s * 0.72, s * 0.31, s * 0.2);
        const beam = 0.5 + 0.5 * Math.sin(f.time * 1.4);
        ctx.fillStyle = `rgba(255,230,150,${0.35 + beam * 0.6})`;
        ctx.beginPath(); ctx.arc(p.x, p.y - s * 1.04, Math.max(2.5, s * 0.13), 0, 7); ctx.fill();
      } else {
        ctx.strokeStyle = '#7a6248'; ctx.lineWidth = Math.max(1.6, s * 0.05);
        for (let k = 0; k < 4; k++) {
          const a = f.time * 0.9 + k * Math.PI / 2;
          ctx.beginPath(); ctx.moveTo(p.x, p.y - s * 0.96);
          ctx.lineTo(p.x + Math.cos(a) * s * 0.52, p.y - s * 0.96 + Math.sin(a) * s * 0.52);
          ctx.stroke();
        }
      }
    }
  }
}

export function drawClouds(ctx, cam, f) {
  for (let i = 0; i < 26; i++) {
    const cx = ((i * 1737) % 9000) - 4500 + Math.sin(i * 7.3) * 300;
    const cz = ((i * 2917) % 9000) - 4500;
    const cy = 640 + (i % 5) * 90;
    const p = project(cam, cx + f.time * 6 % 9000 - 0, cy, cz);
    if (!p || p.d > 6000) continue;
    const s = 190 * p.s;
    if (s < 8) continue;
    // Dawn-lit cumulus: rose bellies, cream tops, a bright rim toward the sun.
    for (const [ox, oy, r] of [[0, 0, 1], [-0.8, 0.16, 0.72], [0.85, 0.14, 0.78], [0.2, -0.3, 0.66]]) {
      ctx.fillStyle = 'rgba(244,164,164,0.30)';
      ctx.beginPath();
      ctx.ellipse(p.x + ox * s, p.y + oy * s * 0.4 + s * 0.07, r * s, r * s * 0.34, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,240,224,0.42)';
      ctx.beginPath();
      ctx.ellipse(p.x + ox * s, p.y + oy * s * 0.4, r * s, r * s * 0.34, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(p.x + ox * s - r * s * 0.25, p.y + oy * s * 0.4 - r * s * 0.16,
        r * s * 0.55, r * s * 0.18, 0, 0, 7);
      ctx.fill();
    }
  }
}
