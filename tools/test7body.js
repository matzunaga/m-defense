// preview / pause / bonus tests (preview mode ON because __forceQuick removed)
start('normal', 0); if ($('intro-overlay').classList.contains('show')) $('btn-intro-ok').click();
const row = X('doorPaths[0][1][1]');
const c = $('game-canvas'); const tap = (gx, gy) => { const OX = X('offsetX'), OY = X('offsetY'), TS = X('tileSize'); c.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: OX + gx * TS + TS / 2, clientY: OY + gy * TS + TS / 2, bubbles: true })); };
clear(); X('selectedBuildType="pulse"; ghost=null;');
const gy = row - 3;
tap(3, gy); T('first tap shows a ghost, builds nothing', X('turrets.length') === 0 && X('ghost') && X('ghost.gx') === 3, JSON.stringify(X('ghost')));
tap(5, gy); T('tapping elsewhere moves the ghost', X('turrets.length') === 0 && X('ghost.gx') === 5);
tap(5, gy); T('second tap on the ghost builds the tower', X('turrets.length') === 1 && X('ghost') === null);
X('selectedBuildType="pulse"'); tap(7, gy); d.querySelector('.turret-btn[data-type=cannon]').click();
T('picking another tower switches the ghost instead of cancelling', X('ghost') && X('ghost.type') === 'cannon' && X('ghost.gx') === 7, JSON.stringify(X('ghost')));
const t0 = X('turrets.length'); tap(7, gy); T('second tap on the tile builds the switched tower', X('turrets.length') === t0 + 1 && X('turrets[turrets.length-1].type') === 'cannon');
X('gold = 10; selectedBuildType="pulse"; ghost=null;'); tap(9, gy); T('ghost shows even when you cannot afford it', X('ghost') !== null); tap(9, gy); T('unaffordable confirm builds nothing and keeps the ghost', X('turrets.length') === t0 + 1 && X('ghost') !== null); X('gold = 99999; ghost = null;');
// quick mode
$('btn-pause').click(); T('pause opens the menu and pauses', $('pause-overlay').classList.contains('show') && X('paused') === true);
$('btn-quick').click(); T('quick toggle flips', X('quickBuild') === true && $('btn-quick').textContent.includes('QUICK'));
$('btn-resume').click(); T('resume closes the menu and unpauses', !$('pause-overlay').classList.contains('show') && X('paused') === false);
X('selectedBuildType="pulse"'); const n0 = X('turrets.length'); tap(2, gy - 1); T('quick mode builds on one tap', X('turrets.length') === n0 + 1);
$('btn-pause').click(); $('btn-quick').click(); $('btn-resume').click();
// restart
X('gold = 5; lives = 3'); $('btn-pause').click(); $('btn-restart').click();
T('restart resets the level', X('lives') > 3 && X('turrets.length') === 0 && !$('pause-overlay').classList.contains('show'));
// quit -> level select; close resumes
$('btn-pause').click(); $('btn-quit').click(); T('quit shows level select', $('levels-overlay').classList.contains('show') && !$('pause-overlay').classList.contains('show'));
$('btn-close-levels').click(); T('closing level select resumes', X('paused') === false);
// MAP pauses
$('btn-levels').click(); T('MAP pauses the game', X('paused') === true); $('btn-close-levels').click(); T('closing MAP resumes', X('paused') === false);
// reset progress needs two taps
X('progress["normal:0"]=3'); $('btn-pause').click(); $('btn-reset').click(); T('reset needs a second tap', X('progress["normal:0"]') === 3 && $('btn-reset').textContent.includes('AGAIN'));
$('btn-reset').click(); T('second tap erases progress', X('progress["normal:0"]') === undefined && $('btn-reset').textContent.includes('ERASED')); $('btn-resume').click();
// perfect bonus
const dismiss = () => { if ($('intro-overlay').classList.contains('show')) $('btn-intro-ok').click(); };
X('settings.diff="normal"; startLevel(0);'); dismiss(); X('waves.length=1; waveIdx=waves.length; spawnQueue.length=0; enemies.length=0; waveActive=true;'); frames(5); frames(120);
T('level cleared', $('result-overlay').classList.contains('show') && $('result-title').textContent === 'VICTORY', $('result-title').textContent);
const sub = $('result-sub').textContent; T('perfect clear promises bonus gold', /PERFECT: \+\$\d+ next level/.test(sub), sub);
const bonus = X('progress["bonus:normal"]'); T('bonus stored for next level', bonus && bonus.lvl === 1 && bonus.gold > 0, JSON.stringify(bonus));
X('startLevel(1)'); dismiss(); const base = Math.round(X('LEVELS[1].startGold') * X('D().gold'));
T('next level starts with bonus gold', X('gold') === base + bonus.gold, X('gold') + ' vs ' + (base + bonus.gold));
T('bonus is used up', X('progress["bonus:normal"]') === undefined);
// imperfect clear: no bonus
X('startLevel(0)'); dismiss(); X('lives = D().lives - 1; waves.length=1; waveIdx=waves.length; spawnQueue.length=0; enemies.length=0; waveActive=true;'); frames(130);
T('lost a life -> no bonus', !/PERFECT/.test($('result-sub').textContent), $('result-sub').textContent);
console.log(`\n${ok} passed, ${bad} failed | JS errors ${errors.length}`, errors.slice(0,4));
