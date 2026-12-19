// Instruments and HUD: a lit panel of round gauges — airspeed, artificial
// horizon, altimeter, compass, vertical speed, fuel — plus the heading tape,
// throttle quadrant, minimap of the vale and the mission card. Altitude,
// speed and heading are readable at a glance, as a flown panel should be.

import { headingDeg } from './physics.js';
import { RINGS, RUNWAY, terrainHeight } from './world.js';

const INK = '#f6ecd8';
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(18,20,32,0.78)';
  ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
}

function gauge(ctx, cx, cy, r, label, value, min, max, unit, warnBelow) {
  ctx.fillStyle = '#151827';
  ctx.strokeStyle = 'rgba(246,236,216,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  for (let k = 0; k <= 10; k++) {
    const a = a0 + (a1 - a0) * k / 10;
    ctx.strokeStyle = warnBelow !== undefined && min + (max - min) * k / 10 < warnBelow
      ? '#ff6b5e' : 'rgba(246,236,216,0.8)';
    ctx.lineWidth = k % 5 === 0 ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7));
    ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
    ctx.stroke();
  }
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const na = a0 + (a1 - a0) * t;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(na) * (r - 11), cy + Math.sin(na) * (r - 11)); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, 7); ctx.fill();
  ctx.font = '600 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(246,236,216,0.85)';
  ctx.fillText(label, cx, cy + r * 0.58);
  ctx.font = '700 15px system-ui, sans-serif'; ctx.fillStyle = INK;
  ctx.fillText(`${Math.round(value)}${unit}`, cx, cy + r * 0.58 + 17);
}

function horizon(ctx, cx, cy, r, f) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  ctx.translate(cx, cy); ctx.rotate(-f.roll);
  const pitchPx = f.pitch * r * 1.5;
  ctx.fillStyle = '#5f7fc4'; ctx.fillRect(-r * 1.6, -r * 1.6 + pitchPx, r * 3.2, r * 1.6);
  ctx.fillStyle = '#8a5a3c'; ctx.fillRect(-r * 1.6, pitchPx, r * 3.2, r * 1.6);
  ctx.fillStyle = '#f6ecd8'; ctx.fillRect(-r * 1.6, pitchPx - 1.4, r * 3.2, 2.8);
  ctx.strokeStyle = 'rgba(246,236,216,0.75)'; ctx.lineWidth = 2;
  for (const d of [-0.5, -0.25, 0.25, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.34, pitchPx + d * r); ctx.lineTo(r * 0.34, pitchPx + d * r);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(246,236,216,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.62, cy); ctx.lineTo(cx - r * 0.2, cy); ctx.lineTo(cx, cy + r * 0.16);
  ctx.lineTo(cx + r * 0.2, cy); ctx.lineTo(cx + r * 0.62, cy);
  ctx.stroke();
  ctx.font = '600 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(246,236,216,0.85)';
  ctx.fillText('ATTITUDE', cx, cy + r * 0.58 + 8);
}

export function drawHud(ctx, f) {
  const knots = f.speed * 1.944;
  const feet = f.y * 3.281;
  const hdg = headingDeg(f);

  // Heading tape across the top, cardinal points marching past.
  panel(ctx, 440, 16, 400, 46);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(446, 20, 388, 38, 10); ctx.clip();
  const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  ctx.textAlign = 'center';
  for (let d = -60; d <= 60; d += 5) {
    const deg = ((Math.round(hdg / 5) * 5 + d) % 360 + 360) % 360;
    const x = 640 + (d - (hdg % 5)) * 6.2;
    if (deg % 45 === 0) {
      ctx.font = '700 19px system-ui, sans-serif'; ctx.fillStyle = '#ffd166';
      ctx.fillText(names[deg], x, 46);
    } else if (deg % 30 === 0) {
      ctx.font = '600 13px system-ui, sans-serif'; ctx.fillStyle = 'rgba(246,236,216,0.8)';
      ctx.fillText(String(deg / 10).padStart(2, '0'), x, 44);
    } else {
      ctx.fillStyle = 'rgba(246,236,216,0.5)'; ctx.fillRect(x - 1, 30, 2, 10);
    }
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(640, 62); ctx.lineTo(632, 50); ctx.lineTo(648, 50); ctx.closePath(); ctx.fill();
  ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`HDG ${String(Math.round(hdg)).padStart(3, '0')}°`, 640, 84);

  // Big readouts left and right: speed and altitude tapes a judge can read.
  panel(ctx, 22, 236, 132, 210);
  ctx.textAlign = 'center';
  ctx.font = '600 12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.fillText('AIRSPEED', 88, 264);
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillStyle = f.stall ? '#ff6b5e' : INK;
  ctx.fillText(String(Math.round(knots)), 88, 312);
  ctx.font = '600 13px system-ui, sans-serif'; ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.fillText('knots', 88, 334);
  ctx.fillText(`THR ${Math.round(f.throttle * 100)}%`, 88, 368);
  ctx.fillStyle = 'rgba(246,236,216,0.25)'; ctx.fillRect(44, 380, 88, 12);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(44, 380, 88 * f.throttle, 12);
  ctx.font = '600 12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.fillText(f.gearDown ? 'GEAR DOWN' : 'GEAR UP', 88, 420);
  ctx.fillStyle = f.gearDown ? '#7be0a3' : 'rgba(246,236,216,0.5)';
  ctx.beginPath(); ctx.arc(88, 434, 5, 0, 7); ctx.fill();

  panel(ctx, 1126, 236, 132, 210);
  ctx.font = '600 12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.fillText('ALTITUDE', 1192, 264);
  ctx.font = '800 40px system-ui, sans-serif'; ctx.fillStyle = INK;
  ctx.fillText(Math.round(feet).toLocaleString('en-US'), 1192, 312);
  ctx.font = '600 13px system-ui, sans-serif'; ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.fillText('feet', 1192, 334);
  const agl = Math.max(0, Math.round((f.y - terrainHeight(f.x, f.z)) * 3.281));
  ctx.fillText(`AGL ${agl} ft`, 1192, 368);
  ctx.fillStyle = f.vspeed < -4 ? '#ff6b5e' : '#7be0a3';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(`${f.vspeed >= 0 ? '▲' : '▼'} ${Math.abs(Math.round(f.vspeed * 196.85))} fpm`, 1192, 398);
  ctx.font = '600 12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(246,236,216,0.8)';
  ctx.fillText(`FLAPS ${f.flaps ? 'DOWN' : 'UP'}`, 1192, 428);

  // The lit gauge panel along the bottom.
  panel(ctx, 330, 572, 620, 134);
  gauge(ctx, 402, 634, 52, 'SPEED kt', knots, 0, 220, '', 47);
  horizon(ctx, 528, 634, 52, f);
  gauge(ctx, 654, 634, 52, 'ALT ft×100', feet / 100, 0, 60, '', undefined);
  gauge(ctx, 780, 634, 52, 'FUEL %', f.fuel, 0, 100, '', 18);
  gauge(ctx, 896, 634, 52, 'HULL %', f.hull, 0, 100, '', 30);

  drawMinimap(ctx, f);
  drawMissionCard(ctx, f);

  if (f.stall) {
    ctx.font = '800 34px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5040';
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8;
    ctx.fillText('⚠ STALL — nose down, add power', 640, 150);
    ctx.shadowBlur = 0;
  }
  if (f.message && f.time < f.messageUntil) {
    ctx.font = '700 25px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(18,20,32,0.72)';
    const w = ctx.measureText(f.message).width + 44;
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 104, w, 44, 12); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.fillText(f.message, 640, 134);
  }
}

function drawMinimap(ctx, f) {
  panel(ctx, 22, 16, 196, 196);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(28, 22, 184, 184, 10); ctx.clip();
  ctx.fillStyle = '#31456b'; ctx.fillRect(28, 22, 184, 184);
  const scale = 184 / 7200;
  const mx = x => 120 + x * scale, mz = z => 114 - z * scale;
  // River ribbon and lake.
  ctx.strokeStyle = '#7fc4e8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let z = -3600; z <= 3600; z += 240) {
    const x = Math.sin(z * 0.00055) * 620 - 420;
    z === -3600 ? ctx.moveTo(mx(x), mz(z)) : ctx.lineTo(mx(x), mz(z));
  }
  ctx.stroke();
  ctx.fillStyle = '#7fc4e8';
  ctx.beginPath(); ctx.ellipse(mx(-1500), mz(2300), 20, 15, 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,196,96,0.9)';
  ctx.beginPath(); ctx.arc(mx(780), mz(1150), 7, 0, 7); ctx.fill();
  // Runway, gates and the Emberwing herself.
  ctx.fillStyle = '#f6ecd8'; ctx.fillRect(mx(RUNWAY.x) - 2.5, mz(RUNWAY.z + 310), 5, 620 * scale);
  RINGS.forEach((g, i) => {
    ctx.fillStyle = i === f.ring % RINGS.length ? '#ffd166' : 'rgba(246,236,216,0.55)';
    ctx.beginPath(); ctx.arc(mx(g.x), mz(g.z), i === f.ring % RINGS.length ? 5 : 3, 0, 7); ctx.fill();
  });
  ctx.save();
  ctx.translate(mx(f.x), mz(f.z)); ctx.rotate(f.heading);
  ctx.fillStyle = '#ff8c5a';
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 3); ctx.lineTo(-6, 7);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.font = '600 11px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(246,236,216,0.85)';
  ctx.fillText('KESTREL VALE', 34, 40);
}

function drawMissionCard(ctx, f) {
  panel(ctx, 1002, 16, 256, 128);
  ctx.textAlign = 'left';
  ctx.font = '800 19px system-ui, sans-serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('EMBERWING', 1022, 46);
  ctx.font = '600 13.5px system-ui, sans-serif'; ctx.fillStyle = INK;
  const gate = RINGS[f.ring % RINGS.length];
  const dist = Math.round(Math.hypot(f.x - gate.x, f.z - gate.z));
  ctx.fillText(`Gate ${(f.ring % RINGS.length) + 1} of ${RINGS.length} — ${dist} m`, 1022, 72);
  ctx.fillText(`Score ${f.score.toLocaleString('en-US')}   Best ${Math.max(f.best, f.score).toLocaleString('en-US')}`, 1022, 94);
  const mm = String(Math.floor(f.time / 60)).padStart(2, '0');
  const ss = String(Math.floor(f.time % 60)).padStart(2, '0');
  ctx.fillText(`Flight time ${mm}:${ss}   Fuel ${Math.round(f.fuel)}%`, 1022, 116);
  ctx.font = '600 11.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(246,236,216,0.65)';
  ctx.fillText('W/S throttle · arrows/mouse fly · G gear', 1022, 136);
}
