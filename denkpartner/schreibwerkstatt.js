/* Walled Garden · Schreibwerkstatt zur reflexiven Hausarbeit (Option 2)
   Prüft Entwürfe kapitelweise auf SICHTBARE Hinweise zu den Anforderungen des Leitfadens,
   zeigt Dashboards entlang des Bewertungsrasters und übergibt Lücken an den Denkpartner.
   Keine Note, keine Textqualitätsbewertung – nur Hinweise, ob etwas erkennbar vorkommt. */
(() => {
  'use strict';
  const G = window.WG_REFLECTION_GUIDE; if (!G) return;
  const $ = id => document.getElementById(id);
  const fold = s => String(s||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
  const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const WORDS_PER_PAGE = 330; // Times New Roman 12 pt, 1,5-zeilig, 2,54 cm Rand (Richtwert)
  const CH = G.chapters.filter(c=>['intro','a','b','c'].includes(c.id));
  const pagesOf = c => parseFloat(String(c.pages).replace(',','.'))||0;
  const DRAFT_KEY='wg_schreibwerkstatt_entwurf';
  const st = {active:'intro', drafts:{intro:'',a:'',b:'',c:'',refs:''}, results:{}, save:false};

  /* ---------- Erkennungsmuster ---------- */
  const R = {
    apa: /\b[A-ZÄÖÜ][\p{L}\-]+(?: (?:&|und) [A-ZÄÖÜ][\p{L}\-]+| et al\.)?,? \(?\d{4}[a-z]?(?:, S\. ?\d+)?\)?|\([A-ZÄÖÜ][\p{L}\-]+(?: (?:&|und) [A-ZÄÖÜ][\p{L}\-]+| et al\.)?, \d{4}[a-z]?(?:, S\. ?\d+)?\)/gu,
    situation: /(seminar|sitzung|einheit|workshop|kurs|lehrveranstaltung|uebung|gruppe)/,
    ownRole: /(ich (leitete|moderierte|uebernahm|fuehrte|stellte|erklaerte|praesentierte|habe .{0,40}(geleitet|moderiert|angeleitet))|als lehrende|meine rolle|in meiner rolle)/,
    goal: /(lernziel|ziel (war|der|meiner)|sollten die|sollte(n)? .{0,30}(lernen|koennen|verstehen)|zielsetzung)/,
    procedure: /(zunaechst|anschliessend|danach|dann|methode|aufgabe|arbeitsauftrag|ablauf|schritt)/,
    observe: /(beobachtete|bemerkte|meldete|meldeten|antwortete|antworteten|schwieg|schwiegen|sagte|fragte|nickte|schaute|lachte|schrieb|sprach|minuten|sekunden|\b\d+ (personen|teilnehmende|lernende|studierende)\b|niemand|zwei|drei|vier)/,
    judge: /\b(gut|schlecht|langweilig|super|toll|perfekt|katastrophe|unmotiviert|faul|desinteressiert)\b/g,
    because: /\b(weil|denn|da |deshalb|daher|aus diesem grund|meine entscheidung|ich entschied|entschied ich|begruende)/,
    alt: /(alternativ|andere erklaerung|ebenso koennte|koennte (auch|ebenso)|moeglicherweise|ebenfalls denkbar|andererseits|eine weitere erklaerung)/,
    limits: /(grenze|grenzen meiner|nur beobachtet|nicht sicher|nicht ueberpruef|einschraenk|subjektiv|vorsichtig|vorlaeufig|lediglich)/,
    future: /(kuenftig|zukuenftig|naechste[nrs]? (mal|sitzung|einheit)|werde ich|ich plane|ich nehme mir vor|in zukunft)/,
    concrete: /(\d+ ?(minute|sekunde|min)|denkzeit|frage|methode|schritt|einzelarbeit|partnerarbeit|think.?pair|rueckmeld|feedback|nachfrage|notiz|vorbereit|aufgabe)/,
    learnerRole: /(als (lernende|teilnehmende|teilnehmer)|ich nahm teil|teilgenommen|ich war teilnehm|in der rolle der lernenden|meine teilnahme)/,
    otherLead: /(geleitet von|leitete die|die (dozentin|seminarleitung|lehrperson|referentin|kommilitonin)|der (dozent|referent|kommilitone)|eine andere person|mitstudierende)/,
    design: /(gestaltung|methode|aufgabenstellung|material|folie|zeitstruktur|gruppenarbeit|impuls|frage(stellung)?|sozialform|moderation)/,
    myLearning: /(ich verstand|ich verstehe|mein verstaendnis|ich beteiligte|beteiligung|ich konnte|mir fiel|fuer mich|ich habe .{0,30}(verstanden|gelernt))/,
    strategy: /(lernstrategie|nachfragen|nachfrage|rueckmeldung geben|ich werde .{0,40}(fragen|notieren|vorbereiten|nachlesen|melden))/,
    names: /\b(?:Herr|Frau|Prof\.?|Dr\.?)\s+[A-ZÄÖÜ][a-zäöüß]+|\b(?:Anna|Lena|Laura|Lisa|Sarah|Julia|Marie|Sophie|Leonie|Hannah|Lukas|Jonas|Leon|Paul|Felix|Max|Tim|Jan|Tom|Ben|Mehmet|Ahmet|Ayşe|Fatma|Elif|Can|Emre|Thomas|Michael|Stefan|Andreas|Sabine|Petra|Claudia|Martina)\b/g,
    roleLabels: /(die dozentin|der dozent|die seminarleitung|teilnehmende? [a-z]|person [a-z]\b|lernende[rn]? [a-z]\b|die referentin|der referent|kommiliton)/,
    both: /((teil|situation) a.{0,200}(teil|situation) b|(teil|situation) b.{0,200}(teil|situation) a|beide (situationen|perspektiven|erfahrungen)|in beiden)/,
    diff: /(unterschied|im gegensatz|waehrend|anders als|im vergleich)/,
    cRole: /(als (lehrende|kursleitung|dozent|seminarleitung)|meine rolle|ich (werde|leite|moderiere))/,
    cGroup: /(gruppe|zielgruppe|teilnehmende|erwachsene|lernende)/,
    cGoal: /(lernziel|ziel)/,
    cTime: /(\d+ ?(minuten|min|stunden|std)|zeitrahmen|dauer|90|45)/,
    cSize: /(\d+ ?(personen|teilnehmende|lernende|studierende)|gruppengroesse)/,
    cPrior: /(vorwissen|vorerfahrung|vorkenntnis)/,
    ifThen: /\bwenn\b.{3,160}\b(dann|werde ich|wuerde ich)\b/,
    criteria: /(pruefkriteri|kriteri|woran (erkenne|sehe|merke)|beobachtbar|messbar|indikator|ich zaehle|anzahl der)/,
    adapt: /(anpass|abwandel|veraender|umstell|plan b|alternativ vorgehen)/,
    option2: /(option 2|option ii|zweite option)/,
    question: /\?/,
    leitfrage: /(leitfrage|fragestellung|ich frage mich|untersuche ich|der frage nach)/,
    perspectives: /(lehrende.{0,120}lernende|lernende.{0,120}lehrende|beide perspektiven|zwei perspektiven|teil a.{0,150}teil b)/
  };
  const T = (re,t) => { re.lastIndex=0; return re.test(t); };

  // Pro Checklistenpunkt: [Teilkriterien] → erfüllt / teilweise / fehlt + sokratische Frage
  const CHECKS = {
    intro: [
      (t,raw)=>({parts:[['Option 2 genannt',T(R.option2,t)],['Thema genannt',t.length>120]],q:'Welche Option bearbeitest du und wie lautet dein Thema – in einem Satz?'}),
      (t,raw)=>({parts:[['Leitfrage formuliert',T(R.question,t)||T(R.leitfrage,t)],['beide Perspektiven bezogen',T(R.perspectives,t)]],q:'Wie lautet deine Leitfrage – und was trägt die Lehrenden- bzw. die Lernendenperspektive jeweils zu ihrer Beantwortung bei?'})
    ],
    a: [
      (t,raw)=>({parts:[['Situation',T(R.situation,t)],['eigene Rolle',T(R.ownRole,t)],['Lernziel',T(R.goal,t)],['Vorgehen',T(R.procedure,t)]],q:'Stell dir vor, jemand war nicht dabei: Was war das Lernziel, was war deine Rolle und was hast du Schritt für Schritt getan?'}),
      (t,raw)=>{ const j=(t.match(R.judge)||[]).length; return {parts:[['beobachtbare Reaktionen',T(R.observe,t)],['wenig Wertungen statt Beobachtung',j<3]],q:j>=3?`Du verwendest wertende Wörter wie „${(t.match(R.judge)||[])[0]}“. Was genau hast du gesehen oder gehört, das dich zu diesem Urteil geführt hat?`:'Was haben die Lernenden konkret getan oder gesagt? Woran hättest du das mit einer Kamera festhalten können?'}; },
      (t,raw)=>({parts:[['Begründung von Entscheidungen',T(R.because,t)],['Bezug auf Ziel',T(R.goal,t)]],q:'Warum hast du dich in der Situation genau so entschieden – und hat die Reaktion der Lernenden zu deinem Ziel gepasst?'}),
      (t,raw)=>({parts:[['Literaturbezug (APA)',T(R.apa,raw)],['Alternativerklärung',T(R.alt,t)],['Grenzen der Beobachtung',T(R.limits,t)]],q:'Welche andere Erklärung für das Verhalten der Lernenden wäre ebenfalls plausibel – und welche Quelle aus dem Seminar hilft dir, beide zu prüfen?'}),
      (t,raw)=>({parts:[['Zukunftsschritt',T(R.future,t)],['konkret/umsetzbar',T(R.concrete,t)],['begründet',T(R.because,t)]],q:'Was genau wirst du beim nächsten Mal anders machen – so konkret, dass eine Beobachterin es sehen könnte? Und warum gerade das?'})
    ],
    b: [
      (t,raw)=>({parts:[['fremd geleitete Einheit',T(R.otherLead,t)],['konkreter Ausschnitt',T(R.situation,t)&&T(R.observe,t)]],q:'Welchen kurzen, konkreten Moment aus der fremden Seminareinheit untersuchst du – wer leitete (als Rolle benannt) und was geschah?'}),
      (t,raw)=>({parts:[['Rolle als Lernende:r',T(R.learnerRole,t)],['eigene Wahrnehmung/Tätigkeit',T(R.myLearning,t)||/\bich\b/.test(t)]],q:'Was hast du in diesem Moment selbst getan, gedacht oder gefühlt?'}),
      (t,raw)=>({parts:[['Gestaltungsmerkmal',T(R.design,t)],['Verknüpfung mit eigenem Lernen',T(R.myLearning,t)&&T(R.because,t)]],q:'Welches Gestaltungsmerkmal der Einheit (Aufgabe, Material, Zeit, Sozialform …) hat dein Verstehen oder deine Beteiligung beeinflusst – und wie genau?'}),
      (t,raw)=>({parts:[['Fachbegriff/Befund (APA)',T(R.apa,raw)],['Grenzen der Schlussfolgerung',T(R.limits,t)]],q:'Welcher Fachbegriff aus dem Kurs erklärt deine Erfahrung – und was kannst du aus einer einzigen Teilnahme NICHT schließen?'}),
      (t,raw)=>({parts:[['künftige Lernstrategie/Nachfrage',T(R.strategy,t)||T(R.future,t)],['begründet',T(R.because,t)]],q:'Welche Lernstrategie, Nachfrage oder Rückmeldung nimmst du dir als Lernende:r konkret vor – und weshalb?'}),
      (t,raw)=>{ const n=[...new Set(t.match(R.names)||[])]; return {parts:[['keine Klarnamen erkennbar',!n.length],['Rollenbezeichnungen genutzt',T(R.roleLabels,fold(t))]],q:n.length?`Ich sehe möglicherweise Namen (${n.slice(0,3).join(', ')}). Welche Rollenbezeichnung könntest du stattdessen nutzen (z. B. „die Seminarleitung“, „Teilnehmende B“)?`:'Wie bezeichnest du die beteiligten Personen anonym (z. B. „die Seminarleitung“, „Teilnehmende A“)?', raw:true}; }
    ],
    c: [
      (t,raw)=>({parts:[['A und B verbunden',T(R.both,t)],['Unterschiede begründet',T(R.diff,t)&&T(R.because,t)]],q:'Was hast du als Lehrende:r gelernt, was als Lernende:r – und wo widersprechen sich die beiden Einsichten vielleicht?'}),
      (t,raw)=>({parts:[['Rolle',T(R.cRole,t)],['Gruppe',T(R.cGroup,t)],['Lernziel',T(R.cGoal,t)],['Zeit',T(R.cTime,t)],['Gruppengröße',T(R.cSize,t)],['Vorwissen',T(R.cPrior,t)]],q:'Beschreibe deine künftige Situation: Wer, wie viele, mit welchem Vorwissen, wie lange und mit welchem Ziel?'}),
      (t,raw)=>({parts:[['Vorgehen begründet',T(R.because,t)],['Wenn-dann-Reaktion',T(R.ifThen,t)]],q:'Spiel einen Verlauf durch: Wenn die Gruppe zum Beispiel schweigt – was tust du dann, und warum?'}),
      (t,raw)=>({parts:[['beobachtbare Prüfkriterien',T(R.criteria,t)],['Anpassung erklärt',T(R.adapt,t)]],q:'Woran wirst du in der Situation erkennen, dass dein Vorgehen funktioniert – und was änderst du, wenn nicht?'})
    ]
  };
  // Zuordnung zum Bewertungsraster (nur Hinweise, keine Punkte!)
  const RUBRIC_MAP = { situations:['intro-0','intro-1','a-0','a-1','b-0','b-1'], teaching:['a-2','a-3'], learning:['b-2','b-3'], actions:['a-4','b-4'], future:['c-0','c-1','c-2','c-3'], literature:['a-3','b-3','lit'], form:['len','apa','anon','refs'] };

  /* ---------- Analyse ---------- */
  function classify(text){
    const sents=String(text).split(/(?<=[.!?])\s+/).filter(s=>s.trim().length>15); const r={what:0,so:0,now:0};
    for(const s of sents){ const f=fold(s);
      if(T(R.future,f)||T(R.ifThen,f)||/\b(werde|plane|nehme mir vor)\b/.test(f)) r.now++;
      else if(T(R.because,f)||T(R.alt,f)||T(R.apa,s)||/(deute|erklaer|vermutlich|zeigt sich|laut |theorie|begriff|bedeutet)/.test(f)) r.so++;
      else r.what++; }
    return r;
  }
  function analyseAll(){
    const res={items:{},chapters:{},words:0,cites:[],names:[]};
    for(const c of CH){ const raw=st.drafts[c.id]||''; const t=fold(raw); const w=(raw.match(/\S+/g)||[]).length; res.words+=w;
      const items=CHECKS[c.id].map((fn,i)=>{ const o=fn(c.id==='b'&&i===5?raw:t, raw); if(c.id==='b'&&i===5){ o.parts[1][1]=T(R.roleLabels,t); }
        const hit=o.parts.filter(p=>p[1]).length; const status=!w?'leer':hit===o.parts.length?'ok':hit?'teil':'fehlt'; const key=`${c.id}-${i}`; res.items[key]={...o,status,hit,text:c.items[i],chapter:c}; return res.items[key]; });
      res.chapters[c.id]={words:w,target:Math.round(pagesOf(c)*WORDS_PER_PAGE),mix:classify(raw),items};
      res.cites.push(...(raw.match(R.apa)||[]).map(x=>x.trim())); res.names.push(...(raw.match(R.names)||[])); }
    const refs=st.drafts.refs||''; const refLines=refs.split(/\n+/).filter(l=>/\(\d{4}\)/.test(l));
    const citedAuthors=[...new Set(res.cites.map(c=>c.match(/[A-ZÄÖÜ][\p{L}\-]+/u)?.[0]).filter(Boolean))];
    const missingRefs=citedAuthors.filter(a=>!fold(refs).includes(fold(a)));
    const total=G.format.minimum_pages; const pagesEst=2+res.words/WORDS_PER_PAGE; // + Titelblatt & Literatur
    const pseudo = (ok,partial)=>({status:ok?'ok':partial?'teil':'fehlt'});
    res.items.lit=pseudo(res.cites.length>=4, res.cites.length>0);
    res.items.len=pseudo(pagesEst>=total, pagesEst>=total*.6);
    res.items.apa=pseudo(res.cites.length>0 && !missingRefs.length, res.cites.length>0);
    res.items.anon=pseudo(!res.names.length, false);
    res.items.refs=pseudo(refLines.length>=3, refLines.length>0);
    Object.assign(res,{refLines,missingRefs,pagesEst,citedAuthors});
    st.results=res; return res;
  }

  /* ---------- Darstellung ---------- */
  const COL={ok:'#2f7f77',teil:'#d39a2c',fehlt:'#b5524b',leer:'#b9c3d3'};
  const LBL={ok:'sichtbar',teil:'teilweise',fehlt:'nicht erkennbar',leer:'noch kein Text'};
  function renderTabs(){
    const bar=$('sw-tabs'); bar.replaceChildren();
    for(const c of [...CH,{id:'refs',title:'Literaturverzeichnis',pages:'1'}]){ const b=document.createElement('button'); b.type='button'; b.className='sw-tab'+(st.active===c.id?' active':''); b.setAttribute('role','tab'); b.setAttribute('aria-selected',String(st.active===c.id));
      const r=st.results.chapters?.[c.id]; const dot=r? (r.items.every(i=>i.status==='ok')?'ok':r.items.some(i=>i.status==='ok'||i.status==='teil')?'teil':r.words?'fehlt':'leer'):'leer';
      b.innerHTML=`<i style="background:${COL[dot]}"></i>${esc(c.title.replace('Teil ','').replace(' · ',' · '))}<small>${esc(String(c.pages))} S.</small>`;
      b.onclick=()=>{ saveCurrent(); st.active=c.id; renderTabs(); loadCurrent(); renderGuide(); }; bar.append(b); }
  }
  function loadCurrent(){ $('sw-draft').value=st.drafts[st.active]||''; countWords(); }
  function saveCurrent(){ st.drafts[st.active]=$('sw-draft').value; persist(); }
  function countWords(){ const w=($('sw-draft').value.match(/\S+/g)||[]).length; const c=CH.find(x=>x.id===st.active); const tgt=c?Math.round(pagesOf(c)*WORDS_PER_PAGE):330;
    $('sw-count').textContent=`${w} Wörter · Richtwert ≈ ${tgt} (${c?c.pages:'1'} S.)`; }
  function renderGuide(){
    const box=$('sw-guide'); box.replaceChildren(); const c=CH.find(x=>x.id===st.active);
    if(!c){ box.innerHTML='<h4>Literaturverzeichnis (APA 7)</h4><p class="small">Ein Eintrag pro Zeile, z. B.:<br><code>Brookfield, S. D. (2017). <i>Becoming a critically reflective teacher</i> (2. Aufl.). Jossey-Bass.</code></p><p class="small">Im Leitfaden genannte Quellen: '+G.citations.map(esc).join(' · ')+'</p>'; $('sw-draft').placeholder='Autor, A. (Jahr). Titel. Verlag.'; return; }
    $('sw-draft').placeholder={intro:'Diese Hausarbeit bearbeitet Option 2 … Meine Leitfrage lautet: …?',a:'What? In der Sitzung am … leitete ich … Mein Lernziel war … Zunächst … Die Lernenden …\n\nSo What? Ich entschied mich …, weil … Laut Rowe (1986) … Ebenso könnte …\n\nNow What? Künftig werde ich …, weil …',b:'What? In der von der Seminarleitung geleiteten Einheit … Als Teilnehmende …\n\nSo What? Die Aufgabenstellung … mein Verständnis … (Autor, Jahr) … Aus einer Teilnahme lässt sich jedoch nur vorsichtig schließen …\n\nNow What? Als Lernende werde ich …',c:'Teil A und Teil B zeigen gemeinsam … Im Unterschied …\n\nKünftig leite ich als … eine Gruppe von 12 Teilnehmenden mit Vorwissen … in 90 Minuten mit dem Lernziel …\n\nWenn …, dann werde ich … Woran ich erkenne, ob es funktioniert: …'}[c.id];
    const r=st.results.chapters?.[c.id];
    const h=document.createElement('h4'); h.textContent=`${c.title} · ${c.pages} Seiten`; box.append(h);
    c.items.forEach((txt,i)=>{ const it=r?.items[i]; const row=document.createElement('div'); row.className='sw-item '+(it?it.status:'leer');
      row.innerHTML=`<span class="sw-dot" style="background:${COL[it?it.status:'leer']}" title="${LBL[it?it.status:'leer']}"></span><div><p>${esc(txt)}</p>${it&&st.drafts[c.id]?`<div class="sw-parts">${it.parts.map(p=>`<span class="${p[1]?'y':'n'}">${p[1]?'✓':'○'} ${esc(p[0])}</span>`).join('')}</div>`:''}</div>`;
      if(it && it.status!=='ok'){ const b=document.createElement('button'); b.type='button'; b.className='sw-ask'; b.textContent='Mit Denkpartner klären';
        b.onclick=()=>window.WGDP && window.WGDP.ask(`Zu „${c.title}“: ${it.q}`); row.append(b); }
      box.append(row); });
  }
  function bar(label,val,max,color,extra=''){ const pct=max?Math.min(100,Math.round(val/max*100)):0; return `<div class="dp-bar" title="${esc(extra)}"><span>${esc(label)}</span><div class="dp-track"><i style="width:${pct}%;background:${color}"></i></div><b>${pct}%</b></div>`; }
  function renderDash(){
    const r=st.results; if(!r.chapters) return;
    // 1) Anforderungen je Bewertungskriterium (Anteil sichtbar erfüllter Punkte)
    const score=k=>{ const ks=RUBRIC_MAP[k]; const v=ks.reduce((s,id)=>s+(r.items[id]?.status==='ok'?1:r.items[id]?.status==='teil'?.5:0),0); return v/ks.length; };
    $('sw-rubric').innerHTML=G.rubric.map(x=>bar(`${x.title} (${x.max} P.)`, Math.round(score(x.id)*100),100, score(x.id)>.75?COL.ok:score(x.id)>.35?COL.teil:COL.fehlt, x.description)).join('');
    // 2) What / So What / Now What je Kapitel
    $('sw-mix').innerHTML=CH.filter(c=>c.id!=='intro').map(c=>{ const m=r.chapters[c.id].mix, s=m.what+m.so+m.now||1;
      return `<div class="sw-mixrow"><span>${esc(c.title.split(' · ')[0])}</span><div class="sw-stack" role="img" aria-label="What ${m.what}, So What ${m.so}, Now What ${m.now} Sätze"><i class="w" style="width:${m.what/s*100}%"></i><i class="s" style="width:${m.so/s*100}%"></i><i class="n" style="width:${m.now/s*100}%"></i></div></div>`; }).join('')+
      '<p class="dp-legend"><span class="lg" style="background:#8aa0c8"></span>What <span class="lg" style="background:#a0628f"></span>So What <span class="lg" style="background:#2f7f77"></span>Now What</p>';
    // 3) Umfang
    $('sw-length').innerHTML=CH.map(c=>{ const ch=r.chapters[c.id]; return bar(c.title.split(' · ')[0], ch.words, ch.target||1, ch.words>=ch.target?COL.ok:COL.teil, `${ch.words} von ≈ ${ch.target} Wörtern`); }).join('')+
      `<p class="small">Geschätzt ≈ <b>${r.pagesEst.toFixed(1)}</b> von mind. ${G.format.minimum_pages} Seiten (inkl. Titelblatt + Literatur; Richtwert ${WORDS_PER_PAGE} Wörter/Seite).</p>`;
    // 4) Wissenschaftliches Arbeiten
    const names=[...new Set(r.names)];
    $('sw-science').innerHTML=`<ul class="sw-checks">
      <li class="${r.cites.length?'ok':'fehlt'}">${r.cites.length} Literaturverweis(e) im Text${r.citedAuthors.length?': '+esc(r.citedAuthors.slice(0,6).join(', ')):''}</li>
      <li class="${r.chapters.a.items[3].parts[0][1]&&r.chapters.b.items[3].parts[0][1]?'ok':'fehlt'}">Literatur in So What von Teil A ${r.chapters.a.items[3].parts[0][1]?'✓':'✗'} und Teil B ${r.chapters.b.items[3].parts[0][1]?'✓':'✗'}</li>
      <li class="${r.missingRefs.length?'fehlt':'ok'}">${r.missingRefs.length?'Im Literaturverzeichnis fehlt vermutlich: '+esc(r.missingRefs.join(', ')):'Alle zitierten Autor:innen im Verzeichnis gefunden'}</li>
      <li class="${r.refLines.length>=3?'ok':'teil'}">${r.refLines.length} Einträge im Literaturverzeichnis</li>
      <li class="${names.length?'fehlt':'ok'}">${names.length?'Mögliche Klarnamen: '+esc(names.slice(0,4).join(', '))+' → anonymisieren':'Keine Klarnamen erkannt'}</li></ul>
      <p class="small">Form (Times New Roman 12 pt, 1,5-zeilig, 2,54 cm, Seitenzahlen oben rechts) bitte im Textprogramm prüfen.</p>`;
    const done=Object.values(r.items).filter(i=>i.status==='ok').length, all=Object.keys(r.items).length;
    $('sw-kpi').textContent=`${done}/${all} Anforderungen sichtbar`;
  }

  /* ---------- Prüfen & Übergabe an den Denkpartner ---------- */
  function check(){
    saveCurrent(); const r=analyseAll(); renderTabs(); renderGuide(); renderDash();
    const dp=window.WGDP; if(!dp) return;
    // Begriffe aus dem Entwurf in die kognitive Landkarte übernehmen (ohne Text zu speichern)
    const all=CH.map(c=>st.drafts[c.id]).join('\n'); if(all.trim()){ dp.learn(dp.analyse(all)); dp.renderDashboard(); }
    const gaps=Object.entries(r.items).filter(([k,v])=>v.q && v.status!=='ok' && st.drafts[k.split('-')[0]]).sort((a,b)=>(a[1].status==='fehlt'?0:1)-(b[1].status==='fehlt'?0:1));
    const strong=Object.entries(r.items).filter(([,v])=>v.q && v.status==='ok').slice(0,2);
    const steps=[`Ich lese ${r.words} Wörter in ${CH.filter(c=>st.drafts[c.id].trim()).length} Kapitel(n).`,
      `Sichtbar erfüllt: ${Object.values(r.items).filter(i=>i.status==='ok').length} von ${Object.keys(r.items).length} Anforderungen; teilweise: ${Object.values(r.items).filter(i=>i.status==='teil').length}.`,
      ...Object.entries(r.chapters).filter(([,c])=>c.words>60).map(([id,c])=>{ const m=c.mix,s=m.what+m.so+m.now||1; return `${CH.find(x=>x.id===id).title.split(' · ')[0]}: ${Math.round(m.what/s*100)}% What, ${Math.round(m.so/s*100)}% So What, ${Math.round(m.now/s*100)}% Now What${id!=='c'&&m.so/s<.3?' – die Deutung ist noch schmal':''}.`; }),
      r.cites.length?`Ich finde ${r.cites.length} Literaturverweis(e).`:'Ich finde noch keine Literaturverweise nach APA.'];
    let msg;
    if(!r.words) msg='Noch kein Entwurf vorhanden. Beginne ruhig mit Stichpunkten zu Teil A – ich frage dann nach.';
    else { msg=(strong.length?`Gut erkennbar ist bereits: ${strong.map(([,v])=>'„'+v.text.replace(/^(What|So What|Now What)\? /,'')+'“').join(' und ')}.\n\n`:'')+
      (gaps.length?`Die wichtigste Lücke sehe ich bei **${gaps[0][1].chapter.title}**: ${gaps[0][1].text}\nFehlt noch: ${gaps[0][1].parts.filter(p=>!p[1]).map(p=>p[0]).join(', ')}.\n\n→ ${gaps[0][1].q}`:(()=>{ const next=CH.find(c=>!st.drafts[c.id].trim()); return 'In den bisher geschriebenen Kapiteln sind alle Anforderungen sichtbar. Jetzt geht es um Qualität: Welche Deutung in deinem So What ist am schwächsten belegt?'+(next?`\n\nAls Nächstes fehlt noch **${next.title}**. → ${CHECKS[next.id][0]('','').q}`:''); })())+
      (r.names.length?`\n\nAnonymisierung: Ich sehe möglicherweise Klarnamen (${[...new Set(r.names)].slice(0,3).join(', ')}) – ersetze sie durch Rollenbezeichnungen.`:'')+'\n\nWichtig: Das ist eine Mustererkennung, keine Note. Ob ein Argument fachlich trägt, prüfen wir im Gespräch.'; }
    dp.addMsg('assistant',msg,{steps,note:'Schreibwerkstatt · Hinweise zu den Anforderungen des Leitfadens · keine Bewertung'});
    document.getElementById('dp-messages').scrollIntoView({behavior:'smooth',block:'start'});
  }
  function persist(){ if(!st.save) return; try{ localStorage.setItem(DRAFT_KEY,JSON.stringify(st.drafts)); }catch(e){} }
  function exportDraft(){
    saveCurrent(); const r=analyseAll();
    const lines=[G.assignment_name,'Entwurf aus der Walled-Garden-Schreibwerkstatt · '+new Date().toLocaleString('de-DE'),'Hinweis: Checkliste = sichtbare Hinweise, keine Bewertung.','',
      ...CH.flatMap(c=>[`## ${c.title}`,st.drafts[c.id]||'(leer)','',...c.items.map((t,i)=>`  [${({ok:'x',teil:'~',fehlt:' ',leer:' '})[r.items[`${c.id}-${i}`].status]}] ${t}`),'']),
      '## Literaturverzeichnis',st.drafts.refs||'(leer)'];
    const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}); const u=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=u; a.download='Hausarbeit_Option2_Entwurf.txt'; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000);
  }
  window.WGSW={analyse:()=>{saveCurrent();return analyseAll();}, drafts:()=>st.drafts, chapters:CH, topic:()=>$('sw-topic').value.trim()};
  window.WGDP_context=()=>({assignment:G.assignment_name, active_chapter:st.active, topic:$('sw-topic').value.slice(0,220),
    open_requirements:Object.entries(st.results.items||{}).filter(([,v])=>v.text&&v.status!=='ok').map(([,v])=>v.text).slice(0,8)});

  function init(){
    if(!$('sw-draft')) return;
    try{ const s=localStorage.getItem(DRAFT_KEY); if(s){ Object.assign(st.drafts,JSON.parse(s)); st.save=true; $('sw-save').checked=true; } }catch(e){}
    $('sw-save').onchange=e=>{ st.save=e.target.checked; if(st.save) persist(); else { try{localStorage.removeItem(DRAFT_KEY);}catch(x){} } };
    $('sw-draft').addEventListener('input',()=>{ countWords(); clearTimeout(st.t); st.t=setTimeout(saveCurrent,600); });
    $('sw-check').onclick=check; $('sw-export').onclick=exportDraft;
    $('sw-topic').addEventListener('change',()=>{ if($('sw-topic').value.trim() && window.WGDP) window.WGDP.ask(`Dein Thema: „${$('sw-topic').value.trim()}“. Bevor du schreibst: Welche konkrete Beobachtung aus deiner eigenen Lehrsituation hat dich auf dieses Thema gebracht?`); });
    analyseAll(); renderTabs(); loadCurrent(); renderGuide(); renderDash();
  }
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
