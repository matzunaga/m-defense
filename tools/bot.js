const { JSDOM, VirtualConsole } = require('/home/claude/test/node_modules/jsdom');
const fs = require('fs');
let html = fs.readFileSync('/home/claude/destijl.html', 'utf8');
const __i = html.lastIndexOf('})();'); html = html.slice(0, __i) + 'window.__x = (c) => eval(c);\n' + html.slice(__i);
const src = fs.readFileSync('/home/claude/tools/game.js', 'utf8');
const LEVELS = eval(src.match(/const LEVELS = (\[[\s\S]*?\n  \]);/)[1]);
const { SIZES, buildGeometry } = new Function(src.match(/\/\/ GEOMETRY-BEGIN([\s\S]*?)\/\/ GEOMETRY-END/)[1] + '; return { SIZES, buildGeometry };')();
const HH = 600, WW = 390;
const rowsFor = (cols) => { const tile = Math.max(18, Math.floor((WW - 24) / cols)); return Math.max(12, Math.min(26, Math.floor((HH - 42) / tile))); };
const DOORS = +(process.env.DOORS || 1);
const DIFF = process.env.DIFF || 'normal', SIZE = process.env.SIZE || 'small';
function bfs(g, only) {
  const goals = new Set(g.exit.map(y => (g.cols - 1) + ',' + y)), q = [], from = new Map();
  (only === undefined ? g.entry : [only]).forEach(y => { if (!g.wallSet.has('0,' + y)) { q.push([0, y]); from.set('0,' + y, null); } });
  while (q.length) {
    const [x, y] = q.shift();
    if (goals.has(x + ',' + y)) { const p = []; let c = [x, y]; while (c) { p.push(c); c = from.get(c[0] + ',' + c[1]); } return p.reverse(); }
    for (const [dx, dy] of [[0,1],[1,0],[0,-1],[-1,0]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx >= 0 && nx < g.cols && ny >= 0 && ny < g.rows && !g.wallSet.has(k) && !from.has(k)) { from.set(k, [x, y]); q.push([nx, ny]); }
    }
  }
  return null;
}
if (process.env.CHECK) {
  let bad = 0, n = 0; const ex = [];
  [1, 2].forEach(doors => Object.entries(SIZES).forEach(([sz, S]) => {
    for (let rows = 12; rows <= 26; rows++) LEVELS.forEach(l => {
      const g = buildGeometry(l, { cols: S.cols, rows }, doors); n++;
      const ps = g.entry.map(r => bfs(g, r));
      const ok = g.entry.length === doors && new Set(g.entry).size === doors && ps.every(Boolean) && g.entry.every(r => !g.wallSet.has('0,' + r));
      if (!ok) { bad++; console.log('FAIL', doors, sz, rows, l.name, g.entry); }
      if (doors === 2 && sz === 'medium' && rows === 18) ex.push(l.name.padEnd(20) + ' doors ' + g.entry + ' path lengths ' + ps.map(p => p && p.length));
    });
  }));
  console.log(ex.join('\n')); console.log('checked', n, 'combos, failures', bad);
  process.exit(0);
}
const errors = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errors.push(String(e.stack || e).split('\n')[0]));
let pending = null;
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { w.__forceQuick = true; w.__autoBranch = "random";
  const ctx = new Proxy({}, { get: (t, p) => (p in t ? t[p] : () => ({ width: 0 })), set: (t, p, v) => { t[p] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = () => ctx;
  w.requestAnimationFrame = cb => { pending = cb; return 1; };
  w.Element.prototype.getBoundingClientRect = function () { return { left: 0, top: 0, x: 0, y: 0, width: 390, height: 600, right: 390, bottom: 600 }; };
} });
const w = dom.window, d = w.document, $ = id => d.getElementById(id), canvas = $('game-canvas');
let ts = w.performance.now(), TS, OX, OY, COLS, ROWS;
const frames = n => { for (let i = 0; i < n; i++) { if (!pending) return; const cb = pending; pending = null; ts += 16.7; cb(ts); } };
const click = (gx, gy) => canvas.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: OX + gx * TS + TS / 2, clientY: OY + gy * TS + TS / 2, bubbles: true }));
const gold = () => +$('hud-gold').textContent;
let seed = +(process.env.SEED || 7); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
frames(5);
d.querySelector(`#seg-diff [data-v=${DIFF}]`).click(); d.querySelector(`#seg-size [data-v=${SIZE}]`).click(); d.querySelector(`#seg-doors [data-v="${DOORS}"]`).click();
console.log('SETTINGS', DIFF, SIZE, '| hint:', $('opt-hint').textContent);
const SKILL = process.env.SKILL || 'expert';
const SK = { novice: { place: 8, upg: 6, nUpg: 1, repair: false, types: 2 }, average: { place: 4, upg: 2, nUpg: 1, repair: true, types: 99 }, expert: { place: 1, upg: 1, nUpg: 3, repair: true, types: 99 } }[SKILL];
const X = c => w.__x(c);
const ORDER = ['pulse', 'cannon', 'cryo', 'laser', 'flame', 'arc', 'mines', 'push', 'beacon'];
const LIST = process.env.LIST ? process.env.LIST.split(',').map(Number) : Array.from({ length: +process.env.LIMIT || 12 }, (_, i) => i);
let FIRST = true;
for (const li of LIST) {
  const l = w.__x('LEVELS')[li], g = buildGeometry(l, { cols: SIZES[SIZE].cols, rows: rowsFor(SIZES[SIZE].cols) }, DOORS); COLS = g.cols; ROWS = g.rows;
  const W = 390, H = 600; TS = Math.max(18, Math.floor(Math.min((W - 24) / COLS, (H - 42) / ROWS))); OX = Math.floor((W - TS * COLS) / 2); OY = Math.max(30, Math.floor((H - TS * ROWS) / 2));
  if (FIRST) $('btn-play').click(); w.__x('startLevel(' + li + ')');
  frames(2); if (FIRST) { $('btn-speed').click(); FIRST = false; }
  const base = g.entry.flatMap(r => bfs(g, r)), cand = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (g.wallSet.has(x + ',' + y)) continue;
    let md = 99; base.forEach(([px, py]) => { md = Math.min(md, Math.hypot(px - x, py - y)); });
    if (md > 0 && md <= 2.3) cand.push([x, y, md]);
  }
  cand.sort((a, b) => a[2] - b[2] + (rnd() - 0.5));
  const placed = [], btns = [...d.querySelectorAll('.turret-btn')];
  $('next-wave-btn').click();
  let k = 0, f = 0, lostTowers = 0, lastN = 0;
  while (f < 60000 && !$('result-overlay').classList.contains('show')) {
    frames(30); f += 30; k++;
    const nT = X('turrets.length'); if (nT < lastN) lostTowers += lastN - nT; lastN = nT;
    // drop placed cells that were destroyed
    const alive = new Set(JSON.parse(X('JSON.stringify(turrets.map(t=>t.gx+","+t.gy))')));
    for (let i = placed.length - 1; i >= 0; i--) if (!alive.has(placed[i][0] + ',' + placed[i][1])) placed.splice(i, 1);
    if (placed.length >= 4 && k % SK.upg === 0) for (let a = 0; a < SK.nUpg; a++) {
      const [x, y] = placed[Math.floor(rnd() * placed.length)]; click(x, y);
      const u = $('btn-upgrade'); if (!u.disabled && u.textContent !== 'MAX') u.click(); $('btn-close-upg').click();
    }
    if (SK.repair && k % 6 === 0) {
      const hurt = JSON.parse(X('JSON.stringify(turrets.filter(t=>t.hp<t.maxHp).map(t=>[t.gx,t.gy]))'));
      for (const [x, y] of hurt) { click(x, y); const r = $('btn-repair'); if (r.style.display !== 'none' && !r.disabled) r.click(); $('btn-close-upg').click(); }
    }
    if (k % SK.place === 0) {
      const open = ORDER.filter(t => { const b = d.querySelector('.turret-btn[data-type=' + t + ']'); return b && !b.disabled; }).slice(0, SK.types);
      const ty = open[Math.floor(k / SK.place) % open.length];
      d.querySelector('.turret-btn[data-type=' + ty + ']').click();
      for (const c of cand) {
        if (placed.some(p => p[0] === c[0] && p[1] === c[1])) continue;
        const g0 = gold(); click(c[0], c[1]); if (gold() < g0) { placed.push(c); break; }
      }
    }
  }
  global.__lost = lostTowers;
  const over = $('result-overlay').classList.contains('show');
  console.log(l.name.padEnd(20), over ? $('result-title').textContent : 'TIMEOUT', '| lives', $('hud-lives').textContent, '| towers', placed.length, '| lost', global.__lost);
}
console.log('ERRORS', errors.length, errors.slice(0, 3));
