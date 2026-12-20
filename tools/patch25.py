s=open('destijl.html').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a))
    s=s.replace(a,b)
rep('    <div id="level-grid"></div>','    <div id="lvl-pager"><button id="lvl-prev" class="icon-btn">◀</button><span id="lvl-page-label"></span><button id="lvl-next" class="icon-btn">▶</button></div>\n    <div id="level-grid"></div>')
rep("  .lvl-tile {","  #lvl-pager { display: flex; align-items: center; justify-content: space-between; margin: 4px 0 8px; font-size: 12px; letter-spacing: 0.08em; }\n  #lvl-pager .icon-btn { min-width: 44px; }\n  .lvl-tile .stone { color: var(--yellow); }\n  .lvl-tile {")
old=s[s.index("  function renderLevelSelect() {"):s.index("  /* =========================================================\n     8. PARTICLES")]
new='''  const LVL_PAGE = 12;
  let lvlPage = null;
  const lvlPages = () => Math.ceil(LEVELS.findIndex((l) => l.endless) / LVL_PAGE) + 1; // last page holds Endless
  function renderLevelSelect(resetPage) {
    if (resetPage !== false && resetPage !== 'keep') lvlPage = null;
    const endIdx = LEVELS.findIndex((l) => l.endless), pages = lvlPages();
    if (lvlPage === null) lvlPage = currentLevelIdx >= endIdx ? pages - 1 : Math.floor(currentLevelIdx / LVL_PAGE);
    lvlPage = Math.max(0, Math.min(pages - 1, lvlPage));
    const from = lvlPage * LVL_PAGE, to = lvlPage === pages - 1 ? LEVELS.length : Math.min(endIdx, from + LVL_PAGE);
    const lastNum = Math.min(endIdx, from + LVL_PAGE);
    document.getElementById('lvl-page-label').textContent = lvlPage === pages - 1 ? `ENDLESS · ${pages}/${pages}` : `LEVELS ${from + 1}–${lastNum} · ${lvlPage + 1}/${pages}`;
    document.getElementById('lvl-prev').style.visibility = lvlPage > 0 ? 'visible' : 'hidden';
    document.getElementById('lvl-next').style.visibility = lvlPage < pages - 1 ? 'visible' : 'hidden';
    ui.levelGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      if (lvl.lab) return;
      if (lvlPage === pages - 1 ? idx < endIdx : (idx < from || idx >= to)) return;
      const stars = lvl.endless ? (progress[`${settings.diff}:E`] || 0) : Math.min(3, progress[`${settings.diff}:${idx}`] || 0);
      const btn = document.createElement('button');
      btn.className = 'lvl-tile' + (idx === currentLevelIdx ? ' current' : '');
      const starStr = lvl.endless ? `BEST ${stars}` : stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';
      const stoneTag = lvl.stone && lvl.stone.length ? ' <span class="stone">· STONE</span>' : '';
      btn.innerHTML = `
        <div class="lvl-top">
          <span>${lvl.endless ? 'ENDLESS' : lvl.waves + ' WAVES' + (lvl.pick ? ' · PICK ' + (lvl.pick + (settings.diff === 'easy' ? 1 : 0)) : '')}</span>
          <span class="stars">${starStr}</span>
        </div>
        <div class="lvl-name">${lvl.name}${stoneTag}</div>
      `;
      btn.addEventListener('click', () => startLevel(idx));
      ui.levelGrid.appendChild(btn);
    });
  }
  document.getElementById('lvl-prev').addEventListener('click', () => { lvlPage--; renderLevelSelect('keep'); });
  document.getElementById('lvl-next').addEventListener('click', () => { lvlPage++; renderLevelSelect('keep'); });

'''
s=s.replace(old,new)
# stone note in breaker guide
rep("breaker:  ['HP 80 · SPD 1.15 · $18', 'Chews through a wall in 1.4 seconds, including walls the Mason rebuilt.'],","breaker:  ['HP 80 · SPD 1.15 · $18', 'Chews through a wall in 1.4 seconds, including walls the Mason rebuilt. Cannot break stone walls (charcoal with a cross), which appear on some levels from 13 on.'],")
open('destijl.html','w').write(s)
