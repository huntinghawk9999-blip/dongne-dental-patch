// 이벤트: 매일 정산·월급·멘탈·내보내기·지출·한 틱 진행·부원장·휴직·정치·방치 정산
// 9.4판 매일 정산: 하루(9.8판부터 5분)가 끝날 때마다 그날 진료 결과를 정산해요.
// 나갔다 오면 나가 있던 동안 지난 날짜를 모두 합쳐 한 번에 정산해요(수입은 방치 상한까지만 쌓임)
// 9.4판 월급: 게임 30일(=실제 7.5시간)마다 매월 1일(31일차·61일차…)에 정산. 육아휴직 중(무급)·대체 인력은 빼요.
// 돈이 모자라면 낼 수 있는 만큼 내고 나머지는 '밀린 월급'으로 남아, 이후 들어오는 돈에서 먼저 갚아요(플레이는 그대로)
const PAY={doc:3000000*DAYK,hyg:1500000*DAYK,aide:1000000*DAYK,desk:1200000*DAYK,vice:5000000*DAYK};
const payOf=s=>Math.round((s.nm?NAMEDX.payX:1)*(s.vice?PAY.vice:PAY[s.role])*(1+.15*(s.lv-1))*(1+.05*(['hp','mt','sk','po'].reduce((m,k)=>m+sv(s,k),0)-12))*(s.raise||1)/1000)*1000;
const payroll=()=>[...S.staff.filter(x=>!x.temp&&!x.leave),...vicesA().map(v=>Object.assign({vice:1},v))];
const monOf=d=>Math.floor((d-1)/30)+1,domOf=d=>(d-1)%30+1;
const dateTxt=d=>monOf(d)+'월 '+domOf(d)+'일';
// 18판(방치 정산 안 A, 원장님 확정): 방치 상한을 넘긴 시간에 든 월급·임대료·세금은 반만(costK=.5)
let costK=1;
function payDay(){const ps=payroll(),tot=Math.round(ps.reduce((m,x)=>m+payOf(x),0)*costK),paid=Math.min(S.money,tot);S.money-=paid;S.owed=(S.owed||0)+tot-paid;return {tot,paid,n:ps.length}}
// 9.4판 멘탈 특성: 멘탈이 낮을수록 퇴사·월급 인상 요구가 잦아요(하루에 한 번, 직원마다 굴려요)
const MENT={quit:.004*DAYK,raise:.006*DAYK,owedX:2,grudgeX:3,grudgeDays:days(5),keep:1.3,ask:1.15};
const quitP=s=>MENT.quit*(6-sv(s,'mt'))*((S.owed||0)>0?MENT.owedX:1)*(s.grudge&&s.grudge>Date.now()?MENT.grudgeX:1);
const raiseP=s=>MENT.raise*(6-sv(s,'mt'));
function mentRoll(){if(tutOn()||S.mevt)return;const pool=S.staff.filter(x=>!x.temp&&!x.leave);
  for(const s of pool){if(Math.random()<quitP(s)){S.mevt={k:'quit',id:s.id};break}if(Math.random()<raiseP(s)){S.mevt={k:'raise',id:s.id};break}}mentShow()}
// 9.4판 내보내기: 해고는 무조건 나가지만 위로금(월급 3달치)과 평판 10% 하락. 권고사직은 비용 없이 평판 5% 하락,
// 멘탈이 낮을수록 받아들이고(멘탈1 80%~멘탈5 40%), 받아들이면 남은 직원·부원장마다 30% 확률로 멘탈 -1. 거절하면 그대로 남고 5일 동안 서운해해요
const OUT={fireX:3,fireStar:.1,advStar:.05,acc:.4,accStep:.1,hit:.3};
const outFind=id=>S.staff.find(x=>x.id===id&&!x.temp&&!x.leave)||vicesA().find(x=>x.id===id);
const isVice=x=>vicesA().includes(x);
const outName=x=>isVice(x)?'부원장':ROLE[x.role].n;
const outPay=x=>payOf(isVice(x)?Object.assign({vice:1},x):x);
const fireCost=x=>outPay(x)*OUT.fireX;
const advP=x=>Math.min(1,OUT.acc+OUT.accStep*(5-sv(x,'mt')));
const starCut=f=>Math.max(1,Math.round(S.stars*f));
function outRemove(x){if(isVice(x))S.vices=S.vices.filter(v=>v!==x);else S.staff=S.staff.filter(v=>v!==x)}
function outAsk(id){const x=outFind(id);if(!x)return;
  modal(`<h2>${x.name} 내보내기</h2><p>${outName(x)} <b>${x.name}</b> · Lv ${x.lv} · 멘탈 ${sv(x,'mt')} · 월급 ${fmt(outPay(x))}</p>
  <ul><li><b>해고</b>: 무조건 나가요. 위로금 ${fmt(fireCost(x))}(월급 ${OUT.fireX}달치)이 들고 평판 ★${starCut(OUT.fireStar)}(지금의 ${Math.round(OUT.fireStar*100)}%)이 떨어져요.</li>
  <li><b>권고사직</b>: 비용은 없고 받아들이면 평판 ★${starCut(OUT.advStar)}(지금의 ${Math.round(OUT.advStar*100)}%)이 떨어져요. 받아들일 확률 ${Math.round(advP(x)*100)}%(멘탈이 낮을수록 높아요). 받아들이면 남은 직원마다 ${Math.round(OUT.hit*100)}% 확률로 멘탈이 1 떨어져요. 거절하면 그대로 남고 ${MENT.grudgeDays}일 동안 서운해해요.</li></ul>
  <div class="row">${B('ofire:'+x.id,'해고',fmt(fireCost(x)),S.money<fireCost(x),'alt')}${B('oadv:'+x.id,'권고사직','비용 없음',false,'alt')}${B('mclose','그만두기','',false,'ghost')}</div>`)}
function outDo(id,fire){const x=outFind(id);if(!x)return;
  if(fire){if(!spend(fireCost(x)))return;const c=starCut(OUT.fireStar);S.stars=Math.max(0,S.stars-c);outRemove(x);closeModal();sfx('miss');toast(x.name+ju(x.name,'을','를')+' 해고했어요. 평판 ★-'+c);return}
  closeModal();
  if(Math.random()>=advP(x)){x.grudge=Date.now()+MENT.grudgeDays*DAY;toast(x.name+ju(x.name,'이','가')+' 권고사직을 거절했어요. '+MENT.grudgeDays+'일 동안 서운해해요');return}
  const c=starCut(OUT.advStar);S.stars=Math.max(0,S.stars-c);outRemove(x);
  let hit=0;for(const y of [...S.staff.filter(v=>!v.temp&&!v.leave),...vicesA()])if(Math.random()<OUT.hit&&sv(y,'mt')>1){y.st=y.st||{hp:3,mt:3,sk:3,po:3};y.st.mt=sv(y,'mt')-1;hit++}
  sfx('miss');toast(x.name+ju(x.name,'이','가')+' 권고사직을 받아들였어요. 평판 ★-'+c+(hit?' · 직원 '+hit+'명 멘탈 -1':''))}
// 9.4판 지출: 매월 1일 고정 지출(임대료·관리비, 세금)과, 하루에 한 번 생길 수 있는 선택형 지출(학회비·회식·교육·인테리어·장비 수리)
// 선택형은 최근 하루 수입에 비례해요. 돈이 모자라도 플레이는 막지 않아요(고정 지출은 밀렸다가 돈이 생기면 자동으로 내요)
const SPEND={rent:1500000*DAYK,rentLv:.03,tax:.1,ev:perDay(.5),stack:days(8),brokeX:.7,brokeDays:days(3),decorMax:10,decorPer:.04,
  conf:{n:'학회 참가',k:.6,min:300000},dinner:{n:'직원 회식',k:.3,min:200000,mt:.5},
  edu:{n:'직원 교육',k:.5,min:300000},decor:{n:'인테리어 공사',k:2,min:1000000},fix:{n:'체어 고장',k:.3,min:100000}};
const decorX=()=>1+SPEND.decorPer*(S.decor||0);
const rentOf=()=>S.rooms.filter(r=>r.open).reduce((m,r)=>m+Math.round(SPEND.rent/1000)*1000,0);
const avgDay=()=>{const L=(S.dayLog||[]).filter(r=>r.n>0);if(!L.length)return 500000*DAYK;return L.reduce((m,r)=>m+r.earned/r.n,0)/L.length};
const jobCost=k=>Math.round(Math.max(JOB[k].min,JOB[k].k*avgDay()/DAYK)/10000)*10000;
// 공고가 있으면 정해진 간격마다 지원자 1명(자리 비운 동안 밀린 만큼 한 번에)
function jobTick(){const j=S.job;if(!j)return;let n=0;
  while(S.job&&Date.now()>=j.next&&S.apps.length<JOB.max){{const fr=nmFree().filter(id=>j.role==='any'||NAMED[id].role===j.role);S.apps.push(gemAceApp(j,j.k==='head'&&(S.rooms[NAMEDX.room]||{}).open&&fr.length&&Math.random()<NAMEDX.head+stV('nm')?nmApp(pick(fr)):newApp(Math.min(5,stTier()+JOB[j.k].up),j.role)))}n++;j.left--;j.next+=JOB.gap;if(j.left<=0)S.job=null}
  if(S.job&&S.apps.length>=JOB.max&&Date.now()>=j.next){S.job=null;toast('지원자 자리가 꽉 차서 공고를 마감했어요')}
  if(n){S.appSeen=false;toast(n>1?'지원자 '+n+'명이 왔어요':'지원자 1명이 왔어요. 직원 메뉴에서 볼 수 있어요')}
  if(!S.job&&j.left<=0&&n)toast(JOB[j.k].n+ju(JOB[j.k].n,'이','가')+' 마감됐어요')}
const promoCost=k=>Math.round(Math.max(PROMO[k].min,PROMO[k].k*avgDay())/10000)*10000;
const evCost=k=>Math.round(Math.min(EVT.cap[evTier()],Math.max(SPEND[k].min,SPEND[k].k*avgDay()/DAYK))/10000)*10000;
// 20판(원장님 결정): 큰 이벤트(인테리어·무면허 적발·부당해고 적발)는 진료실2 개방 뒤부터. 금액은 보유 돈 비례 대신 하루 평균 수입 비례 + 단계별 상한. 첫 적발은 경고만
const evTier=()=>S.rooms[2]&&S.rooms[2].open?2:S.rooms[1]&&S.rooms[1].open?1:0,bigOn=()=>evTier()>=EVT.bigFrom;
const fineAmt=()=>{const t=evTier();return Math.round(Math.min(EVT.fineCap[t],Math.max(EVT.fineMin[t],avgDay()*EVT.fineDay/DAYK))/10000)*10000};
const repCut=f=>{const l=rlv(),w=l>=2?REP[l-1]-REP[l-2]:S.stars;return Math.min(starCut(f),Math.max(1,w))};
const firstCatch=k=>{S.warn=S.warn||{};if(!EVT.firstWarn||S.warn[k])return false;S.warn[k]=1;return true};
function billDay(){const earned=S.earned||0,base=S.monE==null?0:earned-S.monE;S.monE=earned;
  const rent=Math.round(rentOf()*costK),tax=Math.round(Math.max(0,base)*SPEND.tax*costK/1000)*1000,tot=rent+tax,paid=Math.min(S.money,tot);S.money-=paid;S.dues=(S.dues||0)+tot-paid;return {rent,tax,left:tot-paid}}
const actStaff=()=>S.staff.filter(x=>!x.temp&&!x.leave);
// 자리 비운 동안 지난 날짜만큼 제안 확률이 오르고, 비용도 지난 날짜(최대 8일)만큼 커져요. 창은 한 번만 떠요
function spendRoll(){const d=dayNo(),n=Math.max(1,Math.min(SPEND.stack,d-(S.sDay||d-1)));S.sDay=d;if(obOn()||S.sevt||S.mevt||Math.random()>=1-Math.pow(1-SPEND.ev,n))return;
  const ks=['conf','dinner','edu','decor','fix'].filter(k=>k==='conf'?skCan(actStaff().filter(y=>y.role==='doc')):k==='edu'?skCan(actStaff().filter(y=>y.role==='hyg'||y.role==='aide')):k==='decor'?bigOn()&&(S.decor||0)<SPEND.decorMax:k==='fix'?S.rooms.some(r=>r.open&&r.ch.slice(0,r.n).some(c=>!(c.broke>Date.now()))):k==='dinner'?actStaff().length>=2:true);
  if(!ks.length)return;// 20판 QA P4: 후보 없으면 이벤트 없음
  const k=pick(ks);const e={k,c:k==='fix'?evCost(k):evCost(k)*n};
  if(k==='fix'){const all=[];S.rooms.forEach((r,ri)=>{if(r.open)r.ch.slice(0,r.n).forEach((c,ci)=>{if(!(c.broke>Date.now()))all.push([ri,ci])})});[e.ri,e.ci]=pick(all)}
  S.sevt=e;spendShow()}
function spendShow(){const e=S.sevt;if(e&&e.k==='donate')S.sevt=null;// 13판에서 기부를 뺐어요(예전 저장 정리)
  if(S.sevt!==e)return;if(!e||tutOn()||S.pending||S.intro||S.mevt||!$('modal').hidden)return;const c=e.c,no=S.money<c;
  const T={conf:['학회 참가 안내','치과 학회가 열려요. 등록비를 내면 의사 한 명이 새 술기를 배워 와요.','의사(페이원장·부원장) 중 스킬이 가장 낮은 한 명 스킬 +1','등록하기','이번엔 넘기기'],
    dinner:['회식 제안','직원들이 요즘 고생했다며 회식을 하고 싶어 해요.','직원마다 '+Math.round(SPEND.dinner.mt*100)+'% 확률로 멘탈 +1, 갈등·서운함 풀림','회식하기','다음에'],
    edu:['직원 교육 프로그램','위생사·데스크 교육 과정에 자리가 났어요.','위생사·데스크 중 스킬이 가장 낮은 한 명 스킬 +1','보내기','이번엔 넘기기'],
    decor:['인테리어 공사 제안','대기실을 새로 꾸미면 환자들이 더 오래 기다려 줘요.','대기 인내심 +'+Math.round(SPEND.decorPer*100)+'% (지금 '+(S.decor||0)+'/'+SPEND.decorMax+'단계)','공사하기','다음에'],
    fix:['체어 고장','진료실 '+(e.ri+1)+' 체어 '+(e.ci+1)+ju((e.ci+1),'이','가')+' 고장 났어요.','바로 고치면 그대로예요. 미루면 '+SPEND.brokeDays+'일 동안 그 체어 진료 속도가 '+Math.round((1-SPEND.brokeX)*100)+'% 느려져요','바로 수리','미루기']}[e.k];
  sfx('alert');modal(`<h2>${T[0]}</h2><p>${T[1]}</p><p>비용 <b>${fmt(c)}</b> · ${T[2]}</p>${no?'<p class="muted">지금 돈이 모자라요.</p>':''}<div class="row">${B('syes',T[3],fmt(c),no)}${B('sno',T[4],'','','alt')}</div>`)}
function spendDo(yes){const e=S.sevt;S.sevt=null;closeModal();if(!e)return;
  if(!yes){if(e.k==='fix'){const c=S.rooms[e.ri]&&S.rooms[e.ri].ch[e.ci];if(c){c.broke=Date.now()+SPEND.brokeDays*DAY;toast('수리를 미뤘어요. '+SPEND.brokeDays+'일 동안 그 체어가 느려요')}}return}
  if(!spend(e.c)){S.sevt=null;return}
  const up=(pool,k)=>{const x=pool.filter(y=>sv(y,k)<5).sort((a,b)=>sv(a,k)-sv(b,k))[0];if(!x)return null;x.st=x.st||{hp:3,mt:3,sk:3,po:3};x.st[k]=sv(x,k)+1;return x};
  if(e.k==='conf'){const r=skUp(actStaff().filter(y=>y.role==='doc'));toast(r||'모두 최고 진료스킬이라 경험만 쌓았어요')}
  else if(e.k==='dinner'){let n=0;for(const y of [...actStaff(),...vicesA()]){y.grudge=0;y.sulk=null;if(Math.random()<SPEND.dinner.mt&&sv(y,'mt')<5){y.st=y.st||{hp:3,mt:3,sk:3,po:3};y.st.mt=sv(y,'mt')+1;n++}}toast('회식을 했어요'+(n?'. '+n+'명 멘탈 +1':''))}
  else if(e.k==='edu'){const r=skUp(actStaff().filter(y=>y.role==='hyg'||y.role==='aide'));toast(r||'모두 최고 진료스킬이라 경험만 쌓았어요')}
  else if(e.k==='decor'){S.decor=Math.min(SPEND.decorMax,(S.decor||0)+1);toast('대기실을 새로 꾸몄어요. 대기 인내심 +'+Math.round(SPEND.decorPer*100*S.decor)+'%')}
  else if(e.k==='fix'){const c=S.rooms[e.ri]&&S.rooms[e.ri].ch[e.ci];if(c)c.broke=0;toast('체어를 고쳤어요')}}
function mentShow(){const e=S.mevt;if(!e||tutOn()||S.pending||S.intro||!$('modal').hidden)return;const s=S.staff.find(x=>x.id===e.id);if(!s){S.mevt=null;return}
  const now=payOf(s);
  if(e.k==='quit')modal(`<h2>퇴사하겠다고 해요</h2><p>${ROLE[s.role].n} <b>${s.name}</b>(멘탈 ${sv(s,'mt')})${ju(s.name,'이','가')} 그만두겠다고 해요.${(S.owed||0)>0?' 밀린 월급도 마음에 걸린대요.':''}</p><p class="muted">지금 월급 ${fmt(now)}. 붙잡으면 월급이 ${Math.round((MENT.keep-1)*100)}% 올라 ${fmt(Math.round(now*MENT.keep/1000)*1000)}이 돼요.</p><div class="row">${B('mkeep:'+s.id,'월급 올려 붙잡기')}${B('mlet:'+s.id,'보내 주기','','','alt')}</div>`);
  else modal(`<h2>월급을 올려 달래요</h2><p>${ROLE[s.role].n} <b>${s.name}</b>(멘탈 ${sv(s,'mt')})${ju(s.name,'이','가')} 월급을 ${Math.round((MENT.ask-1)*100)}% 올려 달라고 해요.</p><p class="muted">지금 ${fmt(now)} → ${fmt(Math.round(now*MENT.ask/1000)*1000)}. 거절하면 ${MENT.grudgeDays}일 동안 이 직원의 퇴사 확률이 ${MENT.grudgeX}배가 돼요.</p><div class="row">${B('mraise:'+s.id,'올려 주기')}${B('mdeny:'+s.id,'거절하기','','','alt')}</div>`)}
// 18.0.8(S3): 아직 안 받은 방치 정산(카드·창)의 진료 수도 그날 진료로 합쳐요. 스냅샷에도 넣어 받을 때 두 번 세지 않게 해요
const pendOff=()=>{const x=typeof exS==='function'&&exS().off,o=x||S.pending;return {pat:o&&o.pat||0,miss:o&&o.miss||0,money:o&&o.money||0,card:!!x}};
const daySnap=d=>({d,earned:S.earned||0,served:S.served+pendOff().pat,missed:S.missed+pendOff().miss,stars:S.stars,lv:rlv(),g:S.repGain||0});
function daySettle(d){const a=S.ds,n=d-a.d,r={from:a.d,to:d-1,n,earned:(S.earned||0)-a.earned,served:S.served+pendOff().pat-a.served,missed:S.missed+pendOff().miss-a.missed,stars:S.stars-a.stars,lv:rlv()-(a.lv??rlv())};{const po=pendOff();r.offM=po.money;r.offCard=po.card}// 19판(H1): 아직 안 받은 방치 수입은 정산 창에 따로 알려요
  r.pen=Math.max(0,(S.repGain||0)-(a.g??S.repGain??0)-r.stars);// 산 만큼을 빼면 남는 게 벌점
  for(let k=a.d+1;k<=d;k++)if(k>1&&domOf(k)===1){{const t0=S.start+(k-1)*DAY;costK=S.halfFrom&&t0>=S.halfFrom&&t0<S.halfTo?.5:1;if(costK<1)r.half=1}const p=payDay();r.pay=(r.pay||0)+p.tot;r.paid=(r.paid||0)+p.paid;r.payN=p.n;r.payM=monOf(k);const b=billDay();costK=1;r.rent=(r.rent||0)+b.rent;r.tax=(r.tax||0)+b.tax;r.billUnpaid=(r.billUnpaid||0)+b.left}
  // 19판: 진료실3을 연 뒤엔 평판−17이 k보다 크면 하루 1단계씩 질환 레벨이 올라요(최대 12). 떠난 환자 요약
  if(S.rooms[2].open){if(!S.dlk)S.dlk=1;for(let k=0;k<n*SKL.kPerDay;k++)if(rlv()-SKL.kStart>S.dlk&&S.dlk<SKL.kMax)S.dlk++}
  if(S.leftDay){const L=(S.left||[]).slice(-S.leftDay),g={};L.forEach(x=>{const [t,l]=x.split(',')[0].split(':');const k=TR[t].n+' Lv'+l;g[k]=(g[k]||0)+1});r.left='떠난 환자 '+S.leftDay+'명: '+Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>k+' ×'+v).join(', ')+(Object.keys(g).length>3?'…':'');S.leftDay=0}
  S.ds=daySnap(d);S.lastDay=r;(S.dayLog=S.dayLog||[]).unshift(r);S.dayLog.length=Math.min(S.dayLog.length,7);
  S.dayShow=r;dayShowCheck()}
// 다른 창(휴직 등)이 떠 있거나 튜토리얼 중이면 정산 창은 그 창이 닫힌 뒤에 띄워요
function dayShowCheck(){const r=S.dayShow;if(!r||tutOn()||S.pending||S.intro||!$('modal').hidden)return;S.dayShow=null;sfx('coin');const e=day1(r);modal((e?day1HTML(r):dayHTML(r))+`<div class="row">${B('mclose',e?'내일로':'확인')}</div>`)}
// 22판 첫 정산 간단판(새 게임 1일차만): 오늘 번 돈·진료 수 2줄 + [내일로]. 옛 저장(S.ul 없음·all·spd 열림)은 늘 보통 창
const day1=r=>r.from===1&&r.n===1&&!!S.ul&&!S.ul.all&&!S.ul.spd;
const day1HTML=r=>`<h2>1일차 정산</h2><div class="big">${fmt(r.earned)}</div><p>오늘 진료한 환자 ${r.served.toLocaleString('ko-KR')}명</p>${r.offM>0?`<p class="muted">＋ 자리 비운 사이 수입 <b>${fmt(r.offM)}</b>은 따로 받아요</p>`:''}`;
const dayHTML=r=>`<h2>${r.n>1?r.from+'~'+r.to+'일차 정산 ('+r.n+'일 합산)':r.from+'일차 정산'}</h2>${r.n>1?'<p class="muted">나가 있던 동안 '+r.n+'일이 지났어요. 그동안의 진료를 모두 합쳤어요.</p>':''}<div class="big">${fmt(r.earned)}</div>${r.offM>0?`<p class="muted">＋ 자리 비운 사이 수입 <b>${fmt(r.offM)}</b>은 ${r.offCard?'아래 「자리 비운 사이」 카드':'「다시 오셨네요」 창'}에서 받아요</p>`:''}<ul><li>진료한 환자 ${r.served.toLocaleString('ko-KR')}명</li>${r.left?'<li>'+r.left+' <small class="muted">(스킬이 모자라 못 받은 환자)</small></li>':''}<li>놓친 환자 ${r.missed.toLocaleString('ko-KR')}명</li>${r.lv>0?'<li>평판 Lv +'+r.lv+'</li>':''}${(r.pen??Math.max(0,-r.stars))>0?'<li>평판 벌점 ★'+(r.pen??-r.stars)+'</li>':''}${r.pay!=null?`${r.half?'<li class="muted">방치 상한을 넘긴 동안의 월급·임대료·세금은 반값만 냈어요</li>':''}<li><b>${r.payM}월 1일 월급 정산</b>: 직원 ${r.payN}명 ${fmt(r.pay)}${r.paid<r.pay?' · 돈이 모자라 '+fmt(r.pay-r.paid)+'은 밀린 월급으로 남았어요':''}</li>`:''}${r.rent!=null?`<li><b>고정 지출</b>: 임대료·관리비 ${fmt(r.rent)} · 세금(지난달 수입의 ${Math.round(SPEND.tax*100)}%) ${fmt(r.tax)}${r.billUnpaid?' · '+fmt(r.billUnpaid)+'은 밀렸어요':''}</li>`:''}${(S.dues||0)>0?`<li>밀린 임대료·세금 ${fmt(S.dues)}(밀린 월급 다음으로 갚아요)</li>`:''}${(S.owed||0)>0?`<li>밀린 월급 ${fmt(S.owed)}(들어오는 돈에서 먼저 갚아요)</li>`:''}</ul>`;
function tick(dt){
  if(typeof trainTick==='function')trainTick();if(typeof e2Tick==='function')e2Tick(dt);if(typeof feelTick==='function')feelTick(dt);
  if(S.resetNote&&!S.intro)S.resetNote=false;
  // 19판(테스터): 평판이 저절로 오르는 줄 알아서, 처음 살 수 있게 되면 한 번 알려 줘요
  if(!S.repHint&&!S.intro&&!obOn()&&ulOn('rep')&&repCost()>0&&S.money>=repCost()){S.repHint=1;toast('평판은 저절로 오르지 않아요. 위쪽 평판 버튼을 눌러 올려요')}
  hygFix();roomAuto();
  if(!S.unl)S.unl=Object.keys(TR).filter(unl);
  for(const t in TR)if(!S.unl.includes(t)&&unl(t)){S.unl.push(t);sfx('up');toast(TR[t].n+' 진료가 열렸어요');save()}
  const d=dayNo();if(!S.ds)S.ds=daySnap(d);else if(S.ds.d<d)daySettle(d);jobTick();if(S.appDay!==d){S.appDay=d;S.vcand=null;if(!tutOn()&&!newbie()&&!(Math.random()<LEAVE.chance&&startLeave()))polRoll();if(!newbie()){mentRoll();spendRoll()}if(!tutOn())aideRoll()}
  leaveCheck();growCheck();dayShowCheck();mentShow();spendShow();aideShow();consCheck();
  if((S.owed||0)>0&&S.money>0){const x=Math.min(S.owed,S.money);S.owed-=x;S.money-=x;if(!S.owed)toast('밀린 월급을 다 갚았어요')}
  else if((S.dues||0)>0&&S.money>0){const x=Math.min(S.dues,S.money);S.dues-=x;S.money-=x;if(!S.dues)toast('밀린 임대료·세금을 다 냈어요')}
  if(S.queue.length)fixQueue();
  if(S.bad>0){S.badT=(S.badT||0)+dt*(1+stV('bad'));while(S.badT>=BAD.sec&&S.bad>0){S.bad=Math.max(0,S.bad-1);S.badT-=BAD.sec}}else S.badT=0;
  if(S.promo&&!S.promo.told&&Date.now()>=S.promo.until){S.promo.told=1;if(PROMO[S.promo.k])toast(PROMO[S.promo.k].n+ju(PROMO[S.promo.k].n,'이','가')+' 끝났어요')}
  {S.arrT-=dt;if(S.arrT<=0){spawn();S.arrT=arrival()*(.7+Math.random()*.6)}}
  if(!tutOn()){const cm=calm();for(const q of S.queue){if(emgHold(q))continue;q.pat-=dt*cm/(q.hard?1+stV('wait'):1)}}
  const gone=S.queue.filter(q=>q.pat<=0);
  if(gone.length){S.queue=S.queue.filter(q=>q.pat>0);const hd=gone.filter(q=>q.hard);gone.forEach(q=>{S.missed++;if(!q.hard)S.stars=Math.max(0,S.stars-1);else{if(!(nmIn(0,'n8')&&Math.random()<.2))S.bad=Math.min(BAD.max,(S.bad||0)+BAD.leave);leftAdd(q)}});sfx('miss');toast(hd.length===gone.length?'받을 수 없는 질환이라 다른 치과로 갔어요. 나쁜 소문이 퍼져요':'기다리다 지친 환자가 돌아갔어요')}
  const usedAll=new Set();
  S.rooms.forEach((r,ri)=>{
    if(!r.open)return;
    const staffed=roomStaff(ri).length>0,plan=crewPlan(ri);
    r.ch.forEach((c,ci)=>{
      if(ci>=r.n)return;
      if(!c.p){
        if(!staffed||tutOn())return;
        const p=S.queue.find(q=>fits(ri,ci,q)&&!emgHold(q)&&!(drag&&drag.id===q.id)&&sel!==q.id);
        if(p){c.wait+=dt;if(c.wait>=assignDelay())seat(ri,ci,p)}else c.wait=0;
        return;
      }
      const pl=plan[ci]||{};c.who=pl.who||null;c.hold=pl.wait||null;if(pl.who)usedAll.add(pl.who);if(pl.who2)usedAll.add(pl.who2);
      if(c.walk>0){c.walk-=dt;return}// 18판 QA B1: 체어에 도착할 때까지 진료 시작 안 함
      // 9.3판+9.5판: 진료실에 의사·위생사가 아무도 없거나, 지금 단계의 담당이 없으면 막대가 멈추고
      // 앉은 환자는 대기실처럼 기다림 게이지가 줄어요. 다 되면 대기실과 같이 돌아가요(평판 ★1 하락)
      if(pl.bk){const bk=pl.bk;c.carry=0;if(!tutOn()){c.p.waited+=dt*calm(ri);if(c.p.waited>=c.p.max){c.p=null;c.s=0;c.t=0;c.u=0;c.wait=0;S.missed++;S.stars=Math.max(0,S.stars-1);sfx('miss');toast((x=>x+ju(x,'이','가'))(bk==='all'?'직원':RSN[bk])+' 없는 체어에서 기다리던 환자가 돌아갔어요')}}return}
      // 11판: 담당이 다른 체어를 보고 있으면 막대만 멈추고 기다려요(게이지는 줄지 않음)
      if(pl.wait){c.carry=0;return}
      // 한 단계가 끝나면 다음 단계 담당은 다음 순간에 다시 정해요(남은 시간은 넘겨줌)
      const sp=pl.sp*(c.fx>0?EX2.sp.x:1),d=stepDur(c),need=(1-c.t)*d/sp,left=dt+(c.carry||0);c.carry=0;
      if(left>=need&&c.s===4&&c.p.cx&&!c.p.cx.card){c.t=.99;return}// 상담 창에서 고르는 중이면 상담 단계 끝에서 기다려요
      if(left>=need){const role0=pl.role;next(ri,ci);if(c.p)c.carry=Math.min(.5,left-need)}else c.t+=left*sp/d;
    });
  });
  // 수납: 한 번에 한 명. 코디네이터가 없으면 지금 쉬는 위생사가 반 속도로 봐요
  if(S.pay&&S.pay.length){const x=S.pay[0],dk=deskP(),hy=dk?null:S.staff.find(s=>act1(s)&&(s.role==='hyg'||s.role==='aide')&&!usedAll.has(s.id));
    const sp=dk?payX(dk):hy?PAYQ.hyg:0;S.payBy=dk?'desk':hy?hy.id:null;
    if(sp>0){x.t+=dt*sp/PAYQ.d;if(x.t>=1){S.pay.shift();paid(x)}}}
}
// ---------- 12판 간호조무사 위생사 업무 적발 ----------
// 스위치 켠 진료실마다 하루 한 번(자리 비운 날 수만큼 겹침, 최대 8일). 영업은 계속돼요
function aideRoll(){if(!bigOn()){S.aDay=dayNo();return}const d=dayNo(),n=Math.max(1,Math.min(SPEND.stack,d-(S.aDay||d-1)));S.aDay=d;S.rooms.forEach((r,ri)=>{if(r.sw&&Math.random()<1-Math.pow(1-AIDE.catch,n))aideCatch(ri)})}
function aideCatch(ri){const r=S.rooms[ri],warn=firstCatch('aide'),gone=warn?[]:S.staff.filter(s=>s.role==='aide'&&s.room===ri),ids=gone.map(s=>s.id);
  S.staff=S.staff.filter(s=>!ids.includes(s.id)&&!ids.includes(s.temp));r.sw=0;
  const fine=warn?0:fineAmt(),paid=Math.min(S.money,fine),lost=warn?0:repCut(AIDE.cut);
  S.money-=paid;S.stars=Math.max(0,S.stars-lost);S.aevt={ri,n:gone.length,fine:paid,lost,warn};sfx('miss');save();aideShow()}
function aideShow(){const e=S.aevt;if(!e||tutOn()||S.pending||S.intro||!$('modal').hidden)return;S.aevt=null;
  modal(`<h2>무면허 업무가 적발됐어요</h2><p>진료실 ${e.ri+1}에서 간호조무사가 치과위생사 업무를 하다 보건소 점검에 걸렸어요.</p><ul>${e.warn?'<li><b>첫 적발이라 경고만 받았어요.</b> 다음부터는 벌금과 평판 하락이 있어요</li>':''}${e.n?'<li>간호조무사 '+e.n+'명이 그만뒀어요</li>':''}<li>'치과위생사 업무 맡기기'가 꺼졌어요</li>${e.warn?'':'<li>벌금 '+fmt(e.fine)+'</li><li>평판 ★'+e.lost+' 하락</li>'}</ul><p class="muted">진료는 계속돼요. 위생사를 채용해 빈자리를 채워 주세요.</p><div class="row">${B('mclose','확인')}</div>`)}
// ---------- 부원장 ----------
function viceHTML(){
  const vs=vicesA(),can=rlv()>=VICE.rl;
  const list=vs.map(v=>`<div class="staff"><div><span class="tag doc">부원장</span> <span class="nm">${v.name}</span> <span class="muted">Lv ${v.lv} · 자동 운영 +${viceH(v)}시간${vsulk(v)?' · 갈등으로 효과 -'+Math.round(vsulk(v)*100)+'%':''}</span>${pips(v)}</div><div></div><div class="row" style="grid-column:1/-1">${B('out:'+v.id,'내보내기','해고·권고사직',tutOn(),'ghost')}${B('vlv:'+v.id,'부원장 레벨업',v.lv>=VICE.max?'최고 레벨':'자동 운영 +2시간 · '+fmt(viceCost(v)),v.lv>=VICE.max||S.money<viceCost(v),'',0)}</div></div>`).join('');
  const sum=vs.length?`<p class="muted">지금 자리를 비우면 ${offTxt()}까지 병원이 자동으로 돌아가요(최대 12시간). 진료 속도 +${Math.round((viceSpd()-1)*100)}%, 직원 사내 정치 확률 ×${polGuard().toFixed(2)}.</p>`:'';
  let hire='';
  if(vs.length<VICE.num){const c=vcand(),hc=hireViceCost();
    hire=can?`<div class="staff"><div><span class="tag doc">후보</span> <span class="nm">${c.name}</span> <span class="muted">영입하면 자동 운영 +${viceH(c)}시간</span>${pips(c)}</div>${B('vhire','부원장 영입',fmt(hc),S.money<hc)}</div>`:`<p class="muted">부원장은 평판 Lv ${VICE.rl}부터 영입할 수 있어요.</p>`}
  return list+sum+hire+`<p class="muted">부원장 스탯: 체력은 자동 운영 시간, 손재주는 전체 진료 속도, 정치력은 직원들의 사내 정치를 눌러요. 부원장끼리는 정치력이 높을수록 서로 부딪쳐요(최대 ${VICE.num}명).</p>`;
}

// ---------- 육아휴직 ----------
const tenure=s=>Math.max(0,Math.floor((Date.now()-(s.hired||s.since||Date.now()))/DAY));
// 근속 성장: 근속 일수가 GROW.every의 배수가 될 때마다 5 아래인 스탯 하나가 1 올라요(휴직 중엔 멈춤)
function growCheck(){const ks=['hp','mt','sk','po'];for(const s of [...S.staff.filter(x=>!x.temp),...vicesA()]){if(s.leave)continue;
  const n=Math.floor(tenure(s)/GROW.every);if(s.gn==null){s.gn=n;continue}
  while(s.gn<n){s.gn++;if(!s.st)s.st={hp:3,mt:3,sk:3,po:3};const lo=ks.filter(k=>sv(s,k)<5);if(!lo.length)break;const k=pick(lo);s.st[k]=sv(s,k)+1;toast(s.name+' 근속 '+(s.gn*GROW.every)+'일: '+STAT[k]+' +1')}}}
function worth(s){const t=tenure(s);if(s.lv>=5||t>=10||sv(s,'sk')>=5)return {g:'핵심 인력',c:'#1e7a6e',d:'오래 일했거나 실력이 좋아요. 복귀를 기다리는 게 나아요.'};if(s.lv<=2&&t<3&&sv(s,'sk')<=3)return {g:'대체 가능',c:'#a02a2a',d:'근속이 짧고 레벨이 낮아요. 같은 수준의 지원자를 쉽게 구할 수 있어요.'};return {g:'보통',c:'#8a6a1a',d:'꼭 필요하진 않지만 손발은 맞아요.'}}
const tempCost=s=>Math.round(cost.hire({role:s.role,lv:Math.max(1,s.lv-1)})*1.5);
// 9.7판 초반 보호(사용자 요청): 진료실 1에 체어 3개가 들어올 때까지는 퇴사·월급 인상 요구·선택 지출·육아휴직·사내 정치 이벤트가 안 생겨요
const newbie=()=>S.rooms[0].n<3;
function startLeave(force){
  if(S.staff.some(s=>s.leave))return false;
  const pool=S.staff.filter(s=>!s.temp&&!s.leave);
  if(!force&&staffN()<LEAVE.minStaff)return false;if(!pool.length)return false;
  const s=pick(pool);s.leave={until:Date.now()+LEAVE.days*DAY,room:s.room,cover:null,asked:false,due:false};
  s.room=s.role==='desk'?-1:s.room;sfx('alert');save();leaveCheck();return s;
}
function leaveModalOpen(){return !$('modal').hidden}
// 사내 정치: 정치력 4 이상 직원이 많을수록 하루마다 갈등이 날 확률이 커짐
const POL={per:.06*DAYK,max:perDay(.45),days:days(1)};
function polRoll(force){
  if(S.pol)return false;const pool=S.staff.filter(s=>!s.temp&&act1(s));if(pool.length<2&&force!=='vice')return vpolRoll(false);
  const ch=Math.min(POL.max,pool.reduce((m,s)=>m+Math.max(0,sv(s,'po')-3)*POL.per,0))*polGuard();
  if(force!=='staff'&&(force==='vice'||Math.random()>=ch))return vpolRoll(force==='vice');
  const hi=pool.filter(s=>sv(s,'po')>=4);const a=hi.length?hi.sort((x,y)=>sv(y,'po')-sv(x,'po'))[0]:pick(pool);
  const b=pool.filter(s=>s.id!==a.id).sort((x,y)=>sv(x,'mt')-sv(y,'mt'))[0];
  S.pol={a:a.id,b:b.id};sfx('alert');save();leaveCheck();return true;
}
// 부원장끼리의 갈등: 부원장 정치력 리스크는 부원장 사이에서만 생김
function vpolRoll(force){
  if(S.pol)return false;const vs=vicesA();if(vs.length<2)return false;
  const ch=Math.min(POL.max,vs.reduce((m,v)=>m+Math.max(0,sv(v,'po')-3)*VICE.per,0));
  if(!force&&Math.random()>=ch)return false;
  const a=[...vs].sort((x,y)=>sv(y,'po')-sv(x,'po'))[0],b=vs.filter(v=>v.id!==a.id).sort((x,y)=>sv(x,'mt')-sv(y,'mt'))[0];
  S.pol={a:a.id,b:b.id,v:1};sfx('alert');save();leaveCheck();return true;
}
const polWho=id=>(S.pol&&S.pol.v?vicesA():S.staff).find(s=>s.id===id);
const polPen=b=>.1*(6-sv(b,'mt'));
const polCost=a=>S.pol&&S.pol.v?300000:Math.round(ROLE[a.role].hire*.5);
const rn=x=>S.pol&&S.pol.v?'부원장':ROLE[x.role].n;
function polEnd(med){
  const P=S.pol;if(!P)return;const a=polWho(P.a),b=polWho(P.b);
  if(med&&a){if(!spend(polCost(a)))return;toast('중재해서 갈등을 정리했어요')}
  else if(b){b.sulk={until:Date.now()+POL.days*DAY,pen:polPen(b)};toast(b.name+(P.v?'의 부원장 효과가 '+POL.days+'일 동안 ':'이 '+POL.days+'일 동안 진료 속도가 ')+Math.round(polPen(b)*100)+'% 줄어요')}
  S.pol=null;closeModal();save();tab&&renderSheet();leaveCheck();
}
function leaveCheck(){
  if(S.intro||S.pending||leaveModalOpen()||tutOn())return;
  const now=Date.now();
  if(S.pol){const V=S.pol.v,a=polWho(S.pol.a),b=polWho(S.pol.b);
    if(!a||!b||a.leave||b.leave){S.pol=null}else{const c=polCost(a);
    modal(`<h2>${V?'부원장끼리 갈등':'사내 정치'}</h2><p>${rn(a)} <b>${a.name}</b>(정치력 ${sv(a,'po')})${ju(a.name,'이','가')} ${rn(b)} <b>${b.name}</b>${ju(b.name,'과','와')} 갈등을 만들었어요.</p><p class="muted">${V?'부원장의 정치력은 직원들의 사내 정치를 눌러 주지만, 부원장끼리는 서로 부딪쳐요.':'정치력이 높은 직원은 환자 상담으로 수익을 올리지만, 사내 갈등도 자주 만들어요.'} 멘탈이 높을수록 덜 흔들려요.</p><div class="row">${B('polleave','그냥 두기',b.name+(V?' 하루 효과 -':' 하루 속도 -')+Math.round(polPen(b)*100)+'%',false,'ghost')}${B('polmed','중재하기',fmt(c),S.money<c)}</div>`);return}}
  const ask=S.staff.find(s=>s.leave&&!s.leave.asked);
  if(ask){const s=ask,w=worth(s),c=tempCost(s);
    modal(`<h2>육아휴직 신청</h2><p>${ROLE[s.role].n} <b>${s.name}</b>${ju(s.name,'이','가')} 육아휴직을 신청했어요. 육아휴직은 법으로 보장돼서 거부할 수 없어요. ${LEAVE.days}일(${hm(LEAVE.days*DAY)}) 뒤 복귀해요.</p><p>근속 ${tenure(s)}일 · Lv ${s.lv} · <b style="color:${w.c}">${w.g}</b><br><small class="muted">${w.d}</small></p><p>휴직하는 동안 빈자리를 어떻게 할까요?</p><div class="row">${B('lvsolo:'+s.id,'남은 직원으로 버티기','비용 없음 · 그 자리가 빔',false,'ghost')}${B('lvtemp:'+s.id,'대체 인력 쓰기','Lv '+Math.max(1,s.lv-1)+' · '+fmt(c),S.money<c)}</div>`);return}
  const back=S.staff.find(s=>s.leave&&s.leave.asked&&now>=s.leave.until);
  if(back){const s=back,w=worth(s);
    modal(`<h2>육아휴직 종료</h2><p>${ROLE[s.role].n} <b>${s.name}</b>의 육아휴직이 끝났어요.</p><p>근속 ${tenure(s)}일(휴직 기간 포함) · Lv ${s.lv} · <b style="color:${w.c}">${w.g}</b><br><small class="muted">${w.d}</small></p><p class="muted">휴직을 이유로 해고하는 건 위법이에요(남녀고용평등법 제19조 제3항). 들키면 벌금과 평판 하락이 있어요. 병원 문을 닫지는 않아요.</p><div class="row">${B('lvfire:'+s.id,'해고하기','들킬 확률 '+Math.round(LEAVE.catch*100)+'%',false,'ghost')}${B('lvback:'+s.id,'복귀시키기','원래 자리로')}</div>`)}
}
function leaveCover(id,temp){
  const s=S.staff.find(x=>x.id===id);if(!s||!s.leave)return;
  if(temp){const c=tempCost(s);if(!spend(c))return;const t={id:++S.seq,role:s.role,lv:Math.max(1,s.lv-1),name:pick(SUR)+pick(GIV),room:s.leave.room,temp:s.id,hired:Date.now(),st:{hp:3,mt:3,sk:Math.max(1,sv(s,'sk')-1),po:2}};S.staff.push(t);s.leave.cover=t.id;toast('대체 인력 '+t.name+ju(t.name,'이','가')+' '+s.name+' 자리를 맡아요')}
  else toast(s.name+'의 자리가 비어요. 남은 직원들이 버텨요');
  s.leave.asked=true;closeModal();save();renderSheet&&tab&&renderSheet();leaveCheck();
}
function leaveEnd(id,fire){
  const s=S.staff.find(x=>x.id===id);if(!s||!s.leave)return;
  S.staff=S.staff.filter(x=>x.temp!==s.id);
  const room=s.leave.room;delete s.leave;closeModal();
  if(fire){S.staff=S.staff.filter(x=>x.id!==s.id);
    if(bigOn()&&Math.random()<LEAVE.catch){const warn=firstCatch('leave'),fine=warn?0:fineAmt(),paid=Math.min(S.money,fine),lost=warn?0:repCut(.1);S.money-=paid;S.stars=Math.max(0,S.stars-lost);sfx('miss');
      modal(`<h2>부당해고가 적발됐어요</h2><p>${s.name}의 신고로 근로감독을 받았어요.</p><ul>${warn?'<li><b>첫 적발이라 경고만 받았어요.</b> 다음부터는 벌금과 평판 하락이 있어요</li>':'<li>벌금 '+fmt(paid)+'</li><li>평판 ★'+lost+' 하락</li>'}</ul><p class="muted">실제 법(제37조 제2항 3호)은 3년 이하 징역 또는 3천만원 이하 벌금이에요. 게임에서는 벌금과 평판만 잃고 진료는 계속돼요.</p><div class="row">${B('mclose','확인')}</div>`)}
    else toast(s.name+ju(s.name,'을','를')+' 해고했어요. 이번엔 조용히 넘어갔어요')}
  else{const taken=s.role!=='desk'&&room>=0&&roomFull(room,s.role,s.id);s.room=s.role==='desk'?-1:taken?-1:room;sfx('up');toast(s.name+ju(s.name,'이','가')+' 복귀했어요'+(s.room>=0?' (진료실 '+(s.room+1)+')':s.role==='desk'?'':' (대기 중)'))}
  save();tab&&renderSheet();
}
function offline(sec,t0){
  let cap=0,feeRate=0;
  S.rooms.forEach((r,i)=>{const x=roomCap(i);if(x){cap+=x.rate;feeRate+=x.rate*x.fee}});
  const pc=payCap();if(cap>pc){feeRate*=pc/cap;cap=pc}
  if(!cap)return null;const gs=sec*BOOST.base;// 22판: 방치도 기본 속도(×1.5)만큼. 2배속·손맛(탭)은 넣지 않아요
  // 9.6판: 자리를 비운 동안 홍보가 켜져 있던 시간만큼만 유입이 늘어요
  const st=t0==null?Date.now()-sec*1000:t0,pr=S.promo&&PROMO[S.promo.k],on=pr?Math.max(0,Math.min(S.promo.until,st+sec*1000)-Math.max(st,S.promo.from||st))/1000:0;
  const lam0=.9*Math.min(1/LOAD.min,(1/arrival(true,true))*(1+(pr?pr.x*promoN(S.promo)*on/sec:0)));// 14판: 홍보를 곱한 뒤 2.5초 하한(켜 둘 때와 같게)
  // 15판: 못 받는 질환 비율 L만큼은 떠나며 나쁜 소문이 쌓이고 60초마다 1씩 빠져요 → 그 평형값 b로 유입·진료비를 줄여요(켜 둘 때의 S.bad는 여기 안 씀)
  const L=lockShare(),g=lam0*L,b=Math.min(BAD.max,BAD.sec*g/(1+BAD.sec*BAD.arr*g)),lam=lam0*(1-BAD.arr*b),ok=Math.min(lam*(1-L),cap),served=Math.floor(ok*gs),m0=served*feeRate/cap*stamina()*consOff();
  return {money:Math.round(m0*(1-BAD.fee*b)),pat:served,miss:Math.floor((lam-ok)*gs),lock:Math.floor(lam*L*gs),bad:b,badLoss:Math.round(m0*BAD.fee*b)};
}
function settle(ms){
  // 1분 미만은 정산 창 없이 그 시간만큼 바로 돌려요(30~60초 멈춤이 사라지지 않게)
  if(ms<60000){if(!S.pending&&!S.intro)for(let t=ms/1000;t>0;t-=.25)tick(Math.min(.25,t)*gameX());return}
  const capMs=offH()*3600000,res=offline(Math.min(ms,capMs)/1000,Date.now()-ms);
  if(ms>capMs){S.halfFrom=Date.now()-ms+capMs;S.halfTo=Date.now()}// 상한 넘긴 뒤~돌아온 때 사이에 시작한 날의 고정비는 반만
  S.queue=[];
  if(res){S.bad=res.bad;S.badT=0}
  if(!res||!res.pat)return;
  const p=S.pending||{money:0,pat:0,miss:0,away:0,capped:false};
  p.money+=res.money;p.pat+=res.pat;p.miss+=res.miss;p.lock=(p.lock||0)+res.lock;p.badLoss=(p.badLoss||0)+res.badLoss;p.bad=res.bad;p.away+=ms;if(typeof clinicScore==='function'){if(p.sc0==null)p.sc0=S.scoreSeen;p.sc1=clinicScore()}p.capped=p.capped||ms>capMs;
  // 18판: #extra가 보이면 창 대신 방치 정산 카드로(게임은 안 멈춰요)
  if(exOn()){offCard(p);S.pending=null}else{S.pending=p;showSettle()}
}
function claim(){const p=S.pending;if(!p)return;S.money+=p.money;S.earned=(S.earned||0)+p.money;S.served+=p.pat;S.missed+=p.miss;S.pending=null;closeModal();sfx('coin');fx.push({x:LW/2,y:Y.wait+20,s:'+'+fmt(p.money),t:0});save()}

// 19판 학회·교육(기획 4-2③): 최근 못 받아 떠난 환자에게 가장 많이 모자랐던 질환 스킬을 그 직종에서 가장 낮은 사람에게 +1. 떠난 환자가 없으면 가장 낮은 스킬
function skUp(list){list=list.filter(s=>s.tk);if(!list.length)return '';const cnt={};(S.left||[]).slice(-20).forEach(x=>x.split(',').forEach(y=>{const t=y.split(':')[0];cnt[t]=(cnt[t]||0)+1}));
  let best=null;list.forEach(s=>{const ro=s.role==='doc'?'doc':'hyg';Object.keys(TR).filter(t=>unl(t)&&skRoles(t).includes(ro)&&skL(s,t)<SKL.max).forEach(t=>{const sc=(cnt[t]||0)*100-skL(s,t);if(!best||sc>best.sc)best={s,t,sc}})});
  if(!best)return '';const {s,t}=best;s.tk[t]=skL(s,t)+1;return s.name+' '+TR[t].n+' 진료스킬 Lv'+s.tk[t]+(skL(s,t)===1?'(새로 배움)':'')}
// 19판(기획 5): 페이원장이 빠져 위생사(+조무사)가 상한을 넘으면 최근에 들어온 사람부터 대기로 돌려요(해고 아님)
function hygFix(){S.rooms.forEach((r,ri)=>{if(!r.open)return;const hs=S.staff.filter(s=>s.room===ri&&grp(s.role)==='hyg');const over=hs.length-roleCap(ri,'hyg');if(over<=0)return;
  hs.slice(-over).forEach(s=>{s.room=-1});toast('진료실 '+(ri+1)+'에 페이원장이 줄어 위생사 '+over+'명이 대기로 돌아갔어요(페이원장 1명당 위생사 2명)')})}
// 19판(테스터): 올릴 진료스킬이 없는 직원뿐이면 학회·교육 제안을 띄우지 않아요(최고 레벨에 비싼 돈을 쓰지 않게)
const skCan=list=>list.some(s=>s.tk&&Object.keys(TR).some(t=>unl(t)&&skRoles(t).includes(s.role==='doc'?'doc':'hyg')&&skL(s,t)<SKL.max));
// 19판(원장님 결정): 평판 레벨이 ROOM_LV(SKL.roomLv)에 닿으면 진료실이 저절로 열려요. 진료실3이 열리면 질환 레벨 상승 시작
const roomNext=lv=>{for(let i=1;i<S.rooms.length;i++)if(!S.rooms[i].open)return ROOM_LV[i]<=lv?i:0;return 0};
function roomAuto(){for(let i=1;i<S.rooms.length;i++){const r=S.rooms[i];if(r.open)continue;if(!S.rooms[i-1].open||rlv()<ROOM_LV[i])break;
  r.open=true;if(i===2&&!S.dlk)S.dlk=1;if(i===NAMEDX.room){const fr=nmFree();if(fr.length){S.apps=S.apps||[];S.apps.push(nmApp(pick(fr)));S.appSeen=false;setTimeout(()=>toast('진료실 '+(i+1)+' 개원 축하! 특별한 지원자(★)가 왔어요. 직원 메뉴에서 볼 수 있어요'),1500)}}sfx('up');toast('평판 Lv '+ROOM_LV[i]+' 달성! 진료실 '+(i+1)+ju(i+1,'이','가')+' 열렸어요. 진료실을 눌러 직원을 배치해 주세요');if(i===1&&!S.tut&&typeof tip==='function'){closeSheet();tip('r2');tutUI()}save()}}
