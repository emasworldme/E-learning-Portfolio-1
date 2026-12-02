(() => {
  'use strict';
  const guide = window.WG_REFLECTION_GUIDE;
  if (!guide) return;
  const cfg = window.WG_CONFIG || {};
  const $ = id => document.getElementById(id);
  const state = {completed:new Set(), extras:[], currentItems:[], example:null, busy:false, lastTopic:''};
  const getTopic = () => $('reflection-topic').value.trim().replace(/\s+/g,' ').slice(0,220);
  const context = () => ({teaching:$('experience-teaching').value.trim().slice(0,1300),learning:$('experience-learning').value.trim().slice(0,1300)});
  const itemId = (section,i) => `${section}-${i}`;
  function setStatus(text) { $('reflection-status').textContent=text; }
  function clear(node) { node.replaceChildren(); }
  function make(tag,css,text){ const n=document.createElement(tag); if(css)n.className=css; if(text!==undefined)n.textContent=text; return n; }
  function renderRubric(){
    const rubric=$('rubric-list');
    guide.rubric.forEach(x=>{
      const row=make('div','rubric-row');const label=make('div');label.append(make('strong','',x.title),make('small','',x.description));
      row.append(label,make('span','points',`${x.max} P.`));rubric.append(row);
    });
    const f=guide.format;
    const lines=[`Mindestens ${f.minimum_pages} Seiten (inklusive Titelblatt und Literaturverzeichnis)`,`${f.font}, ${f.font_size_pt} pt · ${String(f.line_spacing).replace('.',',')}-facher Zeilenabstand`,`${String(f.margins_cm).replace('.',',')} cm Seitenrand · Seitenzahlen ${f.page_numbers}`,`${f.citation}: Kurzbelege und vollständiges Literaturverzeichnis`];
    const ul=make('ul','formal-list');lines.forEach(t=>{ul.append(make('li','',t));});$('formal-list').append(ul);
  }
  function templateExtras(topic){
    return [
      `Ist deine Leitfrage zu „${topic}“ konkret genug, um mit zwei beobachtbaren Erfahrungen beantwortet zu werden?`,
      `Welche Beobachtung in Teil A und welche in Teil B sind für „${topic}“ entscheidend?`,
      `Welche alternative Erklärung könnte deine erste Deutung von „${topic}“ infrage stellen?`,
      `Welche überprüfbare Veränderung leitest du für eine künftige Lernsituation mit Blick auf „${topic}“ ab?`
    ];
  }
  function renderChecklist(){
    const out=$('reflection-checklist');clear(out);
    state.currentItems=[];
    const sections=[...guide.chapters];
    if(state.extras.length) sections.push({id:'individual',title:'Individuelle Prüffragen zu deinem Thema',pages:'Ergänzung – ersetzt keine Pflichtpunkte',items:state.extras});
    sections.forEach(section=>{
      const group=make('section','checklist-group');
      group.append(make('h4','',`${section.title} · ${section.pages}`));
      if(section.id==='individual') group.append(make('p','suggested', 'Thematisch ergänzt; Pflichtanforderungen bleiben unverändert.'));
      section.items.forEach((text,index)=>{
        const id=itemId(section.id,index);
        state.currentItems.push({id,text,chapter:section.title});
        const label=make('label','checklist-item');const box=make('input');box.type='checkbox';box.checked=state.completed.has(id);
        box.setAttribute('aria-label',text);
        box.addEventListener('change',()=>{if(box.checked)state.completed.add(id);else state.completed.delete(id);updateProgress();});
        label.append(box,make('span','',text));group.append(label);
      });out.append(group);
    });
    updateProgress();
  }
  function updateProgress(){
    const total=state.currentItems.length;
    const done=state.currentItems.filter(x=>state.completed.has(x.id)).length;
    const pct=total?Math.round(done/total*100):0;
    $('checklist-progress').textContent=`${done} / ${total}`;
    $('checklist-progressfill').style.width=`${pct}%`;
    $('checklist-progressbar').setAttribute('aria-valuenow',String(pct));
  }
  function offlineExample(topic){
    return [
      {heading:'Einleitung · Fragestellung',text:`FIKTIVES LERNBEISPIEL — KEIN EIGENER ERLEBNISBERICHT.\nMeine Reflexion beschäftigt sich mit dem Thema „${topic}“. Ich untersuche zwei kurze Seminarsituationen aus unterschiedlichen Rollen und frage, welche Schlussfolgerungen sich daraus für eine neue Lehr-Lern-Situation ergeben könnten.`},
      {heading:'Teil A · Eigene Lehrerfahrung',text:`WHAT? In einer fiktiven 45-minütigen Lerneinheit zu „${topic}“ bat ich eine kleine Gruppe, eine Beobachtung aus dem Alltag zu erläutern. Ich erklärte den Auftrag kurz und eröffnete direkt die Diskussion. Zwei Personen meldeten sich, während andere zunächst schwiegen.\n\nSO WHAT? Ich deutete die wenigen Wortmeldungen zunächst als Unsicherheit. Diese Deutung ist jedoch nicht belegt: Vielleicht fehlte Denkzeit, vielleicht war der Auftrag zu offen formuliert. Ich müsste prüfen, welche einschlägigen Seminartexte zu Wartezeit und Aufgabenverständnis passen, statt die Reaktion vorschnell als mangelndes Interesse zu bewerten. [Passende Quelle im Original lesen und APA-Beleg ergänzen.]\n\nNOW WHAT? In einer vergleichbaren Situation würde ich nach der Frage eine Minute stilles Notieren vorsehen und anschließend zunächst Zweiergespräche ermöglichen. Ich würde prüfen, ob mehr Personen begründete Beiträge formulieren.`},
      {heading:'Teil B · Eigene Teilnahme als lernende Person',text:`WHAT? In einer ebenfalls fiktiven, von einer anderen Person geleiteten Seminareinheit zu „${topic}“ erhielten wir zunächst Zeit, unsere Gedanken schriftlich zu ordnen. Ich notierte ein Beispiel und konnte es danach leichter im Gespräch erläutern.\n\nSO WHAT? Aus meiner Perspektive unterstützte die Vorbereitungszeit meine Beteiligung. Daraus folgt nicht automatisch, dass sie für alle Lernenden gleichermaßen geeignet ist. Ich müsste meine Wahrnehmung mit einem passenden Forschungsbefund abgleichen und alternative Erklärungen berücksichtigen. [Literatur nach eigener Lektüre ergänzen.]\n\nNOW WHAT? Als lernende Person würde ich bei offenen Fragen zunächst einen Gedanken notieren und nachfragen, wenn das Ziel einer Aufgabe unklar bleibt.`},
      {heading:'Teil C · Gemeinsames, vorausschauendes Now What',text:`Die beiden fiktiven Erfahrungen legen nahe, dass zwischen einer Frage und einer mündlichen Antwort unterschiedliche Wege der Vorbereitung liegen können. In einer zukünftigen 45-minütigen Lerneinheit mit 15 Erwachsenen plane ich zu „${topic}“ zunächst eine kurze Einzelnotiz, danach einen Austausch zu zweit und erst dann die Diskussion im Plenum. Wenn die Gruppe bereits sehr aktiv ist, verkürze ich die Vorbereitungszeit; wenn viele Beiträge nur Stichwörter enthalten, bitte ich um ein begründetes Beispiel. Ich würde die Anzahl der Beiträge und die Qualität der darin enthaltenen Begründungen anhand vorher festgelegter, beobachtbarer Merkmale prüfen.`}
    ];
  }
  function renderExample(sections,sources=[],note=''){
    const root=$('reflection-example');clear(root);
    const caption=make('p','example-note',note||'Fiktives Musterbeispiel – bitte nicht als eigenes Erlebnis oder fertige Hausarbeit einreichen.');root.append(caption);
    sections.forEach(part=>{root.append(make('h4','',part.heading));root.append(make('p','',part.text));});
    if(sources.length){root.append(make('h4','','Verwendete Kursfundstellen'));sources.forEach(s=>root.append(make('p','',`[${s.id}] ${s.title} — ${s.location}`)));}
    state.example={sections,sources};
  }
  function getApi(){
    if(!cfg.apiUrl) return null;
    const u=new URL(cfg.apiUrl,document.baseURI);
    if(!/\/api\/chat\/?$/.test(u.pathname)) return null;
    u.pathname=u.pathname.replace(/\/api\/chat\/?$/,'/api/reflection');
    return u.href;
  }
  async function requestAI(action,topic){
    const url=getApi(); if(!url)return null;
    const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),Number(cfg.requestTimeoutMs)||30000);
    try{
      const response=await fetch(url,{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({action,topic,...context()})});
      if(!response.ok)throw new Error(`HTTP ${response.status}`);
      const data=await response.json();
      if(data.action!==action)throw new Error('Invalid action');
      if(action==='checklist'&&(!Array.isArray(data.items)||data.items.length<2))throw new Error('Invalid checklist');
      if(action==='example'&&(!Array.isArray(data.sections)||data.sections.length!==4))throw new Error('Invalid example');
      return data;
    }finally{clearTimeout(timeout);}
  }
  async function handle(action){
    if(state.busy)return;
    const topic=getTopic();
    if(!topic){setStatus('Bitte zuerst dein Thema oder deine Leitfrage eingeben.');$('reflection-topic').focus();return;}
    state.busy=true;
    $('generate-checklist').disabled=true;$('generate-example').disabled=true;
    setStatus('Die Reflexionshilfe wird für dein Thema erstellt …');
    try{
      let ai=null;let problem='';
      try{ai=await requestAI(action,topic);}catch(e){problem='KI-Dienst nicht verfügbar – ';}
      if(action==='checklist'){
        if(state.lastTopic && state.lastTopic!==topic)state.completed.clear();
        state.lastTopic=topic;
        const items=ai?ai.items:templateExtras(topic);
        state.extras=items.slice(0,6).map(x=>String(x).slice(0,380));
        renderChecklist();
        setStatus(ai?'KI-personalisierte Zusatzfragen erstellt. Die verbindlichen Aufgabenpunkte aus dem Leitfaden bleiben erhalten.':problem+'Themenbezogene Checkliste aus dem Leitfaden erstellt (regelbasierte Vorlage, kein KI-Text).');
      }else{
        const sections=ai?ai.sections:offlineExample(topic);
        renderExample(sections,ai?ai.sources:[],ai?'KI-generiertes fiktives Lernbeispiel; kursbezogene Aussagen nur mit den angezeigten Fundstellen prüfen.':'Fiktives, regelbasiertes Beispiel; keine KI-Analyse und keine geprüften themenspezifischen Literaturbelege.');
        setStatus(ai?'Fiktives Muster zu deinem Thema mithilfe des Quellenkorpus erstellt.':problem+'Fiktives, thematisch angepasstes Beispiel erstellt (Vorlage ohne KI).');
      }
    }finally{state.busy=false;$('generate-checklist').disabled=false;$('generate-example').disabled=false;}
  }
  function download(){
    const topic=getTopic()||'Nicht angegeben';const lines=[
      'WALLED GARDEN · Reflexionswerkstatt Option 2',`Thema: ${topic}`,`Export am: ${new Date().toLocaleString('de-DE')}`,
      'Hinweis: Selbst markierte Fortschritte sind keine Bewertung.','',
    ];
    let group='';for(const item of state.currentItems){if(group!==item.chapter){group=item.chapter;lines.push('',group);}lines.push(`${state.completed.has(item.id)?'[x]':'[ ]'} ${item.text}`);}
    if(state.example){lines.push('\nFIKTIVES MUSTERBEISPIEL (NICHT ZUR ABGABE)');for(const part of state.example.sections){lines.push(`\n${part.heading}\n${part.text}`);}if(state.example.sources?.length){lines.push('\nFundstellen:',...state.example.sources.map(s=>`[${s.id}] ${s.title} — ${s.location}`));}}
    const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);
    const a=make('a');a.href=url;a.download='Walled_Garden_Reflexion_Checkliste.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);
    setStatus('Checkliste und ggf. Beispiel wurden lokal als TXT exportiert.');
  }
  $('generate-checklist').addEventListener('click',()=>handle('checklist'));
  $('generate-example').addEventListener('click',()=>handle('example'));
  $('export-reflection').addEventListener('click',download);
  renderRubric();renderChecklist();
})();
