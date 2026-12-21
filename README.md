# Loom Bolometer

**Loom Bolometer** is a 2D HTML5 Canvas puzzle arcade game set in a tapestry weaving loft. Fire radiant sensor pulses into the chamber, redirect them with angled brass bumpers, and locate hidden heat sources.

## Gameplay

- Aim the sensor and fire pulses with the mouse or keyboard.
- Mouse aiming shows a fading red-dot trail, a target reticle, and a dotted guide from the sensor.
- Pulses bounce off walls and angled bumper lines.
- A pulse maps a heat source when it reaches within range.
- Map every hidden heat source in a level to complete it.
- Moving warp threads add hazards in later levels and can stop a pulse.
- Earn 1,000 points whenever a level is completed. Points accumulate for the full run.
- Restarting or revisiting a level does not award points more than once during that level run.

## Levels

0. **Trail - Warm-up Chamber**: Map 1 heat source and learn the basic bumper ricochet.
1. **Loft A - Calibration Chamber**: Map 2 heat sources in a chamber without moving warp threads.
2. **Loft B - Tangle Chamber**: Map 3 heat sources while avoiding moving warp threads.
3. **Loft C - Temple of Threads**: Map 4 heat sources in the most crowded chamber.

## Controls

| Action | Input |
| --- | --- |
| Move the sensor | `A` / `D` or `Left` / `Right` |
| Aim | Mouse, `W` / `S`, or `Up` / `Down` |
| Fire a pulse | `Left Click` or `Space` |
| Restart the current level | `R` |

The interface also provides **Restart**, **Main Menu**, **Next Level**, and **How to Play** buttons.

The HUD tracks the current level, mapped heat sources, shots fired, earned points, and completion status.

Starting a new game begins with the Trial level and resets the score to zero. Completing the Trial leads to Levels 1 through 3.

## Run Locally

No build step or package installation is required.

1. Download or clone the project.
2. Open `index.html` in a modern browser.

For the most consistent local setup, serve the folder with a simple HTTP server:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project Files

- `index.html` - page structure and game interface
- `style.css` - layout, typography, HUD, responsive styling, and the canvas cursor
- `game.js` - level data, pulse physics, collision handling, controls, and Canvas rendering, including mouse aim feedback

## Requirements

- A modern browser with HTML5 Canvas and JavaScript enabled
- An internet connection for the optional Google Fonts used by the interface
