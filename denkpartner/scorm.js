/* SCORM 1.2: Initialisierung, Status, Abschluss – vor denkpartner.js laden */
(() => {
  let api=null;
  try{let w=window;for(let i=0;i<12;i++){if(w.API&&typeof w.API.LMSInitialize==='function'){api=w.API;break;}if(w.parent===w)break;w=w.parent;}}catch(e){}
  if(api){try{api.LMSInitialize('');const st=api.LMSGetValue('cmi.core.lesson_status');if(!st||st==='not attempted')api.LMSSetValue('cmi.core.lesson_status','incomplete');api.LMSCommit('');}catch(e){}}
  const n=(window.KURS_CORPUS||[]).length, b=document.getElementById('source-count'); if(b) b.textContent=n+' Kursquellen';
  const btn=document.getElementById('complete-btn');
  if(btn) btn.onclick=()=>{ if(!api){alert('Keine SCORM-LMS-Schnittstelle gefunden. Du kannst deine Landkarte trotzdem exportieren.');return;}
    try{api.LMSSetValue('cmi.core.lesson_status','completed');api.LMSCommit('');btn.textContent='Als bearbeitet markiert';btn.disabled=true;}catch(e){alert('Status konnte nicht gespeichert werden.');} };
  window.addEventListener('pagehide',()=>{if(api){try{api.LMSCommit('');api.LMSFinish('');}catch(e){}}});
})();
