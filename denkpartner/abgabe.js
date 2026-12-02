/* Walled Garden · Tutorial (geführte Tour) und Abgabe per E-Mail */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const MAIL = 'amine.merve.ercan@uni-jena.de';
  const TOUR_KEY = 'wg_tour_seen';

  /* ---------- Geführte Tour ---------- */
  const STEPS = [
    ['denkpartner','Denkpartner','Hier denkst du laut mit einem sokratischen Gesprächspartner. Schreibe eine These („Ich denke …, weil …“), eine Frage oder eine Erfahrung. Unter „Mein Gedankengang“ siehst du, wie er deinen Beitrag liest.'],
    ['dp-radar','Dein Argumentationsprofil','Das Radar zeigt, wie oft deine Beiträge Position, Begründung, Belege, Beispiele, Gegenperspektive und Differenzierung enthalten. Rot markiert ist deine Wachstumskante.'],
    ['dp-map','Kognitive Landkarte','Alle Kursbegriffe in sechs Bereichen. Gefüllt = von dir genutzt, Linien = deine Verbindungen. Ein Klick auf einen Begriff formuliert eine Frage dazu. Mit „🪞 Spiegel“ beschreibt der Denkpartner dein Denken.'],
    ['schreibwerkstatt','Schreibwerkstatt','Schreibe deine Hausarbeit Kapitel für Kapitel. Rechts stehen die Anforderungen des Leitfadens. „Entwurf prüfen & besprechen“ zeigt, was sichtbar ist, und der Denkpartner fragt bei Lücken nach.'],
    ['abgabe','Abgabe','Wenn du fertig bist: Matrikelnummer eintragen, bestätigen, Datei erzeugen und die vorbereitete E-Mail mit der Datei als Anhang an die Dozentin senden.']
  ];
  let idx=-1, box=null;
  function show(i){
    document.querySelectorAll('.tour-hl').forEach(n=>n.classList.remove('tour-hl'));
    if(i<0||i>=STEPS.length){ box&&box.remove(); box=null; idx=-1; try{localStorage.setItem(TOUR_KEY,'1');}catch(e){} return; }
    idx=i; const [id,title,text]=STEPS[i]; const el=$(id); if(!el) return show(i+1);
    el.classList.add('tour-hl'); el.scrollIntoView({behavior:'smooth',block: el.offsetHeight>window.innerHeight*.8?'start':'center'});
    if(!box){ box=document.createElement('div'); box.className='tour-box'; box.setAttribute('role','dialog'); box.setAttribute('aria-live','polite'); document.body.append(box);
      box.addEventListener('keydown',e=>{ if(e.key==='Escape') show(-1); }); }
    box.innerHTML=`<span class="tour-n">Schritt ${i+1} von ${STEPS.length}</span><h3>${esc(title)}</h3><p>${esc(text)}</p>
      <div class="tour-btns"><button type="button" class="quiet" data-t="end">Tour beenden</button><span>${i?'<button type="button" class="quiet" data-t="prev">Zurück</button>':''}<button type="button" class="primary-action" data-t="next">${i===STEPS.length-1?'Los geht’s':'Weiter'}</button></span></div>`;
    box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>show(b.dataset.t==='end'?-1:b.dataset.t==='prev'?idx-1:idx+1));
    box.querySelector('[data-t="next"]').focus({preventScroll:true});
  }

  /* ---------- Abgabe ---------- */
  function validMatrikel(){ const v=$('sub-matrikel').value.trim(); const ok=/^\d{5,10}$/.test(v);
    $('sub-matrikel-msg').textContent = !v ? 'Nur Ziffern (5–10 Stellen).' : ok ? '✓ Format gültig' : 'Bitte nur Ziffern, 5–10 Stellen.';
    $('sub-matrikel-msg').className='small '+(v&&!ok?'sub-err':''); return ok?v:null; }
  const para = t => String(t||'').split(/\n{2,}|\n/).map(x=>x.trim()).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('');
  function buildDoc(matrikel, title, sw){
    const d=sw.drafts(); const date=new Date().toLocaleDateString('de-DE');
    const refs=String(d.refs||'').split(/\n+/).map(x=>x.trim()).filter(Boolean).map(x=>`<p class="ref">${esc(x)}</p>`).join('');
    const body=sw.chapters.map(c=>`<h1>${esc(c.title.replace(' · ',': '))}</h1>${para(d[c.id])||'<p><i>(nicht ausgefüllt)</i></p>'}`).join('');
    return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>@page{size:21cm 29.7cm;margin:2.54cm}body{font-family:"Times New Roman";font-size:12pt;line-height:150%}p{margin:0 0 6pt;text-align:justify}h1{font-size:14pt;margin:18pt 0 8pt}.ref{padding-left:1.27cm;text-indent:-1.27cm}.cover{text-align:center;page-break-after:always}.cover p{text-align:center}</style></head><body>
<div class="cover"><p>&nbsp;</p><p>Friedrich-Schiller-Universität Jena</p><p>Emotionale, kognitive und affektive Bereiche der Erwachsenenbildung · SoSe 2026</p><p>&nbsp;</p><p><b style="font-size:16pt">${esc(title)}</b></p><p>Reflexive Hausarbeit – Option 2: Eine eigene Lehrerfahrung reflektieren</p><p>&nbsp;</p><p>Matrikelnummer: ${esc(matrikel)}</p><p>Abgabedatum: ${esc(date)}</p><p>Dozentin: Amine Merve Ercan</p></div>
${body}<h1 style="page-break-before:always">Literaturverzeichnis</h1>${refs||'<p><i>(nicht ausgefüllt)</i></p>'}</body></html>`;
  }
  function submit(){
    const sw=window.WGSW; const st=$('sub-status');
    const m=validMatrikel(); if(!m){ st.textContent='Bitte eine gültige Matrikelnummer eingeben.'; $('sub-matrikel').focus(); return; }
    if(!$('sub-confirm').checked){ st.textContent='Bitte die Erklärung bestätigen.'; $('sub-confirm').focus(); return; }
    if(!sw){ st.textContent='Schreibwerkstatt nicht geladen.'; return; }
    const r=sw.analyse(); if(!r.words){ st.textContent='Es ist noch kein Text vorhanden.'; return; }
    const open=Object.values(r.items).filter(i=>i.status!=='ok').length;
    if(open && !confirm(`${open} Anforderungen sind im Text noch nicht sichtbar erkannt (geschätzt ${r.pagesEst.toFixed(1)} von 10 Seiten).\n\nTrotzdem abgeben?`)) { st.textContent='Abgabe abgebrochen – du kannst weiter überarbeiten.'; return; }
    const title=$('sub-title-input').value.trim()||sw.topic()||'Reflexive Hausarbeit – Option 2';
    const fname=`Hausarbeit_Option2_${m}.doc`;
    const blob=new Blob(['﻿',buildDoc(m,title,sw)],{type:'application/msword'});
    const u=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=u; a.download=fname; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000);
    const subject=`Hausarbeit Option 2 – Matrikelnr. ${m}`;
    const text=`Sehr geehrte Frau Ercan,\n\nhiermit reiche ich meine reflexive Hausarbeit (Option 2) ein.\n\nMatrikelnummer: ${m}\nTitel: ${title}\nUmfang: ca. ${r.words} Wörter (≈ ${r.pagesEst.toFixed(1)} Seiten inkl. Titelblatt und Literaturverzeichnis)\nDatei im Anhang: ${fname}\n\nIch versichere, die Arbeit selbstständig verfasst und alle Quellen nach APA 7 angegeben zu haben.\n\nMit freundlichen Grüßen`;
    setTimeout(()=>{ window.location.href=`mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`; },600);
    st.innerHTML=`✓ <b>${esc(fname)}</b> wurde heruntergeladen und die E-Mail geöffnet. <b>Wichtig: Datei an die E-Mail anhängen und absenden.</b>`;
    try{ let w=window,api=null; for(let i=0;i<12;i++){ if(w.API){api=w.API;break;} if(w.parent===w)break; w=w.parent; } if(api){ api.LMSSetValue('cmi.core.lesson_status','completed'); api.LMSCommit(''); } }catch(e){}
  }
  function summary(){ const sw=window.WGSW; if(!sw) return; const r=sw.analyse(); const done=Object.values(r.items).filter(i=>i.status==='ok').length;
    $('sub-summary').innerHTML=`<p class="small"><b>Aktueller Stand:</b> ${r.words} Wörter · ≈ ${r.pagesEst.toFixed(1)}/10 Seiten · ${done}/${Object.keys(r.items).length} Anforderungen sichtbar · ${r.cites.length} Literaturverweise</p>`; }

  function init(){
    $('tut-start')?.addEventListener('click',()=>show(0));
    $('sub-matrikel')?.addEventListener('input',e=>{ e.target.value=e.target.value.replace(/\D/g,''); validMatrikel(); });
    $('sub-send')?.addEventListener('click',submit);
    $('sw-check')?.addEventListener('click',()=>setTimeout(summary,50)); summary();
    let seen=false; try{ seen=!!localStorage.getItem(TOUR_KEY); }catch(e){}
    if(!seen) setTimeout(()=>show(0),700);
  }
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
