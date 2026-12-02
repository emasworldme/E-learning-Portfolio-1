(() => {
  'use strict';
  const docs = Array.isArray(window.KURS_CORPUS) ? window.KURS_CORPUS : [];
  const cfg = window.WG_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const elements = {
    messages: $('messages'), form: $('form'), input: $('message-input'), count: $('input-counter'),
    sourceList: $('source-list'), sourceCount: $('source-count'), matched: $('source-match-count'),
    state: $('connection-state'), modeDesc: $('mode-description'), send: $('send-btn'), steps: $('reasoning-steps')
  };
  const modeInfo = {
    understand: 'Stelle eine Frage und prüfe, was die Kursquellen dazu sagen.',
    reason: 'Stelle eine These auf: Wie kommst du zu deiner Schlussfolgerung?',
    counter: 'Suche eine Gegenposition und überlege, welches Argument stärker trägt.',
    transfer: 'Übertrage eine Theorie auf eine neue Unterrichts- oder Alltagssituation.'
  };
  const modePrompts = {
    understand: ['Wie unterscheiden sich Pädagogik und Andragogik?', 'Welche Rolle spielt selbstgesteuertes Lernen?', 'Was sind kognitive und motivationale Lernfaktoren?'],
    reason: ['Meine These: Erwachsene lernen besser selbstgesteuert, weil …', 'Ich halte diese Unterrichtsmethode für geeignet, weil …', 'Mein Argument zu Motivation lautet: …'],
    counter: ['Ist selbstgesteuertes Lernen wirklich für alle Erwachsenen geeignet?', 'Welche Gegenargumente gibt es zur klassischen Unterrichtsmethode?', 'Ich widerspreche der Aussage, dass Motivation immer ausreicht, weil …'],
    transfer: ['Wie kann ich konstruktivistische Prinzipien in einem Workshop anwenden?', 'Entwirf mit mir eine Lernsituation für ältere Erwachsene.', 'Wie würde ich diese Lerntheorie im Fernunterricht nutzen?']
  };
  // Fachlich redigierte, nachweisbar aus dem enthaltenen Kurskorpus abgeleitete
  // Kurzantworten für den Offline-Modus. Andere Fragen benötigen für echte Synthese
  // einen angebundenen LLM-Dienst; das Offline-System behauptet keine KI-Analyse.
  const offlineCards = [
    {
      id:'ped-andrag', test:q => /paedagogik/.test(q) && /andragogik/.test(q),
      sourceIds:['S0164','S0043','S0044','S0145'],
      answer:'Pädagogik und Andragogik werden im Kurs als unterschiedliche didaktische Orientierungen gegenübergestellt. In der traditionellen Darstellung von Pädagogik entscheidet vor allem die Lehrperson über Lerninhalte, Methoden und Bewertung [S0164].\n\nAndragogik nach Malcolm Knowles betont dagegen, dass erwachsene Lernende Erfahrungen mitbringen, ihr Lernen mitsteuern und den Sinn und die praktische Anwendung des Lernstoffs erkennen möchten [S0043].\n\nEin wichtiger Vorbehalt: Das ist keine strikte Trennung nach Alter. Auch Kinder können selbstgesteuert lernen, und Erwachsene brauchen je nach Situation Anleitung. Das Kurs-Handout beschreibt den Unterschied ausdrücklich als kontextabhängiges Kontinuum [S0044][S0145].\n\nReflexionsfrage: Wann wäre in einem Erwachsenenworkshop gezielte Anleitung sinnvoller als vollständige Selbststeuerung?',
      example:'Beispiel: In einem Workshop zur beruflichen Weiterbildung legt die Lehrperson zunächst einen festen Lernweg fest (traditionell stärker lehrendengesteuert). Eine andragogisch orientierte Variante beginnt mit konkreten beruflichen Problemen der Teilnehmenden und lässt sie Ziele und Lösungswege mitbestimmen [S0043][S0044].\n\nBeide Varianten können sinnvoll sein. Entscheidend ist, welche Vorkenntnisse und Unterstützung die Gruppe benötigt. Welche Variante würdest du für Anfänger:innen wählen, und warum?'
    },
    {
      id:'andrag', test:q => /andragogik/.test(q),
      sourceIds:['S0043','S0044','S0163'],
      answer:'Andragogik bezeichnet nach Malcolm Knowles einen Ansatz, der das Lernen Erwachsener unterstützt. Typische Annahmen sind Selbststeuerung, der Rückgriff auf bisherige Erfahrungen, eine problem- und lebensnahe Orientierung und das Bedürfnis, den Nutzen des Lernens zu verstehen [S0043][S0163].\n\nDidaktisch bedeutet das beispielsweise, berufliche Fallbeispiele gemeinsam zu bearbeiten und Lernziele mit den Teilnehmenden zu planen [S0044]. Das Modell beschreibt jedoch keine Eigenschaften, die ausnahmslos auf alle Erwachsenen zutreffen [S0044].\n\nReflexionsfrage: In welcher Lernsituation könnte diese Orientierung an Grenzen stoßen?',
      example:'Beispiel: Eine Teilnehmerin bringt ein eigenes Problem aus ihrem Berufsalltag mit. Statt einen vorgegebenen Vortrag zu hören, analysiert die Gruppe das Problem und entwickelt gemeinsam Lösungen [S0044].\n\nWelche Voraussetzung müsste die Lehrperson dafür schaffen?'
    },
    {
      id:'selfdirected', test:q => /selbstgesteuert|selbstbestimmt|self.directed|selbststeuer/.test(q),
      sourceIds:['S0049','S0050','S0055'],
      answer:'Selbstgesteuertes Lernen bedeutet, dass Lernende ihren Lernbedarf erkennen, Ziele formulieren, passende Materialien und Strategien auswählen und anschließend ihren Fortschritt prüfen. Das kann selbstständig oder mit Unterstützung erfolgen [S0049].\n\nGerade in der Erwachsenenbildung ist das wichtig, weil Lernende unterschiedliche berufliche Erfahrungen und Ziele mitbringen. Gleichzeitig darf Selbststeuerung nicht vorausgesetzt werden: Wer wenig Zeit, Vorwissen oder Selbstregulationsstrategien hat, benötigt möglicherweise schrittweise Unterstützung [S0050][S0055].\n\nReflexionsfrage: Wie könnte eine Lehrperson Lernende zunächst begleiten und diese Hilfe allmählich verringern?',
      example:'Beispiel: Bei einem Softwarekurs wählen Teilnehmende ein eigenes Lernziel, erhalten anfangs kurze Meilensteine und überprüfen später zunehmend eigenständig ihre Fortschritte. Diese begleitete Selbststeuerung entspricht dem im Handout beschriebenen Unterstützungsbedarf [S0049][S0050].\n\nWo würdest du die erste Hilfestellung einplanen?'
    },
    {
      id:'motivation-cognition', test:q => /kognitiv/.test(q) && /motivat/.test(q),
      sourceIds:['S0007','S0023','S0029','S0031'],
      answer:'Kognitive Faktoren beschreiben Voraussetzungen der Informationsverarbeitung, zum Beispiel das Lösen neuer Probleme, die Verarbeitungsgeschwindigkeit und vorhandenes Fachwissen. Das Kurs-Handout unterscheidet dazu unter anderem fluide und kristalline Intelligenz [S0007].\n\nMotivationale Faktoren beeinflussen dagegen, warum Lernende ein Ziel verfolgen und wie ausdauernd sie daran arbeiten. Sie verändern sich im Erwachsenenalter beispielsweise mit Lebensphase, Rollen und Erwartungen an die eigene Wirksamkeit [S0023][S0029].\n\nDie Dimensionen wirken zusammen: Ein Lernangebot kann fachlich zu einer Person passen, aber wenig sinnvoll erscheinen – oder motivierend sein, jedoch zu viel Zeitdruck erzeugen. Pauschale Aussagen über Altersgruppen sind deshalb vorsichtig zu prüfen [S0031].\n\nReflexionsfrage: Was würdest du in einem Workshop anders planen, wenn eine Person hoch motiviert ist, aber viel Zeit zum Bearbeiten neuer Aufgaben braucht?',
      example:'Beispiel: Eine erfahrene Person kennt viele Lösungswege aus der Praxis, braucht für eine ungewohnte digitale Aufgabe aber etwas mehr Zeit. Eine didaktische Anpassung könnte darin bestehen, Erfahrungswissen aktiv einzubeziehen und künstlichen Zeitdruck zu reduzieren [S0007][S0031].\n\nWie würdest du Lernziel und Arbeitszeit gestalten?'
    },
    {
      id:'constructivism', test:q => /konstruktivism|konstruktivistisch/.test(q),
      sourceIds:['S0041','S0042'],
      answer:'Der Konstruktivismus geht davon aus, dass Lernende Wissen nicht einfach übernehmen, sondern neue Informationen auf Grundlage ihres Vorwissens und ihrer Erfahrungen aktiv einordnen. Deshalb können dieselben Lernangebote für unterschiedliche Menschen verschiedene Bedeutungen haben [S0041].\n\nFür die Lehre folgt daraus: Vorwissen sichtbar machen, eigene Erklärungen anregen und Lernende ihre Deutungen anhand von Beispielen prüfen lassen. Das Handout nennt zugleich Grenzen radikaler konstruktivistischer Positionen [S0042].\n\nReflexionsfrage: Wie könntest du in einer Unterrichtseinheit feststellen, welches Vorwissen die Gruppe bereits besitzt?',
      example:'Beispiel: Vor einer Lerneinheit beschreiben die Teilnehmenden, wie sie bisher ein Problem gelöst haben. Danach diskutieren sie neue Fälle und überarbeiten ihre bisherigen Erklärungen [S0041].\n\nWoran würdest du erkennen, dass sich ihr Verständnis verändert hat?'
    },
    {
      id:'behaviorism', test:q => /behaviorism|behaviourism/.test(q),
      sourceIds:['S0038'],
      answer:'Im Behaviorismus steht beobachtbares Verhalten im Mittelpunkt: Lernen wird über Veränderungen des Verhaltens erklärt, insbesondere durch Reiz-Reaktions-Verknüpfungen und die Folgen von Verstärkung oder Bestrafung. Innere Denkprozesse sind in klassischen behavioristischen Erklärungen nicht der Schwerpunkt [S0038].\n\nFür die Gestaltung einer Übung lässt sich daraus beispielsweise ableiten, dass auf eine beobachtbare Handlung eine zeitnahe Rückmeldung folgt [S0038].\n\nReflexionsfrage: Welcher wichtige Aspekt des Lernens könnte verborgen bleiben, wenn wir nur das beobachtbare Verhalten betrachten?',
      example:'Beispiel: Eine Übung bietet nach einer Antwort direkt eine Rückmeldung. Das macht Verhalten und dessen Folgen sichtbar, erklärt aber nicht automatisch die dahinterliegende Überlegung der lernenden Person [S0038].\n\nWelche Zusatzfrage würdest du stellen, um den Denkweg zu verstehen?'
    },
    {
      id:'reflection', test:q => /reflexion|reflection|so.what|now.what|hausarbeit/.test(q),
      sourceIds:['S0750','S0751','S0752'],
      answer:'Akademische Reflexion ist mehr als eine Nacherzählung. Im bereitgestellten Leitfaden bedeutet „What?“: eine konkrete Situation und Beobachtungen beschreiben; „So What?“: diese Beobachtungen mit geeigneten Begriffen oder Literatur deuten und andere Erklärungen prüfen; „Now What?“: daraus einen begründeten nächsten Handlungsschritt ableiten [S0750].\n\nFür Option 2 werden zwei Perspektiven verlangt: eine eigene Lehrerfahrung und die Teilnahme an einer anderen Seminareinheit. Im abschließenden Teil werden beide Perspektiven zu einem künftigen Handlungsplan verbunden [S0751].\n\nReflexionsfrage: Welches konkrete Ereignis möchtest du untersuchen, und was hast du tatsächlich beobachtet?',
      example:'Kurzes fiktives Beispiel: What? Ich stellte eine Frage und antwortete nach kurzer Pause selbst. So What? Vielleicht war die Denkzeit zu knapp; allerdings könnten auch die Aufgabenstellung oder die Gruppensituation eine Rolle gespielt haben. Now What? In der nächsten Einheit plane ich eine Minute zum Nachdenken ein und prüfe, ob mehr eigenständige Beiträge mit Begründungen entstehen [S0750][S0751].\n\nWelche Beobachtung in deinem eigenen Beispiel würdest du zusätzlich benötigen?'
    }
  ];
  const sourceById = new Map(docs.map(d => [d.id,d]));
  const shortReply = /^(ja|ja gerne|gerne|okay|ok|klar|bitte|weiter|yes|gut|nein|no|warum|wieso|ein beispiel|kannst du ein beispiel geben|erkläre genauer)[.!? ]*$/i;
  function cardFor(question) {const q=fold(question);return offlineCards.find(card=>card.test(q)) || null;}
  function cardSources(card) {return card.sourceIds.map(id=>sourceById.get(id)).filter(Boolean);}
  const stop = new Set('der die das den dem des ein eine einer einem eines und oder ist sind für mit von vom im in zu zum zur auf aus bei als auch was wie welche welcher welchen ich du sie es wir ihr uns dass diese dieser diesem dieses nicht aber bitte meine mein deine dein eine können könnte würde werden haben hat wenn dann einem kurs jena bitte erkläre warum welche unterschied'.split(' '));
  const fold = (s) => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  function tokens(s) {
    return (fold(s).match(/[a-z0-9]{3,}/g) || []).map(t => t.length > 7 ? t.replace(/(ungen|heiten|keiten|ischer|ischen|liche|lichen|enden|ende|ung|heit|keit|en|ern|er|es|e|s)$/, '') : t).filter(t => t.length > 2 && !stop.has(t));
  }
  const termFreq = docs.map(d => {
    const freq = Object.create(null);
    for (const t of tokens(`${d.title} ${d.title} ${d.text}`)) freq[t] = (freq[t] || 0) + 1;
    return freq;
  });
  const df = Object.create(null);
  for (const freq of termFreq) for (const term of Object.keys(freq)) df[term] = (df[term] || 0) + 1;
  function search(q, limit = 4) {
    const terms = [...new Set(tokens(q))];
    if (!terms.length) return [];
    return docs.map((doc, i) => {
      const hits = terms.filter(t => termFreq[i][t]);
      if (!hits.length) return null;
      let score = hits.reduce((v, t) => v + (1 + Math.log(1 + termFreq[i][t])) * Math.log(1 + (docs.length + 1) / (1 + df[t])), 0);
      const titleTerms = new Set(tokens(doc.title));
      score += hits.filter(t => titleTerms.has(t)).length * 2;
      score *= Math.min(1.2, 0.85 + hits.length / terms.length);
      return {doc, score};
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, limit).map(x => x.doc);
  }

  const session = {mode:'understand', history:[], turns:0, modeTurns:{}, selected:[], aiAvailable:false, pending:false, initialTopic:'', lastTopic:'', onlineError:false};
  const stripIds = t => String(t).replace(/\n\nReflexionsfrage: /g,'\n\n').replace(/\s*(\[S\d{4}\])+/g,'').replace(/[ \t]+([.,;:!?])/g,'$1');
  function addMessage(text, role, sources = [], note = '') {
    if (role !== 'user') text = stripIds(text);
    const item = document.createElement('article'); item.className = `msg ${role}`;
    const speaker = document.createElement('div'); speaker.className = 'speaker'; speaker.textContent = role === 'user' ? 'DU' : 'WALLED GARDEN';
    const body = document.createElement('div'); body.className = 'msg-body'; body.textContent = text;
    item.append(speaker, body);
    if (cfg.showSourceHint && sources.length && role !== 'user') {
      const d=document.createElement('details'); d.className='src-hint'; const sm=document.createElement('summary'); sm.textContent='Woher weiß ich das?'; d.append(sm);
      const ul=document.createElement('ul'); [...new Set(sources.map(x=>x.title))].forEach(t=>{const li=document.createElement('li');li.textContent=t;ul.append(li);}); d.append(ul); item.append(d);
    }
    if (note && cfg.showModeNote) { const n = document.createElement('div'); n.className = 'mode-note'; n.textContent = note; item.append(n); }
    elements.messages.append(item); elements.messages.scrollTop = elements.messages.scrollHeight;
    session.history.push({role, content: text});
    return item;
  }
  function typing(on){ let n=document.getElementById('typing'); if(on&&!n){ n=document.createElement('div'); n.id='typing'; n.className='msg assistant typing'; n.innerHTML='<div class="speaker">WALLED GARDEN</div><div class="msg-body"><span></span><span></span><span></span></div>'; elements.messages.append(n); elements.messages.scrollTop=elements.messages.scrollHeight; } if(!on&&n) n.remove(); }
  function showSources(sources) {
    session.selected = sources;
    if (!cfg.showSourcePanel) return;
    elements.matched.textContent = `${sources.length} Fundstelle${sources.length === 1 ? '' : 'n'}`;
    elements.sourceList.replaceChildren();
    if (!sources.length) {
      const p = document.createElement('p'); p.className = 'empty-sources'; p.textContent = 'Im ausgewählten Kurskorpus wurden zu dieser Eingabe keine passenden Textstellen gefunden. Versuche einen präziseren Fachbegriff.'; elements.sourceList.append(p); return;
    }
    for (const source of sources) {
      const section = document.createElement('section'); section.className = 'source-card'; section.id = `source-${source.id}`;
      const header = document.createElement('header'); const title = document.createElement('strong'); title.textContent = source.title;
      const id = document.createElement('code'); id.textContent = source.id; header.append(title,id);
      const location = document.createElement('p'); location.className = 'location'; location.textContent = source.location || 'Fundstelle';
      const details = document.createElement('details'); const summary = document.createElement('summary'); summary.textContent = 'Quellenabschnitt ansehen';
      const excerpt = document.createElement('p'); excerpt.className = 'extract'; excerpt.textContent = source.text || source.excerpt || 'Im lokalen Paket nicht vorhanden.';
      details.append(summary, excerpt); section.append(header, location, details); elements.sourceList.append(section);
    }
  }
  function updateSteps() {
    const progress = Math.min(4, Math.max(0, session.modeTurns.reason || 0) + (session.modeTurns.counter || 0) + (session.modeTurns.transfer || 0));
    [...elements.steps.children].forEach((li, i) => {li.className = i < progress ? 'done' : i === progress ? 'current' : '';});
  }
  function offlineDialogue(msg, sources, topicalQuestion) {
    const card = cardFor(topicalQuestion);
    const isShort = shortReply.test(msg.trim());
    if (card) {
      if (isShort) {
        const no = /^(nein|no)/i.test(msg.trim());
        return {answer:no ? `Verstanden. Dann betrachten wir die Grenze des Modells:\n\n${card.example}` : card.example,
          sources:cardSources(card),note:'Fachlich redigierte, quellenbasierte Offline-Hilfe · kein LLM'};
      }
      if (msg.trim() !== topicalQuestion.trim()) {
        const normalized = fold(msg);
        if (card.id === 'ped-andrag' && /erfahr|selbst|praxis/.test(normalized)) {
          return {answer:'Deine Begründung verweist auf Erfahrung, Selbststeuerung oder Praxisbezug. Genau diese Aspekte gehören zu Knowles’ andragogischen Annahmen [S0043].\n\nGleichzeitig bedeutet das nicht, dass jede erwachsene Person immer selbstständig lernen kann oder möchte: Das Handout ordnet den Unterschied als kontextabhängig ein [S0044].\n\nWie würdest du deine These für eine Gruppe präzisieren, die wenig Vorwissen mitbringt?',
            sources:cardSources(card),note:'Quellenbasierter Offline-Impuls · keine semantische KI-Bewertung der persönlichen Begründung'};
        }
        const hasReason = /\b(weil|denn|da|begründ|meine these|ich denke|ich glaube)\b/i.test(msg);
        return {answer:(hasReason ? 'Du hast eine Begründung formuliert. Um sie fachlich zu prüfen, hilft folgender Bezug aus den Kursquellen:\n\n' : 'Hier ist ein konkreter fachlicher Bezug zu unserem Thema:\n\n') +
          card.answer.replace(/\n\nReflexionsfrage:[\s\S]*$/,'') +
          '\n\nWelche Beobachtung oder welches Gegenbeispiel würde deine Aussage stützen oder einschränken?',
          sources:cardSources(card),note:'Fachlich redigierte, quellenbasierte Offline-Hilfe · keine individuelle KI-Bewertung'};
      }
      return {answer:card.answer,sources:cardSources(card),note:'Fachlich redigierte, quellenbasierte Offline-Antwort · kein LLM'};
    }
    if (!sources.length) return {answer:'Für diese Frage liegt mir im freigegebenen Kursmaterial keine ausreichend passende Textstelle vor. Bitte nenne einen genaueren Fachbegriff oder frage die Lehrperson.',sources:[],note:'Offline · keine nicht belegte Behauptung'};
    // Offline ohne KI: keine echte Umformulierung möglich – daher ehrlich, kurz und gesprächig.
    const terms = new Set(tokens(topicalQuestion));
    const pool = [...search(topicalQuestion,12).filter(d=>d.kind==='concept'), ...sources];
    const best = [...new Map(pool.map(d=>[d.id,d])).values()].slice(0,2).map(source => {
      const parts = String(source.text || '').replace(/\s+/g,' ').replace(/^[•\-–\s]+/,'').split(/(?<=[.!?])\s+/);
      return parts.map(x=>({x:x.replace(/^[•\-–\s]+/,''),sc:tokens(x).filter(t=>terms.has(t)).length})).filter(o=>o.x.length>45&&o.x.length<260&&!/\?$/.test(o.x)&&!/^(Beschreiben|Erl\u00e4utern|Diskutieren|Analysieren|Nennen) Sie/.test(o.x)).map(o=>({...o,x:o.x.replace(/([a-z\u00e4\u00f6\u00fc])([A-Z\u00c4\u00d6\u00dc])/g,'$1: $2')})).sort((p,q)=>q.sc-p.sc)[0]?.x;
    }).filter(Boolean);
    if (!best.length) return {answer:'Hm, dazu finde ich in unseren Kursmaterialien gerade nichts Passendes. Magst du es mit einem anderen Begriff versuchen?',sources:[],note:''};
    return {answer:'Ich bin gerade im Offline-Modus und kann nicht frei formulieren – aber das hier aus unserem Kursmaterial trifft deine Frage am besten:\n\n'+best.map(x=>'„'+x+'“').join('\n\n')+'\n\nWenn der KI-Dienst wieder verbunden ist, erkläre ich es dir gern in eigenen Worten.',
      sources:sources.slice(0,2),note:''};
  }
  function setConnection(online, errorText='') {
    session.aiAvailable = online;
    elements.state.textContent = online ? 'Online · antwortet aus den Kursmaterialien' : errorText ? `Offline-Antworten · ${errorText}` : 'Offline · eingeschränkte Antworten';
  }
  async function pingBackend() {
    if (!cfg.apiUrl) {setConnection(false);return;}
    try {
      const u = new URL(cfg.apiUrl, document.baseURI);
      const url = new URL('health', u.href.replace(/api\/chat\/?$/, ''));
      const response = await fetch(url.href, {method:'GET',cache:'no-store'});
      if (!response.ok) throw new Error('health');
      const obj = await response.json(); setConnection(Boolean(obj.llm_enabled), obj.llm_enabled ? '' : 'KI noch nicht konfiguriert');
    } catch {setConnection(false,'Verbindung nicht verfügbar');}
  }
  function showIntro() {
    addMessage('Hey! 👋 Frag mich einfach alles zu unserem Kurs – zu Andragogik, Motivation, Lerntheorien, Fernbildung oder deiner Reflexionsarbeit. Ich antworte dir direkt und in eigenen Worten, und zwar nur auf Basis unserer Kursmaterialien. Wenn dort etwas nicht steht, sage ich dir das ehrlich.','assistant');
  }
  function selectMode(mode) {
    if (!modeInfo[mode]) return;
    session.mode = mode;
    document.querySelectorAll('[data-mode]').forEach(btn => {const a = btn.dataset.mode === mode; btn.classList.toggle('active', a); btn.setAttribute('aria-pressed', String(a));});
    elements.modeDesc.textContent = modeInfo[mode];
    const bar = $('prompt-bar'); bar.replaceChildren();
    for (const p of modePrompts[mode]) {
      const b=document.createElement('button');b.type='button';b.textContent=p;b.onclick=()=>{elements.input.value=p;inputChanged();elements.input.focus();};bar.append(b);
    }
    elements.input.placeholder = mode === 'understand' ? 'Welche Frage möchtest du untersuchen?' : mode === 'reason' ? 'Meine These … Ich begründe sie damit, dass …' : mode === 'counter' ? 'Dagegen könnte man einwenden, dass …' : 'In diesem Kurs-/Praxisfall würde ich …, weil …';
  }
  function inputChanged() {elements.count.textContent=`${elements.input.value.length} / 2500`;}
  async function send() {
    if(session.pending) return;
    const msg=elements.input.value.trim();if (!msg) return;
    elements.input.value='';inputChanged();
    if (!session.initialTopic) session.initialTopic = msg;
    const isDiscussionFollowup = !shortReply.test(msg) && Boolean(session.lastTopic) &&
      Boolean(cardFor(session.lastTopic)) && !cardFor(msg) &&
      /^(ich |meine |weil |denn |das |erwachsene |lehrende |meiner meinung|beispiel|in meinem )/i.test(msg) && msg.length < 450;
    if (!shortReply.test(msg) && !isDiscussionFollowup) session.lastTopic = msg;
    const topicalQuestion = (shortReply.test(msg) || isDiscussionFollowup) ? (session.lastTopic || session.initialTopic) : msg;
    const prior = session.history.slice(-10);
    addMessage(msg,'user');session.turns++;session.modeTurns[session.mode]=(session.modeTurns[session.mode]||0)+1;updateSteps();
    session.pending=true;elements.send.disabled=true;typing(true);
    const sourceQuery = topicalQuestion.slice(0,500);
    let sources=search(sourceQuery,4);
    const matchedCard = cardFor(topicalQuestion);
    if (!session.aiAvailable && matchedCard) sources = cardSources(matchedCard);
    showSources(sources);
    try {
      if(session.aiAvailable) {
        // Do not submit the just-added user message twice in history.
        const result = await onlineDialogueWithHistory(msg, prior); typing(false);
        sources = result.sources;
        showSources(sources);
        addMessage(result.answer,'assistant',sources,'KI-gestützter Dialog · akademische Aussagen anhand der Quellen prüfen');
      } else {
        const local=offlineDialogue(msg,sources,topicalQuestion);
        showSources(local.sources);
        addMessage(local.answer,'assistant',local.sources,local.note);
      }
    } catch(err) {
      setConnection(false,'KI vorübergehend nicht erreichbar');
      const local=offlineDialogue(msg,sources,topicalQuestion);
      showSources(local.sources);
      addMessage('Der KI-Dienst ist momentan nicht erreichbar. Ich nutze nun die verfügbare Offline-Hilfe.\n\n'+local.answer,'assistant',local.sources,local.note);
    } finally{typing(false);session.pending=false;elements.send.disabled=false;elements.input.focus();}
  }
  async function onlineDialogueWithHistory(msg, prior) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Number(cfg.requestTimeoutMs) || 30000);
    try {
      const response = await fetch(cfg.apiUrl, {method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({message:msg,mode:session.mode,history:prior})});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if(!result.answer || !Array.isArray(result.sources)) throw new Error('Antwortformat');
      return result;
    } finally{clearTimeout(timer);}
  }
  function reset() {
    if(session.pending) return;
    session.history=[];session.turns=0;session.modeTurns={};session.initialTopic='';session.lastTopic='';session.selected=[];
    elements.messages.replaceChildren();showSources([]);updateSteps();showIntro();elements.input.focus();
  }
  function exportSession() {
    const lines=['Walled Garden — Lerndialog','Export: '+new Date().toLocaleString('de-DE'),'Hinweis: keine automatische Bewertung',''];
    for (const item of session.history) lines.push(`${item.role==='user'?'Lernende:r':'Walled Garden'}:\n${item.content}\n`);
    if(session.selected.length) lines.push('Zuletzt angezeigte Quellen:\n'+session.selected.map(s=>`[${s.id}] ${s.title} — ${s.location}`).join('\n'));
    const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Walled_Garden_Lerndialog.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  let scormAPI=null;
  function scormInit(){try{let w=window;for(let i=0;i<12;i++){if(w.API&&typeof w.API.LMSInitialize==='function'){scormAPI=w.API;scormAPI.LMSInitialize('');return;}if(w.parent===w)break;w=w.parent;}}catch(e){}}
  function scormComplete(){if(!scormAPI){alert('Im Browser ist keine SCORM-LMS-Schnittstelle verfügbar. Du kannst deinen Dialog dennoch exportieren.');return;}try{if(scormAPI.LMSSetValue('cmi.core.lesson_status','completed')==='false')throw Error('SetValue');if(scormAPI.LMSCommit('')==='false')throw Error('Commit');$('complete-btn').textContent='Lerneinheit als bearbeitet markiert';$('complete-btn').disabled=true;}catch(e){alert('SCORM-Status konnte nicht gespeichert werden.');}}
  window.addEventListener('pagehide',()=>{if(scormAPI){try{scormAPI.LMSCommit('');scormAPI.LMSFinish('');}catch(e){}}});
  elements.form.addEventListener('submit',e=>{e.preventDefault();send();});
  elements.input.addEventListener('input',inputChanged);
  elements.input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send();}});
  document.querySelectorAll('[data-mode]').forEach(btn=>btn.addEventListener('click',()=>selectMode(btn.dataset.mode)));
  $('reset-btn').addEventListener('click',reset);$('export-btn').addEventListener('click',exportSession);$('complete-btn').addEventListener('click',scormComplete);
  elements.sourceCount.textContent=`${docs.length} Textabschnitte · ${new Set(docs.map(x=>x.title)).size} Quellentitel`;
  scormInit();selectMode('understand');updateSteps();showIntro();pingBackend();
})();
