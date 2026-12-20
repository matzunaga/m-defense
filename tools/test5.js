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
let ok = 0, bad = 0; const T = (n, c, e = '') => { c ? ok++ : bad++; console.log(c ? 'PASS' : 'FAIL', n, e); };
const start = (diff, lvl = 0) => { frames(2); d.querySelector(`#seg-diff [data-v=${diff}]`).click(); d.querySelector('#seg-size [data-v=medium]').click();
  $('btn-play').click(); X(`startLevel(${lvl})`); frames(3); X('gold=99999; autoWave=false;'); };
const clear = () => X('enemies.length=0; spawnQueue.length=0; turrets.length=0; mines.length=0; waveActive=false; selectedTurret=null;');
const mk = (type, gx, gy) => X(`(() => { const sp = TURRET_TYPES.${type}; turrets.push({gx:${gx},gy:${gy},type:'${type}',level:1,damage:sp.damage,range:sp.range,fireRate:sp.fireRate,splash:sp.splash,slow:0,chain:sp.chain||0,chainRange:sp.chainRange||0,buff:sp.buff||0,push:sp.push||0,totalInvested:sp.cost,cooldown:0.05,angle:0,hp:90,maxHp:90,jam:false}); return turrets[turrets.length-1]; })()`);
const addEn = (type, gx, gy, hp, spd) => X(`(() => { const sp = ENEMY_TYPES.${type}; const e={type:'${type}',shape:sp.shape,color:sp.color,maxHp:${hp||100},hp:${hp||100},baseSpeed:${spd===undefined?'sp.speed':spd},reward:5,radius:sp.radius,gx:${gx},gy:${gy},wpIdx:1,path:currentPath.slice(),slowTimer:0,slowAmount:0,hitFlash:0,air:!!sp.air,breaker:!!sp.breaker,boss:false,split:0,inner:false,hpMult:1,rewardMult:1,breakT:0,breakKey:null,seed:1,trail:[],burnT:0,burnDps:0,burnAcc:0,pushCd:0,killer:sp.killer||null,atkCd:0.8,tgt:null}; enemies.push(e); return e; })()`);

// ---- preview on/off
start('easy'); T('easy shows wave preview', $('wave-preview').innerHTML.includes('<svg'));
$('btn-menu') && 0;
start('normal'); T('normal hides wave preview', $('wave-preview').innerHTML === '');
start('hard'); T('hard hides wave preview', $('wave-preview').innerHTML === '');
// ---- difficulty hp
for (const [df, f] of [['easy', 1.05], ['normal', 1.273], ['hard', 1.365]]) { X(`settings.diff='${df}'`); const a = X('generateWaves(0,3)[0].queue[0].hpMult'); X(`settings.diff='${df}'`);
  T(`${df} hp factor applied`, Math.abs(a - f * 1 * 1) < 1e-9, a); }

// ---- LOS on level 2 (walls)
start('normal', 1);
const wcell = X(`[...wallSet].map(k=>k.split(',').map(Number)).find(([x,y])=>!wallSet.has(x+','+(y-1))&&!wallSet.has(x+','+(y+1))&&!wallSet.has((x-1)+','+y)&&y>2&&y<GRID_ROWS-3&&x>1)`);
const [wx, wy] = wcell;
T('losClear blocked through a wall', X(`losClear(${wx},${wy-1},${wx},${wy+1})`) === false);
T('losClear open beside a wall', X(`losClear(${wx-1},${wy-1},${wx-1},${wy+1})`) === true);
clear(); mk('pulse', wx, wy - 1); let eg = addEn('standard', wx, wy + 1, 5000, 0); X('waveActive=true'); frames(120);
T('normal: pulse cannot shoot a ground enemy through a wall', eg.hp === 5000, eg.hp);
X('settings.diff="easy"'); frames(120); T('easy: same shot goes through', eg.hp < 5000, eg.hp);
X('settings.diff="normal"'); clear(); mk('pulse', wx, wy - 1); let ef = addEn('flyer', wx, wy + 1, 5000, 0); X('waveActive=true'); frames(120);
T('normal: flyer behind a wall is still shot', ef.hp < 5000, ef.hp);
clear(); mk('arc', wx, wy - 1); eg = addEn('standard', wx, wy + 1, 5000, 0); X('waveActive=true'); frames(120);
T('arc ignores the wall rule', eg.hp < 5000, eg.hp);
X('selectedTurret = null'); // ring draw with blocked tiles shouldn't throw
const pt = mk('pulse', wx, wy - 1); X(`selectedTurret = turrets[turrets.length-1]`); frames(4); X('selectedTurret=null');

// ---- killers on level 1 (no walls)
start('normal', 0);
const row = X('doorPaths[0][1][1]');
clear(); let tw = mk('pulse', 4, row - 1); tw.cooldown = 99; let sp = addEn('sapper', 1, row, 500); X('waveActive=true'); frames(400);
T('sapper blows up on a tower (tower hurt, sapper gone)', (tw.hp < 90 || !X('turrets.length')), 'hp ' + tw.hp);
T('sapper is removed after blast', X('enemies.length') === 0);
clear(); tw = mk('pulse', 4, row - 1); tw.cooldown = 99; const bm = addEn('bomber', 0, row - 3, 500); X('waveActive=true'); frames(400);
T('bomber drops its bomb on a tower', tw.hp <= 20 || X('turrets.length') === 0, 'hp ' + tw.hp);
clear(); tw = mk('flame', 4, row - 1); tw.cooldown = 99; const sn = addEn('sniper', 0.6, row, 5000); X('waveActive=true'); frames(500);
T('sniper shoots a short-range tower from outside its reach', tw.hp < 90 || X('turrets.length') === 0, 'hp ' + tw.hp);
T('sniper stopped to shoot', Math.abs(sn.gx - 0.6) < 5, sn.gx.toFixed(2));
clear(); tw = mk('pulse', 4, row - 1); const jm = addEn('jammer', 3.2, row, 5000, 0); const dummy = addEn('standard', 5, row, 5000, 0); X('waveActive=true'); frames(10);
T('jammer switches nearby towers off', tw.jam === true);
frames(100); T('jammed tower does not fire', dummy.hp === 5000, dummy.hp);
X('enemies.length=0'); frames(5); T('tower works again once the jammer is gone', tw.jam === false);
// beacon not buffing while jammed
// ---- tower loss + repair
clear(); tw = mk('pulse', 4, row - 1); X('damageTower(turrets[0], 30)'); X('selectedTurret = turrets[0]; updateDock();');
T('repair button shows on a damaged tower', $('btn-repair').style.display !== 'none' && $('btn-repair').textContent.startsWith('FIX'), $('btn-repair').textContent);
const g0 = X('gold'); $('btn-repair').click(); T('repair restores health and costs gold', X('turrets[0].hp') === 90 && X('gold') < g0, X('gold') - g0);
T('repair button hides when healthy', $('btn-repair').style.display === 'none');
X('damageTower(turrets[0], 999)'); T('a destroyed tower is removed', X('turrets.length') === 0 && X('selectedTurret') === null);
// upgrade grows hp
clear(); mk('pulse', 4, row - 1); X('selectedTurret=turrets[0]; updateDock();'); $('btn-upgrade').click(); T('upgrade adds tower health', X('turrets[0].maxHp') === 120 && X('turrets[0].hp') === 120);
// placed-by-tap towers carry hp
clear(); X('selectedBuildType="pulse"; selectedTurret=null;');
const c = $('game-canvas'); const OX = X('offsetX'), OY = X('offsetY'), TS = X('tileSize');
c.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: OX + 2 * TS + TS / 2, clientY: OY + (row - 3) * TS + TS / 2, bubbles: true }));
T('tapped-build tower has health', X('turrets.length') === 1 && X('turrets[0].maxHp') === 90);
// mason walls are normal walls (breakers treat them the same)
start('easy', 2); clear(); const ok1 = X('[...origWalls][0]'); X(`wallSet.delete("${ok1}")`); const [mx, my] = ok1.split(',').map(Number);
const ms = mk('mason', mx, my - 1 < 0 ? my + 1 : my - 1); ms.range = 3; X(`repathAll()`); frames(240);
T('mason rebuilds the wall as a normal wall cell', X(`wallSet.has("${ok1}")`));
// killers appear in generated waves
start('normal', 7); const has = k => X(`generateWaves(7,12).some(w=>w.queue.some(q=>q.type==='${k}'))`);
T('waves include sapper, bomber', has('sapper') && has('bomber'), '');
console.log('sniper/jammer in 12-wave level 1:', has('sniper'), has('jammer'), ' (level 12:', X(`generateWaves(11,15).some(w=>w.queue.some(q=>q.type==='sniper'))`), X(`generateWaves(11,15).some(w=>w.queue.some(q=>q.type==='jammer'))`), ')');
console.log(`\n${ok} passed, ${bad} failed | JS errors ${errors.length}`, errors.slice(0, 4));
