
import React, { useEffect, useState } from 'react'
import { mobank, yogank, sanyuktank, naamank, naamankBreakdown, harmonyRing } from '../lib/core'

const i18n = {
  hi: { s1:'Section 1 — भाषा + संबंध', lang:'भाषा', rel:'संबंध', 
        s2:'Section 2 — दोनों के नाम व मोबाइल', name:'नाम', mobile:'मोबाइल',
        isd:'ISD', showSummary:'सारांश रिपोर्ट दिखाएँ', s3:'Section 3 — सिनांक रिपोर्ट', small:'✨ स्मॉल रिपोर्ट (सार)',
        largeBtn:'🌟 लार्ज रिपोर्ट देखें', defs:'परिभाषाएँ', remedies:'Section 4 — Remedies & ZIP Kit', notes:'कमेंट / नोट्स', submit:'सबमिट',
        def_m:'• मोबांक: मोबाइल नंबर का अंतिम गैर-शून्य अंक।',
        def_y:'• योगांक: मोबाइल के अंकों का योग, 1–9 तक डिजिटल रूट।',
        def_n:'• नामांक: नाम के अक्षरों का योग (A1..I9), 1–9 तक।',
        def_s:'• संयुक्तांक: मोबांक + योगांक का संयोजन (जोड़ नहीं, साथ-साथ)।',
        small_preamble:(rel:string)=>`यह संक्षिप्त सारांश ${rel} संदर्भ में तैयार किया गया है।`,
        hint_mobile_len:(len:number)=>`कृपया ${len} अंकों का मोबाइल दर्ज करें।`, 
        a_label:'A', b_label:'B', large_title:'लार्ज फलादेश',
        mob_calc:'मोबांक गणना', yog_calc:'योगांक गणना', sny_calc:'संयुक्तांक गणना', name_calc_title:'नामांक गणना' },
  en: { s1:'Section 1 — Language & Relation', lang:'Language', rel:'Relation', 
        s2:'Section 2 — Names & Mobiles', name:'Name', mobile:'Mobile',
        isd:'ISD', showSummary:'Show Summary Report', s3:'Section 3 — Sinaank Report', small:'✨ Small Report (Summary)',
        largeBtn:'🌟 View Large Report', defs:'Definitions', remedies:'Section 4 — Remedies & ZIP Kit', notes:'Comment / Notes', submit:'Submit',
        def_m:'• Mobank: Last non-zero digit of the mobile number.',
        def_y:'• Yogank: Digital root (1–9) of all digits in the mobile number.',
        def_n:'• Naamank: Sum of letters (A1..I9), reduced to 1–9.',
        def_s:'• Sanyuktank: Concatenation of Mobank + Yogank (not addition).',
        small_preamble:(rel:string)=>`This concise summary is prepared for the ${rel} context.`,
        hint_mobile_len:(len:number)=>`Please enter a ${len}-digit mobile number.`, 
        a_label:'A', b_label:'B', large_title:'Large Narrative',
        mob_calc:'Mobank Calculation', yog_calc:'Yogank Calculation', sny_calc:'Sanyuktank Calculation', name_calc_title:'Naamank Calculation' }
} as const;

const REL = {
  hi:['पति–पत्नी','मित्र','सहकर्मी','परिवार','व्यापार भागीदार','गुरु–शिष्य','भाई–बहन','माता–पुत्र/पुत्री','पिता–पुत्र/पुत्री'],
  en:['Spouses','Friends','Colleagues','Family','Business Partners','Mentor–Student','Siblings','Mother–Child','Father–Child']
} as const;

const ISD = [
  {code:'+91', country:'IN', len:10}, {code:'+1', country:'US', len:10}, {code:'+44', country:'GB', len:10},
  {code:'+61', country:'AU', len:9},  {code:'+81', country:'JP', len:10}, {code:'+82', country:'KR', len:10},
  {code:'+86', country:'CN', len:11}, {code:'+971', country:'AE', len:9}, {code:'+974', country:'QA', len:8},
  {code:'+966', country:'SA', len:9}, {code:'+49', country:'DE', len:11}, {code:'+39', country:'IT', len:10},
  {code:'+34', country:'ES', len:9},  {code:'+33', country:'FR', len:9}, {code:'+31', country:'NL', len:9},
  {code:'+65', country:'SG', len:8},  {code:'+60', country:'MY', len:9}, {code:'+62', country:'ID', len:11},
  {code:'+880', country:'BD', len:10}, {code:'+92', country:'PK', len:10}
] as const;

function label(item:{code:string,country:string}){ return `${item.code} ${item.country}` }

export default function Flow(){
  const [lang, setLang] = useState<'hi'|'en'>('hi')
  const [rel, setRel] = useState(REL.hi[0])
  const T = i18n[lang]
  const relOptions = lang==='hi' ? REL.hi : REL.en

  // demo prefill
  const [nameA, setNameA] = useState('SAMAR')
  const [nameB, setNameB] = useState('ELINA')
  const [isdA, setIsdA] = useState(ISD[0].code)
  const [isdB, setIsdB] = useState(ISD[0].code)
  const [mobA, setMobA] = useState('9876543219')
  const [mobB, setMobB] = useState('9123456789')

  const isdObjA = ISD.find(i=>i.code===isdA)!
  const isdObjB = ISD.find(i=>i.code===isdB)!

  const [showSmall, setShowSmall] = useState(false)
  const [showLarge, setShowLarge] = useState(false)
  const [vals, setVals] = useState<any|null>(null)

  useEffect(()=>{
    const idx = (lang==='hi'? REL.en : REL.hi).indexOf(rel)
    const next = relOptions[Math.max(0, idx)]
    setRel(next || relOptions[0])
  }, [lang]) // eslint-disable-line

  function cleanNameInput(v:string){ return v.toUpperCase().replace(/[^A-Z\s]/g,'') }

  function onMobChangeA(v:string){ const d=v.replace(/\D/g,''); setMobA(d.slice(0, isdObjA.len)) }
  function onMobChangeB(v:string){ const d=v.replace(/\D/g,''); setMobB(d.slice(0, isdObjB.len)) }

  function generate(){
    const mA = mobank(mobA), yA = yogank(mobA), nA = naamank(nameA)
    const mB = mobank(mobB), yB = yogank(mobB), nB = naamank(nameB)
    const sA = sanyuktank(mA,yA), sB = sanyuktank(mB,yB)
    const ring = harmonyRing(mA,yA,nA,mB,yB,nB)
    const nbA = naamankBreakdown(nameA), nbB = naamankBreakdown(nameB)
    setVals({mA,yA,nA,sA,mB,yB,nB,sB,ring,nbA,nbB, isdA, isdB, nameA, nameB, mobA, mobB})
    setShowSmall(true); setShowLarge(false)
    window.scrollTo({top:9999, behavior:'smooth'})
  }

  return (
    <div className="wrap">
      {/* Section 1 */}
      <div className="card">
        <div className="hd"><div className="title">{T.s1}</div></div>
        <div className="bd">
          <div className="row">
            <div><label>{T.lang}</label>
              <select value={lang} onChange={e=>setLang(e.target.value as any)}>
                <option value="hi">हिन्दी</option><option value="en">English</option>
              </select>
            </div>
            <div><label>{T.rel}</label>
              <select value={rel} onChange={e=>setRel(e.target.value)}>
                {relOptions.map(r=><option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2 */}
      <div className="card">
        <div className="hd"><div className="title">{T.s2}</div></div>
        <div className="bd">
          <div className="row">
            <div>
              <label>{T.name} (A) — ENGLISH CAPITAL</label>
              <input value={nameA} onChange={e=>setNameA(cleanNameInput(e.target.value))} placeholder="ENTER NAME (A)"/>
              <div className="row">
                <div>
                  <label>{T.isd} (A)</label>
                  <select value={isdA} onChange={e=>{ setIsdA(e.target.value); setMobA(mobA.slice(0, (ISD.find(i=>i.code===e.target.value)||ISD[0]).len)) }}>
                    {ISD.map(i=> <option key={i.code} value={i.code}>{label(i)}</option>)}
                  </select>
                </div>
                <div>
                  <label>{T.mobile} (A)</label>
                  <input value={mobA} onChange={e=>onMobChangeA(e.target.value)} placeholder="MOBILE (A)" maxLength={isdObjA.len}/>
                  <div className="hint">{T.hint_mobile_len(isdObjA.len)}</div>
                </div>
              </div>
            </div>
            <div>
              <label>{T.name} (B) — ENGLISH CAPITAL</label>
              <input value={nameB} onChange={e=>setNameB(cleanNameInput(e.target.value))} placeholder="ENTER NAME (B)"/>
              <div className="row">
                <div>
                  <label>{T.isd} (B)</label>
                  <select value={isdB} onChange={e=>{ setIsdB(e.target.value); setMobB(mobB.slice(0, (ISD.find(i=>i.code===e.target.value)||ISD[0]).len)) }}>
                    {ISD.map(i=> <option key={i.code} value={i.code}>{label(i)}</option>)}
                  </select>
                </div>
                <div>
                  <label>{T.mobile} (B)</label>
                  <input value={mobB} onChange={e=>onMobChangeB(e.target.value)} placeholder="MOBILE (B)" maxLength={isdObjB.len}/>
                  <div className="hint">{T.hint_mobile_len(isdObjB.len)}</div>
                </div>
              </div>
            </div>
          </div>
          <div className="hr"></div>
          <div className="center">
            <button className="btn" onClick={generate}>{T.showSummary}</button>
          </div>
        </div>
      </div>

      {/* Section 3 */}
      {showSmall && vals && (
        <div className="card">
          <div className="hd"><div className="title">{T.s3}</div></div>
          <div className="bd">
            <div style={{fontWeight:700}}>{T.small}</div>
            <div className="muted" style={{marginTop:8}}>{smallSummary(vals, lang, rel)}</div>
            <div style={{marginTop:10, fontWeight:700}}>Harmony Ring: {vals.ring}%</div>
            <div className="hr"></div>
            <div className="center"><button className="btn secondary" onClick={()=>setShowLarge(true)}>{T.largeBtn}</button></div>

            {showLarge && (
              <div style={{marginTop:14}}>
                <div style={{fontWeight:800, marginBottom:6}}>{i18n[lang].defs}</div>
                <div className="muted">
                  <div>{i18n[lang].def_m}</div>
                  <div>{i18n[lang].def_y}</div>
                  <div>{i18n[lang].def_n}</div>
                  <div>{i18n[lang].def_s}</div>
                </div>

                <div className="hr"></div>
                <div className="calcTitle">{i18n[lang].a_label} — {label(ISD.find(i=>i.code===vals.isdA)!)} • {vals.nameA}</div>
                {calcBlock('A', vals, lang)}

                <div className="hr"></div>
                <div className="calcTitle">{i18n[lang].b_label} — {label(ISD.find(i=>i.code===vals.isdB)!)} • {vals.nameB}</div>
                {calcBlock('B', vals, lang)}

                <div className="hr"></div>
                <div style={{fontWeight:800, marginBottom:6}}>{i18n[lang].large_title}</div>
                <div className="muted">{largeNarrative(vals, lang, rel)}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Section 4 — show only after Large */}
      {showLarge && (
        <div className="card">
          <div className="hd"><div className="title">{i18n[lang].remedies}</div></div>
          <div className="bd">
            <div className="products">
              <div className="product"><h4>Starter — ₹51</h4>
                <div className="muted">Quick Guide (Single Sheet)</div>
                <button className="btn secondary">Pay & Get</button>
              </div>
              <div className="product"><h4>Standard — ₹151</h4>
                <div className="muted">Basic Remedies + Progress Sheet</div>
                <button className="btn secondary">Pay & Get</button>
              </div>
              <div className="product"><h4>Diamond — ₹551</h4>
                <div className="muted">Detailed “Sinaank” Pack (ZIP)</div>
                <a className="btn" href="/kits/Personal-Report.zip" download>Get Personal Report</a>
              </div>
            </div>
            <div className="hr"></div>
            <label>{i18n[lang].notes}</label>
            <textarea placeholder={lang==='hi'?'यहाँ अपना सुझाव लिखें...':'Write your note here...'}></textarea>
            <div className="center" style={{marginTop:8}}><button className="btn secondary">{i18n[lang].submit}</button></div>
          </div>
        </div>
      )}
    </div>
  )
}

function smallSummary(v:any, lang:'hi'|'en', rel:string){
  const {mA,yA,nA,sA,mB,yB,nB,sB} = v
  const H = (lang==='hi')
    ? [`यह संक्षिप्त सारांश ${rel} संदर्भ में तैयार किया गया है।`,
       `व्यक्ति A में मोबांक ${mA??'—'} और योगांक ${yA??'—'} प्राथमिक गति; नामांक ${nA??'—'} संवाद की टोन बनाता है।`,
       `व्यक्ति B में मोबांक ${mB??'—'} व योगांक ${yB??'—'} दैनिक लय; नामांक ${nB??'—'} संरचना बढ़ाता है।`,
       `संयुक्तांक (${sA??'—'} / ${sB??'—'}) लक्ष्य छोटे चरणों में बाँटने का संकेत देता है।`,
       `मेल पर तालमेल सहज, भिन्नता पर भूमिका-स्पष्टता आवश्यक।`]
    : [`This concise summary is prepared for the ${rel} context.`,
       `For A, Mobank ${mA??'—'} + Yogank ${yA??'—'} set pace; Naamank ${nA??'—'} shapes tone.`,
       `For B, Mobank ${mB??'—'} + Yogank ${yB??'—'} set rhythm; Naamank ${nB??'—'} adds structure.`,
       `Sanyuktank (${sA??'—'} / ${sB??'—'}) suggests splitting goals into steps.`,
       `Align where numbers match; clarify roles where they differ.`];
  return H.join(' ')
}

function calcBlock(tag:'A'|'B', v:any, lang:'hi'|'en'){
  const isA = tag==='A'
  const m = v[isA?'mA':'mB'] as number|null
  const y = v[isA?'yA':'yB'] as number|null
  const s = v[isA?'sA':'sB'] as string|null
  const n = v[isA?'nA':'nB'] as number|null
  const nb = v[isA?'nbA':'nbB']
  const mob = (v[isA?'mobA':'mobB'] || '') as string

  const letters = (nb?.parts||[]).map((p:any)=>p.ch).join(' + ')
  const values = (nb?.parts||[]).map((p:any)=>String(p.val)).join(' + ')
  const naamLine = nb ? `${values} = ${nb.sum} = ${nb.dr}` : ''

  const digits = mob.split('')
  const mobLine = digits.length ? digits.join(' + ') : '—'
  const mobSum = digits.reduce((a:number,b:string)=>a+(parseInt(b||'0',10)||0),0)
  const yogReduce = digits.length ? (mobSum%9==0?9:mobSum%9) : null
  const yogLine = digits.length ? `${digits.join(' + ')} = ${mobSum} = ${yogReduce}` : '—'

  const t = {
    hi: { mob:'• मोबांक:', yog:'• योगांक:', sny:'• संयुक्तांक:', naam:'• नामांक:', calcN:'नामांक गणना', calcM:'मोबांक गणना', calcY:'योगांक गणना', calcS:'संयुक्तांक गणना' },
    en: { mob:'• Mobank:', yog:'• Yogank:', sny:'• Sanyuktank:', naam:'• Naamank:', calcN:'Naamank Calculation', calcM:'Mobank Calculation', calcY:'Yogank Calculation', calcS:'Sanyuktank Calculation' }
  }[lang]

  return (
    <div className="muted">
      <div>{t.mob} {m??'—'}</div>
      <div style={{marginTop:6}}><b>{t.calcM}</b></div>
      <div>{mobLine}</div>
      <div>{m!=null ? `Last non-zero digit → ${m}` : '—'}</div>

      <div style={{marginTop:8}}>{t.yog} {y??'—'}</div>
      <div><b>{t.calcY}</b></div>
      <div>{yogLine}</div>

      <div style={{marginTop:8}}>{t.sny} {s??'—'}</div>
      <div><b>{t.calcS}</b></div>
      <div>{(m!=null && y!=null) ? `${m} + ${y} (concatenate) → ${s}` : '—'}</div>

      <div style={{marginTop:8}}>{t.naam} {n??'—'}</div>
      <div><b>{t.calcN}</b></div>
      <div>{letters || '—'}</div>
      <div>{naamLine}</div>
    </div>
  )
}

function largeNarrative(v:any, lang:'hi'|'en', rel:string){
  const {mA,yA,nA,sA,mB,yB,nB,sB,ring} = v
  const L_hi = [
    `यह विस्तृत फलादेश ${rel} के संदर्भ में लिखा गया है ताकि संख्याएँ निर्णय-प्रक्रिया को सरल बनाएँ।`,
    `A का मोबांक ${mA??'—'} और B का ${mB??'—'} आरंभिक ऊर्जा-पैटर्न को दिखाते हैं।`,
    `A का योगांक ${yA??'—'} बनाम B का ${yB??'—'} कार्य-गति और समस्या-सुलझाने की शैली को दिशा देते हैं।`,
    `संयुक्तांक (${sA??'—'} / ${sB??'—'}) बताता है कि बड़े लक्ष्य को चरणों में कैसे बाँटा जाए।`,
    `नामांक A=${nA??'—'}, B=${nB??'—'} संचार की टोन और भरोसे-निर्माण पर असर डालते हैं।`,
    `उदाहरणार्थ, यदि A का मोबांक ${mA??'—'} है तो शीघ्र पहल लाभ देती है; B का मोबांक ${mB??'—'} निरंतरता पर बल देता है।`,
    `योगांक में यदि अंतर हो तो समय-सीमा व चेकपॉइंट जोड़ना लाभकारी है।`,
    `नामांक के अंतर से संवाद-शैली अलग हो सकती है—यहाँ एक बोलता/एक नोट करता मॉडल सहायता करता है।`,
    `संयुक्तांक ${sA??'—'} A को पहले नींव पर, जबकि ${sB??'—'} B को गुणवत्ता पर ध्यान दिलाता है।`,
    `चूँकि आपके मान A: M${mA??'—'}–Y${yA??'—'}–N${nA??'—'}–S${sA??'—'} और B: M${mB??'—'}–Y${yB??'—'}–N${nB??'—'}–S${sB??'—'} हैं, इसलिए साझा कैलेंडर अपनाएँ।`,
    `निर्णय से पहले 24-घंटे का कूल-ऑफ रखें—यह आवेग कम करता है।`,
    `बहस में “तथ्य पहले”—मोबांक/योगांक/नामांक संदर्भ देकर ही राय दें।`,
    `नामांक ${nA??'—'} A को सादगी की ओर, और ${nB??'—'} B को संरचना की ओर प्रेरित करता है।`,
    `मोबांक समान होने पर दिनचर्या तालमेल में रहती है; अलग होने पर कार्य-विभाजन पूरक रखें।`,
    `योगांक समान होने पर समस्या-सुलझाने की गति संगत रहती है; अन्यथा deadlines सेट करें।`,
    `नामांक मेल खाने पर विश्वास जल्दी बनता है; भिन्नता पर लिखित feedback दें।`,
    `संयुक्तांक के सहारे बड़े लक्ष्य 3–5 उप-लक्ष्यों में बाँटें और प्रत्येक का owner तय करें।`,
    `हर दिन 10-मिनट समीक्षा और साप्ताहिक रिव्यू रखें।`,
    `Harmony Ring ${ring}% बताता है कि मौजूदा समन्वय अच्छा है; roles स्पष्ट रखकर इसे और बढ़ाया जा सकता है।`,
    `संसाधनों में “एक करता, दूसरा जाँचता” ढाँचा अपनाएँ।`,
    `व्यक्तिगत समय का सम्मान रखें; ऊर्जा-रीफ्रेश से संवाद बेहतर बनता है।`,
    `महत्वपूर्ण निर्णयों में पहले तथ्य सूचीबद्ध करें—फिर विकल्प 1–2 तक सीमित रखें।`,
    `उपलब्धियों का छोटा उत्सव मनाएँ—यह नामांक भिन्नता से आने वाले तनाव को कम करता है।`,
    `समग्रतः, धैर्य, स्पष्टता और छोटे चरण आपकी साझेदारी को स्थिर व सफल बनाते हैं।`
  ]
  const L_en = [
    `This large reading is tailored to the ${rel} context so that numbers simplify decision-making.`,
    `Mobank of A (${mA??'—'}) and B (${mB??'—'}) indicate the initial energy pattern.`,
    `Yogank A (${yA??'—'}) vs B (${yB??'—'}) directs pace and problem-solving style.`,
    `Sanyuktank (${sA??'—'} / ${sB??'—'}) guides how to phase big goals into steps.`,
    `Naamank A=${nA??'—'}, B=${nB??'—'} affects tone and trust-building.`,
    `If A's Mobank is ${mA??'—'}, quick initiative helps; B's ${mB??'—'} stresses consistency.`,
    `When Yoganks differ, add timelines and checkpoints.`,
    `Naamank differences can change tone—use “one speaks/one notes” model.`,
    `Sanyuktank ${sA??'—'} focuses A on foundation; ${sB??'—'} steers B to quality.`,
    `Given A: M${mA??'—'}–Y${yA??'—'}–N${nA??'—'}–S${sA??'—'} and B: M${mB??'—'}–Y${yB??'—'}–N${nB??'—'}–S${sB??'—'}, adopt a shared calendar.`,
    `Keep a 24-hour cool-off before major decisions.`,
    `In debates, present facts first—reference Mobank/Yogank/Naamank.`,
    `Naamank ${nA??'—'} nudges A toward simplicity; ${nB??'—'} pushes B toward structure.`,
    `If Mobanks match, routines sync easily; otherwise split complementary tasks.`,
    `Matching Yoganks keep problem-solving aligned; otherwise set deadlines.`,
    `Matching Naamanks builds trust faster; otherwise prefer written feedback.`,
    `Break big goals into 3–5 sub-goals with clear owners.`,
    `Daily 10-min check-ins and weekly reviews help.`,
    `Harmony Ring ${ring}% reflects present synergy; clarify roles to raise it further.`,
    `Respect personal time; refreshed energy improves dialogue.`,
    `List facts first, then limit options to one or two.`,
    `Celebrate small wins to reduce stress from number differences.`,
    `Overall, patience, clarity and small steps make the partnership steady and successful.`
  ]
  return (lang==='hi'? L_hi : L_en).join(' ')
}
