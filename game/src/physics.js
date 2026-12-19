// Flight model: throttle, lift, drag, stall, fuel and damage. Arcade-honest —
// speed is life, the wing quits below 24 m/s, and a hard arrival bends metal.

import { terrainHeight, RUNWAY, RINGS, RING_RADIUS } from './world.js';

export function newFlight() {
  return {
    x: 0, y: 210, z: -1250, heading: 0, pitch: 0.02, roll: 0,
    speed: 52, throttle: 0.72, fuel: 100, hull: 100,
    gearDown: true, flaps: 0, time: 0, score: 0, ring: 0,
    ringsHit: 0, landed: false, crashed: false, message: '', messageUntil: 0,
    stall: false, vspeed: 0, best: Number(localStorage.getItem('emberwing-best') || 0),
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function stepFlight(f, input, dt) {
  if (f.crashed) return;
  f.time += dt;
  // Throttle lever: W/S or Shift/Ctrl, and it sips fuel as it works.
  if (input.throttleUp) f.throttle = clamp(f.throttle + dt * 0.55, 0, 1);
  if (input.throttleDown) f.throttle = clamp(f.throttle - dt * 0.55, 0, 1);
  f.fuel = Math.max(0, f.fuel - dt * (0.14 + f.throttle * 0.85));
  const power = f.fuel > 0 ? f.throttle : 0;

  // Pitch and roll answer slower when the wing is starved of air.
  const authority = clamp(f.speed / 46, 0.25, 1.15);
  f.pitch = clamp(f.pitch + input.pitch * dt * 0.85 * authority, -0.62, 0.55);
  const targetRoll = input.roll * 1.05;
  f.roll += (targetRoll - f.roll) * Math.min(1, dt * 3.4 * authority);
  f.heading += Math.sin(f.roll) * dt * (30 / Math.max(26, f.speed)) * 1.55;

  // Energy: thrust fights drag, gravity trades height for speed.
  const drag = 0.00042 * f.speed * f.speed * (f.gearDown ? 1.35 : 1) * (1 + f.flaps * 0.55);
  const thrust = power * 13.5;
  f.speed = clamp(f.speed + (thrust - drag - Math.sin(f.pitch) * 9.81) * dt, 0, 118);
  f.stall = f.speed < 24 && !f.landed;
  const liftSink = f.stall ? (24 - f.speed) * 0.85 : 0;

  const vx = Math.sin(f.heading) * Math.cos(f.pitch) * f.speed;
  const vz = Math.cos(f.heading) * Math.cos(f.pitch) * f.speed;
  const vy = Math.sin(f.pitch) * f.speed - liftSink;
  f.vspeed = vy;
  f.x += vx * dt; f.z += vz * dt; f.y += vy * dt;

  // Rings: threading the lit gate scores; the next one lights up.
  const gate = RINGS[f.ring % RINGS.length];
  if (Math.hypot(f.x - gate.x, f.y - gate.y, f.z - gate.z) < RING_RADIUS) {
    f.ring++; f.ringsHit++;
    const bonus = 400 + Math.round(f.speed * 4) + (f.fuel > 60 ? 150 : 0);
    f.score += bonus;
    say(f, `Gate ${f.ringsHit} threaded  +${bonus}`);
    if (f.ringsHit % RINGS.length === 0) { f.score += 2000; say(f, 'Full tour of the vale!  +2000 — now bring her home'); }
  }

  // Ground truth: runway, meadow, water and rock each answer differently.
  const ground = terrainHeight(f.x, f.z);
  const onRunway = Math.abs(f.x - RUNWAY.x) < RUNWAY.width / 2 + 6
    && Math.abs(f.z - RUNWAY.z) < RUNWAY.length / 2;
  if (f.y <= ground + 3.2) {
    f.y = ground + 3.2;
    const gentle = vy > -6.5 && Math.abs(f.roll) < 0.34;
    if (onRunway && f.gearDown && gentle && f.speed < 62) {
      if (!f.landed) {
        f.landed = true;
        const style = Math.max(0, Math.round(1200 - Math.abs(vy) * 130 - Math.abs(f.x) * 9));
        f.score += style;
        say(f, `Touchdown at Emberfall Field  +${style} — roll out and stop`);
        saveBest(f);
      }
      f.speed = Math.max(0, f.speed - dt * (input.brake ? 16 : 4.5));
      f.pitch *= 0.9; f.roll *= 0.9;
      if (f.speed < 0.4 && f.throttle < 0.05) say(f, 'Parked. Press R to fly the vale again');
    } else if (gentle && f.gearDown && f.speed < 40 && ground > 8) {
      f.hull -= dt * 22; f.speed = Math.max(0, f.speed - dt * 20);
      say(f, 'Rough field! The gear is complaining…');
      if (f.hull <= 0) crash(f, 'The undercarriage folded in the meadow');
    } else {
      crash(f, ground < 8 ? 'You ditched in the water' : 'You flew into the vale');
    }
  } else if (f.landed && f.speed > 30) {
    f.landed = false; say(f, 'Airborne again — the vale is yours');
  }
  if (f.fuel === 0 && !f.landed && f.time > 2) say(f, 'Tanks dry — glide her home, pilot');
}

function crash(f, why) {
  f.crashed = true; f.hull = 0; f.speed = 0;
  say(f, `${why}. Press R to try again`);
  saveBest(f);
}

function say(f, text) { f.message = text; f.messageUntil = f.time + 4.2; }

function saveBest(f) {
  if (f.score > f.best) { f.best = f.score; try { localStorage.setItem('emberwing-best', String(f.best)); } catch { /* private mode */ } }
}

export function headingDeg(f) {
  return ((f.heading * 180 / Math.PI) % 360 + 360) % 360;
}
