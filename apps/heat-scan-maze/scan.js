/* Heat Scan Maze: the maze and the heat scan.
 *
 * The maze is a grid of cells with walls between them (a "perfect" maze: exactly one route between any two cells).
 * For the scan it becomes a grid of squares, (2n + 1) by (2n + 1): every cell is a square, and so is every open
 * gap between two cells. Each open square is split into 2 by 2 finite elements, and FEAScript (lite build,
 * feascript-lite.umd.min.js) solves steady heat conduction on them: the star is held at 100 degrees, the robot's
 * square at 0, and the maze walls let no heat through. Heat then flows from the star to the robot along the route,
 * and the dead ends, where it cannot flow on, stay still. The game shows that flow.
 */
(() => {
  'use strict';

  const DIRS = { up: [0, -1, 1], right: [1, 0, 2], down: [0, 1, 4], left: [-1, 0, 8] };
  const OPP = { 1: 4, 2: 8, 4: 1, 8: 2 };

  // A perfect maze of n by n cells by depth-first carving. Each cell holds the bits of its open sides.
  function carve(n, rand = Math.random) {
    const g = new Uint8Array(n * n), seen = new Uint8Array(n * n), stack = [0];
    seen[0] = 1;
    while (stack.length) {
      const c = stack[stack.length - 1], x = c % n, y = (c / n) | 0;
      const opts = Object.values(DIRS).filter(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        return nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny * n + nx];
      });
      if (!opts.length) { stack.pop(); continue; }
      const [dx, dy, bit] = opts[Math.floor(rand() * opts.length)];
      const nc = (y + dy) * n + (x + dx);
      g[c] |= bit; g[nc] |= OPP[bit]; seen[nc] = 1; stack.push(nc);
    }
    return g;
  }

  // Steps from every cell to the goal cell (breadth-first)
  function distances(cells, n, goal) {
    const d = new Int16Array(n * n).fill(-1), q = [goal];
    d[goal] = 0;
    for (let i = 0; i < q.length; i++) {
      const c = q[i], x = c % n, y = (c / n) | 0;
      for (const [dx, dy, bit] of Object.values(DIRS)) {
        if (!(cells[c] & bit)) continue;
        const nc = (y + dy) * n + (x + dx);
        if (d[nc] < 0) { d[nc] = d[c] + 1; q.push(nc); }
      }
    }
    return d;
  }

  // The squares of the scan: true where open. Cell (x, y) is square (2x + 1, 2y + 1)
  function squares(cells, n) {
    const S = 2 * n + 1, open = Array.from({ length: S }, () => new Array(S).fill(false));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = cells[y * n + x];
      open[2 * y + 1][2 * x + 1] = true;
      if (v & 2) open[2 * y + 1][2 * x + 2] = true;
      if (v & 4) open[2 * y + 2][2 * x + 1] = true;
    }
    return open;
  }

  // The FEAScript mesh of the open squares: sub by sub linear quadrilaterals per square, y pointing up. The sides of
  // the robot's square (and, when it has none, of its open gaps) that face a wall are the boundary "robot"; those of
  // the star's square are "star". Every other wall side has no condition, so no heat crosses it
  function mesh(open, robot, star, sub = 2) {
    const S = open.length, isOpen = (r, c) => r >= 0 && c >= 0 && r < S && c < S && open[r][c];
    const ids = new Map(), xs = [], ys = [], elements = [], squareOf = [];
    const boundaryElements = { robot: [], star: [], wall: [] };
    const node = (i, j) => {
      const key = j * (S * sub + 1) + i;
      if (!ids.has(key)) { xs.push(i / sub); ys.push(j / sub); ids.set(key, xs.length); }
      return ids.get(key);
    };
    // The robot's square may be a crossing with no wall side at all; then its gaps' wall sides hold it cold
    const robotSquares = [[robot.r, robot.c]];
    const sides = (r, c) => [[r + 1, c], [r, c - 1], [r - 1, c], [r, c + 1]].filter(([a, b]) => !isOpen(a, b)).length;
    if (!sides(robot.r, robot.c)) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isOpen(robot.r + a, robot.c + b)) robotSquares.push([robot.r + a, robot.c + b]);
    const kindOf = (r, c) => robotSquares.some(([a, b]) => a === r && b === c) ? 'robot' : r === star.r && c === star.c ? 'star' : 'wall';
    for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) {
      if (!open[r][c]) continue;
      const kind = kindOf(r, c);
      for (let a = 0; a < sub; a++) for (let b = 0; b < sub; b++) {
        const i = c * sub + a, j = (S - 1 - r) * sub + b, e = elements.length;
        // Node order of a FEAScript linear quadrilateral: bottom-left, top-left, bottom-right, top-right
        elements.push([node(i, j), node(i, j + 1), node(i + 1, j), node(i + 1, j + 1)]);
        squareOf.push(r * S + c);
        // Element sides: 0 bottom, 1 left, 2 top, 3 right
        if (b === 0 && !isOpen(r + 1, c)) boundaryElements[kind].push([e, 0]);
        if (a === 0 && !isOpen(r, c - 1)) boundaryElements[kind].push([e, 1]);
        if (b === sub - 1 && !isOpen(r - 1, c)) boundaryElements[kind].push([e, 2]);
        if (a === sub - 1 && !isOpen(r, c + 1)) boundaryElements[kind].push([e, 3]);
      }
    }
    return {
      mesh: { meshDimension: '2D', elementOrder: 'linear', elementShape: 'quad', nodesXCoordinates: xs,
        nodesYCoordinates: ys, nodalNumbering: elements, boundaryElements, aliases: {} },
      squareOf, S
    };
  }

  // Runs one scan. Returns per square its temperature (0 to 100) and its flow: the largest temperature step to an
  // open neighbour, scaled so the strongest flow is 1. Dead ends have no flow; the route to the star has a lot
  function scan(FEAScript, cells, n, robotCell, starCell) {
    const open = squares(cells, n);
    const at = cell => ({ r: 2 * ((cell / n) | 0) + 1, c: 2 * (cell % n) + 1 });
    const m = mesh(open, at(robotCell), at(starCell));
    const t0 = performance.now();
    const model = new FEAScript.FEAScriptModel();
    model.setModelConfig('heatConduction', { solver: { method: 'frontal' } });
    model.setMesh(m.mesh);
    model.addBoundaryCondition('star', { type: 'constantTemperature', temperature: 100 });
    model.addBoundaryCondition('robot', { type: 'constantTemperature', temperature: 0 });
    const { solutionVector } = model.solve();
    const ms = performance.now() - t0;
    const S = m.S, sum = new Float64Array(S * S), count = new Uint16Array(S * S);
    m.mesh.nodalNumbering.forEach((nodes, e) => {
      for (const k of nodes) { sum[m.squareOf[e]] += solutionVector[k - 1]; count[m.squareOf[e]]++; }
    });
    const temp = Array.from(sum, (s, i) => (count[i] ? s / count[i] : null));
    const flow = new Float64Array(S * S);
    let most = 0;
    for (let i = 0; i < S * S; i++) {
      if (temp[i] == null) continue;
      const r = (i / S) | 0, c = i % S;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (r + a) * S + (c + b);
        if (r + a < 0 || c + b < 0 || r + a >= S || c + b >= S || temp[j] == null) continue;
        flow[i] = Math.max(flow[i], Math.abs(temp[j] - temp[i]));
      }
      most = Math.max(most, flow[i]);
    }
    for (let i = 0; i < flow.length; i++) flow[i] = most ? flow[i] / most : 0;
    return { S, open, temp, flow, ms, nodes: m.mesh.nodesXCoordinates.length };
  }

  window.HeatScan = { DIRS, OPP, carve, distances, squares, scan };
})();
