# Nook Bookcase

A to-scale 3D model of a small nook room and the built-in bookcase along its
north wall, rendered with three.js. The scene is modeled at real-world scale
where 1 scene unit equals 1 foot.

## Running Locally

The project uses ES modules, so it must be served over HTTP. Opening
`index.html` directly from the filesystem (`file://`) will not work.

From the project directory, start any static file server. For example:

```bash
python3 -m http.server 8000
```

Then open:

```
http://localhost:8000/
```

Any equivalent static server works (for example `npx serve` or `php -S
localhost:8000`). If the project is already inside a local web root (such as an
Apache document root), it is reachable at the corresponding URL for that host.

There is no build step. Edit `index.html` or `main.js` and reload the browser.

## Controls

Click the scene to start (this engages pointer lock). Press `Esc` to release the
pointer.

| Input | Action |
| --- | --- |
| Mouse | Look around |
| Arrow Up / `W` | Move forward |
| Arrow Down / `S` | Move backward |
| `A` | Strafe left |
| `D` | Strafe right |
| Arrow Left | Turn left |
| Arrow Right | Turn right |
| `E` / Shift + Arrow Up | Move up |
| `Q` / Shift + Arrow Down | Move down |
| Shift + Arrow Left | Strafe (pan) left |
| Shift + Arrow Right | Strafe (pan) right |
| `Z` / Ctrl or Option + Arrow Up | Tilt view up |
| `C` / Ctrl or Option + Arrow Down | Tilt view down |
| `X` | Level the view (smoothly reset Z/C tilt) |

The camera is prevented from dropping below floor level.

## Toolbar

The toolbar in the top-right corner provides:

- **Reset**: returns the camera to the default front view.
- **Grid**: toggles the ground grid and the interior floor grid on or off.

## What It Models

The room is 7'3" wide (east to west) by 9'5" deep (north to south), with a
ceiling that slopes from 6'9" at the west wall down to 3'9" at the east wall.
A 2'6" by 6'6" doorway sits in the west wall, 1 foot from the north wall. The
south side is left open.

Orientation in the scene:

- `-X` is west, `+X` is east
- `-Z` is north, `+Z` is south (the open side)

The bookcase runs along the north wall and consists of:

- a cap shelf angled to follow the ceiling slope,
- five equally spaced vertical boards,
- a low horizontal board 6 inches off the floor,
- a recessed vertical face panel beneath the low board.

Dimensions in the source are written in feet, with the original
feet-and-inches measurement noted in comments (for example `roomWidth = 7.25;
// 7'3"`).

## Tech Notes

- **three.js**: version 0.170.0, loaded from the jsdelivr CDN via an import map
  in `index.html`. No local dependencies and no `node_modules`.
- **Controls**: `PointerLockControls` from the three.js addons, plus custom
  keyboard movement.
- **Buildless**: plain `index.html` and `main.js`, served as static files.
- **Cache busting**: the module script tag carries a version query string
  (`main.js?v=...`); bump it when changes are not showing up after a reload.

## Files

```
nook-bookcase/
  README.md    this file
  index.html   page shell, styles, import map, control overlay
  main.js      scene, room and bookcase geometry, navigation, view presets
  .gitignore
```
