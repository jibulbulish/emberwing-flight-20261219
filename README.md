# Emberwing — Ring Run over Kestrel Vale

[![make.fun](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/jibulbulish/emberwing-flight-20261219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/jibulbulish/emberwing-flight-20261219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A complete little flight game that runs offline in a desktop browser from
static files — no library, no network request, every pixel drawn by its own
code. You fly the Emberwing, a cream-and-ember taildragger, from a chase
camera over Kestrel Vale at dawn: a procedural valley of pine ridges
and snow peaks, patchwork farmland in wheat, lavender and young green, a
winding river and Lake Embermere glittering with sun flecks, the lit
windows of Emberfall town, two windmills, a lighthouse, three striped
festival balloons and a faint rainbow to navigate by. Wingtip vortices
stream behind her in the turns, each golden gate stands on a pillar of
light, and rose-bellied cumulus drift over the ridges.

## The sortie

- **Twelve golden gates** tour the vale — down the river, over the lake,
  through the town gap, up to the ridge. Thread the lit ring to light the
  next; faster and with fuller tanks scores more. A full tour pays a bonus.
- **Then bring her home**: final approach to runway 36 at Emberfall Field,
  PAPI lamps blushing red when you sink, touchdown scored on gentleness and
  centreline. Roll out, brake, park.
- **Fuel and hull turn the flight into decisions**: the throttle sips the
  tanks, a rough meadow landing bends the gear, water and rock end the day.
- **A flight model with manners**: lift, drag, gear and flap drag, control
  authority that fades with airspeed, and a stall below 47 knots that drops
  the nose until you add power and speed.

## Instruments

A lit panel of round gauges — airspeed, artificial horizon, altimeter,
fuel, hull — under a heading tape with cardinal points, big airspeed and
altitude readouts, vertical-speed arrow, throttle quadrant, gear and flap
lamps, a minimap of the whole vale with every gate, and a mission card
counting score, best, flight time and distance to the next gate. Altitude,
speed and heading are readable at a glance.

## Controls

- **W / S** throttle up and down
- **Arrow keys** pitch and roll (or **A / D** to bank)
- **Mouse / touch**: hold and move to steer
- **G** gear, **F** flaps, **B** or **Space** brake, **P** pause, **R** restart

## Sound

Synthesized with WebAudio: a puttering flat-four that follows the throttle,
slipstream rising with airspeed, a two-note chime per gate, a thud when the
vale wins. Starts on your first input.

## Source layout

- `game/src/world.js` — the analytic heightfield valley, scatter and ring course
- `game/src/physics.js` — throttle, lift, stall, fuel, damage, scoring
- `game/src/render.js` — software 3D chase camera, terrain, runway, rings
- `game/src/aircraft.js` — the Emberwing airframe, banking and lit
- `game/src/hud.js` — gauges, heading tape, minimap, mission card
- `game/src/audio.js` — engine, wind and chimes
- `game/src/shots.js` — frozen screenshot states
- `game/src/main.js` — input, game loop, title card
- `main.ts` — hands `game/` and `screenshots/` in with the dossier

## Run it

Serve `game/` with any static server and open `index.html`, or just open the
file in desktop Chrome. Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

MIT licensed. An original game: its own valley, aircraft, names and sounds.
