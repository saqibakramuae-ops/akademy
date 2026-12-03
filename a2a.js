/* From A to A* — interactive masterclass view for Akademy.
   Data lives in a2a-data.js (window.A2A). Entry point: openA2A(key, sectionIndex). */
(function(){
'use strict';
const E=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const CONN=/(^|[.!?]\s+)(NOW JUDGE|This is because|This means that|This means|This leads to|As a result|Furthermore|In addition|However|Nevertheless|Although|Compared with|Overall|Therefore)/g;
const conn=t=>E(t).replace(CONN,(m,a,b)=>a+'<b class="cn">'+b+'</b>');
let ST=null;
const SK=()=>'akademy_a2a_'+((typeof USER!=='undefined'&&USER)?USER:'guest');
function load(){
  if(ST)return ST;
  try{ST=JSON.parse(localStorage.getItem(SK()))||{};}catch(e){ST={};}
  ['t','c','s','v'].forEach(k=>{ST[k]=ST[k]||{};});return ST;}
function save(){try{localStorage.setItem(SK(),JSON.stringify(ST));}catch(e){}}
const tariffs=()=>(window.A2A&&window.A2A.tariffs)||[];
const byKey=k=>tariffs().find(t=>t.key===String(k));
const legFor=(T,k)=>(T.legend||[]).find(x=>x.k===k)||{};
const colOf=(T,k)=>legFor(T,k).color||'blue';
const ta=(id,ph,rows)=>{const v=E(load().t[id]||'');return `<textarea class="a2-ta" rows="${rows||3}" placeholder="${E(ph||'Type your answer…')}" oninput="A2.sv('${id}',this.value)">${v}</textarea>`;};
const noteBox=(label,text)=>`<div class="a2-note"><div class="a2-nl">${E(label)}</div><p>${E(text)}</p></div>`;
const takeBox=t=>`<div class="a2-take"><div class="a2-nl">KEY TAKEAWAY</div><p>${E(t)}</p></div>`;
const revBtn=(tid,show,hide)=>`<button class="a2-btn" data-show="${E(show)}" data-hide="${E(hide||'Hide')}" onclick="A2.tg(this,'${tid}')">${E(show)}</button>`;
let UID=0; const nid=p=>'a2x'+p+(++UID);

/* ---------- model answer (coloured, clickable segments) ---------- */
function modelHTML(T,parts,titles,qtext){
  const gid=nid('m'); const groups={}; const order=[];
  parts.forEach(s=>{const p=s.p||0;if(!(p in groups)){groups[p]=[];order.push(p);}groups[p].push(s);});
  const used=[];parts.forEach(s=>{if(used.indexOf(s.k)<0)used.push(s.k);});
  let h=`<div class="a2-model" id="${gid}">`;
  if(qtext)h+=`<div class="a2-q"><span>Question</span>${E(qtext)}</div>`;
  h+=`<div class="a2-mtools"><div class="a2-legend">`;
  used.forEach(k=>{const l=legFor(T,k);h+=`<button class="a2-chip c-${l.color||'blue'}" onclick="A2.hl('${gid}','${k}',this)" title="${E(l.desc||'')}"><b>${E(k)}</b> ${E((l.label||'').replace(/^\S+ – /,''))}</button>`;});
  h+=`</div><button class="a2-btn ghost" onclick="A2.labels('${gid}',this)">Hide labels</button></div>`;
  order.forEach((p,i)=>{
    h+=`<div class="a2-para">${(titles&&titles[p])?`<div class="a2-ptitle">${E(titles[p])}</div>`:''}<p>`;
    groups[p].forEach(s=>{const l=legFor(T,s.k);
      h+=`<span class="a2-seg c-${l.color||'blue'}" data-k="${E(s.k)}" data-lab="${E(s.k)}" onclick="A2.seg(this,'${gid}')">${E(s.t)}</span> `;});
    h+=`</p></div>`;});
  h+=`<div class="a2-info" id="${gid}-i">Tap any sentence to see what it is doing in the answer.</div></div>`;
  return h;
}

/* ---------- block renderers ---------- */
const R={};
R.question=(b)=>`<div class="a2-q"><span>${E(b.label||'Examination question')}</span>${E(b.q)}</div>`;
R.text=b=>`<p class="a2-p">${E(b.text)}</p>`;
R.note=b=>noteBox(b.label||'Mr Akram’s Discussion Example',b.text);
R.takeaway=b=>takeBox(b.text);
R.approach=b=>{let h=`<div class="a2-blk"><h3>${E(b.title)}</h3><div class="a2-appr">`;
  (b.parts||[]).forEach(p=>{h+=`<div class="a2-ap c-${p.color||'blue'}"><b>${E(p.label)}</b><span>${E(p.text)}</span></div>`;});
  return h+`</div>${b.foot?`<p class="a2-sub">${E(b.foot)}</p>`:''}</div>`;};
R.bar=b=>{let h=`<div class="a2-blk"><h3>${E(b.title)}</h3><div class="a2-bar">`;
  b.parts.forEach(p=>{h+=`<div class="c-${p.color}" style="flex:${p.pct}"><b>${p.pct}%</b><span>${E(p.label)}</span></div>`;});return h+`</div></div>`;};
R.ear=b=>`<div class="a2-blk">${b.title?`<h3>${E(b.title)}</h3>`:''}<div class="a2-ear"><div class="c-blue"><span>EVIDENCE</span>${E(b.e)}</div><i>+</i><div class="c-purple"><span>ACTION</span>${E(b.a)}</div><i>+</i><div class="c-green"><span>RELEVANCE</span>${E(b.r)}</div><i>=</i><div class="c-amber"><span>EFFECTIVE APPLICATION</span>Use the evidence, do something with it, show why it matters</div></div></div>`;
R.link46=b=>`<div class="a2-blk"><h3>${E(b.title)}</h3><div class="a2-l46"><div><b>4 marks – KAAA</b><span>One point</span><ul><li>Knowledge (1)</li><li>Application 1 (1)</li><li>Application 2 (1)</li><li>Analysis (1)</li></ul><em>One paragraph</em></div><div><b>6 marks – KAA + KAA</b><span>Two distinct points</span><ul><li>Point 1: K (1), App (1), Analysis (1)</li><li>Point 2: K (1), App (1), Analysis (1)</li></ul><em>Two paragraphs</em></div></div></div>`;
R.case=function(b){
  const id=nid('c'); const sp=b.spans||[]; const legend=b.legend||[];
  const used={};
  let h=`<div class="a2-blk"><h3>Case study – ${E(b.name)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}<div class="a2-legend">`;
  legend.forEach(l=>{h+=`<span class="a2-chip c-${l.color}"><b>${E(l.k)}</b> ${E(l.label)}</span>`;});
  h+=`</div><div class="a2-case" id="${id}">`;
  (b.paras||[]).forEach(p=>{
    const hits=[];sp.forEach((s,i)=>{if(used[i])return;const ix=p.indexOf(s.s);if(ix>=0)hits.push({i,ix,end:ix+s.s.length});});
    hits.sort((a,c)=>a.ix-c.ix);let pos=0,out='';
    hits.forEach(x=>{if(x.ix<pos)return;used[x.i]=1;const s=sp[x.i];const lg=legend.find(l=>l.k===s.k)||{};
      out+=E(p.slice(pos,x.ix))+`<mark class="a2-sp c-${lg.color||'blue'}" data-n="${E(s.n)}" data-k="${E(s.k)}" onclick="A2.sp(this,'${id}')">${E(p.slice(x.ix,x.end))}</mark>`;pos=x.end;});
    out+=E(p.slice(pos));h+=`<p>${out}</p>`;});
  h+=`</div><div class="a2-info" id="${id}-i">Tap a highlighted phrase.</div>${b.src?`<p class="a2-src">${E(b.src)}</p>`:''}</div>`;
  return h;};
R.reveal=b=>{let h=`<div class="a2-blk"><h3>${E(b.title)}</h3>`;
  b.items.forEach((it,i)=>{const id=nid('r');const tid=`${b._id}-${i}`;
    h+=`<div class="a2-card"><div class="a2-cq">${E(it.q)}</div>${ta(tid,it.ph)}<div class="a2-row">${revBtn(id,'Show Mr Akram’s reference','Hide reference')}</div><div class="a2-ans" id="${id}"><span>Reference</span>${E(it.a)}</div></div>`;});
  return h+`</div>`;};
R.compare=b=>{let h=`<div class="a2-blk"><h3>${E(b.title)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}<div class="a2-cmp n${b.items.length}">`;
  b.items.forEach(it=>{const id=nid('n');h+=`<div class="a2-cc k-${it.kind||'mid'}"><div class="a2-ccl">${E(it.label)}</div><p>${E(it.text)}</p>${it.note?`${revBtn(id,'Why?','Hide')}<div class="a2-ans" id="${id}">${E(it.note)}</div>`:''}</div>`;});
  h+=`</div>`;
  if(b.questions){h+=`<div class="a2-qs">`;b.questions.forEach((q,i)=>{const id=nid('q');
    if(q.a)h+=`<div class="a2-card"><div class="a2-cq">${i+1}. ${E(q.q)}</div>${ta(`${b._id}-q${i}`,'Type your answer…',2)}${revBtn(id,q.lab?'Check against the responses':'Show reference answer','Hide')}<div class="a2-ans" id="${id}"><span>${E(q.lab||'Mr Akram’s reference')}</span>${E(q.a)}</div></div>`;
    else h+=`<div class="a2-card"><div class="a2-cq">${i+1}. ${E(q.q)}</div>${ta(`${b._id}-q${i}`,'Type your answer…',2)}</div>`;});h+=`</div>`;}
  if(b.ref){const id=nid('q');h+=`<div class="a2-row">${revBtn(id,'Show Mr Akram’s reference','Hide reference')}</div><div class="a2-ans" id="${id}"><span>Mr Akram’s reference</span>${E(b.ref)}</div>`;}
  if(b.note)h+=noteBox('Mr Akram’s Discussion Example',b.note);
  return h+`</div>`;};
R.twochain=b=>{const col=(c,t)=>`<div class="a2-tc"><h4>${E(t.title)}</h4>${t.items.map((x,i)=>`<div class="a2-tcs c-${c}">${E(x)}</div>${i<t.items.length-1?'<i>↓</i>':''}`).join('')}</div>`;
  return `<div class="a2-blk"><div class="a2-two">${col('blue',b.a)}${col('green',b.b)}</div></div>`;};
R.ladder=b=>`<div class="a2-blk"><h3>${E(b.title)}</h3><ol class="a2-lad">${b.items.map((x,i)=>{const p=x.indexOf(':');const head=p>0?x.slice(0,p):'',rest=p>0?x.slice(p+1):x;return `<li style="--i:${i}"><b>${E(head)}</b><span>${E(rest.trim())}</span></li>`;}).join('')}</ol></div>`;
R.versus=b=>{let h=`<div class="a2-blk"><h3>${E(b.title)}</h3><div class="a2-vs">`;
  b.items.forEach((it,i)=>{const id=`${b._id}-${i}`;h+=`<div class="a2-card"><div class="a2-vl">${E(it.label||'')}</div><div class="a2-vsr"><b class="c-blue">${E(it.a)}</b><i>VS</i><b class="c-green">${E(it.b)}</b></div><div class="a2-cq">${E(it.q)}</div>${ta(id,'Which is more significant, and why?',2)}</div>`;});
  h+=`</div>`;if(b.note)h+=noteBox('Mr Akram’s Discussion Example',b.note);return h+`</div>`;};
R.langbank=b=>{let h=`<div class="a2-blk"><h3>${E(b.title)}</h3><div class="a2-lang">`;b.groups.forEach(g=>{h+=`<div><b>${E(g.t)}</b>${g.items.map(x=>`<span>${E(x)}</span>`).join('')}</div>`;});return h+`</div></div>`;};
R.lesson=b=>`<div class="a2-blk"><h3>${E(b.title)}</h3><div class="a2-les">${b.items.map(x=>`<div><b>${E(x.m)}</b><span>${E(x.t)}</span></div>`).join('')}</div><p class="a2-sub">${E(b.foot||'')}</p></div>`;
R.splitdef=b=>{const id=nid('s');let h=`<div class="a2-blk"><h3>${E(b.title)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}${b.q?`<div class="a2-q"><span>Question</span>${E(b.q)}</div>`:''}<div class="a2-split">`;
  b.parts.forEach((p,i)=>{h+=`<button class="a2-sd c-${p.k==='K'?'blue':'green'}" onclick="A2.flip(this)"><span>${E(p.label)}</span><b>${E(p.text)}</b><em>${E(p.why)}</em></button>`;});
  h+=`</div><div class="a2-row">${revBtn(id,'Show complete definition','Hide')}</div><div class="a2-ans" id="${id}"><span>Complete definition</span><b>${E(b.complete)}</b>${b.score?`<p>${E(b.score)}</p>`:''}</div></div>`;return h;};
R.tryit=function(b){let h=`<div class="a2-blk"><h3>${E(b.title)}</h3>${b.q?`<div class="a2-q"><span>Task</span>${E(b.q)}</div>`:''}`;
  (b.given||[]).forEach(g=>{h+=`<div class="a2-step c-${g.k==='K'?'blue':'green'}"><span>${E(g.label)}</span>${E(g.text)}</div>`;});
  const rid=nid('t');
  b.ask.forEach((a,i)=>{const id=`${b._id}-${i}`;h+=`<div class="a2-step ask c-${a.k==='K'?'blue':(a.k==='D'?'green':'red')}"><span>${E(a.label)}</span><div class="a2-cq">${E(a.prompt)}</div>${ta(id,'Type your answer…',a.ref&&a.ref.length>160?5:3)}<div class="a2-ans" data-g="${rid}"><span>${E(b.refnote||'Mr Akram’s reference')}</span>${E(a.ref)}</div></div>`;});
  h+=`<div class="a2-row"><button class="a2-btn" onclick="A2.revG(this,'${rid}')" data-show="Check against Mr Akram’s reference" data-hide="Hide reference">Check against Mr Akram’s reference</button></div>`;
  if(b.complete)h+=`<div class="a2-ans" data-g="${rid}"><span>Complete definition</span><b>${E(b.complete)}</b></div>`;
  return h+`</div>`;};
R.stepper=function(b){
  const id=nid('p');const n=b.steps.length;const T=b._T;let h=`<div class="a2-blk" id="${id}" data-n="${n}" data-shown="${b.mode==='try'?n:1}"><h3>${E(b.title)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}`;
  if(b.mode==='explore'){
    h+=`<div class="a2-row"><button class="a2-btn" onclick="A2.next('${id}')">Next step ↓</button><button class="a2-btn ghost" onclick="A2.all('${id}')">Show whole chain</button><button class="a2-btn ghost" onclick="A2.cn('${id}',this)">Hide connectives</button><button class="a2-btn ghost" onclick="A2.rst('${id}')">Reset</button></div>`;
    h+=`<div class="a2-chain hl">`;
    b.steps.forEach((s,i)=>{const c=colOf(T,s.k);h+=`<div class="a2-st c-${c}${i===0?' on':''}" data-i="${i}"><div class="a2-stl"><b>${E(s.label)}</b>${s.marks?`<em>${E(s.marks)}</em>`:''}</div><p>${conn(s.text)}</p></div>${i<n-1?`<div class="a2-arr${i===0?' on':''}" data-i="${i}">↓</div>`:''}`;});
    h+=`</div>`;
    if(b.instr)h+=`<div class="a2-instr"><b>Student instructions</b> ${E(b.instr)}</div>`;
    if(b.remember)h+=`<div class="a2-instr"><b>Remember</b> ${E(b.remember)}</div>`;
  }else{
    const rid=nid('t');
    h+=`<div class="a2-chain">`;
    b.steps.forEach((s,i)=>{const c=colOf(T,s.k);const tid=`${b._id}-${i}`;
      if(s.given){h+=`<div class="a2-st c-${c} on"><div class="a2-stl"><b>${E(s.label)}</b><em>given</em></div><p>${conn(s.text)}</p></div>`;}
      else{h+=`<div class="a2-st ask c-${c} on"><div class="a2-stl"><b>${E(s.label)}</b></div>${s.hint?`<div class="a2-hint">${E(s.hint)}</div>`:''}${ta(tid,'Type your answer…',s.ref&&s.ref.length>150?4:3)}<div class="a2-ans" data-g="${rid}"><span>Mr Akram’s reference</span>${conn(s.ref)}</div></div>`;}
      if(i<n-1)h+=`<div class="a2-arr on">↓</div>`;});
    h+=`</div><div class="a2-row"><button class="a2-btn" onclick="A2.revG(this,'${rid}')" data-show="Check against Mr Akram’s reference" data-hide="Hide reference">Check against Mr Akram’s reference</button></div>`;
  }
  return h+`</div>`;};
R.examiner=function(b){let h=`<div class="a2-blk"><h3>${E(b.title)}</h3>${b.q?`<div class="a2-q"><span>Question</span>${E(b.q)}</div>`:''}<div class="a2-exs">`;
  b.items.forEach((it,i)=>{const id=nid('e');h+=`<div class="a2-card"><div class="a2-ccl">${E(it.label.replace(/ – Indicative.*$/,''))}</div><p class="a2-resp">${E(it.resp)}</p><div class="a2-cq">${E(it.ask)}</div>${ta(`${b._id}-${i}`,'What do you think?',2)}${revBtn(id,'Reveal score and answer','Hide')}<div class="a2-ans" id="${id}"><span>${E(it.label)}</span><code>${E(it.score)}</code><p>${E(it.ans)}</p>${it.repaired?`<div class="a2-fix"><span>Repaired response</span>${conn(it.repaired)}</div>`:''}</div></div>`;});
  return h+`</div></div>`;};
R.repair=function(b){let h=`<div class="a2-blk"><h3>${E(b.title)}</h3><div class="a2-steps4">`;
  (b.steps||[]).forEach((s,i)=>{h+=`<div><b>${E(s.k)}</b><span>${E(s.d)}</span></div>`;});h+=`</div>`;
  b.items.forEach((it,i)=>{const id=nid('x');const base=`${b._id}-${i}`;h+=`<div class="a2-card"><div class="a2-ccl">Question ${i+1} – ${E(it.label)}</div><div class="a2-q"><span>Define</span>${E(it.q)}</div><div class="a2-resp"><span>Student response</span>${E(it.resp)}</div>
    <label>What has the student correctly understood?</label>${ta(base+'a','',2)}<label>What is missing from the definition?</label>${ta(base+'b','',2)}<label>Rewrite the definition to achieve 2/2 marks.</label>${ta(base+'c','',2)}
    ${revBtn(id,'Show Mr Akram’s reference','Hide reference')}<div class="a2-ans" id="${id}"><p><span>Correct understanding</span>${E(it.ok)}</p><p><span>Missing</span>${E(it.miss)}</p><div class="a2-fix"><span>2/2 definition</span>${E(it.ref)}</div></div></div>`;});
  return h+`</div>`;};
R.pairs=function(b){let h=`<div class="a2-blk"><h3>${E(b.title)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}<div class="a2-prs">`;
  b.items.forEach((it,i)=>{const id=nid('y');const base=`${b._id}-${i}`;
    if(b.mode==='show'){h+=`<div class="a2-card"><div class="a2-pair"><div class="c-blue"><b>${E(it.a)}</b>${E(it.ad)}</div><i>VS</i><div class="c-green"><b>${E(it.b)}</b>${E(it.bd)}</div></div>${revBtn(id,'Distinguishing feature','Hide')}<div class="a2-ans" id="${id}"><span>Distinguishing feature</span>${E(it.diff)}</div></div>`;}
    else{h+=`<div class="a2-card"><div class="a2-pair"><div class="c-blue"><b>${E(it.a)}</b>${ta(base+'a','Definition…',2)}</div><i>VS</i><div class="c-green"><b>${E(it.b)}</b>${ta(base+'b','Definition…',2)}</div></div><label>Distinguishing feature</label>${ta(base+'c','',2)}${revBtn(id,'Show Mr Akram’s reference','Hide')}<div class="a2-ans" id="${id}"><div class="a2-pair"><div class="c-blue"><b>${E(it.a)}</b>${E(it.ad)}</div><i>VS</i><div class="c-green"><b>${E(it.b)}</b>${E(it.bd)}</div></div><span>Distinguishing feature</span>${E(it.diff)}</div></div>`;}});
  return h+`</div></div>`;};
R.defchallenge=function(b){const st=load();let h=`<div class="a2-blk"><h3>${E(b.title)}</h3><p class="a2-sub">${E(b.intro)}</p><div class="a2-dc">`;
  b.items.forEach((it,i)=>{const id=`${b._id}-${i}`,sid=id+'s';const sc=st.s[sid];const rid=nid('d');
    h+=`<div class="a2-card"><div class="a2-cq"><b>${i+1}.</b> Define the term <b>${E(it.term)}</b>. (2 marks)</div>${ta(id,'Your definition…',2)}${revBtn(rid,'Reveal reference','Hide')}
    <div class="a2-ans" id="${rid}"><span>Mr Akram’s reference · Knowledge (1) + Development (1)</span>${E(it.ref)}<div class="a2-score" data-sid="${sid}">Mark yourself: ${[0,1,2].map(n=>`<button class="${sc===n?'on':''}" onclick="A2.score('${sid}',${n},this)">${n}</button>`).join('')} /2</div></div></div>`;});
  h+=`</div><div class="a2-total" id="${b._id}-tot"></div></div>`;return h;};
R.checklist=function(b){const st=load();let h=`<div class="a2-blk"><h3>${E(b.title)}</h3><div class="a2-chk" data-id="${b._id}">`;
  b.items.forEach((x,i)=>{const id=`${b._id}-${i}`;h+=`<label><input type="checkbox" ${st.c[id]?'checked':''} onchange="A2.ck('${id}',this.checked)"> <span>${E(x)}</span></label>`;});h+=`</div>`;
  if(b.score){h+=`<div class="a2-sc"><b>My indicative score</b>`;b.score.forEach(s=>{const id=`${b._id}-sc-${s.k}`;h+=`<label>${E(s.label)} <select onchange="A2.sel('${id}',this.value)">${Array.from({length:s.max+1},(_,n)=>`<option value="${n}" ${String(st.s[id])===String(n)?'selected':''}>${n}</option>`).join('')}</select> /${s.max}</label>`;});h+=`</div>`;}
  if(b.foot)h+=takeBox(b.foot);return h+`</div>`;};
R.checklistgroups=function(b){const st=load();let h=`<div class="a2-blk"><h3>${E(b.title)}</h3><div class="a2-grps">`;
  b.groups.forEach((g,gi)=>{h+=`<div class="a2-card"><b class="a2-gt">${E(g.t)}</b><div class="a2-chk">`;g.items.forEach((x,i)=>{const id=`${b._id}-${gi}-${i}`;h+=`<label><input type="checkbox" ${st.c[id]?'checked':''} onchange="A2.ck('${id}',this.checked)"> <span>${E(x)}</span></label>`;});h+=`</div></div>`;});
  h+=`</div><div class="a2-card"><div class="a2-cq">What is the most significant improvement I need to make to my examination technique?</div>${ta(b._id+'-r1','',2)}<div class="a2-cq">How will I demonstrate this improvement in my next response?</div>${ta(b._id+'-r2','',2)}</div></div>`;return h;};
R.match=function(b){const id=nid('mt');let h=`<div class="a2-blk" id="${id}"><h3>${E(b.title)}</h3><div class="a2-bank">${b.bank.map(x=>`<div><b>${x.id}</b>${E(x.t)}</div>`).join('')}</div><div class="a2-mt">`;
  b.targets.forEach((t,i)=>{h+=`<div><span>${i+1}. ${E(t.t)}</span><select data-ans="${t.ans}"><option value="">—</option>${b.bank.map(x=>`<option>${x.id}</option>`).join('')}</select><i></i></div>`;});
  return h+`</div><div class="a2-row"><button class="a2-btn" onclick="A2.chkm('${id}')">Check my matches</button></div></div>`;};
R.class=function(b){const id=nid('cl');let h=`<div class="a2-blk" id="${id}"><h3>${E(b.title)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}<div class="a2-clr">`;
  b.items.forEach((it,i)=>{h+=`<button class="a2-cl c-${['blue','purple','green','amber','red'][i]}${i===0?' on':''}" onclick="A2.cls('${id}',${i})"><b>${E(it.k)}</b><span>${E(it.label)}</span></button>`;});h+=`</div>`;
  b.items.forEach((it,i)=>{const rid=nid('cr');h+=`<div class="a2-clp${i===0?' on':''}" data-i="${i}"><div class="a2-cq">${E(it.label)} — ${E(it.prompt)}</div>${ta(`${b._id}-${i}`,'Type your answer…',3)}${revBtn(rid,'Show Mr Akram’s reference','Hide')}<div class="a2-ans" id="${rid}"><span>Reference</span>${E(it.ref)}</div></div>`;});
  return h+`</div>`;};
R.fourws=function(b){const T=b._T;const id=nid('w');let h=`<div class="a2-blk" id="${id}"><h3>${E(b.title)}</h3><div class="a2-ws">`;
  b.parts.forEach((p,i)=>{h+=`<button class="a2-w" onclick="A2.w('${id}','${p.k}',this)"><b>${E(p.k)}</b><span>${E(p.label)}</span><em>${E(p.q)}</em>${p.starter?`<small>${E(p.starter)}</small>`:''}</button>`;});h+=`</div>`;
  h+=`<div class="a2-cmp n2"><div class="a2-cc k-weak"><div class="a2-ccl">Weak judgment</div><p>${E(b.weak)}</p></div><div class="a2-cc k-strong"><div class="a2-ccl">Strong judgment — tap a W above to find it</div>`;
  let lastp=-1;b.strong.forEach(s=>{if(s.p!==lastp){if(lastp>=0)h+='</p>';h+='<p>';lastp=s.p;}h+=`<span class="a2-w-s" data-k="${E(s.k)}">${E(s.t)}</span> `;});h+=`</p></div></div>`;
  if(b.questions){h+=`<div class="a2-qs">`;b.questions.forEach((q,i)=>{const r=nid('q');
    if(q.a)h+=`<div class="a2-card"><div class="a2-cq">${i+1}. ${E(q.q)}</div>${revBtn(r,'Show reference answer','Hide')}<div class="a2-ans" id="${r}"><span>Mr Akram’s reference</span>${E(q.a)}</div></div>`;
    else h+=`<div class="a2-card"><div class="a2-cq">${i+1}. ${E(q.q)}</div>${ta(`${b._id}-q${i}`,'Type your answer…',2)}</div>`;});h+=`</div>`;
    if(b.ref){const r=nid('q');h+=`<div class="a2-row">${revBtn(r,'Show Mr Akram’s reference','Hide reference')}</div><div class="a2-ans" id="${r}"><span>Mr Akram’s reference</span>${E(b.ref)}</div>`;}}
  else h+=`<p class="a2-sub">Identify the four Ws, then explain why the strong judgment is more convincing.</p>`;
  return h+`</div>`;};
R.plan=function(b){const T=b._T;const mid=nid('pm');let h=`<div class="a2-blk"><h3>${E(b.title)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}<div class="a2-q"><span>Question focus</span>${E(b.q)}</div><div class="a2-plan">`;
  b.slots.forEach((s,i)=>{const c=colOf(T,s.k);h+=`<div class="a2-slot c-${c}"><b>${E(s.label)}</b><small>${E(s.hint||'')}</small>${ta(`${b._id}-p${i}`,'Plan…',2)}</div>`;});h+=`</div>`;
  if(b.criteria){h+=`<div class="a2-chk crit">`;b.criteria.forEach((x,i)=>{const id=`${b._id}-cr${i}`;h+=`<label><input type="checkbox" ${load().c[id]?'checked':''} onchange="A2.ck('${id}',this.checked)"> <span>${E(x)}</span></label>`;});h+=`</div>`;}
  h+=`<label class="a2-wl">${E(b.write||'Write your answer')}</label>${ta(`${b._id}-w`,'Write your completed answer…',9)}${b.timing?`<p class="a2-sub">⏱ ${E(b.timing)}</p>`:''}<div class="a2-row">${revBtn(mid,'Compare with Mr Akram’s model','Hide model')}</div><div class="a2-ans a2-big" id="${mid}">${modelHTML(T,b.model,b.paratitles,b.modelq)}</div></div>`;return h;};


R.stats=b=>`<div class="a2-blk"><div class="a2-stats">${b.items.map(x=>`<div><b>${E(x.big)}</b><span>${E(x.small)}</span></div>`).join('')}</div>${b.note?`<p class="a2-sub">${E(b.note)}</p>`:''}</div>`;
R.levels=b=>`<div class="a2-blk"><h3>${E(b.title)}</h3><table class="a2-tbl"><thead><tr><th></th><th>${E(b.a)}</th><th>${E(b.b)}</th></tr></thead><tbody>${b.rows.map(r=>`<tr><th>${E(r.l)}</th><td>${E(r.a)}</td><td>${E(r.b)}</td></tr>`).join('')}</tbody></table>${b.note?`<p class="a2-sub">${E(b.note)}</p>`:''}</div>`;
R.prompts=function(b){let h=`<div class="a2-blk"><h3>${E(b.title)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}`;
  b.items.forEach((it,i)=>{const id=`${b._id}-${i}`;
    h+=`<div class="a2-card">${it.label?`<div class="a2-ccl">${E(it.label)}</div>`:''}${it.hint?`<div class="a2-hint">${E(it.hint)}</div>`:''}<div class="a2-cq">${E(it.q)}</div>${ta(id,it.ph,3)}`;
    if(it.ref){const rid=nid('r');h+=`${revBtn(rid,it.rb||'Show Mr Akram’s reference','Hide reference')}<div class="a2-ans" id="${rid}"><span>${E(it.rl||'Mr Akram’s reference')}</span>${E(it.ref)}</div>`;}
    h+=`</div>`;});
  if(b.ref){const rid=nid('r');h+=`<div class="a2-row">${revBtn(rid,'Show Mr Akram’s reference','Hide reference')}</div><div class="a2-ans" id="${rid}"><span>${E(b.refnote||'Mr Akram’s reference')}</span>${E(b.ref)}</div>`;}
  return h+`</div>`;};
const FC=['blue','purple','teal','green','amber','red'];
R.flow=function(b){const id=nid('f');const n=b.nodes.length;const tr=b.mode==='try';
  let h=`<div class="a2-blk" id="${id}" data-n="${n}" data-shown="${tr?n:1}"><h3>${E(b.title)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}`;
  if(!tr)h+=`<div class="a2-row"><button class="a2-btn" onclick="A2.next('${id}')">Next link ↓</button><button class="a2-btn ghost" onclick="A2.all('${id}')">Show whole chain</button><button class="a2-btn ghost" onclick="A2.rst('${id}')">Reset</button></div>`;
  h+=`<div class="a2-chain">`;
  b.nodes.forEach((x,i)=>{const c=FC[i%6];
    if(tr&&!x.text){h+=`<div class="a2-st ask c-${c} on"><div class="a2-stl"><b>${E(x.label)}</b></div><div class="a2-hint">${E(x.prompt)}</div>${ta(`${b._id}-${i}`,'Type your answer…',2)}</div>`;}
    else h+=`<div class="a2-st c-${c}${(!tr&&i===0)||tr?' on':''}"><div class="a2-stl"><b>${E(x.label)}</b>${tr?'<em>given</em>':''}</div><p>${E(x.text)}</p></div>`;
    if(i<n-1)h+=`<div class="a2-arr${(!tr&&i===0)||tr?' on':''}">↓</div>`;});
  h+=`</div>`;
  if(b.ref){const rid=nid('f');h+=`<div class="a2-row">${revBtn(rid,'Show Mr Akram’s reference chain','Hide reference')}</div><div class="a2-ans" id="${rid}"><span>Mr Akram’s reference</span>${E(b.ref)}</div>`;}
  return h+`</div>`;};
R.rank=function(b){const st=load();const id=nid('k');
  let h=`<div class="a2-blk" id="${id}"><h3>${E(b.title)}</h3>${b.intro?`<p class="a2-sub">${E(b.intro)}</p>`:''}<div class="a2-rank">`;
  b.items.forEach((x,i)=>{const sid=`${b._id}-rk${i}`;h+=`<label><select onchange="A2.rk('${id}','${sid}',this)"><option value="">Rank</option>${[1,2,3,4,5].map(n=>`<option value="${n}" ${String(st.s[sid])===String(n)?'selected':''}>${n}</option>`).join('')}</select><span>${E(x)}</span></label>`;});
  h+=`</div><div class="a2-rkw" id="${id}-w"></div>`;
  (b.qs||[]).forEach((q,i)=>{h+=`<div class="a2-card"><div class="a2-cq">${i+1}. ${E(q)}</div>${ta(`${b._id}-rq${i}`,'Type your answer…',3)}</div>`;});
  if(b.ref){const rid=nid('k');h+=`<div class="a2-row">${revBtn(rid,'Show Mr Akram’s reference','Hide reference')}</div><div class="a2-ans" id="${rid}"><span>Mr Akram’s reference</span>${E(b.ref)}</div>`;}
  return h+`</div>`;};
R.numcheck=function(b){const id=nid('nc');
  let h=`<div class="a2-blk" id="${id}"><h3>${E(b.title)}</h3>${b.intro?`<div class="a2-q"><span>Challenge</span>${E(b.intro)}</div>`:''}<div class="a2-nc">`;
  b.fields.forEach((f,i)=>{const fid=`${b._id}-n${i}`;h+=`<label><span>${E(f.label)}</span><input type="text" inputmode="decimal" autocomplete="off" value="${E(load().t[fid]||'')}" data-ans="${f.ans}" data-tol="${f.tol}" oninput="A2.sv('${fid}',this.value)"><i></i></label>`;});
  h+=`</div><div class="a2-row"><button class="a2-btn" onclick="A2.chkn('${id}')">Check my numbers</button><span class="a2-ncs" id="${id}-s"></span></div>`;
  if(b.ref){const rid=nid('nr');h+=`<div class="a2-row">${revBtn(rid,'Show Mr Akram’s reference','Hide reference')}</div><div class="a2-ans" id="${rid}"><span>Mr Akram’s reference</span>${E(b.ref)}</div>`;}
  return h+`</div>`;};
R.framework=b=>`<div class="a2-blk"><h3>${E(b.title)}</h3><table class="a2-tbl fw"><thead><tr><th>Marks</th><th>Structure</th><th>Shape</th><th>Time</th></tr></thead><tbody>${b.rows.map(r=>`<tr><th>${E(r.m)}</th><td>${E(r.k)}</td><td>${E(r.d)}</td><td>${E(r.t)}</td></tr>`).join('')}</tbody></table>${b.note?`<p class="a2-sub">${E(b.note)}</p>`:''}</div>`;
R.transfer=b=>`<div class="a2-blk"><h3>${E(b.title)}</h3>${b.note?`<p class="a2-sub">${E(b.note)}</p>`:''}<div class="a2-tf">${b.opts.map(o=>`<div><b>${E(o.title)}</b>${o.steps.map(x=>`<span>${E(x)}</span>`).join('')}</div>`).join('')}</div><div class="a2-tf4">${E(b.foot)}</div></div>`;

/* ---------- views ---------- */
function prep(T){T.sections.forEach((s,si)=>s.blocks.forEach((b,bi)=>{b._id=`${T.key}-${s.id}-${bi}`;b._T=T;}));}
function stripHTML(T){const cols=['blue','green','purple','amber','red'];return `<div class="a2-strip">${T.strip.map((x,i)=>`<div class="c-${cols[i%5]}"><b>${E(x.k)}</b><span>${E(x.t)}</span><em>${E(x.d)}</em></div>`).join('')}</div>`;}
function tabsHTML(cur){const seen={};const C=byKey(cur);let h=`<div class="a2-tabs">`;
  tariffs().forEach(t=>{const g=t.group||t.key;if(seen[g])return;seen[g]=1;const on=t.group?!!(C&&C.group===t.group):t.key===cur;
    h+=`<button class="a2-tab${on?' on':''}" onclick="openA2A('${t.key}',0)"><b>${t.marks}</b> mark · ${E(t.command)}</button>`;});
  h+=`</div>`;
  if(C&&C.group){const vs=tariffs().filter(x=>x.group===C.group);const units=[...new Set(vs.map(x=>x.unit))];
    h+=units.map(u=>`<div class="a2-vgrp"><div class="a2-vlab">${E(u)}</div><div class="a2-vars">`+vs.filter(x=>x.unit===u).map(x=>`<button class="a2-var${x.key===cur?' on':''}" onclick="openA2A('${x.key}',0)"><b>${E(x.variant)}</b><span>${E((x.vlabel||'').split(' · ')[1]||'')}</span></button>`).join('')+`</div></div>`).join('');}
  return h;}
function nsec(T){return T.sections.length+(T.model?1:0);}
function progress(T){const v=load().v;const n=nsec(T);let c=0;for(let i=0;i<n;i++)if(v[T.key+'-'+i])c++;return [c,n];}

window.openA2A=function(key,sec){
  try{if(typeof closeSearch==='function')closeSearch();}catch(e){}
  window._unit=null;ST=null;UID=0;load();
  const view=document.getElementById('appView');if(!view)return;
  if(!tariffs().length){view.innerHTML='<div class="card"><p>The A to A* masterclasses will be added here soon.</p></div>';return;}
  if(key==null||key===''){return landing(view);}
  const T=byKey(key);if(!T)return landing(view);
  prep(T);
  const n=nsec(T);sec=Math.max(0,Math.min(n-1,parseInt(sec||0,10)||0));
  load().v[T.key+'-'+sec]=1;save();
  let h=`<div class="crumbs"><span onclick="goHome()">Home</span> › <span onclick="openA2A()">A to A*</span> › ${T.marks}-mark${T.variant?' · '+E(T.variant):''}</div>`;
  h+=tabsHTML(T.key);
  h+=`<div class="a2-head"><div class="a2-badge">${T.marks}<small>MARK</small></div><div class="a2-ht"><h2>${E(T.command)} — ${E(T.label)}</h2><div class="a2-meta"><span>${E(T.topic)}</span>${T.unit?`<span>${E(T.unit)}</span>`:''}<span>⏱ ${E(T.time)}</span><span class="a2-tone ${T.tone}">${T.tone==='points'?'Points-based':'Levels-based'}</span></div><p>${E(T.focus)}</p></div>
    <div class="a2-dl">${T.pdf?`<a href="${E(T.pdf)}" target="_blank" rel="noopener">📘 Student PDF</a>`:''}${T.docx?`<a href="${E(T.docx)}" target="_blank" rel="noopener">📝 Editable Word</a>`:''}</div></div>`;
  h+=stripHTML(T);
  h+=`<div class="a2-secs">`+T.sections.map((s,i)=>`<button class="a2-sec${i===sec?' on':''}${load().v[T.key+'-'+i]?' vis':''}" onclick="openA2A('${T.key}',${i})">${E(s.title)}</button>`).join('')+(T.model?`<button class="a2-sec model${sec===n-1?' on':''}${load().v[T.key+'-'+(n-1)]?' vis':''}" onclick="openA2A('${T.key}',${n-1})">★ Model answer</button>`:'')+`</div>`;
  h+=`<div class="a2-body">`;
  if(sec<T.sections.length){const S=T.sections[sec];S.blocks.forEach(b=>{const f=R[b.t];if(f)h+=f(b);});}
  else{const M=T.model;h+=`<div class="a2-blk"><h3>★ Mr Akram’s model answer</h3><p class="a2-sub">Tap any sentence to see what it is doing. Use the colour chips to highlight one stage at a time, and hide the labels to read it as a flowing answer.</p>`+modelHTML(T,M.parts,M.paratitles||T.model_title,M.q);
    if(M.total)h+=`<div class="a2-total">${E(M.total)}</div>`;if(M.takeaway)h+=takeBox(M.takeaway);if(M.note)h+=`<p class="a2-src">${E(M.note)}</p>`;h+=`</div>`;}
  h+=`</div>`;
  h+=`<div class="a2-nav">${sec>0?`<button class="a2-btn ghost" onclick="openA2A('${T.key}',${sec-1})">← Previous</button>`:'<span></span>'}<span class="a2-pg">${sec+1} / ${n}</span>${sec<n-1?`<button class="a2-btn" onclick="openA2A('${T.key}',${sec+1})">Next →</button>`:`<button class="a2-btn" onclick="openA2A('${nextKey(T.key)}',0)">${nextKey(T.key)===T.key?'Back to the ladder':'Next tariff →'}</button>`}</div>`;
  view.innerHTML=h;window.scrollTo(0,0);
  // totals
  T.sections.forEach(s=>s.blocks.forEach(b=>{if(b.t==='defchallenge')A2.tot(b._id,b.items.length);}));
};
function nextKey(k){const a=tariffs();const i=a.findIndex(t=>t.key===k);return i>=0&&i<a.length-1?a[i+1].key:k;}
function landing(view){
  const A=window.A2A;
  let h=`<div class="crumbs"><span onclick="goHome()">Home</span> › From A to A*</div>
  <div class="papers-hero a2-hero"><div class="eyebrow">Pearson Edexcel IAL Business · Mr Akram’s masterclasses</div><h1>From A to A*</h1>
  <p>Every mark tariff, built up step by step: how to find application, build chains of reasoning, challenge your own arguments and make a decisive judgment. Each masterclass has a worked example you can explore, tasks you can type into, and Mr Akram’s model answer to compare with.</p></div>`;
  h+=`<h2 class="a2-h2">The ladder — choose your mark tariff</h2><div class="a2-stairs">`;
  A.ladder.forEach((x,i)=>{const kk=x.key||String(x.marks);const T=byKey(kk);const p=T?progress(T):[0,1];
    h+=`<button class="a2-stair ${x.tone}" style="--lv:${i}" onclick="openA2A('${kk}',0)"><span class="a2-sn">${x.marks}<small>marks</small></span><b>${E(x.k)}</b><strong>${E(x.name)}</strong><em>${E(x.desc)}</em><span class="a2-sm">⏱ ${E(x.time)}</span><span class="a2-prog"><i style="width:${Math.round(p[0]/p[1]*100)}%"></i></span></button>`;});
  h+=`</div><p class="a2-sub">${E(A.ladder_note)}</p>`;
  if(A.framework){h+=`<h2 class="a2-h2">The updated technique framework</h2>`+R.framework({title:'From 2 marks to 20 marks',rows:A.framework,note:A.framework_note});}
  h+=`<h2 class="a2-h2">The A* toolkit</h2><div class="a2-tk">`;
  const used={MOPS:'4 · 6 · 8 · 10 · 12 · 20 marks','KAA':'4 · 6 marks','A–F':'8 · 10 · 12 · 20 marks','PECAN':'8 · 10 · 12 · 20 marks','WIDE':'12 marks · Units 3 and 4 (20 marks)','CLASS':'8 · 10 · 12 · 20 marks','Compare':'8 · 10 · 12 · 20 marks','4Ws':'10 · 12 · 20 marks'};
  A.toolkit.forEach(t=>{h+=`<button class="a2-tkc c-${t.color}" onclick="this.classList.toggle('open')"><b>${E(t.k)}</b><span>${E(t.label)}</span><em>${E(t.desc)}</em><small>Used in: ${E(used[t.k]||'')}</small></button>`;});
  h+=`</div>`;
  h+=`<div class="a2-soon"><b>Coming next</b><span>More Unit 3 and Unit 4 masterclasses, and a Units 3/4 20-mark worked example</span></div>`;
  h+=`<div class="a2-links"><a onclick="openExamSkills()">📘 Exam skills guides →</a><a onclick="openPapers()">📄 Past papers →</a></div>`;
  view.innerHTML=h;window.scrollTo(0,0);}

/* ---------- interactions ---------- */
window.A2={
  sv(id,v){load().t[id]=v;save();},
  ck(id,v){load().c[id]=!!v;save();},
  sel(id,v){load().s[id]=v;save();},
  tg(btn,id){const el=document.getElementById(id);if(!el)return;const on=el.classList.toggle('show');btn.textContent=on?btn.dataset.hide:btn.dataset.show;},
  revG(btn,g){const els=document.querySelectorAll('[data-g="'+g+'"]');const on=!(els[0]&&els[0].classList.contains('show'));els.forEach(e=>e.classList.toggle('show',on));btn.textContent=on?btn.dataset.hide:btn.dataset.show;},
  flip(el){el.classList.toggle('flip');},
  sp(el,id){const i=document.getElementById(id+'-i');document.querySelectorAll('#'+id+' .a2-sp.on').forEach(x=>x.classList.remove('on'));el.classList.add('on');i.innerHTML='<b>'+E(el.dataset.k)+'</b> '+E(el.dataset.n);i.className='a2-info on '+(el.className.match(/c-\w+/)||[''])[0];},
  seg(el,gid){const m=document.getElementById(gid);m.querySelectorAll('.a2-seg.on').forEach(x=>x.classList.remove('on'));el.classList.add('on');const T=byKey((location.hash||'').slice(1))||null;
    const k=el.dataset.k;const cur=window._a2cur;const l=((cur&&cur.legend)||[]).find(x=>x.k===k)||{};
    const i=document.getElementById(gid+'-i');i.innerHTML='<b>'+E(l.label||k)+'</b> '+E(l.desc||'');i.className='a2-info on '+(el.className.match(/c-\w+/)||[''])[0];},
  hl(gid,k,btn){const m=document.getElementById(gid);const on=btn.classList.toggle('on');m.querySelectorAll('.a2-chip.on').forEach(x=>{if(x!==btn)x.classList.remove('on');});m.classList.toggle('focus',on);m.querySelectorAll('.a2-seg').forEach(s=>s.classList.toggle('hit',on&&s.dataset.k===k));},
  labels(gid,btn){const m=document.getElementById(gid);const off=m.classList.toggle('nolab');btn.textContent=off?'Show labels':'Hide labels';},
  next(id){const p=document.getElementById(id);let n=+p.dataset.shown;const N=+p.dataset.n;if(n<N){n++;p.dataset.shown=n;}const sts=p.querySelectorAll('.a2-st'),ar=p.querySelectorAll('.a2-arr');sts.forEach((s,i)=>s.classList.toggle('on',i<n));ar.forEach((s,i)=>s.classList.toggle('on',i<n-1));},
  all(id){const p=document.getElementById(id);p.dataset.shown=p.dataset.n;p.querySelectorAll('.a2-st,.a2-arr').forEach(s=>s.classList.add('on'));},
  rst(id){const p=document.getElementById(id);p.dataset.shown=1;p.querySelectorAll('.a2-st').forEach((s,i)=>s.classList.toggle('on',i===0));p.querySelectorAll('.a2-arr').forEach(s=>s.classList.remove('on'));},
  cn(id,btn){const c=document.querySelector('#'+id+' .a2-chain');const on=c.classList.toggle('hl');btn.textContent=on?'Hide connectives':'Show connectives';},
  score(sid,n,btn){load().s[sid]=n;save();btn.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===btn));const blk=btn.closest('.a2-blk');const tot=blk.querySelector('.a2-total');A2.tot(tot.id.replace(/-tot$/,''),blk.querySelectorAll('.a2-score').length);},
  tot(bid,n){const st=load();let sum=0,done=0;for(let i=0;i<n;i++){const v=st.s[bid+'-'+i+'s'];if(v!=null){sum+=+v;done++;}}const el=document.getElementById(bid+'-tot');if(el)el.innerHTML=`Definition challenge total <b>${sum} / ${n*2}</b> <small>(${done} of ${n} marked)</small>`;},
  chkm(id){const box=document.getElementById(id);box.querySelectorAll('.a2-mt > div').forEach(r=>{const s=r.querySelector('select'),i=r.querySelector('i');const ok=s.value===s.dataset.ans;i.textContent=s.value===''?'':(ok?'✓':'✗ '+s.dataset.ans);i.className=s.value===''?'':(ok?'ok':'no');});},
  rk(id,sid,sel){load().s[sid]=sel.value;save();const box=document.getElementById(id);const v=[...box.querySelectorAll('.a2-rank select')].map(x=>x.value).filter(Boolean);const dup=v.length!==new Set(v).size;const w=document.getElementById(id+'-w');if(w)w.textContent=dup?'Each rank (1–5) should be used once.':'';},
  chkn(id){const box=document.getElementById(id);let ok=0,n=0,filled=0;box.querySelectorAll('.a2-nc label').forEach(l=>{const inp=l.querySelector('input'),i=l.querySelector('i');n++;
      const raw=inp.value.replace(/[£€$%,\s]/g,'');if(raw===''){i.textContent='';i.className='';return;}filled++;
      const v=parseFloat(raw);const good=!isNaN(v)&&Math.abs(v-parseFloat(inp.dataset.ans))<=parseFloat(inp.dataset.tol);
      if(good)ok++;i.textContent=good?'✓':'✗';i.className=good?'ok':'no';});
    const s=document.getElementById(id+'-s');s.textContent=filled?`${ok} of ${n} correct`+(filled<n?` (${filled} attempted)`:'')+(ok<filled?' — check the ✗ and try again':''):'Enter your answers first.';},
  cls(id,i){const b=document.getElementById(id);b.querySelectorAll('.a2-cl').forEach((x,j)=>x.classList.toggle('on',j===i));b.querySelectorAll('.a2-clp').forEach((x,j)=>x.classList.toggle('on',j===i));},
  w(id,k,btn){const b=document.getElementById(id);const on=!btn.classList.contains('on');b.querySelectorAll('.a2-w').forEach(x=>x.classList.remove('on'));if(on)btn.classList.add('on');b.querySelectorAll('.a2-w-s').forEach(s=>s.classList.toggle('hit',on&&s.dataset.k===k));}
};
/* keep the current tariff's legend available to the segment inspector */
const _open=window.openA2A;
window.openA2A=function(key,sec){window._a2cur=byKey(key)||null;return _open(key,sec);};
})();
