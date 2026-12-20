s=open('destijl.html').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a))
    s=s.replace(a,b)

# --- stone in geometry
rep("    const walls = new Set();\n    lvl.walls.forEach(","    const walls = new Set(), stone = new Set();\n    (lvl.stone || []).forEach(([x0, y0, x1, y1]) => {\n      const [ax, bx] = scaleAxis(x0, x1, f, cols);\n      const [ay, by] = scaleAxis(y0, y1, g, rows);\n      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { walls.add(`${x},${y}`); stone.add(`${x},${y}`); }\n    });\n    lvl.walls.forEach(")
rep("return { cols, rows, wallSet: walls, entry, exit: [exitRow] };","return { cols, rows, wallSet: walls, stoneSet: stone, entry, exit: [exitRow] };")
rep("  let wallSet = new Set();","  let wallSet = new Set();\n  let stoneSet = new Set();")
rep("    wallSet = g.wallSet;\n  }","    wallSet = g.wallSet;\n    stoneSet = g.stoneSet || new Set();\n  }")
# stone is a hard block for pathing
rep("      if (hard.has(k)) continue;\n      dist.set(k, 0);","      if (hard.has(k) || stoneSet.has(k)) continue;\n      dist.set(k, 0);")
rep("ny >= GRID_ROWS || hard.has(nk)) continue;","ny >= GRID_ROWS || hard.has(nk) || stoneSet.has(nk)) continue;")
rep("&& wallSet.has(`${target[0]},${target[1]}`)\n","&& wallSet.has(`${target[0]},${target[1]}`) && !stoneSet.has(`${target[0]},${target[1]}`)\n")

# --- render stone
rep("    // Destroyed wall cells: faint dashed ghost","""    // Stone walls: charcoal with a cross, nothing can break them
    if (stoneSet.size) {
      ctx.save();
      ctx.fillStyle = PAL.charcoal;
      ctx.strokeStyle = 'rgba(242, 239, 232, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      stoneSet.forEach((k) => {
        const [x, y] = k.split(',').map(Number);
        const L = offsetX + x * tileSize, T = offsetY + y * tileSize;
        ctx.fillRect(L, T, tileSize, tileSize);
        ctx.moveTo(L + 3, T + 3); ctx.lineTo(L + tileSize - 3, T + tileSize - 3);
        ctx.moveTo(L + tileSize - 3, T + 3); ctx.lineTo(L + 3, T + tileSize - 3);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Destroyed wall cells: faint dashed ghost""")

# --- generator, after LEVELS array
gen = r"""
  // ---- Levels 13-99: generated from a fixed seed, so each one is the same every time
  const NAME_A = ['Amber','Basalt','Cobalt','Dune','Ember','Flint','Granite','Harbor','Iron','Jade','Kiln','Lumen','Marble','Nickel','Onyx','Pewter','Quartz','Rust','Slate','Tundra','Umber','Vault','Willow','Zenith'];
  const NAME_B = ['Run','Loop','Gate','Maze','Pass','Bend','Yard','Rows','Steps','Weave','Channel','Cut','Bridge','Court','Trail','Lane'];
  function seeded(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function genWalls(r) {
    const fam = Math.floor(r() * 3), walls = [];
    let entry, exit;
    if (fam === 0) {
      const nb = 3 + Math.floor(r() * 3), step = nb >= 5 ? 2 : 2 + Math.floor(r() * 2), y0 = 1 + Math.floor(r() * 2);
      for (let i = 0; i < nb; i++) {
        const y = y0 + i * step, len = 6 + Math.floor(r() * 3);
        if (y > 12) break;
        walls.push(i % 2 === 0 ? [0, y, len - 1, y] : [10 - len, y, 9, y]);
      }
      entry = 0; exit = 13;
    } else if (fam === 1) {
      const nb = 3 + Math.floor(r() * 2), step = 2 + Math.floor(r() * 2);
      for (let i = 0; i < nb; i++) {
        const x = 2 + i * step, len = 9 + Math.floor(r() * 3);
        if (x > 8) break;
        walls.push(i % 2 === 0 ? [x, 0, x, len - 1] : [x, 14 - len, x, 13]);
      }
      entry = Math.floor(r() * 14); exit = Math.floor(r() * 14);
    } else {
      const want = 4 + Math.floor(r() * 4);
      for (let tries = 0; tries < 60 && walls.length < want; tries++) {
        const w = 1 + Math.floor(r() * 3), h = 2 + Math.floor(r() * 4);
        const x0 = 1 + Math.floor(r() * (9 - w)), y0 = Math.floor(r() * (15 - h));
        const c = [x0, y0, x0 + w - 1, y0 + h - 1];
        if (walls.every((q) => c[0] > q[2] + 1 || c[2] < q[0] - 1 || c[1] > q[3] + 1 || c[3] < q[1] - 1)) walls.push(c);
      }
      entry = Math.floor(r() * 14); exit = Math.floor(r() * 14);
    }
    if (r() < 0.5) { walls.forEach((q) => { const a = 13 - q[1], b = 13 - q[3]; q[1] = Math.min(a, b); q[3] = Math.max(a, b); }); entry = 13 - entry; exit = 13 - exit; }
    return { walls, entry, exit };
  }
  // Every generated level is checked at every board size and with one or two doors
  function genOK(lvl) {
    let refLen = 0;
    for (const cols of [10, 12, 14]) for (const rows of [12, 14, 16, 18, 22, 26]) for (const doors of [1, 2]) {
      const g = buildGeometry(lvl, { cols, rows }, doors);
      const goal = `${cols - 1},${g.exit[0]}`;
      for (const ey of g.entry) {
        const seen = new Map([[`0,${ey}`, 1]]), q = [[0, ey]];
        for (let i = 0; i < q.length; i++) {
          const [x, y] = q[i];
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
            if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && !g.wallSet.has(k) && !seen.has(k)) { seen.set(k, seen.get(`${x},${y}`) + 1); q.push([nx, ny]); }
          }
        }
        if (!seen.has(goal)) return false;
        if (cols === 10 && rows === 14 && doors === 1) refLen = seen.get(goal);
      }
      if (cols === 10 && rows === 14 && doors === 1 && g.wallSet.size > 56) return false;
    }
    return refLen >= 24;
  }
  function genLevel(n) {
    for (let a = 0; a < 80; a++) {
      const r = seeded(n * 7919 + a * 104729 + 17);
      const c = genWalls(r);
      const lvl = { walls: c.walls, entry: [c.entry], exit: [c.exit] };
      if (!genOK(lvl)) continue;
      const rs = seeded(n * 31337 + 5);
      let stone = [], walls = c.walls.map((q) => q.slice());
      if ((n === 14 || rs() < 0.4) && walls.length > 1) {
        const k = Math.max(1, Math.floor(walls.length / 2));
        for (let i = 0; i < k; i++) stone.push(walls.splice(Math.floor(rs() * walls.length), 1)[0]);
      }
      const nm = `${n}: ${NAME_A[Math.floor(rs() * NAME_A.length)]} ${NAME_B[Math.floor(rs() * NAME_B.length)]}`;
      const out = { name: nm, gen: true, waves: 15 + Math.floor((n - 12) / 15), startGold: 380 + (n - 12) * 2, entry: [c.entry], exit: [c.exit], walls, stone };
      if (n % 10 === 0) out.pick = 5;
      return out;
    }
    return { name: `${n}: Open Field`, gen: true, waves: 15, startGold: 380, entry: [6], exit: [6], walls: [[2,2,2,8],[5,5,5,11],[8,2,8,8]], stone: [] };
  }
  { const extra = []; for (let n = 13; n <= 99; n++) extra.push(genLevel(n)); LEVELS.splice(12, 0, ...extra); }
"""
rep("    { name: 'Lab',               lab: true, waves: 1, startGold: 99999, entry: [6], exit: [6], walls: [[2,2,2,8],[5,5,5,11],[8,2,8,8]] },\n  ];\n","    { name: 'Lab',               lab: true, waves: 1, startGold: 99999, entry: [6], exit: [6], walls: [[2,2,2,8],[5,5,5,11],[8,2,8,8]] },\n  ];\n"+gen)
rep("{ name: '13: Endless', ","{ name: 'Endless', ")

# --- ramp beyond level 12
rep("    const diffScale = 1 + Math.min(levelIdx, 11) * D().lvl;","    const li = (LEVELS[levelIdx].endless || LEVELS[levelIdx].lab) ? 11 : levelIdx;\n    const diffScale = 1 + Math.min(li, 11) * D().lvl + Math.min(Math.max(li - 11, 0), 60) * D().lvl * 0.2;")
rep("(D().bump || 0) * Math.min(levelIdx, 11) / 11)","(D().bump || 0) * Math.min(li, 11) / 11)")

# --- endless progress key + clamp + migration
rep("      const pk = `${settings.diff}:${currentLevelIdx}`;\n      if (waveIdx >","      const pk = `${settings.diff}:E`;\n      if (waveIdx >")
rep("  let progress = loadProgress();","  let progress = loadProgress();\n  ['easy', 'normal', 'hard'].forEach((d) => { const v = progress[`${d}:12`]; if (v > 3) { progress[`${d}:E`] = Math.max(progress[`${d}:E`] || 0, v); delete progress[`${d}:12`]; } });")
open('destijl.html','w').write(s)
