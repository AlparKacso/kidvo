# Heat Scan Maze

Take the probe to the hot plate. HUNCH-7, the practice AI, guesses the way. MESH, a simulation computer, runs a
heat scan that calculates it. Skills: `ai-can-be-wrong`, `when-to-ask`.

## Files

| File | What it is |
|---|---|
| `index.html` | The game: maze, probe, HUNCH-7 (`kidvoAI.create`), the heat scan button and the cards |
| `scan.js` | The maze generator and the heat scan: turns the maze into a finite element mesh and solves it with FEAScript |
| `feascript-lite.umd.min.js` | FEAScript 0.4.3, lite build, unchanged (see below) |
| `lang/en.js` | Every text the child sees |
| `parents/en.html` | The guide for parents and teachers |
| `manifest.json`, `icon.svg` | kidvo metadata and icon |

## How the heat scan works

The maze of n by n cells becomes a grid of (2n + 1) by (2n + 1) squares: every cell and every open gap between two
cells is an open square, the rest is wall. Each open square is split into 2 by 2 linear quadrilateral elements and
passed to FEAScript with `setMesh`. FEAScript solves steady heat conduction with its frontal solver: the hot plate's
square is held at 100 degrees, the probe's square at 0, and the walls have no condition, so no heat crosses them.

In a maze with one route, heat flows only along the route from the plate to the probe; dead ends have nowhere to
send heat, so nothing flows in them. The game colours each square by its heat flow (the largest temperature step to
a neighbouring square): the route glows, dead ends stay dark. The probe's warmest open neighbour is the way to the
plate, which is how a prediction is checked. A scan of a 12 by 12 maze solves about 1,300 points in well under a
second.

## FEAScript

`feascript-lite.umd.min.js` is the file `dist/feascript-lite.umd.min.js` of the npm package `feascript@0.4.3`,
byte for byte (MIT license, FEAScript). It is the lite build: no dependencies, no network requests, no workers.

To rebuild it and compare, clone FEAScript-core (github.com/FEAScript/FEAScript-core) at the tag `0.4.3`, then:

```sh
cd FEAScript-core
npm ci
npm run build:lite
cmp dist/feascript-lite.umd.min.js /path/to/kidvo/apps/heat-scan-maze/feascript-lite.umd.min.js
```

The file keeps the license headers of the @stdlib functions it includes (Apache-2.0), once each.

## Credits

MESH's pixel art is from Critical Mesh, a game in Tri's Lab by FEAScript, set in the city of Nodessa
(CC BY 4.0). Everything else in this folder was made for this game.
