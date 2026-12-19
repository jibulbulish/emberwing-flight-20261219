// Emberwing — Ring Run over Kestrel Vale.
// A complete little flight game: twelve golden gates tour a procedural valley
// at golden hour — river, lake, pine ridges, the town of Emberfall — then you
// bring her home to runway 36 on whatever fuel and hull you have left.
// Keyboard: W/S throttle, arrows pitch and roll, G gear, F flaps, B brake,
// R restart, P pause. Mouse: steer by holding and moving. Touch works too.

import { newFlight, stepFlight } from './physics.js';
import { makeCamera, drawSky, drawTerrain, drawRunway, drawRings, drawScatter, drawClouds } from './render.js';
import { drawAircraft } from './aircraft.js';
import { drawHud } from './hud.js';
import { startAudio, updateAudio, chime, thud } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let flight = newFlight();
let paused = false;
let started = false;
const keys = new Set();
const pointer = { down: false, x: 0.5, y: 0.5 };

if (shot) {
  applyShot(flight, shot);
  started = true;
}

function readInput() {
  const input = {
    throttleUp: keys.has('KeyW') || keys.has('ShiftLeft'),
    throttleDown: keys.has('KeyS') || keys.has('ControlLeft'),
    pitch: 0, roll: 0,
    brake: keys.has('KeyB') || keys.has('Space'),
  };
  if (keys.has('ArrowUp')) input.pitch += 1;
  if (keys.has('ArrowDown')) input.pitch -= 1;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) input.roll -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) input.roll += 1;
  if (pointer.down) {
    input.roll += (pointer.x - 0.5) * 2.4;
    input.pitch += (0.5 - pointer.y) * 2.2;
  }
  input.roll = Math.max(-1, Math.min(1, input.roll));
  input.pitch = Math.max(-1, Math.min(1, input.pitch));
  return input;
}

function drawTitleCard() {
  ctx.fillStyle = 'rgba(14,16,30,0.55)';
  ctx.beginPath(); ctx.roundRect(290, 168, 700, 330, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '800 64px system-ui, sans-serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('EMBERWING', 640, 252);
  ctx.font = '600 24px system-ui, sans-serif'; ctx.fillStyle = '#f6ecd8';
  ctx.fillText('Ring Run over Kestrel Vale', 640, 292);
  ctx.font = '500 19px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(246,236,216,0.88)';
  ctx.fillText('Thread twelve golden gates — river, lake, town and ridge —', 640, 342);
  ctx.fillText('then land on runway 36 with fuel and hull to spare.', 640, 370);
  ctx.font = '600 17px system-ui, sans-serif'; ctx.fillStyle = '#ffe9b8';
  ctx.fillText('W/S throttle · arrows or mouse to fly · G gear · F flaps · B brake', 640, 420);
  ctx.font = '800 22px system-ui, sans-serif'; ctx.fillStyle = '#7be0a3';
  ctx.fillText('Press any key or click to take off', 640, 464);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  if (!shot && started && !paused) {
    const ringsBefore = flight.ringsHit;
    const wasCrashed = flight.crashed;
    stepFlight(flight, readInput(), dt);
    if (flight.ringsHit > ringsBefore) chime();
    if (flight.crashed && !wasCrashed) thud();
    updateAudio(flight);
  }
  const cam = makeCamera(flight);
  drawSky(ctx, flight);
  drawTerrain(ctx, cam, flight);
  drawRunway(ctx, cam, flight);
  drawScatter(ctx, cam, flight);
  drawRings(ctx, cam, flight);
  drawClouds(ctx, cam, flight);
  drawAircraft(ctx, flight);
  drawHud(ctx, flight);
  if (!started && !shot) drawTitleCard();
  if (paused) {
    ctx.font = '800 40px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#f6ecd8';
    ctx.fillText('Paused — P to resume', 640, 360);
  }
}
requestAnimationFrame(frame);

addEventListener('keydown', (e) => {
  startAudio();
  if (!started) { started = true; return; }
  if (e.code === 'KeyR') { flight = newFlight(); started = true; paused = false; return; }
  if (e.code === 'KeyP') { paused = !paused; return; }
  if (e.code === 'KeyG' && !keys.has('KeyG')) flight.gearDown = !flight.gearDown;
  if (e.code === 'KeyF' && !keys.has('KeyF')) flight.flaps = flight.flaps ? 0 : 1;
  keys.add(e.code);
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.code));

function setPointer(e) {
  const r = canvas.getBoundingClientRect();
  pointer.x = (e.clientX - r.left) / r.width;
  pointer.y = (e.clientY - r.top) / r.height;
}
canvas.addEventListener('pointerdown', (e) => {
  startAudio(); started = true; pointer.down = true; setPointer(e);
});
addEventListener('pointermove', (e) => { if (pointer.down) setPointer(e); });
addEventListener('pointerup', () => { pointer.down = false; });
