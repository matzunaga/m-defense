// patch17: difficulty, burrower, loadout, sounds
const dis = () => { if ($('intro-overlay').classList.contains('show')) $('btn-intro-ok').click(); };
T('normal hp factor is 1.273 (+1% on 1.26)', X('DIFFS.normal.hp') === 1.273, X('DIFFS.normal.hp'));
X("settings.diff='normal'");
T('normal gets +2% by level 12, 0 at level 1', Math.abs(X('generateWaves(11,3)[0].queue[0].hpMult') / (1 + 11 * 0.25) / 1.273 / 1.02 - 1) < 1e-6 && Math.abs(X('generateWaves(0,3)[0].queue[0].hpMult') - 1.273) < 1e-6);
T('hard hp factor is 5% higher (1.365)', X('DIFFS.hard.hp') === 1.365, X('DIFFS.hard.hp'));
T('easy untouched', X('DIFFS.easy.hp') === 1.05);
// ---- burrower
start('normal', 3); dis(); X('turrets.length=0; enemies.length=0;');
const sp = X('ENEMY_TYPES.burrower');
T('burrower exists and unlocks on level 11', X('E_INTRO.burrower') === 10 && sp && sp.burrow);
X(`enemies.push({ type: 'burrower', shape: 'bow', color: '#fff', maxHp: 500, hp: 500, baseSpeed: 1.2, speed: 1.2, reward: 1, radius: 0.2, gx: currentPath[1][0], gy: currentPath[1][1], wpIdx: 1, path: currentPath, slowTimer: 0, slowAmount: 0, hitFlash: 0, burnT: 0, burnDps: 0, burnAcc: 0, pushCd: 0, trail: [], hpMult: 1, burrow: true, under: false, dive: null, phase: null, pt: 0, digCd: 0.1, seed: 1 })`);
let sawUnder = false, sawEmerge = false, jump = 0, startIdx = X('enemies[0].wpIdx');
for (let f = 0; f < 400 && !sawEmerge; f++) { frames(1); if (X('enemies[0] && enemies[0].under')) { sawUnder = true; } else if (sawUnder) { sawEmerge = true; jump = X('enemies[0].wpIdx') - startIdx; } }
T('burrower dives underground', sawUnder);
T('burrower comes up again and has skipped ahead along the route', sawEmerge && jump >= 3, jump);
// untargetable while under (open level, no walls in the way)
start('normal', 0); dis(); X('enemies.length=0; turrets.length=0;'); mk('pulse', 5, 5); mk('cannon', 6, 5);
X(`enemies.push({ type: 'burrower', shape: 'bow', color: '#fff', maxHp: 500, hp: 500, baseSpeed: 0, speed: 0, reward: 1, radius: 0.2, gx: 5, gy: 6, wpIdx: 1, path: currentPath, slowTimer: 0, slowAmount: 0, hitFlash: 0, burnT: 0, burnDps: 0, burnAcc: 0, pushCd: 0, trail: [], hpMult: 1, burrow: true, under: true, dive: { tx: 5, ty: 6 }, phase: 'under', pt: 0, digCd: 9, seed: 1 })`);
X('enemies[0].dive = { tx: 5, ty: 6.0001 }');
frames(1); X('enemies[0].under = true; enemies[0].phase = "under"; enemies[0].dive = { tx: 50, ty: 50 }');
X('damageEnemy(enemies[0], 100, "#fff", 0)'); T('damage does nothing while underground', X('enemies[0].hp') === 500);
const pj0 = X('projectiles.length'); X('turrets.forEach(t => t.cooldown = 0)'); frames(2);
T('towers do not shoot an underground enemy', X('projectiles.length') === pj0 && X('enemies[0].hp') === 500);
X('enemies[0].under = false; enemies[0].phase = null; enemies[0].dive = null; enemies[0].digCd = 99;'); frames(3);
T('towers shoot it again when it surfaces', X('projectiles.length') > pj0 || X('enemies[0].hp') < 500);
// waves
T('level 11 waves include burrowers', JSON.parse(X('JSON.stringify(generateWaves(10, 12).some(w => w.queue.some(q => q.type === "burrower")))')) === true);
T('level 10 waves have none', JSON.parse(X('JSON.stringify(generateWaves(9, 12).some(w => w.queue.some(q => q.type === "burrower")))')) === false);
// ---- loadout
start('normal', 5);
T('level 6 shows its intro first', $('intro-overlay').classList.contains('show'));
$('btn-intro-ok').click();
T('then the loadout picker opens and the game is paused', $('loadout-overlay').classList.contains('show') && X('paused') === true);
T('title says pick 4', $('lo-title').textContent === 'PICK 4 TOWERS', $('lo-title').textContent);
const los = [...d.querySelectorAll('#lo-grid .lo-b')]; T('offers the 7 towers unlocked by level 6', los.length === 7, los.length);
T('START is disabled until 4 are picked', $('btn-lo-ok').disabled);
los.slice(0, 5).forEach(b => b.click());
T('a 5th pick is ignored', d.querySelectorAll('#lo-grid .lo-b.on').length === 4);
T('START enabled at 4', !$('btn-lo-ok').disabled);
los[0].click(); T('tapping a picked tower un-picks it', d.querySelectorAll('#lo-grid .lo-b.on').length === 3 && $('btn-lo-ok').disabled);
los[0].click(); $('btn-lo-ok').click();
T('picker closes and play resumes', !$('loadout-overlay').classList.contains('show') && X('paused') === false);
const on = [...d.querySelectorAll('.turret-btn')].filter(b => !b.disabled).map(b => b.dataset.type);
T('only the 4 picked towers can be built', on.length === 4, on.join(','));
T('the others say OUT', [...d.querySelectorAll('.turret-btn')].some(b => b.querySelector('.t-cost').textContent === 'OUT'));
T('a level without a pick has no picker', (X('startLevel(0)'), dis(), !$('loadout-overlay').classList.contains('show')));
start('easy', 5); dis(); T('easy picks 5', $('lo-title').textContent === 'PICK 5 TOWERS', $('lo-title').textContent);
X('renderLevelSelect()'); T('level map shows PICK on the tile', /PICK/.test(d.querySelectorAll('.lvl-tile')[5].textContent));
X('startLevel(0)'); dis();
// main menu
start('normal', 0); dis();
$('btn-pause').click(); $('btn-menu-pause').click();
T('pause menu -> main menu', $('title-overlay').classList.contains('show') && !$('pause-overlay').classList.contains('show') && X('paused') === true);
$('btn-play').click(); dis(); T('START GAME from the menu starts level 1 running', !$('title-overlay').classList.contains('show') && X('currentLevelIdx') === 0 && X('paused') === false);
$('btn-levels').click(); $('btn-menu-levels').click(); T('level map -> main menu', $('title-overlay').classList.contains('show') && !$('levels-overlay').classList.contains('show'));
$('btn-lab').click(); T('SANDBOX button still works after the menu', X('LEVELS[currentLevelIdx].lab') === true);
X('endGame(false)'); $('btn-menu-result').click(); T('result screen -> main menu', $('title-overlay').classList.contains('show') && !$('result-overlay').classList.contains('show'));
// ---- burrow animation and wall tunnel
start('normal', 10); dis(); X('enemies.length=0; turrets.length=0;');
const mkB = (gx, gy, idx) => X(`(() => { enemies.push({ type: 'burrower', shape: 'bow', color: '#fff', maxHp: 500, hp: 500, baseSpeed: 1.2, speed: 1.2, reward: 1, radius: 0.2, gx: ${gx}, gy: ${gy}, wpIdx: ${idx}, path: currentPath, slowTimer: 0, slowAmount: 0, hitFlash: 0, burnT: 0, burnDps: 0, burnAcc: 0, pushCd: 0, trail: [], hpMult: 1, burrow: true, under: false, dive: null, phase: null, pt: 0, digCd: 0.05, seed: 1 }); return enemies[enemies.length-1]; })()`);
mkB(1, 2, 5); frames(6);
T('it starts to burrow: sinking, still visible and hittable', X('enemies[0].phase') === 'sink' && X('enemies[0].under') === false, X('enemies[0].phase'));
X('damageEnemy(enemies[0], 10, "#fff", 0)'); T('can still be hit while sinking', X('enemies[0].hp') === 490);
frames(30); T('still sinking at about half a second', X('enemies[0].phase') === 'sink');
frames(45); T('gone underground after about one second', X('enemies[0].phase') === 'under' && X('enemies[0].under') === true, X('enemies[0].phase'));
let rose = false; for (let f = 0; f < 200 && !rose; f++) { frames(1); if (X('enemies[0].phase') === 'rise') rose = true; }
T('it rises again (visible and hittable)', rose && X('enemies[0].under') === false);
frames(40); T('then walks on', X('enemies[0].phase') === null);
// tunnel under a wall: Hairpin has long vertical walls
start('normal', 2); dis(); X('enemies.length=0;');
const cand = JSON.parse(X(`JSON.stringify((() => { const out = []; const wp = currentPath;
  for (let i = 1; i < wp.length - 8; i++) { enemies.length = 0; const q = wp[i];
    enemies.push({ type:'burrower', burrow:true, gx:q[0], gy:q[1], wpIdx:i+1, path:wp, under:false, dive:null, phase:null, pt:0, digCd:0, slowTimer:0 });
    const e = enemies[0]; const nw = nextToWall(e); const ok = startDive(e);
    if (ok) out.push({ nw, cross: crossesWall(q[0], q[1], e.dive.tx, e.dive.ty), onPath: wp.some(z => z[0] === e.dive.tx && z[1] === e.dive.ty), jump: Math.hypot(e.dive.tx - q[0], e.dive.ty - q[1]) });
  } return out; })())`));
const tun = cand.filter(c => c.nw && c.cross);
T('next to a wall it digs under it', tun.length > 0, tun.length + ' of ' + cand.length);
T('every dive comes up on the route', cand.every(c => c.onPath));
T('wall tunnels stay short (about 5 tiles at most)', tun.every(c => c.jump <= 5.01), Math.max(...tun.map(c => c.jump)));
X('enemies.length=0;'); X('startLevel(0)'); dis();
// no diving near the exit
for (const lvl of [0, 2, 3, 10]) {
  start('normal', lvl); dis(); X('enemies.length=0;');
  const r = JSON.parse(X(`JSON.stringify((() => { const wp = currentPath, n = wp.length; let nearOK = 0, maxLand = -1;
    for (let i = 0; i < n - 1; i++) { enemies.length = 0; const q = wp[i];
      enemies.push({ type:'burrower', burrow:true, gx:q[0], gy:q[1], wpIdx:i+1, path:wp, under:false, dive:null, phase:null, pt:0, digCd:0, slowTimer:0 });
      const e = enemies[0], ok = startDive(e);
      if (ok) { const li = wp.findIndex(z => z[0] === e.dive.tx && z[1] === e.dive.ty); maxLand = Math.max(maxLand, li); if (n - (i + 1) <= EXIT_SAFE) nearOK++; }
    } return { n, nearOK, maxLand }; })())`));
  T(`level ${lvl + 1}: never starts a dive within ${6} steps of the exit`, r.nearOK === 0, JSON.stringify(r));
  T(`level ${lvl + 1}: never comes up in the last ${6} steps`, r.maxLand <= r.n - 1 - 6, JSON.stringify(r));
}
X('startLevel(0)'); dis();
// ---- mines vs burrowers
start('normal', 0); dis(); X('enemies.length=0; turrets.length=0; mines.length=0;');
const mkU = (gx, under, burrow) => X(`(() => { enemies.push({ type: '${burrow ? 'burrower' : 'standard'}', shape: 'bow', color: '#fff', maxHp: 500, hp: 500, baseSpeed: 0, speed: 0, reward: 1, radius: 0.2, gx: ${gx}, gy: 8, wpIdx: 3, path: currentPath, slowTimer: 0, slowAmount: 0, hitFlash: 0, burnT: 0, burnDps: 0, burnAcc: 0, pushCd: 0, trail: [], hpMult: 1, burrow: ${burrow}, under: ${under}, dive: {tx:30,ty:8}, phase: ${under ? "'under'" : 'null'}, pt: 0, digCd: 99, seed: 1 }); return enemies.length-1; })()`);
X('mines.push({gx:2,gy:8,splash:1,damage:60})'); mkU(2, true, true); frames(2);
T('mine fires on an underground burrower', X('mines.length') === 0);
T('underground burrower takes double mine damage', X('enemies[0].hp') === 500 - 120, X('enemies[0].hp'));
T('burrower stays underground afterwards', X('enemies[0].under') === true);
X('enemies.length=0; mines.push({gx:2,gy:8,splash:1,damage:60})'); mkU(2, true, false); frames(2);
T('underground non-burrower does not trigger mines', X('mines.length') === 1);
X('enemies.length=0; mines.length=0; mines.push({gx:2,gy:8,splash:1,damage:60})'); mkU(2, false, true); frames(2);
T('surfaced burrower takes double too', X('enemies[0].hp') === 380, X('enemies[0].hp'));
X('enemies.length=0; mines.push({gx:2,gy:8,splash:1,damage:60})'); mkU(2, false, false); frames(2);
T('normal enemy takes normal mine damage', X('enemies[0].hp') === 440, X('enemies[0].hp'));
