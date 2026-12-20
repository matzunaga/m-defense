// patch16: early bonus, combos, red flashes
const dis = () => { if ($('intro-overlay').classList.contains('show')) $('btn-intro-ok').click(); };
const spawn = (ty, gx, gy, hp) => X(`(() => { const sp = ENEMY_TYPES['${ty}']; enemies.push({ type: '${ty}', shape: sp.shape, color: sp.color, maxHp: ${hp}, hp: ${hp}, baseSpeed: 0, speed: 0, reward: 1, radius: sp.radius, gx: ${gx}, gy: ${gy}, wpIdx: 1, path: currentPath, slowTimer: 0, slowAmount: 0, hitFlash: 0, burnT: 0, burnDps: 0, burnAcc: 0, pushCd: 0, trail: [], hpMult: 1 }); return enemies[enemies.length-1]; })()`);
const pdmg = (from, slowed) => {
  X('enemies.length = 0; projectiles.length = 0;');
  spawn('standard', 6, 6, 1000);
  if (slowed) X('enemies[0].slowTimer = 5; enemies[0].slowAmount = 0.3;');
  X(`projectiles.push({ x: 6, y: 6, target: enemies[0], tx: 6, ty: 6, damage: 100, splash: 0, slow: 0, from: '${from}', speed: 50, color: '#fff' })`);
  frames(2); return 1000 - X('enemies[0].hp');
};
['easy', 'normal', 'hard'].forEach((df, i) => {
  start(df, 0);
  X('autoWave = true; waveActive = false; waveTimer = 10; gold = 0;');
  const want = Math.ceil(10 * [1, 1.5, 2][i]);
  T(df + ': early call between waves pays ' + want, X('earlyBonus()') === want, X('earlyBonus()'));
  X('launchNextWave()'); T(df + ': gold granted', X('gold') === want, X('gold'));
  X('gold = 0;'); T(df + ': early call during a wave pays ' + [10, 15, 20][i], X('earlyBonus()') === [10, 15, 20][i]);
  X('autoWave = false; waveActive = false;'); T(df + ': no timer bonus when AUTO is off', X('earlyBonus()') === 0);
});
start('normal', 0); X('autoWave = true; waveActive = false; waveTimer = 8;'); X('updateHUD()');
T('button shows the bonus', /\+12/.test($('next-wave-btn').textContent), $('next-wave-btn').textContent);
start('normal', 0); dis();
const base = pdmg('cannon', false), shat = pdmg('cannon', true), pul = pdmg('pulse', true);
T('cannon on an unchilled enemy does base damage', Math.round(base) === 100, base);
T('cannon on a chilled enemy shatters for +50%', Math.round(shat) === 150, shat);
T('other towers do not shatter', Math.round(pul) === 100, pul);
// wildfire
X('enemies.length = 0;'); spawn('standard', 6, 6, 5); spawn('standard', 6.6, 6, 500); spawn('standard', 9, 9, 500);
X('enemies[0].burnT = 2; enemies[0].burnDps = 50;'); X('damageEnemy(enemies[0], 99, "#fff", 0)');
T('burning kill ignites a neighbor within 1 tile', X('enemies[0].burnT') > 0, X('enemies[0].burnT'));
T('burning kill leaves a far enemy alone', X('enemies[1].burnT') === 0);
X('enemies.length = 0;'); spawn('standard', 6, 6, 5); spawn('standard', 6.6, 6, 500); X('damageEnemy(enemies[0], 99, "#fff", 0)');
T('no spread when the dead enemy was not burning', X('enemies[0].burnT') === 0);
// conduct
const chain = (slowed) => { X('enemies.length = 0; turrets.length = 0;'); spawn('standard', 5, 5, 1000); spawn('standard', 5 + 2.0, 5, 1000); spawn('standard', 5 + 4.2, 5, 1000);
  if (slowed) X('enemies[0].slowTimer = 5; enemies[0].slowAmount = 0.3; enemies[1].slowTimer = 5; enemies[1].slowAmount = 0.3;');
  X('arcFire({ gx: 5, gy: 4, damage: 10, chain: 4, chainRange: 2.1 }, enemies[0])'); return X('enemies.filter(e => e.hp < e.maxHp).length'); };
T('arc reaches 2 enemies normally (range 2.1)', chain(false) === 2, chain(false));
T('arc reaches the 3rd through chilled targets', chain(true) === 3, chain(true));
// red flashes
start('normal', 0); dis(); X('enemies.length = 0;');
X('turrets.length = 0; turrets.push({ type: "pulse", gx: 3, gy: 3, hp: 90, maxHp: 90, level: 1, cooldown: 0, range: 3, damage: 1, jam: false })');
X('damageTower(turrets[0], 10)'); T('a hit tower flashes red', X('turrets[0].hurt') > 0.3 && X('turrets[0].hp') === 80);
frames(40); T('the red flash fades', X('turrets[0].hurt') <= 0, X('turrets[0].hurt'));
