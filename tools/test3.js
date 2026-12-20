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
const w = dom.window, d = w.document, $ = id => d.getElementById(id), X = c => w.__x(c);
let ts = w.performance.now();
const frames = n => { for (let i = 0; i < n; i++) { if (!pending) return; const cb = pending; pending = null; ts += 16.7; cb(ts); } };
let ok = 0, bad = 0; const T = (name, c, extra = '') => { c ? ok++ : bad++; console.log(c ? 'PASS' : 'FAIL', name, extra); };
frames(5);
d.querySelector('#seg-diff [data-v=easy]').click(); d.querySelector('#seg-size [data-v=medium]').click(); d.querySelector('#seg-doors [data-v="1"]').click();
$('btn-play').click(); $('btn-levels').click(); d.querySelectorAll('.lvl-tile')[1].click(); frames(3);   // Switchback
X('gold = 5000; autoWave = false;');
const spawn = (type, hp = 1) => { X(`spawnQueue.push({type:'${type}', hpMult:${hp}, rewardMult:1}); currentSpawnInterval=0.3; spawnTimer=0.01; waveActive=true;`); };

// --- Flyer: straight 2-point route, shadow lift, leaks and flashes
const lives0 = +X('lives'); spawn('flyer'); frames(5);
let fl = X('enemies.find(e=>e.air)');
T('flyer spawned with 2-point straight route', !!fl && X('enemies.find(e=>e.air).path.length') === 2);
frames(600);
T('flyer leaked, lives dropped', +X('lives') < lives0, `lives ${lives0} -> ${X('lives')}`);

// --- Breaker: chews a wall, route opens
X('waveActive=false; enemies.length=0; spawnQueue.length=0;');
const walls0 = X('wallSet.size'); spawn('breaker'); 
let broke = false, t = 0;
while (t < 3000 && !broke) { frames(10); t += 10; if (X('wallSet.size') < walls0) broke = true; }
T('breaker destroyed a wall cell', broke, `walls ${walls0} -> ${X('wallSet.size')} in ${t} frames`);
T('crack state cleared after breaking', X('enemies.every(e=>!e.breakKey || e.breakT>=0)'));
frames(900);

// --- Mason: place next to a hole, it should rebuild when no enemy is near
X('enemies.length=0; spawnQueue.length=0; waveActive=false;');
const missing = X('[...origWalls].filter(k=>!wallSet.has(k))');
T('there is a destroyed wall to rebuild', missing.length > 0, missing.join(' '));
if (missing.length) {
  const [mx, my] = missing[0].split(',').map(Number);
  // find an open neighbour cell within 2 tiles to put the mason on
  let spot = null;
  for (let dy = -2; dy <= 2 && !spot; dy++) for (let dx = -2; dx <= 2 && !spot; dx++) {
    const x = mx + dx, y = my + dy; if (x < 0 || y < 0 || x >= X('GRID_COLS') || y >= X('GRID_ROWS')) continue;
    if (X(`wallSet.has('${x},${y}')`) || (dx === 0 && dy === 0)) continue; spot = [x, y];
  }
  X(`selectedBuildType='mason'; turrets.push({gx:${spot[0]},gy:${spot[1]},type:'mason',level:1,damage:0,range:3.0,fireRate:0.13,splash:0,slow:0,totalInvested:60,cooldown:0.1,angle:0}); repathAll();`);
  frames(1200);
  T('mason rebuilt the wall', X(`wallSet.has('${missing[0]}')`));
  T('paths still valid after rebuild', X('doorPaths.length>0'));
}

// --- Splitter: dies into 5 standard enemies carrying on
X('enemies.length=0; spawnQueue.length=0; waveActive=false;');
spawn('splitter'); frames(40);
T('splitter spawned', X("enemies.filter(e=>e.type==='splitter').length") === 1);
X("damageEnemy(enemies.find(e=>e.type==='splitter'), 1e9, '#fff', 0)");
T('splitter burst into 5 children', X("enemies.filter(e=>e.type==='standard').length") === 5);
frames(2500);

// --- Upgrade to level 5
X('enemies.length=0; spawnQueue.length=0; turrets.length=0; waveActive=false; gold=99999;');
const p = X('[...Array(GRID_COLS*GRID_ROWS).keys()].map(i=>[i%GRID_COLS,Math.floor(i/GRID_COLS)]).find(([x,y])=>!wallSet.has(x+","+y) && !pathSet.has(x+","+y))');
X(`turrets.push({gx:${p[0]},gy:${p[1]},type:'pulse',level:1,damage:14,range:2.8,fireRate:3.1,splash:0,slow:0,totalInvested:40,cooldown:0.1,angle:0}); selectedTurret = turrets[0]; updateDock();`);
for (let k = 0; k < 6; k++) { const u = $('btn-upgrade'); if (!u.disabled && u.textContent !== 'MAX') u.click(); }
T('tower reaches level 5 and shows MAX', X('turrets[0].level') === 5 && $('btn-upgrade').textContent === 'MAX', `lv ${X('turrets[0].level')}`);

// --- Upgrade button follows gold while a tower stays selected
X('gold = 10; selectedTurret = null; turrets.length=0;');
X(`turrets.push({gx:${p[0]},gy:${p[1]},type:'pulse',level:1,damage:14,range:2.8,fireRate:3.1,splash:0,slow:0,totalInvested:40,cooldown:0.1,angle:0}); selectedTurret = turrets[0]; updateDock();`);
T('upgrade disabled when poor', $('btn-upgrade').disabled === true);
X('gold = 500; updateHUD();');
T('upgrade enables when gold arrives (tower still selected)', $('btn-upgrade').disabled === false);
X('gold = 5; updateHUD();');
T('upgrade disables again if gold drops', $('btn-upgrade').disabled === true);

// --- Victory pause: result window waits a beat after the last kill
X('startLevel(0)'); frames(3);
X('waveIdx = waves.length; waveActive = true; enemies.length = 0; spawnQueue.length = 0;');
frames(15);
T('result window NOT shown right after last kill', !$('result-overlay').classList.contains('show'));
frames(160);
T('result window shown after the pause', $('result-overlay').classList.contains('show') && $('result-title').textContent === 'VICTORY');

// --- Wave preview shows something; endless starts
X('startLevel(0)'); frames(3);
T('wave preview has content', $('wave-preview').innerHTML.includes('svg'));
d.querySelector('#btn-levels').click(); const tiles = d.querySelectorAll('.lvl-tile'); tiles[tiles.length - 1].click(); frames(3);
T('endless level loads (80 waves)', X('waves.length') === 80 && X('LEVELS[currentLevelIdx].endless') === true);
T('endless HUD shows wave count only', $('hud-wave').textContent === '0');
X('lives = 1; enemies.push({type:"standard",shape:"square",color:"#fff",maxHp:9,hp:9,baseSpeed:50,reward:1,radius:.27,gx:GRID_COLS-1,gy:EXIT_ROWS[0],wpIdx:1,path:[[GRID_COLS-1,EXIT_ROWS[0]],[GRID_COLS,EXIT_ROWS[0]]],slowTimer:0,slowAmount:0,hitFlash:0,air:false,breaker:false,boss:false,split:0,inner:false,breakT:0,breakKey:null,seed:1})');
frames(30);
T('endless run-over screen', $('result-overlay').classList.contains('show') && $('result-title').textContent === 'RUN OVER', $('result-sub').textContent);
console.log(`\n${ok} passed, ${bad} failed | JS errors ${errors.length}`, errors.slice(0, 3));
