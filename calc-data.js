/* ============================================================
   AKADEMY — Calculations tab (batch 1: Unit 3)
   Every card has ONE build(v) function. It makes the worked example
   (fixed values) AND the "Your turn" question (random values), so the
   numbers shown can never disagree with the method.
   Red  = formula / scenario taken word for word from Mr. Akram's OneNote.
   Grey = written by Claude.
   ============================================================ */
(function(){
"use strict";
function R(a,b,step){step=step||1;var n=Math.floor((b-a)/step);return a+step*Math.floor(Math.random()*(n+1));}
function f(x,d){d=d||0;var s=Math.abs(x).toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});return (x<0?'−':'')+s;}
function r1(x){return Math.round(x*10)/10;}
function r2(x){return Math.round(x*100)/100;}
function sum(a){return a.reduce(function(p,c){return p+c;},0);}
function gbp(x,d){return (x<0?'−':'')+'£'+f(Math.abs(x),d||0);}
function gbpm(x,d){return (x<0?'−':'')+'£'+f(Math.abs(x),d||0)+'m';}

/* ---------- shared maths helpers ---------- */
function payback(init,flows){var cum=-init,cums=[];for(var i=0;i<flows.length;i++){var prev=cum;cum+=flows[i];cums.push(cum);
  if(prev<0&&cum>=0){var m=Math.round(-prev/flows[i]*12),y=i;if(m>=12){y++;m=0;}return {years:y,months:m,total:y*12+m,cums:cums,left:-prev,flow:flows[i],yr:i+1};}}return null;}
var DF=[1,0.909,0.826,0.751,0.683,0.621];
var CPA_PRED={A:[],B:['A'],C:['B'],D:['C'],E:['C'],F:['D'],G:['F']};
var CPA_ORDER=['A','B','C','D','E','F','G'];
function cpa(dur){var est={},ef={},lft={},fl={},k,i,end=0;
  CPA_ORDER.forEach(function(a){var p=CPA_PRED[a];est[a]=p.length?Math.max.apply(null,p.map(function(x){return ef[x];})):0;ef[a]=est[a]+dur[a];end=Math.max(end,ef[a]);});
  var succ={};CPA_ORDER.forEach(function(a){succ[a]=[];});CPA_ORDER.forEach(function(a){CPA_PRED[a].forEach(function(p){succ[p].push(a);});});
  for(i=CPA_ORDER.length-1;i>=0;i--){var a=CPA_ORDER[i];lft[a]=succ[a].length?Math.min.apply(null,succ[a].map(function(s){return lft[s]-dur[s];})):end;fl[a]=lft[a]-dur[a]-est[a];}
  return {est:est,ef:ef,lft:lft,fl:fl,end:end,succ:succ};}
function cpaTable(dur,c,withFloat){var head=['Activity','Duration','Comes after','EST','LFT'].concat(withFloat?['Total float (LFT − Duration − EST)','Critical?']:[]);
  var rows=CPA_ORDER.map(function(a){var r=[a,dur[a],CPA_PRED[a].join(', ')||'—',c.est[a],c.lft[a]];if(withFloat)r=r.concat([c.lft[a]+' − '+dur[a]+' − '+c.est[a]+' = '+c.fl[a],c.fl[a]===0?'Yes':'No']);return r;});return {head:head,rows:rows};}
function critPath(dur,c){return CPA_ORDER.filter(function(a){return c.fl[a]===0;}).join(' → ');}
function ev(o){return o.ps*o.so+o.pf*o.fo;}
function moneyEV(x){return gbp(x);}
function neg(x){return x<0?'−'+gbp(-x):gbp(x);}

/* ---------- the cards ---------- */
var C={};

/* ===== 3.3.3.1 Quantitative sales forecasting ===== */
C['3.3.3.1']=[
{id:'ma3',title:'Three-period moving average',spec:'3.3.3.1 a',
 formula:[{s:'Moving Average = Add up the total for the average required /number of years',red:1}],
 when:'The question gives a run of yearly sales and asks you to smooth them, find the trend or find the variation from the trend.',
 steps:['Add up the first three figures and divide by 3. This is the trend for the <b>middle</b> year of the three.','Drop the first figure, add the next one, and repeat.','Variation = actual sales − trend for that year.','Average variation = add the variations up and divide by how many there are.'],
 vals:{y0:2016,s:[14,16,18,21,19,21,24]},
 rand:function(){var s=[],b=R(10,40);for(var i=0;i<7;i++){b+=R(0,4);s.push(b+R(-3,3));}return {y0:R(2015,2019),s:s};},
 build:function(v){var s=v.s,rows=[],tr=[],va=[],i;
  for(i=1;i<s.length-1;i++){var t=s[i-1]+s[i]+s[i+1],m=t/3;tr.push(m);va.push(s[i]-m);rows.push([String(v.y0+i),f(s[i],0),f(s[i-1],0)+' + '+f(s[i],0)+' + '+f(s[i+1],0)+' = '+f(t,0),f(m,2),f(s[i]-m,2)]);}
  var pick=R(0,tr.length-1),yr=v.y0+pick+1,avg=sum(va)/va.length;
  return {scn:'Sales (£m): '+s.map(function(x,j){return (v.y0+j)+': '+x;}).join(', ')+'.',
   head:['Year','Sales (£m)','3-year total','Trend (÷ 3)','Variation (actual − trend)'],rows:rows,
   post:['Average variation = ('+va.map(function(x){return x<0?'('+f(x,2)+')':f(x,2);}).join(' + ')+') \u00f7 '+va.length+' = '+f(avg,2)+'.'],
   answer:'The trend runs from £'+f(tr[0],2)+'m to £'+f(tr[tr.length-1],2)+'m.',
   ask:'Using the sales figures above, what is the three-year moving average (trend) for '+yr+'? Give £m to 2 decimal places.',
   ask_scn:'Sales (£m): '+s.map(function(x,j){return (v.y0+j)+': '+x;}).join(', ')+'.',key:tr[pick],tol:0.011,unit:'£m',
   interp:'The trend rises by about £'+f((tr[tr.length-1]-tr[0])/(tr.length-1),2)+'m a year, so sales are growing steadily. The average variation is '+f(avg,2)+', close to zero, which is what a good trend should give. The trend is only a guide to the future: it assumes past growth continues.'};},
 mistakes:['Plotting or labelling the average against the first year instead of the <b>middle</b> year.','Dividing by the number of years in the whole data set instead of by 3.','Forgetting the sign of the variation (actual − trend, so a negative means below trend).'],
 decide:[{q:'Sales have grown steadily for five years. A manager wants to use the trend to set next year’s stock order. How far should she trust it, and what else should she check first?',hint:'Link to the data: the trend assumes the same growth. Challenge it: external changes (competitors, economy, fashion), only seven data points. Judgement: use it as a starting point and adjust for known changes.'},
        {q:'The average variation is close to zero. Does that mean the forecast will be accurate? Justify your view.',hint:'A small average hides large swings that cancel out. Look at the size of individual variations. A forecast is only as good as the assumption that the pattern repeats.'}],
 src:{formula:'akram',example:'akram',note:'Formula and the 2016–2022 sales data: your OneNote “(3) Quantitative sales forecasting (Three Period Moving Average)”. Working by Claude.'}},

{id:'ma4',title:'Four-quarter centred moving average',spec:'3.3.3.1 a',
 formula:[{s:'Moving Average = Add up the total for the average required /number of years',red:1},{s:'Four-quarter average is centred: add two consecutive four-quarter totals, then ÷ 8. Variation = actual − centred average.',red:0}],
 when:'Quarterly sales data with seasonal ups and downs. A four-quarter average has no middle quarter, so it must be centred.',
 steps:['Add four quarters at a time to get a four-quarter total.','Add each pair of neighbouring four-quarter totals to get an eight-quarter total.','Divide the eight-quarter total by 8. This is the centred trend, and it lines up with a real quarter.','Variation = actual sales − centred trend. Average the variations for the same quarter (all the Q1s, and so on) to see the seasonal pattern.'],
 vals:{q:[400,500,770,900,600,700,1100,1500,600,800,1200,1400]},
 rand:function(){var q=[],b=R(300,700,10),sea=[-150,-80,120,110];for(var i=0;i<12;i++){q.push(Math.max(50,Math.round((b+i*R(15,40)+sea[i%4]+R(-40,40))/10)*10));}return {q:q};},
 build:function(v){var q=v.q,i,lab=function(i){return (2018+Math.floor(i/4))+' Q'+(i%4+1);},four=[],rows=[],cen=[];
  for(i=0;i<=8;i++)four.push(q[i]+q[i+1]+q[i+2]+q[i+3]);
  for(i=0;i<8;i++){var e=four[i]+four[i+1],c=e/8;cen.push(c);rows.push([lab(i+2),f(q[i+2]),f(four[i])+' + '+f(four[i+1]),f(e),f(c,2),f(q[i+2]-c,2)]);}
  var pick=R(0,7);
  return {scn:'Quarterly sales (units), 2018 Q1 to 2020 Q4: '+q.map(function(x){return f(x);}).join(', ')+'.',
   head:['Quarter','Sales','Two four-quarter totals','Eight-quarter total','Centred average (÷ 8)','Variation (actual − trend)'],rows:rows,
   post:['The first centred figure belongs to 2018 Q3, because it sits in the middle of eight quarters.'],
   answer:'Trend runs from '+f(cen[0],2)+' to '+f(cen[7],2)+' units.',
   ask:'Using the quarterly sales above, what is the centred four-quarter moving average for '+lab(pick+2)+'? Give your answer to 2 decimal places.',
   ask_scn:'Quarterly sales (units), 2018 Q1 to 2020 Q4: '+q.map(function(x){return f(x);}).join(', ')+'.',key:cen[pick],tol:0.011,unit:'units',
   interp:'The trend rises from '+f(cen[0],2)+' to '+f(cen[7],2)+' units, so underlying demand is growing. Variations are positive in the busy quarters and negative in the quiet ones, so the business is seasonal and should plan stock and staff by quarter, not by year.'};},
 mistakes:['Using a plain four-quarter average and plotting it between two quarters. It must be centred.','Dividing the eight-quarter total by 4 instead of 8.','Averaging the variations of different quarters together. Seasonal variation uses the same quarter each year.'],
 decide:[{q:'Q3 and Q4 are always above trend. How should the business use this when it plans staffing, stock and cash flow for next year?',hint:'Use the seasonal pattern: hire temporary staff and build stock before the peak, plan cash for the stock build-up. Evaluate: only two cycles of data, so the pattern may be unreliable.'},
        {q:'Underlying demand is rising. Should the business expand capacity now? What else would you need to know?',hint:'Trend growth supports expansion, but a decision needs more: how long growth will last, cost and payback of expansion, competitor moves. Make a clear recommendation.'}],
 src:{formula:'akram',example:'akram',note:'Formula and the 12-quarter sales data: your OneNote “(4) Quantitative sales forecasting (Four Quarter Moving Average)”. Centring steps and working by Claude.'}}
];

/* ===== 3.3.3.2 Investment appraisal ===== */
C['3.3.3.2']=[
{id:'payback',title:'Payback period',spec:'3.3.3.2 a',
 formula:[{s:'Payback period = [Income required (in payback year) / Contribution per month]',red:1}],
 when:'You are asked how long a project takes to earn back its initial cost, or which of two projects recovers its money sooner.',
 steps:['Write the initial cost as a negative in Year 0.','Add each year’s net cash flow to get the cumulative cash flow.','Find the year when the cumulative figure turns positive. Payback is in that year.','Months = amount still to recover at the start of that year ÷ that year’s cash flow × 12. Round to the nearest month.'],
 vals:{init:135,flows:[50,45,35,25,20]},
 rand:function(){for(var k=0;k<200;k++){var init=R(100,200,5),fl=[],j;var up=Math.random()<0.5,b=R(20,50,5);for(j=0;j<5;j++){fl.push(Math.max(5,b+(up?1:-1)*j*R(3,10,1)));}
   var p=payback(init,fl);if(p&&p.months>0&&p.years>=2)return {init:init,flows:fl};}return {init:135,flows:[50,45,35,25,20]};},
 build:function(v){var p=payback(v.init,v.flows),rows=[['0',gbpm(-v.init),gbpm(-v.init)]],i,cum=-v.init;for(i=0;i<v.flows.length;i++){cum+=v.flows[i];rows.push([String(i+1),gbpm(v.flows[i]),gbpm(cum)]);}
  var yrs=p.yr-1;
  return {scn:'A project costs '+gbpm(v.init)+'. Net cash flows: '+v.flows.map(function(x,j){return 'Year '+(j+1)+': '+gbpm(x);}).join(', ')+'.',
   head:['Year','Net cash flow','Cumulative cash flow'],rows:rows,
   post:['After Year '+yrs+', '+gbpm(p.left)+' is still to recover. '+gbpm(p.left)+' ÷ '+gbpm(p.flow)+' × 12 = '+f(p.left/p.flow*12,1)+' months, so payback = <b>'+p.years+' years '+p.months+' months</b>.'],
   answer:p.years+' years '+p.months+' months',
   ask:'A project costs '+gbpm(v.init)+'. Net cash flows are '+v.flows.map(function(x,j){return 'Year '+(j+1)+': '+gbpm(x);}).join(', ')+'. What is the payback period in <b>months</b> (years × 12 plus months, nearest month)?',
   key:p.total,tol:0.01,unit:'months',
   interp:'Cash is at risk for '+p.years+' years '+p.months+' months. A shorter payback means less risk and better liquidity, but payback ignores cash flows after the payback year and the time value of money.'};},
 mistakes:['Using the whole year’s cash flow instead of the cash flow of the payback year.','Forgetting to multiply by 12 for months.','Treating payback as a profit measure. It is a time measure.'],
 decide:[{q:'Project A pays back 5 months sooner than Project B, but B has twice the total net return. Which would you recommend and why?',hint:'Payback favours A (less risk, faster cash). Total return favours B. A strong answer weighs risk against reward, and says what would change the choice (e.g. a cash shortage favours A).'},
        {q:'A firm is short of cash and has high borrowing costs. How useful is payback to it compared with ARR or NPV?',hint:'Payback is simple and focuses on liquidity, so useful when cash is tight. But it ignores later cash flows and the time value of money, so use it alongside NPV.'}],
 src:{formula:'akram',example:'akram',note:'Formula: your Unit 3 formulas sheet. Project A figures: your OneNote “Greggs Investment Appraisal” files (illustrative cash flows). Working by Claude.'}},

{id:'arr',title:'Average (accounting) rate of return (ARR)',spec:'3.3.3.2 b',
 formula:[{s:'ARR = [Total net average Return (income − cost/no of years) / Initial cost of invest] x 100',red:1}],
 when:'You are asked for the average yearly return on a project as a percentage of its cost, or to compare it with a target return.',
 steps:['Add up all the net cash inflows over the life of the project.','Subtract the initial cost to get the total net return.','Divide by the number of years to get the average annual return.','Divide by the initial cost and multiply by 100.'],
 vals:{init:120,flows:[20,30,40,50,60]},
 rand:function(){var init=R(80,200,5),n=5,tot=init+R(30,120,5),fl=[],i,left=tot;for(i=0;i<n-1;i++){var x=Math.round(tot/n/5)*5+R(-10,10,5);if(x<5)x=5;fl.push(x);left-=x;}fl.push(Math.max(5,left));return {init:init,flows:fl};},
 build:function(v){var inflow=sum(v.flows),net=inflow-v.init,n=v.flows.length,avg=net/n,arr=avg/v.init*100;
  return {scn:'A project costs '+gbpm(v.init)+' and lasts '+n+' years. Net cash flows: '+v.flows.map(function(x,j){return 'Year '+(j+1)+': '+gbpm(x);}).join(', ')+'.',
   head:['Step','Working','Result'],rows:[['1. Total net cash inflows',v.flows.map(function(x){return f(x);}).join(' + '),gbpm(inflow)],['2. Total net return',f(inflow)+' − '+f(v.init),gbpm(net)],['3. Average annual return',gbpm(net)+' ÷ '+n,gbpm(avg,1)],['4. ARR',f(avg,1)+' ÷ '+f(v.init)+' × 100',f(arr,1)+'%']],
   post:[],answer:'ARR = '+f(arr,1)+'%',
   ask:'A project costs '+gbpm(v.init)+' and lasts '+n+' years. Net cash flows are '+v.flows.map(function(x,j){return 'Year '+(j+1)+': '+gbpm(x);}).join(', ')+'. What is the ARR? Give your answer as a % to 1 decimal place.',
   key:arr,tol:0.051,unit:'%',
   interp:'The project earns an average of '+f(arr,1)+'% a year on its cost. Compare this with the target return or the cost of borrowing. ARR uses all the years, but it ignores when the cash arrives.'};},
 mistakes:['Forgetting to subtract the initial cost before dividing by the number of years.','Dividing by the number of years but not by the initial cost.','Giving a £ figure when the question asks for a percentage.'],
 decide:[{q:'A project has an ARR of 13.3%. The firm’s target return is 16%. Should it go ahead? What else would you consider?',hint:'Below target on this measure, so on its own it fails. But consider NPV and payback, qualitative gains (capacity, jobs, strategy), risk of the cash-flow forecasts. Make a judgement.'},
        {q:'Why might two projects with the same ARR still not be equally attractive?',hint:'ARR ignores timing of cash flows. Earlier cash is worth more and can be reinvested. Link to payback and NPV.'}],
 src:{formula:'akram',example:'akram',note:'Formula: your Unit 3 formulas sheet. Project B figures: your OneNote “Greggs Investment Appraisal” files (illustrative cash flows). Working by Claude.'}},

{id:'npv',title:'Net present value (NPV)',spec:'3.3.3.2 c',
 formula:[{s:'NPV = [Cashflow x discount factor] = Present value',red:1},{s:'Add up all present value for each year − cost = NPV',red:1}],
 when:'You are given discount factors and asked whether a project adds value once the time value of money is allowed for.',
 steps:['Multiply each year’s net cash flow by its discount factor. This is the present value.','Add up the present values for all the years.','Subtract the initial cost. The result is the NPV.','Positive NPV: the project earns more than the required return. Negative: it does not.'],
 vals:{init:135,flows:[50,45,35,25,20]},
 rand:function(){var init=R(100,200,5),b=R(30,60,5),fl=[],j;for(j=0;j<5;j++)fl.push(Math.max(5,b+R(-15,10,5)-j*R(0,5,5)));return {init:init,flows:fl};},
 build:function(v){var pv=v.flows.map(function(x,i){return r2(x*DF[i+1]);}),tp=r2(sum(pv)),npv=r2(tp-v.init),rows=v.flows.map(function(x,i){return ['Year '+(i+1),gbpm(x),DF[i+1].toFixed(3),f(x)+' × '+DF[i+1].toFixed(3),gbpm(pv[i],2)];});
  return {scn:'A project costs '+gbpm(v.init)+'. Discount rate 10%. Net cash flows: '+v.flows.map(function(x,j){return 'Year '+(j+1)+': '+gbpm(x);}).join(', ')+'. Discount factors: '+[1,2,3,4,5].map(function(i){return 'Year '+i+' '+DF[i].toFixed(3);}).join(', ')+'.',
   head:['Year','Net cash flow','Discount factor (10%)','Working','Present value'],rows:rows,
   post:['Total present value = '+pv.map(function(x){return f(x,2);}).join(' + ')+' = '+gbpm(tp,2)+'.','NPV = '+f(tp,2)+' − '+f(v.init)+' = <b>'+gbpm(npv,2)+'</b>.'],
   answer:'NPV = '+gbpm(npv,2),
   ask:'A project costs '+gbpm(v.init)+'. Discount rate 10% (factors Year 1 to 5: 0.909, 0.826, 0.751, 0.683, 0.621). Net cash flows: '+v.flows.map(function(x,j){return 'Year '+(j+1)+': '+gbpm(x);}).join(', ')+'. Calculate the NPV in £m to 2 decimal places (round each present value to 2 decimal places first).',
   key:npv,tol:0.051,unit:'£m',
   interp:npv>=0?'The NPV is positive ('+gbpm(npv,2)+'), so the project is forecast to earn more than the 10% required return and adds value in today’s money.':'The NPV is negative ('+gbpm(npv,2)+'), so the project is forecast to earn less than the 10% required return and destroys value in today’s money.'};},
 mistakes:['Subtracting the initial cost from each year instead of once at the end.','Multiplying Year 0 by a discount factor. Year 0 is already in today’s money.','Using the wrong year’s discount factor.'],
 decide:[{q:'Project B has a higher NPV than Project A but pays back a year later. The firm is short of cash. Which would you recommend?',hint:'NPV favours B (more value). Payback favours A (liquidity and risk). Weigh up: can the firm survive the extra year? Recommend and state what would change your mind.'},
        {q:'The discount rate rises from 10% to 14%. What happens to NPV and why? Does it change your decision?',hint:'Higher rate means later cash is worth less, so NPV falls, especially for projects with late cash flows. Link to the project’s cash-flow timing and to the firm’s borrowing costs.'}],
 src:{formula:'akram',example:'akram',note:'Formula: your Unit 3 formulas sheet. Project A cash flows and 10% discount factors: your OneNote “Greggs Investment Appraisal” files (illustrative). Working by Claude.'}}
];

/* ===== 3.3.3.3 Decision trees ===== */
C['3.3.3.3']=[
{id:'ev',title:'Expected value and net gain',spec:'3.3.3.3 b',
 formula:[{s:'Chance Node (EV) - Probability x Value of decision',red:1},{s:'EV of node = Add up all EV’s',red:1},{s:'Decision Node (Decision) = EV − Cost (highest value is your decision)',red:1}],
 when:'You are given costs, probabilities and possible outcomes for two or more options and asked which to choose.',
 steps:['For each option, multiply each outcome by its probability.','Add the results to get the expected value (EV) of the option.','Subtract the cost of the option to get the net gain.','Choose the option with the highest net gain, then comment on the risk.'],
 vals:{o:[{n:'New product',c:60000,ps:0.6,so:150000,pf:0.4,fo:65000},{n:'Modify existing product',c:75000,ps:0.7,so:220000,pf:0.3,fo:-25000}]},
 rand:function(){var mk=function(n){var ps=R(4,8)/10;return {n:n,c:R(40,90,5)*1000,ps:ps,so:R(120,240,10)*1000,pf:Math.round((1-ps)*10)/10,fo:R(-30,70,5)*1000};};return {o:[mk('Option A'),mk('Option B')]};},
 build:function(v){var rows=[],best=-1e12,bn='',nets=[];v.o.forEach(function(o){var e=ev(o),net=e-o.c;nets.push(net);rows.push([o.n,'('+gbp(o.so)+' × '+o.ps+') + ('+neg(o.fo)+' × '+o.pf+')',gbp(e),gbp(o.c),neg(net)]);if(net>best){best=net;bn=o.n;}});
  var k=R(0,1),o=v.o[k];
  return {scn:'A firm chooses between two options. '+v.o.map(function(o){return o.n+': cost '+gbp(o.c)+'; success '+Math.round(o.ps*100)+'% gives '+gbp(o.so)+'; failure '+Math.round(o.pf*100)+'% gives '+neg(o.fo)+'.';}).join(' '),
   head:['Option','Expected value working','Expected value','Cost','Net gain (EV − cost)'],rows:rows,post:[],
   answer:'Choose '+bn+' (net gain '+neg(best)+').',
   ask:'Option '+(k?'B':'A')+': cost '+gbp(o.c)+'; success ('+Math.round(o.ps*100)+'%) gives '+gbp(o.so)+'; failure ('+Math.round(o.pf*100)+'%) gives '+neg(o.fo)+'. What is the net gain? Give £.',
   key:ev(o)-o.c,tol:1.01,unit:'£',
   interp:'On expected net gain, '+bn+' is better ('+neg(best)+' against '+neg(Math.min.apply(null,nets))+'). But expected value is an average. A single decision can end well above or below it, and the probabilities are only estimates.'};},
 mistakes:['Forgetting to subtract the cost of the option from the expected value.','Using percentages (60) instead of decimals (0.6) in the multiplication.','Dropping the minus sign on a negative outcome.'],
 decide:[{q:'Option 2 has the higher net gain, but it can lose money if it fails and Option 1 cannot. The firm has little cash. What would you recommend?',hint:'Numbers favour the higher net gain, but compare the downside risk against what the firm can afford to lose. Mention that probabilities are estimates. State a clear decision and the condition that would change it.'},
        {q:'How could the firm improve the reliability of the probabilities in this tree before committing £75,000?',hint:'Market research, a pilot or test market, past data on similar launches. Evaluate the cost and time against the value of better information.'}],
 src:{formula:'akram',example:'akram',note:'Formulas and the New product / Modify existing product data and answers (£116,000 and £146,500): your OneNote “Construct a decision tree”. Layout by Claude.'}}
];

/* ===== 3.3.3.4 Critical path analysis ===== */
var CPA0={A:2,B:4,C:2,D:3,E:1,F:3,G:1};
function cpaRand(){return {A:R(1,4),B:R(2,5),C:R(1,3),D:R(2,4),E:R(1,3),F:R(2,4),G:R(1,2)};}
var CPA_SCN=function(d){return 'Product launch project (months): A Conduct customer research '+d.A+'; B Design product concept '+d.B+' (after A); C Design and test prototype '+d.C+' (after B); D Develop and test production tooling '+d.D+' (after C); E Notify suppliers '+d.E+' (after C); F Commence production '+d.F+' (after D); G Conduct launch promotion '+d.G+' (after F). Activity E has nothing after it, so it must finish by the end of the project.';};
C['3.3.3.4']=[
{id:'cpa1',title:'Earliest start time (EST) and latest finish time (LFT)',spec:'3.3.3.4 c',
 formula:[{s:'EST = the earliest an activity can start = the largest earliest finish of the activities before it',red:0},{s:'LFT = the latest an activity can finish without delaying the project = the smallest (LFT − duration) of the activities after it',red:0}],
 when:'You are given activities, durations and what must come first, and asked for the project time or for EST and LFT.',
 steps:['<b>Forward pass</b> (left to right): EST of the first activity is 0. EST of each later activity = largest EST + duration of the activities before it.','The project duration is the biggest finish time at the end of the network.','<b>Backward pass</b> (right to left): LFT of the last activity = project duration.','LFT of an earlier activity = smallest (LFT − duration) of the activities that follow it.'],
 vals:{d:CPA0},rand:function(){return {d:cpaRand()};},
 build:function(v){var d=v.d,c=cpa(d),t=cpaTable(d,c,false),acts=CPA_ORDER.filter(function(a){return a!=='G';}),a=acts[R(0,acts.length-1)];
  return {scn:CPA_SCN(d),head:t.head,rows:t.rows,post:['Project duration = '+c.end+' months (the largest finish time at the end of the network).'],
   answer:'Project duration = '+c.end+' months.',
   ask:'What is the latest finish time (LFT) of activity '+a+'? Give your answer in months.',ask_scn:CPA_SCN(d),key:c.lft[a],tol:0.01,unit:'months',
   interp:'The earliest the project can finish is month '+c.end+'. Any activity that cannot start earlier or finish later without changing that date is critical.'};},
 mistakes:['Adding up every duration instead of following the paths. Activities that run side by side do not add.','On the backward pass, taking the largest figure instead of the smallest when an activity has two followers.','Forgetting that an activity with nothing after it must finish by the end of the project.'],
 decide:[{q:'The project must be ready in 12 months but the network shows a longer duration. Which activities should the manager look at first, and what could she do?',hint:'Focus on the critical path only. Options: add resources, run activities in parallel, cut scope. Weigh cost against the value of finishing on time.'},
        {q:'A supplier says activity D will take an extra month. Does the launch date change? Explain.',hint:'Check total float of D. If D is critical, the whole project slips by a month. If not, compare the delay with its float.'}],
 src:{formula:'ai',example:'akram',note:'Activities, order and durations: your OneNote “(4) Critical Path Analysis”. The EST/LFT rules and working are written by Claude (your formula sheet gives only total float).'}},

{id:'cpa2',title:'Total float and the critical path',spec:'3.3.3.4 c',
 formula:[{s:'Total Float = LFT − Duration − EST',red:1}],
 when:'You are asked how long an activity can be delayed without delaying the project, or which activities are critical.',
 steps:['Complete the EST and LFT for every activity first.','For each activity: total float = LFT − duration − EST.','Activities with a total float of 0 are critical. They make up the critical path.','An activity with float can be delayed by up to that many months without delaying the project.'],
 vals:{d:CPA0},rand:function(){return {d:cpaRand()};},
 build:function(v){var d=v.d,c=cpa(d),t=cpaTable(d,c,true),a=CPA_ORDER[R(0,CPA_ORDER.length-1)];
  return {scn:CPA_SCN(d),head:t.head,rows:t.rows,post:['Critical path (float = 0): '+critPath(d,c)+'. Project duration = '+c.end+' months.'],
   answer:'Critical path '+critPath(d,c)+'.',
   ask:'What is the total float of activity '+a+'? Give your answer in months.',ask_scn:CPA_SCN(d),key:c.fl[a],tol:0.01,unit:'months',
   interp:'The critical path is '+critPath(d,c)+', so any delay to these activities delays the whole project by the same amount. Activities with float give the manager flexibility to move resources.'};},
 mistakes:['Using the finish time of the activity instead of LFT − duration − EST.','Saying an activity with float cannot be late. It can, up to its float.','Forgetting that total float is shared along a path, so using it on one activity can remove it from the next.'],
 decide:[{q:'Activity E has float. A manager wants to move two of its workers onto a critical activity. Is this a good idea?',hint:'Yes if E stays within its float and the move shortens a critical activity. Check the risks: E may become critical, skills may not transfer. Make a recommendation.'},
        {q:'The critical path is vital for planning, but what are the limits of critical path analysis for a new product launch?',hint:'It relies on accurate duration estimates and ignores resource limits and cost. Delays and changes in the market can change the critical path. Evaluate how useful it is anyway.'}],
 src:{formula:'akram',example:'akram',note:'Total float formula: your Unit 3 formulas sheet. Activities, order and durations: your OneNote “(4) Critical Path Analysis”. Working by Claude.'}}
];

/* ===== 3.3.3.5 Contribution ===== */
C['3.3.3.5']=[
{id:'contrib',title:'Contribution and profit',spec:'3.3.3.5 b',
 formula:[{s:'Contribution = Selling price − Variable costs',red:1},{s:'Profit = Total contribution − Fixed costs',red:1}],
 when:'You are asked how much each unit adds towards fixed costs, or for the profit from a product when you know the fixed costs.',
 steps:['Contribution per unit = selling price per unit − variable cost per unit.','Total contribution = contribution per unit × units sold.','Profit = total contribution − fixed costs.'],
 vals:{p:30,vc:18,u:15000,fc:116000},
 rand:function(){var p=R(20,60),vc=p-R(6,14);return {p:p,vc:vc,u:R(8,20,500)*1,fc:R(60,160,2)*1000};},
 build:function(v){var c=v.p-v.vc,tc=c*v.u,pr=tc-v.fc;
  return {scn:'A business sells one product. Selling price per unit '+gbp(v.p)+'; variable cost per unit '+gbp(v.vc)+'; units sold '+f(v.u)+'; fixed costs '+gbp(v.fc)+'.',
   head:['Step','Working','Result'],rows:[['Contribution per unit',gbp(v.p)+' − '+gbp(v.vc),gbp(c)],['Total contribution',gbp(c)+' × '+f(v.u),gbp(tc)],['Profit',gbp(tc)+' − '+gbp(v.fc),neg(pr)]],post:[],
   answer:'Profit = '+neg(pr),
   ask:'Selling price per unit '+gbp(v.p)+'; variable cost per unit '+gbp(v.vc)+'; units sold '+f(v.u)+'; fixed costs '+gbp(v.fc)+'. What is the profit? Give £.',key:pr,tol:1.01,unit:'£',
   interp:'Each unit contributes '+gbp(c)+' towards fixed costs. '+(pr>=0?'Total contribution covers the fixed costs with '+gbp(pr)+' left as profit.':'Total contribution does not cover the fixed costs, so the business makes a loss of '+gbp(-pr)+'.')};},
 mistakes:['Subtracting fixed costs per unit when calculating contribution. Only <b>variable</b> costs come off.','Forgetting to multiply by the number of units for total contribution.','Calling contribution “profit”. Fixed costs still have to be covered.'],
 decide:[{q:'A supermarket stocks many products with different contributions. Why does it use contribution to decide which products to keep, and what else should it consider?',hint:'Contribution shows which products add most towards fixed costs, per unit or per shelf space. Also consider customer loyalty, products bought together, and shelf space limits.'},
        {q:'A product has a positive contribution but the business makes a loss overall. Should it stop selling it? Justify your answer.',hint:'Positive contribution still helps cover fixed costs, so dropping it can make things worse in the short term. Consider whether fixed costs could be cut and whether the capacity could earn more.'}],
 src:{formula:'akram',example:'akram',note:'Formulas and the £30 / £18 / 15,000 units / £116,000 example: your OneNote “(5) Contribution”. Working by Claude.'}},

{id:'special',title:'Special order decision',spec:'3.3.3.5 b',
 formula:[{s:'Contribution = Selling price − Variable costs',red:1},{s:'Accept a special order if its contribution per unit is positive and there is spare capacity (fixed costs do not change).',red:0}],
 when:'A customer offers a one-off order at a lower price and the business has to decide whether to accept it.',
 steps:['Special order contribution per unit = special price − variable cost per unit.','Extra profit = contribution per unit × units in the order. Fixed costs are already covered, so they do not change.','Check there is spare capacity. If not, the order may displace full-price sales.','Make the decision and comment on the risks.'],
 vals:{p:25,vc:14,spare:2000,q:1500,x:19},
 rand:function(){var p=R(20,45),vc=p-R(8,15),x=vc+R(2,8);return {p:p,vc:vc,spare:R(1,3)*1000,q:R(5,10)*100,x:x};},
 build:function(v){var c=v.x-v.vc,extra=c*v.q,normal=v.p-v.vc;
  return {scn:'A business normally sells at '+gbp(v.p)+' per unit; variable cost is '+gbp(v.vc)+' per unit. It has spare capacity of '+f(v.spare)+' units. A customer offers to buy '+f(v.q)+' units at '+gbp(v.x)+' each.',
   head:['Step','Working','Result'],rows:[['Normal contribution per unit',gbp(v.p)+' − '+gbp(v.vc),gbp(normal)],['Special order contribution per unit',gbp(v.x)+' − '+gbp(v.vc),gbp(c)],['Extra profit from the order',gbp(c)+' × '+f(v.q),gbp(extra)],['Spare capacity check',f(v.q)+' units needed, '+f(v.spare)+' available',v.q<=v.spare?'Enough':'Not enough']],post:[],
   answer:'Extra profit = '+gbp(extra),
   ask:'Normal price '+gbp(v.p)+'; variable cost '+gbp(v.vc)+' per unit; spare capacity '+f(v.spare)+' units. A customer offers '+f(v.q)+' units at '+gbp(v.x)+' each. How much extra profit would the order add? Give £.',key:extra,tol:1.01,unit:'£',
   interp:'The order is priced below normal but above variable cost, so it adds '+gbp(extra)+' to profit'+(v.q<=v.spare?' using spare capacity.':', but there is not enough spare capacity, so some full-price sales could be lost.')+' The risk is that regular customers hear about the lower price.'};},
 mistakes:['Comparing the special price with the normal selling price instead of with variable cost.','Including fixed costs in the decision when they do not change.','Ignoring whether there is spare capacity.'],
 decide:[{q:'The special order has a positive contribution and there is spare capacity. Give two reasons the business might still refuse it.',hint:'Existing customers may demand the same price; it could damage the brand or set a precedent; spare capacity might be better used or needed for growth. Weigh these against the extra profit.'},
        {q:'The customer wants a regular order at this lower price. How does that change your advice?',hint:'A one-off uses spare capacity; a regular order may need capacity that full-price customers could use, and fixed costs may rise. Check the long-term contribution and the risk of dependence on one customer.'}],
 src:{formula:'akram',example:'ai',note:'Contribution formula: your Unit 3 formulas sheet. The special-order example is written by Claude (your OneNote order table is an image and could not be read).'}}
];

/* ===== 3.3.5.2 Ratio analysis (VGL data) ===== */
var VGL={y24:{rev:33.0,gp:16.2,op:12.2,np:11.0,ca:22,inv:14,cl:14,ncl:60,eq:49},y23:{rev:30.1,gp:10.5,op:6.5,np:5.2,ca:32,inv:15,cl:17,ncl:63,eq:48}};
function rnd2(){var rev=R(20,80),gp=Math.round(rev*R(30,60)/100*10)/10,op=Math.round((gp-rev*R(8,25)/100)*10)/10,np=Math.round((op-R(5,30)/10)*10)/10;return {rev:rev,gp:gp,op:op,np:np};}
C['3.3.5.2']=[
{id:'margins',title:'Profitability: gross, operating and profit for the year margins',spec:'3.3.5.2 a',
 formula:[{s:'Gross profit margin = (Gross profit / revenue) x 100',red:1},{s:'Operating profit margin = (Operating profit / revenue) x 100',red:1},{s:'Profit for year margin = (profit for year / revenue) x 100',red:1}],
 when:'You are asked how much profit a business keeps from each £ of sales, or to compare years.',
 steps:['Find gross profit, operating profit and profit for the year on the statement of comprehensive income.','Divide each by sales revenue and multiply by 100.','Compare with the previous year or a rival and say why it changed.'],
 vals:{a:VGL.y24,b:VGL.y23},rand:function(){return {a:rnd2(),b:null};},
 build:function(v){var a=v.a,b=v.b;function m(x,y){return x/y*100;}
  var rows=[['Gross profit margin',f(a.gp,1)+' ÷ '+f(a.rev,1)+' × 100',f(m(a.gp,a.rev),1)+'%'],['Operating profit margin',f(a.op,1)+' ÷ '+f(a.rev,1)+' × 100',f(m(a.op,a.rev),1)+'%'],['Profit for the year margin',f(a.np,1)+' ÷ '+f(a.rev,1)+' × 100',f(m(a.np,a.rev),1)+'%']];
  var head=['Ratio','Working (2024)','2024'];
  if(b){head.push('2023');rows[0].push(f(m(b.gp,b.rev),1)+'%');rows[1].push(f(m(b.op,b.rev),1)+'%');rows[2].push(f(m(b.np,b.rev),1)+'%');}
  return {scn:b?'VGL, £m. 2024: revenue 33.0, cost of sales 16.8, gross profit 16.2, operating expenses 4.0, operating profit 12.2, interest 1.2, profit for the year 11.0. 2023: revenue 30.1, gross profit 10.5, operating profit 6.5, profit for the year 5.2.':'',
   head:head,rows:rows,post:[],answer:'Gross margin '+f(m(a.gp,a.rev),1)+'%, profit for the year margin '+f(m(a.np,a.rev),1)+'%.',
   ask:'A business has revenue of £'+f(a.rev,1)+'m, gross profit of £'+f(a.gp,1)+'m, operating profit of £'+f(a.op,1)+'m and profit for the year of £'+f(a.np,1)+'m. What is the profit for the year margin? Give a % to 1 decimal place.',
   key:m(a.np,a.rev),tol:0.051,unit:'%',
   interp:b?'All three margins improved. Revenue rose from 30.1 to 33.0 while cost of sales fell from 19.6 to 16.8, so VGL kept much more of each £ of sales. Part of that may be a one-off or lower prices paid to suppliers, so check it is sustainable.':'The margin shows how many pence of profit the business keeps from each £1 of sales. Compare it with last year and with rivals to judge whether it is good.'};},
 mistakes:['Using the wrong profit for each margin. Gross, operating and profit for the year are different lines.','Dividing by cost of sales instead of revenue.','Giving the answer as a decimal (0.49) instead of a percentage (49.1%).'],
 decide:[{q:'Profit for the year margin more than doubled in one year. Is this good news? What would you want to find out?',hint:'Positive on the numbers, but check why: lower costs, higher prices, one-off gains? Is it sustainable? Compare with rivals and consider customers’ reaction if prices rose. Judge how reliable the improvement is.'},
        {q:'VGL’s gross margin is 49.1% but operating costs are low. Suggest two ways it could use this strength, and a risk of each.',hint:'Options: invest in growth, cut prices to win share, pay dividends. For each, link to the risk (rivals copy, margin falls, less cash for later).'}],
 src:{formula:'akram',example:'akram',note:'Formulas and VGL 2023–2024 statements: your OneNote “(2) Ratio Analysis”. Working by Claude.'}},

{id:'liq',title:'Liquidity: current ratio and acid test ratio',spec:'3.3.5.2 a',
 formula:[{s:'Current ratio = Current Assets / Current Liabilities',red:1},{s:'Acid Test = (Current Assets − Stock) / Current liabilities',red:1}],
 when:'You are asked whether a business can pay its short-term debts.',
 steps:['Find current assets, inventory (stock) and current liabilities on the statement of financial position.','Current ratio = current assets ÷ current liabilities.','Acid test = (current assets − inventory) ÷ current liabilities.','Compare: roughly 1.5–2 is healthy for the current ratio and about 1 for the acid test.'],
 vals:{a:VGL.y24,b:VGL.y23},rand:function(){var cl=R(8,30),inv=R(5,20),rest=R(4,25),ca=inv+rest;return {a:{ca:ca,inv:inv,cl:cl},b:null};},
 build:function(v){var a=v.a,b=v.b,cr=a.ca/a.cl,at=(a.ca-a.inv)/a.cl;
  var rows=[['Current ratio',f(a.ca)+' ÷ '+f(a.cl),f(cr,2)],['Acid test ratio','('+f(a.ca)+' − '+f(a.inv)+') ÷ '+f(a.cl),f(at,2)]],head=['Ratio','Working (2024)','2024'];
  if(b){head.push('2023');rows[0].push(f(b.ca/b.cl,2));rows[1].push(f((b.ca-b.inv)/b.cl,2));}
  return {scn:b?'VGL, £m. 2024: current assets 22 (inventory 14), current liabilities 14. 2023: current assets 32 (inventory 15), current liabilities 17.':'',
   head:head,rows:rows,post:[],answer:'Current ratio '+f(cr,2)+', acid test '+f(at,2)+'.',
   ask:'A business has current assets of £'+f(a.ca)+'m (including inventory of £'+f(a.inv)+'m) and current liabilities of £'+f(a.cl)+'m. What is the acid test ratio? Give your answer to 2 decimal places.',
   key:at,tol:0.0051,unit:'',
   interp:b?'The current ratio fell from 1.88 to 1.57 and the acid test fell from 1.00 to 0.57. VGL relies heavily on inventory to cover its short-term debts. Cash fell from 10 to 4, so liquidity is weakening.':'A ratio below 1 on the acid test means the business could struggle to pay its short-term debts without selling inventory.'};},
 mistakes:['Leaving inventory in the acid test.','Dividing current liabilities by current assets (the wrong way round).','Treating a higher ratio as always better. Too high can mean cash is sitting idle.'],
 decide:[{q:'VGL’s acid test has fallen to 0.57. What should the finance director do, and what is the risk of each option?',hint:'Options: improve cash collection, negotiate longer supplier credit, sell inventory (JIT), or arrange short-term finance. For each, consider cost and effect on suppliers or customers. Recommend one.'},
        {q:'A supermarket has an acid test of 0.4 and is very successful. Does low liquidity matter for every business?',hint:'Supermarkets sell for cash quickly and pay suppliers later, so a low ratio can be normal. Compare with the sector rather than a rule of thumb. Evaluate the limits of using one ratio.'}],
 src:{formula:'akram',example:'akram',note:'Formulas and VGL balance sheets: your OneNote “(2) Ratio Analysis”. Working by Claude.'}},

{id:'gearing',title:'Gearing ratio',spec:'3.3.5.2 a',
 formula:[{s:'Gearing Ratio = [Non-Current liabilities / (Total equity + non-current liabilities)] x 100',red:1}],
 when:'You are asked how much of the business’s finance comes from long-term borrowing.',
 steps:['Find non-current liabilities (long-term loans) and total equity on the statement of financial position.','Capital employed = total equity + non-current liabilities.','Gearing = non-current liabilities ÷ capital employed × 100.','Above about 50% is highly geared. Below about 25% is low geared.'],
 vals:{a:VGL.y24,b:VGL.y23},rand:function(){return {a:{ncl:R(20,90,5),eq:R(20,90,5)},b:null};},
 build:function(v){var a=v.a,b=v.b,ce=a.eq+a.ncl,g=a.ncl/ce*100;
  var rows=[['Capital employed',f(a.eq)+' + '+f(a.ncl),gbpm(ce)],['Gearing',f(a.ncl)+' ÷ '+f(ce)+' × 100',f(g,1)+'%']],head=['Step','Working (2024)','2024'];
  if(b){head.push('2023');rows[0].push(gbpm(b.eq+b.ncl));rows[1].push(f(b.ncl/(b.eq+b.ncl)*100,1)+'%');}
  return {scn:b?'VGL, £m. 2024: non-current liabilities 60, total equity 49. 2023: non-current liabilities 63, total equity 48.':'',
   head:head,rows:rows,post:[],answer:'Gearing = '+f(g,1)+'%',
   ask:'A business has non-current liabilities of £'+f(a.ncl)+'m and total equity of £'+f(a.eq)+'m. What is the gearing ratio? Give a % to 1 decimal place.',key:g,tol:0.051,unit:'%',
   interp:g>50?'The business is highly geared: over half its finance is borrowed. It must keep paying interest even when profits fall, so it is vulnerable to rising interest rates.':'The business is not highly geared, so borrowing is a smaller part of its finance and interest costs are less of a risk.'};},
 mistakes:['Dividing by equity alone instead of equity plus non-current liabilities.','Including current liabilities in the calculation.','Assuming high gearing is always bad. It can fund growth without selling shares.'],
 decide:[{q:'VGL’s gearing is 55%. It wants to open ten new stores. Should it borrow more or issue shares? Justify your choice.',hint:'Already highly geared, so more debt raises risk and interest. Shares dilute ownership but cost nothing to repay. Consider interest rates, profit stability, and what the owners want.'},
        {q:'When would high gearing be a sensible choice for a business?',hint:'Stable profits and cash flow make borrowing affordable; low interest rates; owners wish to keep control. Link to risk if profits fall.'}],
 src:{formula:'akram',example:'akram',note:'Gearing formula: your Unit 3 formulas sheet. VGL balance sheets: your OneNote “(2) Ratio Analysis”. Working by Claude.'}},

{id:'roce',title:'Return on capital employed (ROCE)',spec:'3.3.5.2 a',
 formula:[{s:'ROCE = [Operating profit / Capital Employed] X100',red:1},{s:'Capital employed = total equity + non-current liabilities',red:0}],
 when:'You are asked how well a business turns the finance invested in it into operating profit.',
 steps:['Operating profit comes from the statement of comprehensive income.','Capital employed = total equity + non-current liabilities, from the statement of financial position.','ROCE = operating profit ÷ capital employed × 100.','Compare with the previous year, with rivals, and with the interest rate on borrowing.'],
 vals:{a:{op:12.2,eq:49,ncl:60},b:{op:6.5,eq:48,ncl:63}},rand:function(){return {a:{op:R(5,40,1)+R(0,9)/10,eq:R(30,100,5),ncl:R(20,90,5)},b:null};},
 build:function(v){var a=v.a,b=v.b,ce=a.eq+a.ncl,r=a.op/ce*100;
  var rows=[['Capital employed',f(a.eq)+' + '+f(a.ncl),gbpm(ce)],['ROCE',f(a.op,1)+' ÷ '+f(ce)+' × 100',f(r,1)+'%']],head=['Step','Working (2024)','2024'];
  if(b){head.push('2023');rows[0].push(gbpm(b.eq+b.ncl));rows[1].push(f(b.op/(b.eq+b.ncl)*100,1)+'%');}
  return {scn:b?'VGL, £m. 2024: operating profit 12.2, total equity 49, non-current liabilities 60. 2023: operating profit 6.5, total equity 48, non-current liabilities 63.':'',
   head:head,rows:rows,post:[],answer:'ROCE = '+f(r,1)+'%',
   ask:'A business has operating profit of £'+f(a.op,1)+'m, total equity of £'+f(a.eq)+'m and non-current liabilities of £'+f(a.ne||a.ncl)+'m. What is ROCE? Give a % to 1 decimal place.',key:r,tol:0.051,unit:'%',
   interp:b?'ROCE almost doubled, from 5.9% to 11.2%. Operating profit rose strongly while capital employed was almost unchanged, so VGL is using its finance much more effectively. Whether 11.2% is good depends on rivals and on the cost of borrowing.':'ROCE shows the operating profit earned for every £100 of finance invested. It should be higher than the cost of borrowing.'};},
 mistakes:['Using profit for the year instead of operating profit.','Using only equity as capital employed.','Not comparing the result with anything. A ratio only means something against a benchmark.'],
 decide:[{q:'ROCE is 11.2% and the bank charges 8% interest. Should VGL borrow more to expand? What would change your answer?',hint:'11.2% above 8% suggests borrowing can pay if new projects earn a similar return. But new projects may earn less, and gearing is already high. Make a clear call.'},
        {q:'Two businesses have the same ROCE but different gearing. Which is the better investment and why?',hint:'Lower gearing means less financial risk for the same return. But the highly geared one might give shareholders a higher return in good years. Link risk to return.'}],
 src:{formula:'akram',example:'akram',note:'ROCE formula: your Unit 3 formulas sheet. VGL statements: your OneNote “(2) Ratio Analysis”. Working by Claude.'}}
];

/* ===== 3.3.5.3 Human resources ===== */
C['3.3.5.3']=[
{id:'lprod',title:'Labour productivity',spec:'3.3.5.3 a',
 formula:[{s:'Labour productivity = [Output per period (units) / Number of employees at work]',red:1}],
 when:'You are asked how much each worker produces, or whether productivity has improved.',
 steps:['Divide total output for the period by the number of employees at work.','Do the same for the other period.','Find the percentage change = (new − old) ÷ old × 100.','Comment on the cause and what the business should do.'],
 vals:{o1:12000,e1:40,o2:13650,e2:39},rand:function(){var e1=R(20,80),o1=e1*R(150,400,10),e2=e1+R(-3,3),o2=Math.round(o1*(1+R(-5,15)/100)/10)*10;return {o1:o1,e1:e1,o2:o2,e2:e2};},
 build:function(v){var p1=v.o1/v.e1,p2=v.o2/v.e2,ch=(p2-p1)/p1*100;
  return {scn:'Year 1: output '+f(v.o1)+' units with '+v.e1+' employees at work. Year 2: output '+f(v.o2)+' units with '+v.e2+' employees at work.',
   head:['Year','Working','Labour productivity (units per employee)'],rows:[['Year 1',f(v.o1)+' ÷ '+v.e1,f(p1,1)],['Year 2',f(v.o2)+' ÷ '+v.e2,f(p2,1)],['Change',f(p2,1)+' − '+f(p1,1)+' ÷ '+f(p1,1)+' × 100',(ch>=0?'+':'')+f(ch,1)+'%']],post:[],
   answer:'Productivity '+f(p1,1)+' → '+f(p2,1)+' units per employee ('+(ch>=0?'+':'')+f(ch,1)+'%).',
   ask:'Year 2 output was '+f(v.o2)+' units with '+v.e2+' employees at work. What is labour productivity in units per employee? Give your answer to 1 decimal place.',key:p2,tol:0.051,unit:'units per employee',
   interp:'Productivity '+(ch>=0?'rose':'fell')+' by '+f(Math.abs(ch),1)+'%. Rising productivity lowers unit labour costs and helps competitiveness, but check quality did not suffer and whether the rise came from better methods or from staff working harder.'};},
 mistakes:['Using total employees on the payroll instead of employees at work.','Mixing periods, for example monthly output with annual staff numbers.','Forgetting that a rise in output alone does not prove productivity rose if staff numbers rose too.'],
 decide:[{q:'Productivity has risen but quality complaints are up. What should the HR director recommend?',hint:'Link productivity to quality: pressure or targets may be too high. Options: adjust incentives to reward quality, training, better equipment. Weigh short-term output against long-term reputation.'},
        {q:'How could the firm raise productivity without cutting staff? Which method would you pick?',hint:'Training, better technology, improved motivation (pay, empowerment), better work organisation. Pick one and justify using cost, speed of effect and staff reaction.'}],
 src:{formula:'akram',example:'ai',note:'Formula: your Unit 3 formulas sheet. Example written by Claude.'}},

{id:'lturn',title:'Labour turnover and retention',spec:'3.3.5.3 a',
 formula:[{s:'Labour turnover = (staff leaving ÷ average number employed) × 100',red:0},{s:'Labour retention = (staff staying ÷ average number employed) × 100',red:0}],
 when:'You are asked what proportion of staff leave in a year, or whether the business is keeping its workforce.',
 steps:['Find the number of staff who left in the period and the average number employed.','Divide staff leaving by the average number employed and multiply by 100.','Retention = 100% − turnover (staff staying ÷ average employed × 100).','Compare with last year and with the industry, and look for causes.'],
 vals:{l1:12,a1:80,l2:20,a2:80},rand:function(){var a=R(40,200,10);return {l1:R(3,20),a1:a,l2:R(5,40),a2:a};},
 build:function(v){var t1=v.l1/v.a1*100,t2=v.l2/v.a2*100;
  return {scn:'Year 1: '+v.l1+' staff left; average employed '+v.a1+'. Year 2: '+v.l2+' staff left; average employed '+v.a2+'.',
   head:['Year','Labour turnover working','Turnover','Retention'],rows:[['Year 1',v.l1+' ÷ '+v.a1+' × 100',f(t1,1)+'%',f(100-t1,1)+'%'],['Year 2',v.l2+' ÷ '+v.a2+' × 100',f(t2,1)+'%',f(100-t2,1)+'%']],post:[],
   answer:'Turnover '+f(t1,1)+'% → '+f(t2,1)+'%.',
   ask:'In Year 2, '+v.l2+' staff left and the average number employed was '+v.a2+'. What is labour turnover? Give a % to 1 decimal place.',key:t2,tol:0.051,unit:'%',
   interp:'Turnover '+(t2>t1?'rose':'fell')+' from '+f(t1,1)+'% to '+f(t2,1)+'%. '+(t2>t1?'Higher turnover raises recruitment and training costs and can lower morale and service quality.':'Lower turnover cuts recruitment and training costs.')+' Some turnover is healthy because it brings in new ideas.'};},
 mistakes:['Dividing by the number of staff at the end instead of the average number employed.','Treating all turnover as bad. A little brings fresh ideas.','Not comparing with the industry. Retail turnover is normally higher than in banking.'],
 decide:[{q:'Labour turnover has risen from 15% to 25%. Recommend one HR strategy to fix this and explain the risk.',hint:'Pick one: financial rewards, share ownership, consultation or empowerment. Link it to the likely cause of leaving, state the cost, and say how you would know it worked.'},
        {q:'Is a labour turnover of 25% always a problem? Evaluate.',hint:'Depends on the sector (retail, hospitality are high), who is leaving (key staff or leavers who were weak), and the cost of replacing them. Make a judgement.'}],
 src:{formula:'ai',example:'ai',note:'Not on your Unit 3 formulas sheet. Formula follows the site’s existing 3.3.5.3 notes. Example written by Claude.'}},

{id:'absent',title:'Absenteeism',spec:'3.3.5.3 a',
 formula:[{s:'Absenteeism Formula = [Number of staff absent during period / Number employed during period] x 100',red:1}],
 when:'You are asked what proportion of the workforce is absent, or whether absence is a problem.',
 steps:['Find the number of staff absent during the period and the number employed in the same period.','Divide absent staff by staff employed and multiply by 100.','Compare with last period, with the industry, and think about the cause.'],
 vals:{a1:6,e1:120,a2:9,e2:120},rand:function(){var e=R(60,300,10);return {a1:R(2,12),e1:e,a2:R(3,20),e2:e};},
 build:function(v){var r1_=v.a1/v.e1*100,r2_=v.a2/v.e2*100;
  return {scn:'Month 1: '+v.a1+' staff absent out of '+v.e1+' employed. Month 2: '+v.a2+' staff absent out of '+v.e2+' employed.',
   head:['Month','Working','Absenteeism'],rows:[['Month 1',v.a1+' ÷ '+v.e1+' × 100',f(r1_,1)+'%'],['Month 2',v.a2+' ÷ '+v.e2+' × 100',f(r2_,1)+'%']],post:[],
   answer:'Absenteeism '+f(r1_,1)+'% → '+f(r2_,1)+'%.',
   ask:'In Month 2, '+v.a2+' staff were absent out of '+v.e2+' employed. What is the absenteeism rate? Give a % to 1 decimal place.',key:r2_,tol:0.051,unit:'%',
   interp:'Absenteeism '+(r2_>r1_?'rose':'fell')+' from '+f(r1_,1)+'% to '+f(r2_,1)+'%. '+(r2_>r1_?'Rising absence cuts output, increases cover costs and may point to low morale or stress.':'Falling absence suggests morale and working conditions are improving.')+' One month is only a short-term figure, so look for a trend.'};},
 mistakes:['Dividing by total staff at the end of the year instead of staff employed in the period.','Reading one month as a trend.','Assuming all absence is avoidable. Illness and genuine emergencies are included.'],
 decide:[{q:'Absenteeism has risen for three months. Should the manager introduce strict penalties or talk to staff first? Justify your choice.',hint:'Penalties may reduce absence short term but harm morale. Consultation finds the cause (stress, workload, illness). Balance speed against long-term engagement and make a recommendation.'},
        {q:'What limits the usefulness of the absenteeism figure when making HR decisions?',hint:'The figure hides reasons (sickness vs. unhappiness), is short-term, and varies by season and sector. Use it alongside surveys and interviews.'}],
 src:{formula:'akram',example:'ai',note:'Formula: your Unit 3 formulas sheet. Example written by Claude.'}}
];

/* ===== UNIT 1 (batch 2) ===== */
function pc(o,n){return (n-o)/o*100;}
function sg(x,d){return (x>0?'+':'')+f(x,d);}
function tag(x){var a=Math.abs(x);return a<1?'price inelastic':(a>1?'price elastic':'unit elastic');}

/* ===== 1.3.1.1 The market ===== */
C['1.3.1.1']=[
{id:'mshare',title:'Market share',spec:'1.3.1.1 a',
 formula:[{s:'Market share = Total share held by individual company / Total market share available x 100   OR   Sales by individual company / total sales in the market x 100',red:1}],
 when:'You are asked what percentage of a market a business holds, or how many customers or sales a share represents.',
 steps:['Find the firm’s sales (or customers) and the total sales (or customers) in the whole market. Use the same measure and the same period for both.','Market share = firm’s sales ÷ total market sales × 100.','Going the other way: firm’s sales = market share × total market sales.','Compare with rivals and with the previous year to see whether the business is gaining or losing ground.'],
 vals:{mk:2500,b:[['Google Chrome',34.7],['Internet Explorer',12.5],['Safari',15.2]]},
 rand:function(){var mk=R(40,400,10)*1000,s=Math.round(mk*R(8,45)/100/100)*100;return {mk:mk,s:s,b:null};},
 build:function(v){if(v.b){var rows=v.b.map(function(x){var u=x[1]/100*v.mk;return [x[0],f(x[1],1)+'% × '+f(v.mk)+'m',f(u,1)+'m',f(u,1)+' ÷ '+f(v.mk)+' × 100 = '+f(u/v.mk*100,1)+'%'];});
   return {scn:'There are about 2.5bn (2,500m) internet users worldwide. Chrome has a 34.7% market share, Internet Explorer 12.5% and Safari 15.2%. How many people use each?',head:['Browser','Share × market','Users','Check: users ÷ market × 100'],rows:rows,post:['Going from share to users: users = share × market size. Going back: share = users ÷ market size × 100.'],
   answer:'Chrome 867.5m, Safari 380.0m, Internet Explorer 312.5m users.',ask:'',key:0,tol:1,unit:'',interp:'Chrome holds just over a third of the market, more than Safari and Internet Explorer combined (27.7%). A share that large gives it strong bargaining power and brand recognition, but it also makes it the target for rivals.'};}
  var sh=v.s/v.mk*100;
  return {scn:'',head:['Step','Working','Result'],rows:[['Market share',f(v.s)+' ÷ '+f(v.mk)+' × 100',f(sh,1)+'%']],post:[],answer:'Market share = '+f(sh,1)+'%',
   ask:'A firm sells '+f(v.s)+' units in a market where total sales are '+f(v.mk)+' units. What is its market share? Give a % to 1 decimal place.',key:sh,tol:0.051,unit:'%',interp:''};},
 mistakes:['Dividing by the competitors’ sales instead of the <b>total</b> market (which includes the firm itself).','Mixing measures, for example the firm’s sales in £ with market size in units.','Forgetting × 100, so the answer is a decimal instead of a percentage.'],
 decide:[{q:'A firm has a 12% share in a market that is growing quickly. Should it aim to win share from rivals or to grow along with the market? Justify your choice.',hint:'Winning share needs marketing spend and may trigger a price war; riding market growth is cheaper but share stays flat. Link to the firm’s strengths and to how rivals might react. Make a clear recommendation.'},
        {q:'Chrome has the biggest share of its market. Is a large market share always an advantage? Evaluate.',hint:'Advantages: economies of scale, brand power, bargaining power. Limits: attracts competition and regulators, depends on one product, share may not mean profit. Reach a judgement.'}],
 src:{formula:'akram',example:'akram',note:'Formula: your Unit 1 formulas sheet. Browser example: your OneNote “(1) The market”. Random “Your turn” questions and working by Claude.'}},

{id:'mgrowth',title:'Market growth',spec:'1.3.1.1 b',
 formula:[{s:'Percentage change over a period of time = (New figure – original figure) / original x 100',red:1},{s:'Market Growth = New - Old / Old x 100',red:1}],
 when:'You are asked how fast a market has grown or shrunk over a period.',
 steps:['Take the market size at the end (new) and at the start (old). Use the same measure for both.','Subtract old from new.','Divide by the old figure and multiply by 100.','A negative answer means the market has shrunk.'],
 vals:{o:1.2,n:2.9,y1:2010,y2:2020},
 rand:function(){var o=R(5,50)/10,n=Math.round(o*(1+R(-30,150)/100)*10)/10;if(n===o)n=o+0.5;return {o:o,n:n,y1:R(2005,2015),y2:0};},
 build:function(v){var g=pc(v.o,v.n);
  return {scn:v.y2?'In '+v.y1+' the total value of sales in a market was £'+f(v.o,1)+'bn. By '+v.y2+' it had risen to £'+f(v.n,1)+'bn.':'',head:['Step','Working','Result'],rows:[['Change in market size',f(v.n,1)+' − '+f(v.o,1),'£'+f(v.n-v.o,1)+'bn'],['Market growth','('+f(v.n-v.o,1)+' ÷ '+f(v.o,1)+') × 100',sg(g,1)+'%']],post:[],
   answer:'Market growth = '+sg(g,1)+'% over the period.',
   ask:'A market was worth £'+f(v.o,1)+'bn and is now worth £'+f(v.n,1)+'bn. What is the market growth? Give a % to 1 decimal place (use a minus sign if it has shrunk).',key:g,tol:0.051,unit:'%',
   interp:'The market is '+f(Math.abs(g),1)+'% '+(g>=0?'larger':'smaller')+' than at the start. Over ten years that averages about '+f(Math.abs(g)/10,1)+' percentage points a year, but growth rarely runs evenly, so look at each year before forecasting.'};},
 mistakes:['Dividing by the new figure instead of the original.','Giving the change in £ when the question asks for a percentage.','Forgetting that a fall gives a negative growth rate.'],
 decide:[{q:'A market has grown 141.7% in ten years. Should a new business enter it? What would you want to check first?',hint:'Fast growth attracts entrants and can mean price competition later. Check whether growth is continuing, the size of the leaders, barriers to entry and the firm’s own resources. Make a recommendation.'},
        {q:'Market growth is slowing from 20% a year to 3%. How should an existing firm change its strategy?',hint:'Slower growth means more competition for share: consider cost control, differentiation, new markets or new products. Link each option to the firm’s position and risk.'}],
 src:{formula:'akram',example:'akram',note:'Formulas and the £1.2bn to £2.9bn (2010 to 2020) example: your Unit 1 formulas sheet and OneNote “(1) The market”. Random questions and working by Claude.'}}
];

/* ===== 1.3.2.4 PED ===== */
C['1.3.2.4']=[
{id:'ped',title:'Price elasticity of demand (PED)',spec:'1.3.2.4 a',
 formula:[{s:'PED = % change in Quantity demand/ % Change in Price',red:1},{s:'Percentage change over a period of time = (New figure – original figure) / original x 100',red:1}],
 when:'You are given a change in price and the quantity demanded before and after, and asked how responsive demand is.',
 steps:['% change in quantity demanded = (new − old) ÷ old × 100.','% change in price = (new − old) ÷ old × 100.','PED = % change in quantity ÷ % change in price. It is normally negative.','Remove the minus sign to interpret: below 1 is inelastic, above 1 is elastic, exactly 1 is unit elastic.'],
 vals:{q1:200,q2:180,p1:0.5,p2:0.6},
 rand:function(){var p1=R(10,100)/10,pp=R(5,25),q1=R(20,100)*10,qq=R(2,40),sg_=Math.random()<0.5?1:-1;return {p1:p1,p2:Math.round(p1*(1+sg_*pp/100)*100)/100,q1:q1,q2:Math.round(q1*(1-sg_*qq/100))};},
 build:function(v){var cq=pc(v.q1,v.q2),cp=pc(v.p1,v.p2),pe=cq/cp;
  return {scn:'A newsagent sells '+f(v.q1)+' cans a week at a price of £'+f(v.p1,2)+'. The price changes to £'+f(v.p2,2)+' and demand changes to '+f(v.q2)+' cans.',
   head:['Step','Working','Result'],rows:[['% change in quantity demanded','('+f(v.q2)+' − '+f(v.q1)+') ÷ '+f(v.q1)+' × 100',sg(cq,1)+'%'],['% change in price','('+f(v.p2,2)+' − '+f(v.p1,2)+') ÷ '+f(v.p1,2)+' × 100',sg(cp,1)+'%'],['PED',sg(cq,1)+' ÷ '+sg(cp,1),f(pe,2)]],
   post:['Ignoring the minus sign, '+f(Math.abs(pe),2)+' is '+(Math.abs(pe)<1?'less than 1':(Math.abs(pe)>1?'more than 1':'exactly 1'))+', so demand is <b>'+tag(pe)+'</b>.'],
   answer:'PED = '+f(pe,2)+' ('+tag(pe)+').',
   ask:'Demand changes from '+f(v.q1)+' to '+f(v.q2)+' units when the price goes from £'+f(v.p1,2)+' to £'+f(v.p2,2)+'. What is the size of the PED (ignore the minus sign)? Give your answer to 2 decimal places.',key:Math.abs(pe),tol:0.0151,abs:1,unit:'',
   interp:'A '+f(Math.abs(cp),0)+'% price '+(cp>0?'rise':'cut')+' changes quantity demanded by '+f(Math.abs(cq),0)+'%, '+(Math.abs(pe)<1?'a less than proportional change. Customers are not very sensitive to price.':'a more than proportional change. Customers are sensitive to price.')};},
 mistakes:['Dividing the change in price by the change in quantity. Quantity is on top.','Using the absolute change (20 cans) instead of the percentage change.','Forgetting to ignore the minus sign when saying whether demand is elastic or inelastic.'],
 decide:[{q:'The newsagent’s PED for Coca-Cola is −0.5. Should he raise the price again? What else should he consider?',hint:'Inelastic, so a price rise raises revenue. But the numbers come from one change: check substitutes (other shops, other drinks), whether customers buy other things in the shop, and the long-run effect on loyalty. Make a recommendation.'},
        {q:'The average PED for health and fitness clubs is −2. Outline the likely impact of media health campaigns on the price elasticity of demand for these clubs.',hint:'Campaigns make exercise feel more of a necessity, which makes demand less elastic. Link to what that allows clubs to do with price. This is a prompt from your OneNote lesson.'}],
 src:{formula:'akram',example:'akram',note:'Formula and the 200 cans at £0.50 to £0.60 (demand 180) example: your OneNote “(4) Price elasticity of demand (PED)” and Unit 1 formulas sheet. Working and random questions by Claude.'}},

{id:'pedrev',title:'PED and total revenue',spec:'1.3.2.4 e',
 formula:[{s:'Change in Quantity = PED x Change in Price',red:1},{s:'Revenue = Price per item sold x quantity of items sold',red:1}],
 when:'You are given a PED and a planned price change and asked what happens to demand and to total revenue.',
 steps:['Work out the % change in price.','% change in quantity = PED × % change in price.','Work out the new quantity and the new price.','Revenue = price × quantity, before and after. Compare. Inelastic: revenue moves with price. Elastic: revenue moves against price.'],
 vals:{q:2000,p:1.5,pct:20,s:1,pe:-0.2},
 rand:function(){return {q:R(10,40)*100,p:R(2,8)/2,pct:Math.random()<0.5?10:20,s:Math.random()<0.5?1:-1,pe:-R(1,30)/10};},
 build:function(v){var cp=v.s*v.pct,cq=v.pe*cp,q2=Math.round(v.q*(1+cq/100)),p2=Math.round(v.p*(1+cp/100)*100)/100,r1=v.q*v.p,r2=q2*p2,d=r2-r1;
  return {scn:'A business sells '+f(v.q)+' products a week at £'+f(v.p,2)+'. It plans to '+(cp>0?'raise':'cut')+' the price to £'+f(p2,2)+'. The PED is '+f(v.pe,1)+'.',
   head:['Step','Working','Result'],rows:[['% change in price','('+f(p2,2)+' − '+f(v.p,2)+') ÷ '+f(v.p,2)+' × 100',sg(cp,0)+'%'],['% change in quantity',f(v.pe,1)+' × '+sg(cp,0),sg(cq,1)+'%'],['New quantity',f(v.q)+' × '+f(1+cq/100,3),f(q2)+' units'],['Revenue before',f(v.q)+' × £'+f(v.p,2),'£'+f(r1,2)],['Revenue after',f(q2)+' × £'+f(p2,2),'£'+f(r2,2)],['Change in revenue','£'+f(r2,2)+' − £'+f(r1,2),(d>=0?'+':'−')+'£'+f(Math.abs(d),2)]],post:[],
   answer:'Revenue '+(d>=0?'rises':'falls')+' by £'+f(Math.abs(d),2)+'.',
   ask:'A business sells '+f(v.q)+' products a week at £'+f(v.p,2)+'. It '+(cp>0?'raises':'cuts')+' the price by '+v.pct+'% and the PED is '+f(v.pe,1)+'. By how much does weekly revenue change? Give £ to the nearest pound (use a minus sign for a fall).',key:d,tol:1.01,unit:'£',
   interp:'Demand is '+tag(v.pe)+', so quantity changes '+(Math.abs(v.pe)<1?'less':'more')+' than the price does. Because of this, revenue '+(d>=0?'rises':'falls')+'. '+(Math.abs(v.pe)<1?'With inelastic demand, a price rise increases revenue and a price cut reduces it.':'With elastic demand, a price cut increases revenue and a price rise reduces it.')+' Revenue is not profit, so costs must also be checked.'};},
 mistakes:['Applying the PED to the new price instead of the percentage change in price.','Forgetting that PED is negative, so a price rise means a fall in quantity.','Treating higher revenue as higher profit. Costs also change with quantity.'],
 decide:[{q:'With a PED of −0.2, raising the price from £1.50 to £1.80 increases weekly revenue by £456. Should the business raise the price? What else would you consider?',hint:'Revenue rises, and fewer units also means lower variable costs, so profit rises too. But a short-run result: check new competitors, customer loyalty and whether PED stays low over time. Recommend and state what would change your mind.'},
        {q:'A business with elastic demand wants to raise revenue. What pricing action would you advise and what is the risk?',hint:'A price cut increases quantity more than proportionally, so revenue rises. Risks: margins fall, rivals may follow, extra capacity may be needed. Make a judgement.'}],
 src:{formula:'akram',example:'akram',note:'Formulas and the 2,000 products at £1.50 to £1.80, PED −0.2 example: your OneNote “(4) Price elasticity of demand (PED)” and Unit 1 formulas sheet. Working by Claude.'}}
];

/* ===== 1.3.2.5 YED ===== */
C['1.3.2.5']=[
{id:'yed',title:'Income elasticity of demand (YED)',spec:'1.3.2.5 a',
 formula:[{s:'YED = % change in Quantity demand/ % Change in income',red:1},{s:'Change in Quantity = YED X Change in income',red:1}],
 when:'You are given a change in income and in quantity demanded and asked how responsive demand is to income, or what type of good it is.',
 steps:['% change in quantity demanded = (new − old) ÷ old × 100.','YED = % change in quantity ÷ % change in income. Keep the sign.','Positive: normal good (above 1 is a luxury, between 0 and 1 a necessity). Negative: inferior good.','Say what it means for the business as incomes rise or fall.'],
 vals:{g:[['Trainers',20000,25000,15],['Bus travel',12000,9000,10]]},
 rand:function(){var q1=R(10,60)*1000,i=R(5,20),e=R(-30,30)/10;if(Math.abs(e)<0.3)e=1.5;return {g:null,q1:q1,i:i,q2:Math.round(q1*(1+e*i/100)/100)*100};},
 build:function(v){if(v.g){var rows=v.g.map(function(x){var cq=pc(x[1],x[2]),y=cq/x[3];return [x[0],'('+f(x[2])+' − '+f(x[1])+') ÷ '+f(x[1])+' × 100 = '+sg(cq,1)+'%',sg(x[3],0)+'%',f(y,2),y<0?'Inferior good':(y>1?'Normal (luxury)':'Normal (necessity)')];});
   return {scn:'Trainers: demand rises from 20,000 to 25,000 after average incomes rise 15%. Bus travel: demand falls from 12,000 to 9,000 after incomes rise 10%.',head:['Good','% change in quantity','% change in income','YED','Type of good'],rows:rows,post:[],
   answer:'Trainers YED = 1.67 (normal, luxury). Bus travel YED = −2.50 (inferior).',ask:'',key:0,tol:1,unit:'',
   interp:'For trainers, demand rises faster than income, so as incomes grow a trainer brand should expect strong sales growth. For bus travel the negative sign means people switch away as they get richer, so a bus operator should expect lower demand in a growing economy.'};}
  var cq=pc(v.q1,v.q2),y=cq/v.i;
  return {scn:'',head:['Step','Working','Result'],rows:[['% change in quantity','('+f(v.q2)+' − '+f(v.q1)+') ÷ '+f(v.q1)+' × 100',sg(cq,1)+'%'],['YED',sg(cq,1)+' ÷ '+v.i,f(y,2)]],post:[],answer:'YED = '+f(y,2),
   ask:'Incomes rise by '+v.i+'% and demand for a product changes from '+f(v.q1)+' to '+f(v.q2)+' units. What is the YED? Give your answer to 2 decimal places (use a minus sign if negative).',key:y,tol:0.0151,unit:'',interp:''};},
 mistakes:['Dropping the minus sign. For YED the sign tells you whether the good is normal or inferior.','Using the % change in price instead of the % change in income.','Calling any positive YED “luxury”. Luxury goods have a YED above 1.'],
 decide:[{q:'Incomes are forecast to rise 10% next year. A bus operator’s YED is −2.5. What strategy would you recommend?',hint:'Demand is expected to fall about 25% on this figure. Options: reduce capacity, target customers without cars, improve quality to change the product’s image, diversify. Weigh cost and risk and make a recommendation.'},
        {q:'iPads have a YED of 1.33. How should Apple prepare for a recession? Justify your answer.',hint:'Income falls hit luxury goods harder than incomes alone suggest. Options: cheaper models, financing offers, trade-in deals, push services. Link to brand image and what each option risks.'}],
 src:{formula:'akram',example:'akram',note:'Formulas and the trainers and bus travel examples: your Unit 1 formulas sheet and OneNote “(5) Income elasticity of demand (YED)”. Working and random questions by Claude.'}}
];

/* ===== 2.3.2.3 Break-even analysis (Unit 2, batch 1) ===== */
function nb(x){return x<0?'('+f(-x)+')':f(x);}
C['2.3.2.3']=[
{id:'be',title:'Break-even point',spec:'2.3.2.3 a',
 formula:[{s:'Break-even point (units) = Fixed costs ÷ Contribution per unit'},{s:'Contribution per unit = Selling price − Variable cost per unit'}],
 when:'You are asked how many units a business must sell to cover all its costs, with no profit and no loss.',
 steps:['Pick out the fixed costs: costs that stay the same however many units are sold (here the permit, transport and accommodation).','Pick out the variable cost per unit: the cost of each item sold.','Contribution per unit = selling price − variable cost per unit.','Break-even point = fixed costs ÷ contribution per unit. Give the answer in units, with the unit written.'],
 vals:{p:2000,vc:650,fc:5400},
 rand:function(){var n=R(3,12),c=R(800,1800,50),vc=R(300,900,50);return {p:vc+c,vc:vc,fc:n*c};},
 build:function(v){var c=v.p-v.vc,be=v.fc/c;
  return {scn:'Tharindu sells souvenir T-shirts at cricket matches. He sells each T-shirt for '+f(v.p)+' LKR and buys each one for '+f(v.vc)+' LKR. His expenses for a match (sales pitch permit, transport and accommodation) total '+f(v.fc)+' LKR.',
   head:['Step','Working','Result'],rows:[['Contribution per T-shirt',f(v.p)+' − '+f(v.vc),f(c)+' LKR'],['Break-even point',f(v.fc)+' ÷ '+f(c),f(be)+' T-shirts']],
   post:['Show the formula, the data you selected from the extract and the answer with its unit.'],
   answer:'Break-even point = '+f(be)+' T-shirts',
   ask:'Each T-shirt sells for '+f(v.p)+' LKR and costs '+f(v.vc)+' LKR to buy. Match expenses total '+f(v.fc)+' LKR. What is the break-even point?',key:be,tol:0.01,unit:'T-shirts',
   interp:'Tharindu must sell '+f(be)+' T-shirts at a match to cover his '+f(v.fc)+' LKR of expenses. Every T-shirt after that adds '+f(c)+' LKR of profit. The lower the break-even point compared with what he can sell, the safer the business.'};},
 mistakes:['Using the selling price instead of the contribution (selling price − variable cost) as the divisor.','Treating the cost of each T-shirt as a fixed cost. It is a variable cost, because it rises with every T-shirt bought.','Leaving out the unit. Per the mark scheme, “4 T-shirts” earns 4 marks, but “4” alone or “4 LKR” loses a mark.'],
 decide:[{q:'Tharindu has considered paying someone to help carry the T-shirts. How would this change his break-even point, and should he do it?',hint:'A helper adds to his expenses, so fixed costs rise and break-even rises. Compare the extra cost with the profit from extra T-shirts he could carry and sell, and how certain those sales are.'},
        {q:'Tharindu says he has always been able to sell everything, but there is a lot of competition. How reliable is a break-even figure when he plans for a match?',hint:'Break-even assumes the selling price and costs stay the same and that all units sell. Competition could force a price cut and lower his contribution. A sales forecast would show how far his expected sales are above break-even (the margin of safety).'}],
 src:{formula:'ai',example:'akram',note:'Scenario, data and mark-scheme method: your OneNote “Calculate [4]” (Tharindu, T-shirts). Formula wording, steps and working by Claude.'}}
];

/* ===== 2.3.2.4 Cash-flow forecast ===== */
C['2.3.2.4']=[
{id:'cff',title:'Constructing a cash-flow forecast',spec:'2.3.2.4 a',
 formula:[{s:'Net cash flow = Total cash inflows − Total cash outflows'},{s:'Closing balance = Opening balance + Net cash flow'},{s:'This month’s opening balance = last month’s closing balance'}],
 when:'You are asked to complete or construct a cash-flow forecast for the next month from the data you are given.',
 steps:['Opening balance for the new month = closing balance of the previous month.','Work out total cash inflows for the month from the information given (for example, half of last month).','Take total cash outflows from the table.','Net cash flow = total inflows − total outflows. A negative result is shown in brackets.','Closing balance = opening balance + net cash flow.'],
 vals:{o:10000,i:4200,x:3350,x2:2630},
 rand:function(){var o=R(5000,15000,500),i=R(3000,6000,200),x=R(2500,5500,50),x2=R(1500,3500,50);return {o:o,i:i,x:x,x2:x2};},
 build:function(v){var n1=v.i-v.x,c1=v.o+n1,i2=v.i/2,n2=i2-v.x2,c2=c1+n2;
  return {scn:'Ovan sells pancong, an Indonesian snack, and uses a simple monthly cash-flow forecast (Rp 000s). November: opening balance '+f(v.o)+'; total cash inflows '+f(v.i)+'; total cash outflows '+f(v.x)+'; net cash flow '+nb(n1)+'; closing balance '+f(c1)+'. In December, total cash inflows are predicted to be exactly half of November’s, and total cash outflows are '+f(v.x2)+'.',
   head:['Step (December)','Working','Result (Rp 000s)'],rows:[['Opening balance','November closing balance',f(c1)],['Total cash inflows',f(v.i)+' ÷ 2',f(i2)],['Total cash outflows','Given in the table',f(v.x2)],['Net cash flow',f(i2)+' − '+f(v.x2),nb(n2)],['Closing balance',f(c1)+' + '+(n2<0?'(−'+f(-n2)+')':f(n2)),f(c2)]],
   post:['Four pieces of data are credited: the opening balance, the inflows, the net cash flow and the closing balance.'],
   answer:'December closing balance = Rp '+f(c2)+' thousand',
   ask:'November closing balance is '+f(c1)+'. December total cash inflows are half of November’s ('+f(v.i)+') and total cash outflows are '+f(v.x2)+' (Rp 000s). What is the December closing balance?',key:c2,tol:0.5,unit:'Rp 000s',
   interp:'The net cash flow is '+nb(n2)+', so the cash balance '+(n2<0?'falls':'rises')+' from '+f(c1)+' to '+f(c2)+'. '+(n2<0?'Inflows are lower than outflows, so the business is spending more cash than it receives this month. The balance is still positive, but a pattern of negative months would be a warning sign.':'Inflows are higher than outflows, so the business is building up cash.')};},
 mistakes:['Not carrying the closing balance of one month across as the opening balance of the next month. Examiners report this is a common error.','Working out net cash flow as a positive figure when outflows are bigger than inflows. It is a negative number, shown in brackets.','Halving the wrong figure, or forgetting that inflows are half of November’s and not December’s outflows.'],
 decide:[{q:'In December the forecast shows a negative net cash flow, but the closing balance is still positive. Should Ovan be worried? Justify your view.',hint:'The balance is positive, so he can pay his bills now. But inflows are well below outflows. Look at how long the balance could last if this continued, whether December is a one-off, and whether he could cut outflows or boost inflows.'},
        {q:'Customers have asked Ovan to add durian as a new filling, but its variable costs would be higher. How could he use the cash-flow forecast to decide?',hint:'Add the extra outflows and the extra inflows from durian sales to the forecast. If cash flow improves only slightly, or turns negative, the risk may not be worth it. The forecast depends on estimates, so test them with different sales figures.'}],
 src:{formula:'ai',example:'akram',note:'Scenario, data and mark-scheme method: your OneNote “Calculate [4]” (Pancong Maleleh). Formula wording, steps and working by Claude.'}}
];

C['2.3.4.1']=[
{id:'lp',title:'Labour productivity',spec:'2.3.4.1 a',
 formula:[{s:'Productivity = Output ÷ Inputs (for example, workers or machine hours)'},{s:'Labour productivity = Output ÷ Number of workers (in the same time period)'}],
 when:'You are asked how productive a workforce is, or to compare productivity before and after a change such as training or new machinery.',
 steps:['Pick out the output for the period (for example loaves, games, cars).','Pick out the number of workers (or hours worked) for the same period.','Divide output by the number of workers.','Write the answer with its unit, for example “loaves per worker per week”.'],
 vals:{q:1200,w:8},
 rand:function(){var w=R(4,14),per=R(80,240,10);return {q:w*per,w:w};},
 build:function(v){var lp=v.q/v.w;
  return {scn:'A bakery makes '+f(v.q)+' loaves in a week and employs '+f(v.w)+' workers.',
   head:['Step','Working','Result'],rows:[['Labour productivity',f(v.q)+' ÷ '+f(v.w),f(lp,1).replace(/\.0$/,'')+' loaves per worker']],
   post:['Always state the time period and the unit of output.'],
   answer:'Labour productivity = '+f(lp,1).replace(/\.0$/,'')+' loaves per worker per week',
   ask:'A bakery makes '+f(v.q)+' loaves in a week and employs '+f(v.w)+' workers. What is the labour productivity (loaves per worker)?',key:Math.round(lp*100)/100,tol:0.011,unit:'loaves per worker',
   interp:'Each worker makes about '+f(lp,1).replace(/\.0$/,'')+' loaves a week. If training or new ovens raised this figure without raising wages by as much, the cost of each loaf would fall and the bakery would become more competitive.'};},
 mistakes:['Dividing by the wage bill or the output of one worker instead of the number of workers.','Mixing time periods, for example output for a week and workers for a month.','Confusing productivity (output per worker) with efficiency (cost per unit).'],
 decide:[{q:'The bakery’s productivity has risen because it bought a new oven. Is the bakery now definitely more efficient? Justify your view.',hint:'Productivity is output per worker, but efficiency is about cost per unit. Check whether the cost of the oven, maintenance and training increased the cost of each loaf, and whether quality and demand held up.'}],
 src:{formula:'akram',example:'ai',note:'Formula from your lesson sheet “Production, productivity and efficiency” (productivity = output ÷ inputs). Scenario, steps and working by Claude.'}},
{id:'eff',title:'Efficiency as cost per unit',spec:'2.3.4.1 a',
 formula:[{s:'Cost per unit = Total cost ÷ Number of units made'},{s:'Efficiency improves when the cost per unit falls'}],
 when:'You are asked whether a business has become more efficient after a change such as new technology or better-trained staff.',
 steps:['Work out the cost per unit before the change: total cost ÷ units.','Work out the cost per unit after the change in the same way.','Compare the two figures. A lower cost per unit means higher efficiency.','Work out the percentage change if the question asks: (new − old) ÷ old × 100.'],
 vals:{u:10000,c1:10000,c2:7500},
 rand:function(){var u=R(5,20)*1000,k=[0.8,1,1.2,1.5][R(0,3)],d=[0.1,0.15,0.2,0.25,0.3][R(0,4)],c1=Math.round(u*k),c2=Math.round(c1*(1-d));return {u:u,c1:c1,c2:c2};},
 build:function(v){var a=v.c1/v.u,b=v.c2/v.u,pc=(b-a)/a*100;
  return {scn:'A factory makes '+f(v.u)+' units at a total cost of £'+f(v.c1)+'. After it introduces new machinery it makes the same number of units at a total cost of £'+f(v.c2)+'.',
   head:['Step','Working','Result'],rows:[['Cost per unit before','£'+f(v.c1)+' ÷ '+f(v.u),'£'+f(a,2)],['Cost per unit after','£'+f(v.c2)+' ÷ '+f(v.u),'£'+f(b,2)],['Change in cost per unit','('+f(b,2)+' − '+f(a,2)+') ÷ '+f(a,2)+' × 100',f(pc,1)+'%']],
   post:['The cost of each unit has fallen, so the factory is more efficient.'],
   answer:'Cost per unit falls from £'+f(a,2)+' to £'+f(b,2)+' ('+f(pc,1)+'%): more efficient',
   ask:'A factory makes '+f(v.u)+' units at a total cost of £'+f(v.c1)+'. After new machinery it makes the same number of units at a total cost of £'+f(v.c2)+'. What is the cost per unit after the change (£)?',key:Math.round(b*100)/100,tol:0.011,unit:'£ per unit',
   interp:'Each unit now costs £'+f(b,2)+' instead of £'+f(a,2)+', so the factory uses its resources more efficiently. It can cut its price, or keep the price and earn a higher profit on each unit.'};},
 mistakes:['Using the total cost as the answer without dividing by the number of units.','Saying efficiency has improved because total cost is lower, when the number of units made has also changed.','Forgetting to check the cost of the new machinery, which may add to total cost in the short run.'],
 decide:[{q:'Would you recommend that the factory keeps its new machinery? Justify your view.',hint:'Compare the fall in cost per unit with the cost of buying and maintaining the machinery. Think about whether demand is high enough to use the machinery fully, and the effect on workers and quality.'}],
 src:{formula:'akram',example:'akram',note:'Example and wording from your lesson sheet (10,000 units at £10,000, then £7,500). Steps and working by Claude.'}},
{id:'mach',title:'Time needed to meet an order',spec:'2.3.4.1 a',
 formula:[{s:'Output per minute = Units made ÷ Minutes taken'},{s:'Time needed = Units required ÷ Output per minute'}],
 when:'You are asked how long a machine or team needs to supply a given number of units (the Edexcel “calculate productivity [4]” question).',
 steps:['Find the machine’s output in a given time, for example 100 balls every 8 minutes.','Work out the output per minute: 100 ÷ 8.','Divide the units required by the output per minute to get minutes.','Divide the minutes by 60 to get hours. Give the answer to the number of decimal places asked.'],
 vals:{n:100,m:8,t:70000},
 rand:function(){return {n:R(50,200,50),m:R(4,12),t:R(20,90)*1000};},
 build:function(v){var pm=v.n/v.m,mins=v.t/pm,h=mins/60;
  return {scn:'A machine produces '+f(v.n)+' finished tennis balls every '+f(v.m)+' minutes. A tournament needs '+f(v.t)+' tennis balls.',
   head:['Step','Working','Result'],rows:[['Output per minute',f(v.n)+' ÷ '+f(v.m),f(pm,2)+' balls'],['Minutes needed',f(v.t)+' ÷ '+f(pm,2),f(mins,0)+' minutes'],['Hours needed',f(mins,0)+' ÷ 60',f(h,2)+' hours']],
   post:['Mark scheme method: K1 formula (output = input ÷ time), A2 correct data, An1 correct answer. With no working, the right answer earns full marks; without the unit, one mark is lost.'],
   answer:f(h,2)+' hours',
   ask:'A machine produces '+f(v.n)+' finished tennis balls every '+f(v.m)+' minutes. How many hours does it need to make '+f(v.t)+' balls (to two decimal places)?',key:Math.round(h*100)/100,tol:0.011,unit:'hours',
   interp:'One machine would need '+f(h,2)+' hours, so Wilson would run several machines at once, or run the factory 24 hours a day, to meet an order of this size. This is why capital-intensive production suits high-volume orders.'};},
 mistakes:['Dividing the wrong way round, for example '+'100 ÷ 70,000 instead of 70,000 ÷ 100.','Leaving the answer in minutes when the question asks for hours.','Rounding too early and losing the second decimal place.'],
 decide:[{q:'Wilson needs the balls in half the time. What could it do, and what are the costs of each option?',hint:'Options: add a second machine (capital cost), run more shifts (labour cost and motivation), or improve machine speed. Compare cost against the benefit of meeting the deadline and whether the extra capacity will be used later.'}],
 src:{formula:'ai',example:'akram',note:'Scenario, data and mark-scheme method from your OneNote “calculate productivity [4]” (Wilson, Extract D). Formula wording, steps and working by Claude.'}}
];

C['2.3.4.2']=[
{id:'cu',title:'Capacity utilisation',spec:'2.3.4.2 a',
 formula:[{s:'Capacity utilisation (%) = (Current output ÷ Maximum possible output) × 100'}],
 when:'You are asked how fully a business is using its capacity, for example a restaurant, factory, stadium or gym (the Edexcel “calculate capacity utilisation [4]” question).',
 steps:['Find the current output (what was actually made or served) in the data.','Find the maximum possible output (the capacity) for the same period.','Divide current output by maximum output.','Multiply by 100 and write the answer with a % sign.'],
 vals:{o:1110,m:1500},
 rand:function(){var m=R(8,40)*100,p=R(55,98);return {o:Math.round(m*p/100),m:m};},
 build:function(v){var p=v.o/v.m*100;
  return {scn:'In September a restaurant could have catered for '+f(v.m)+' lunchtime customers but served only '+f(v.o)+'.',
   head:['Step','Working','Result'],rows:[['Capacity utilisation','('+f(v.o)+' ÷ '+f(v.m)+') × 100',f(p,1)+'%']],
   post:['Mark scheme method: K1 formula, A2 correct data from the extract, An1 correct answer. With no working, the right answer earns full marks.'],
   answer:'Capacity utilisation = '+f(p,1)+'%',
   ask:'A restaurant could have catered for '+f(v.m)+' lunchtime customers but served only '+f(v.o)+'. What is its capacity utilisation (to one decimal place)?',key:Math.round(p*10)/10,tol:0.051,unit:'%',
   interp:f(p,1)+'% means about '+f(100-p,1)+'% of the capacity is unused. The fixed costs of the building and staff are spread over fewer customers than they could be, so the business could try to raise demand at quiet times, such as lunch.'};},
 mistakes:['Dividing capacity by output (the wrong way round) and getting a figure over 100%.','Using the number of customers on a different day or in a different period from the capacity.','Leaving out the % sign or multiplying by 100 twice.'],
 decide:[{q:'The restaurant is full in the evening but only part full at lunch. How might it raise utilisation at lunch, and what are the drawbacks?',hint:'Options: lunch offers or set menus (lower price per head), promotion to local workers, or opening fewer hours at lunch to cut costs. Compare extra revenue against lower margins and extra staffing cost, and say what level of utilisation (around 90%) would be a sensible target.'}],
 src:{formula:'akram',example:'akram',note:'Formula from your lesson sheet “Capacity utilisation”. Data from the Edexcel George’s Tavern question in your OneNote (1,110 ÷ 1,500 = 74%). Random numbers, steps and interpretation by Claude.'}},
{id:'out',title:'Current output from capacity utilisation',spec:'2.3.4.2 a',
 formula:[{s:'Capacity utilisation (%) = (Current output ÷ Maximum possible output) × 100'},{s:'Current output = Maximum possible output × Capacity utilisation ÷ 100'},{s:'Maximum possible output = Current output ÷ Capacity utilisation × 100'}],
 when:'You are given the capacity and the utilisation, and asked how many units are actually made (the lesson-task “pasties” and “cans” questions), or the other way round.',
 steps:['Write the capacity utilisation formula.','Re-arrange it for the missing figure.','Put in the numbers, changing the percentage into a decimal if that is easier (92% = 0.92).','Write the answer with its unit.'],
 vals:{m:34200,u:92},
 rand:function(){return {m:R(20,60)*1000+R(0,9)*100,u:R(70,99)};},
 build:function(v){var o=v.m*v.u/100;
  return {scn:'A factory can make '+f(v.m)+' pasties a month and is operating at '+v.u+'% capacity utilisation.',
   head:['Step','Working','Result'],rows:[['Re-arrange','Current output = capacity × utilisation','—'],['Current output',f(v.m)+' × '+f(v.u/100,2),f(o,0)+' pasties']],
   post:['Mark scheme method: K1 formula, A3 for re-arranging and applying it correctly.'],
   answer:'Current output = '+f(o,0)+' pasties a month',
   ask:'A factory can make '+f(v.m)+' pasties a month and is operating at '+v.u+'% capacity utilisation. How many pasties does it make a month?',key:Math.round(o),tol:0.51,unit:'pasties',
   interp:'The factory makes '+f(o,0)+' pasties, which leaves room for '+f(v.m-o,0)+' more. At this level it can take on a small extra order without needing more capacity.'};},
 mistakes:['Multiplying by 92 instead of 0.92 (or dividing by 100 twice).','Dividing the capacity by the utilisation instead of multiplying.','Forgetting that the answer should be less than the maximum when utilisation is under 100%.'],
 decide:[{q:'The factory is at '+'98% utilisation after a large new order. Is that good news? Justify your view.',hint:'Good: fixed costs are spread over more units, so unit cost falls. Risks: no slack for breakdowns, rush orders or maintenance; staff may become stressed and quality may fall. A sensible target is often around 90%.'}],
 src:{formula:'akram',example:'akram',note:'Formula and the 34,200 × 92% = 31,464 pasties and 42,500 × 98% = 41,650 cans examples are from your lesson task answers. Random numbers and interpretation by Claude.'}},
{id:'prof',title:'Profit at different capacity utilisation',spec:'2.3.4.2 a',
 formula:[{s:'Output = Maximum output × Capacity utilisation ÷ 100'},{s:'Profit = (Price × Output) − (Fixed costs + Variable cost per unit × Output)'}],
 when:'You are asked how profit changes when a business uses more of its capacity (the tutor2u “Phillippe Flop” question).',
 steps:['Work out the output at the given utilisation: maximum output × utilisation.','Work out revenue: price × output.','Work out total costs: fixed costs + (variable cost per unit × output).','Subtract total costs from revenue to find profit, then compare the two levels of utilisation.'],
 vals:{p:5,vc:2,fc:10000,m:5000},
 rand:function(){var m=R(4,10)*1000,p=R(5,12),vc=R(1,p-3),fc=Math.floor(0.5*m*(p-vc)/1000)*1000;return {p:p,vc:vc,fc:fc,m:m};},
 build:function(v){var o1=v.m*0.8,o2=v.m,pr1=v.p*o1-(v.fc+v.vc*o1),pr2=v.p*o2-(v.fc+v.vc*o2);
  return {scn:'A factory sells beach footwear at £'+v.p+' a pair. Variable costs are £'+v.vc+' a unit, fixed costs are £'+f(v.fc)+' a month and maximum output is '+f(v.m)+' units a month. All units made are sold.',
   head:['Step','At 80% utilisation','At 100% utilisation'],rows:[['Output',f(o1,0),f(o2,0)],['Revenue','£'+f(v.p*o1,0),'£'+f(v.p*o2,0)],['Total cost','£'+f(v.fc+v.vc*o1,0),'£'+f(v.fc+v.vc*o2,0)],['Profit','£'+f(pr1,0),'£'+f(pr2,0)]],
   post:['Fixed costs stay the same at both levels, so every extra unit adds its contribution (price − variable cost) straight to profit.'],
   answer:'Profit at 80% = £'+f(pr1,0)+'; profit at 100% = £'+f(pr2,0),
   ask:'Using the figures above (£'+v.p+' price, £'+v.vc+' variable cost, £'+f(v.fc)+' fixed costs, maximum output '+f(v.m)+'), what is the monthly profit in £ at 100% capacity utilisation?',key:Math.round(pr2),tol:0.51,unit:'£',
   interp:'Profit rises from £'+f(pr1,0)+' to £'+f(pr2,0)+' because the same fixed costs are spread over '+f(o2-o1,0)+' more units, so unit cost falls. In practice, running at 100% leaves no slack for breakdowns, and the extra output has to be sold.'};},
 mistakes:['Adding fixed costs for each unit instead of once.','Using revenue minus variable costs only and forgetting fixed costs.','Assuming all the extra output can be sold; the question tells you to assume it can.'],
 decide:[{q:'Higher utilisation means higher profit here. Why might the owner still choose not to run at 100%?',hint:'Strain on workers and machines, no time for maintenance, risk of defects and late orders, no slack for a rush order, and the extra output may not sell without lowering the price.'}],
 src:{formula:'ai',example:'akram',note:'Scenario and data (£5, £2, £10,000, 5,000 units, £2,000 and £5,000 profit) from the tutor2u calculation sheet in your OneNote. Formula wording, steps and random numbers by Claude.'}}
];

C['2.3.4.3']=[
{id:'use',title:'Usage rate from a stock control chart',spec:'2.3.4.3 a',
 formula:[{s:'Usage per week = (Highest stock − Lowest stock) ÷ Number of weeks the stock takes to fall'}],
 when:'You are given a stock control chart and asked how many units the business sells or uses each week (the lesson task “How many products does the business sell per week?”).',
 steps:['Read the stock level at the top of a sloping line (just after a delivery).','Read the stock level at the bottom of the same line (just before the next delivery).','Work out how many weeks the line takes to fall from top to bottom.','Divide the fall in stock by the number of weeks.'],
 vals:{mx:80,mn:20,w:6},
 rand:function(){var u=R(5,40,5),w=R(2,8),mn=R(1,5)*10;return {mx:mn+u*w,mn:mn,w:w};},
 build:function(v){var u=(v.mx-v.mn)/v.w;
  return {scn:'On a stock control chart, stock falls steadily from '+f(v.mx)+' units to '+f(v.mn)+' units over '+f(v.w)+' weeks.',
   head:['Step','Working','Result'],rows:[['Fall in stock',f(v.mx)+' − '+f(v.mn),f(v.mx-v.mn)+' units'],['Usage per week',f(v.mx-v.mn)+' ÷ '+f(v.w),f(u,1).replace(/\.0$/,'')+' units a week']],
   post:['The example in your lesson sheet (80 units falling to 20 in six weeks) gives 10 units a week.'],
   answer:'Usage = '+f(u,1).replace(/\.0$/,'')+' units a week',
   ask:'On a stock control chart, stock falls steadily from '+f(v.mx)+' units to '+f(v.mn)+' units over '+f(v.w)+' weeks. How many units are used each week?',key:Math.round(u*100)/100,tol:0.011,unit:'units a week',
   interp:'The business uses about '+f(u,1).replace(/\.0$/,'')+' units a week, so a delivery has to arrive before the stock reaches the minimum level. Knowing the usage rate lets the manager choose when to order and how much to order.'};},
 mistakes:['Using the maximum level as the amount used, instead of the fall from maximum to minimum.','Dividing by the wrong number of weeks, for example counting the vertical delivery line as a week.','Forgetting that the minimum level is buffer stock that should not be used.'],
 decide:[{q:'Demand for the product suddenly rises by 50%. What would happen to the stock control chart, and what could the manager do?',hint:'The lines would slope more steeply, stock would reach the re-order level sooner and could hit the buffer stock before the delivery arrives. The manager could raise the re-order level, order larger quantities or hold more buffer stock, weighing this against higher storage costs and cash tied up.'}],
 src:{formula:'ai',example:'akram',note:'The question and the example chart (maximum 80, re-order 30, minimum 20, 10 units a week) are from your lesson sheet and lesson task answers. The formula wording, steps and random numbers are by Claude.'}},
{id:'rol',title:'Re-order level and buffer stock',spec:'2.3.4.3 a',
 formula:[{s:'Re-order level = (Usage per week × Lead time in weeks) + Buffer stock'},{s:'Buffer stock = the minimum stock level (a safety margin held in case of delays or unexpected orders)'}],
 when:'You are asked at what level a business should re-order stock, or how much buffer stock it should hold.',
 steps:['Work out how much stock is used each week.','Multiply by the lead time to find the stock used while waiting for the delivery.','Add the buffer stock.','The answer is the stock level at which a new order should be placed.'],
 vals:{u:10,lt:1,b:20},
 rand:function(){return {u:R(5,40,5),lt:R(1,3),b:R(1,5)*10};},
 build:function(v){var use=v.u*v.lt,r=use+v.b;
  return {scn:'A shop sells '+f(v.u)+' units of a product each week. Suppliers take '+f(v.lt)+' week'+(v.lt>1?'s':'')+' to deliver, and the shop wants to keep '+f(v.b)+' units as buffer stock.',
   head:['Step','Working','Result'],rows:[['Stock used during the lead time',f(v.u)+' × '+f(v.lt),f(use)+' units'],['Re-order level',f(use)+' + '+f(v.b),f(r)+' units']],
   post:['Check with your lesson example: 10 units a week × 1 week lead time + 20 units buffer = 30 units, which matches the re-order level of 30 on the chart.'],
   answer:'Re-order level = '+f(r)+' units',
   ask:'A shop sells '+f(v.u)+' units a week, deliveries take '+f(v.lt)+' week'+(v.lt>1?'s':'')+' and it wants '+f(v.b)+' units of buffer stock. At what stock level should it re-order?',key:r,tol:0.51,unit:'units',
   interp:'When stock falls to '+f(r)+' units the order is placed. During the wait the shop sells '+f(use)+' units, so the delivery arrives just as stock reaches the '+f(v.b)+'-unit buffer. A longer lead time or faster sales would mean re-ordering earlier.'};},
 mistakes:['Leaving out the buffer stock, so the shop runs into its safety margin before the delivery arrives.','Using the lead time but forgetting to multiply by the weekly usage.','Mixing days and weeks, for example daily usage with a lead time in weeks.'],
 decide:[{q:'The supplier becomes unreliable and deliveries often arrive a week late. How should the re-order level and buffer stock change, and what are the costs?',hint:'Raise the buffer stock (and so the re-order level) to cover the longer, uncertain lead time. This protects sales and reputation but increases storage costs, ties up cash and raises the risk of stock becoming obsolete. Consider whether changing supplier would be better.'}],
 src:{formula:'ai',example:'akram',note:'Example values (re-order 30, 10 units a week, lead time 1 week, buffer 20) are from your lesson task answers. The formula, steps and random numbers are by Claude.'}}
];

/* ===== 2.3.5.1 Economic influences ===== */
function fm(x){var s=f(x,3);return s.replace(/0$/,'');}
C['2.3.5.1']=[
{id:'fx',title:'Import costs when the exchange rate changes',spec:'2.3.5.1 a',
 formula:[{s:'Cost in £ = Price in foreign currency ÷ Exchange rate (foreign currency per £1)'}],
 when:'A UK business buys from an overseas supplier priced in a foreign currency, and the question gives the exchange rate before and after a change (The Coffee Bean question, Economic influences Q1).',
 steps:['Work out how much the business buys: cups ÷ cups per kg gives kilograms, and kilograms ÷ bag size gives bags.','Total price in the foreign currency = bags × price per bag.','Divide by the exchange rate to convert to pounds.','Repeat with the new exchange rate and compare the two costs.'],
 vals:{bags:8,p:1850,r0:5.45,r1:5.80},
 rand:function(){var r0=R(80,120)/20;return {bags:R(5,12),p:R(1500,2500,50),r0:r0,r1:r2(r0+R(4,12)*0.05)};},
 build:function(v){var kg=v.bags*60,cups=kg*120,brl=v.bags*v.p,c0=brl/v.r0,c1=brl/v.r1;
  return {scn:'A UK coffee chain imports enough beans for '+f(cups)+' cups a month. 1 kg makes 120 cups and the Brazilian supplier sells 60 kg bags for '+f(v.p)+' Brazilian Reals each. The exchange rate is £1 = '+f(v.r0,2)+' Reals and is forecast to move to £1 = '+f(v.r1,2)+' Reals.',
   head:['Step','Working','Result'],rows:[['Kilograms needed',f(cups)+' ÷ 120',f(kg)+' kg'],['Bags needed',f(kg)+' ÷ 60',f(v.bags)+' bags'],['Total price in Reals',f(v.bags)+' × '+f(v.p),f(brl)+' Reals'],['Cost at the current rate',f(brl)+' ÷ '+f(v.r0,2),gbp(c0,2)],['Cost at the forecast rate',f(brl)+' ÷ '+f(v.r1,2),gbp(c1,2)],['Saving each month',gbp(c0,2)+' − '+gbp(c1,2),gbp(c0-c1,2)]],
   post:['Your lesson example: a £100 UK export at £1 = $1.25 costs a US buyer $125, but at £1 = $1.50 it costs $150. An import priced at $100 costs £80 at 1.25 and £66.67 at 1.50.'],
   answer:'Monthly cost at the forecast rate = '+gbp(c1,2)+' (down from '+gbp(c0,2)+')',
   ask:'The business imports '+f(cups)+' cups of beans a month. 1 kg makes 120 cups and 60 kg bags cost '+f(v.p)+' Reals. At the forecast rate of £1 = '+f(v.r1,2)+' Reals, what is the monthly order cost in pounds? Give your answer to 2 decimal places.',key:r2(c1),tol:0.011,unit:'£',
   interp:'The pound strengthens, so each pound buys more Reals and the same order costs '+gbp(c0-c1,2)+' less a month (about '+gbp((c0-c1)*12,0)+' a year). This is why a strong pound helps importers, but it makes UK exports dearer for overseas buyers.'};},
 mistakes:['Multiplying by the exchange rate instead of dividing, which gives a much bigger number.','Mixing up which currency is “per £1”. Here the rate shows how many Reals £1 buys.','Rounding the number of bags down instead of working out the exact amount needed.'],
 decide:[{q:'The pound is forecast to strengthen against the Real. Should The Coffee Bean change its pricing or its supplier? Justify your decision using the figures.',hint:'Cheaper imports raise profit margins, so the firm could keep prices (more profit) or cut prices (win customers). Check how large the saving is compared with total costs, whether the exchange rate may reverse, and whether hedging or a longer contract would lock in the benefit.'},
         {q:'How would a stronger pound affect a UK business that exports instead of importing?',hint:'Exports become dearer for overseas buyers, so sales volume may fall, especially if demand is price elastic. If the firm keeps its price in foreign currency, it receives fewer pounds for each sale.'}],
 src:{formula:'ai',example:'akram',note:'The question (The Coffee Bean, Brazilian Reals, £1 = 5.45 and 5.80) and the answers £2,715.60 and £2,551.72 are from the Edexcel calculation sheet in your OneNote. The formula wording, steps and random numbers are by Claude.'}},
{id:'infl',title:'Prices rising with inflation, and the sales volume',spec:'2.3.5.1 b',
 formula:[{s:'New price = Old price × (1 + inflation rate ÷ 100)'},{s:'Sales volume = Sales revenue ÷ Selling price'}],
 when:'A business raises its price in line with inflation and the question gives forecast revenue, asking for the number of units sold (The Coffee Bean question, Economic influences Q2).',
 steps:['Turn the inflation rate into a multiplier, for example 2% = 1.02.','Multiply the old price by the multiplier. Round to 2 decimal places.','For the second year, multiply the new price by the second year’s multiplier.','Divide each year’s forecast revenue by that year’s price to find the units sold.'],
 vals:{p:2.00,i1:2,i2:3,rev1:1520000,rev2:1600000},
 rand:function(){var rev1=R(1200000,2000000,20000);return {p:R(150,350,10)/100,i1:R(1,5),i2:R(1,6),rev1:rev1,rev2:rev1+R(1,8)*20000};},
 build:function(v){var p1=r2(v.p*(1+v.i1/100)),p2=r2(p1*(1+v.i2/100)),v1=Math.round(v.rev1/p1),v2=Math.round(v.rev2/p2),g=(v2/v1-1)*100,rg=(v.rev2/v.rev1-1)*100;
  return {scn:'A café sells coffee at '+gbp(v.p,2)+' a cup and raises its price in line with inflation, forecast at '+v.i1+'% next year and '+v.i2+'% the year after. Forecast revenue is '+gbp(v.rev1,0)+' next year and '+gbp(v.rev2,0)+' the year after.',
   head:['Step','Working','Result'],rows:[['Price next year',f(v.p,2)+' × '+f(1+v.i1/100,2),gbp(p1,2)],['Price the year after',f(p1,2)+' × '+f(1+v.i2/100,2),gbp(p2,2)],['Sales volume next year',f(v.rev1)+' ÷ '+f(p1,2),f(v1)+' cups'],['Sales volume the year after',f(v.rev2)+' ÷ '+f(p2,2),f(v2)+' cups']],
   post:['Your answer sheet gives £2.04 and £2.10, then 745,098 and 761,905 cups.'],
   answer:'Sales volume the year after = '+f(v2)+' cups (next year: '+f(v1)+' cups)',
   ask:'Using the prices above (round each price to 2 decimal places), how many cups does the café sell the year after next? Give a whole number.',key:v2,tol:1.01,unit:'cups',
   interp:'Revenue is forecast to rise by '+f(rg,1)+'% but volume by only '+f(g,1)+'%, because part of the revenue growth is just higher prices. Real growth (more cups sold) is smaller than the revenue figure suggests.'};},
 mistakes:['Adding the inflation percentage to the price (for example £2.00 + 2) instead of using a multiplier.','Using the original price in the second year instead of the already inflated price.','Dividing the price by the revenue, rather than revenue by price.'],
 decide:[{q:'Revenue is forecast to grow, but is the business really selling more? Use your volume figures to explain.',hint:'Compare % growth in revenue with % growth in volume. If volume grows more slowly, much of the revenue growth comes from higher prices, so the underlying demand growth is weaker.'},
         {q:'Is it sensible for the café to raise its price exactly in line with inflation? What might happen if demand is price elastic?',hint:'Passing on inflation protects margins if costs rise by the same amount, but elastic demand means volume could fall by more than the price rises, reducing revenue and profit. Consider competitors’ prices and customer loyalty.'}],
 src:{formula:'ai',example:'akram',note:'The question (The Coffee Bean, 2% and 3% inflation, £2.00 a cup) and the answers £2.04, £2.10, 745,098 and 761,905 are from the Edexcel calculation sheet in your OneNote. The formula wording, steps and random numbers are by Claude.'}},
{id:'int',title:'Effect of an interest rate rise on operating profit',spec:'2.3.5.1 c',
 formula:[{s:'Interest payment = Loan × Interest rate ÷ 100'},{s:'Operating profit = Gross profit − Operating costs − Interest payments'}],
 when:'A business has a loan and the question asks what happens to profit when the interest rate rises (The Coffee Bean question, Economic influences Q3).',
 steps:['Work out the current interest rate: interest payment ÷ loan × 100.','Add the rise to find the new interest rate.','New interest payment = loan × new rate ÷ 100.','Put the new payment into the income statement and recalculate operating profit. The fall in profit equals the extra interest.'],
 vals:{loan:1.2,int0:0.06,rise:2.5,gp:1.5,opc:1.04},
 rand:function(){var loan=[1.0,1.2,1.5,2.0,2.5][R(0,4)],rate0=R(3,8),int0=loan*rate0/100,gp=R(12,30)/10,pr=R(25,45)/100;return {loan:loan,int0:int0,rise:R(1,5)*0.5,gp:gp,opc:r2(gp-int0-pr)};},
 build:function(v){var rate0=v.int0/v.loan*100,rate1=rate0+v.rise,int1=v.loan*rate1/100,p0=v.gp-v.opc-v.int0,p1=v.gp-v.opc-int1,fall=int1-v.int0;
  return {scn:'A business has a long-term loan of '+gbpm(v.loan,1)+'. Its income statement shows gross profit £'+fm(v.gp)+'m, operating costs £'+fm(v.opc)+'m and interest payments £'+fm(v.int0)+'m. The interest rate then rises by '+f(v.rise,1)+' percentage points.',
   head:['Step','Working','Result'],rows:[['Current interest rate',fm(v.int0)+' ÷ '+f(v.loan,1)+' × 100',f(rate0,1)+'%'],['New interest rate',f(rate0,1)+'% + '+f(v.rise,1)+'%',f(rate1,1)+'%'],['New interest payment',f(rate1,1)+'% × '+gbpm(v.loan,1),'£'+fm(int1)+'m'],['Old operating profit',fm(v.gp)+' − '+fm(v.opc)+' − '+fm(v.int0),'£'+fm(p0)+'m'],['New operating profit',fm(v.gp)+' − '+fm(v.opc)+' − '+fm(int1),'£'+fm(p1)+'m'],['Fall in operating profit','£'+fm(p0)+'m − £'+fm(p1)+'m',gbp(Math.round(fall*1e6),0)]],
   post:['Your answer sheet: the rate goes from 5% to 7.5%, interest from £0.06m to £0.09m and operating profit from £0.40m to £0.37m, a fall of £30,000.'],
   answer:'Operating profit falls by '+gbp(Math.round(fall*1e6),0)+' to £'+fm(p1)+'m',
   ask:'The interest rate on a '+gbpm(v.loan,1)+' loan rises by '+f(v.rise,1)+' percentage points. By how many pounds does the firm’s operating profit fall?',key:Math.round(fall*1e6),tol:1.01,unit:'£',
   interp:'Higher interest takes profit from £'+fm(p0)+'m to £'+fm(p1)+'m, a fall of '+f((p0-p1)/p0*100,1)+'%. The more a business borrows, the more exposed its profit is to interest rate rises.'};},
 mistakes:['Treating the rise as a percentage of the old rate (for example 2.5% of 5%) instead of adding percentage points.','Forgetting to recalculate operating profit with the new interest figure.','Mixing £m and £: £0.03m is £30,000.'],
 decide:[{q:'A rise in interest rates also affects customers. Explain one other way it could reduce this business’s profit.',hint:'Customers who borrow (mortgages, credit cards) have less disposable income and may cut spending on non-essentials, so sales could fall as well as costs rising.'},
         {q:'How could the business reduce its exposure to future interest rate rises?',hint:'Repay debt using retained profit, switch to a fixed-rate loan, or use equity finance instead. Each choice has costs: lost cash for investment, a higher fixed rate or diluted ownership.'}],
 src:{formula:'ai',example:'akram',note:'The question (The Coffee Bean, £1.2m loan, interest 5% to 7.5%) and the answer (profit falls by £30,000 to £0.37m) are from the Edexcel calculation sheet in your OneNote. The formula wording, steps and random numbers are by Claude.'}}
];

window.CALCS=C;

/* ---------- rendering ---------- */
var STATE={};
function esc(s){return String(s).replace(/&(?!amp;|lt;|gt;|#)/g,'&amp;');}
function chip(kind,txt){return '<span class="cs-chip '+(kind==='akram'?'red':'ai')+'">'+txt+'</span>';}
function table(head,rows){return '<div class="calc-tw"><table class="calc-t"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c,i){return '<td'+(i===r.length-1&&r.length===3?' class="res"':'')+'>'+c+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>';}
function turnHtml(code,c){var st=STATE[code+'/'+c.id],b=st.b;
  return '<div class="calc-turn" id="ct-'+c.id+'"><p class="calc-q">'+(b.ask_scn?esc(b.ask_scn)+' ':'')+'<b>'+esc(b.ask)+'</b></p>'+
   '<div class="calc-in"><input type="text" inputmode="decimal" id="ci-'+c.id+'" placeholder="Your answer" aria-label="Your answer" onkeydown="if(event.key===\'Enter\')calcCheck(\''+code+'\',\''+c.id+'\')"><span class="calc-unit">'+b.unit+'</span>'+
   '<button class="btn-ghost" onclick="calcCheck(\''+code+'\',\''+c.id+'\')">Check</button><button class="btn-ghost" onclick="calcShow(\''+code+'\',\''+c.id+'\')">Show working</button><button class="btn-ghost" onclick="calcNew(\''+code+'\',\''+c.id+'\')">New numbers</button></div>'+
   '<div class="calc-fb" id="cf-'+c.id+'" aria-live="polite"></div><div class="calc-wk" id="cw-'+c.id+'"></div></div>';}
function cardHtml(code,c){var w=c.build(c.vals),k=c.id;STATE[code+'/'+k]={b:c.build(c.rand())};
  var fm=c.formula.map(function(x){return '<div class="calc-fml'+(x.red?' red':'')+'">'+esc(x.s)+'</div>';}).join('');
  var h='<div class="card calc-card" id="cc-'+k+'"><h2>'+c.title+' <span class="calc-spec">'+c.spec+'</span></h2>'+
   '<div class="calc-src">'+chip(c.src.formula,'Formula: '+(c.src.formula==='akram'?'Mr. Akram’s sheet':'written by Claude'))+chip(c.src.example,'Example: '+(c.src.example==='akram'?'from Mr. Akram’s OneNote':'written by Claude'))+'</div>'+
   '<div class="calc-box">'+fm+'</div><p class="calc-when"><b>When to use it:</b> '+c.when+'</p>'+
   '<h3>Steps</h3><ol class="calc-steps">'+c.steps.map(function(s){return '<li>'+s+'</li>';}).join('')+'</ol>'+
   '<h3>Worked example</h3><p class="calc-scn">'+esc(w.scn)+'</p>'+table(w.head,w.rows)+w.post.map(function(p){return '<p class="calc-post">'+p+'</p>';}).join('')+
   '<p class="calc-ans"><b>Answer:</b> '+w.answer+'</p><h3>Interpret it</h3><p>'+w.interp+'</p>'+
   '<h3>Your turn</h3>'+turnHtml(code,c)+
   '<h3>Common mistakes</h3><ul class="calc-mis">'+c.mistakes.map(function(m){return '<li>'+m+'</li>';}).join('')+'</ul>'+
   '<h3>Decision prompts <span class="calc-spec">A-grade thinking</span></h3><p class="calc-dp-note">Now use the numbers. Write a short paragraph for each: make a judgement, give a reason from the data, and say what would change your mind.</p>'+
   '<ol class="calc-dp">'+c.decide.map(function(d,i){return '<li>'+d.q+'<br><button class="btn-ghost calc-hintbtn" onclick="var e=document.getElementById(\'dh-'+k+'-'+i+'\');e.style.display=e.style.display===\'block\'?\'none\':\'block\'">What a strong answer covers</button><div class="calc-hint" id="dh-'+k+'-'+i+'">'+d.hint+'</div></li>';}).join('')+'</ol>'+
   '<p class="calc-srcnote">Source: '+c.src.note+'</p></div>';
  return h;}
window.calcRender=function(code){var arr=C[code];if(!arr)return '';
  var intro='<div class="card calc-intro"><h2>Calculations</h2><p>Learn the formula, follow one worked example, then try it with new numbers. The last part of each card is the one that wins A grades: use the figures to make and justify a decision.</p>'+
  '<p class="akram-key" style="margin-top:8px!important"><span class="k"><i></i><b class="red">Red = from Mr. Akram’s own OneNote</b></span><span class="k"><i class="ai"></i>Grey = written by Claude (AI)</span></p></div>';
  return intro+((window.CALC_WIDGETS&&window.CALC_WIDGETS[code])?window.CALC_WIDGETS[code]():'')+arr.map(function(c){return cardHtml(code,c);}).join('');};
function find(code,id){return C[code].filter(function(c){return c.id===id;})[0];}
window.calcNew=function(code,id){var c=find(code,id);STATE[code+'/'+id]={b:c.build(c.rand())};document.getElementById('ct-'+id).outerHTML=turnHtml(code,c);};
function parse(s){var t=String(s).replace(/[£%,\s]|AED|units|months|m$/gi,'').replace(/−/g,'-');var n=parseFloat(t);return isNaN(n)?null:n;}
window.calcCheck=function(code,id){var st=STATE[code+'/'+id].b,el=document.getElementById('ci-'+id),fb=document.getElementById('cf-'+id),n=parse(el.value);
  if(n===null){fb.className='calc-fb';fb.textContent='Type a number first.';return;}
  if(Math.abs((st.abs?Math.abs(n):n)-st.key)<=st.tol){fb.className='calc-fb ok';fb.innerHTML='Correct. Now ask yourself what this number means for the business.';}
  else{fb.className='calc-fb bad';fb.textContent='Not quite. Check each step, or press Show working.';}};
window.calcShow=function(code,id){var st=STATE[code+'/'+id].b,w=document.getElementById('cw-'+id);
  w.innerHTML=table(st.head,st.rows)+st.post.map(function(p){return '<p class="calc-post">'+p+'</p>';}).join('')+'<p class="calc-ans"><b>Answer:</b> '+st.answer+'</p>';};
})();
