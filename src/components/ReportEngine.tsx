// src/components/ReportEngine.js
import { renderFaladesh } from "../lib/faladeshTemplate.js";

// mountReport(containerId, data) -> renders full calculation + narrative
export function mountReport(containerId, data){
  const cont = document.getElementById(containerId);
  if(!cont) return;
  // pick language from UI if available, else default 'hi'
  const langSelect = document.getElementById('lang');
  const lang = langSelect ? (langSelect.value === 'en' ? 'en' : 'hi') : 'hi';

  fetch('/public/i18n/' + (lang === 'en' ? 'en' : 'hi') + '.json')
    .then(r => r.json())
    .then(i18n => {
      const rep = i18n.report;
      const date = data.dateStr;
      const mulank = data.mulank;
      const bhagyank = data.bhagyank;
      const a = data.a;
      const b = data.b;

      const calcHtml = `
      <div class="calc">
        <div class="line"><b>${rep.calcNameBlock.replace('{{NAME}}', a.name)}</b></div>
        <div class="line">${a.letters} = ${a.nums} = ${a.sum} → <b>${a.dr}</b></div>
        <div class="line">मोबांक = ${a.digits} → <b>${a.mobank}</b></div>
        <div class="line">योगांक = ${a.digits.split('').join(' + ')} = ${a.yogank}</div>
        <hr style="border:none;border-top:1px dashed #e0cfa8;margin:10px 0" />
        <div class="line"><b>${rep.calcNameBlock.replace('{{NAME}}', b.name)}</b></div>
        <div class="line">${b.letters} = ${b.nums} = ${b.sum} → <b>${b.dr}</b></div>
        <div class="line">मोबांक = ${b.digits} → <b>${b.mobank}</b></div>
        <div class="line">योगांक = ${b.digits.split('').join(' + ')} = ${b.yogank}</div>
        <div class="line">संयुक्तांक = ${a.mobank} & ${b.mobank} ⇒ <b>${String(a.mobank)}${String(b.mobank)}</b></div>
      </div>`;

      // narrative template (string) from i18n
      let narrativeT = rep.narrative || "";
      narrativeT = narrativeT
        .replace(/\{\{A_NAME\}\}/g, a.name)
        .replace(/\{\{B_NAME\}\}/g, b.name)
        .replace(/\{\{A_MOBANK\}\}/g, a.mobank)
        .replace(/\{\{A_YOGANK\}\}/g, a.yogank)
        .replace(/\{\{B_NAAMANK\}\}/g, b.dr)
        .replace(/\{\{B_YOGANK\}\}/g, b.yogank);

      cont.innerHTML = `
        <h2>${rep.title || '🔱 सिनांक न्याय फलादेश'}</h2>
        <div class="dateline">${(rep.dateLine||'').replace('{{date}}', date).replace('{{mulank}}', mulank).replace('{{bhagyank}}', bhagyank)}</div>
        <p class="defs">${rep.defs || ''}</p>
        ${calcHtml}
        <div class="ring">🔱 Harmony Ring = <b>${data.ring}%</b></div>
        <div class="narrative">${narrativeT}</div>
        <p class="bhavarth">${rep.bhavarth || ''}</p>
      `;
    })
    .catch(err => { console.error(err); cont.innerHTML = "<div>नैरेटिव लोड में त्रुटि।</div>"; });
}
