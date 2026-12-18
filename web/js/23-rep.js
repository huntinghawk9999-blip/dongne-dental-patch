// 25.0.0 평판 경험치 · 웨이브(하루) · 보스 웨이브 · 치과 행사 (docs/rep-td-plan.md 0-2절 개정 2: 보스 평판 10마다 50번, 100·200 보스 → 진료실 2·3, 500 마지막 보스·엔딩). 수치는 01-data.js RX·WAVE·BOSS·EVENT_RX
// 저장: S.rx 누적 경험치, S.rxBank 보스를 못 깨 쌓아 둔 경험치, S.wave 오늘 웨이브, S.wst 금이빨 누계, S.wbox 받은 상자 수, S.boss={clr:[깬 보스 Lv], try:보스 웨이브 날}, S.end 엔딩 본 뒤 1
const bS=()=>{if(!S.boss||!Array.isArray(S.boss.clr))S.boss={clr:[],try:0};return S.boss};
const BOSSL=[];for(let l=BOSS.lv;l<=BOSS.max;l+=BOSS.lv)BOSSL.push(l);
const bossClr=lv=>bS().clr.includes(lv);
const bossKind=lv=>lv===BOSS.last?'last':BOSS.big[lv]?'big':'s';
// 그 보스에 실제로 나오는 빌런: 그림 없는 빌런은 VSUB로 대신, 겹치면 아직 안 나온 그림 있는 빌런(v1→v3→v6→v2)
function bossIds(lv){const o=[];for(const id0 of BOSS.vil[lv]||[]){let id=vilArtOK(id0)?id0:VSUB[id0];if(!VIL[id]||o.includes(id))id=VORD.find(x=>VIL[x]&&!o.includes(x));if(id)o.push(id)}return o}
const bossSub=lv=>(BOSS.vil[lv]||[]).some(id=>!VIL[id]);
const bossNext=()=>BOSSL.find(b=>!bossClr(b))||0;
// 닿았는데 아직 못 깬 보스 Lv(없으면 0)
const bossNow=()=>{const b=bossNext();return b&&rlv()>=b?b:0};
// 경험치가 멈추는 곳 = 아직 못 깬 다음 보스 Lv의 시작점
const rxCap=()=>{const b=bossNext();return b?XPREP[b-1]:Infinity};
// 그날 성공률 보정: 이 보스 전에 보스로 나온 수 n → -min(3%p×n, 9%p), 큰·마지막 보스 -5%p, 첫 보스 +10%p
// QA rev2 ①: 반복 횟수는 대신 나온 id가 아니라 기획 표(BOSS.vil)의 원래 빌런으로 셈
function bossMod(lv,id){const ix=bossIds(lv).indexOf(id),p=ix>=0&&(BOSS.vil[lv]||[])[ix]||id;let n=0;for(const b of BOSSL){if(b>=lv)break;if((BOSS.vil[b]||[]).includes(p))n++}
  return -Math.min(BOSS.rep*n,BOSS.repMax)-(bossKind(lv)!=='s'?BOSS.bigCut:0)+(lv===BOSSL[0]?BOSS.first:0)}
// 등장 시각표 [[하루 비율, 빌런]]: 1명 .3·.6, 2명은 둘째가 +5%, 4명(500)은 .2·.4·.6·.8에 둘씩(두 바퀴)
function bossPlan(ids){const a=[],n=ids.length;
  if(n<=2)ids.forEach((id,i)=>BOSS.at1.forEach(t=>a.push([t+i*BOSS.stag,id])));
  else BOSS.at4.forEach((t,j)=>[0,1].forEach(k=>a.push([t+k*BOSS.stag,ids[(j*2+k)%n]])));
  return a.sort((x,y)=>x[0]-y[0])}
const nShort=id=>{if(VIL[id].s)return VIL[id].s;const w=VIL[id].n.split(' ');return w[w.length-2]||w[0]};// 별명 가운데 낱말(흥정왕·사냥꾼·영포티·근육맨)
const jobTxt=V=>V.job.map(r=>r==='doc'?'의사':r==='desk'?'코디':ROLE[r].n).join('·');
const num=x=>Math.floor(x).toLocaleString('ko-KR');
// ── 평판 경험치
const tierAt=l=>{let t=0;TIERS.forEach((v,i)=>{if(l>=v)t=i});return t};
function rxOf(p){let x=0;const pr=promoOn(),px=pr&&PROMO[pr.k].rx||1;for(const t of trsOf(p)){const dl=(p.dl&&p.dl[t])||1;x+=RX.t[TR[t].tier]*(1+Math.min(RX.dlMax,RX.dl*Math.max(0,dl-1)))}
  return x*(p.type==='emg'?RX.emg:1)*(p.vreg?RX.reg:p.vw?RX.vil:1)*(1+vilReg().rep)*px}
// 오프라인 한 명 평균(지금 평판의 단계 비율 × 치료 개수)
const rxAvg=()=>{const sh=tierShare(),m=MULTI.max(tier()),e=1+(m>=2?MULTI.chance:0)+(m>=3?MULTI.chance**2:0);let x=0;sh.forEach((v,i)=>{x+=v/100*RX.t[i+1]});return x*e};
function rxAdd(n){if(!(n>0))return 0;const l0=rlv(),cap=rxCap();S.rx=S.rx||0;
  if(S.rx+n>cap){const room=Math.max(0,cap-S.rx);S.rx+=room;S.rxBank=(S.rxBank||0)+n-room}else S.rx+=n;
  const l1=rlv();if(l1>l0)rxUp(l0,l1);return n}
function rxGive(p){const n=rxOf(p),w=S.wave;if(w&&w.d===dayNo()){w.done++;w.rx+=n}rxAdd(n)}
function rxUp(l0,l1){feel(4,{snd:'up'});roomAuto();if(l1>=25&&typeof tip==='function')tip('rep5');const m0=MULTI.max(tierAt(l0)),m1=MULTI.max(tierAt(l1)),b=bossNow();
  toast(b===l1?'평판 Lv '+l1+'! 보스 웨이브가 기다려요 · 위 바의 「보스 도전」':m1>m0?`평판 Lv ${l1} · 이제 치료 ${m1}개 받는 환자도 와요`:'평판 레벨 업! 이제 Lv '+l1+ju(l1,'이에요','예요'))}
// HUD 한 줄: 다음 Lv까지 %, 보스에 막혀 있으면 쌓인 경험치
function rxHud(){const l=rlv(),x=S.rx||0;if(bossDay())return '보스!';if(bossNow())return '보스'+(S.rxBank>=1?' +'+num(S.rxBank):'');if(XPREP[l]==null)return '최고 레벨';
  return Math.floor((x-XPREP[l-1])/(XPREP[l]-XPREP[l-1])*100)+'%'}
// ── 웨이브(하루)
const waveBar=()=>(S.ng||0)>=10||!!(S.rooms[1]&&S.rooms[1].open)&&clinicScore()>=10000;// 옛 튜토리얼 목표(NG) 10개를 마친 때와 같게: 진료실 2 + 진료력 1만부터 금이빨 평가
const waveOn=()=>!obOn()&&!S.intro&&!tutOn();
// 오늘 처리량 추정(남은 하루만큼): 받을 수 있는 수와 올 수 중 작은 쪽
function waveEst(){const c=capRate()||0,a=1/arrival();return Math.max(1,Math.min(c,a)*DAY/1000*BOOST.base*(1-dayProg()))}
function waveStart(d){
  const w=S.wave={d,life:WAVE.life,est:1,goal:1,done:0,rx:0,ev:0,vl:{},vw:{},qf:0,on:waveBar()&&waveOn()?1:0};
  const e=waveEst();w.est=Math.max(1,Math.round(e*WAVE.s3full));w.goal=Math.max(1,Math.round(e*WAVE.goal));
  if(w.on){const sg=stageOf(rlv());S.wsn=S.wsn||{};S.wsn[sg]=(S.wsn[sg]||0)+1;w.n=S.wsn[sg]}
  if(typeof exS==='function'){const x=exS();if(x.day===d){const g=(x.goals||[]).find(g=>g.k==='serve');if(g&&!g.got&&w.on){g.n=w.goal;g.w=1}}}}
// 스테이지: 100레벨마다 5개(1~99 / 100~199 / 200~299 / 300~399 / 400~500)
const stageOf=l=>Math.min(5,Math.floor(l/100)+1);
const STAGE=['동네 치과','소문난 치과','큰 치과','동네 명소','동네 최고'];
// 인내심 칸 깎기(화면 볼 때 오늘 웨이브만). 떠난 손님 -1, 빌런 실패 -1~2, 과잉 진료 후기 -1
function lifeCut(n){const w=S.wave;if(!w||w.d!==dayNo()||!waveOn())return 0;const a=Math.min(n,w.life);w.life-=a;return a}
// 오늘 빌런 대응 기록: 금이빨 3개는 '그날 나온 빌런마다 1번 이상 막음'(문서 3-2). 한 번 실패해도 같은 빌런을 다시 막으면 괜찮아요
function vilDayMark(id,win){const w=S.wave;if(!w||w.d!==dayNo())return;w.vl=w.vl||{};w.vw=w.vw||{};(win?w.vw:w.vl)[id]=1}
const waveVF=w=>Object.keys(w.vl||{}).some(id=>!(w.vw||{})[id])||!!w.vf;
function waveTick(dt){const w=S.wave;if((S.rxNote||S.rxMigN)&&!S.intro&&!obOn()){const m=S.rxMigN;S.rxNote=0;S.rxMigN=0;toast((m?'평판 보스 '+m+'개는 이미 넘은 것으로 했어요 · ':'')+'평판은 이제 치료로 올라요 · 치료를 끝낼 때마다 평판 경험치가 쌓여요')}
  bossTick();if(!w||w.d!==dayNo())return;if(S.queue.length>=seats())w.qf+=dt}
// 하루 끝(daySettle): 치과 행사 보너스, 보스 실패 안내·다음 날 재도전, 금이빨 평가·상자
function waveEnd(r){const w=S.wave;if(!w)return;S.wave=null;
  if(w.ev){const b=Math.round(w.rx*EVENT_RX.x);if(b>0){rxAdd(b);r.evRx=b}}
  if(!w.on)return;const vf=waveVF(w);
  const g1=w.done>=w.goal,g2=g1&&w.life>=WAVE.s2,g3=g2&&w.done>=w.est&&w.life>=WAVE.s3&&!vf,st=g3?3:g2?2:g1?1:0;
  r.w={st,done:w.done,goal:w.goal,est:w.est,life:w.life,vf:vf?1:0};S.wst=(S.wst||0)+st;
  while((S.wbox||0)<Math.floor(S.wst/WAVE.box)){S.wbox=(S.wbox||0)+1;const g=bossClr(WAVE.gem2At)?WAVE.gem2:WAVE.gem;r.box=(r.box||0)+gemGive(g,'금이빨 상자')}
  const sg=stageOf(rlv());S.wsg=S.wsg||{};S.wsg[sg]=(S.wsg[sg]||0)+st;WAVE.stage.forEach(([n,g],i)=>{if(S.wsg[sg]>=n){const x=gemGive(g,'스테이지 '+sg+' 금이빨 '+n+'개','wsg'+sg+'_'+i);if(x)r.box=(r.box||0)+x}})}
// ── 보스 (26.0.0, docs/v26-overhaul-plan.md 3·4·11절)
// 보스 레벨에 닿으면 바로 등장(버튼·하루 기다림 없음). 오프라인 정산 중(S.pending)·화면을 안 볼 때는 안 와요.
// 보스 빌런이 체어에 앉으면 15초 막대: 연타 1번 +1%, 담당 직원 진료력(sk·그 질환 진료스킬)으로 15초에 20~50%. 다 채우면 그 빌런 막음.
// 못 채우면 불이익 없이 빌런이 돌아가고 30초 뒤 다시 와요. 같은 빌런 반복은 필요량 +10%(최대 +30%), 큰 보스 +15%. 여러 명이면 한 명씩 차례로.
// 저장: S.bz={lv,ids,i(지금 차례),at(다음에 올 수 있는 시각),ok}
const BFIGHT={sec:15,tap:.012,pow:[.2,.5],retry:30,rep:.05,repMax:.15,big:.1,bigLv:{100:.3},cut:.1};// bigLv: 그 레벨 큰 보스 몫 따로, cut: 못 채우고 돌아갈 때마다 다음 도전 체력 -.1(bigLv 레벨만, 최저 1+반복)
const bossDay=()=>!!(S.bz&&!S.bz.ok&&S.bz.lv===bossNow());// 보스 진행 중(옛 이름 그대로)
const bossArr=()=>bossDay()?(bossKind(S.bz.lv)==='s'?BOSS.arr:BOSS.bigArr):1;
const bossCame=()=>bossDay()&&vilAll().some(q=>q.vboss&&q.vs===1);
function bossNeed(lv,id){const ix=bossIds(lv).indexOf(id),p=ix>=0&&(BOSS.vil[lv]||[])[ix]||id;let n=0;for(const b of BOSSL){if(b>=lv)break;if((BOSS.vil[b]||[]).includes(p))n++}
  const big=bossKind(lv)!=='s'?(BFIGHT.bigLv[lv]??BFIGHT.big):0,cut=S.bz&&S.bz.lv===lv&&S.bz.cut||0;return 1+Math.min(BFIGHT.repMax,BFIGHT.rep*n)+Math.max(0,big-cut)}
// 담당 직원 진료력: 15초 동안 막대 20~50%. 스킬(sk 1~5)과 그 질환 진료스킬 등급(tk 0~5)을 반씩
function bossPow(c,p){const s=c&&c.who&&S.staff.find(x=>x.id===c.who);if(!s)return BFIGHT.pow[0];const t=VIL[p.vil]&&VIL[p.vil].tr||p.tr,a=(sv(s,'sk')-1)/4,b=Math.min(5,(s.tk&&s.tk[t])||0)/5;
  return BFIGHT.pow[0]+(BFIGHT.pow[1]-BFIGHT.pow[0])*Math.max(0,Math.min(1,a*.5+b*.5))}
function bossTick(){const l=bossNow();if(!l){if(S.bz&&!S.bz.ok)S.bz=null;return}
  if(!S.bz||S.bz.lv!==l){if(!waveOn()||!viewOn()||S.pending)return;let ids=bossIds(l);const R=BOSS.rounds&&BOSS.rounds[l];if(R&&ids.length===1)ids=Array(R).fill(ids[0]);S.bz={lv:l,ids,i:0,at:0,ok:0};bS().n=(bS().n||0)+1;sfx('alert');toast('보스 등장! '+ids.map(nShort).join('·')+' · 체어에 앉으면 15초 안에 막대를 채워요');save()}
  const z=S.bz;if(z.ok||!viewOn()||S.pending||Date.now()<z.at||bossCame())return;
  const id=z.ids[z.i];if(!id)return;
  if(S.queue.length>=seats()){const k=S.queue.map(q=>!q.vil&&q.type!=='emg').lastIndexOf(true);if(k<0)return;S.queue.splice(k,1)}// 대기실이 꽉 차도 보스는 와요
  vilSpawn({id,boss:1});if(z.ids.length>1&&z.ids.every(x=>x===id))setTimeout(()=>toast(nShort(id)+' '+(z.i+1)+'/'+z.ids.length),1200)}// 500 금쪽이 라운드
// 매 틱(vilTick): 체어에 앉은 보스 빌런 막대
function bossFight(rd){if(!bossDay())return;const z=S.bz;
  S.rooms.forEach((r,ri)=>r.ch.forEach((c,ci)=>{const p=c.p;if(!p||!p.vboss||p.vs!==1||ci>=r.n||c.walk>0||p.vlate>0)return;
    const f=p.bf||(p.bf={t:0,f:0,need:bossNeed(z.lv,p.vil)});f.t+=rd;f.f+=bossPow(c,p)/BFIGHT.sec*rd;
    if(f.f>=f.need)return bossBeat(p);
    if(f.t>=BFIGHT.sec){(z.fl=z.fl||{})[p.vil]=1;if(z.lv in BFIGHT.bigLv)z.cut=Math.round(((z.cut||0)+BFIGHT.cut)*100)/100;BSTAT.fail++;c.p=null;c.s=0;c.t=0;c.u=0;c.wait=0;c.who=null;c.carry=0;z.at=Date.now()+BFIGHT.retry*1000;sfx('miss');toast(nShort(p.vil)+ju(nShort(p.vil),'이','가')+' 버티고 돌아갔어요 · '+BFIGHT.retry+'초 뒤 다시 와요');save()}}))}
// 연타(chairTap): 막대 +1%
function bossTap(p){if(!p||!p.vboss||p.vs!==1||!bossDay())return false;const f=p.bf||(p.bf={t:0,f:0,need:bossNeed(S.bz.lv,p.vil)});f.f+=BFIGHT.tap;if(f.f>=f.need)bossBeat(p);return true}
const BSTAT={win:0,first:0,fail:0,left:0};// 26.0.0: 보스 막대 통계(저장 안 함, 봇·시험용)
function bossBeat(p){const v=vS(),id=p.vil;qAdd('vil');{const f0=p.bf;BSTAT.win++;if(f0)BSTAT.left+=Math.max(0,BFIGHT.sec-f0.t);if(!(S.bz&&S.bz.fl&&S.bz.fl[id]))BSTAT.first++}p.vs=0;p.vw=1;p.bf=null;
  if((v.gem[id]||0)<VILX.gemN){v.gem[id]=(v.gem[id]||0)+1;gemGive(VILX.gem,'빌런 대응: '+VIL[id].n)}
  feel(4,{snd:'coin'});vilDayMark(id,1);
  const go=()=>bossHit(id,1);if(typeof bossFxOK==='function'&&bossFxOK(id))bossKO(p,go);else go()}
function bossHit(id,win){if(!bossDay()||!win)return;const z=S.bz;if(z.ids[z.i]!==id)return;z.i++;z.at=0;if(z.i>=z.ids.length)bossWin();else save()}
function bossWin(){const B=S.bz,b=bS(),lv=B.lv,k=bossKind(lv),X=BOSS.big[lv]||{};B.ok=1;if(!b.clr.includes(lv))b.clr.push(lv);{const m=b.met||(b.met=vilMetB());for(const id of B.ids)if(!m.includes(id))m.push(id)}b.try=0;
  const g=gemGive(BOSS.gem[k],'보스 웨이브 Lv'+lv+' 첫 클리어','boss'+lv),bk=S.rxBank||0;S.rxBank=0;rxAdd(bk);if(X.room)roomAuto();
  const fin=()=>{feel(4,{snd:'up'});toast('보스 클리어! '+B.ids.map(nShort).join('·')+ju(nShort(B.ids[B.ids.length-1]),'을','를')+' 막았어요'+(g?' · 보석 +'+g:'')+(bk>=1?' · 쌓인 경험치 +'+num(bk):''))};
  const cm=typeof BOSSCUT!=='undefined'&&BOSSCUT[lv]&&BOSSCUT[lv].msg;/* 26.0.1 Lv40: 컷 뒤 원장 한마디 토스트(기획 boss-40-plan) */
  const fin2=()=>{fin();if(cm)setTimeout(()=>toast(cm),2200)};
  if(typeof bossCutPlay==='function')bossCutPlay(lv,fin2);else fin2();// 클리어 컷(BOSSCUT) 있으면 컷 1.5초 → 토스트
  if(k==='last'&&!S.end){S.end=1;setTimeout(endShow,1600)}save()}
// 500 마지막 보스 클리어: 엔딩 컷 1번(그 뒤에도 계속 운영)
function endShow(){modal(`<h2>동네 최고 치과!</h2><img class="endimg" src="assets/v2/intro/ending.png" width="260" height="390" alt="동네 최고 치과 엔딩"><p>평판 Lv${BOSS.last} 마지막 보스까지 모두 막았어요. 동네 사람 모두가 아는 최고의 치과가 됐어요!</p><p class="muted">평판은 최고 레벨이에요. 앞으로도 계속 운영할 수 있어요.</p><div class="row">${B('mclose','계속 운영하기')}</div>`)}
// 빌런 출현 배너(2.5초)
function vilBanner(t){try{if(!$('modal').hidden)return;let e=$('vbn');if(!e){e=document.createElement('div');e.id='vbn';document.body.appendChild(e)}e.textContent=t;e.hidden=false;clearTimeout(vilBanner.t);vilBanner.t=setTimeout(()=>{e.hidden=true},2500)}catch(x){}}
// 지금 내 최고 대응 성공률(그 보스 날 보정·상한 85%·하한 20%)
const bossBest=(id,lv)=>{const o=vilOdds(id);let p=Math.max(o.boss,o.staff,o.desk);if(!bossDay())p+=bossMod(lv,id);return Math.min(BOSS.cap,Math.max(BOSS.min,p))};
// 실패 원인 한 줄(문서 3-5 표 순서). 단, 그날 안 나온 빌런이 있으면 '늦게 시작'이 먼저(직접 고르기 안내보다 앞)
function bossWhy(w){const B=w.boss,lo=B.ids.map(id=>({id,p:bossBest(id,B.lv)})).sort((a,b)=>a.p-b.p)[0],late='보스 웨이브는 하루 '+[...new Set(B.pl.map(p=>Math.round(p[0]*100)+'%'))].join('·')+'에 나와요 · 하루 처음부터 화면을 켜 두세요';
  if(B.ids.some(id=>!B.h[id].n))return late;
  if(lo&&lo.p<.5){const V=VIL[lo.id],s=nShort(lo.id);return s+ju(s,'은','는')+' '+jobTxt(V)+'에 약해요 · 지금 최고 '+Math.round(lo.p*100)+'% → 상성 직원을 팀 대장이나 데스크에'}
  if(!B.man)return '빌런을 눌러 카드를 직접 고르면 자동보다 +'+Math.round(VILX.auto*100)+'%p예요';
  if(w.life<=2)return "대기실 인내심이 바닥났어요 · 체어·팀을 늘리거나 '기다림' 스킬 직원을 배치해 보세요";
  if(w.qf>=BOSSQF)return '체어 '+chairsOpen()+'개로는 보스 날 손님(×'+(bossKind(B.lv)==='s'?BOSS.arr:BOSS.bigArr)+')을 다 못 받아요 · 체어나 팀을 늘려 보세요';
  if(B.ids.some(id=>B.h[id].n<B.pl.filter(p=>p[1]===id).length))return late;
  return '아깝게 놓쳤어요 · 같은 준비로 다시 도전하면 충분히 깰 수 있어요'}
const BOSSQF=30;// 보스 날 대기실이 꽉 찬 시간(게임 초)이 이만큼이면 '체어·팀 부족'
// ── 치과 행사(하루 1번): 돈 → 오늘 화면을 보며 치료로 번 평판 경험치 +30%(하루 끝에). 방치·오프라인 몫은 문서 3-6대로 따로(행사 보너스 없음)
const rxEvCost=()=>Math.max(EVENT_RX.min,Math.round(avgDay()*EVENT_RX.cost/1000)*1000);
const rxEvOK=()=>!!(S.wave&&S.wave.d===dayNo()&&!S.wave.ev);
// ── 화면
const lifeCells=(n,big)=>{let h='';for(let i=0;i<WAVE.life;i++)h+=`<i class="lc${i<n?' on':''}${big?' big':''}"></i>`;return `<span class="lcs" aria-label="인내심 ${n}칸">${h}</span>`};
const R25='assets/v2/rep25/';
const teeth=n=>[0,1,2].map(i=>`<img class="gt${i<n?' on':''}" src="${R25}gold_b.png" width="20" height="24" alt="${i<n?'금이빨':'빈 칸'}">`).join('');
const goldS=()=>`<img class="gs" src="${R25}gold_s.png" width="11" height="12" alt="">`;
const stageSign=l=>{const sg=stageOf(l);return `<div class="ssign">스테이지 ${sg} <br>${STAGE[sg-1]}</div>`};
const bossName=lv=>bossKind(lv)==='last'?'마지막 보스':bossKind(lv)==='big'?'큰 보스':'보스';
// 웨이브 바 모드: 'boss'(보스 도전·예약·보스 날) / 'wave' / ''(튜토리얼 목표 표시)
function waveMode(){if(obOn()||S.intro)return '';if(bossNow()||bossDay())return 'boss';return waveBar()&&S.wave&&S.wave.on&&S.wave.d===dayNo()?'wave':''}
function waveHTML(){const w=S.wave,m=waveMode();
  if(m==='boss'){const lv=bossNow(),ids=bossIds(lv),b=bS(),bk=S.rxBank>=1?' · 쌓인 경험치 +'+num(S.rxBank):'';
    if(bossDay()){const z=S.bz;return `<b class="wbB">${bossName(z.lv)}</b> ${z.ids.map((id,i)=>nShort(id)+(i<z.i?' 막음':i===z.i?' 차례':'')).join(' · ')}${z.at>Date.now()?' · '+Math.ceil((z.at-Date.now())/1000)+'초 뒤 다시':''}`}
    return `<span class="wbtn">${bossName(lv)} 정보 ▶</span> 평판 Lv${lv} · ${ids.map(nShort).join('·')}${bk}`}
  if(m!=='wave')return '';const l=rlv(),nb=bossNext(),pb=nb?nb-BOSS.lv:0,x0=pb?XPREP[pb-1]:0;
  const p=nb?Math.min(99,Math.floor(((S.rx||0)-x0)/(XPREP[nb-1]-x0)*100)):XPREP[l]!=null?Math.floor(((S.rx||0)-XPREP[l-1])/(XPREP[l]-XPREP[l-1])*100):100;
  return `웨이브 ${w.n||1} · 치료 ${w.done}/${w.goal} ${lifeCells(w.life)} ${nb?'보스까지 '+p+'%':XPREP[l]!=null?'다음 Lv '+p+'%':'최고 Lv'}`}
// 정산 창 맨 위: 보스 결과 한 줄. '오늘은 쉬기'는 오늘 보스 빌런이 아직 안 왔을 때만(왔으면 숨김)
const waveTop=r=>r.bossWhy?`<div class="warn wtop"><b>보스 웨이브 실패</b> · ${r.bossWhy}${r.bossRetry?'<br>오늘 바로 다시 도전해요(하루 1번) '+(bossCame()?'':B('bossno','오늘은 쉬기','',false,'ghost')):''}</div>`
  :r.bossOk?`<div class="wtop ok"><b>${bossName(r.bossOk)} 클리어!</b> 평판 Lv${r.bossOk} 보스를 막았어요${BOSS.big[r.bossOk]&&BOSS.big[r.bossOk].room?(BOSS.big[r.bossOk].gift?'<br><b class="r2open">진료실 '+(BOSS.big[r.bossOk].room+1)+' 개원!</b>':' · 진료실 '+(BOSS.big[r.bossOk].room+1)+' 열림'):r.bossOk===BOSS.last?' · 엔딩!':' · 다음 레벨 열림'}</div>`:'';
// 정산 창: 금이빨 1~3개 + 상자 진행
const waveRow=r=>{if(!r.w)return '';const w=r.w,left=WAVE.box-(S.wst||0)%WAVE.box;
  return `<div class="wrow">${teeth(w.st)}<span>금이빨 <b>${w.st}개</b> · 치료 ${w.done}/${w.goal} · 인내심 ${w.life}칸${w.vf?' · 빌런 못 막음':''}<br><small class="muted">${r.box?'보석 상자 열림! 보석 +'+r.box+' · ':''}상자까지 금이빨 ${left}개</small></span><img class="gbx${r.box?' op':''}" src="${R25}${r.box?'gbox_open':'gbox'}.png" width="${r.box?32:30}" height="${r.box?32:28}" alt="${r.box?'열린 상자':'금이빨 상자'}"></div>`};
function repSec(){const l=rlv(),x=S.rx||0,a=XPREP[l-1],nx=XPREP[l],bl=bossNow(),b=bS(),c=rxEvCost();
  const p=nx!=null?Math.min(100,(x-a)/(nx-a)*100):100;
  return `${stageSign(l)}<div class="kv"><span>평판 Lv ${l} <small class="muted">/ ${XPREP.length} · 보스 ${b.clr.length}/${BOSSL.length}</small></span><b>${nx!=null?num(x-a)+' / '+num(nx-a):'최고 레벨'}</b></div><div class="pb"><span style="width:${bl?100:p}%"></span></div>
${bl?`<div class="warn">${bossName(bl)} Lv${bl}를 깨야 다음 레벨로 가요${S.rxBank>=1?' · 쌓인 경험치 +'+num(S.rxBank)+'(깨는 순간 한 번에)':''}</div>${B('boss','보스 정보',bossIds(bl).map(nShort).join('·'))}`:''}
${B('rxev','치과 행사 열기',rxEvOK()?'오늘 치료로 번 평판 경험치 +'+Math.round(EVENT_RX.x*100)+'% · '+fmt(c):S.wave&&S.wave.ev?'오늘 열었어요(하루 1번)':'내일 다시 열 수 있어요',!rxEvOK()||S.money<c)}
<p class="muted">치료를 끝낼 때마다 평판 경험치가 쌓여요(큰 치료일수록 많이). 평판 10마다 보스, Lv${ROOM_LV[1]}·${ROOM_LV[2]} 보스를 깨면 진료실 2·3이 열려요. 하루마다 금이빨 1~3개로 평가하고, 금이빨 ${WAVE.box}개마다 보석 상자를 받아요(지금 ${goldS()} ${num(S.wst||0)}개).</p>`}
const repHTML=()=>`<div class="stw"><h2>평판</h2>${repSec()}</div><div class="row">${B('mclose','닫기')}</div>`;
function bossHTML(){const lv=bossNow();if(!lv)return `<h2>보스</h2><p>지금은 보스가 없어요.</p><div class="row">${B('mclose','닫기')}</div>`;
  const ids=bossIds(lv),k=bossKind(lv),X=BOSS.big[lv]||{};
  return `<h2>${bossName(lv)} · 평판 Lv${lv}</h2><p>보스 빌런이 체어에 앉으면 <b>${BFIGHT.sec}초 안에 막대를 채워요.</b> 체어를 누르면(길게 누르면 연타) 막대가 차고, 담당 직원 진료력으로도 차요.${ids.length>1?' 빌런이 한 명씩 차례로 와요.':''}</p>`
  +`<p>보상: 보석 ${BOSS.gem[k]}${X.room?' · <b>진료실 '+(X.room+1)+' 열림</b>':''}${k==='last'?' · <b>엔딩</b>':''}</p>`
  +(bossSub(lv)?'<p class="muted">새 빌런 준비 중 · 이번엔 아는 빌런이 대신 와요</p>':'')
  +ids.map(id=>{const V=VIL[id],n=bossNeed(lv,id);return `<div class="card vbook">${vImg(VILART.port(id),72,72)}<div><h3>${V.n}</h3><p class="muted">말썽: ${V.d}</p>${n>1?`<p>막대 필요량 <b>+${Math.round((n-1)*100)}%</b></p>`:''}</div></div>`}).join('')
  +`<p class="muted">못 채워도 손해는 없어요. ${BFIGHT.retry}초 뒤 다시 와요. 그동안 번 평판 경험치는 쌓아 두었다가 깨는 순간 한 번에 들어가요${S.rxBank>=1?'(지금 +'+num(S.rxBank)+')':''}.</p>
<div class="row">${B('mclose','닫기')}</div>`}
function repAct(k){
  if(k==='boss')return modal(bossHTML());
  if(k==='rxev'){if(!rxEvOK()){toast(S.wave&&S.wave.ev?'치과 행사는 하루 1번이에요':'지금은 열 수 없어요');sfx('no');return}
    if(!spend(rxEvCost()))return;S.wave.ev=1;sfx('buy');toast('치과 행사를 열었어요! 오늘 치료로 번 평판 경험치의 +'+Math.round(EVENT_RX.x*100)+'%를 하루 끝에 더 받아요');save();if(!$('modal').hidden)modal(repHTML(),()=>modal(repHTML()))}}
