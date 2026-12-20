const { JSDOM, VirtualConsole } = require('/home/claude/test/node_modules/jsdom');
const fs = require('fs');
let html = fs.readFileSync('/home/claude/destijl.html', 'utf8');
const i = html.lastIndexOf('})();'); html = html.slice(0, i) + 'window.__x = (c) => eval(c);\n' + html.slice(i);
const errors = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errors.push(String(e.stack || e).split('\n')[0]));
let pending = null;
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { w.__forceQuick = true;
  const ctx = new Proxy({}, { get: (t, p) => (p in t ? t[p] : () => ({ width: 0 })), set: (t, p, v) => { t[p] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = () => ctx;
  w.requestAnimationFrame = cb => { pending = cb; return 1; };
  w.Element.prototype.getBoundingClientRect = function () { return { left: 0, top: 0, x: 0, y: 0, width: 390, height: 600, right: 390, bottom: 600 }; };
} });
const w = dom.window, d = w.document, $ = id => d.getElementById(id), X = c => w.__x(c), canvas = $('game-canvas');
let ts = w.performance.now();
const frames = n => { for (let i = 0; i < n; i++) { if (!pending) return; const cb = pending; pending = null; ts += 16.7; cb(ts); } };
let ok = 0, bad = 0; const T = (n, c, e = '') => { c ? ok++ : bad++; console.log(c ? 'PASS' : 'FAIL', n, e); };
frames(5);
d.querySelector('#seg-diff [data-v=easy]').click(); d.querySelector('#seg-size [data-v=medium]').click();
$('btn-play').click(); frames(3);   // Straight Shot, no walls
X('gold = 99999; autoWave = false;');
const row = X('doorPaths[0][1][1]');           // route row
const mk = (type, gx, gy) => X(`(() => { const sp = TURRET_TYPES.${type}; turrets.push({gx:${gx},gy:${gy},type:'${type}',level:1,damage:sp.damage,range:sp.range,fireRate:sp.fireRate,splash:sp.splash,slow:0,chain:sp.chain||0,chainRange:sp.chainRange||0,buff:sp.buff||0,push:sp.push||0,totalInvested:sp.cost,cooldown:0.05,angle:0}); return turrets.length-1; })()`);
const spawn = (type, n = 1, hp = 1) => { for (let k = 0; k < n; k++) X(`spawnQueue.push({type:'${type}', hpMult:${hp}, rewardMult:1})`); X('currentSpawnInterval=0.25; spawnTimer=0.01; waveActive=true;'); };

X('startLevel(LEVELS.findIndex(l => l.lab))'); frames(3); X('gold = 99999; autoWave = false;');
T('ten build buttons', d.querySelectorAll('.turret-btn').length === 10);
T('every button has an icon', [...d.querySelectorAll('.t-ico')].every(el => el.innerHTML.includes('<svg')));
// click-to-build each type on empty cells
let built = 0;
for (const [k, ty] of ['flame','arc','mines','push','beacon','mason'].entries()) {
  d.querySelector(`.turret-btn[data-type=${ty}]`).click();
  const gx = 1 + k * 2, gy = 0;
  const before = X('turrets.length');
  const OX = X('offsetX'), OY = X('offsetY'), TS = X('tileSize');
  canvas.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: OX + gx * TS + TS / 2, clientY: OY + gy * TS + TS / 2, bubbles: true }));
  if (X('turrets.length') === before + 1) built++;
}
T('all six new towers can be bought by tapping the board', built === 6, built + '/6');
X('turrets.length = 0; mines.length = 0;');
X('startLevel(0)'); frames(3); X('gold = 99999; autoWave = false;');

// Flame: burns
mk('flame', 4, row - 1); spawn('standard', 1, 5); frames(250);
const burned = X('enemies.some(e=>e.burnT>0)') || X('enemies.length') === 0;
T('flame sets enemies burning (or burned them dead)', burned);
X('enemies.length=0; spawnQueue.length=0; turrets.length=0; waveActive=false;');

// Arc: chain hits several
mk('arc', 4, row - 1); spawn('standard', 5, 200); frames(200);
const dmgd = X('enemies.filter(e=>e.hp<e.maxHp).length');
T('arc damages multiple enemies in a clump', dmgd >= 2, dmgd + ' damaged');
X('enemies.length=0; spawnQueue.length=0; turrets.length=0; waveActive=false;');

// Beacon: buffs neighbour
const pu = mk('pulse', 4, row - 1); mk('beacon', 5, row - 1); frames(3);
T('beacon boosts nearby tower fire rate +25%', Math.abs(X(`turrets[${pu}].buffMult`) - 1.25) < 1e-9, X(`turrets[${pu}].buffMult`));
X('turrets.length=0;');

// Mines: places on route and explodes
mk('mines', 4, row - 1); X('waveActive=false;'); frames(400);
T('mines tower lays mines on the route', X('mines.length') >= 1, X('mines.length') + ' mines');
spawn('standard', 3, 50); frames(900);
T('mines exploded and hurt/killed enemies', X('enemies.length') === 0 || X('enemies.some(e=>e.hp<e.maxHp)') || X('mines.length') < 4);
X('enemies.length=0; spawnQueue.length=0; turrets.length=0; mines.length=0; waveActive=false;');

// Push: moves a ground enemy backward
mk('push', 6, row - 1); spawn('standard', 1, 1000); 
let pushed = false, lastx = -9;
for (let f = 0; f < 900 && !pushed; f += 5) { frames(5); const e = X('enemies[0] ? enemies[0].gx : null'); if (e !== null) { if (e < lastx - 0.5) pushed = true; lastx = Math.max(lastx, e); } }
T('push tower shoves an enemy backward', pushed);
X('enemies.length=0; spawnQueue.length=0; turrets.length=0; waveActive=false;');

// Push on flyer
mk('push', 6, row - 1); spawn('flyer', 1, 1000);
let fp = false, fl = -9;
for (let f = 0; f < 900 && !fp; f += 5) { frames(5); const e = X('enemies[0] ? enemies[0].gx : null'); if (e !== null) { if (e < fl - 0.5) fp = true; fl = Math.max(fl, e); } }
T('push tower shoves a flyer backward', fp);

// Upgrade path + sell cleans mines
X('enemies.length=0; spawnQueue.length=0; turrets.length=0; mines.length=0; waveActive=false; gold=99999;');
for (const ty of ['flame','arc','mines','push','beacon']) {
  X(`turrets.length=0;`); const ix = mk(ty, 3, row - 2); X(`selectedTurret = turrets[${ix}]; updateDock();`);
  for (let k = 0; k < 6; k++) { const u = $('btn-upgrade'); if (!u.disabled && u.textContent !== 'MAX') u.click(); }
  T(`${ty} upgrades to MAX`, X('turrets[0].level') === 5 && $('btn-upgrade').textContent === 'MAX', $('upg-sub').textContent);
}
X('turrets.length=0; selectedTurret=null; updateDock();');
console.log(`\n${ok} passed, ${bad} failed | JS errors ${errors.length}`, errors.slice(0, 3));
