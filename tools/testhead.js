const { JSDOM, VirtualConsole } = require('/home/claude/test/node_modules/jsdom');
const fs = require('fs');
let html = fs.readFileSync('/home/claude/destijl.html', 'utf8');
const i = html.lastIndexOf('})();'); html = html.slice(0, i) + 'window.__x = (c) => eval(c);\n' + html.slice(i);
const errors = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errors.push(String(e.stack || e).split('\n')[0]));
let pending = null;
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { 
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

