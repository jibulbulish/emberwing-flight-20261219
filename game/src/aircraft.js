// The Emberwing: a cream-and-ember taildragger drawn from the chase camera —
// tapered wing with roundels, glass canopy with the pilot's silhouette, lit
// nav lamps, a blurred prop disc and gear that folds away. She banks, pitches
// and shudders in the stall exactly as the flight model says.

export function drawAircraft(ctx, f) {
  const cx = 640, cy = 428 + Math.sin(f.time * 2.1) * 2.2;
  const bank = -f.roll * 0.92;
  const pitchSquash = 1 - f.pitch * 0.34;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(bank);
  ctx.scale(1, pitchSquash);

  // Wingtip vortices: twin ribbons of dawn-lit vapour streaming back and
  // curling away whenever she is working the air hard.
  for (const dir of [-1, 1]) {
    for (let k = 0; k < 22; k++) {
      const t = k / 22;
      const vx = dir * (268 - t * 60) + Math.sin(f.time * 3 + k * 0.7 + dir) * 9 * t;
      const vy = -2 + t * 150 + Math.cos(f.time * 2.4 + k * 0.55) * 6 * t;
      ctx.fillStyle = `rgba(255,238,220,${0.20 * (1 - t)})`;
      ctx.beginPath();
      ctx.ellipse(vx, vy, 7 + t * 30, 3.5 + t * 11, dir * 0.5, 0, 7);
      ctx.fill();
    }
  }
  // Soft shadow of the airframe on the haze below her.
  ctx.fillStyle = 'rgba(30,26,48,0.20)';
  ctx.beginPath(); ctx.ellipse(6, 66, 238, 26, 0, 0, 7); ctx.fill();
  // Golden rim light along the wing's leading edge, catching the sunrise.
  ctx.strokeStyle = 'rgba(255,196,107,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 30, 10);
    ctx.lineTo(dir * 268, -14 - Math.abs(f.roll) * 8);
    ctx.stroke();
  }

  const cream = '#f3e5c8', ember = '#d95d39', emberDark = '#b54427', ink = '#33302e';

  // Main wing: long tapered panels, ember tips, cream roundels.
  for (const dir of [-1, 1]) {
    const tipX = dir * 272, tipY = -16 - Math.abs(f.roll) * 8;
    const grad = ctx.createLinearGradient(0, 0, tipX, 0);
    grad.addColorStop(0, cream); grad.addColorStop(0.78, '#ecd9ae'); grad.addColorStop(1, ember);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(dir * 26, 12);
    ctx.lineTo(tipX, tipY + 4);
    ctx.lineTo(tipX - dir * 8, tipY + 30);
    ctx.lineTo(dir * 30, 40);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,40,0.45)'; ctx.lineWidth = 2; ctx.stroke();
    // Aileron hinge line and roundel.
    ctx.strokeStyle = 'rgba(90,60,40,0.35)';
    ctx.beginPath();
    ctx.moveTo(dir * 120, 26); ctx.lineTo(tipX - dir * 26, tipY + 27); ctx.stroke();
    const rx = dir * 196, ry = tipY + 20;
    ctx.fillStyle = ember; ctx.beginPath(); ctx.arc(rx, ry, 17, 0, 7); ctx.fill();
    ctx.fillStyle = cream; ctx.beginPath(); ctx.arc(rx, ry, 10.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#2c3a6e'; ctx.beginPath(); ctx.arc(rx, ry, 5, 0, 7); ctx.fill();
    // Nav light: red to port, green to starboard, strobing at the tips.
    const strobe = (f.time % 1.1) < 0.09;
    ctx.fillStyle = dir < 0 ? '#ff3b30' : '#2ee66b';
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = strobe ? 26 : 9;
    ctx.beginPath(); ctx.arc(tipX - dir * 4, tipY + 15, 5, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Tailplane and the tall ember fin with her registration.
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(-96, 58); ctx.lineTo(96, 58); ctx.lineTo(84, 76); ctx.lineTo(-84, 76);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,40,0.4)'; ctx.stroke();
  const fin = ctx.createLinearGradient(0, -96, 0, 62);
  fin.addColorStop(0, ember); fin.addColorStop(1, emberDark);
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-7, 62); ctx.quadraticCurveTo(-9, -30, 2, -92);
  ctx.quadraticCurveTo(16, -96, 17, -58); ctx.lineTo(13, 62);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = cream;
  ctx.font = '700 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.save(); ctx.translate(4, -18); ctx.rotate(Math.PI / 2); ctx.fillText('EW-19', 0, 6); ctx.restore();

  // Fuselage: a teardrop from tail cone to cowling, cheatline along her flank.
  const body = ctx.createLinearGradient(-44, 0, 44, 0);
  body.addColorStop(0, '#d9c096'); body.addColorStop(0.42, cream);
  body.addColorStop(0.72, '#fbf2dc'); body.addColorStop(1, '#cbb183');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.bezierCurveTo(-40, 58, -46, 6, -38, -34);
  ctx.bezierCurveTo(-30, -72, -14, -92, 0, -94);
  ctx.bezierCurveTo(14, -92, 30, -72, 38, -34);
  ctx.bezierCurveTo(46, 6, 40, 58, 0, 74);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,40,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = ember;
  ctx.beginPath();
  ctx.moveTo(-39, 26); ctx.quadraticCurveTo(0, 40, 39, 26);
  ctx.lineTo(37, 38); ctx.quadraticCurveTo(0, 52, -37, 38);
  ctx.closePath(); ctx.fill();

  // Glass canopy: sunset reflected, pilot's head and shoulders inside.
  const glass = ctx.createLinearGradient(0, -78, 0, -8);
  glass.addColorStop(0, 'rgba(255,190,130,0.95)');
  glass.addColorStop(0.45, 'rgba(122,140,196,0.92)');
  glass.addColorStop(1, 'rgba(46,58,96,0.95)');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(0, -80);
  ctx.bezierCurveTo(-24, -72, -28, -34, -22, -10);
  ctx.quadraticCurveTo(0, 2, 22, -10);
  ctx.bezierCurveTo(28, -34, 24, -72, 0, -80);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(38,34,44,0.88)';
  ctx.beginPath(); ctx.arc(0, -38, 10.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -16, 15, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.ellipse(-11, -56, 5, 15, 0.35, 0, 7); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -80); ctx.bezierCurveTo(-24, -72, -28, -34, -22, -10);
  ctx.quadraticCurveTo(0, 2, 22, -10);
  ctx.bezierCurveTo(28, -34, 24, -72, 0, -80);
  ctx.stroke();

  // Prop disc ahead of the cowling, spinner and exhaust wisps.
  const spin = f.throttle * 0.9 + (f.speed > 4 ? 0.25 : 0);
  if (spin > 0.03) {
    ctx.fillStyle = `rgba(240,230,210,${0.10 + spin * 0.13})`;
    ctx.beginPath(); ctx.ellipse(0, -96, 88, 15, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(60,52,48,${0.25 + spin * 0.4})`; ctx.lineWidth = 5;
    for (let k = 0; k < 2; k++) {
      const a = f.time * (9 + spin * 26) + k * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -82, -96 + Math.sin(a) * 12);
      ctx.lineTo(Math.cos(a) * 82, -96 - Math.sin(a) * 12);
      ctx.stroke();
    }
  }
  ctx.fillStyle = emberDark;
  ctx.beginPath(); ctx.ellipse(0, -96, 11, 8, 0, 0, 7); ctx.fill();

  // Fixed gear with spats when down; tucked shadows when up.
  if (f.gearDown) {
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(dir * 30, 44); ctx.lineTo(dir * 52, 86); ctx.stroke();
      ctx.fillStyle = ember;
      ctx.beginPath(); ctx.ellipse(dir * 54, 92, 11, 17, dir * 0.16, 0, 7); ctx.fill();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.ellipse(dir * 54, 104, 8, 7, 0, 0, 7); ctx.fill();
    }
  }
  // Beacon on the fin, blinking its slow red pulse.
  if ((f.time % 1.4) < 0.16) {
    ctx.fillStyle = '#ff5040'; ctx.shadowColor = '#ff5040'; ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.arc(4, -94, 5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  }
  ctx.restore();
}
