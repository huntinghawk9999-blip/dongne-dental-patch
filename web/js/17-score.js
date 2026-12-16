// 21판 진료력(docs/clinic-score-plan.md, 결정 S1~S5). 수치는 모두 SCORE 한곳에서 바꿔요
// 진료력 = round(100 × √(직원력 × 체어력) × 1.1^(평판Lv−1) × 공부 배수)
const SCORE={
  base:100,// 맨 앞에 곱하는 수
  w:{doc:1,hyg:.6,desk:.4,aide:.3},// 역할 무게(대표원장도 의사)
  stat:12,// 능력치 배수 = 네 능력치 합 ÷ 12(평균 3이면 1.0)
  skDiv:10,// 직원 배수 × (1 + 스킬점 ÷ 10)
  feeRef:15000,// 스킬점 = 스킬 Lv × √(기본 진료비 ÷ 15,000)
  named:1.2,// 네임드 직원 배수
  rep:1.1,// 평판 배수 = 1.1^(평판Lv−1)
  stPer:.01,stEnd:.05,stCells:15,// 공부 배수 = 1 + 0.01 × 마친 칸(최대 15) + 결승 마침 0.05
  mile:[1000,1e4,1e5,1e6],// 고비 1천·1만·10만·100만(보석은 GEM.score)
  mileWait:2300,// 고비 보석·도장은 다른 알림을 덮지 않게 이만큼(ms) 뒤에
  drop:.1,// 이만큼 넘게 떨어지면 원인 토스트
  every:1000,// 다시 계산하는 간격(ms). 이 안의 변화는 한 번으로 묶어요
  roll:600,// 숫자 굴러가는 시간(ms)
  shake:500,// 떨어질 때 아이콘 흔들림(ms)
  pt:100,// "1점 ≈ 하루 수입" 반올림 단위(원)
  logMin:3};// 기록이 이 일수 미만이면 환산을 안 보여요
const SCP='assets/v2/score/';
const scFmt=n=>{n=Math.round(n);if(n<1e4)return n.toLocaleString('ko-KR');if(n<1e8){const m=n/1e4;return (m<100?(Math.floor(m*10)/10).toFixed(1).replace(/\.0$/,''):Math.floor(m).toLocaleString('ko-KR'))+'만'}return (Math.floor(n/1e7)/10).toFixed(1).replace(/\.0$/,'')+'억'};
const scMileN=v=>['1천','1만','10만','100만'][v];
// ── 바꿔 끼울 자리(다음 기획이 들어오면 이 함수들만 고쳐요)
// 체어 속도배: 핸드피스만(chMult, 22판 체어). 세대는 상한만 열어요
function scChairSpd(c){return chMult(c)}
// 체어 장비 배수(22판: 보조 3종은 세대 따라): (1+시트 진료비%) × (1+0.2×무영등 완화%) × (1+0.2×(카메라 배수−1))
function scChairEq(c){return seatX(c)*(1+.2*(1-litK(c)))*(1+.2*(camX(c)-1))}
// 공부 배수: 원장 공부 트리(study-tree-plan.md)의 마친 칸 수와 결승(F) 마침
function scStudy(){const t=typeof stT==='function'?stT():{},done=Object.keys(typeof STUDY!=='undefined'?STUDY.n:{}).filter(k=>t[k]).length,fin=!!t.F;
  return 1+SCORE.stPer*Math.min(SCORE.stCells,done)+(fin?SCORE.stEnd:0)}
// ── 계산
const scIn=s=>!s.temp&&!s.leave&&SCORE.w[s.role]!=null;// 임시 직원·휴직 중은 빼요
function scOne(s){const st=['hp','mt','sk','po'].reduce((m,k)=>m+sv(s,k),0)/SCORE.stat,
  sk=Object.keys(s.tk||{}).filter(t=>TR[t]).reduce((m,t)=>m+skL(s,t)*Math.sqrt(TR[t].fee/SCORE.feeRef),0);
  return SCORE.w[s.role]*st*(1+sk/SCORE.skDiv)*(s.nm?SCORE.named:1)}
function scParts(){const staff=S.staff.filter(scIn).reduce((m,s)=>m+scOne(s),0);let chair=0;
  S.rooms.forEach(r=>{if(r.open)(r.ch||[]).slice(0,r.n).forEach(c=>{chair+=scChairSpd(c)*scChairEq(c)})});
  return {staff,chair,rep:SCORE.rep**(rq()-1),study:scStudy()}}
function clinicScore(){const p=scParts();return Math.round(SCORE.base*Math.sqrt(p.staff*p.chair)*p.rep*p.study)}
// ── HUD: 1초마다 다시 계산하고 오름·내림 연출
let scT=0,scShow=null,scA=null,scShk=0,scPrev=null;
const scWho=()=>new Map(S.staff.filter(scIn).map(s=>[s.id,s]));
function scWhy(){const now=scWho(),lost=scPrev?[...scPrev.values()].filter(s=>!now.has(s.id)):[];scPrev=now;if(!lost.length)return '진료력이 내려갔어요 · 다시 채우면 돌아와요';
  const s=lost[0],x=S.staff.find(o=>o.id===s.id),why=x&&x.leave?'휴직해서':x?'자리를 비워서':'그만둬서',rn=s.id===1?'대표원장':ROLE[s.role].n;
  return (lost.length>1?s.name+' 외 '+(lost.length-1)+'명이 '+why.replace('휴직해서','자리를 비워서'):rn+' '+s.name+ju(s.name,'이','가')+' '+why)+' 진료력이 내려갔어요 · 직원을 채우면 돌아와요'}
function scDownSnd(){if(typeof ac==='undefined'||!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime;tone(55,t,.08,'square',.045,sfxG);tone(50,t+.08,.18,'square',.045,sfxG)}
function scFx(d){const e=$('scfx');if(e)e.innerHTML=`<span class="scf ${d>0?'up':'dn'}"><i></i>${d>0?'+':'−'}${Math.abs(d).toLocaleString('ko-KR')}</span>`}
function scStamp(i){const e=$('scst');if(e)e.innerHTML=`<div class="scs"><img class="f0" src="${SCP}slam0.png" alt=""><img class="f1" src="${SCP}slam1.png" alt=""><img class="f2" src="${SCP}slam2.png" alt=""><img class="st" src="${SCP}stamp${i+1}.png" alt=""><b>진료력 ${scMileN(i)} 돌파!</b></div>`}
// 고비: 처음 넘을 때 한 번만 보석·도장. 떨어져도 되돌리지 않아요
let scMT=0,scMV=0;
function scMile(v){scMV=Math.max(scMV,v);if(!scMT&&scMV>=SCORE.mile[S.scoreMile||0])scMT=setTimeout(scMileGo,SCORE.mileWait)}
function scMileGo(){scMT=0;const v=scMV;scMV=0;let m=S.scoreMile||0,top=-1;while(m<SCORE.mile.length&&v>=SCORE.mile[m]){gemGive(GEM.score[m],'진료력 '+scMileN(m)+' 돌파','score'+['1k','10k','100k','1m'][m]);top=m;m++}
  if(top>=0){S.scoreMile=m;scStamp(top);save()}}
function scoreTick(){const v=clinicScore(),o=S.scoreSeen;
  if(typeof o!=='number'){S.scoreSeen=v;scShow=v;scPrev=scWho();scMile(v);return}
  if(v!==o){const d=v-o;scA={f:scShow==null?o:scShow,t:v,at:Date.now()};S.scoreSeen=v;scFx(d);
    if(d>0){sfx('up');scPrev=scWho()}else{scDownSnd();scShk=Date.now();if(-d>o*SCORE.drop)toast(scWhy());else scPrev=scWho()}
    scMile(v)}else scPrev=scWho()}
function scoreHud(){const e=$('score');if(!e)return;const now=Date.now();
  if(!S.intro&&!S.pending&&!(typeof tutOn==='function'&&tutOn())&&now-scT>=SCORE.every){scT=now;scoreTick()}
  if(scShow==null)scShow=typeof S.scoreSeen==='number'?S.scoreSeen:clinicScore();
  if(scA){const k=Math.min(1,(now-scA.at)/SCORE.roll);scShow=scA.f+(scA.t-scA.f)*k;if(k>=1){scShow=scA.t;scA=null}}
  const t=scFmt(scShow);if(e.textContent!==t)e.textContent=t;
  const ic=$('scico');if(ic){const s=SCP+(now-scShk<SCORE.shake&&Math.floor((now-scShk)/125)%2===0?'shield_tilt':'shield')+'.png';if(ic.dataset.s!==s){ic.dataset.s=s;ic.src=s}}}
// ── 상세 창
function scoreHTML(){const p=scParts(),v=clinicScore(),mx=Math.max(p.staff,p.chair,1e-9),weak=p.staff<=p.chair?'staff':'chair',L=(S.dayLog||[]).filter(r=>r.n>0).length;
  const row=(k,ic,n,val,w)=>`<div style="display:flex;align-items:center;gap:6px;margin:6px 0"><img src="${SCP}grp_${ic}.png" width="16" height="16" alt="" style="image-rendering:pixelated"><span style="width:62px">${n}</span><span style="flex:1;height:10px;background:#dfe7e5;border:1px solid #061d1b"><span style="display:block;height:100%;width:${Math.max(2,Math.min(100,w*100)).toFixed(0)}%;background:${k===weak?'#f0a030':'#3fae8f'}"></span></span><b style="width:52px;text-align:right">${val}</b></div>${k===weak?'<p class="muted" style="margin:-4px 0 4px 22px">여기를 키우면 가장 많이 올라요</p>':''}`;
  const per=L>=SCORE.logMin&&v>0?'1점 ≈ 하루 수입 약 '+(Math.round(avgDay()/v/SCORE.pt)*SCORE.pt).toLocaleString('ko-KR')+'원':'며칠 더 운영하면 1점당 하루 수입이 보여요';
  const st=(S.scoreMile||0)>0?`<div style="display:flex;justify-content:center;gap:4px;flex-wrap:wrap">${SCORE.mile.slice(0,S.scoreMile).map((x,i)=>`<img src="${SCP}stamp${i+1}.png" width="48" height="48" alt="${scMileN(i)} 돌파" style="image-rendering:pixelated">`).join('')}</div>`:'';
  return `<h2><img src="${SCP}shield.png" width="16" height="16" alt="" style="image-rendering:pixelated;vertical-align:middle"> 진료력 ${v.toLocaleString('ko-KR')}</h2><p class="muted">직원과 체어는 서로 모자란 쪽에 막혀요. 평판·공부는 배수로 곱해요.</p>
${row('staff','staff','직원력',p.staff.toFixed(1),p.staff/mx)}${row('chair','chair','체어력',p.chair.toFixed(1),p.chair/mx)}${row('rep','rep','평판','×'+p.rep.toFixed(2),(rlv()-1)/Math.max(1,XPREP.length-1))}${row('study','study','공부','×'+p.study.toFixed(2),(p.study-1)/(SCORE.stPer*SCORE.stCells+SCORE.stEnd))}
<p><b>${per}</b></p>${st}<p class="muted">고비 ${SCORE.mile.map((x,i)=>scMileN(i)+' 보석 '+GEM.score[i]).join(' · ')}(처음 한 번)</p><div class="row">${B('mclose','닫기','',false,'ghost')}</div>`}
const scAwayTxt=(a,b)=>a!=null&&b!=null?'자리 비운 동안 진료력 '+a.toLocaleString('ko-KR')+' → '+b.toLocaleString('ko-KR'):'';
