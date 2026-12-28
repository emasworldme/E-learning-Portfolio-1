/* Bookshelf: builds books from the project cards and lab cards, opens them like a book */
(function(){
  const work=document.getElementById('work'); if(!work) return;
  const grid=work.querySelector('.project-grid'); if(!grid) return;
  const filters=work.querySelector('.work-filters');
  const anchor=filters||grid;

  const palette={ai:'#1f7a62',courses:'#2b5f8f',games:'#7a3f8f',volunteer:'#b86a2a',management:'#3f6f6a',research:'#6a4a8a'};
  const icons={'project-kursassistent':'🌿','project-lean-canvas':'🧶','project-denkpartner':'💭','project-game':'🎮','project-rise':'🧠','project-rise-new':'🛠️','project-storyline':'🎧','project-mr':'🩻','project-notion':'🗂️'};
  const colors={'project-kursassistent':'#1f7a62','project-lean-canvas':'#b8682a','project-denkpartner':'#5b45b0','project-game':'#8a3f86','project-rise':'#2b6d8f','project-rise-new':'#7a4a6e','project-storyline':'#2f7f86','project-mr':'#255d86','project-notion':'#3f5f58'};

  const txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const books=[];
  grid.querySelectorAll('article.project-card').forEach((c,i)=>{
    const meta=[...c.querySelectorAll('.project-meta span')].map(txt);
    const links=[...c.querySelectorAll('.project-actions a, .project-actions button')].filter(a=>!a.classList.contains('tag-more'));
    books.push({kind:'project',id:c.id,no:String(i+1).padStart(2,'0'),title:txt(c.querySelector('.project-info h3')),
      kicker:meta.join(' · '),text:txt(c.querySelector('.project-info p')),
      tags:[...c.querySelectorAll('.project-tags span')].map(txt).slice(0,6),
      ic:icons[c.id]||'📘',c:colors[c.id]||palette[(c.dataset.cat||'').split(' ')[0]]||'#2b5f8f',
      preview:c.dataset.preview,pname:c.dataset.previewName,tryUrl:c.dataset.try,
      links:links.filter(a=>a.tagName==='A'&&!a.classList.contains('preview-btn')).map(a=>({href:a.getAttribute('href'),label:txt(a).replace(/[↗↓]/g,'').trim(),ext:a.target==='_blank'}))});
  });
  const lab=[];
  document.querySelectorAll('#lab .lab-card').forEach((c,i)=>{
    lab.push({kind:'lab',id:'lab-'+i,no:txt(c.querySelector('.lab-n')),title:txt(c.querySelector('h3')),kicker:'Learning Lab · '+txt(c.querySelector('.lab-n')),
      text:txt(c.querySelector('p')),tags:[],ic:txt(c.querySelector('.lab-ic'))||'📗',c:getComputedStyle(c).getPropertyValue('--c').trim()||'#2f7f6b',
      links:[...c.querySelectorAll('.lc-set')].map(a=>({href:a.getAttribute('href'),label:txt(a.querySelector('span'))+' · '+txt(a.querySelector('b')).replace('↗','').trim(),ext:false}))});
  });
  const extra=[
    {kind:'cv',id:'cv-practice',no:'CV',title:'Practice CV',kicker:'About & CV',text:'Learning design, service education, agile project delivery and teaching. The full practice-oriented CV as PDF.',tags:[],ic:'📄',c:'#26404a',links:[{href:'cv/Amine_Merve_Ercan_Non-Academic_CV.pdf',label:'Download PDF',dl:true},{href:'#cv',label:'At a glance'}]},
    {kind:'cv',id:'cv-academic',no:'CV',title:'Academic CV',kicker:'About & CV',text:'Research, publications, teaching, grants and awards. The full academic CV as PDF.',tags:[],ic:'🎓',c:'#4a3a2a',links:[{href:'cv/Amine_Merve_Ercan_Academic_CV.pdf',label:'Download PDF',dl:true},{href:'#cv',label:'At a glance'}]}
  ];
  const all=[...books,...lab,...extra];

  // --- build shelf
  const toggle=document.createElement('div'); toggle.className='view-toggle'; toggle.setAttribute('role','group'); toggle.setAttribute('aria-label','Choose view');
  toggle.innerHTML='<button type="button" class="on" data-v="shelf" aria-pressed="true">📚 Bookshelf</button><button type="button" data-v="grid" aria-pressed="false">▦ Cards</button>';
  const shelf=document.createElement('div'); shelf.className='shelf';
  const H=[262,236,250,226,270,244,232,258,240];
  const W=[62,54,58,66,56,60,52,64,58];
  const row=(label,items,deco)=>{
    const r=document.createElement('div'); r.className='shelf-row';
    r.innerHTML='<span class="shelf-label">'+label+'</span><div class="shelf-books"></div><div class="shelf-plank"></div>';
    const b=r.querySelector('.shelf-books');
    items.forEach((it,k)=>{
      const el=document.createElement('button'); el.type='button'; el.className='book'+(k===items.length-1&&items.length>3?' lean':'');
      el.style.setProperty('--c',it.c); el.style.setProperty('--h',H[(k+label.length)%H.length]+'px'); el.style.setProperty('--w',W[(k*3+label.length)%W.length]+'px');
      el.setAttribute('aria-label','Open '+it.title);
      el.innerHTML='<span class="spine"><span class="s-ic">'+it.ic+'</span><span class="s-title"></span><span class="s-no">'+(it.kind==='project'?it.no:'')+'</span></span><span class="tip"></span>';
      el.querySelector('.s-title').textContent=it.title; el.querySelector('.tip').textContent=it.title;
      el.addEventListener('click',()=>openBook(all.indexOf(it),el));
      b.appendChild(el);
    });
    if(deco) deco.forEach(d=>{const s=document.createElement('span');s.className='shelf-deco';s.textContent=d;s.setAttribute('aria-hidden','true');b.appendChild(s);});
    const end=document.createElement('span'); end.className='shelf-end'; end.setAttribute('aria-hidden','true'); b.appendChild(end);
    return r;
  };
  shelf.innerHTML='<div class="shelf-hint"><span><b>Pick a book</b> &nbsp;Every project is a book. Hover to pull it out, click to open it.</span><span>'+all.length+' books</span></div>';
  const cs=document.createElement('div'); cs.className='shelf-case';
  cs.appendChild(row('Projects',books,['🪴']));
  cs.appendChild(row('Learning Lab · CV',[...lab,...extra],['🕯️','☕']));
  shelf.appendChild(cs);
  anchor.parentNode.insertBefore(toggle,anchor);
  anchor.parentNode.insertBefore(shelf,anchor);
  work.classList.add('shelf-mode');
  toggle.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    toggle.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});
    work.classList.toggle('shelf-mode',b.dataset.v==='shelf');
  }));

  // --- open book overlay
  const ov=document.createElement('div'); ov.className='ob-overlay'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  ov.innerHTML='<div class="ob"><button type="button" class="ob-close" aria-label="Close book">✕</button><div class="ob-cover"></div><div class="ob-left"></div><div class="ob-right"></div><div class="ob-nav"><button type="button" class="ob-prev">← Previous book</button><button type="button" class="ob-next">Next book →</button></div></div>';
  document.body.appendChild(ov);
  let cur=-1,lastBtn=null;
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function fill(i){
    const it=all[i]; cur=i;
    const ob=ov.querySelector('.ob'); ob.style.setProperty('--c',it.c);
    ov.setAttribute('aria-label',it.title);
    ov.querySelector('.ob-cover').innerHTML='<div><div style="font-size:64px">'+it.ic+'</div>'+esc(it.title)+'</div>';
    ov.querySelector('.ob-left').innerHTML='<span class="ob-kicker">'+esc(it.kicker)+'</span><span class="ob-ic">'+it.ic+'</span><div><h3>'+esc(it.title)+'</h3><p class="ob-sub">Dr. Amine Merve Ercan</p></div>';
    let acts='';
    if(it.preview) acts+='<button type="button" class="pri" data-pv>▶ Try it here</button>';
    if(it.tryUrl) acts+='<a class="pri" href="'+esc(it.tryUrl)+'" target="_blank" rel="noopener noreferrer">▶ '+(it.id==='project-game'?'Play on itch.io':'Try it')+' ↗</a>';
    (it.links||[]).forEach(l=>{ if(it.tryUrl&&l.href===it.tryUrl) return;
      acts+='<a href="'+esc(l.href)+'"'+(l.ext?' target="_blank" rel="noopener noreferrer"':'')+(l.dl?' download':'')+' data-close>'+esc(l.label)+(l.ext?' ↗':'')+'</a>'; });
    if(it.kind==='project') acts+='<a href="#'+it.id+'" data-card>Full card</a>';
    ov.querySelector('.ob-right').innerHTML='<span class="ob-chap">'+(it.kind==='project'?'Chapter '+it.no:it.kind==='lab'?'Case collection':'Curriculum vitae')+'</span><p>'+esc(it.text)+'</p>'+(it.tags.length?'<div class="ob-tags">'+it.tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':'<div></div>')+'<div class="ob-acts">'+acts+'</div><div></div>';
    const pv=ov.querySelector('[data-pv]');
    if(pv) pv.addEventListener('click',()=>{ const card=document.getElementById(it.id); const btn=card&&card.querySelector('button.preview-btn'); close(); if(btn) setTimeout(()=>btn.click(),250); });
    ov.querySelectorAll('[data-close]').forEach(a=>{ if(a.getAttribute('href').startsWith('#')) a.addEventListener('click',close); });
    const cardLink=ov.querySelector('[data-card]');
    if(cardLink) cardLink.addEventListener('click',e=>{e.preventDefault();close();
      const g=toggle.querySelector('[data-v=grid]'); g.click();
      setTimeout(()=>{const el=document.getElementById(it.id); el&&el.scrollIntoView({behavior:'smooth',block:'center'}); el&&el.classList.add('jump-hl');},300);});
    // restart animations
    const cover=ov.querySelector('.ob-cover'); cover.style.animation='none'; void cover.offsetWidth; cover.style.animation='';
    ov.querySelectorAll('.ob-right>*').forEach(x=>{x.style.animation='none';void x.offsetWidth;x.style.animation='';});
  }
  function openBook(i,btn){
    lastBtn=btn; shelf.querySelectorAll('.book.pulled').forEach(b=>b.classList.remove('pulled'));
    if(btn) btn.classList.add('pulled');
    setTimeout(()=>{fill(i);ov.classList.add('open');document.body.classList.add('ob-lock');ov.querySelector('.ob-close').focus();},btn?220:0);
  }
  function close(){
    ov.classList.remove('open'); document.body.classList.remove('ob-lock');
    shelf.querySelectorAll('.book.pulled').forEach(b=>b.classList.remove('pulled'));
    if(lastBtn) lastBtn.focus({preventScroll:true});
  }
  ov.querySelector('.ob-close').addEventListener('click',close);
  ov.addEventListener('click',e=>{if(e.target===ov) close();});
  ov.querySelector('.ob-prev').addEventListener('click',()=>fill((cur-1+all.length)%all.length));
  ov.querySelector('.ob-next').addEventListener('click',()=>fill((cur+1)%all.length));
  document.addEventListener('keydown',e=>{ if(!ov.classList.contains('open')) return;
    if(e.key==='Escape') close(); if(e.key==='ArrowRight') fill((cur+1)%all.length); if(e.key==='ArrowLeft') fill((cur-1+all.length)%all.length); });
})();
