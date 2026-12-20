/* ============================================================
   منصة الإتقان — تنظيم جديد:
   شريط مواد في الأعلى | قائمة امتحانات لكل مادة | تدريب فوري |
   نقاط ضعف محفوظة يدربها المعلم الذكي (شات) حتى الإتقان
   (بدون تشخيص مستوى — تبدأ مباشرة من التدريب)
   ============================================================ */
"use strict";
const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const LETTERS = ["a","b","c","d"];
const CAT_LABEL = {vocab:"مفردات في سياق", meaning:"معانٍ ومرادفات", grammar:"قواعد", reading:"فهم مقروء", concept:"مفاهيم", calc:"مسائل حسابية"};
const CIRC = 326.7;

/* ---------- بنك الأسئلة الكامل (كل المواد) ---------- */
const EN_UNITS = [
  {id:1, title:"Worksheet 1", desc:"حيوانات مفترسة وشخصيات أسطورية + التوكيد بـ do/does/did"},
  {id:2, title:"Worksheet 2", desc:"سمعة وفاعل خير + Present Perfect و since / for / yet"},
  {id:3, title:"Worksheet 3", desc:"كهرباء ونظافة + Future Perfect مع By the time"},
  {id:4, title:"Worksheet 4", desc:"سينما ومرادفات + Neither...nor والمقارنة و so"},
  {id:5, title:"Worksheet 5", desc:"منتجات ومستهلكون + If الحقيقية و so that و to + فعل"},
  {id:6, title:"Worksheet 6 — قراءة", desc:"قطعة King Abdul Aziz: التواريخ والأرقام والقبائل"},
  {id:7, title:"Worksheet 7 — قراءة", desc:"قطعة الغذاء: البروتينات والكربوهيدرات والفيتامينات"}
];
const SUBJECT_DESC = {
  english:"Mega Goal 3 — 8 أوراق عمل: 70 سؤالاً + كتابة. أسئلة الامتحان من هذا الملف حرفياً.",
  math:"من ملف الاختبار النهائي مرتبة على 8 صفحات — كل صفحة بامتحانها وتدريبها الخاص، والإجابات الصحيحة كما في أوراق المدرسة.",
  chemistry:"90 سؤالاً مرتبة على 8 صفحات — كل صفحة بامتحانها وتدريبها الخاص، من الغرويات والمحاليل إلى الأحماض والكيمياء الكهربائية.",
  physics:"85 سؤالاً من المراجعة النهائية مرتبة على 7 صفحات — كل صفحة بامتحانها وتدريبها الخاص.",
  earth:"29 سؤالاً مرتبة على 3 صفحات من ورقتي عمل 6 و7: المعادن وخصائصها واستخداماتها."
};
const BANK = {
  english: { units: EN_UNITS, passages: PASSAGES, writing: WRITING,
             questions: QUESTIONS.map(q => Object.assign({}, q, {subject:"english", unit:q.ws})) },
  math:      Object.assign({subject:"math"}, BANK_EXTRA.math),
  chemistry: Object.assign({subject:"chemistry"}, BANK_EXTRA.chemistry),
  physics:   Object.assign({subject:"physics"}, BANK_EXTRA.physics),
  earth:     Object.assign({subject:"earth"}, BANK_EXTRA.earth)
};
for(const s in BANK) BANK[s].questions.forEach(q => q.subject = s);
const QMAP = new Map();
for(const s in BANK) for(const q of BANK[s].questions) QMAP.set(q.id, q);

/* ---------- الحالة المحفوظة ---------- */
const LSKEY = "mastery-exam-trainer-v2";
let state = loadState();
function loadState(){
  try{ const raw=localStorage.getItem(LSKEY); if(raw) return Object.assign({stats:{}, examDone:{}, subject:"english", history:[]}, JSON.parse(raw)); }catch(e){}
  return {stats:{}, examDone:{}, subject:"english", history:[]};
}
function saveState(){ try{ localStorage.setItem(LSKEY, JSON.stringify(state)); }catch(e){} }
let currentSubject = BANK[state.subject] ? state.subject : "english";
const cur = () => BANK[currentSubject];
const curQs = () => cur().questions;
const unitTitle = q => (cur().units.find(u=>u.id===q.unit)?.title) || ("قسم "+q.unit);

function rec(id){ if(!state.stats[id]) state.stats[id]={a:0,c:0,w:0,streak:0}; return state.stats[id]; }
function recordAnswer(id, correct){
  const r=rec(id); r.a++;
  if(correct){ r.c++; r.streak++; } else { r.w++; r.streak=0; }
  saveState(); updateWeakBadge(); return r;
}
function updateWeakBadge(){
  const b=$("#weakBadge"); if(!b) return;
  const n=weakIds().length; b.hidden=n===0; b.textContent=n;
}
const isWeak = id => { const r=state.stats[id]; return !!r && r.w>0 && (r.streak||0)<3; };
function weakIds(scope=currentSubject){
  return BANK[scope].questions.map(q=>q.id).filter(isWeak).sort((x,y)=>{
    const a=state.stats[x], b=state.stats[y];
    return (b.w-a.w) || (a.streak-b.streak) || ((a.c/a.a)-(b.c/b.a));
  });
}
function totals(scope=currentSubject){
  let a=0,c=0,m=0;
  for(const q of BANK[scope].questions){ const r=state.stats[q.id]; if(r){a+=r.a;c+=r.c; if(r.streak>=1)m++;} }
  return {attempts:a, correct:c, mastered:m, total:BANK[scope].questions.length, accuracy:a?Math.round(c/a*100):null};
}
function unitStats(unitId, scope=currentSubject){
  const qs=BANK[scope].questions.filter(q=>q.unit===unitId);
  let m=0,a=0,c=0;
  for(const q of qs){ const r=state.stats[q.id]; if(r){a+=r.a;c+=r.c; if(r.streak>=1)m++;} }
  return {total:qs.length, mastered:m, attempts:a, correct:c, pct:qs.length?Math.round(m/qs.length*100):0};
}
function weakestUnit(scope=currentSubject){
  let worst=null, acc=101;
  for(const u of BANK[scope].units){ const s=unitStats(u.id,scope); if(!s.attempts) continue;
    const p=s.correct/s.attempts*100; if(p<acc){acc=p;worst=u.id;} }
  return acc>=100?null:worst; /* لا «أضعف» إذا كانت كل المحاولات كاملة */
}
function examMinutes(count, kind){
  if(kind==="full") return Math.max(20, Math.round(count*0.85));
  if(kind==="random20") return 20;
  return Math.max(10, Math.round(count*1.5));
}
function lastExam(key){ return state.examDone[currentSubject]?.[key] || null; }

/* ---------- أدوات ---------- */
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function shuffle(arr){ const a=[...arr]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function sample(arr,n){ return shuffle(arr).slice(0, Math.min(n, arr.length)); }
function qTextHtml(q){ return esc(q).replace(/(_{2,}|\.{3,})/g,'<span class="blank">…………</span>'); }
/* تنسيق صيغ الرياضيات: كسور مكدسة وجذر بخط علوي وأساس لوغاريتم سفلي — مثل الـPDF */
const SUB_DIGITS = {'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9'};
function mathLeaf(t){
  return esc(t).replace(/log([₀-₉]+)/g, (m,s)=>'log<sub>'+s.replace(/[₀-₉]/g,c=>SUB_DIGITS[c]||c)+'</sub>');
}
const FRAC_HTML = (n,d)=>`<span class="frac"><span class="frac-num">${n}</span><span class="frac-den">${d}</span></span>`;
const SQRT_HTML = (sym,body)=>`<span class="sqrt"><span class="sqrt-sym">${sym}</span><span class="sqrt-body">${body}</span></span>`;
const MATH_PATTERNS = [
  {type:'parenFrac', re:/\(([^()]*)\)\s*\/\s*\(([^()]*)\)/},
  {type:'sqParenFrac', re:/\(([^()]*)\)²\s*\/\s*([0-9]+)/},
  {type:'parenNumFrac', re:/\(([^()]*)\)\s*\/\s*([0-9]+)/},
  {type:'tokenParenDen', re:/([-−]?[0-9A-Za-zθπ√∛²³⁴⁵⁶α₀-₉]+)\s*\/\s*\(([^()]*)\)/},
  {type:'funcFrac', re:/((?:sin|cos|tan|sec|csc|cot)\([^()]*\))\s*\/\s*((?:sin|cos|tan|sec|csc|cot)\s*[A-Za-zθ]+|[^\s/]+)/},
  {type:'tokenFrac', re:/([-−]?[0-9A-Za-zθπ√∛²³⁴⁵⁶α₀-₉]+)\s*\/\s*([0-9A-Za-zθπ²³⁴⁵⁶α₀-₉]+)/},
  {type:'sqrtParen', re:/([√∛])\(([^()]*)\)/},
  {type:'sqrtToken', re:/([√∛])([0-9]+)/}
];
function fmtMath(t){
  let best=null;
  for(const p of MATH_PATTERNS){
    const m=p.re.exec(t);
    if(m && (!best || m.index<best.m.index)) best={m,p};
  }
  if(!best) return mathLeaf(t);
  const {m,p}=best;
  const before=mathLeaf(t.slice(0,m.index));
  const after=fmtMath(t.slice(m.index+m[0].length));
  let core="";
  if(p.type==='parenFrac') core=FRAC_HTML(fmtMath(m[1]),fmtMath(m[2]));
  else if(p.type==='sqParenFrac') core=FRAC_HTML(fmtMath('('+m[1]+')²'),mathLeaf(m[2]));
  else if(p.type==='parenNumFrac') core=FRAC_HTML(fmtMath(m[1]),mathLeaf(m[2]));
  else if(p.type==='tokenParenDen'||p.type==='funcFrac'||p.type==='tokenFrac') core=FRAC_HTML(fmtMath(m[1]),fmtMath(m[2]));
  else if(p.type==='sqrtParen') core=SQRT_HTML(m[1],fmtMath(m[2]));
  else if(p.type==='sqrtToken') core=SQRT_HTML(m[1],mathLeaf(m[2]));
  return before+core+after;
}
const fmtFor = (q,t)=> q.subject==="math" ? fmtMath(t) : esc(t);
function qHtmlFor(q){ return q.subject==="math" ? fmtMath(q.q).replace(/(_{2,}|\.{3,})/g,'<span class="blank">…………</span>') : qTextHtml(q.q); }
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.hidden=false; clearTimeout(t._h); t._h=setTimeout(()=>{t.hidden=true;},3200); }
function levelFor(pct){
  if(pct>=85) return {t:"ممتاز — جاهز تقريباً", d:"مستواك قوي. ركّز على الامتحان الشامل وباقي الأقسام لتثبيت النتيجة."};
  if(pct>=65) return {t:"جيد جداً", d:"أساسك سليم. أخطاؤك محدودة وسيدربك المعلم الذكي عليها حتى الإتقان."};
  if(pct>=45) return {t:"متوسط — يحتاج تركيزاً", d:"فيه أساسيات موجودة وفجوات واضحة. تدرّب قسماً قسماً ثم راجع أخطاءك."};
  return {t:"نتيجة بداية — الشغل الليلة يغيّرها", d:"الأسئلة من نفس الملف: التدرّب الفوري مع الشرح ثم البطاقات سيغيّر النتيجة بسرعة."};
}
function fmtTime(s){ const m=Math.floor(s/60), r=s%60; return `${String(m).padStart(2,"0")}:${String(r).padStart(2,"0")}`; }

/* ---------- التنقل بين الشاشات ---------- */
function showView(name){
  if(name==="home") name="exam";
  $$(".view").forEach(v=>v.classList.toggle("active", v.id==="view-"+name));
  $$("#toolsNav .nav-item").forEach(b=>b.classList.toggle("active", b.dataset.view===name));
  $("#sidebar").classList.remove("open");
  if(name==="weak") renderWeak();
  if(name==="teacher") renderTeacherSide();
  if(name==="exam") renderExamsList();
  if(name==="history") renderHistory();
  window.scrollTo({top:0, behavior:"smooth"});
}
$$("#toolsNav .nav-item").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#resetBtn").addEventListener("click",()=>{
  if(!confirm("تصفير كل التقدم والأخطاء المحفوظة في كل المواد؟")) return;
  state={stats:{}, examDone:{}, subject:currentSubject}; saveState();
  resetChat(); renderAll(); toast("تم تصفير التقدم — بداية جديدة"); showView("exam");
});

/* ---------- شريط المواد في الأعلى ---------- */
function renderSubjectTabs(){
  $("#subjectTabs").innerHTML = SUBJECTS.map(s=>{
    const b=BANK[s.id]; const t=totals(s.id);
    return `<button class="subject-tab ${s.id===currentSubject?'active':''}" data-subject="${s.id}" style="--sc:${s.color}">
      <span class="subj-dot" style="background:${s.color}"></span>
      <span class="st-name">${s.name}</span>
      <span class="st-count">${t.mastered}/${t.total}</span>
    </button>`;
  }).join("");
  $$("[data-subject]").forEach(b=>b.addEventListener("click",()=>setSubject(b.dataset.subject)));
}
function setSubject(id){
  if(!BANK[id]) return;
  currentSubject=id; state.subject=id; saveState();
  stopTimer();
  document.body.classList.remove("focus-mode");
  const eh=$("#examHost"); if(eh) eh.innerHTML="";
  const hh=$("#historyHost"); if(hh) hh.innerHTML="";
  renderSubjectTabs();
  renderSideSubject();
  renderExamProgress();
  $("#topCountdown").hidden = id!=="english";
  $("#examPageSubject").textContent = SUBJECTS.find(s=>s.id===id).name;
  resetChat();
  renderAll();
  showView("exam");
}
function renderSideSubject(){
  const s=SUBJECTS.find(x=>x.id===currentSubject), t=totals();
  $("#sideSubject").innerHTML=`
    <div class="side-subject-card" style="--sc:${s.color}">
      <div class="ss-name"><span class="subj-dot" style="background:${s.color}"></span>${s.name}</div>
      <div class="ss-sub" dir="auto">${esc(s.sub)}</div>
      <div class="ss-row"><span>متقن <b>${t.mastered}/${t.total}</b></span><span>الدقة <b>${t.accuracy===null?"—":t.accuracy+"%"}</b></span><span>ضعف <b>${weakIds().length}</b></span></div>
      <div class="meter"><i style="width:${t.total?Math.round(t.mastered/t.total*100):0}%"></i></div>
    </div>`;
}

/* ---------- قائمة الامتحانات (الشريط الجانبي + صفحة الامتحانات) ---------- */
function examEntryLabel(kind){
  if(kind==="full") return "الامتحان الشامل";
  if(kind==="random20") return "عشوائي 20 سؤالاً";
  const u=cur().units.find(x=>"u"+x.id===kind); return u? ("امتحان "+u.title) : kind;
}
function renderExamProgress(){
  const host=$("#examProgress"); if(!host) return;
  const t=totals(), wk=weakIds(), wu=weakestUnit();
  const subj=SUBJECTS.find(s=>s.id===currentSubject);
  host.innerHTML=`
    <div class="next-step-inner">
      <div>
        <h2 class="card-title" style="margin-bottom:4px">تقدمي في ${esc(subj.name)}</h2>
        <p class="muted" style="margin:0">متقن <b style="color:#e8efdb">${t.mastered}/${t.total}</b> · الدقة <b style="color:#e8efdb">${t.accuracy===null?"—":t.accuracy+"%"}</b> · محاولات ${t.attempts} · نقاط ضعف ${wk.length}</p>
      </div>
      ${wk.length?`<button class="btn btn-primary btn-small" id="progressDrillAll">درّبني على كل نقاط ضعفي (${wk.length})</button>`:""}
    </div>
    <div class="meter" style="margin-top:13px"><i style="width:${t.total?Math.round(t.mastered/t.total*100):0}%"></i></div>
    <div class="progress-rows">
    ${cur().units.map(u=>{
      const st=unitStats(u.id);
      const wInUnit=wk.filter(id=>QMAP.get(id).unit===u.id).length;
      const last=lastExam("u"+u.id);
      const isWeakest=(wu===u.id && wInUnit>0);
      const rowCls = wInUnit>=6 ? 'bad' : (wInUnit>=1 ? 'warn' : '');
      return `<div class="progress-row ${rowCls}">
        <div><span class="pr-title">${esc(u.title)}</span> <span class="pr-sub">· ${st.total} سؤالاً · متقن ${st.mastered} · أخطاء معلّقة ${wInUnit}${last?` · آخر امتحان ${last.pct}%`:""}${isWeakest?' · <b style="color:#e5a894">الأضعف حالياً</b>':""}</span></div>
        <div class="pr-actions">
          <button class="btn btn-small btn-outline" data-exam-start="u${u.id}">امتحن هذه الصفحة</button>
          ${wInUnit?`<button class="btn btn-small btn-primary" data-drill-unit="${u.id}">درّب ضعفي هنا (${wInUnit})</button>`:""}
        </div>
        <div class="meter pr-meter"><i class="${st.pct>=70?'good':st.pct>=40?'mid':'bad'}" style="width:${st.pct}%"></i></div>
      </div>`;
    }).join("")}
    </div>`;
  $("#progressDrillAll")?.addEventListener("click",()=>{ showView("weak"); startWeakDrill(); });
  $$("#examProgress [data-exam-start]").forEach(b=>b.addEventListener("click",()=>startExamByKind(b.dataset.examStart)));
  $$("#examProgress [data-drill-unit]").forEach(b=>b.addEventListener("click",()=>{ showView("weak"); startWeakDrill(null, +b.dataset.drillUnit); }));
}
function renderExamsList(){
  renderExamProgress();
  const kinds=["full","random20",...cur().units.map(u=>"u"+u.id)];
  $("#examList").innerHTML = kinds.map(k=>{
    const last=lastExam(k);
    const cnt = k==="full"? curQs().length : k==="random20"? Math.min(20,curQs().length) : curQs().filter(q=>q.unit===+k.slice(1)).length;
    const mins=examMinutes(cnt,k);
    const desc = k==="full" ? "كل أسئلة المادة مختلطة — محاكاة كاملة للاختبار النهائي"
      : k==="random20" ? "20 سؤالاً عشوائية من كل أقسام المادة"
      : (cur().units.find(u=>"u"+u.id===k)?.desc || "");
    return `<div class="exam-card ${k==='full'?'featured':''}">
      ${k==="full"?'<span class="tag exam-tag">الأهم ليلة الامتحان</span>':""}
      <h3>${esc(examEntryLabel(k))}</h3>
      <p>${esc(desc)}</p>
      <div class="ws-meta"><span>${cnt} سؤالاً</span><span>${mins} دقيقة</span><span>${last?`آخر نتيجة: <b style="color:#ccd6b4">${last.pct}%</b>`:"لم يُمتحن بعد"}</span></div>
      <button class="btn btn-small ${k==='full'?'btn-primary':'btn-outline'}" data-exam-start="${k}">ابدأ الامتحان</button>
    </div>`;
  }).join("");
  if(currentSubject==="english"){
    $("#examList").insertAdjacentHTML("beforeend", `<div class="exam-card">
      <span class="tag">Worksheet 8</span><h3>امتحان الكتابة</h3>
      <p>مقال Sheikh Al-Subaie وفقرة My Favourite Sport بنماذج جاهزة وتدريب كتابة من الذاكرة.</p>
      <div class="ws-meta"><span>سؤالا كتابة</span><span>نموذج جاهز</span></div>
      <button class="btn btn-small btn-outline" id="writingCardBtn">ابدأ تدريب الكتابة</button>
    </div>`);
    $("#writingCardBtn")?.addEventListener("click",()=>{ renderWriting(); showView("writing"); });
  }
  $$("#examList [data-exam-start]").forEach(b=>b.addEventListener("click",()=>startExamByKind(b.dataset.examStart)));
}

/* ---------- الصفحة الرئيسية للمادة (منظمة: خطوة تالية واضحة) ---------- */
function planStepsHtml(){
  const t=totals(), wk=weakIds().length;
  const doneUnits = cur().units.filter(u=>lastExam("u"+u.id)).length;
  const full=lastExam("full");
  const steps=[
    {done:t.attempts>0, now:t.attempts===0, title:"امتحن نفسك صفحةً صفحة وتدرّب من أخطائك", desc:"ابدأ بامتحان أي صفحة من قائمة الامتحانات، كل اختيار يُعلَّم فوراً مع شرح الصحيحة.", state:t.attempts?`${t.attempts} محاولة`:"ابدأ من هنا"},
    {done:t.attempts>0 && wk===0, now:wk>0, title:"عالج نقاط الضعف مع المعلم الذكي", desc:"كل خطأ يتكرر عليك حتى تحلّه 3 مرات متتالية صح.", state:wk?`${wk} سؤال معلّق`:(t.attempts?"لا أخطاء معلّقة":"—")},
    {done:doneUnits>=cur().units.length, now:t.mastered>=Math.floor(t.total/3) && doneUnits<cur().units.length, title:"امتحن نفسك في كل قسم", desc:`امتحان بوقت لكل قسم على حدة. المنجز: ${doneUnits}/${cur().units.length}.`, state:`${doneUnits}/${cur().units.length}`},
    {done:!!full && full.pct>=80, now:doneUnits>=cur().units.length && !full, title:"الامتحان الشامل للمادة", desc: full?`آخر محاولة: ${full.pct}%`:"محاكاة كاملة بنفس أسئلة الملف.", state: full?`${full.pct}%`:"وقت محدد"}
  ];
  return steps.map((s,i)=>`
    <li class="${s.done?'done':''} ${s.now?'now':''}">
      <span class="plan-num">${s.done?'✓':i+1}</span>
      <div><b>${s.title}</b><p>${s.desc}</p></div>
      <span class="plan-state">${esc(s.state)}</span>
    </li>`).join("");
}
function renderCountdown(){
  const target=new Date(); target.setDate(target.getDate()+1); target.setHours(8,0,0,0);
  const tick=()=>{
    const diff=target-Date.now(); const el=$("#cdLeft"); if(!el) return;
    if(diff<=0){ el.textContent="حان وقت الامتحان تقريباً"; return; }
    const h=Math.floor(diff/3.6e6), m=Math.floor(diff%3.6e6/6e4);
    el.textContent=`${target.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long"})} · متبقي ~${h} ساعة`;
  };
  tick(); setInterval(tick,30000);
}

/* ---------- محرك الجلسات (تدريب / امتحان / بطاقات / أخطاء) ---------- */
let session=null;
function displayOptions(q, exact){
  const opts=q.options.map((text,i)=>({text, orig:i}));
  return exact? opts : shuffle(opts);
}
function dotsHtml(){
  return `<div class="dots">${session.queue.map((id,i)=>{
     let cls="dot"; if(i===session.idx) cls+=" current";
     if(session.answers[id]!==undefined) cls+=" answered";
     return `<button class="${cls}" data-dot="${i}">${i+1}</button>`;
  }).join("")}</div>`;
}
function sessionCfgStore(cfg){
  const snap=Object.assign({},cfg,{queue:[...cfg.queue]});
  snap.lastCfg=snap; cfg.lastCfg=snap;
}
function startSession(cfg){
  stopTimer();
  session=Object.assign({idx:0, answers:{}, results:{}, correctCount:0, timer:null, secondsLeft:0, display:null, sequence:0, revealed:false}, cfg);
  if(cfg.mode==="exam"){ document.body.classList.add("focus-mode"); window.scrollTo(0,0); }
  if(cfg.mode==="weak"){ session.queue=[...cfg.queue]; session.total0=cfg.queue.length; }
  nextQuestion(true);
}
function currentId(){
  if(!session) return null;
  if(session.mode==="weak") return session.queue[0]||null;
  return session.queue[session.idx]||null;
}
function nextQuestion(){
  const id=currentId();
  if(!id){ finishSession(); return; }
  const q=QMAP.get(id);
  session.sequence++;
  session.display=displayOptions(q, session.exact);
  renderQuestion(q);
}
function fmtSessionTop(){
  const totalLbl = session.mode==="weak" ? `متبقي ${session.queue.length} سؤال` : `سؤال ${session.idx+1} من ${session.queue.length}`;
  const prog = session.mode==="weak" ? Math.round((1-session.queue.length/Math.max(1,session.total0))*100) : Math.round(session.idx/Math.max(1,session.queue.length)*100);
  return `<div class="session-top"><span class="mode">${esc(session.title)}</span><span>${totalLbl}</span>
    ${session.minutes?`<span class="timer" id="sessionTimer">${fmtTime(session.secondsLeft)}</span>`:""}
    ${session.mode==="weak"||session.mode==="practice"?`<span class="streak-pill" id="streakPill"></span>`:""}
    ${session.mode==="exam"?`<button class="btn btn-small btn-outline exit-exam-btn" id="exitExamBtn">إنهاء الامتحان وتسليمه</button>`:""}</div>
    <div class="progress-track"><i style="width:${prog}%"></i></div>`;
}
function renderQuestion(q){
  const host=session.host;
  const instant=["practice","weak"].includes(session.mode); /* شرح فوري كامل في التدريب فقط */
  const marking=["practice","weak","exam"].includes(session.mode); /* تلوين اختيار الطالب فور اختياره */
  const flash=session.mode==="flash";
  const streak=state.stats[q.id]?.streak||0;
  let optsHtml;
  if(flash && !session.revealed){
    optsHtml=session.display.map((o,i)=>`<button class="opt" disabled><span class="letter">${LETTERS[i]}</span><span dir="auto">${fmtFor(q,o.text)}</span></button>`).join("")
      +`<div style="margin-top:16px"><button class="btn btn-primary" id="revealBtn">اكشف الإجابة</button></div>`;
  } else {
    optsHtml=session.display.map((o,i)=>{
      let cls="opt"; const sel=session.answers[q.id];
      /* لا تلوين قبل الاختيار أبداً: بعد الاختيار يتلون اختيار الطالب فقط
         (أخضر إن صح، أحمر إن خطأ) دون إظهار الخيار الصحيح */
      if(flash && session.revealed && sel===undefined){
        if(o.orig===q.ans) cls+=" correct";
      } else if(marking && sel!==undefined && o.orig===sel){
        cls += sel===q.ans? " correct":" wrong";
      }
      const dis=flash || (marking&&sel!==undefined)? "disabled":"";
      return `<button class="${cls}" data-opt="${o.orig}" ${dis}><span class="letter">${LETTERS[i]}</span><span dir="auto">${fmtFor(q,o.text)}</span></button>`;
    }).join("");
  }
  let feedbackHtml="";
  const sel=session.answers[q.id];
  if(instant&&sel!==undefined){
    const right=sel===q.ans;
    feedbackHtml=`<div class="feedback ${right?'ok':'bad'}">
      <div class="answer-line">${right?"صح! أحسنت.":"خطأ — الإجابة الصحيحة:"} <span dir="auto">${fmtFor(q,q.options[q.ans])}</span></div>
      <div class="why"><b>لماذا؟</b> ${fmtFor(q,q.why)}</div>
      ${right?`<div class="why">سلسلة إجاباتك الصحيحة المتتالية لهذا السؤال: ${state.stats[q.id]?.streak||0} / 3 للإتقان.</div>`:`<div class="why">حُفظ في «نقاط ضعفي» وسيتكرر عليك في تدريب المعلم الذكي.</div>`}
    </div>`;
  } else if(session.mode==="exam"&&sel!==undefined){
    /* في الامتحان: تلوين الاختيار فقط دون كشف الإجابة الصحيحة أو الشرح */
    const right=sel===q.ans;
    feedbackHtml= right
      ? `<div class="feedback ok"><div class="answer-line">إجابة صحيحة ✓</div><div class="why"><b>لماذا هذه هي الصحيحة؟</b> ${fmtFor(q,q.why)}</div></div>`
      : `<div class="feedback bad"><div class="answer-line">إجابة خاطئة — الإجابة الصحيحة: <span dir="auto">${fmtFor(q,q.options[q.ans])}</span></div><div class="why"><b>لماذا؟</b> ${fmtFor(q,q.why)}</div></div>`;
  } else if(flash&&session.revealed&&sel===undefined){
    feedbackHtml=`<div class="feedback ok"><div class="answer-line">الإجابة الصحيحة: <span dir="auto">${fmtFor(q,q.options[q.ans])}</span></div>
      <div class="why"><b>لماذا؟</b> ${fmtFor(q,q.why)}</div></div>`;
  }
  const nav=(instant||flash)
    ? `<div class="session-actions"><span class="muted">${session.mode==="weak"?"أجب، وسيتكرر السؤال حتى تتقنه (3 صح متتالية).":"اختر ثم اضغط التالي."}</span>
       <button class="btn btn-primary" id="nextBtn" ${sel===undefined?"disabled":""}>التالي ←</button></div>`
    : `<div class="session-actions"><button class="btn btn-outline" id="prevBtn" ${session.idx===0?"disabled":""}>→ السابق</button>
       ${dotsHtml()}
       ${session.idx===session.queue.length-1
          ? `<button class="btn btn-primary" id="submitBtn">تسليم الامتحان</button>`
          : `<button class="btn btn-primary" id="nextBtn">التالي ←</button>`}</div>`;
  const passageHtml = q.passage && cur().passages?.[q.passage]
    ? `<div class="q-passage"><h4>${esc(cur().passages[q.passage].title)}</h4><p dir="auto">${esc(cur().passages[q.passage].text)}</p></div>`:"";
  const figureHtml = q.figure ? `<div class="q-figure"><img src="${esc(q.figure)}" alt="شكل السؤال ${q.n} — رسم بياني"></div>`:"";
  host.innerHTML=`<div class="session-card">
    ${fmtSessionTop()}
    ${passageHtml}
    ${figureHtml}
    <div class="q-meta"><span class="ws">${esc(unitTitle(q))}</span><span>${CAT_LABEL[q.cat]||q.cat}</span><span>${esc(q.topic)}</span><span>سؤال ${q.n} في الملف الأصلي</span></div>
    <p class="q-text" dir="auto">${qHtmlFor(q)}</p>
    <div class="options">${optsHtml}</div>
    ${feedbackHtml}
    ${flash&&session.revealed&&sel===undefined?`<div class="session-actions"><span class="muted">قيّم نفسك بصدق:</span>
      <span style="display:flex;gap:8px"><button class="btn btn-outline" id="flashBad">ما عرفتها</button><button class="btn btn-primary" id="flashGood">عرفتها ✓</button></span></div>`:""}
    ${nav}
  </div>`;
  const pill=host.querySelector("#streakPill");
  if(pill) pill.textContent=streak>0?`سلسلة صح لهذا السؤال: ${streak}/3`:`أتقن هذا السؤال: 3 صح متتالية`;
  bindSessionEvents(q);
  if(session.sequence===1 && session.minutes) startTimer();
}
function startTimer(){
  stopTimer();
  const render=()=>{ const el=session.host.querySelector("#sessionTimer"); if(el){el.textContent=fmtTime(Math.max(0,session.secondsLeft)); el.classList.toggle("low", session.secondsLeft<=60);} };
  render();
  session.timer=setInterval(()=>{ session.secondsLeft--; render(); if(session.secondsLeft<=0){ stopTimer(); toast("انتهى الوقت — تم التسليم تلقائياً"); submitExam(); } },1000);
}
function stopTimer(){ if(session?.timer){ clearInterval(session.timer); session.timer=null; } }
function bindSessionEvents(q){
  const H=session.host; /* بحث داخل حاوية الجلسة الحالية فقط */
  const marking=["practice","weak","exam"].includes(session.mode);
  $$(".opt[data-opt]",H).forEach(b=>b.addEventListener("click",()=>{
    if(marking){
      if(session.answers[q.id]!==undefined) return;
      const sel=+b.dataset.opt; session.answers[q.id]=sel;
      const right=sel===q.ans; session.results[q.id+":"+session.sequence]=right;
      recordAnswer(q.id,right); if(right) session.correctCount++;
      renderQuestion(q);
    } else if(session.mode!=="flash"){
      session.answers[q.id]=+b.dataset.opt;
      $$(".opt",H).forEach(x=>x.classList.toggle("selected", +x.dataset.opt===session.answers[q.id]));
    }
  }));
  H.querySelector("#nextBtn")?.addEventListener("click",advanceSession);
  H.querySelector("#prevBtn")?.addEventListener("click",()=>{ session.idx=Math.max(0,session.idx-1); session.revealed=false; nextQuestion(); });
  H.querySelector("#exitExamBtn")?.addEventListener("click",()=>{ if(confirm("إنهاء الامتحان وتسليمه الآن؟ الأسئلة بدون إجابة ستُحسب خاطئة.")) submitExam(); });
  H.querySelector("#submitBtn")?.addEventListener("click",()=>{
    const un=session.queue.filter(id=>session.answers[id]===undefined).length;
    if(un>0 && !confirm(`لديك ${un} سؤال بدون إجابة. تسليم الآن؟`)) return;
    submitExam();
  });
  $$("[data-dot]",H).forEach(b=>b.addEventListener("click",()=>{ session.idx=+b.dataset.dot; session.revealed=false; nextQuestion(); }));
  H.querySelector("#revealBtn")?.addEventListener("click",()=>{ session.revealed=true; renderQuestion(q); });
  H.querySelector("#flashGood")?.addEventListener("click",()=>{ session.answers[q.id]=q.ans; recordAnswer(q.id,true); session.correctCount++; advanceSession(); });
  H.querySelector("#flashBad")?.addEventListener("click",()=>{ session.answers[q.id]=-1; recordAnswer(q.id,false); advanceSession(); });
}
const FLASH_SENTINEL=-1;
function advanceSession(){
  if(session.mode==="weak"){
    const id=session.queue[0]; const q=QMAP.get(id);
    const sel=session.answers[id];
    session.queue.shift(); delete session.answers[id];
    const masteredNow = sel===q.ans && (state.stats[id]?.streak||0)>=3;
    if(!masteredNow) session.queue.splice(Math.min(2,session.queue.length),0,id);
    session.attemptCount=(session.attemptCount||0)+1;
    if(session.attemptCount>120){ session.leftQueue=[...session.queue]; const left=session.queue.length; session.queue=[]; if(left) toast(`توقف التدريب وبقي ${left} سؤال — أكمل لاحقاً من «نقاط ضعفي»`); }
    if(!session.queue.length){ finishSession(); return; }
    session.sequence++;
    const nq=QMAP.get(session.queue[0]);
    session.display=displayOptions(nq, session.exact);
    renderQuestion(nq);
    return;
  }
  if(session.mode==="flash") session.revealed=false;
  session.idx++;
  if(session.idx>=session.queue.length){ finishSession(); return; }
  nextQuestion();
}
function submitExam(){
  let correct=0; const perUnit={}; const missed=[];
  for(const id of session.queue){
    const q=QMAP.get(id); const sel=session.answers[id];
    const right = sel!==undefined && sel===q.ans;
    if(sel===undefined) recordAnswer(id, false); /* المجاب عنه سُجّل عند اختياره؛ غير المجاب يُحسب خطأ هنا مرة واحدة */
    if(right) correct++; else missed.push(id);
    perUnit[q.unit]=perUnit[q.unit]||{c:0,t:0}; perUnit[q.unit].t++; if(right) perUnit[q.unit].c++;
  }
  session.correctCount=correct; session.perUnit=perUnit; session.missed=missed;
  const pct=Math.round(correct/session.queue.length*100);
  if(!state.examDone[currentSubject]) state.examDone[currentSubject]={};
  if(pct===100){ for(const id of session.queue){ const r=rec(id); if(r.streak<3) r.streak=3; } } /* امتحان كامل بلا خطأ = إتقان أسئلته */
  state.examDone[currentSubject][session.kindKey]={pct, date:Date.now()};
  if(!state.history) state.history=[];
  state.history.unshift({id:Date.now()+"-"+Math.floor(Math.random()*1e6), subject:currentSubject, kindKey:session.kindKey, title:session.title, score:correct, total:session.queue.length, pct, date:Date.now(), queue:[...session.queue], answers:Object.assign({},session.answers), missed:[...missed], perUnit:JSON.parse(JSON.stringify(perUnit))});
  state.history=state.history.slice(0,40);
  saveState();
  finishSession(true);
}
function finishSession(submitted){
  stopTimer();
  const host=session.host, mode=session.mode, title=session.title;
  if(mode!=="exam") document.body.classList.remove("focus-mode"); /* نتيجة الامتحان تبقى بملء الشاشة حتى الإغلاق */
  let correct,total,missedIds=[],perUnit=session.perUnit||null;
  if(mode==="exam"){ total=session.queue.length; correct=session.correctCount; missedIds=session.missed||[]; }
  else if(mode==="weak"){ total=session.total0; correct=session.total0-(session.leftQueue?.length||0); missedIds=[...(session.leftQueue||session.queue)]; }
  else {
    total=Object.keys(session.results).length || session.queue.length;
    correct=session.correctCount;
    missedIds = mode==="flash" ? session.queue.filter(id=>session.answers[id]===FLASH_SENTINEL)
      : session.queue.filter(id=>session.answers[id]!==undefined && session.answers[id]!==QMAP.get(id).ans);
  }
  const pct=total?Math.round(correct/total*100):0;
  const lv=levelFor(pct);
  let advice="";
  if(missedIds.length) advice=`<p class="feedback bad" style="text-align:start">أخطاؤك حُفظت تلقائياً (${missedIds.length}). راجع شرح كل سؤال بالأسفل، ثم اضغط زر التدريب على الأخطاء.</p>`;
  const review = mode==="weak" ? "<p class='muted'>أنهيت تدريب الأخطاء. تقدّمك محفوظ في «نقاط ضعفي» لكل المواد.</p>"
    : session.queue.map(id=>{
      const q=QMAP.get(id); const isMissed=missedIds.includes(id); const yourSel=session.answers[id];
      return `<div class="review-item ${isMissed?'wrongd':'right'}">
        <h4 dir="auto">${esc(unitTitle(q))} · سؤال ${q.n} — ${qHtmlFor(q)}</h4>
        <div class="corr">الإجابة الصحيحة: <span dir="auto">${fmtFor(q,q.options[q.ans])}</span></div>
        ${isMissed&&yourSel!==undefined&&yourSel>=0?`<div class="yours">إجابتك: <span dir="auto">${esc(q.options[yourSel]??"")}</span></div>`:""}
        ${isMissed&&yourSel===undefined?`<div class="yours">لم تُجب عن هذا السؤال.</div>`:""}
        <p><b>لماذا؟</b> ${fmtFor(q,q.why)}</p></div>`;
    }).join("");
  const wkNow=weakIds();
  const breakdown = perUnit ? `<div class="breakdown">${cur().units.filter(u=>perUnit[u.id]).map(u=>{const b=perUnit[u.id];const p=Math.round(b.c/b.t*100);
    return `<div class="brow"><span>${esc(u.title.length>26?u.title.slice(0,26)+"…":u.title)}</span><span class="meter"><i class="${p>=70?'good':p>=45?'mid':'bad'}" style="width:${p}%"></i></span><span>${b.c}/${b.t} (${p}%)</span></div>`;}).join("")}</div>`:"";
  host.innerHTML=`<div class="session-card ${mode==="exam"?'result-card':''}">
    <div class="result-hero">
      <h2 style="margin:6px 0 14px">${esc(title)} — النتيجة</h2>
      <div class="result-score" style="--p:${pct}"><div><b>${correct}/${total}</b><span>${pct}%</span></div></div>
      <h3 style="margin:16px 0 4px">${lv.t}</h3><p class="muted" style="max-width:560px;margin:0 auto">${lv.d}</p>
    </div>
    ${advice}${breakdown}
    <div class="row-gap" style="justify-content:center;margin:20px 0 6px">
      ${wkNow.length?`<button class="btn btn-primary" id="resWeakBtn">درّبني على أخطائي (${wkNow.length})</button>`:""}
      <button class="btn btn-outline" id="resRetryBtn">إعادة نفس الجلسة</button>
      <button class="btn btn-light" data-goto-home="1" style="border:2px solid var(--line)">قائمة الامتحانات</button>
    </div>
    <h3 style="margin-top:24px">مراجعة الأسئلة</h3>
    <div class="review-list">${review}</div>
    ${mode==="exam"?`<div class="result-footer"><button class="btn btn-primary" id="resCloseBtn">إغلاق — العودة لقائمة الامتحانات</button></div>`:""}
  </div>`;
  const closeResult=()=>{ document.body.classList.remove("focus-mode"); host.innerHTML=""; renderExamsList(); window.scrollTo({top:0,behavior:"smooth"}); };
  host.querySelector("#resCloseBtn")?.addEventListener("click",closeResult);
  host.querySelector("#resWeakBtn")?.addEventListener("click",()=>{ document.body.classList.remove("focus-mode"); host.innerHTML=""; showView("weak"); startWeakDrill(); });
  host.querySelector("#resRetryBtn")?.addEventListener("click",()=>{ const cfg=session.lastCfg; startSession(cfg); });
  host.querySelector("[data-goto-home]")?.addEventListener("click",closeResult);
  session=null;
  renderSubjectTabs(); renderSideSubject(); renderExamProgress();
  if(mode==="weak") renderWeak();
  window.scrollTo({top:0,behavior:"smooth"});
}

/* ---------- سجل اختباراتي ---------- */
function renderHistory(){
  const host=$("#historyList"); if(!host) return;
  const filter=$("#historyFilter")?.value||"all";
  const all=state.history||[];
  const entries=all.filter(e=>filter==="all"||e.subject===filter);
  if(!all.length){
    host.innerHTML=`<div class="card all-mastered"><div class="big-emoji">◷</div><h3>لا توجد اختبارات مسجلة بعد</h3>
      <p class="muted">أي امتحان تسجّله — شامل أو لصفحة معينة — سيظهر هنا مع نتيجته وتاريخه، ويمكنك إعادة عرض نتيجته في أي وقت.</p>
      <div class="row-gap" style="justify-content:center"><button class="btn btn-primary" id="histGoExams">اذهب للامتحانات</button></div></div>`;
    $("#histGoExams")?.addEventListener("click",()=>showView("exam"));
    return;
  }
  if(!entries.length){
    host.innerHTML=`<div class="card"><p class="empty-note">لا اختبارات مسجلة في هذه المادة بعد.</p></div>`;
    return;
  }
  host.innerHTML=entries.map(e=>{
    const subj=SUBJECTS.find(s=>s.id===e.subject);
    const dt=new Date(e.date).toLocaleString("ar-EG",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"});
    return `<div class="hist-item">
      <div>
        <div class="hist-title"><span class="subj-dot" style="background:${subj?subj.color:'#888'}"></span>${esc(e.title)}</div>
        <div class="meta">${subj?esc(subj.name):e.subject} · ${dt} · ${e.total} أسئلة</div>
      </div>
      <div class="hist-score">${e.score}/${e.total}<span>${e.pct}%</span></div>
      <div class="hist-actions">
        <button class="btn btn-small btn-primary" data-hist-view="${e.id}">عرض النتيجة</button>
        <button class="btn btn-small btn-outline" data-hist-del="${e.id}">حذف</button>
      </div></div>`;
  }).join("");
  $$("[data-hist-view]").forEach(b=>b.addEventListener("click",()=>{
    const entry=(state.history||[]).find(x=>x.id===b.dataset.histView);
    if(entry) renderHistoryResult(entry);
  }));
  $$("[data-hist-del]").forEach(b=>b.addEventListener("click",()=>{
    if(!confirm("حذف هذا الاختبار من السجل؟")) return;
    state.history=(state.history||[]).filter(x=>x.id!==b.dataset.histDel);
    saveState(); renderHistory(); toast("حُذف من السجل");
  }));
}
function renderHistoryResult(entry){
  const host=$("#historyHost"); if(!host) return;
  const bank=BANK[entry.subject]; if(!bank) return;
  const lv=levelFor(entry.pct);
  const unitTitleFor=q=>bank.units.find(u=>u.id===q.unit)?.title||"";
  const breakdown=entry.perUnit?`<div class="breakdown">${bank.units.filter(u=>entry.perUnit[u.id]).map(u=>{const b=entry.perUnit[u.id];const p=Math.round(b.c/b.t*100);
    return `<div class="brow"><span>${esc(u.title.length>26?u.title.slice(0,26)+"…":u.title)}</span><span class="meter"><i class="${p>=70?'good':p>=45?'mid':'bad'}" style="width:${p}%"></i></span><span>${b.c}/${b.t} (${p}%)</span></div>`;}).join("")}</div>`:"";
  const review=entry.queue.map(id=>{
    const q=QMAP.get(id); if(!q) return "";
    const isMissed=(entry.missed||[]).includes(id); const yourSel=entry.answers?.[id];
    return `<div class="review-item ${isMissed?'wrongd':'right'}">
      <h4 dir="auto">${esc(unitTitleFor(q))} · سؤال ${q.n} — ${qHtmlFor(q)}</h4>
      <div class="corr">الإجابة الصحيحة: <span dir="auto">${fmtFor(q,q.options[q.ans])}</span></div>
      ${isMissed&&yourSel!==undefined&&yourSel>=0?`<div class="yours">إجابتك: <span dir="auto">${esc(q.options[yourSel]??"")}</span></div>`:""}
      ${isMissed&&yourSel===undefined?`<div class="yours">لم تُجب عن هذا السؤال.</div>`:""}
      <p><b>لماذا؟</b> ${fmtFor(q,q.why)}</p></div>`;
  }).join("");
  const dt=new Date(entry.date).toLocaleString("ar-EG",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"});
  document.body.classList.add("focus-mode");
  host.innerHTML=`<div class="session-card result-card">
    <div class="result-hero">
      <h2 style="margin:6px 0 6px">${esc(entry.title)} — النتيجة</h2>
      <p class="muted" style="margin:0 0 14px">${dt}</p>
      <div class="result-score" style="--p:${entry.pct}"><div><b>${entry.score}/${entry.total}</b><span>${entry.pct}%</span></div></div>
      <h3 style="margin:16px 0 4px">${lv.t}</h3><p class="muted" style="max-width:560px;margin:0 auto">${lv.d}</p>
    </div>
    ${breakdown}
    <h3 style="margin-top:24px">مراجعة الأسئلة — أخطاؤك مظللة بالأحمر</h3>
    <div class="review-list">${review}</div>
    <div class="result-footer"><button class="btn btn-primary" id="histCloseBtn">إغلاق — العودة للسجل</button></div>
  </div>`;
  host.querySelector("#histCloseBtn")?.addEventListener("click",()=>{
    document.body.classList.remove("focus-mode");
    host.innerHTML="";
    renderHistory();
    window.scrollTo({top:0,behavior:"smooth"});
  });
  window.scrollTo({top:0,behavior:"smooth"});
}

/* ---------- بدء الجلسات ---------- */
function fillPracticeSources(){
  const sel=$("#srcSelect"); if(!sel) return;
  let html=`<option value="all">كل أسئلة ${SUBJECTS.find(s=>s.id===currentSubject).name} (مختلط)</option>`;
  html+=cur().units.map(u=>`<option value="u${u.id}">${esc(u.title)}</option>`).join("");
  if(currentSubject==="english") html+=`<option value="vocab">المفردات فقط في السياق</option><option value="meaning">المعاني والمرادفات فقط</option><option value="grammar">القواعد فقط</option><option value="reading">القراءة فقط (6 و 7)</option>`;
  html+=`<option value="weak">نقاط ضعفي فقط (المعلم الذكي)</option>`;
  sel.innerHTML=html;
}
function startPractice(){
  if(!$("#srcSelect")) return; /* التدريب الفوري أُلغي من القائمة — الجلسات الآن عبر الامتحانات ونقاط الضعف */
  const src=$("#srcSelect").value, exact=$("#exactToggle").checked, flash=$("#flashToggle").checked;
  let pool=[];
  if(src==="all") pool=curQs().map(q=>q.id);
  else if(src.startsWith("u")) pool=curQs().filter(q=>q.unit===+src.slice(1)).map(q=>q.id);
  else if(src==="weak") pool=weakIds();
  else pool=curQs().filter(q=>q.cat===src).map(q=>q.id);
  if(!pool.length){ toast(src==="weak"?"لا توجد نقاط ضعف الآن — أخطئ أولاً في التدريب لتظهر هنا":"لا أسئلة في هذا الاختيار"); return; }
  const want=+$("#countSelect").value;
  const queue=want? sample(pool,want) : shuffle(pool);
  const cfg={mode:flash?"flash":"practice", title:flash?"بطاقات الحفظ":"تدريب فوري", host:$("#practiceHost"), queue, exact};
  sessionCfgStore(cfg); startSession(cfg);
  $("#practiceHost").scrollIntoView({behavior:"smooth"});
}
function startExamByKind(kind){
  const exact=$("#examExactToggle")?.checked||false;
  let queue,title;
  if(kind==="full"){ queue=shuffle(curQs().map(q=>q.id)); title="الامتحان الشامل — "+SUBJECTS.find(s=>s.id===currentSubject).name; }
  else if(kind==="random20"){ queue=sample(curQs().map(q=>q.id),20); title="امتحان عشوائي — 20 سؤالاً"; }
  else { const u=cur().units.find(x=>"u"+x.id===kind); queue=shuffle(curQs().filter(q=>q.unit===u.id).map(q=>q.id)); title="امتحان "+u.title; }
  const minutes=examMinutes(queue.length,kind);
  const cfg={mode:"exam", title, host:$("#examHost"), queue, exact, minutes, secondsLeft:minutes*60, kindKey:kind};
  sessionCfgStore(cfg); startSession(cfg);
  $("#examHost").scrollIntoView({behavior:"smooth"});
}
function startWeakDrill(onlyId, unitId){
  const ids=onlyId? [onlyId] : weakIds().filter(id=>!unitId || QMAP.get(id).unit===unitId);
  if(!ids.length){ toast("لا توجد أسئلة ضعيفة الآن في هذه المادة — أحسنت!"); return; }
  const cfg={mode:"weak", title:"تدريب المعلم الذكي على نقاط الضعف", host:$("#weakHost"), queue:shuffle(ids), exact:false};
  sessionCfgStore(cfg); startSession(cfg);
  $("#weakHost").scrollIntoView({behavior:"smooth"});
}

/* ---------- نقاط الضعف ---------- */
function teacherSummaryText(){
  const t=totals(), wk=weakIds();
  if(!t.attempts) return `لم تبدأ في <b>${SUBJECTS.find(s=>s.id===currentSubject).name}</b> بعد. ابدأ التدريب من أي قسم وسأحفظ كل خطأ وأدرّبك عليه.`;
  const wu=weakestUnit();
  let s=`في هذه المادة: متقن <b>${t.mastered}/${t.total}</b> ودقة <b>${t.accuracy}%</b>. `;
  if(wk.length) s+=`عندك <b>${wk.length} سؤال</b> يحتاج إتقاناً — أكثرها تكراراً: «${esc(QMAP.get(wk[0]).topic)}» (${esc(unitTitle(QMAP.get(wk[0])))}) . `;
  if(wu!==null) s+=`أضعف قسم حالياً: <b>${esc(cur().units.find(u=>u.id===wu).title)}</b>. `;
  s+= wk.length? "ابدأ تدريب الأخطاء بالأسفل حتى 3 صح متتالية لكل سؤال." : "لا أخطاء معلّقة — انتقل للامتحان الشامل.";
  return s;
}
function renderWeak(){
  $("#weakSummary").innerHTML=`
    <div class="teacher-avatar">AI</div>
    <div style="flex:1;min-width:260px"><p>${teacherSummaryText()}</p></div>
    ${weakIds().length?`<button class="btn btn-primary" id="weakDrillTop">ابدأ تدريب كل الأخطاء</button>`:""}`;
  $("#weakDrillTop")?.addEventListener("click",()=>startWeakDrill());
  const ids=weakIds();
  if(!ids.length){
    $("#weakList").innerHTML=`<div class="card all-mastered">
      <div class="big-emoji">🏆</div><h3>${totals().attempts?"لا توجد نقاط ضعف معلّقة في هذه المادة":"لا توجد مسجلة بعد"}</h3>
      <p class="muted">${totals().attempts?"كل سؤال أخطأت فيه أتقنته. حافظ على ذلك بامتحان شامل.":"تدرّب من أي قسم. كل خطأ سيظهر هنا تلقائياً ويدرّبك المعلم عليه."}</p>
      <div class="row-gap" style="justify-content:center">
        <button class="btn btn-primary" id="emptyTrainBtn">امتحان عشوائي 20 سؤالاً</button>
        <button class="btn btn-outline" id="emptyExamBtn">امتحان شامل</button></div></div>`;
    $("#emptyTrainBtn")?.addEventListener("click",()=>{ showView("exam"); startExamByKind("random20"); });
    $("#emptyExamBtn")?.addEventListener("click",()=>{ showView("exam"); startExamByKind("full"); });
    return;
  }
  $("#weakList").innerHTML=`<h2 class="section-title">قائمة التدريب (${ids.length}) — مرتبة: الأكثر خطأً أولاً</h2>`+ids.map(id=>{
    const q=QMAP.get(id), r=state.stats[id];
    return `<div class="weak-item">
      <div>
        <h4 dir="auto">${esc(unitTitle(q))} · سؤال ${q.n} — ${esc(q.q)}</h4>
        <div class="meta">${CAT_LABEL[q.cat]||q.cat} · ${esc(q.topic)} · محاولات: ${r.a} · صح: ${r.c} · خطأ: ${r.w}</div>
        <span class="answer-chip">الإجابة: <span dir="auto">${fmtFor(q,q.options[q.ans])}</span></span>
        <div class="err-pips">سلسلة الصح الحالية: ${[0,1,2].map(i=>`<span class="pip ${i<r.streak?'on':''}"></span>`).join("")} ${r.streak}/3 للإتقان</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button class="btn btn-small btn-primary" data-drill-one="${id}">درّبني على هذا</button>
        <button class="btn btn-small btn-outline" data-mark-mastered="${id}">اعتبره متقناً</button>
      </div></div>`;
  }).join("");
  $$("[data-drill-one]").forEach(b=>b.addEventListener("click",()=>startWeakDrill(b.dataset.drillOne)));
  $$("[data-mark-mastered]").forEach(b=>b.addEventListener("click",()=>{
    const id=b.dataset.markMastered; rec(id).streak=3; saveState(); renderWeak(); renderExamProgress(); renderSubjectTabs(); renderSideSubject(); toast("تم تعليمه كمتقن");
  }));
}

/* ---------- المعلم الذكي (شات) ---------- */
function addMsg(text, who="bot", actions=""){
  const log=$("#chatLog"); if(!log) return null;
  const d=document.createElement("div"); d.className="msg "+who;
  d.innerHTML=text+(actions?`<div class="msg-actions">${actions}</div>`:"");
  log.appendChild(d); log.scrollTop=log.scrollHeight;
  $$("[data-teacher-act]",d).forEach(el=>el.addEventListener("click",()=>{
    const a=el.dataset.teacherAct;
    if(a==="weak"){ showView("weak"); startWeakDrill(); }
    if(a==="random"){ showView("exam"); startExamByKind("random20"); }
    if(a==="full"){ showView("exam"); startExamByKind("full"); }
    if(a==="writing"){ showView("writing"); }
  }));
  $$("[data-practice-unit]",d).forEach(el=>el.addEventListener("click",()=>{ showView("exam"); startExamByKind("u"+el.dataset.practiceUnit); }));
  return d;
}
function teacherAnalysisHtml(){
  const t=totals(), wk=weakIds(), wu=weakestUnit();
  const topTopic = wk.length? QMAP.get(wk[0]).topic : null;
  return `<h3 class="card-title">تحليل المعلم — ${SUBJECTS.find(s=>s.id===currentSubject).name}</h3>
    <div class="analysis-rows">
      <div class="arow"><span>أسئلة متقنة</span><b>${t.mastered}/${t.total}</b></div>
      <div class="arow"><span>الدقة الإجمالية</span><b>${t.accuracy===null?"—":t.accuracy+"%"}</b></div>
      <div class="arow"><span>نقاط ضعف معلّقة</span><b>${wk.length}</b></div>
      ${wu!==null?`<div class="arow"><span>أضعف قسم</span><b>${esc(cur().units.find(u=>u.id===wu).title)}</b></div>`:""}
      ${topTopic?`<div class="arow"><span>أكثر موضوع تتكرر أخطاؤه</span><b>${esc(topTopic)}</b></div>`:""}
    </div>
    ${wk.length?`<p class="muted" style="margin:10px 0 0">التالي: تدريب هذه الأخطاء حتى 3 صح متتالية لكل سؤال.</p>`:`<p class="muted" style="margin:10px 0 0">لا أخطاء معلّقة حالياً في هذه المادة.</p>`}`;
}
function renderTeacherSide(){
  const ta=$("#teacherAnalysis"); if(ta) ta.innerHTML=teacherAnalysisHtml();
  const tp=$("#teacherPlan"); if(tp) tp.innerHTML=planStepsHtml();
  const t=totals();
  const cs=$("#chatStatus"); if(cs) cs.textContent=t.attempts?`متقن ${t.mastered}/${t.total} · دقة ${t.accuracy}% · ضعف ${weakIds().length}`:"لم تبدأ بعد في هذه المادة";
  const cl=$("#chatSubjectLine"); if(cl) cl.textContent=SUBJECTS.find(s=>s.id===currentSubject).name+" — متصل بتقدمك المحفوظ";
}
function teacherReply(raw){
  const t=raw.toLowerCase();
  const has=(...ws)=>ws.some(w=>t.includes(w));
  const wk=weakIds(), tot=totals();
  const actWeak = wk.length?`<button class="btn btn-small btn-primary" data-teacher-act="weak">درّبني على أخطائي (${wk.length})</button>`:"";
  const actTrain=`<button class="btn btn-small btn-outline" data-teacher-act="random">امتحان عشوائي 20 سؤالاً</button>`;
  const actFull=`<button class="btn btn-small btn-outline" data-teacher-act="full">امتحان شامل</button>`;

  if(currentSubject==="english"){
    if(has("since")) return {text:"<b>since</b> + نقطة بداية: since last June../ since 2020. · <b>for</b> + مدة: for 15 years.\nحيلة الحفظ: مدة رقمية ← for، نقطة محددة ← since.\nمن أسئلتك: «same TV <b>for</b> 15 years» و«laptop <b>since</b> last June».",
      actions:`<button class="btn btn-small btn-primary" data-practice-unit="2">تدرّب على Worksheet 2</button>`};
    if(has("future perfect","by the time","will have been")) return {text:"<b>By the time + مضارع بسيط</b> (arrive, calls)، وبعده:\n• <b>will have + تصريف ثالث</b>: will have turned one year old\n• <b>will have been + ing</b>: will have been <b>waiting/living</b>.\nمثالك: «By the time he <b>calls</b> back, we will have been <b>sleeping</b> for hours.»",
      actions:`<button class="btn btn-small btn-primary" data-practice-unit="3">تدرّب على Worksheet 3</button>`};
    if(has("neither")) return {text:"مع <b>Neither ... nor</b> الفعل يطابق الاسم <b>الأقرب</b>:\n«Neither Nada nor her friends <b>share</b>...» لأن friends جمع وأقرب للفعل."};
    if(has("present perfect","have visited")) return {text:"<b>Present Perfect = have/has + التصريف الثالث</b>:\nI <b>have visited</b> many places. / I <b>have had</b> my laptop since last June. / I <b>haven't</b> bought books online <b>yet</b>."};
    if(has("so that","in order")) return {text:"<b>so that + جملة كاملة</b>: He put on his glasses <b>so that he could see</b>.\n<b>in order to + فعل</b> بدون فاعل: in order to see."};
    if(has("emphasis","توكيد","does play")) return {text:"التوكيد بالمضارع: <b>does + فعل أصلي</b>: That child <b>does play</b> quietly.\nفي الماضي مع yesterday: I <b>did go</b> yesterday."};
    if(has("كتابة","مقال","sheikh","sport","essay","الشيخ")) return {text:"في <b>Worksheet 8</b>: مقال عن Sheikh Al-Subaie من الجدول (6.5 مليار، 1333H Onaizah، وظائف مبكرة، Al-Belad Bank، جائزة الملك فيصل) وفقرة My Favourite Sport = football.\nافتح قسم الكتابة واكتب من الذاكرة وقارن.",
      actions:`<button class="btn btn-small btn-primary" data-teacher-act="writing">افتح تدريب الكتابة</button>`};
    if(has("king","عبدالعزيز","غذاء","food","قراءة")) return {text:"<b>King Abdul Aziz:</b> سلطان نجد 1921، الرياض بـ60 رجلاً، Hofuf من الأتراك 1913، مات 1953.\n<b>الغذاء:</b> كربوهيدرات في الخبز والسكر، بروتين في البيض والحليب، دهون في الزبدة والزيت.",
      actions:`<button class="btn btn-small btn-primary" data-practice-unit="6">تدرّب على القراءة</button>`};
  }
  if(has("أخطائ","اخطائ","ضعف","مستو")){
    if(!tot.attempts) return {text:`لم تبدأ في <b>${SUBJECTS.find(s=>s.id===currentSubject).name}</b> بعد، فليس عندي بيانات عن أخطائك. ابدأ بأي تدريب وسأحفظ كل خطأ.` , actions:actTrain};
    const top=wk.slice(0,5).map(id=>{const q=QMAP.get(id);return `• <b>${esc(unitTitle(q))}</b> (${esc(q.topic)}): الإجابة «<span dir="auto">${fmtFor(q,q.options[q.ans])}</span>» — أخطأت ${state.stats[id].w} مرة.`;}).join("\n");
    const wu=weakestUnit();
    return {text:`تحليلي في هذه المادة: متقن <b>${tot.mastered}/${tot.total}</b>، الدقة <b>${tot.accuracy}%</b>${wu!==null?`، أضعف قسم <b>${esc(cur().units.find(u=>u.id===wu).title)}</b>`:""}.\n${wk.length?"أكثر أخطائك تكراراً:\n"+top:"لا توجد أخطاء معلّقة — أحسنت!"}`, actions:actWeak+actTrain};
  }
  if(has("أصعب","اشرح لي سؤال","سؤال أخطأت")){
    if(!wk.length) return {text:"ليست عندك أخطاء معلّقة الآن في هذه المادة. تدرّب أولاً وسأشرح لك أي سؤال تخطئ فيه.", actions:actTrain};
    const q=QMAP.get(wk[0]);
    return {text:`أصعب سؤال عليك حالياً (${esc(unitTitle(q))} — ${esc(q.topic)}):\n<span dir="auto">${esc(q.q)}</span>\nالإجابة: <b dir="auto">${fmtFor(q,q.options[q.ans])}</b>\nلماذا؟ ${fmtFor(q,q.why)}`, actions:actWeak};
  }
  if(has("خطة","خطه","الليلة","ابدأ من أين","من أين أبدأ")){
    return {text:`خطة ${SUBJECTS.find(s=>s.id===currentSubject).name} المقترحة لك الآن:\n1) تدرّب قسماً قسماً مع الشرح الفوري (متقن حالياً ${tot.mastered}/${tot.total})\n2) عالج نقاط الضعف (${wk.length}) حتى 3 صح متتالية\n3) امتحن كل قسم من قائمة الامتحانات\n4) اختم بالامتحان الشامل بوقت`, actions:actWeak+actFull};
  }
  if(has("درّبني","دربني","درّب","تدريب","اختبرني","امتحان","شامل")){
    const isExam=has("امتحان","شامل","اختبر");
    if(isExam) return {text:`الامتحان الشامل = كل أسئلة ${SUBJECTS.find(s=>s.id===currentSubject).name} (${tot.total}) مختلطة بوقت وبدون شرح. في النهاية مراجعة كاملة وكل خطأ يدخل نقاط الضعف.`, actions:actFull+actWeak};
    return {text: wk.length?`عندي لك <b>${wk.length} سؤال</b> في قائمة الضعف. سنكررها حتى 3 إجابات صح متتالية لكل سؤال.`:`لا توجد أخطاء معلّقة حالياً. الأفضل: تدريب مختلط أو امتحان شامل لتظهر أي أخطاء جديدة.`, actions:actWeak+actTrain+actFull};
  }
  if(has("مرحبا","سلام","اهلا","أهلا")) return {text:`أهلاً بك في ${SUBJECTS.find(s=>s.id===currentSubject).name}! متقن حالياً: <b>${tot.mastered}/${tot.total}</b>${tot.attempts?`، الدقة ${tot.accuracy}%`:""}. اسألني عن أخطائك أو أي نقطة، أو قل «درّبني».`};
  // بحث عام في موضوعات الأسئلة الحالية
  const words=raw.split(/\s+/).filter(w=>w.length>2 && !["اشرح","لي","ما","هو","هي","في","من","إلى","على","عن","هذا","هذه"].includes(w));
  const cand=words.map(w=>curQs().find(q=>isWeak(q.id)&&q.topic.includes(w)) || curQs().find(q=>q.topic.includes(w)) || curQs().find(q=>q.q.includes(w))).find(Boolean);
  if(cand) return {text:`وجدت لك سؤالاً عن «${esc(cand.topic)}»:\n<span dir="auto">${esc(cand.q)}</span>\nالإجابة: <b dir="auto">${esc(cand.options[cand.ans])}</b>\nلماذا؟ ${esc(cand.why)}`, actions:actWeak+actTrain};
  return {text:`أستطيع مساعدتك في ${SUBJECTS.find(s=>s.id===currentSubject).name}:\n• تحليل أخطائك («ما هي أخطائي؟»)\n• شرح أصعب سؤال عليك\n• جلسة تدريب على الأخطاء أو امتحان شامل\nمستواك الآن: متقن ${tot.mastered}/${tot.total}، نقاط ضعف: ${wk.length}.`, actions:actWeak+actTrain+actFull};
}
function resetChat(){
  const log=$("#chatLog"); if(!log) return;
  log.innerHTML=""; delete log.dataset.ready;
  renderTeacherSide();
  const chips = currentSubject==="english"
    ? ["ما هي أخطائي الآن؟","اشرح since و for","اشرح Future Perfect","درّبني على نقاط ضعفي","كيف أكتب مقال الشيخ؟"]
    : ["ما هي أخطائي الآن؟","اشرح لي أصعب سؤال أخطأت فيه","اعمل لي خطة الليلة","درّبني على نقاط ضعفي","اختبرني بامتحان شامل"];
  $("#chatChips").innerHTML=chips.map(c=>`<button type="button" class="chip" data-chip="${esc(c)}">${esc(c)}</button>`).join("");
  $$("[data-chip]").forEach(b=>b.addEventListener("click",()=>{ $("#chatInput").value=b.dataset.chip; $("#chatForm").requestSubmit(); }));
  const t=totals();
  addMsg(`أهلاً! أنا <b>المعلم الذكي</b> لمادة <b>${SUBJECTS.find(s=>s.id===currentSubject).name}</b>، وأتابع تقدّمك المحفوظ هنا.\n${t.attempts?`حتى الآن: متقن <b>${t.mastered}/${t.total}</b>، الدقة <b>${t.accuracy}%</b>، نقاط ضعف معلّقة: <b>${weakIds().length}</b>. اسألني عن أخطائك أو أي شرح، أو اطلب جلسة تدريب.`:`ابدأ بالتدريب من أي قسم، وسأحفظ أخطاءك وأدرّبك عليها. أو اسألني مباشرة عن شرح أي نقطة.`}`,
    "bot", t.attempts?`<button class="btn btn-small btn-primary" data-teacher-act="weak">درّبني على أخطائي</button>`:`<button class="btn btn-small btn-primary" data-teacher-act="random">ابدأ امتحاناً عشوائياً</button>`);
  log.dataset.ready="1";
}
$("#chatForm")?.addEventListener("submit", e=>{
  e.preventDefault();
  const inp=$("#chatInput"); const v=inp.value.trim(); if(!v) return;
  addMsg(esc(v),"user"); inp.value="";
  const log=$("#chatLog");
  const thinking=document.createElement("div"); thinking.className="msg bot"; thinking.textContent="أفكّر في تقدّمك وأخطائك..."; log.appendChild(thinking); log.scrollTop=log.scrollHeight;
  setTimeout(()=>{ thinking.remove(); const r=teacherReply(v); addMsg(r.text,"bot",r.actions||""); renderTeacherSide(); },450);
});
$("#teacherDrillBtn")?.addEventListener("click",()=>{ showView("weak"); startWeakDrill(); });
$("#teacherTrainBtn")?.addEventListener("click",()=>{ showView("exam"); startExamByKind("random20"); });
$("#teacherFullBtn")?.addEventListener("click",()=>{ showView("exam"); startExamByKind("full"); });

/* ---------- الكتابة (إنجليزي) ---------- */
let writingRendered=false;
function normalizeWords(s){ return s.toLowerCase().replace(/[^a-z0-9\s']/g," ").split(/\s+/).filter(Boolean); }
function similarity(user, model){
  const u=normalizeWords(user), m=normalizeWords(model);
  if(!m.length) return 0;
  const count={}; u.forEach(w=>count[w]=(count[w]||0)+1);
  let hit=0; for(const w of m){ if(count[w]>0){hit++;count[w]--;} }
  return Math.round(hit/m.length*100);
}
function renderWriting(){
  if(writingRendered || currentSubject!=="english") return; writingRendered=true;
  const W=cur().writing||WRITING;
  $("#writingHost").innerHTML=W.map(w=>`
    <div class="card" style="margin-bottom:18px">
      <h2 style="margin-top:0">${esc(w.title)} <span class="tag">Worksheet 8</span></h2>
      <p dir="auto" style="font-weight:800">${esc(w.prompt)}</p>
      <table class="fact-table">${w.table.map(r=>`<tr><td dir="auto">${esc(r[0])}</td><td dir="auto">${esc(r[1])}</td></tr>`).join("")}</table>
      <div class="kw-chips">${w.keywords.map(k=>`<span dir="auto">${esc(k)}</span>`).join("")}</div>
      <p class="muted">احفظ الجدول والكلمات المفتاحية، ثم اكتب المقال كاملاً من ذاكرتك هنا، وقارن بالنموذج:</p>
      <textarea class="write-area" id="ta-${w.id}" dir="auto" placeholder="Write your essay here from memory..."></textarea>
      <div class="sim-bar" id="sim-${w.id}" hidden></div>
      <div class="row-gap">
        <button class="btn btn-small btn-primary" data-write-check="${w.id}">قارن بما كتبته</button>
        <button class="btn btn-small btn-outline" data-write-model="${w.id}">إظهار النموذج</button>
        <button class="btn btn-small btn-outline" data-write-clear="${w.id}">مسح</button>
      </div>
      <div class="model-box" id="model-${w.id}" dir="auto" hidden>${esc(w.model)}</div>
    </div>`).join("");
  W.forEach(w=>{
    $(`[data-write-check="${w.id}"]`).addEventListener("click",()=>{
      const val=$(`#ta-${w.id}`).value.trim(); const bar=$(`#sim-${w.id}`); bar.hidden=false;
      if(!val){ bar.innerHTML="اكتب أولاً ثم قارن."; return; }
      const pct=similarity(val,w.model);
      const missing=w.keywords.filter(k=>similarity(val,k)<60);
      bar.innerHTML=`<span>تشابه كلماتك مع النموذج: <b style="color:#ccd6b4">${pct}%</b></span>
        <span class="meter" style="flex:1"><i style="width:${pct}%"></i></span>
        ${missing.length?`<span class="muted">ناقصك تقريباً: ${missing.map(esc).join(" · ")}</span>`:`<span style="color:#a9c69a">كل الكلمات المفتاحية موجودة — أحسنت!</span>`}`;
    });
    $(`[data-write-model="${w.id}"]`).addEventListener("click",e=>{ const m=$(`#model-${w.id}`); m.hidden=!m.hidden; e.target.textContent=m.hidden?"إظهار النموذج":"إخفاء النموذج"; });
    $(`[data-write-clear="${w.id}"]`).addEventListener("click",()=>{ $(`#ta-${w.id}`).value=""; $(`#sim-${w.id}`).hidden=true; });
  });
}

/* ---------- أحداث البدء ---------- */
$("#startPracticeBtn")?.addEventListener("click", startPractice);
$("#historyFilter")?.addEventListener("change", renderHistory);

function renderAll(){
  renderSubjectTabs(); renderSideSubject(); renderExamProgress();
  renderExamsList(); renderWeak(); renderTeacherSide();
}

/* ---------- تهيئة ---------- */
renderCountdown();
if(!BANK[currentSubject]) currentSubject="english";
$("#topCountdown").hidden = currentSubject!=="english";
$("#examPageSubject").textContent = SUBJECTS.find(s=>s.id===currentSubject).name;
renderSubjectTabs();
renderSideSubject();
renderExamProgress();
renderWriting();
resetChat();
renderAll();
