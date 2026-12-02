/* Walled Garden · Denkpartner
   Ein sokratischer Gesprächspartner, der laut mitdenkt, mit Begriffskarten und
   Dashboards erklärt und eine Karte des eigenen Denkens (kognitive Landkarte)
   der lernenden Person aufbaut. Läuft vollständig offline im SCORM-Paket;
   mit WG_CONFIG.apiUrl wird zusätzlich ein institutioneller KI-Dienst genutzt.
   Gespeichert werden nur Begriffs- und Denkzähler (keine Gesprächstexte). */
(() => {
  'use strict';
  const docs = Array.isArray(window.KURS_CORPUS) ? window.KURS_CORPUS : [];
  const cfg = window.WG_CONFIG || {};
  const $ = id => document.getElementById(id);
  const fold = s => String(s || '').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------- 1. Kurslandkarte (Ontologie) ---------- */
  const CLUSTERS = [
    {id:'grund', name:'Grundlagen', color:'#2f7f77'},
    {id:'theo',  name:'Lerntheorien', color:'#4f6fb0'},
    {id:'psy',   name:'Kognition & Affekt', color:'#a0628f'},
    {id:'ziel',  name:'Zielgruppen', color:'#c07a2c'},
    {id:'kontx', name:'Kontexte', color:'#6d8a3a'},
    {id:'didak', name:'Didaktik & Reflexion', color:'#b5524b'}
  ];
  // re: Erkennungsmuster auf gefaltetem Text; q: Suchanfrage im Korpus; def: kurze Arbeitsdefinition
  const C = [
    ['andragogik','Andragogik','grund',/andragog|knowles/,'Andragogik Knowles Erwachsene','Lehre vom Lernen Erwachsener (Knowles): Erfahrung, Selbststeuerung, Problem- und Anwendungsbezug.'],
    ['paedagogik','Pädagogik','grund',/paedagog(?!.*andra)|lehrerzentriert/,'Pädagogik Lehrperson entscheidet','Traditionell lehrendenzentrierte Orientierung: Lehrperson steuert Ziele, Inhalte, Bewertung.'],
    ['selbststeuerung','Selbstgesteuertes Lernen','grund',/selbstgesteuert|selbststeuer|selbstbestimm|autonom/,'selbstgesteuertes Lernen','Lernende planen, steuern und bewerten ihr Lernen zunehmend selbst – braucht Kompetenz und Unterstützung.'],
    ['erfahrung','Erfahrung als Ressource','grund',/erfahrung|vorwissen|biografi/,'Erfahrung Vorwissen Erwachsene','Erwachsene bringen Erfahrungen mit, die Lernen fördern, aber auch Umlernen erschweren können.'],
    ['lebenslang','Lebenslanges Lernen','grund',/lebenslang|lebensbegleitend|weiterbildung/,'lebenslanges Lernen Weiterbildung','Lernen über die gesamte Lebensspanne, formal, non-formal und informell.'],
    ['behaviorismus','Behaviorismus','theo',/behavior|verstaerk|reiz.?reaktion|konditionier/,'Behaviorismus Verstärkung Verhalten','Lernen als beobachtbare Verhaltensänderung durch Reiz-Reaktion und Verstärkung.'],
    ['kognitivismus','Kognitivismus','theo',/kognitivis|informationsverarbeit/,'kognitive Lerntheorie Informationsverarbeitung','Lernen als innere Informationsverarbeitung: Aufmerksamkeit, Verstehen, Speichern, Abrufen.'],
    ['konstruktivismus','Konstruktivismus','theo',/konstruktiv/,'Konstruktivismus Wissen konstruieren','Wissen wird aktiv und kontextgebunden konstruiert, oft im sozialen Austausch.'],
    ['transformativ','Transformatives Lernen','theo',/transformativ|mezirow|bedeutungsperspektiv|desorientier/,'transformatives Lernen Mezirow','Mezirow: kritische Reflexion verändert grundlegende Bedeutungsperspektiven.'],
    ['kolb','Erfahrungslernen (Kolb)','theo',/kolb|erfahrungslern|lernzyklus/,'Kolb Lernzyklus Erfahrung','Zyklus: konkrete Erfahrung → Reflexion → Begriffsbildung → aktives Experimentieren.'],
    ['kognition','Kognition & Gedächtnis','psy',/kognitiv(?!is)|gedaechtnis|aufmerksam|verarbeitungsgeschwind|intelligenz/,'kognitive Faktoren Gedächtnis Erwachsene','Gedächtnis, Aufmerksamkeit, Verarbeitungstempo; fluide vs. kristalline Fähigkeiten verändern sich unterschiedlich.'],
    ['motivation','Motivation','psy',/motivation|motiviert|intrinsisch|extrinsisch|antrieb/,'Motivation intrinsisch extrinsisch Erwachsene','Gründe und Energie für Lernen – intrinsisch, extrinsisch, oft an Relevanz und Ziele gebunden.'],
    ['emotion','Emotion & Affekt','psy',/emotion|affektiv|angst|gefuehl|scham|stress/,'Emotionen affektive Faktoren Lernen','Gefühle wie Angst, Freude oder Scham beeinflussen Aufmerksamkeit, Beteiligung und Erinnerung.'],
    ['selbstwirksamkeit','Selbstwirksamkeit','psy',/selbstwirksam|zutrauen|selbstvertrauen|bandura/,'Selbstwirksamkeit Bandura','Überzeugung, eine Aufgabe bewältigen zu können – beeinflusst Anstrengung und Ausdauer.'],
    ['aeltere','Ältere Erwachsene','ziel',/aelter|senior|hoeheren alter|geragog|ruhestand/,'ältere Erwachsene Lernen','Lernen im höheren Alter: mehr Erfahrung, teils langsameres Tempo, starke Sinn- und Lebensbezüge.'],
    ['junge','Junge Erwachsene','ziel',/junge erwachsen|jung|studierend/,'junge Erwachsene Lernen','Übergänge, Identitätsbildung, berufliche Orientierung prägen das Lernen.'],
    ['lernbehinderung','Lernbeeinträchtigung & Inklusion','ziel',/lernbehinder|beeintraecht|inklusi|barriere|legasthen|adhs/,'Lernbehinderungen Inklusion Erwachsene','Barrieren abbauen, Lernwege anpassen, Stärken statt Defizite in den Blick nehmen.'],
    ['fernbildung','Fern- & Onlinelernen','kontx',/fernbild|fernunterricht|online|digital|e.?learning|virtuell|distanz/,'Fernbildung Online Lernen','Zeit- und ortsflexibles Lernen; braucht Struktur, Interaktion und Selbstorganisation.'],
    ['politisch','Politische Bildung','kontx',/politisch|demokrat|partizipation|mündig|muendig/,'politische Bildung Erwachsene','Urteils- und Handlungsfähigkeit in Gesellschaft stärken; Kontroversität, Überwältigungsverbot.'],
    ['methode','Lehrmethoden','didak',/methode|gruppenarbeit|fallstudie|rollenspiel|diskussion|workshop|aktivitaet|vortrag/,'Lehrmethode Erwachsene Aktivität','Gestaltungsentscheidungen: Wie werden Ziele, Lernende und Inhalte zusammengebracht?'],
    ['feedback','Feedback','didak',/feedback|rueckmeld/,'Feedback Rückmeldung Lernende','Rückmeldungen machen Lernstand sichtbar und steuern nächste Schritte.'],
    ['beteiligung','Beteiligung & Denkzeit','didak',/beteilig|denkzeit|wartezeit|schweig|mitmach|partizipier/,'Beteiligung Denkzeit Seminar','Wer spricht, wann und wie lange? Denkzeit und Aufgabenklarheit verändern Beteiligung.'],
    ['reflexion','Reflexion','didak',/reflexi|reflektier|so what|now what/,'Reflexion What So What Now What','Erfahrung beschreiben, deuten, Alternativen prüfen und daraus begründet handeln.']
  ].map(([id,label,cluster,re,q,def]) => ({id,label,cluster,re,q,def}));
  const CI = Object.fromEntries(C.map(c => [c.id,c]));
  // Kanten der Kurslandkarte (fachlich sinnvolle Zusammenhänge) + Erklärung der Beziehung
  const E = [
    ['andragogik','paedagogik','grenzt sich ab von'],['andragogik','selbststeuerung','betont'],['andragogik','erfahrung','nutzt'],
    ['andragogik','motivation','setzt auf innere'],['selbststeuerung','fernbildung','wird gefordert in'],['selbststeuerung','selbstwirksamkeit','braucht'],
    ['erfahrung','kolb','ist Startpunkt von'],['erfahrung','transformativ','wird hinterfragt durch'],['erfahrung','aeltere','wächst bei'],
    ['transformativ','reflexion','geschieht durch kritische'],['kolb','reflexion','enthält'],['konstruktivismus','erfahrung','baut auf'],
    ['behaviorismus','feedback','erklärt Wirkung von'],['kognitivismus','kognition','modelliert'],['behaviorismus','kognitivismus','wird erweitert durch'],
    ['kognitivismus','konstruktivismus','wird erweitert durch'],['kognition','aeltere','verändert sich bei'],['emotion','kognition','beeinflusst'],
    ['emotion','beteiligung','steuert'],['motivation','selbstwirksamkeit','hängt ab von'],['motivation','emotion','verbunden mit'],
    ['lebenslang','aeltere','umfasst'],['lebenslang','andragogik','Rahmen für'],['junge','aeltere','kontrastiert mit'],['junge','motivation','berufliche'],
    ['lernbehinderung','methode','erfordert angepasste'],['lernbehinderung','selbstwirksamkeit','gefährdet'],['fernbildung','beteiligung','erschwert/verändert'],
    ['politisch','methode','braucht kontroverse'],['politisch','reflexion','fördert kritische'],['methode','beteiligung','erzeugt'],
    ['methode','feedback','schließt ein'],['beteiligung','reflexion','wird Gegenstand von'],['feedback','selbstwirksamkeit','stärkt/schwächt'],
    ['konstruktivismus','methode','begründet aktive']
  ];
  const neighbors = id => E.filter(e => e[0]===id || e[1]===id).map(e => ({id: e[0]===id?e[1]:e[0], rel:e[2], dir:e[0]===id}));

  /* ---------- 2. Korpus-Suche (TF-IDF wie im Lerndialog) ---------- */
  const stop = new Set('der die das den dem des ein eine einer einem eines und oder ist sind für mit von vom im in zu zum zur auf aus bei als auch was wie welche welcher welchen ich du sie es wir ihr uns dass diese dieser diesem dieses nicht aber bitte meine mein deine dein können könnte würde werden haben hat wenn dann weil denn sehr mehr man noch schon nur immer'.split(' ').map(fold));
  const tokens = s => (fold(s).match(/[a-z0-9]{3,}/g)||[]).map(t => t.length>7 ? t.replace(/(ungen|heiten|keiten|ischer|ischen|liche|lichen|enden|ende|ung|heit|keit|en|ern|er|es|e|s)$/,'') : t).filter(t => t.length>2 && !stop.has(t));
  const tf = docs.map(d => { const f=Object.create(null); for (const t of tokens(d.title+' '+d.text)) f[t]=(f[t]||0)+1; return f; });
  const df = Object.create(null); for (const f of tf) for (const t in f) df[t]=(df[t]||0)+1;
  function search(q, limit=3, preferConcept=true) {
    const terms=[...new Set(tokens(q))]; if(!terms.length) return [];
    return docs.map((d,i) => { const hits=terms.filter(t=>tf[i][t]); if(!hits.length) return null;
      let s=hits.reduce((v,t)=>v+(1+Math.log(1+tf[i][t]))*Math.log(1+(docs.length+1)/(1+df[t])),0);
      s*=Math.min(1.25,.8+hits.length/terms.length); if(preferConcept && d.kind==='concept') s*=1.25; return {d,s}; })
      .filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,limit).map(x=>x.d);
  }
  function sentenceFrom(doc, q) {
    const ts=new Set(tokens(q)); const sents=String(doc.text).split(/(?<=[.!?])\s+/).filter(s=>s.length>40 && s.length<380);
    let best=sents[0]||String(doc.text).slice(0,260), bs=-1;
    for (const s of sents){ const sc=tokens(s).filter(t=>ts.has(t)).length; if(sc>bs){bs=sc;best=s;} }
    return best.length>300 ? best.slice(0,297)+'…' : best;
  }

  /* ---------- 3. Analyse einer Äußerung ---------- */
  const DIMS = [
    ['claim','Position','Eine klare These oder Haltung'],
    ['reason','Begründung','weil / denn / da – Gründe nennen'],
    ['evidence','Belege','Quellen, Studien, Kursbegriffe'],
    ['example','Beispiele','konkrete Fälle, eigene Erfahrung'],
    ['counter','Gegenperspektive','aber, jedoch, andererseits'],
    ['nuance','Differenzierung','oft, unter Bedingungen, kommt darauf an']
  ];
  const BLOOM = [
    ['erinnern','Erinnern',/\b(was ist|definition|nenne|heisst|bedeutet)\b/],
    ['verstehen','Verstehen',/\b(verstehe|erklaer|zusammen|haengen|unterschied|unterscheid|warum|wieso|bedeutet das|also)\b/],
    ['anwenden','Anwenden',/\b(anwend|umsetz|einsetz|im seminar|in meinem|praxis|workshop|wuerde ich|plane)\b/],
    ['analysieren','Analysieren',/\b(weil|ursache|zusammenhang|haengt|faktor|einfluss|vergleich|wirkt)/],
    ['bewerten','Bewerten',/\b(besser|schlechter|sinnvoll|ueberzeug|staerker|schwaecher|kritik|kritisch|geeignet|problematisch)/],
    ['erschaffen','Entwerfen',/\b(entwerf|entwickel|gestalt|neue idee|mein konzept|kombinier|vorschlag)/]
  ];
  function analyse(text) {
    const f=' '+fold(text)+' ';
    const concepts=C.filter(c=>c.re.test(f)).map(c=>c.id);
    const dims={
      claim: /(ich (denke|glaube|finde|meine|halte|bin der meinung|vermute)|meine these|meiner meinung|meines erachtens|ist (besser|wichtig|entscheidend|notwendig)|sollte|muss)/.test(f),
      reason: /\b(weil|denn|da |deshalb|daher|darum|folglich|somit|aufgrund)/.test(f),
      evidence: /(\[s\d{4}\]|studie|laut |nach (knowles|mezirow|kolb|bandura)|quelle|forschung|handout|literatur|belegt|zeigt,? dass|empirisch)/.test(f) || /\b(knowles|mezirow|kolb|bandura)\b/.test(f),
      example: /(zum beispiel|z\. ?b\.|beispielsweise|etwa wenn|in meinem|als ich|bei mir|ich habe erlebt|letzte woche|in meiner)/.test(f),
      counter: /\b(aber|jedoch|allerdings|andererseits|dagegen|trotzdem|einwand|gegenargument|nicht unbedingt)/.test(f),
      nuance: /\b(oft|haeufig|manchmal|meist|eher|teilweise|unter bestimmten|kommt darauf an|abhaengig|nicht immer|tendenziell|vielleicht|moeglicherweise)/.test(f)
    };
    const absolutes=(f.match(/\b(immer|nie|niemals|alle|jeder|jede|keiner|nur|ausschliesslich|grundsaetzlich|zwangslaeufig)\b/g)||[]);
    const bloom=BLOOM.filter(b=>b[2].test(f)).map(b=>b[0]);
    const isQuestion=/\?\s*$/.test(text.trim()) || /^(was|wie|warum|wieso|welche|weshalb|kann|ist|sind|gibt)\b/.test(fold(text.trim()));
    const words=(text.match(/\S+/g)||[]).length;
    const feeling=/(unsicher|verwirr|verstehe nicht|keine ahnung|schwer|kompliziert|ueberfordert|weiss nicht)/.test(f);
    return {concepts,dims,absolutes,bloom,isQuestion,words,feeling};
  }

  /* ---------- 4. Kognitive Landkarte (Zustand) ---------- */
  const STORE_KEY="wg_denkpartner_solo_v1";
  const blank = () => ({v:1, n:{}, e:{}, d:Object.fromEntries(DIMS.map(x=>[x[0],0])), b:Object.fromEntries(BLOOM.map(x=>[x[0],0])), abs:0, t:0, conf:0, hist:[]});
  let M = blank();
  const S = {history:[], pending:false, focus:null, lastAsk:null, ai:false};

  function learn(a) {
    M.t++;
    for (const id of a.concepts) M.n[id]=(M.n[id]||0)+1;
    for (let i=0;i<a.concepts.length;i++) for (let j=i+1;j<a.concepts.length;j++){ const k=[a.concepts[i],a.concepts[j]].sort().join('|'); M.e[k]=(M.e[k]||0)+1; }
    for (const k in a.dims) if(a.dims[k]) M.d[k]++;
    for (const b of a.bloom) M.b[b]++;
    if (a.absolutes.length) M.abs++;
    if (a.feeling) M.conf++;
    const depth = Object.values(a.dims).filter(Boolean).length;
    M.hist.push([depth, a.concepts.length, Math.max(0,...a.bloom.map(b=>BLOOM.findIndex(x=>x[0]===b)+1))]);
    if (M.hist.length>30) M.hist.shift();
    persist();
  }
  // Kompakt speichern: SCORM cmi.suspend_data (max. 4096 Zeichen), sonst localStorage – nur Zähler, keine Texte.
  let api=null;
  function findApi(){ try{let w=window;for(let i=0;i<12;i++){if(w.API&&typeof w.API.LMSGetValue==='function')return w.API;if(w.parent===w)break;w=w.parent;}}catch(e){} return null; }
  function persist(){
    const s=JSON.stringify(M);
    try{ if(api && s.length<4000){ api.LMSSetValue('cmi.suspend_data',s); api.LMSCommit(''); } }catch(e){}
    try{ localStorage.setItem(STORE_KEY,s); }catch(e){}
  }
  function restore(){
    api=findApi(); let s='';
    try{ if(api) s=api.LMSGetValue('cmi.suspend_data')||''; }catch(e){}
    if(!s){ try{ s=localStorage.getItem(STORE_KEY)||''; }catch(e){} }
    try{ const o=JSON.parse(s); if(o && o.v===1){ M=Object.assign(blank(),o); return true; } }catch(e){}
    return false;
  }

  // Profil-Kennzahlen
  function profile(){
    const t=Math.max(1,M.t);
    const dimRate=Object.fromEntries(DIMS.map(([k])=>[k, M.d[k]/t]));
    const known=Object.keys(M.n);
    const learnerEdges=Object.keys(M.e).length;
    const coverage=CLUSTERS.map(cl=>{ const all=C.filter(c=>c.cluster===cl.id); const hit=all.filter(c=>M.n[c.id]); return {cl, hit:hit.length, all:all.length}; });
    // Integration = Anteil der berührten Begriffe, die mit mindestens einem anderen verbunden wurden
    const linked=new Set(); Object.keys(M.e).forEach(k=>k.split('|').forEach(x=>linked.add(x)));
    const integration = known.length ? known.filter(k=>linked.has(k)).length/known.length : 0;
    const weakest = DIMS.slice().sort((a,b)=>dimRate[a[0]]-dimRate[b[0]])[0][0];
    const strongest = DIMS.slice().sort((a,b)=>dimRate[b[0]]-dimRate[a[0]])[0][0];
    const topBloom = BLOOM.slice().reverse().find(b=>M.b[b[0]]>0);
    // Denkstil-Hypothese
    let style='Noch zu wenig Gesprächsstoff für ein Bild – sprich einfach weiter.';
    if (M.t>=2){
      if (dimRate.claim>.5 && dimRate.counter<.2) style='Positionsstark: Du beziehst schnell Stellung. Wachstumskante: Gegenpositionen aktiv einbauen.';
      else if (dimRate.example>.4 && dimRate.evidence<.2) style='Erfahrungsgeleitet: Du denkst über konkrete Situationen. Wachstumskante: Erfahrungen mit Theorie verknüpfen.';
      else if (dimRate.evidence>.4 && dimRate.example<.2) style='Theoriegeleitet: Du argumentierst mit Begriffen und Quellen. Wachstumskante: auf konkrete Fälle herunterbrechen.';
      else if (dimRate.counter>.35 || dimRate.nuance>.4) style='Abwägend: Du hältst Spannungen aus und differenzierst. Wachstumskante: zu einer begründeten Entscheidung kommen.';
      else if (M.b.verstehen+M.b.erinnern > (M.b.analysieren+M.b.bewerten+M.b.anwenden)) style='Erkundend: Du sammelst und klärst noch. Wachstumskante: eine eigene vorläufige These wagen.';
      else style='Verknüpfend: Du bewegst dich zwischen Begriffen. Wachstumskante: Verbindungen explizit begründen.';
    }
    return {dimRate,known,learnerEdges,coverage,integration,weakest,strongest,topBloom,style};
  }

  /* ---------- 5. Antwort-Engine (sokratisch, laut denkend) ---------- */
  const pick = arr => arr[Math.floor(Math.random()*arr.length)];
  const PROBES = {
    claim:['Wenn du dich festlegen müsstest: Welche These vertrittst du hier – in einem Satz?','Was ist deine vorläufige Position – auch wenn sie noch wackelt?'],
    reason:['Warum genau? Welcher Grund trägt deine Aussage am stärksten?','Was müsste wahr sein, damit deine Aussage stimmt?'],
    evidence:['Woran im Kursmaterial könntest du das festmachen? Ich habe dir unten eine Fundstelle verlinkt – passt sie zu deinem Gedanken oder widerspricht sie ihm?','Welcher Begriff oder welche Autorin/welcher Autor aus dem Kurs stützt das?'],
    example:['Kannst du eine konkrete Situation nennen – aus deinem Seminar oder als Lernende:r –, in der das sichtbar wurde?','Wie sähe das an einem echten Montagmorgen in einer Erwachsenengruppe aus?'],
    counter:['Wer würde dir widersprechen – und mit welchem besten Argument?','Unter welchen Bedingungen wäre das Gegenteil richtig?'],
    nuance:['Gilt das für alle Erwachsenen gleich – oder für wen eher, für wen weniger?','Wovon hängt es ab, ob das zutrifft?']
  };
  function thinkingSteps(a, focus, sources){
    const steps=[];
    if (a.concepts.length) steps.push(`Ich erkenne in deinem Beitrag: ${a.concepts.map(id=>CI[id].label).join(', ')}.`);
    else steps.push('Ich finde noch keinen klaren Kursbegriff – ich suche nach dem nächstliegenden.');
    const on=Object.entries(a.dims).filter(([,v])=>v).map(([k])=>DIMS.find(d=>d[0]===k)[1]);
    steps.push(on.length ? `Deine Argumentation enthält: ${on.join(', ')}.` : 'Ich lese es eher als Frage oder Einstieg, noch nicht als Argument.');
    if (a.absolutes.length) steps.push(`Mir fallen absolute Wörter auf („${[...new Set(a.absolutes)].join('“, „')}“) – das ist eine starke Behauptung, die wir prüfen sollten.`);
    if (focus){ const unseen=neighbors(focus).filter(n=>!M.n[n.id]); if(unseen.length) steps.push(`Auf der Kurslandkarte grenzt „${CI[focus].label}“ an Bereiche, die du noch nicht berührt hast: ${unseen.slice(0,3).map(n=>CI[n.id].label).join(', ')}.`); }
    if (sources.length) steps.push(`Ich prüfe das an ${sources.length} Kursstelle${sources.length>1?'n':''}.`);
    return steps;
  }
  function offlineReply(text, a){
    const p=profile();
    const focus = a.concepts.slice().sort((x,y)=>(M.n[y]||0)-(M.n[x]||0))[0] || S.focus || null;
    if (focus) S.focus=focus;
    const q = focus ? CI[focus].q+' '+text : text;
    const sources = search(q.slice(0,400), 2);
    const parts=[];
    // 1. Spiegeln
    if (a.feeling) parts.push('Unsicherheit ist hier ein gutes Zeichen – sie zeigt, wo dein Denken gerade arbeitet. Lass uns das in kleine Schritte zerlegen.');
    else if (!a.isQuestion && a.dims.claim) parts.push(pick(['Ich verstehe deine Position so:','Wenn ich dich richtig lese, sagst du:'])+' „'+text.trim().slice(0,160)+(text.length>160?'…':'')+'“');
    // 2. Inhaltlicher Kern
    if (focus){
      const c=CI[focus]; let core=`**${c.label}** – ${c.def}`;
      if (sources[0]) core+=`\n\nIm Kursmaterial heißt es dazu [${sources[0].id}]: „${sentenceFrom(sources[0],q)}“`;
      parts.push(core);
      const nb=neighbors(focus).slice(0,4);
      if (nb.length) parts.push('So hängt es zusammen: '+nb.map(n=> n.dir ? `${c.label} ${n.rel} ${CI[n.id].label}` : `${CI[n.id].label} ${n.rel} ${c.label}`).join(' · ')+'. (Siehe Karte.)');
    } else if (sources[0]) {
      parts.push(`Die nächstliegende Kursstelle [${sources[0].id}] sagt: „${sentenceFrom(sources[0],text)}“`);
    } else {
      parts.push('Dazu finde ich im Kursmaterial nichts Direktes. Das kann heißen: Der Gedanke geht über den Kurs hinaus – spannend! Dann brauchen wir eigene Begründungen besonders sorgfältig.');
    }
    // 3. Herausforderung
    if (a.absolutes.length) parts.push(`Prüfstein: Du sagst „${a.absolutes[0]}“. Fällt dir eine einzige Ausnahme ein? Wenn ja, wie würdest du die Aussage dann formulieren?`);
    else if (a.dims.claim && a.dims.reason && !a.dims.counter) parts.push('Deine These ist begründet – stark. Jetzt der Stresstest: Spiel kurz die Gegenseite.');
    // 4. Gegenüberstellung bei zwei Begriffen
    if (a.concepts.length>=2){
      const [x,y]=a.concepts; const edge=E.find(e=>(e[0]===x&&e[1]===y)||(e[0]===y&&e[1]===x));
      parts.push(edge ? `Du verbindest ${CI[x].label} und ${CI[y].label} – im Kurs ist das eine bekannte Brücke (${CI[edge[0]].label} ${edge[2]} ${CI[edge[1]].label}). Was ist dein eigener Grund für die Verbindung?`
        : `Du verbindest ${CI[x].label} und ${CI[y].label} – diese Brücke ist im Kursmaterial nicht direkt angelegt. Das ist eine eigene Denkleistung: Wie genau wirkt das eine auf das andere?`);
    }
    // 5. Eine gezielte Frage (schwächste Dimension, nicht zweimal dieselbe hintereinander)
    let dim = p.weakest; if (a.dims[dim] || dim===S.lastAsk) dim = DIMS.map(d=>d[0]).find(k=>!a.dims[k] && k!==S.lastAsk) || 'counter';
    if (a.isQuestion && !a.dims.claim && M.t<=2) dim='claim';
    S.lastAsk=dim;
    parts.push('→ '+pick(PROBES[dim]));
    return {answer:parts.join('\n\n'), sources, focus, steps:thinkingSteps(a,focus,sources)};
  }

  async function onlineReply(text, a){
    const p=profile();
    const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(), Number(cfg.requestTimeoutMs)||30000);
    try{
      const res=await fetch(cfg.apiUrl,{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
        body:JSON.stringify({message:text, mode:'denkpartner', history:S.history.slice(-10),
          reflection_context:(window.WGDP_context?window.WGDP_context():null), learner_model:{concepts:M.n, connections:M.e, argument_profile:p.dimRate, thinking_style:p.style, weakest:p.weakest, current_analysis:a},
          instructions:'Sokratischer Denkpartner: zuerst kurz laut denken, dann mit Kursquellen antworten, eine Gegenperspektive anbieten und mit genau einer Frage zur schwächsten Argumentationsdimension enden. Keine Bewertung oder Note.'})});
      if(!res.ok) throw new Error('HTTP '+res.status);
      const r=await res.json(); if(!r.answer) throw new Error('format');
      const focus=a.concepts[0]||S.focus; if(focus) S.focus=focus;
      return {answer:r.answer, sources:Array.isArray(r.sources)?r.sources:[], focus, steps:thinkingSteps(a,focus,[])};
    } finally { clearTimeout(timer); }
  }

  /* ---------- 6. Darstellung ---------- */
  function svg(tag, attrs={}, parent){ const n=document.createElementNS(SVGNS,tag); for(const k in attrs) n.setAttribute(k,attrs[k]); if(parent) parent.append(n); return n; }
  // Stabile Positionen: Cluster auf einem Ring, Begriffe kreisförmig im Cluster
  const POS={}; (function(){ const W=760,H=470,cx=W/2,cy=H/2;
    CLUSTERS.forEach((cl,i)=>{ const ang=-Math.PI/2+i*2*Math.PI/CLUSTERS.length; const ox=cx+Math.cos(ang)*265, oy=cy+Math.sin(ang)*150;
      const items=C.filter(c=>c.cluster===cl.id); items.forEach((c,j)=>{ const a2=-Math.PI/2+j*2*Math.PI/items.length+(items.length%2?0:Math.PI/items.length); const r=items.length>1?(items.length>4?62:52):0;
        POS[c.id]=[ox+Math.cos(a2)*r*1.7, oy+Math.sin(a2)*r*0.9]; }); cl.pos=[ox,oy]; }); })();

  function drawMap(host, opts={}){
    const {mini=false, focus=null} = opts;
    host.replaceChildren();
    let ids = C.map(c=>c.id);
    if (mini && focus){ ids=[focus, ...neighbors(focus).map(n=>n.id)]; }
    const s=svg('svg',{viewBox: mini?'0 0 420 230':'0 0 760 470', role:'img', class: mini?'dp-mini':'dp-map'});
    svg('title',{},s).textContent = mini ? `Begriffskarte zu ${CI[focus].label}` : 'Kognitive Landkarte: farbige Kreise = von dir genutzte Begriffe, durchgezogene Linien = deine eigenen Verbindungen, gestrichelt = Kurszusammenhänge';
    let P=POS;
    if (mini){ P={}; P[focus]=[210,115]; const nb=ids.slice(1); nb.forEach((id,i)=>{ const a=-Math.PI/2+i*2*Math.PI/nb.length; P[id]=[210+Math.cos(a)*150, 115+Math.sin(a)*82]; }); }
    if (!mini) CLUSTERS.forEach(cl=>{ const t=svg('text',{x:cl.pos[0],y:cl.pos[1]+(cl.pos[1]<235?-72:84),'text-anchor':'middle',class:'dp-cl',fill:cl.color},s); t.textContent=cl.name.toUpperCase(); });
    const g=svg('g',{},s);
    // Kurskanten
    for (const [a,b,rel] of E){ if(!ids.includes(a)||!ids.includes(b)) continue;
      const k=[a,b].sort().join('|'); const own=M.e[k];
      const l=svg('line',{x1:P[a][0],y1:P[a][1],x2:P[b][0],y2:P[b][1],class: own?'dp-edge own':'dp-edge'},g);
      svg('title',{},l).textContent=`${CI[a].label} ${rel} ${CI[b].label}${own?' · von dir verbunden':''}`;
      if (mini){ const t=svg('text',{x:(P[a][0]+P[b][0])/2,y:(P[a][1]+P[b][1])/2-3,class:'dp-rel','text-anchor':'middle'},g); t.textContent=rel; }
    }
    // Eigene Verbindungen ohne Kursentsprechung (originelle Brücken)
    if (!mini) for (const k in M.e){ const [a,b]=k.split('|'); if (E.some(e=>[e[0],e[1]].sort().join('|')===k)) continue;
      const l=svg('path',{d:`M${P[a][0]},${P[a][1]} Q${(P[a][0]+P[b][0])/2},${(P[a][1]+P[b][1])/2-40} ${P[b][0]},${P[b][1]}`,class:'dp-edge novel'},g);
      svg('title',{},l).textContent=`Deine eigene Brücke: ${CI[a].label} ↔ ${CI[b].label} (nicht direkt im Kurs angelegt)`; }
    for (const id of ids){ const c=CI[id], cl=CLUSTERS.find(x=>x.id===c.cluster), n=M.n[id]||0;
      const r = mini ? (id===focus?26:17) : 9+Math.min(14,n*3.2);
      const node=svg('g',{class:'dp-node'+(n?' on':'')+(id===focus?' focus':''),tabindex:mini?-1:0,'data-id':id},g);
      svg('circle',{cx:P[id][0],cy:P[id][1],r,fill:n?cl.color:'#fff',stroke:cl.color},node);
      const lab=svg('text',{x:P[id][0],y:P[id][1]+r+12,'text-anchor':'middle',class:'dp-lab'},node); lab.textContent=c.label.length>22?c.label.slice(0,21)+'…':c.label;
      if(n&&!mini){ const ct=svg('text',{x:P[id][0],y:P[id][1]+4,'text-anchor':'middle',class:'dp-cnt'},node); ct.textContent=n; }
      svg('title',{},node).textContent=`${c.label}: ${c.def}${n?` · ${n}× von dir genutzt`:' · noch nicht berührt'}`;
      if(!mini){ const go=()=>{ $('dp-input').value=`Erkläre mir ${c.label} und wie es mit dem zusammenhängt, was ich bisher gesagt habe.`; $('dp-input').focus(); };
        node.addEventListener('click',go); node.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();go();} }); }
    }
    host.append(s);
  }

  function radar(host){
    host.replaceChildren(); const p=profile(); const s=svg('svg',{viewBox:'0 0 260 230',class:'dp-radar',role:'img'});
    svg('title',{},s).textContent='Argumentationsprofil: Anteil deiner Beiträge mit Position, Begründung, Belegen, Beispielen, Gegenperspektive, Differenzierung';
    const cx=130,cy=118,R=78,n=DIMS.length, pt=(i,v)=>[cx+Math.cos(-Math.PI/2+i*2*Math.PI/n)*R*v, cy+Math.sin(-Math.PI/2+i*2*Math.PI/n)*R*v];
    for (const lv of [.25,.5,.75,1]) svg('polygon',{points:DIMS.map((_,i)=>pt(i,lv).join(',')).join(' '),class:'dp-grid'},s);
    DIMS.forEach((d,i)=>{ const [x,y]=pt(i,1); svg('line',{x1:cx,y1:cy,x2:x,y2:y,class:'dp-grid'},s); const [lx,ly]=pt(i,1.24);
      const t=svg('text',{x:lx,y:ly+4,'text-anchor':'middle',class:'dp-ax'+(d[0]===p.weakest&&M.t?' weak':'')},s); t.textContent=d[1]; });
    if (M.t) svg('polygon',{points:DIMS.map((d,i)=>pt(i,Math.max(.04,p.dimRate[d[0]])).join(',')).join(' '),class:'dp-shape'},s);
    host.append(s);
  }

  function bars(host, rows){ host.replaceChildren(); for (const [label,val,max,color,hint] of rows){
    const r=document.createElement('div'); r.className='dp-bar'; r.title=hint||'';
    r.innerHTML=`<span>${esc(label)}</span><div class="dp-track"><i style="width:${max?Math.round(val/max*100):0}%;background:${color||'#2f7f77'}"></i></div><b>${esc(String(val))}${max&&max!==1?'/'+max:''}</b>`; host.append(r); } }

  function spark(host){
    host.replaceChildren(); const s=svg('svg',{viewBox:'0 0 260 70',class:'dp-spark',role:'img'});
    svg('title',{},s).textContent='Denkbewegung pro Beitrag: Argumentationstiefe (Linie) und Zahl der Begriffe (Balken)';
    const h=M.hist; if(!h.length){ host.append(s); return; } const w=250/Math.max(1,h.length-1||1);
    h.forEach((x,i)=>svg('rect',{x:5+i*w-3,y:64-x[1]*9,width:6,height:x[1]*9,class:'dp-sbar'},s));
    svg('polyline',{points:h.map((x,i)=>`${5+i*w},${64-x[0]*9}`).join(' '),class:'dp-sline'},s);
    host.append(s);
  }

  function renderDashboard(){
    const p=profile();
    drawMap($('dp-map'));
    radar($('dp-radar'));
    bars($('dp-coverage'), p.coverage.map(x=>[x.cl.name,x.hit,x.all,x.cl.color,'Wie viele Begriffe dieses Bereichs du schon genutzt hast']));
    bars($('dp-bloom'), BLOOM.map(b=>[b[1],M.b[b[0]],Math.max(1,...Object.values(M.b)),'#4f6fb0','Wie oft deine Beiträge diese Denkebene zeigten']));
    spark($('dp-spark'));
    $('dp-style').textContent=p.style;
    $('dp-kpi-turns').textContent=M.t;
    $('dp-kpi-concepts').textContent=`${p.known.length}/${C.length}`;
    $('dp-kpi-links').textContent=p.learnerEdges;
    $('dp-kpi-integ').textContent=Math.round(p.integration*100)+'%';
    // Blinde Flecken: Kursbegriffe, die an viel Genutztes grenzen, aber selbst unberührt sind
    const spots=C.filter(c=>!M.n[c.id]).map(c=>({c,score:neighbors(c.id).reduce((v,n)=>v+(M.n[n.id]||0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,4);
    const ul=$('dp-spots'); ul.replaceChildren();
    if(!spots.length){ const li=document.createElement('li'); li.textContent='Erscheinen, sobald du einige Begriffe genutzt hast.'; ul.append(li); }
    for (const {c} of spots){ const li=document.createElement('li'); const b=document.createElement('button'); b.type='button'; b.textContent=c.label;
      b.onclick=()=>{ $('dp-input').value=`Was hat ${c.label} mit meinen bisherigen Gedanken zu tun?`; $('dp-input').focus(); }; li.append(b, document.createTextNode(' – '+c.def)); ul.append(li); }
  }

  function addMsg(role, text, extra={}){
    const box=document.createElement('div'); box.className='dp-msg '+role;
    const who=document.createElement('span'); who.className='speaker'; who.textContent=role==='user'?'DU':'DENKPARTNER'; box.append(who);
    if (extra.steps && extra.steps.length){ const d=document.createElement('details'); d.className='dp-think'; d.open=true;
      const sm=document.createElement('summary'); sm.textContent='Mein Gedankengang'; d.append(sm);
      const ol=document.createElement('ol'); extra.steps.forEach(st=>{ const li=document.createElement('li'); li.textContent=st; ol.append(li); }); d.append(ol); box.append(d); }
    const body=document.createElement('div'); body.className='dp-body';
    // **fett** sicher darstellen
    String(text).split(/(\*\*[^*]+\*\*)/).forEach(seg=>{ if(/^\*\*[^*]+\*\*$/.test(seg)){ const b=document.createElement('strong'); b.textContent=seg.slice(2,-2); body.append(b);} else body.append(document.createTextNode(seg)); });
    box.append(body);
    if (extra.focus){ const m=document.createElement('div'); m.className='dp-mini-wrap'; drawMap(m,{mini:true,focus:extra.focus}); box.append(m); }
    if (extra.sources && extra.sources.length){ const det=document.createElement('details'); det.className='dp-src'; const sm=document.createElement('summary'); sm.textContent='Kursquellen ('+extra.sources.length+')'; det.append(sm);
      extra.sources.forEach(sr=>{ const p=document.createElement('p'); p.innerHTML=`<code>${esc(sr.id)}</code> <strong>${esc(sr.title)}</strong> · ${esc(sr.location||'')}<br>${esc(String(sr.text||'').slice(0,420))}${String(sr.text||'').length>420?'…':''}`; det.append(p); }); box.append(det); }
    if (extra.note){ const n=document.createElement('span'); n.className='mode-note'; n.textContent=extra.note; box.append(n); }
    $('dp-messages').append(box); $('dp-messages').scrollTop=$('dp-messages').scrollHeight;
  }

  async function send(){
    if (S.pending) return; const inp=$('dp-input'); const text=inp.value.trim(); if(!text) return;
    inp.value=''; addMsg('user',text); S.history.push({role:'user',content:text});
    const a=analyse(text); learn(a);
    S.pending=true; $('dp-send').disabled=true;
    let r, note='Offline-Denkpartner · regelbasiert, quellengebunden · keine Bewertung';
    try{
      if (S.ai){ r=await onlineReply(text,a); note='KI-Denkpartner · Aussagen anhand der Kursquellen prüfen'; }
      else r=offlineReply(text,a);
    }catch(e){ S.ai=false; r=offlineReply(text,a); note='KI nicht erreichbar · Offline-Denkpartner'; }
    addMsg('assistant', r.answer, {steps:r.steps, sources:r.sources, focus:r.focus, note});
    S.history.push({role:'assistant',content:r.answer});
    renderDashboard();
    S.pending=false; $('dp-send').disabled=false; inp.focus();
  }

  function mirror(){
    const p=profile(); if(!M.t){ addMsg('assistant','Ich habe noch nichts von dir gehört, das ich spiegeln könnte. Erzähl mir, was dich am Kursthema gerade beschäftigt.'); return; }
    const top=Object.entries(M.n).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>CI[k].label);
    const dl=id=>DIMS.find(d=>d[0]===id)[1];
    const txt=`So sehe ich dein Denken bisher (eine Hypothese, keine Bewertung – korrigiere mich):\n\n`+
      `• Deine Schwerpunkte: ${top.join(', ')||'noch offen'}.\n`+
      `• Am stärksten zeigst du: ${dl(p.strongest)}. Am seltensten: ${dl(p.weakest)}.\n`+
      `• Höchste sichtbare Denkebene: ${p.topBloom?p.topBloom[1]:'noch nicht erkennbar'}.\n`+
      `• ${Math.round(p.integration*100)}% deiner Begriffe hast du mit anderen verknüpft${p.integration<.5?' – vieles steht noch einzeln':''}.\n`+
      (M.abs?`• In ${M.abs} Beitrag/Beiträgen hast du absolute Formulierungen genutzt.\n`:'')+
      `\nDenkstil: ${p.style}\n\nStimmt das mit deinem eigenen Eindruck überein? Wo liege ich falsch?`;
    addMsg('assistant',txt,{note:'Spiegel · aus Mustern in deinen Formulierungen abgeleitet, nicht aus Inhalten bewertet'});
  }

  function exportMap(){
    const p=profile(); const lines=['Walled Garden · Denkpartner – Meine kognitive Landkarte','Export: '+new Date().toLocaleString('de-DE'),'Hinweis: Hypothesen aus Formulierungsmustern, keine Bewertung.','',
      'Beiträge: '+M.t,'Denkstil: '+p.style,'','Genutzte Begriffe:',...Object.entries(M.n).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`  ${CI[k].label}: ${v}×`),'',
      'Eigene Verbindungen:',...Object.entries(M.e).map(([k,v])=>`  ${k.split('|').map(x=>CI[x].label).join(' ↔ ')} (${v}×)${E.some(e=>[e[0],e[1]].sort().join('|')===k)?'':' – eigene Brücke'}`),'',
      'Argumentationsprofil (Anteil der Beiträge):',...DIMS.map(([k,l])=>`  ${l}: ${Math.round(p.dimRate[k]*100)}%`),'','Gespräch:',...S.history.map(h=>`${h.role==='user'?'Du':'Denkpartner'}: ${h.content}\n`)];
    const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}); const u=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=u; a.download='Walled_Garden_Kognitive_Landkarte.txt'; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000);
  }

  async function checkAI(){
    const st=$('dp-state'); if(!cfg.apiUrl){ st.textContent='Offline-Denkpartner aktiv'; return; }
    try{ const u=new URL(cfg.apiUrl,document.baseURI); const r=await fetch(new URL('health',u.href.replace(/api\/chat\/?$/,'')).href,{cache:'no-store'}); const o=await r.json(); S.ai=!!o.llm_enabled; }catch(e){ S.ai=false; }
    st.textContent=S.ai?'KI-Denkpartner aktiv':'Offline-Denkpartner aktiv';
  }

  window.WGDP={analyse,learn,addMsg,renderDashboard,search,sentenceFrom,concepts:CI,
    ask(q){ addMsg('assistant',q,{note:'Frage zu deiner Hausarbeit'}); S.history.push({role:'assistant',content:q}); const i=$('dp-input'); i.focus(); i.scrollIntoView({behavior:'smooth',block:'center'}); }};
  function init(){
    if(!$('dp-messages')) return;
    const restored=restore();
    $('dp-form').addEventListener('submit',e=>{e.preventDefault();send();});
    $('dp-input').addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();} });
    $('dp-mirror').onclick=mirror; $('dp-export').onclick=exportMap;
    $('dp-reset').onclick=()=>{ if(!confirm('Kognitive Landkarte und Gespräch zurücksetzen?')) return; M=blank(); S.history=[]; S.focus=null; persist(); $('dp-messages').replaceChildren(); greet(false); renderDashboard(); };
    document.querySelectorAll('[data-dp-prompt]').forEach(b=>b.onclick=()=>{ $('dp-input').value=b.dataset.dpPrompt; $('dp-input').focus(); });
    greet(restored && M.t>0); renderDashboard(); checkAI();
  }
  function greet(back){
    addMsg('assistant', back
      ? `Willkommen zurück. Ich erinnere mich an die Struktur deines Denkens (${M.t} Beiträge, ${Object.keys(M.n).length} Begriffe) – nicht an deine Worte. Wo möchtest du weiterdenken?`
      : 'Ich bin dein Denkpartner. Ich gebe dir nicht einfach Antworten, sondern denke mit dir: Ich zeige dir meinen Gedankengang, erkläre mit Karten und stelle dir jeweils eine Frage, die dein Argument weiterbringt.\n\nNebenbei entsteht rechts deine kognitive Landkarte – welche Begriffe du nutzt, wie du sie verknüpfst und wie du argumentierst. Sie ist eine Hypothese, keine Bewertung.\n\nWomit fangen wir an? Eine These, eine Frage oder eine Erfahrung aus deinem Seminar?');
  }
  document.readyState==='loading' ? document.addEventListener('DOMContentLoaded',init) : init();
})();
