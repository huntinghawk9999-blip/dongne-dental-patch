// 규칙: 환자 도착·배치·진료 진행
// ---------- 게임 진행 ----------
const fx=[];
function toast(m){newsAdd(m);const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)}
function spawn(){
  const slots=[];S.rooms.forEach((r,ri)=>{for(let ci=0;ci<r.n;ci++)slots.push([ri,ci])});
  const doable=Object.keys(TR).filter(t=>slots.some(([ri,ci])=>canChair(ri,ci,t)));
  if(!doable.length)return;
  if(S.queue.length>=seats()){S.missed++;dst().full++;return}
  let ag='young',ax=Math.random();for(const k in AGE){ax-=AGE[k].w;if(ax<=0){ag=k;break}}
  const vk=spawn.vil;spawn.vil=null;if(vk)ag=VIL[vk.id].age||'mid';// 24.0.0 빌런(22-vil.js vilSpawn)
  const type=!vk&&S.served>=3&&!obOn()&&Math.random()<(early()?FEEL.emg.pEarly:FEEL.emg.p)?'emg':ag==='kid'?'kid':'norm';
  // 15판: 평판 레벨별 단계 비율(DIST)로 질환을 골라요. 지금 어느 체어로도 못 받는 질환이면 자물쇠 환자(hard). 응급은 받을 수 있는 충치·발치만
  const dl={};const okAt=ts=>{ts.forEach(u=>{if(!dl[u])dl[u]=dlRoll(u)});return slots.some(([ri,ci])=>fits(ri,ci,{trs:ts,dl}))};// 19판: 질환마다 레벨(dl)을 뽑아 스킬까지 봐요
  let tr;if(vk&&VIL[vk.id].tr&&unl(VIL[vk.id].tr))tr=VIL[vk.id].tr;else if(type==='emg'){const o={};for(const t in MIX.emg)if(doable.includes(t))o[t]=MIX.emg[t];tr=Object.keys(o).length?wpick(o):'cav'}else tr=pickTr(ag);
  const max=(vk?VILX.pat:1)*(1+vilReg().pat)*(ag==='kid'?1+vilReg().kidPat:1)*AGE[ag].pat*(type==='emg'?.5:1)*(1+.15*(wL()-1))*decorX();
  // 평판이 오르면 질환이 2~3개 겹친 환자가 옴(같은 단계 비율). 한 체어에서 모두 할 수 있는 조합만. 치조골·상악동 환자는 임플란트가 함께일 확률 2배
  const trs=[tr],hard=!okAt(trs),lim=MULTI.max(tier());
  while(!hard&&trs.length<lim){const imp=(trs.includes('bone')||trs.includes('sinus'))&&!trs.includes('implant')&&okAt([...trs,'implant']);if(!(Math.random()<MULTI.chance*(imp?2:1)))break;
    if(imp){trs.push('implant');continue}let t2=null;for(let k=0;k<6&&!t2;k++){const c=pickTr(ag);if(!trs.includes(c)&&okAt([...trs,c]))t2=c}if(!t2)break;trs.push(t2)}
  Object.keys(dl).forEach(u=>{if(!trs.includes(u))delete dl[u]});trs.forEach(u=>{if(!dl[u])dl[u]=dlRoll(u)});
  S.queue.push(Object.assign({id:++S.seq,type,tr,trs,dl,pat:max,max,age:ag,...mkWant(),look:mkLook(ag,S.seq*7+((Math.random()*1e6)|0))},hard?{hard:true}:{}));
  if(vk)vilMark(S.queue[S.queue.length-1],vk);feelSpawn(S.queue[S.queue.length-1]);
  if(type==='emg'){sfx('alert')}if(type==='emg')toast('응급 환자! '+FEEL.emg.wait+'초 안에 직접 체어로 옮기면 진료비 ×'+FEEL.emg.self);
}
// 대기 환자 정리: 지금 어느 체어에서도 못 받으면 자물쇠 환자(hard), 받을 수 있게 되면 풀어요
function fixQueue(){
  const slots=[];S.rooms.forEach((r,ri)=>{for(let ci=0;ci<r.n;ci++)slots.push([ri,ci])});
  const doable=Object.keys(TR).filter(t=>slots.some(([ri,ci])=>canChair(ri,ci,t)));if(!doable.length)return 0;
  let n=0;
  for(const q of S.queue){
    if(slots.some(([ri,ci])=>fits(ri,ci,q))){if(q.hard)delete q.hard;continue}
    // 15판: 강제로 질환을 바꾸지 않고 자물쇠 환자로 둬요(체어를 올리거나 돌려보낼 수 있어요)
    if(!q.hard){q.hard=true;n++}
  }
  return n;
}
// 12판: 환자마다 예산(0 낮음·1 보통·2 높음)과 관심사. 상담 창에서 보여요
const mkWant=()=>({bud:pick([0,0,1,1,1,2]),int:pick(Object.keys(CONS.int))});
function seat(ri,ci,p){const c=S.rooms[ri].ch[ci];c.p={self:p.self,bonus:p.bonus,type:p.type,age:p.age,bud:p.bud,int:p.int,tr:p.tr,trs:trsOf(p),dl:p.dl,look:p.look,waited:p.max-p.pat,max:p.max,vil:p.vil,vs:p.vs,vw:p.vw,vreg:p.vreg,vid:p.id,vt:p.vt,vboss:p.vboss};c.s=0;c.t=0;c.u=0;c.wait=0;c.who=null;c.carry=0;c.ord=S.ordN=(S.ordN||0)+1;c.walk=c.walk0=walkSec(ci);S.queue=S.queue.filter(q=>q.id!==p.id);if(p.vil)vilSeat(p)}
// 18판(QA B1, 원장님: 도착 후 진료 시작): 환자가 왼쪽 복도에서 체어까지 걸어가는 시간(초). 그동안 진료 막대는 멈춰요
const WALK={on:true};// 시험에선 끔
const walkSec=ci=>!WALK.on||(typeof rm==='function'&&rm())?0:(CHX[ci]-30)/WV/1000+SIT;// 걷기 + 앉기(SIT)
function tryAssign(pid,ri,ci){
  const p=S.queue.find(q=>q.id===pid),r=S.rooms[ri];if(!p)return;
  if(!r.open){toast('아직 열지 않은 진료실이에요');return}
  const bad=trsOf(p).find(t=>!canDo(ri,t));
  if(bad){const d=TR[bad];toast(!unl(bad)?d.n+' 진료가 아직 열리지 않았어요':!S.rooms[ri].ch.some((c,i)=>i<r.n&&chairOK(ri,i,bad))?d.n+ju(d.n,'은','는')+' '+unlText(bad)+' 체어에서 할 수 있어요':d.n+'에는 치과에 '+(x=>x+ju(x,'이','가'))(ROLE[rolesT(bad).find(ro=>!roleLv(ri,ro))||d.need].n)+' 있어야 해요');return}
  if(ci!=null&&ci<r.n&&!r.ch[ci].p&&!fits(ri,ci,p)){const t=trsOf(p).find(t=>!skOK(ri,t,dlOf(p,t)))||trsOf(p)[0];toast('치과에 '+TR[t].n+' Lv'+dlOf(p,t)+ju('Lv'+dlOf(p,t),'을','를')+' 맡을 진료스킬이 있는 직원이 없어요');sfx('no');return}// 19판
  if(ci==null||ci>=r.n||r.ch[ci].p)ci=r.ch.findIndex((c,j)=>j<r.n&&!c.p&&fits(ri,j,p));
  if(ci<0){toast(r.ch.some((c,j)=>j<r.n&&!c.p)?'진료실 '+(ri+1)+'에 이 환자를 받을 체어가 없어요':'진료실 '+(ri+1)+'의 체어가 모두 진료 중이에요');return}
  if(emgHold(p)){p.self=1;const cc=cell(ri,ci);feel(3,{x:cc.x+cc.w/2,y:cc.y+cc.h/2,snd:'chime'})}// 22판: 응급 환자를 직접 옮기면 진료비 ×3
  seat(ri,ci,p);
}
function next(ri,ci){
  const r=S.rooms[ri],c=r.ch[ci];c.t=0;
  if(c.s===6)skXp(c);
  if(c.s===6&&(c.u||0)<subsOf(c.p).length-1){c.u=(c.u||0)+1;return}
  c.u=0;c.s++;
  while(c.s<9&&(STEPS[c.s].skip||c.s===4&&!consStart(ri,ci)))c.s++;
  // 18판(원장님 지시): 수납 과정은 생략해요. 정리까지 끝나면 바로 진료비·평판이 들어오고 환자는 걸어서 나가요(체어는 바로 비어요)
  if(c.s>=8){
    if(c.p.cx)consDo(c.p,polPick(c.p,c.p.cx.ks));// 18판: 안 고른 상담 대기 카드는 방침대로 마감
    const p=c.p,fee=Math.round(FEEK*trsOf(p).reduce((m,t)=>m+TR[t].fee*dlFee(p,t)*(t==='ortho'&&nmCh(c,'n3')?NMX.n3:1),0)*repFee()*(p.type==='emg'?emgX(p):PT[p.type].mult)*(1+(p.bonus||0))*sales(ri,c)*(1+(p.addX||0))*badFee()*seatX(c)*vilFee(p)*promoFee());// 24.0.0 빌런·후반 홍보 진료비
    paid({fee,p},ri,ci);exDone(p,fee);
    if(typeof WO!=='undefined'&&typeof performance!=='undefined')WO.push({p:{look:p.look,age:p.age,vil:p.vil},ri,ci,t:performance.now()});
    c.p=null;c.s=0;c.wait=0;c.who=null;c.carry=0;
  }
}
// 수납 한 명 끝: 돈·평판·진료 수
function paid(x,ri,ci){sfx('coin');S.money+=x.fee;S.earned=(S.earned||0)+x.fee;S.served++;if(x.p){rxGive(x.p);qTx(x.p)}// 25.0.0 평판 경험치
  const c=ri!=null?cell(ri,ci):null;fx.push({x:c?c.x+c.w/2:I(83),y:c?c.y+12:Y.wait,s:x.fee?'+'+fmt(x.fee):'무료',t:0})}
// 9판부터 진행 바는 저절로 차요. 예전 시험 코드가 부르는 이름만 남겨 둠
function tapStep(){return false}
// ---------- 12판 고가치료 상담 ----------
// 상담 단계에 들어올 때: 코디네이터·카드가 없으면 false(건너뜀). 창이 비어 있으면 상담 창을 띄우고, 아니면 코디네이터가 바로 알아서 권해요(창을 쌓지 않음)
let cOpen=null;
const cVis=()=>!$('modal').hidden&&$('mbox').innerHTML.includes('data-act="cgo"');
const consKs=p=>Object.keys(CONS.card).filter(k=>{const c=CONS.card[k];return (c.tr?unl(c.tr)&&!trsOf(p).includes(c.tr):rlv()>=CONS.rl)&&(!isKid(p)||k==='ortho')});
const consAcc=(p,k,e,cp)=>{const c=CONS.card[k],cap=CONS.bud[p.bud==null?1:p.bud].cap,x=CONS.exp[e];
  const a=CONS.acc*(c.x>cap?(cap/c.x)**CONS.over:1)+(x?(x.up||0)+(x.int===p.int?CONS.match:0):0)+(S.staff.some(s=>s.nm==='n4'&&act1(s))?.05:0)+(nmIn(0,'n8')?.08:0);// 20판 네임드 n4·n8
  return Math.max(.02,Math.min(.95,a*(cp?1+.08*(sv(cp,'sk')-3)+.04*(cp.lv-1):1)*(1+.01*(rq()-1))))};
// 코디네이터 추천: 예산 안에서 가장 비싼 카드(없으면 기본 진료만), 설명 카드 없이 기본 수락률
const consPick=(p,ks)=>ks.filter(k=>CONS.card[k].x<=CONS.bud[p.bud==null?1:p.bud].cap).sort((a,b)=>CONS.card[b].x-CONS.card[a].x)[0]||null;
function consStart(ri,ci){const p=S.rooms[ri].ch[ci].p;if(!consOn()||tutOn()||p.type==='emg'||Math.random()>=Math.min(1,CONS.p*camX(S.rooms[ri].ch[ci])))return false;
  if(p.bud==null)Object.assign(p,mkWant());// 예전 저장
  const ks=consKs(p).sort(()=>Math.random()-.5).slice(0,2);if(!ks.length)return false;
  p.cx={ks,due:Date.now()+CONS.sec*1000};
  // 18판 상담 개편: 팝업 없음. 비싼 건만 #extra 대기 카드(최대 3장, 시간 제한 없음), 나머지는 코디네이터가 방침대로
  if(exOn()&&consHi(p,ks)&&exCards().length<EX.cards){p.cx.card=1;p.cx.due=1e15;exRender(1)}else consDo(p,polPick(p,ks));
  return true}
function consShow(ri,ci){const p=S.rooms[ri].ch[ci].p,cx=p.cx,cp=consP();cOpen={ri,ci,cx};
  const card=k=>{const c=CONS.card[k];return B('cpk:'+k,c.n+' 권하기',k==='base'?'추가 진료비 없음':'+'+c.x+'배 · 수락 약 '+Math.round(consAcc(p,k,cx.e,cp)*100)+'%'+(c.x>CONS.bud[p.bud].cap?' · 예산 초과':''),false,cx.k===k?'':'alt')};
  modal(`<h2>상담 · ${AGE[ageOf(p)].n} ${trName(p)}</h2><p>예산 <b>${CONS.bud[p.bud].n}</b> · 관심 <b>${CONS.int[p.int]}</b> · 상담 ${cp?cp.name:'코디네이터'}</p>
  <p class="muted">치료 카드 하나와 설명 카드 하나를 골라요. 예산보다 많이 권하면 잘 안 받고, 받아도 가끔 나쁜 후기가 올라와요.</p>
  <div class="row">${B('cpk:base','기본 진료만','추가 진료비 없음',false,cx.k==='base'?'':'alt')}${cx.ks.map(card).join('')}</div>
  <div class="row">${Object.keys(CONS.exp).map(e=>{const x=CONS.exp[e];return B('cex:'+e,x.n,x.d||CONS.int[x.int]+' 관심 환자에게 잘 통해요',false,cx.e===e?'':'alt')}).join('')}</div>
  <div class="row">${B('cgo','상담하기',cx.k?'':'치료 카드를 골라 주세요',!cx.k)}</div><p class="muted"><span id="csec">${Math.max(0,Math.ceil((cx.due-Date.now())/1000))}초</span> 안에 안 고르면 코디네이터가 예산에 맞게 권해요.</p>`)}
function consAct(k,v){const o=cOpen,c=o&&S.rooms[o.ri].ch[o.ci];if(!c||!c.p||c.p.cx!==o.cx){cOpen=null;return closeModal()}
  if(k==='cpk')o.cx.k=v;else if(k==='cex')o.cx.e=v;else{cOpen=null;closeModal();return consDo(c.p,o.cx.k==='base'?null:o.cx.k,o.cx.e)}
  consShow(o.ri,o.ci)}
// 결과: 수락하면 수납 때 추가 진료비(기본 진료비 ×x)를 함께 받아요. shortcut: 실제로는 여러 번 나눠 오지만 한 번에 받아요, 재방문을 만들 때 바꿔요
function consDo(p,k,e,man){delete p.cx;if(!k)return;const c=CONS.card[k],x=CONS.exp[e],over=c.x>CONS.bud[p.bud].cap;
  if(Math.random()<consAcc(p,k,e,consP())+(man?CONS.man:0)){p.addX=c.x*((x&&x.fee)||1);p.addN=c.n;
    if(over&&Math.random()<CONS.review){const l=lifeCut(1);sfx('miss');toast(c.n+' 수락했지만 과잉 진료 후기가 올라왔어요'+(l?'. 대기실 인내심 -'+l+'칸':''));if(!man)exCons(1,c)}else if(man){sfx('coin');toast('상담 성공! '+c.n+' 추가 진료비는 진료 끝나면 받아요')}else exCons(1,c)}
  else if(man)toast(c.n+' 상담을 거절했어요');else exCons(0,c)}// 18판: 코디네이터 자동 상담은 알림 없이 동네 소식에 1시간마다 요약
// 매 틱: 남은 초 표시, 시간이 지나면 코디네이터가 알아서 권해요(자리 비움·방치 포함)
function consCheck(){if(cOpen&&!cVis())cOpen=null;const now=Date.now();
  S.rooms.forEach((r,ri)=>r.ch.forEach((c,ci)=>{const p=c.p;if(!p||!p.cx||p.cx.card)return;// 18판: 대기 카드는 시간 제한 없음
    if(cOpen&&cOpen.cx===p.cx){const e=$('csec');if(e)e.textContent=Math.max(0,Math.ceil((p.cx.due-now)/1000))+'초'}
    if(now<p.cx.due&&cOpen&&cOpen.cx===p.cx)return;
    if(cOpen&&cOpen.cx===p.cx){cOpen=null;closeModal()}consDo(p,consPick(p,p.cx.ks))}))}
// 자리 비운 동안: 예산 '보통' 환자에게 코디네이터가 권한 기대값만큼 수입을 더해요
// shortcut: 아이·응급(약 25%)은 대충 빼고 관심사·과잉 권유는 안 따져요, 방치 수입이 실제와 많이 다르면 환자 분포로 계산
const consOff=()=>{const cp=consP(),p={bud:1,trs:[],age:'mid'},k=consOn()&&consPick(p,consKs(p));return k?1+CONS.p*.75*consAcc(p,k,null,cp)*CONS.card[k].x:1};
// 15판: 자물쇠 환자 돌려보내기(25.0.0 2차: 나쁜 소문 없음)
function sendAway(id){const q=S.queue.find(x=>x.id===id);if(!q)return;S.queue=S.queue.filter(x=>x!==q);S.missed++;leftAdd(q);sfx('miss');toast('다른 치과로 안내했어요');save()}
// 19판 진료 경험: 치료 단계를 끝낸 담당자 스킬 경험치 +1(질환 레벨이 스킬보다 높으면 +2). 필요 경험치 8×레벨, 경험으로는 Lv5까지
function skXp(c){const x=curSub(c),s=S.staff.find(o=>o.id===c.who);if(!x||!s||!SKL.on)return;const sl=skL(s,x.t);if(!sl||sl>=xpCapNow())return;
  s.tx=s.tx||{};s.tx[x.t]=(s.tx[x.t]||0)+(dlOf(c.p,x.t)>sl?SKL.xpHard:1)*skXpX(s);if(s.tx[x.t]>=SKL.xpNeed*sl){s.tx[x.t]=0;s.tk[x.t]=sl+1;toast(s.name+' '+TR[x.t].n+' 스킬 Lv'+(sl+1)+'로 올랐어요')}}
// 못 받아 떠난 환자 기록: 하루 정산 요약과 학회·교육(가장 부족한 스킬) 고르는 데 써요
function leftAdd(q){(S.left=S.left||[]).push(trsOf(q).map(t=>t+':'+dlOf(q,t)).join(','));if(S.left.length>50)S.left.shift();S.leftDay=(S.leftDay||0)+1}
// 20판: 손재주 경험치 배수 1+0.15×(손재주-3)
const skXpX=s=>Math.max(.4,1+STATX.skXp*(sv(s,'sk')-3))*(nmTm(s,'n1')&&s.nm!=='n1'?NMX.n1:1)*((s.role==='hyg'||s.role==='aide')&&nmTm(s,'n7')&&s.nm!=='n7'?NMX.n7:1)*(1+stV('edu'));// 20판 원장 공부 '교육 체계'
