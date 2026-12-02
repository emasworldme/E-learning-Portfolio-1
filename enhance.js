/* Portfolio enhancements: filters, live previews, radar, counters, scroll reveal */
(function(){
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Live preview modal ---------- */
  const overlay = document.createElement('div');
  overlay.className = 'pv-overlay';
  overlay.setAttribute('role','dialog');
  overlay.setAttribute('aria-modal','true');
  overlay.setAttribute('aria-label','Live preview');
  overlay.innerHTML = '<div class="pv-box"><div class="pv-bar"><span class="pv-dots"><i></i><i></i><i></i></span><span class="pv-title"></span><a class="pv-open" target="_blank" rel="noopener">Open in new tab ↗</a><button type="button" class="pv-close" aria-label="Close preview">Close ✕</button></div><iframe class="pv-frame" title="Live preview" loading="lazy"></iframe></div>';
  document.body.appendChild(overlay);
  const frame = overlay.querySelector('.pv-frame');
  const title = overlay.querySelector('.pv-title');
  const openLink = overlay.querySelector('.pv-open');
  let lastFocus = null;

  function openPreview(url, name){
    lastFocus = document.activeElement;
    title.textContent = 'Live preview · ' + name;
    openLink.href = url;
    frame.src = url;
    overlay.classList.add('open');
    document.body.classList.add('pv-lock');
    overlay.querySelector('.pv-close').focus();
  }
  function closePreview(){
    overlay.classList.remove('open');
    document.body.classList.remove('pv-lock');
    setTimeout(()=>{ frame.src = 'about:blank'; }, 300);
    if (lastFocus) lastFocus.focus();
  }
  overlay.addEventListener('click', e => { if (e.target === overlay) closePreview(); });
  overlay.querySelector('.pv-close').addEventListener('click', closePreview);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('open')) closePreview(); });

  document.querySelectorAll('[data-preview]').forEach(el => {
    const url = el.getAttribute('data-preview');
    const name = el.getAttribute('data-preview-name') || 'Project';
    if (el.matches('article')) {
      const actions = el.querySelector('.project-actions');
      if (!actions) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'preview-btn';
      b.innerHTML = '▶ Try it here';
      b.addEventListener('click', e => { e.preventDefault(); openPreview(url, name); });
      actions.prepend(b);
    } else {
      el.addEventListener('click', e => { e.preventDefault(); openPreview(url, name); });
    }
  });

  /* ---------- Filters ---------- */
  const bar = document.querySelector('.work-filters');
  const grid = document.querySelector('#work .project-grid');
  if (bar && grid) {
    const cards = [...grid.querySelectorAll('.project-card')];
    bar.querySelectorAll('.wf-btn').forEach(btn => {
      const f = btn.dataset.filter;
      const n = f === 'all' ? cards.length : cards.filter(c => (c.dataset.cat||'').split(' ').includes(f)).length;
      const b = document.createElement('b'); b.textContent = n; btn.appendChild(b);
      btn.addEventListener('click', () => {
        bar.querySelectorAll('.wf-btn').forEach(x => { x.classList.toggle('active', x === btn); x.setAttribute('aria-pressed', x === btn); });
        grid.classList.toggle('wf-compact', f !== 'all');
        cards.forEach((c,i) => {
          const show = f === 'all' || (c.dataset.cat||'').split(' ').includes(f);
          c.classList.toggle('wf-hide', !show);
          c.classList.remove('wf-anim');
          if (show && !reduce) { void c.offsetWidth; c.style.animationDelay = (i*40)+'ms'; c.classList.add('wf-anim'); }
        });
      });
    });
  }

  /* ---------- Denkpartner radar ---------- */
  const shape = document.querySelector('.dp-radar .shape');
  if (shape) {
    const pts = document.querySelectorAll('.dp-radar .pt');
    const cx = 150, cy = 150, R = 100, N = 6;
    const states = [
      [.25,.2,.15,.1,.2,.15],
      [.55,.45,.3,.25,.4,.2],
      [.8,.7,.6,.45,.6,.5],
      [.95,.85,.8,.75,.8,.85],
      [.6,.9,.5,.85,.45,.7]
    ];
    let k = 0;
    function draw(vals){
      const p = vals.map((v,i)=>{ const a = -Math.PI/2 + i*2*Math.PI/N; return [cx+Math.cos(a)*R*v, cy+Math.sin(a)*R*v]; });
      shape.setAttribute('points', p.map(q=>q.join(',')).join(' '));
      pts.forEach((c,i)=>{ c.setAttribute('cx',p[i][0]); c.setAttribute('cy',p[i][1]); });
    }
    let cur = states[0].slice();
    draw(cur);
    if (!reduce) {
      let target = states[1], t0 = performance.now();
      const from = cur.slice();
      let start = from;
      function step(now){
        const t = Math.min(1,(now - t0)/1100), e = t<.5 ? 2*t*t : 1 - Math.pow(-2*t+2,2)/2;
        cur = start.map((v,i)=> v + (target[i]-v)*e);
        draw(cur);
        if (t >= 1) { start = target; k = (k+1) % states.length; target = states[(k+1)%states.length]; t0 = now + 900; }
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
  }

  /* ---------- Counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const runCount = el => {
    const end = +el.dataset.count, dur = 1400, t0 = performance.now();
    if (reduce) { el.textContent = end; return; }
    (function tick(now){ const t = Math.min(1,(now-t0)/dur); el.textContent = Math.round(end*(1-Math.pow(1-t,3))); if (t<1) requestAnimationFrame(tick); })(t0);
  };

  /* ---------- Scroll reveal ---------- */
  const fx = document.querySelectorAll('.fx-up');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('fx-in');
        if (en.target.hasAttribute('data-count')) runCount(en.target);
        en.target.querySelectorAll && en.target.querySelectorAll('[data-count]').forEach(runCount);
        io.unobserve(en.target);
      });
    }, {threshold:.2});
    fx.forEach(el => io.observe(el));
    counters.forEach(el => { if (!el.closest('.fx-up')) io.observe(el); });
  } else {
    fx.forEach(el => el.classList.add('fx-in'));
    counters.forEach(el => el.textContent = el.dataset.count);
  }
})();
/* Articulate tool tabs */
(function(){
  document.querySelectorAll('.tool-panel').forEach(p=>{
    p.querySelectorAll('.tp-tab').forEach(t=>t.addEventListener('click',()=>{
      p.querySelectorAll('.tp-tab').forEach(x=>{x.classList.toggle('active',x===t);x.setAttribute('aria-selected',x===t)});
      p.querySelectorAll('[data-tp-panel]').forEach(b=>b.hidden=b.dataset.tpPanel!==t.dataset.tp);
    }));
  });
})();
/* Tag "more" + Walled Garden balance */
(function(){
  document.querySelectorAll('.project-tags, .skill-chips:not(.nomore)').forEach(box=>{
    const tags=[...box.children].filter(x=>x.tagName==='SPAN');
    const limit=box.classList.contains('skill-chips')?8:6;
    if(tags.length<=limit+1) return;
    tags.slice(limit).forEach(t=>t.classList.add('tag-hidden'));
    const b=document.createElement('button'); b.type='button'; b.className='tag-more';
    const n=tags.length-limit; b.textContent='+'+n+' more'; b.setAttribute('aria-expanded','false');
    b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')==='true';
      tags.slice(limit).forEach(t=>t.classList.toggle('tag-hidden',open));
      b.setAttribute('aria-expanded',String(!open)); b.textContent=open?'+'+n+' more':'Show less';});
    box.appendChild(b);
  });
  document.querySelectorAll('.wgx').forEach(w=>{
    const pro=w.querySelector('.wgx-pro'),con=w.querySelector('.wgx-con'),beam=w.querySelector('.wgx-beam'),out=w.querySelector('.wgx-out');
    const upd=()=>{const d=(+pro.value)-(+con.value);beam.style.transform='rotate('+(-d*2.2)+'deg)';
      out.textContent=d>0?'Nach deiner Gewichtung überwiegt „Für die Position“. Hält das dem stärksten Gegenargument stand?':d<0?'Nach deiner Gewichtung überwiegt „Dagegen“. Welche Begründung fehlt deiner Position noch?':'Unentschieden – welches Argument könnte den Ausschlag geben?';};
    [pro,con].forEach(i=>{i.addEventListener('input',upd);['pointerdown','mousedown','touchstart','click'].forEach(ev=>i.addEventListener(ev,e=>e.stopPropagation()));});
    upd();
  });
})();
/* Try-it for external projects + skill navigation */
(function(){
  document.querySelectorAll('article[data-try]').forEach(card=>{
    const a=card.querySelector('.project-actions'); if(!a) return;
    const ex=[...a.querySelectorAll('a')].find(x=>x.href.split('?')[0]===card.dataset.try.split('?')[0]); if(ex){ex.className='preview-btn';ex.innerHTML=card.id==='project-game'?'▶ Play on itch.io ↗':'▶ Try it ↗';a.prepend(ex);return;}
    const b=document.createElement('a'); b.className='preview-btn'; b.href=card.dataset.try; b.target='_blank'; b.rel='noopener noreferrer';
    b.innerHTML=card.id==='project-game'?'▶ Play on itch.io ↗':'▶ Try it ↗'; a.prepend(b);
  });
  const map=[
    [/rise/i,'#project-rise'],[/storyline/i,'#project-storyline'],[/articulate|storyboard|microlearning|interactive tutorial/i,'.tool-panel'],
    [/scorm|moodle|frontline|lms/i,'#project-rise-new'],[/multilingual|language/i,'#project-storyline'],
    [/walled|source-grounded|prompt|corpus|ai assist|generative ai|ai-supported|educational technology|human-in-the-loop|content governance/i,'#ai-teaching'],
    [/scrum|sprint|kanban|backlog|acceptance|agile|problem solving|team coordination|stakeholder|grant/i,'#management-evidence'],
    [/customer|workforce|operating|raci|process|governance|change control|continuous|service/i,'#management-evidence'],
    [/notion/i,'#project-notion'],[/github/i,'#contact'],
    [/unity|c#|visual studio|game|narrative|worldbuilding/i,'#project-game'],
    [/python|^c$|sql|algorithm|data struct|web dev|cyber|html/i,'#certificates'],
    [/ux|usability/i,'#certificates'],
    [/adult|curriculum|instructional|needs analysis|learner-centric|scalable/i,'#lab'],
    [/mixed|qualitative|quantitative|scale|pre–post|evaluation|academic|thesis/i,'#cv'],
    [/turkish|english|german/i,'#cv']
  ];
  const certs=document.querySelector('.cert-grid'); if(certs&&!certs.id) certs.id='certificates';
  function go(sel){const el=document.querySelector(sel); if(!el) return;
    if(el.matches('.project-card.wf-hide')){const all=document.querySelector('.wf-btn[data-filter=all]'); all&&all.click();}
    el.scrollIntoView({behavior:'smooth',block:'center'}); el.classList.remove('jump-hl'); void el.offsetWidth; el.classList.add('jump-hl');}
  document.querySelectorAll('.skill-chips span').forEach(ch=>{
    const t=ch.textContent.trim(); const m=map.find(([re])=>re.test(t)); if(!m) return;
    ch.classList.add('skill-link'); ch.tabIndex=0; ch.setAttribute('role','link'); ch.title='Where I use this ↗';
    const f=()=>go(m[1]); ch.addEventListener('click',f); ch.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f();}});
  });
})();
/* Interactive visuals: game video, Rise flip cards, Revans, Storyline, MR */
(function(){
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-gv]').forEach(gv=>{
    const sc=[...gv.querySelectorAll('.gv-scene')],bars=[...gv.querySelectorAll('.gv-prog span')],btn=gv.querySelector('.gv-play'),tm=gv.querySelector('.gv-timer');
    let i=0,t0=performance.now(),paused=reduce,D=2800,acc=0;
    const show=k=>{sc.forEach((s,j)=>s.classList.toggle('on',j===k));bars.forEach((b,j)=>b.style.setProperty('--p',j<k?'100%':'0%'));};
    show(0);
    function loop(now){ if(!paused){acc=now-t0; const p=Math.min(1,acc/D); bars[i].style.setProperty('--p',(p*100)+'%');
        if(tm) tm.textContent='00:0'+Math.floor(5+acc/1000);
        if(p>=1){i=(i+1)%sc.length;show(i);t0=now;} }
      else t0=now-acc;
      requestAnimationFrame(loop);}
    requestAnimationFrame(loop);
    btn.textContent=paused?'▶':'❚❚';
    btn.addEventListener('click',e=>{e.stopPropagation();paused=!paused;btn.textContent=paused?'▶':'❚❚';btn.setAttribute('aria-label',paused?'Play preview':'Pause preview');});
    gv.querySelector('.gv-screen').addEventListener('click',()=>{i=(i+1)%sc.length;show(i);t0=performance.now();acc=0;});
  });
  document.querySelectorAll('.rx').forEach(rx=>{
    const cards=[...rx.querySelectorAll('.rx-card')],bar=rx.querySelector('.rx-prog i');
    cards.forEach(c=>c.addEventListener('click',e=>{e.stopPropagation();c.classList.toggle('flip');bar.style.width=(36+64*cards.filter(x=>x.classList.contains('flip')).length/cards.length)+'%';}));
  });
  document.querySelectorAll('.rv').forEach(rv=>{
    const bs=[...rv.querySelectorAll('.rv-qs button')];
    bs.forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();bs.forEach(x=>x.classList.toggle('on',x===b));}));
  });
  document.querySelectorAll('.sx').forEach(sx=>{
    const words=sx.querySelector('.sx-words');
    sx.querySelectorAll('.sx-lang button').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();
      sx.querySelectorAll('.sx-lang button').forEach(x=>x.classList.toggle('on',x===b));
      words.classList.add('swap');setTimeout(()=>{words.querySelectorAll('span').forEach(s=>s.textContent=s.dataset[b.dataset.l]);words.classList.remove('swap');},220);}));
    const p=sx.querySelector('.sx-play');let to;
    p.addEventListener('click',e=>{e.stopPropagation();sx.classList.toggle('playing');p.textContent=sx.classList.contains('playing')?'❚❚':'▶';clearTimeout(to);
      if(sx.classList.contains('playing')) to=setTimeout(()=>{sx.classList.remove('playing');p.textContent='▶';},4000);});
  });
  document.querySelectorAll('.mr-steps').forEach(m=>{
    const bs=[...m.querySelectorAll('button')],out=m.querySelector('.mr-out');
    bs.forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();bs.forEach(x=>x.classList.toggle('on',x===b));out.textContent=b.dataset.t;}));
  });
})();

/* Bento: skills tabs + journey */
(function(){
  document.querySelectorAll('.bx-skills').forEach(b=>{
    const tabs=[...b.querySelectorAll('.sk-tab')],ps=[...b.querySelectorAll('.sk-panel')];
    tabs.forEach(t=>t.addEventListener('click',()=>{tabs.forEach(x=>{x.classList.toggle('on',x===t);x.setAttribute('aria-selected',x===t)});
      ps.forEach(p=>p.hidden=p.dataset.skp!==t.dataset.sk);}));
  });
  document.querySelectorAll('.bx-tl').forEach(b=>{
    const ns=[...b.querySelectorAll('.tl2-n')],out=b.querySelector('.tl2-out');
    ns.forEach(n=>{const f=()=>{ns.forEach(x=>x.classList.toggle('on',x===n));out.textContent=n.dataset.t;};n.addEventListener('click',f);n.addEventListener('mouseenter',f);});
  });
  document.querySelectorAll('.bx-num [data-count], .bento [data-count]').forEach(el=>{
    if(!('IntersectionObserver' in window)) return;
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const end=+el.dataset.count,t0=performance.now();
      (function k(n){const p=Math.min(1,(n-t0)/1200);el.textContent=Math.round(end*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(k)})(t0);io.disconnect();}),{threshold:.4});
    io.observe(el);
  });
})();
