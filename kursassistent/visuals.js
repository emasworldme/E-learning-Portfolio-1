/* Walled Garden · Interaktive Visualisierungen im Chat
   Rendert ausschließlich deklarative JSON-Spezifikationen (kein HTML/JS vom Server) – sicher im SCORM-iframe.
   Typen: map · compare · process · bars · matrix · dashboard (Kombination mit Kennzahlen) */
(() => {
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  const PAL=['#2f7f77','#4f6fb0','#a0628f','#c07a2c','#6d8a3a','#b5524b','#3d8fb0','#7a5fb0'];
  const str=(v,n=160)=>String(v==null?'':v).slice(0,n);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
  const sv=(tag,a={},p)=>{const n=document.createElementNS(NS,tag);for(const k in a)n.setAttribute(k,a[k]);if(p)p.append(n);return n;};
  const wrapText=(t,max)=>{const w=str(t,60).split(/\s+/);const lines=[''];for(const x of w){if((lines.at(-1)+' '+x).trim().length>max&&lines.at(-1))lines.push(x);else lines[lines.length-1]=(lines.at(-1)+' '+x).trim();}return lines.slice(0,3);};
  function label(svg,x,y,text,max,cls){const ls=wrapText(text,max);const t=sv('text',{x,y:y-(ls.length-1)*6,'text-anchor':'middle',class:cls||'vz-lab'},svg);ls.forEach((l,i)=>{const s=sv('tspan',{x,dy:i?12:0},t);s.textContent=l;});return t;}
  function infoBox(){const b=el('div','vz-info');b.setAttribute('aria-live','polite');b.textContent='Tippe/klicke auf ein Element für Details.';return b;}
  function setInfo(box,title,text){box.replaceChildren(el('strong','',str(title,80)),document.createTextNode(text?' – '+str(text,400):''));}
  function focusable(node,fn){node.setAttribute('tabindex','0');node.setAttribute('role','button');node.addEventListener('click',fn);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}});}

  const R={};
  R.map=(v)=>{ // Begriffsnetz
    const nodes=(v.nodes||[]).slice(0,12), edges=(v.edges||[]).slice(0,20); const box=el('div'); const info=infoBox();
    const W=560,H=330,cx=W/2,cy=H/2; const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,class:'vz-svg',role:'img'}); sv('title',{},svg).textContent=str(v.title||'Begriffskarte');
    const P={}; const centre=nodes.find(n=>n.central)||nodes[0]; const rest=nodes.filter(n=>n!==centre);
    if(centre)P[centre.id]=[cx,cy]; rest.forEach((n,i)=>{const a=-Math.PI/2+i*2*Math.PI/Math.max(1,rest.length);P[n.id]=[cx+Math.cos(a)*205,cy+Math.sin(a)*120];});
    const g=sv('g',{},svg);
    for(const e of edges){ if(!P[e.from]||!P[e.to])continue; const [x1,y1]=P[e.from],[x2,y2]=P[e.to];
      sv('line',{x1,y1,x2,y2,class:'vz-edge'},g); if(e.label){const t=sv('text',{x:(x1+x2)/2,y:(y1+y2)/2-4,'text-anchor':'middle',class:'vz-rel'},g);t.textContent=str(e.label,28);} }
    nodes.forEach((n,i)=>{ if(!P[n.id])return; const [x,y]=P[n.id]; const grp=sv('g',{class:'vz-node'},g); const c=n===centre;
      sv('rect',{x:x-(c?68:58),y:y-(c?24:20),width:c?136:116,height:c?48:40,rx:12,fill:c?'#1c4b5a':'#fff',stroke:c?'#1c4b5a':PAL[i%PAL.length]},grp);
      label(grp,x,y+4,n.label,c?18:16,c?'vz-lab inv':'vz-lab'); sv('title',{},grp).textContent=str(n.label)+(n.info?': '+str(n.info,300):'');
      focusable(grp,()=>{svg.querySelectorAll('.vz-node').forEach(x=>x.classList.remove('sel'));grp.classList.add('sel');svg.querySelectorAll('.vz-edge').forEach((l,k)=>{const e=edges[k];l.classList.toggle('hl',!!e&&(e.from===n.id||e.to===n.id));});setInfo(info,n.label,n.info);}); });
    box.append(svg,info); return box; };
  R.compare=(v)=>{ // Vergleichstabelle mit Fokus-Umschalter
    const cols=(v.columns||[]).slice(0,4).map(c=>str(c,40)), rows=(v.rows||[]).slice(0,10); const box=el('div');
    const bar=el('div','vz-toggle'); const tbl=el('table','vz-table'); const thead=el('tr'); thead.append(el('th','', 'Aspekt')); cols.forEach((c,i)=>{const th=el('th','',c);th.style.borderBottomColor=PAL[i%PAL.length];thead.append(th);}); tbl.append(thead);
    rows.forEach(r=>{const tr=el('tr');tr.append(el('th','',str(r.aspect,60)));cols.forEach((_,i)=>tr.append(el('td','',str((r.values||[])[i],220))));tbl.append(tr);});
    const btn=(t,i)=>{const b=el('button','',t);b.type='button';b.onclick=()=>{bar.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');tbl.querySelectorAll('tr').forEach(tr=>[...tr.children].forEach((c,k)=>c.classList.toggle('dim',i!=null&&k>0&&k-1!==i)));};return b;};
    const all=btn('Alle',null);all.classList.add('on');bar.append(all);cols.forEach((c,i)=>bar.append(btn(c,i)));
    const sc=el('div','vz-scroll');sc.append(tbl);box.append(bar,sc);return box; };
  R.process=(v)=>{ // Ablauf oder Zyklus
    const steps=(v.steps||[]).slice(0,8); const cyc=!!v.cycle; const box=el('div'); const info=infoBox();
    const W=560,H=cyc?320:150; const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,class:'vz-svg',role:'img'}); sv('title',{},svg).textContent=str(v.title||'Ablauf');
    const defs=sv('defs',{},svg); const m=sv('marker',{id:'vzarr'+Math.random().toString(36).slice(2,7),viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto'},defs); sv('path',{d:'M0,0L10,5L0,10z',fill:'#7b98a5'},m);
    const P=steps.map((_,i)=>cyc?[W/2+Math.cos(-Math.PI/2+i*2*Math.PI/steps.length)*190,H/2+Math.sin(-Math.PI/2+i*2*Math.PI/steps.length)*115]:[50+i*(W-100)/Math.max(1,steps.length-1),H/2]);
    steps.forEach((_,i)=>{ if(!cyc&&i===steps.length-1)return; const a=P[i],b=P[(i+1)%steps.length]; const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,r=cyc?44:34;
      sv('line',{x1:a[0]+dx/d*r,y1:a[1]+dy/d*r,x2:b[0]-dx/d*r,y2:b[1]-dy/d*r,class:'vz-edge arrow','marker-end':`url(#${m.id})`},svg); });
    steps.forEach((s,i)=>{ const [x,y]=P[i]; const g=sv('g',{class:'vz-node'},svg); sv('circle',{cx:x,cy:y,r:cyc?40:32,fill:'#fff',stroke:PAL[i%PAL.length]},g);
      const n=sv('text',{x,y:y-(cyc?20:15),'text-anchor':'middle',class:'vz-num',fill:PAL[i%PAL.length]},g); n.textContent=i+1; label(g,x,y+6,s.label,cyc?14:12,'vz-lab sm');
      focusable(g,()=>{svg.querySelectorAll('.vz-node').forEach(x=>x.classList.remove('sel'));g.classList.add('sel');setInfo(info,`${i+1}. ${s.label}`,s.info);}); });
    box.append(svg,info); return box; };
  R.bars=(v)=>{ // Balken (nur Werte aus dem Material!)
    const items=(v.items||[]).filter(x=>isFinite(+x.value)).slice(0,10); const max=Math.max(...items.map(x=>+x.value),1); const box=el('div'); const info=infoBox();
    const sort=el('button','vz-mini','↕ Sortieren');sort.type='button'; let sorted=false; const list=el('div','vz-bars');
    const draw=()=>{list.replaceChildren();(sorted?[...items].sort((a,b)=>b.value-a.value):items).forEach((x,i)=>{const r=el('div','vz-bar');r.append(el('span','',str(x.label,40)));const tr=el('div','vz-track');const f=el('i');f.style.background=PAL[i%PAL.length];tr.append(f);r.append(tr,el('b','',`${+x.value}${v.unit?' '+str(v.unit,12):''}`));focusable(r,()=>setInfo(info,x.label,x.info||''));list.append(r);requestAnimationFrame(()=>{f.style.width=(+x.value/max*100)+'%';});});};
    sort.onclick=()=>{sorted=!sorted;draw();}; draw(); box.append(sort,list,info); return box; };
  R.matrix=(v)=>{ // 2×2-Matrix
    const box=el('div'); const info=infoBox(); const g=el('div','vz-matrix'); const cells=(v.cells||[]).slice(0,4);
    g.append(el('div','vz-ylab',str(v.y_label||'',40)));
    const grid=el('div','vz-grid'); cells.forEach((c,i)=>{const d=el('div','vz-cell');d.style.borderColor=PAL[i];d.append(el('strong','',str(c.label,60)));if(c.info)d.append(el('small','',str(c.info,120)));focusable(d,()=>{grid.querySelectorAll('.vz-cell').forEach(x=>x.classList.remove('sel'));d.classList.add('sel');setInfo(info,c.label,c.info);});grid.append(d);});
    g.append(grid,el('div','vz-xlab',str(v.x_label||'',40))); box.append(g,info); return box; };
  R.dashboard=(v)=>{ // Kennzahlen + mehrere Teilgrafiken in Tabs
    const box=el('div'); const k=(v.kpis||[]).slice(0,4); if(k.length){const row=el('div','vz-kpis');k.forEach(x=>{const d=el('div');d.append(el('b','',str(x.value,14)),el('span','',str(x.label,40)));row.append(d);});box.append(row);}
    const parts=(v.parts||[]).filter(p=>R[p.type]&&p.type!=='dashboard').slice(0,4); if(!parts.length)return box;
    const tabs=el('div','vz-toggle'); const body=el('div'); parts.forEach((p,i)=>{const b=el('button','',str(p.title||p.type,40));b.type='button';b.onclick=()=>{tabs.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');body.replaceChildren(R[p.type](p));};tabs.append(b);if(!i){b.classList.add('on');body.append(R[p.type](p));}});
    if(parts.length>1)box.append(tabs); box.append(body); return box; };


  // Argumentkarte (Toulmin): These · Gründe · Belege · Einwand · Einschränkung
  R.argument=(v)=>{ const box=el('div'); const info=infoBox(); const tree=el('div','vz-arg');
    const node=(kind,label,obj,cls='')=>{ const missing=!obj||!str(obj.text); const d=el('div','vz-an '+kind+(missing?' missing':'')+' '+cls);
      d.append(el('span','vz-ak',label)); d.append(el('p','',missing?(obj&&obj.hint?str(obj.hint,160):'fehlt noch – was würdest du hier schreiben?'):str(obj.text,260)));
      if(!missing&&obj.strength!=null){ const m=el('div','vz-meter'); const i=el('i'); i.style.width=Math.max(5,Math.min(100,+obj.strength*100))+'%'; m.append(i); d.append(m); }
      focusable(d,()=>{tree.querySelectorAll('.vz-an').forEach(x=>x.classList.remove('sel'));d.classList.add('sel');setInfo(info,label,missing?(obj&&obj.hint)||'Dieser Baustein fehlt noch in deinem Argument.':(obj.info||obj.text));}); return d; };
    const claim=node('claim','These',v.claim); const q=v.qualifier?node('qual','Einschränkung',v.qualifier,'small'):null;
    const top=el('div','vz-arow'); top.append(claim); if(q)top.append(q); tree.append(top);
    const mid=el('div','vz-arow cols'); const reasons=(v.reasons||[]).slice(0,3); (reasons.length?reasons:[null]).forEach((r,i)=>{ const col=el('div','vz-acol'); col.append(node('reason','Grund '+(i+1),r)); (r&&r.evidence?[r.evidence]:[null]).forEach(e=>col.append(node('evid','Beleg aus dem Kurs',e))); mid.append(col); });
    tree.append(mid);
    const bot=el('div','vz-arow cols'); bot.append(node('counter','Möglicher Einwand',v.counter)); bot.append(node('rebut','Deine Antwort darauf',v.rebuttal)); tree.append(bot);
    const parts=[v.claim,...reasons,...reasons.map(r=>r&&r.evidence),v.counter,v.rebuttal]; const have=parts.filter(x=>x&&str(x.text)).length;
    const st=el('div','vz-astat'); st.append(el('b','',`${have}/${parts.length}`),document.createTextNode(' Bausteine vorhanden · gestrichelt = fehlt noch')); box.append(st,tree,info); return box; };
  // Pro/Contra-Waage mit Gewichtung zum Ausprobieren
  R.debate=(v)=>{ const box=el('div'); const info=infoBox(); const L=(v.pro||[]).slice(0,5), Rr=(v.contra||[]).slice(0,5);
    const scale=el('div','vz-scale'); const beam=el('div','vz-beam'); scale.append(beam);
    const cols=el('div','vz-deb'); const mk=(arr,side,title)=>{ const c=el('div','vz-dcol '+side); c.append(el('h5','',str(title,60)));
      arr.forEach(a=>{ const it=el('div','vz-ditem'); it.append(el('p','',str(a.text,200))); const r=document.createElement('input'); r.type='range'; r.min=0; r.max=3; r.value=String(Math.max(0,Math.min(3,Math.round(+a.weight||2)))); r.setAttribute('aria-label','Gewicht: '+str(a.text,60)); r.oninput=upd;
        const w=el('small','vz-w'); it.append(r,w); focusable(it.querySelector('p'),()=>setInfo(info,side==='pro'?'Pro':'Contra',a.info||a.text)); c.append(it); }); return c; };
    const cp=mk(L,'pro',v.pro_title||'Dafür'), cc=mk(Rr,'contra',v.contra_title||'Dagegen'); cols.append(cp,cc);
    const res=el('p','vz-dres');
    function upd(){ const sum=c=>[...c.querySelectorAll('input')].reduce((s,x)=>s+(+x.value),0); box.querySelectorAll('.vz-ditem').forEach(it=>{it.querySelector('.vz-w').textContent=['kaum','schwach','mittel','stark'][+it.querySelector('input').value];});
      const a=sum(cp),b=sum(cc),d=Math.max(-14,Math.min(14,(b-a)*3)); beam.style.transform=`rotate(${d}deg)`;
      res.textContent=a===b?'Ausgeglichen – welches Argument würde für dich den Ausschlag geben?':a>b?`Nach deiner Gewichtung überwiegt „${str(v.pro_title||'Dafür',40)}“ (${a}:${b}). Hält das auch dem stärksten Gegenargument stand?`:`Nach deiner Gewichtung überwiegt „${str(v.contra_title||'Dagegen',40)}“ (${b}:${a}). Was müsste passieren, damit sich das dreht?`; }
    box.append(el('p','vz-hint','Verschiebe die Regler: Wie stark ist jedes Argument für dich?'),scale,cols,res,info); setTimeout(upd); return box; };
  // Transfer: Prinzip aus dem Kurs → Handlung im Fall → woran man Erfolg erkennt
  R.transfer=(v)=>{ const box=el('div'); const info=infoBox(); const g=el('div','vz-tr');
    g.append(el('div','vz-th','Prinzip aus dem Kurs'),el('div','vz-th','Umsetzung in deinem Fall'),el('div','vz-th','Woran du es erkennst'));
    (v.rows||[]).slice(0,5).forEach((r,i)=>{ [['principle','p'],['action','a'],['indicator','i']].forEach(([k,c])=>{ const val=str(r[k],220); const d=el('div','vz-tc '+c+(val?'':' missing'),val||'noch offen – ergänze du!'); d.style.borderColor=PAL[i%PAL.length];
      focusable(d,()=>setInfo(info,({principle:'Prinzip',action:'Umsetzung',indicator:'Prüfkriterium'})[k],val?(r.info||val):'Hier fehlt noch etwas – genau das ist dein nächster Denkschritt.')); g.append(d); }); });
    if(v.case){ box.append(el('p','vz-case','Fall: '+str(v.case,200))); } box.append(g,info); return box; };
  window.WGVisual={ render(spec){ try{ if(!spec||!R[spec.type])return null; const card=el('figure','vz-card');
      const head=el('figcaption','vz-head'); head.append(el('span','vz-kind',({map:'Begriffskarte',compare:'Vergleich',process:spec.cycle?'Zyklus':'Ablauf',bars:'Diagramm',matrix:'Matrix',dashboard:'Dashboard',argument:'Argumentkarte',debate:'Pro & Contra',transfer:'Transfer'})[spec.type]),el('strong','',str(spec.title||'',90)));
      const full=el('button','vz-mini','⤢ Vergrößern');full.type='button';full.onclick=()=>card.classList.toggle('big');head.append(full);
      card.append(head,R[spec.type](spec)); if(spec.note)card.append(el('p','vz-note',str(spec.note,200))); return card; }catch(e){ return null; } } };
})();
