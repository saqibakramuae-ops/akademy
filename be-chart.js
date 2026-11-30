/* Interactive break-even chart with margin of safety (Unit 2 · 2.3.2.3).
   Rendered at the top of the Calculations tab through window.CALC_WIDGETS['2.3.2.3'].
   All state lives in window.BE so the chart keeps its settings when students change tabs. */
(function(){
var PRESETS=[
 {id:'tsh',name:'Tharindu’s T-shirts',cur:'LKR',unit:'T-shirts',p:2000,vc:650,fc:5400,q:7,from:'akram',
  note:'The break-even example from Mr. Akram’s OneNote: selling price 2,000 LKR, cost 650 LKR each, match expenses 5,400 LKR.'},
 {id:'cafe',name:'Café (AI example)',cur:'£',unit:'coffees',p:4,vc:1.5,fc:6000,q:3000,from:'ai',
  note:'An example written by Claude: a small café selling coffees a month.'},
 {id:'loss',name:'Below break-even (AI example)',cur:'£',unit:'units',p:10,vc:7,fc:9000,q:2500,from:'ai',
  note:'An example written by Claude where sales fall short of break-even, so the business makes a loss.'}
];
var S=window.BE={};
function load(i){var d=PRESETS[i];S={pi:i,p:d.p,vc:d.vc,fc:d.fc,q:d.q,b:{p:d.p,vc:d.vc,fc:d.fc},ghost:true};window.BE=S;}
load(0);

function nf(x,d){d=d==null?2:d;var r=Math.round(x*Math.pow(10,d))/Math.pow(10,d);var s=Math.abs(r).toLocaleString('en-GB',{minimumFractionDigits:0,maximumFractionDigits:d});return (r<0?'−':'')+s;}
function money(x){var d=PRESETS[S.pi];var a=Math.abs(x);var s=nf(a,a>=100?0:(a%1?2:0));return (x<0?'−':'')+(d.cur==='£'?'£'+s:s+' '+d.cur);}
function nice(v){if(v<=0)return 1;var e=Math.pow(10,Math.floor(Math.log10(v))),m=v/e;return (m<=1?1:m<=2?2:m<=5?5:10)*e;}
function niceMax(v){if(v<=0)return 1;var e=Math.pow(10,Math.floor(Math.log10(v))),m=v/e,L=[1,1.2,1.5,2,2.5,3,4,5,6,8,10];for(var i=0;i<L.length;i++)if(m<=L[i]+1e-9)return L[i]*e;return 10*e;}
function stepFor(base){return base>=100?1:base>=10?0.5:0.05;}
function calc(){var c=S.p-S.vc,be=c>0?S.fc/c:null;
  return {c:c,be:be,beRev:be==null?null:be*S.p,mos:be==null?null:S.q-be,mosPct:(be==null||S.q<=0)?null:(S.q-be)/S.q*100,
    profit:c*S.q-S.fc,rev:S.p*S.q,tc:S.fc+S.vc*S.q};}
function tick(v){var a=Math.abs(v);return a>=10000?nf(v/1000,0)+'k':a>=1000?nf(v,0):nf(v,a<10&&v%1?1:0);}

function mxOf(){if(S.mxLock)return S.mxLock;var K=calc(),d=PRESETS[S.pi];return niceMax(Math.max(K.be!=null?K.be*1.7:0,d.q*1.5,S.q*1.15,1));}
function chart(){
  var K=calc(),W=680,H=400,L=74,R=22,T=22,B=58,pw=W-L-R,ph=H-T-B;
  var mx=mxOf();
  var base=S.b,bc=base.p-base.vc,bbe=bc>0?base.fc/bc:null;
  var my=Math.max(S.p*mx,S.fc+S.vc*mx,base.p*mx,base.fc+base.vc*mx);my=niceMax(my*1.04);
  function X(q){return L+q/mx*pw;}function Y(v){return T+ph-v/my*ph;}
  var o='<svg id="be-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Break-even chart" style="width:100%;height:auto;display:block;touch-action:pan-y;cursor:ew-resize">';
  // grid + axes
  var ys=nice(my/5),xs=nice(mx/6),i;
  for(i=0;i*ys<=my+1e-9;i++){var y=Y(i*ys);o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="var(--line)" stroke-width="1"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end" font-size="11" fill="var(--muted)">'+tick(i*ys)+'</text>';}
  for(i=0;i*xs<=mx+1e-9;i++){var x=X(i*xs);o+='<line x1="'+x+'" x2="'+x+'" y1="'+(T+ph)+'" y2="'+(T+ph+5)+'" stroke="var(--muted)"/><text x="'+x+'" y="'+(T+ph+19)+'" text-anchor="middle" font-size="11" fill="var(--muted)">'+tick(i*xs)+'</text>';}
  o+='<line x1="'+L+'" x2="'+L+'" y1="'+T+'" y2="'+(T+ph)+'" stroke="var(--muted)"/><line x1="'+L+'" x2="'+(W-R)+'" y1="'+(T+ph)+'" y2="'+(T+ph)+'" stroke="var(--muted)"/>';
  var u=PRESETS[S.pi];
  o+='<text x="'+(L+pw/2)+'" y="'+(H-6)+'" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">Output (number of '+u.unit+')</text>';
  o+='<text transform="translate(16 '+(T+ph/2)+') rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">Costs and revenue ('+u.cur+')</text>';
  // profit and loss zones
  var rv=function(q){return S.p*q;},tc=function(q){return S.fc+S.vc*q;};
  if(K.be==null||K.be>=mx){o+='<polygon points="'+X(0)+','+Y(tc(0))+' '+X(mx)+','+Y(tc(mx))+' '+X(mx)+','+Y(rv(mx))+' '+X(0)+','+Y(rv(0))+'" fill="#E5484D" opacity=".13"/>';}
  else{o+='<polygon points="'+X(0)+','+Y(tc(0))+' '+X(K.be)+','+Y(tc(K.be))+' '+X(0)+','+Y(rv(0))+'" fill="#E5484D" opacity=".13"/>'+
    '<polygon points="'+X(K.be)+','+Y(rv(K.be))+' '+X(mx)+','+Y(tc(mx))+' '+X(mx)+','+Y(rv(mx))+'" fill="#0FA37F" opacity=".15"/>';
    o+='<text x="'+(X(K.be)+(X(mx)-X(K.be))*0.62)+'" y="'+(Y(rv(mx*0.62+K.be*0.38))+ (Y(tc(mx*0.62+K.be*0.38))-Y(rv(mx*0.62+K.be*0.38)))/2+4)+'" text-anchor="middle" font-size="12" font-weight="800" fill="#0a8f6e">PROFIT</text>';
    if(X(K.be)-X(0)>70)o+='<text x="'+(X(K.be*0.42))+'" y="'+(Y(rv(K.be*0.42))+(Y(tc(K.be*0.42))-Y(rv(K.be*0.42)))/2+4)+'" text-anchor="middle" font-size="12" font-weight="800" fill="#d13b40">LOSS</text>';}
  // ghost (starting values) lines
  if(S.ghost&&(base.p!==S.p||base.vc!==S.vc||base.fc!==S.fc)){
    o+='<line x1="'+X(0)+'" y1="'+Y(0)+'" x2="'+X(mx)+'" y2="'+Y(base.p*mx)+'" stroke="#0FA37F" stroke-width="2" stroke-dasharray="2 5" opacity=".6"/>'+
       '<line x1="'+X(0)+'" y1="'+Y(base.fc)+'" x2="'+X(mx)+'" y2="'+Y(base.fc+base.vc*mx)+'" stroke="#E08A1E" stroke-width="2" stroke-dasharray="2 5" opacity=".6"/>';
    if(bbe!=null&&bbe<=mx)o+='<circle cx="'+X(bbe)+'" cy="'+Y(base.p*bbe)+'" r="5" fill="none" stroke="var(--muted)" stroke-dasharray="2 2"/>';}
  // lines
  o+='<line x1="'+X(0)+'" y1="'+Y(S.fc)+'" x2="'+X(mx)+'" y2="'+Y(S.fc)+'" stroke="#6C7A8E" stroke-width="2" stroke-dasharray="7 5"/>'+
     '<line x1="'+X(0)+'" y1="'+Y(tc(0))+'" x2="'+X(mx)+'" y2="'+Y(tc(mx))+'" stroke="#E08A1E" stroke-width="3.2" stroke-linecap="round"/>'+
     '<line x1="'+X(0)+'" y1="'+Y(0)+'" x2="'+X(mx)+'" y2="'+Y(rv(mx))+'" stroke="#0FA37F" stroke-width="3.2" stroke-linecap="round"/>';
  // line end labels
  o+='<text class="be-end" x="'+(W-R-4)+'" y="'+(Y(rv(mx))+(rv(mx)>tc(mx)?14:-6))+'" text-anchor="end" font-size="11.5" font-weight="800" fill="#0a8f6e">Revenue</text>'+
     '<text class="be-end" x="'+(W-R-4)+'" y="'+(Y(tc(mx))+(tc(mx)>rv(mx)?-6:14))+'" text-anchor="end" font-size="11.5" font-weight="800" fill="#c97812">Total costs</text>'+
     '<text class="be-end" x="'+(W-R-4)+'" y="'+(Y(S.fc)+14)+'" text-anchor="end" font-size="11.5" font-weight="800" fill="#6C7A8E">Fixed costs</text>';
  // break-even point
  if(K.be!=null&&K.be<=mx){var bx=X(K.be),by=Y(K.beRev);
    o+='<line x1="'+bx+'" x2="'+bx+'" y1="'+by+'" y2="'+(T+ph)+'" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="3 4"/><line x1="'+L+'" x2="'+bx+'" y1="'+by+'" y2="'+by+'" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="3 4"/>'+
       '<circle cx="'+bx+'" cy="'+by+'" r="6.5" fill="var(--card)" stroke="var(--ink)" stroke-width="2.4"/>';
    var tx=Math.max(bx-12,L+92);
    o+='<text x="'+tx+'" y="'+(by-30)+'" text-anchor="end" font-size="12" font-weight="800" fill="var(--ink)">Break-even</text><text x="'+tx+'" y="'+(by-16)+'" text-anchor="end" font-size="11" fill="var(--muted)">'+nf(K.be)+' '+u.unit+'</text>';}
  // output marker, margin of safety bracket, profit/loss segment
  var qx=X(Math.min(S.q,mx)),yr=Y(rv(S.q)),yt=Y(tc(S.q));
  o+='<line x1="'+qx+'" x2="'+qx+'" y1="'+(T+ph)+'" y2="'+Math.min(yr,yt)+'" stroke="#3B6FE0" stroke-width="2"/>';
  if(Math.abs(yr-yt)>1)o+='<line x1="'+qx+'" x2="'+qx+'" y1="'+yr+'" y2="'+yt+'" stroke="'+(K.profit>=0?'#0FA37F':'#E5484D')+'" stroke-width="7" opacity=".55" stroke-linecap="round"/>';
  o+='<circle id="be-handle" cx="'+qx+'" cy="'+Math.min(yr,yt)+'" r="8" fill="#3B6FE0" stroke="#fff" stroke-width="2.2"/>';
  var lx=qx>W-150?qx-8:qx+8,la=qx>W-150?'end':'start';
  o+='<line x1="'+qx+'" x2="'+qx+'" y1="'+T+'" y2="'+Math.min(yr,yt)+'" stroke="#3B6FE0" stroke-width="1" stroke-dasharray="2 4" opacity=".6"/>'+
     '<text x="'+lx+'" y="'+(T+12)+'" text-anchor="'+la+'" font-size="12" font-weight="800" fill="#3B6FE0">Output: '+nf(S.q,0)+'</text>'+
     '<text x="'+lx+'" y="'+(T+27)+'" text-anchor="'+la+'" font-size="11.5" font-weight="800" fill="'+(K.profit>=0?'#0a8f6e':'#d13b40')+'">'+(K.profit>=0?'Profit ':'Loss ')+money(Math.abs(K.profit))+'</text>';
  if(K.be!=null&&K.be<=mx){var a=X(K.be),b=qx,yb=T+ph-16,pos=S.q>=K.be,c=pos?'#3B6FE0':'#E5484D';
    var x1=Math.min(a,b),x2=Math.max(a,b);
    if(x2-x1>3){o+='<rect x="'+x1+'" y="'+(yb-9)+'" width="'+(x2-x1)+'" height="18" rx="4" fill="'+c+'" opacity=".16"/><line x1="'+x1+'" x2="'+x2+'" y1="'+yb+'" y2="'+yb+'" stroke="'+c+'" stroke-width="2.4"/>'+
      '<line x1="'+x1+'" x2="'+x1+'" y1="'+(yb-7)+'" y2="'+(yb+7)+'" stroke="'+c+'" stroke-width="2.4"/><line x1="'+x2+'" x2="'+x2+'" y1="'+(yb-7)+'" y2="'+(yb+7)+'" stroke="'+c+'" stroke-width="2.4"/>';}
    var mid=(x1+x2)/2;
    o+='<text x="'+Math.max(L+60,Math.min(W-R-60,mid))+'" y="'+(yb-14)+'" text-anchor="middle" font-size="11.5" font-weight="800" fill="'+c+'">'+(pos?'Margin of safety: ':'Shortfall: ')+nf(Math.abs(K.mos))+'</text>';}
  o+='</svg>';
  return o;}

function ctl(key,label,min,max,step,val){
  return '<div class="be-ctl"><label for="be-n-'+key+'">'+label+'</label><div class="be-row"><input type="range" id="be-r-'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" oninput="beSet(\''+key+'\',this.value)" aria-label="'+label+' slider">'+
   '<input type="number" id="be-n-'+key+'" value="'+val+'" min="0" step="'+step+'" inputmode="decimal" oninput="beSet(\''+key+'\',this.value,1)"></div></div>';}

function readouts(){
  var K=calc(),u=PRESETS[S.pi],h='';
  function cell(l,v,cls){return '<div class="be-ro '+(cls||'')+'"><span>'+l+'</span><b>'+v+'</b></div>';}
  h+=cell('Contribution per unit',money(K.c),K.c<=0?'bad':'');
  h+=cell('Break-even point',K.be==null?'never':nf(K.be)+' '+u.unit,'');
  h+=cell('Break-even revenue',K.be==null?'—':money(K.beRev),'');
  h+=cell('Margin of safety (units)',K.mos==null?'—':nf(K.mos),K.mos!=null&&K.mos<0?'bad':'good');
  h+=cell('Margin of safety (%)',K.mosPct==null?'—':nf(K.mosPct,1)+'%',K.mos!=null&&K.mos<0?'bad':'good');
  h+=cell('Profit at this output',money(K.profit),K.profit<0?'bad':'good');
  return h;}
function sentence(){
  var K=calc(),u=PRESETS[S.pi],s='';
  if(K.c<=0)return 'Each '+u.unit.replace(/s$/,'')+' sells for no more than it costs to make, so contribution is '+money(K.c)+' and the business <b>never breaks even</b>. Raise the price or cut variable costs.';
  s='To cover its fixed costs of '+money(S.fc)+' the business must sell <b>'+nf(K.be)+' '+u.unit+'</b> ('+money(K.beRev)+' of revenue). ';
  if(S.q>=K.be)s+='At an output of '+nf(S.q,0)+' it makes a <b class="be-good">profit of '+money(K.profit)+'</b>. Sales could fall by <b>'+nf(K.mos)+' '+u.unit+' ('+nf(K.mosPct,1)+'%)</b> before it made a loss: that is the margin of safety.';
  else s+='At an output of '+nf(S.q,0)+' it is <b>'+nf(-K.mos)+' '+u.unit+' short</b> of break-even and makes a <b class="be-bad">loss of '+money(-K.profit)+'</b>. The margin of safety is negative.';
  return s;}
function evalLine(){
  var K=calc();if(K.be==null||S.q<=0)return '';
  var p=K.mosPct;
  var t=p>=30?'A large margin of safety (over 30%) means sales could fall a long way before a loss, so the business is relatively secure. Check whether the forecast sales are realistic.':
        p>=10?'A moderate margin of safety. A fall in sales of more than '+nf(p,0)+'% would cause a loss, so the business should watch demand closely.':
        p>=0?'A thin margin of safety (under 10%): even a small fall in sales would push the business into a loss.':
        'Output is below break-even. The business needs to raise sales, raise the price or cut fixed or variable costs.';
  return '<p class="be-eval"><b>Evaluate:</b> '+t+'</p>';}

function body(){
  var d=PRESETS[S.pi],mk=function(v,f){var st=stepFor(v);return {st:st,max:Math.max(st,Math.ceil(v*f/st)*st)};};
  var bp=mk(d.p,2.5),bv=mk(d.vc,3),bf=mk(d.fc,2.5),bq=mk(d.q,2.5);
  var h='<div class="be-presets" role="group" aria-label="Choose an example">'+PRESETS.map(function(x,i){return '<button type="button" class="be-pre'+(i===S.pi?' on':'')+'" onclick="beLoad('+i+')">'+x.name+'</button>';}).join('')+'</div>';
  h+='<p class="be-note"><span class="be-src '+d.from+'">'+(d.from==='akram'?'Mr. Akram’s example':'Written by Claude')+'</span> '+d.note+'</p>';
  h+='<div class="be-wrap"><div class="be-chart" id="be-chart">'+chart()+'</div><div class="be-side">'+
     ctl('p','Selling price per unit ('+d.cur+')',0,bp.max,bp.st,S.p)+ctl('vc','Variable cost per unit ('+d.cur+')',0,bv.max,bv.st,S.vc)+ctl('fc','Fixed costs ('+d.cur+')',0,bf.max,bf.st>=1?Math.max(1,Math.round(bf.max/200)):bf.st,S.fc)+ctl('q','Output / sales ('+d.unit+')',0,bq.max,bq.st>=1?Math.max(1,Math.round(bq.max/200)):bq.st,S.q)+
     '<div class="be-btns"><button type="button" class="be-btn" onclick="beReset()">Reset to start</button><label class="be-chk"><input type="checkbox" id="be-gh" '+(S.ghost?'checked':'')+' onchange="beGhost(this.checked)"> Show starting lines (dotted)</label></div></div></div>';
  h+='<div class="be-legend"><span><i style="background:#0FA37F"></i>Revenue</span><span><i style="background:#E08A1E"></i>Total costs</span><span><i style="background:#6C7A8E"></i>Fixed costs</span><span><i style="background:#3B6FE0"></i>Your output</span><span><i class="ring"></i>Break-even point</span></div>';
  h+='<div class="be-ros" id="be-ros" aria-live="polite">'+readouts()+'</div><p class="be-say" id="be-say">'+sentence()+'</p><div id="be-eval">'+evalLine()+'</div>';
  return h;}

var CSS='<style>'+
'.be-card h2{display:flex;flex-wrap:wrap;align-items:center;gap:8px}'+
'.be-presets{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px}'+
'.be-pre{border:1px solid var(--line);background:var(--chip);color:var(--ink);padding:8px 13px;border-radius:999px;font-weight:700;font-size:13px;cursor:pointer;min-height:40px}'+
'.be-pre.on{background:var(--navy);color:#fff;border-color:var(--navy)}'+
':root[data-theme="dark"] .be-pre.on{background:var(--amber);color:#0B1A2E;border-color:var(--amber)}'+
'.be-note{font-size:13px;color:var(--muted);margin:0 0 10px}'+
'.be-src{display:inline-block;font-size:11px;font-weight:800;border-radius:999px;padding:2px 9px;margin-right:6px;border:1px solid var(--line)}'+
'.be-src.akram{color:var(--akram);border-color:var(--akram)}.be-src.ai{color:var(--muted)}'+
'.be-wrap{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(250px,1fr);gap:16px;align-items:start}'+
'@media(max-width:860px){.be-wrap{grid-template-columns:1fr}}'+
'#be-svg text{paint-order:stroke;stroke:var(--bg);stroke-width:3.5px;stroke-linejoin:round}'+
'@media(max-width:600px){#be-svg text{font-size:19px;stroke-width:4px}#be-svg .be-end{display:none}}'+
'.be-chart{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:6px}'+
'.be-ctl{margin-bottom:12px}.be-ctl label{display:block;font-size:13px;font-weight:700;margin-bottom:4px;color:var(--ink)}'+
'.be-row{display:flex;gap:10px;align-items:center}.be-row input[type=range]{flex:1;min-width:0;accent-color:#3B6FE0;height:32px}'+
'.be-row input[type=number]{width:92px;border:1px solid var(--line);border-radius:8px;padding:8px;font-size:16px;background:var(--bg);color:var(--ink);font-weight:700}'+
'.be-btns{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:4px}'+
'.be-btn{background:var(--chip);border:1px solid var(--line);color:var(--ink);padding:9px 14px;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;min-height:40px}'+
'.be-chk{font-size:12.5px;color:var(--muted);display:flex;gap:6px;align-items:center}'+
'.be-legend{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12px;color:var(--muted);margin:10px 2px}'+
'.be-legend i{display:inline-block;width:16px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}.be-legend i.ring{width:10px;height:10px;border:2px solid var(--ink);border-radius:50%;background:var(--card);height:10px}'+
'.be-ros{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:6px 0 10px}'+
'.be-ro{background:var(--chip);border:1px solid var(--line);border-radius:10px;padding:9px 12px}.be-ro span{display:block;font-size:11.5px;color:var(--muted);font-weight:700}.be-ro b{font-size:17px;color:var(--ink)}'+
'.be-ro.good b{color:#0a8f6e}.be-ro.bad b{color:#d13b40}:root[data-theme="dark"] .be-ro.good b{color:#35d3a8}:root[data-theme="dark"] .be-ro.bad b{color:#ff8a8e}'+
'.be-say{font-size:14.5px;margin:6px 0}.be-good{color:#0a8f6e}.be-bad{color:#d13b40}'+
'.be-eval{font-size:14px;background:var(--chip);border-left:4px solid #3B6FE0;border-radius:8px;padding:10px 12px;margin:8px 0}'+
'.be-try{font-size:13.5px;margin:10px 0 0;padding-left:20px}.be-try li{margin:4px 0}'+
'</style>';

function html(){
  return CSS+'<div class="card be-card" id="be-card"><h2>📈 Interactive break-even chart <span class="calc-spec">2.3.2.3 a</span></h2>'+
   '<p style="font-size:14px;color:var(--muted);margin:0 0 6px">Drag the sliders (or click and drag on the chart to move the output) and watch the break-even point and the margin of safety change.</p>'+
   '<div id="be-body">'+body()+'</div>'+
   '<h3>Things to try</h3><ol class="be-try"><li>Raise the selling price. Which way does the break-even point move, and why?</li><li>Increase fixed costs, for example rent. What happens to the break-even point and the margin of safety?</li><li>Drag the output below break-even. What is the margin of safety now?</li><li>Cut variable costs and compare the new lines with the dotted starting lines.</li></ol>'+
   '<p class="calc-srcnote" style="margin-top:10px">Formulas: break-even output = fixed costs ÷ contribution per unit. Margin of safety = actual (or budgeted) output − break-even output. As a percentage = margin of safety ÷ actual output × 100.</p></div>';}

function refresh(sync){
  var c=document.getElementById('be-chart');if(!c)return;
  c.innerHTML=chart();document.getElementById('be-ros').innerHTML=readouts();document.getElementById('be-say').innerHTML=sentence();document.getElementById('be-eval').innerHTML=evalLine();
  if(sync)['p','vc','fc','q'].forEach(function(k){var r=document.getElementById('be-r-'+k),n=document.getElementById('be-n-'+k);if(r)r.value=S[k];if(n&&document.activeElement!==n)n.value=S[k];});
  bind();}
function bind(){
  var svg=document.getElementById('be-svg');if(!svg)return;
  function pos(e){var r=svg.getBoundingClientRect(),vx=(e.clientX-r.left)/r.width*680;
    var mx=mxOf();var q=(vx-74)/(680-74-22)*mx;
    q=Math.max(0,Math.min(mx,q));var st=PRESETS[S.pi].q>=100?1:PRESETS[S.pi].q>=10?0.5:0.05;if(st>=1)q=Math.round(q);else q=Math.round(q/st)*st;S.q=q;}
  svg.onpointerdown=function(e){S.mxLock=mxOf();pos(e);refresh(true);};
}
window.beSet=function(k,v,fromNum){var n=parseFloat(v);if(isNaN(n)||n<0)n=0;S[k]=n;
  // keep the other control in step
  var r=document.getElementById('be-r-'+k),nn=document.getElementById('be-n-'+k);if(!fromNum&&nn)nn.value=n;if(fromNum&&r)r.value=n;
  var c=document.getElementById('be-chart');if(!c)return;
  c.innerHTML=chart();document.getElementById('be-ros').innerHTML=readouts();document.getElementById('be-say').innerHTML=sentence();document.getElementById('be-eval').innerHTML=evalLine();bind();};
window.beLoad=function(i){load(i);var b=document.getElementById('be-body');if(b){b.innerHTML=body();bind();}};
window.beReset=function(){window.beLoad(S.pi);};
window.beGhost=function(on){S.ghost=!!on;refresh(false);};
/* drag support on the chart (pointermove/up attached once at document level) */
var dragging=false;
document.addEventListener('pointerdown',function(e){var s=document.getElementById('be-svg');dragging=!!(s&&s.contains(e.target));if(dragging)S.mxLock=mxOf();});
document.addEventListener('pointermove',function(e){if(!dragging)return;var svg=document.getElementById('be-svg');if(!svg)return;
  var r=svg.getBoundingClientRect(),vx=(e.clientX-r.left)/r.width*680,mx=mxOf();
  var q=Math.max(0,Math.min(mx,(vx-74)/(680-74-22)*mx));var st=PRESETS[S.pi].q>=100?1:PRESETS[S.pi].q>=10?0.5:0.05;q=st>=1?Math.round(q):Math.round(q/st)*st;
  if(q!==S.q){S.q=q;refresh(true);}});
document.addEventListener('pointerup',function(){if(dragging){dragging=false;S.mxLock=0;refresh(true);}});
window.CALC_WIDGETS=window.CALC_WIDGETS||{};
window.CALC_WIDGETS['2.3.2.3']=function(){load(S&&S.pi?S.pi:0);return html();};
})();
