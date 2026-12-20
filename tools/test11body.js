start('normal', 0);
X('window.__forceQuick=false;');
const dis=()=>{ const b=$('btn-intro-ok'); b&&b.click(); };
dis(); X('paused=false');
const row = X('currentPath[0][1]');
// pulse to lv3 then PATH popup
clear(); const t = mk('pulse', 4, row-1); X('selectedTurret=turrets[0]; updateDock();');
$('btn-upgrade').click(); $('btn-upgrade').click();
T('level 3 reached', X('turrets[0].level')===3);
T('button says PATH', /^PATH/.test($('btn-upgrade').textContent), $('btn-upgrade').textContent);
$('btn-upgrade').click();
T('popup opens, game paused', $('branch-overlay').classList.contains('show') && X('paused')===true);
T('level still 3', X('turrets[0].level')===3);
$('br-cancel').click();
T('cancel closes, unpaused, level 3', !$('branch-overlay').classList.contains('show') && X('paused')===false && X('turrets[0].level')===3);
const g0=X('gold'); $('btn-upgrade').click(); $('br-b').click();
T('sniper chosen -> lv4', X('turrets[0].level')===4 && X('turrets[0].branch')==='sniper');
T('sniper stats (range up, dmg up, rate down)', X('turrets[0].range')>3.9 && X('turrets[0].damage')>14*3 && X('turrets[0].fireRate')<2.5, X('JSON.stringify([turrets[0].range,turrets[0].damage,turrets[0].fireRate])'));
T('title shows branch', /SNIPER/.test($('upg-title').textContent), $('upg-title').textContent);
$('btn-upgrade').click(); T('lv5 reachable', X('turrets[0].level')===5);
// sniper targets toughest
clear(); mk('pulse',4,row-1); X('turrets[0].branch="sniper"; turrets[0].range=4');
const a=addEn('standard',4,row,30,0), b=addEn('standard',5,row,300,0); X('turrets[0].cooldown=0'); frames(40);
T('sniper hit the tougher one', X('enemies.find(e=>e.maxHp===300).hp')<300 && X('enemies.find(e=>e.maxHp===30).hp')===30);
// rapid
clear(); let r=mk('pulse',4,row-1); X('selectedTurret=turrets[0]; turrets[0].level=3; updateDock();'); $('btn-upgrade').click(); $('br-a').click();
T('rapid: faster, weaker', X('turrets[0].fireRate')>3.1*1.6 && X('turrets[0].damage')<14*1.48*1.32);
// cluster
clear(); mk('cannon',4,row-1); X('turrets[0].branch="cluster"; turrets[0].cooldown=0');
for(let i=0;i<5;i++) addEn('standard',4+i*0.3,row,400,0); frames(60);
T('cluster fires without error and damages', X('enemies.some(e=>e.hp<400)'));
// heavy stats
clear(); mk('cannon',4,row-1); X('selectedTurret=turrets[0]; turrets[0].level=3; updateDock();'); $('btn-upgrade').click(); $('br-a').click();
T('heavy: splash up', X('turrets[0].splash')>1.15*1.5-0.01);
// tesla hits all
clear(); mk('arc',4,row-1); X('selectedTurret=turrets[0]; turrets[0].level=3; updateDock();'); $('btn-upgrade').click(); $('br-b').click();
T('tesla set', X('turrets[0].branch')==='tesla' && /ALL IN RANGE/.test($('upg-sub').textContent), $('upg-sub').textContent);
for(let i=0;i<4;i++) addEn('standard',3+i*0.4,row,500,0); X('turrets[0].cooldown=0'); frames(3);
T('tesla hits all 4', X('enemies.filter(e=>e.hp<500).length')===4, X('enemies.filter(e=>e.hp<500).length'));
// storm
clear(); mk('arc',4,row-1); X('selectedTurret=turrets[0]; turrets[0].level=3; updateDock();'); const c0=X('turrets[0].chain'); $('btn-upgrade').click(); $('br-a').click();
T('storm adds 3 jumps', X('turrets[0].chain')>=c0+3, X('turrets[0].chain'));
// pierce
clear(); mk('laser',4,row-1); X('selectedTurret=turrets[0]; turrets[0].level=3; updateDock();'); $('btn-upgrade').click(); $('br-a').click();
X('turrets[0].cooldown=0'); addEn('standard',4,row,500,0); addEn('standard',4,row+0.8,500,0); addEn('standard',4,row+1.6,500,0); frames(3);
T('pierce hits >1 enemy', X('enemies.filter(e=>e.hp<500).length')>=2, X('enemies.filter(e=>e.hp<500).length'));
// overcharge
clear(); mk('laser',4,row-1); X('selectedTurret=turrets[0]; turrets[0].level=3; updateDock();'); $('btn-upgrade').click(); $('br-b').click();
T('overcharge: big dmg slow rate', X('turrets[0].damage')>62*2.2 && X('turrets[0].fireRate')<0.85*1.15*1.1*0.6);
// non-branch tower unaffected
clear(); mk('cryo',4,row-1); X('selectedTurret=turrets[0]; turrets[0].level=3; updateDock();'); $('btn-upgrade').click();
T('cryo upgrades straight to 4 with no popup', X('turrets[0].level')===4 && !$('branch-overlay').classList.contains('show'));
// poor: no popup
clear(); mk('pulse',4,row-1); X('selectedTurret=turrets[0]; turrets[0].level=3; gold=0; updateDock();'); $('btn-upgrade').click();
T('poor -> no popup', !$('branch-overlay').classList.contains('show'));
// forceQuick autopick
X('window.__forceQuick=true; gold=99999'); $('btn-upgrade').click();
// (button disabled when poor earlier; gold restored)
console.log(`${ok} PASS ${bad} FAIL errors:`, errors.length, errors.slice(0,3));
