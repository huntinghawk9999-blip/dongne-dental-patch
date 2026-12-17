// 18판 부가 콘텐츠 1단계(docs/extra-content-plan.md, 디렉터 전달 12-14): 진료실 아래 #extra 칸
// ① 방치 정산 카드(광고 ×2) ② 오늘의 진료 목표 3개 ③ 상담 대기 카드(최대 3장)·상담 방침 ④ 동네 소식
// 광고는 하루 총 10번까지(모의 광고). 보석 보상은 없어요. 2배속 광고는 따로 세요
const EX={adMax:10,adSec:5,goalPct:.07,boxPct:.1,goalMin:10000,boxMin:30000,cards:3,news:30};
const CPOL={low:{n:'소극',d:'예산 안에서 잘 받아들이는 것만'},std:{n:'표준',d:'예산 안에서 가장 비싼 것'},high:{n:'적극',d:'예산 한 단계 위까지 권해요(후기 위험)'}};
function exS(){if(!S.ex)S.ex={day:0,goals:[],box:0,inc:0,news:[],adDay:'',adN:0,pol:'std',off:null};return S.ex}
const exOn=()=>{const e=$('extra');return !!(e&&!e.hidden&&typeof e.innerHTML==='string'&&e.isConnected!==false)};
// ── 동네 소식: 알림(toast)을 모두 한 줄씩 남겨요
function newsAdd(m){if(!S)return;const x=exS();x.news.unshift({d:typeof dayNo==='function'?dayNo():0,m});if(x.news.length>EX.news)x.news.length=EX.news}
// ── 광고(모의): 하루 총 10번
const adToday=()=>new Date().toDateString();
// 18판: 광고 10회를 다 쓰면 버튼을 끄고 음영, 자정(다음 갱신)까지 남은 시간을 보여줘요
function adWait(){const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const t=Math.ceil((m-n)/60000);return (t>=60?Math.floor(t/60)+'시간 ':'')+(t%60)+'분'}
function adLeft(){if(S.noAds)return 99;// 20.0.x QA B3: 광고 제거면 하루 광고 횟수 제한 없이 바로 받기
  const x=exS();if(x.adDay!==adToday()){x.adDay=adToday();x.adN=0}return EX.adMax-x.adN}
let adRun=0,adDone=null;
function adShow(done){if(adRun)return;if(S.noAds){done();save();exRender(1);return}// 20.0.x(원장님 지시): 광고 제거 구매 시 광고 보상은 광고 없이 바로
  if(adLeft()<=0)return toast('오늘 볼 수 있는 광고를 다 봤어요(하루 '+EX.adMax+'번)');
  let s=EX.adSec;adRun=1;adDone=done;modal(`<h2>광고 보는 중</h2><div class="adbox">시제품 모의 광고<b id="adsec2">${s}초</b>실제 광고가 아니에요</div><div class="row">${B('gemad','광고 없이 받기',gemP(GEM.adSkip),false,gemCls(GEM.adSkip))}</div>`);
  // 창을 닫으면(뒤로 가기 포함) 보상 없이 멈춰요
  const h=setInterval(()=>{s--;const e=$('adsec2'),open=e&&!$('modal').hidden;if(open)e.textContent=s+'초';if(s>0&&open)return;clearInterval(h);adRun=0;if(!open||adDone!==done)return;adDone=null;exS().adN++;closeModal();done();save();exRender(1)},1000)}
// ── ① 방치 정산 카드: settle()이 #extra가 보이면 창 대신 여기에 쌓아요. 게임은 멈추지 않아요
function offCard(p){const x=exS(),o=x.off||{money:0,pat:0,miss:0,away:0,capped:false};
  o.money+=p.money;o.pat+=p.pat;o.miss+=p.miss;o.away+=p.away;o.capped=o.capped||p.capped;if(o.sc0==null)o.sc0=p.sc0;o.sc1=p.sc1;x.off=o;save();exRender(1)}
function offClaim(m){const x=exS(),o=x.off;if(!o)return;const v=o.money*m;S.money+=v;S.earned=(S.earned||0)+v;S.served+=o.pat;S.missed+=o.miss;x.off=null;
  sfx('coin');toast('방치 수익 '+fmt(v)+' 받았어요'+(m>1?'(광고 ×2)':''));save();exRender(1)}
// ── ② 오늘의 진료 목표: 게임 하루마다 3개. 보상은 그날 수입의 7%(최소 1만 원), 3개 다 받으면 선물 상자 10%(최소 3만 원). 임시값
function goalsNew(){const x=exS(),un=(S.unl||[]).filter(t=>TR[t]),lv=typeof rlv==='function'?rlv():1,pick=un.slice().sort(()=>Math.random()-.5).slice(0,1);
  x.goals=[{k:'serve',n:S.wave&&S.wave.d===dayNo()&&S.wave.on?S.wave.goal:6+Math.min(10,Math.floor(lv/2)),c:0,got:0,w:S.wave&&S.wave.d===dayNo()&&S.wave.on?1:0},...pick.map(t=>({k:'tr',tr:t,n:3,c:0,got:0})),{k:'zero',n:1,c:0,got:0}];
  while(x.goals.length<3)x.goals.splice(1,0,{k:'serve',n:3,c:0,got:0});x.box=0;x.inc=0;x.day=dayNo()}
// '대기 0명으로 하루 마감'은 날이 바뀌는 순간 대기실이 비어 있으면 저절로 받아요(자리 비운 사이 넘어간 날은 빼요)
function exDay(){const x=exS();if(x.day!==dayNo()){const z=x.goals.find(g=>g.k==='zero');
  if(z&&!z.got&&dayNo()-x.day===1&&!S.pending&&!x.off&&!S.queue.length){z.c=1;z.v=goalRew()}
    dayEndPay(x);goalsNew()}return x}
// 18.0.8(G1): 상자는 3개(대기 0명 포함) 모두 달성해야 열려요. 대기 0명은 마감 때 정해지니, 그때 못 받은 목표·상자를 한꺼번에 넣어 줘요
function dayEndPay(x){let v=0;x.goals.forEach(g=>{if(!g.got&&g.c>=g.n){g.got=1;v+=g.v??goalRew()}});if(!x.box&&x.goals.length&&x.goals.every(g=>g.got)){x.box=1;qAdd('box');v+=boxRew();gemGive(GEM.goal,'진료 목표 3개 달성')}
  if(v){S.money+=v;S.earned=(S.earned||0)+v;toast('어제 진료 목표 보상 '+fmt(v)+(x.box?' (선물 상자 포함)':''))}}
// 코디네이터 자동 상담 결과: 1시간(게임 시간)마다 한 줄로 요약, 비싼 진료(×3 이상) 수락은 따로 한 줄
function exCons(ok,c){const x=exS(),s=x.cs||(x.cs={n:0,ok:0,t:Date.now()});s.n++;if(ok)s.ok++;if(ok&&c.x>=3)newsAdd('코디네이터 상담: '+c.n+' 수락')}
function exConsSum(){const x=exS(),s=x.cs;if(!s||!s.n||Date.now()-s.t<DAY/24)return;newsAdd('지난 1시간 상담 '+s.n+'건 중 '+s.ok+'건 수락');x.cs={n:0,ok:0,t:Date.now()}}
function exDone(p,fee){const x=exDay();x.inc+=Math.max(0,fee||0);x.goals.forEach(g=>{if(g.k==='serve'||(g.k==='tr'&&trsOf(p).includes(g.tr))){g.c=Math.min(g.n,g.c+1);if(g.c>=g.n&&g.v==null)g.v=goalRew()}})}// 18판: 보상은 달성 순간 수입 기준으로 고정(g.v)
const goalTxt=g=>g.k==='serve'?'환자 '+g.n+'명 진료하기'+(g.w?'(금이빨 1개)':''):g.k==='zero'?'대기 0명으로 하루 마감':TR[g.tr].n+' '+g.n+'건';
const goalRew=()=>Math.max(EX.goalMin,Math.round(exS().inc*EX.goalPct/1000)*1000),boxRew=()=>Math.max(EX.boxMin,Math.round(exS().inc*EX.boxPct/1000)*1000);
function goalClaim(i){const x=exDay(),g=x.goals[i];if(!g||g.got||g.c<g.n)return;g.got=1;const v=g.v??goalRew();S.money+=v;S.earned=(S.earned||0)+v;sfx('coin');toast('진료 목표 달성! '+fmt(v));save();exRender(1)}
function boxClaim(){const x=exDay();if(x.box||!x.goals.every(g=>g.got))return;x.box=1;qAdd('box');const v=boxRew();gemGive(GEM.goal,'진료 목표 3개 달성');S.money+=v;S.earned=(S.earned||0)+v;sfx('up');toast('선물 상자: '+fmt(v));save();exRender(1)}
// ── ③ 상담 개편: 팝업 없음. 코디네이터가 방침대로 권하고, 비싼 건(예산 높음·교정·임플란트 후보)만 대기 카드로 최대 3장 남겨요
// 대기 카드는 시간 제한이 없고, 진료가 끝날 때까지 안 고르면 방침대로 마감(불이익 없음). 직접 고르면 수락률 +15%p(임시)
CONS.man=.15;
function polPick(p,ks){const pol=exS().pol,b=p.bud==null?1:p.bud,cap=CONS.bud[pol==='high'?Math.min(2,b+1):b].cap;
  const ok=ks.filter(k=>CONS.card[k].x<=cap);if(!ok.length)return null;
  if(pol==='low')return ok.sort((a,c)=>consAcc(p,c,null,consP())-consAcc(p,a,null,consP()))[0];
  return ok.sort((a,c)=>CONS.card[c].x-CONS.card[a].x)[0]}
const consHi=(p,ks)=>p.bud===2||ks.some(k=>CONS.card[k].tr);
function exCards(){const out=[];S.rooms.forEach((r,ri)=>r.ch.forEach((c,ci)=>{if(c.p&&c.p.cx&&c.p.cx.card)out.push({ri,ci,p:c.p})}));return out}
function cardAct(ri,ci,k,v){const c=S.rooms[ri]&&S.rooms[ri].ch[ci],p=c&&c.p;if(!p||!p.cx)return exRender(1);
  if(k==='k')p.cx.k=v;else if(k==='e')p.cx.e=p.cx.e===v?null:v;else if(k==='go'){const kk=p.cx.k;if(!kk)return;consDo(p,kk==='base'?null:kk,p.cx.e,1)}else if(k==='auto')consDo(p,polPick(p,p.cx.ks));
  save();exRender(1)}
let exFocusKey='';function exFocus(ri,ci){exFocusKey=ri+':'+ci;exRender(1);const e=$('extra'),c=e&&e.querySelector&&e.querySelector('[data-card="'+exFocusKey+'"]');if(c&&c.scrollIntoView)c.scrollIntoView({block:'nearest',behavior:'smooth'})}
// ── 그리기
const xb=(a,t,cls,dis)=>`<button class="xbtn${cls?' '+cls:''}" data-x="${a}"${dis?' disabled':''}>${t}</button>`;
function exHTML(){const x=exDay(),o=x.off;let h='';
  if(o)h+=`<div class="xcard xoff"><h4>자리 비운 사이 <small>${hm(o.away)}${o.capped?' · 상한까지만':''}</small></h4><p>진료 ${o.pat}명 · 수입 <b>${fmt(o.money)}</b></p>${typeof scAwayTxt==='function'&&scAwayTxt(o.sc0,o.sc1)?'<p class="muted">'+scAwayTxt(o.sc0,o.sc1)+'</p>':''}${o.capped?'<p class="muted">상한을 넘긴 시간은 진료가 멈추고, 그동안 월급·임대료·세금은 반값만 나가요</p>':''}<div class="xrow">${xb('off1','받기')}${!ulOn('spd')?'':(adLeft()>0?xb('off2',(S.noAds?'바로 받기 · ':'▶ 광고 보고 ')+'×2','gold'):xb('off2','광고 소진 · '+adWait()+' 뒤 갱신','gold xoff-ad',1))}</div></div>`;
  const cs=consOn()?exCards():[];
  if(consOn()){h+=`<div class="xcard"><h4>상담 <small>방침</small></h4><div class="xrow">${Object.keys(CPOL).map(k=>xb('pol:'+k,CPOL[k].n,x.pol===k?'on':'')).join('')}</div><p class="muted">${CPOL[x.pol].d}</p>`;
    cs.forEach(({ri,ci,p})=>{const cx=p.cx,key=ri+':'+ci,cp=consP();
      h+=`<div class="xcons${exFocusKey===key?' focus':''}" data-card="${key}"><p><b>진료실 ${ri+1} · ${AGE[ageOf(p)].n} ${trName(p)}</b> · 예산 ${CONS.bud[p.bud].n} · 관심 ${CONS.int[p.int]}</p>
      <div class="xrow">${xb(`c:${key}:k:base`,'기본만',cx.k==='base'?'on':'')}${cx.ks.map(k=>{const c=CONS.card[k];return xb(`c:${key}:k:${k}`,`${c.n} ×${c.x} · ${Math.round(Math.min(1,consAcc(p,k,cx.e,cp)+CONS.man)*100)}%`,(cx.k===k?'on':'')+(c.x>CONS.bud[p.bud].cap?' warn':''))}).join('')}</div>
      <div class="xrow">${Object.keys(CONS.exp).map(e=>xb(`c:${key}:e:${e}`,CONS.exp[e].n,cx.e===e?'on':'')).join('')}</div>
      <div class="xrow">${xb(`c:${key}:go:1`,'상담하기','gold',!cx.k)}${xb(`c:${key}:auto:1`,'코디에게 맡기기')}</div></div>`});
    if(!cs.length)h+=`<p class="muted">비싼 진료 상담이 생기면 여기에 카드로 남아요(최대 ${EX.cards}장)</p>`;h+='</div>'}
  const all=x.goals.every(g=>g.got);
  // 22판 P1·P6: 카드는 열리는 날까지 숨겨요(목표 2일차, 소식·샘플 3일차, 공부 Lv5, 방사선실 Lv12)
  if(ulOn('goals'))h+=`<div class="xcard"><h4>오늘의 진료 목표 <small>${x.day}일차</small></h4>${x.goals.map((g,i)=>`<div class="xgoal${g.got?' done':''}"><span>${g.got?'✔':g.c>=g.n&&g.k!=='zero'?'◎':'□'} ${goalTxt(g)}</span><span>${g.got?'받음':g.k==='zero'?'마감 때 대기 '+S.queue.length+'명':g.c>=g.n?xb('g:'+i,'받기 '+fmt(g.v??goalRew()),'gold'):g.c+'/'+g.n}</span></div>`).join('')}
    <div class="xrow">${x.box?'<span class="muted">선물 상자를 받았어요</span>':xb('box','🎁 선물 상자'+(all?' '+fmt(boxRew()):' (3개 다 하면 · 대기 0명은 마감 때)'),'gold',!all)}</div></div>`;
  h+=(ulOn('study')?e2Study():ulOn('news')?e2Sample():'')+(ulOn('xray')&&typeof xrCard==='function'?xrCard():'')+(ulOn('guest')?e2Guest():'')+(!ulOn('news')?'':`<div class="xcard"><h4>동네 소식</h4><div class="xnews">${x.news.length?x.news.map(n=>`<p><small>${n.d}일</small> ${n.m}</p>`).join(''):'<p class="muted">아직 소식이 없어요</p>'}</div></div>`);
  return h}
let exLast='',exT=0;
function exRender(force){if(!exOn())return;const n=Date.now();if(!force&&n-exT<500)return;exT=n;const h=exHTML();if(h===exLast)return;const e=$('extra'),st=e.scrollTop;e.innerHTML=h;e.scrollTop=st;exLast=h}
function exTick(){exDay();exConsSum();exRender()}
function exClick(a){if(a.startsWith('gem'))return act(a);const p=a.split(':');
  if(a==='off1')offClaim(1);else if(a==='off2')adShow(()=>offClaim(2));else if(p[0]==='g')goalClaim(+p[1]);else if(a==='box')boxClaim();
  else if(p[0]==='pol'){exS().pol=p[1];save();exRender(1)}else if(p[0]==='c')cardAct(+p[1],+p[2],p[3],p[4]);else if(p[0]==='xr'&&typeof xrClick==='function')xrClick(p[1]);else if(p[0].startsWith('e2'))e2Act(p[0],+p[1],p[2])}
// ── 20판 부가 콘텐츠 2단계(docs/extra-content-plan.md 9절, 결정 S1~S3). 수치는 01-data.js의 EX2 한곳에 있어요
// 원장 공부(돈+실제 시간, 15칸 대진표) · 샘플 받기(광고→경험치) · 반짝 치아(가속+경험치) · 깜짝 손님(받기=작은 돈, 광고=유입 +10%, 진료실3 뒤 초빙 강사)
const GUEST={blog:'리뷰 블로거가 진료를 받고 갔어요',pharm:'옆 동네 약사님이 인사 왔어요',stud:'치위생과 실습생이 견학 왔어요'};
function ex2(){const x=exS();if(!x.s2)x.s2={tree:{},cur:null,ad:{},spk:null,spT:EX2.sp.every,gu:null,guN:0,inf:0};const s=x.s2;if(s.lv)stMig(S);if(!s.tree)s.tree={};if(s.back){toast('원장 공부가 대진표로 바뀌었어요 · '+fmt(s.back)+' 돌려받았어요');delete s.back}if(s.ad.d!==adToday())s.ad={d:adToday(),st:0,sm:0,gu:0};return s}
// 경험치 주기: 경험 상한(xpCapNow()) 안에서만 올라요. 넘친 경험치는 다음 레벨로 넘겨요
function xpGive(s,t,v){let sl=skL(s,t);if(!sl||sl>=xpCapNow()||!TR[t])return 0;s.tx=s.tx||{};s.tx[t]=(s.tx[t]||0)+v;let up=0;while(sl<xpCapNow()&&s.tx[t]>=SKL.xpNeed*sl){s.tx[t]-=SKL.xpNeed*sl;sl++;up=1}
  s.tk[t]=sl;if(sl>=xpCapNow())s.tx[t]=0;if(up)toast(s.name+' '+TR[t].n+' 스킬 Lv'+sl+'로 올랐어요');return Math.round(v*10)/10}
// ① 원장 공부 트리(21판, docs/study-tree-plan.md): 15칸 대진표. 왼쪽 두 칸을 다 마쳐야 오른쪽 칸이 열려요. 한 번에 하나, 수치는 01-data.js STUDY
const stLbl={edu:['진료 경험치 +','%'],trC:['연수 비용 -','%'],trT:['연수 시간 -','%'],has:['구인 고급 스킬 +','%p'],ace:['구인 특기 +','%p'],nm:['네임드 +','%p'],wait:['자물쇠 대기 +','%'],bad:['인내심 지키기 +','%'],inf:['환자 유입 +','%']};
const stEff=id=>{const d=STUDY.n[id];return Object.keys(d.e).map(k=>stLbl[k][0]+Math.round(d.e[k]*100)+stLbl[k][1]).concat(d.x?[d.x]:[]).join(' · ')};
const stN=()=>Object.keys(STUDY.n).length,stDone=()=>Object.keys(STUDY.n).filter(id=>stT()[id]).length;
const stGate=r=>r===0?rlv()>=STUDY.rl:r===1?!!(S.rooms[1]&&S.rooms[1].open):r===2?!!(S.rooms[2]&&S.rooms[2].open):rlv()>=STUDY.frl;// 라운드 해금
const stGateTxt=r=>['평판 Lv '+STUDY.rl+'부터 열려요','진료실 2를 열면 열려요','진료실 3을 열면 열려요','평판 Lv '+STUDY.frl+'부터 열려요'][r];
const stCan=id=>!!STUDY.n[id]&&!stT()[id]&&stGate(STUDY.n[id].r)&&(STUDY.n[id].p||[]).every(p=>stT()[p]);// 안 마침+해금+선행 둘 다
const stCost=id=>{const r=STUDY.r[STUDY.n[id].r];return Math.round(Math.max(r.min,avgDay()*r.mul)/10000)*10000};
const stMs=id=>STUDY.r[STUDY.n[id].r].m*60000;
function stTick(){const s=ex2(),c=s.cur;if(!c||c.until>Date.now())return;const d=STUDY.n[c.k];s.cur=null;if(!d)return;s.tree[c.k]=1;sfx('up');toast(d.n+' 공부를 마쳤어요');
  const r=STUDY.r[d.r];if(typeof gemGive==='function')gemGive(r.gem,'원장 공부 '+r.n+' 첫 완료','st'+d.r);save()}// 보석: 라운드 첫 완료 5·10·20·50(gem-plan)
// 대진표 그림(폭 300): 칸 중심 x·y. 선은 코드로 2px(잠김 회색 점선·열림 흰색·마침 금색)
const STXY={a1:[34,28],a2:[34,84],b1:[34,140],b2:[34,196],c1:[34,252],c2:[34,308],d1:[34,364],d2:[34,420],A:[114,56],B:[114,168],C:[114,280],D:[114,392],AB:[194,112],CD:[194,336],F:[268,224]};
let stSel=null,stShown=null;const stOpen=()=>modal(stHTML(),stOpen);// 21판 QA P2: 열린 창은 1초마다 다시 그리고, 누를 때는 보이던 가격(stShown)을 받아요
const STP='assets/v2/study/';
function stHTML(){const s=ex2(),c=s.cur,t=stT(),n=Date.now(),ids=Object.keys(STUDY.n);
  if(!STUDY.n[stSel])stSel=(c&&c.k)||ids.find(stCan)||'a1';
  const z=id=>id==='F'?48:32,cy=id=>STXY[id][1]-(id==='F'?30:22)+z(id)/2,G='#d69a00',W='#ffffff',col=id=>t[id]?G:(c&&c.k===id)||stCan(id)?W:null;
  const ln=(x1,y1,x2,y2,cl)=>{const h=y1===y2,l=Math.min(x1,x2),tp=Math.min(y1,y2),st=cl?'background:'+cl:(h?'border-top':'border-left')+':2px dashed #8b9a98';
    return `<i style="position:absolute;left:${h?l:l-1}px;top:${h?tp-1:tp}px;width:${h?Math.abs(x2-x1):cl?2:0}px;height:${h?(cl?2:0):Math.abs(y2-y1)}px;${st}"></i>`};
  let g='';ids.forEach(id=>{const d=STUDY.n[id];if(!d.p)return;const [x]=STXY[id],y=cy(id),px=STXY[d.p[0]][0]+16,jx=Math.round((px+x-z(id)/2)/2);
    d.p.forEach(p=>{g+=ln(px,cy(p),jx,cy(p),t[p]?G:null)+ln(jx,cy(p),jx,y,t[p]?G:null)});g+=ln(jx,y,x-z(id)/2,y,col(id))});
  ids.forEach(id=>{const d=STUDY.n[id],[x,y]=STXY[id],w=z(id),top=y-(id==='F'?30:22),now=c&&c.k===id,can=!t[id]&&!now&&stCan(id),lock=!t[id]&&!now&&!can;
    const fr=t[id]?`<img src="${STP}frame/gold${w}.png" class="stf">`:now?`<i class="stf sta${w}"></i>`:can?`<img src="${STP}frame/white${w}.png" class="stf"><i class="stf str${w}"></i>`:'';
    g+=`<button class="stn${stSel===id?' on':''}" data-act="e2sel:0:${id}" style="left:${x-30}px;top:${top}px;width:60px"><span style="position:relative;display:block;width:${w}px;height:${w}px;margin:0 auto"><img src="${STP}node/${id}.png" width="${w}" height="${w}" style="${lock?'filter:grayscale(1) brightness(.75)':''}">${fr}${lock?`<img src="${STP}misc/lock.png" width="8" height="10" style="position:absolute;right:0;bottom:0">`:''}</span><small>${d.s||d.n}</small></button>`});
  const d=STUDY.n[stSel],r=STUDY.r[d.r],cs=stCost(stSel),ms=stMs(stSel),now=c&&c.k===stSel;stShown={k:stSel,c:cs};
  const pre=(d.p||[]).map(p=>t[p]?STUDY.n[p].n:`<span style="color:var(--dk-red,#c0392b)">${STUDY.n[p].n}</span>`).join(' + ');
  const info=`<div class="card" style="margin-top:8px"><h3>${d.n} <small>${r.n}</small></h3><p>${stEff(stSel)}</p>${pre?`<p class="muted">선행: ${pre}</p>`:''}${stGate(d.r)?'':`<p style="color:var(--dk-red,#c0392b)">${stGateTxt(d.r)}</p>`}
    ${t[stSel]?'<p class="muted">마쳤어요</p>':now?`<p class="muted">공부 중 · ${hm(Math.max(0,c.until-n))} 남음</p>`:B('e2st:0:'+stSel,'공부하기',fmt(cs)+' · '+hm(ms),!stCan(stSel)||!!c||S.money<cs)+(c?'<br><small class="muted">다른 공부를 하고 있어요</small>':'')}</div>`;
  const an=(k,w,f)=>`@keyframes ${k}{${f.map((u,i)=>Math.round(i*100/f.length)+'%{background-image:url('+STP+'frame/'+u+')}').join('')}}.${k}{background-size:${w}px ${w}px;animation:${k} ${f.length*.2}s steps(1) infinite}`;
  const css=`<style>.stw{overflow-x:auto}.stt{position:relative;width:300px;height:460px;margin:0 auto}.stn{position:absolute;padding:0;border:0;background:none;font:inherit;color:inherit;cursor:pointer;text-align:center;line-height:1}.stn small{display:block;font-size:10px;margin-top:1px;white-space:nowrap}.stn.on small{background:var(--ink);color:var(--paper)}.stf{position:absolute;left:0;top:0;width:100%;height:100%}${an('sta32',32,['study32_0.png','study32_1.png','study32_2.png','study32_3.png'])}${an('sta48',48,['study48_0.png','study48_1.png','study48_2.png','study48_3.png'])}${an('str32',32,['ready32_0.png','ready32_1.png'])}${an('str48',48,['ready48_0.png','ready48_1.png'])}</style>`;
  return `${css}<h2>원장 공부 ${t.F?`<img src="${STP}misc/badge_doctor.png" width="16" height="16" alt="박사">`:''}</h2><p class="muted">왼쪽 두 칸을 다 마쳐야 오른쪽 칸이 열려요. 한 번에 하나씩이에요. 마친 칸 ${stDone()}/${stN()}</p><div class="stw"><div class="stt">${g}</div></div>${info}<div class="row">${B('mclose','닫기','',false,'ghost')}</div>`}
// ② 샘플 받기: 광고 1번마다 고른 직원·질환(스킬 1 이상, 상한 전)에 경험치 +8→+4→+2(손재주 배수 적용), 하루 3번
const smOK=(o,t)=>!!TR[t]&&skL(o,t)>=1&&skL(o,t)<xpCapNow(),smN=()=>EX2.sm.xp.length;
function smHTML(){const s=ex2(),v=EX2.sm.xp[Math.min(s.ad.sm,smN()-1)],L=S.staff.filter(o=>o.tk&&!o.temp&&Object.keys(o.tk).some(t=>smOK(o,t)));
  return `<h2>제약회사 샘플</h2><p class="muted">광고를 보면 고른 직원의 진료스킬 하나에 경험치 +${v}을 줘요. 오늘 ${s.ad.sm}/${smN()}번 받았고, 스킬 Lv${xpCapNow()} 전까지만 올라요.</p>`+
  (s.ad.sm>=smN()?'<p>오늘 샘플은 다 받았어요</p>':L.length?L.map(o=>`<p><b>${o.name}</b><br>${Object.keys(o.tk).filter(t=>smOK(o,t)).map(t=>B('e2sm:'+o.id+':'+t,TR[t].n+' Lv'+skL(o,t),'경험 '+Math.floor((o.tx&&o.tx[t])||0)+'/'+SKL.xpNeed*skL(o,t),adLeft()<=0,'ghost')).join(' ')}</p>`).join(''):`<p class="muted">경험치를 받을 스킬이 없어요(Lv${xpCapNow()} 미만만)</p>`)+`<div class="row">${B('mclose','닫기','',false,'ghost')}</div>`}
// ③ 반짝 치아: 게임 시간 평균 90초마다 체어 하나에 10초. 누르면 그 체어 10초 진료 ×2, 지금 단계 담당이 지금 질환 경험치 +1(스킬 1 이상일 때). 돈은 없어요
function spkTick(dt){const s=ex2();S.rooms.forEach(r=>r.ch.forEach(c=>{if(c.fx>0)c.fx=Math.max(0,c.fx-dt)}));
  if(s.spk){s.spk.left-=dt;if(s.spk.left<=0)s.spk=null;return}
  if(obOn()||S.intro)return;if(!s.sp1){s.sp1=1;s.spT=Math.min(s.spT,FEEL.sp.first)}// 22판: 튜토리얼 뒤 첫 반짝 치아는 20초에 꼭
  s.spT-=dt;if(s.spT>0)return;s.spT=(early()?FEEL.sp.early:EX2.sp.every)*(.6+.8*Math.random());// 22판: 첫 3일은 40초 안팎
  const L=[];S.rooms.forEach((r,ri)=>{if(r.open)for(let ci=0;ci<r.n;ci++)L.push([ri,ci])});if(L.length){const [ri,ci]=pick(L);s.spk={ri,ci,left:EX2.sp.life};if(viewOn())sfx('ding')}}
const spkAt=(ri,ci)=>{const k=S.ex&&S.ex.s2&&S.ex.s2.spk;return !!(k&&k.ri===ri&&k.ci===ci)};
function spkTap(ri,ci){if(!spkAt(ri,ci))return false;const s=ex2(),c=S.rooms[ri].ch[ci];s.spk=null;c.fx=EX2.sp.sec;let m='진료 가속 '+EX2.sp.sec+'초';
  if(c.p){const x=curSub(c),st=x&&S.staff.find(o=>o.id===c.who),v=st?xpGive(st,x.t,EX2.sp.xp*skXpX(st)):0;if(v)m+=' · '+st.name+' 경험 +'+v}
  if(obOn())gemGive(1,'반짝 치아','obspk');if(Math.random()<EX2.sp.chain)s.spT=1;{const cc=cell(ri,ci);feel(2,{x:cc.x+cc.w/2,y:cc.y+cc.h/2,snd:'coin',p:'part/spark'})}toast('선물 받음: '+m);save();return true}
// ④ 깜짝 손님: 실제 4분 안팎마다(2배속이면 2배 드물게) 60초 머묾. 받기=하루 수입 2%(최소 3만), 광고=1시간 유입 +10%(하루 5번). 진료실3 뒤 30%는 초빙 강사
let semOpen=0;
const guGap=()=>EX2.gu.every*1000*(fastOn()?EX2.gu.fast:1)*(.7+.6*Math.random());
const guRew=()=>Math.round(Math.max(EX2.gu.min,avgDay()*EX2.gu.pct)/1000)*1000;
const semCost=(o,t)=>Math.round(trainCost(o,t)*EX2.gu.lecX/1000)*1000;// 초빙 강사 출장 세미나: 연수비(원장 공부 할인 포함)×0.7, 즉시 +1, 자리 비움 없음
function guTick(){const s=ex2(),n=Date.now(),g=s.gu;
  if(g){if(g.until>n||adRun||(g.k==='lec'&&semOpen&&!$('modal').hidden))return;s.gu=null;s.gm={k:g.k,t:n};semOpen=0;s.guN=n+guGap();return}
  if(!s.guN)s.guN=n+guGap();if(n<s.guN||obOn()||!ulOn('guest')||S.intro||(S.vil&&S.vil.sd===dayNo()))return;// 24.0.0: 빌런이 온 날은 깜짝 손님 없음
  s.gu={k:S.rooms[2]&&S.rooms[2].open&&Math.random()<EX2.gu.lec?'lec':pick(Object.keys(GUEST)),until:n+EX2.gu.life*1000};newsAdd(s.gu.k==='lec'?'초빙 강사가 왔어요':GUEST[s.gu.k])}
function guDone(){const s=ex2();s.gu=null;semOpen=0;s.guN=Date.now()+guGap();save();exRender(1)}
function semHTML(){const L=S.staff.filter(o=>o.tk&&!o.temp&&!trainOn(o)&&trainList(o).length);
  return `<h2>출장 세미나</h2><p class="muted">초빙 강사가 직원 1명의 진료스킬 하나를 바로 1 올려 줘요. 연수비의 ${Math.round(EX2.gu.lecX*100)}%이고 자리를 비우지 않아요(최대 Lv${SKL.max}).</p>`+
  (L.length?L.map(o=>`<p><b>${o.name}</b><br>${trainList(o).map(t=>{const c=semCost(o,t),l=skL(o,t);return B('e2sem:'+o.id+':'+t,TR[t].n+' Lv'+l+'→'+(l+1),fmt(c),S.money<c,'ghost')}).join(' ')}</p>`).join(''):'<p class="muted">올릴 수 있는 직원이 없어요</p>')+`<div class="row">${B('mclose','닫기','',false,'ghost')}</div>`}
function e2Tick(dt){stTick();spkTick(dt);guTick()}
function e2Study(){const s=ex2(),c=s.cur,n=Date.now(),ok=rlv()>=STUDY.rl,sl=smN()-s.ad.sm,al=adLeft()>0,d=c&&STUDY.n[c.k];
  return `<div class="xcard"><h4>원장 공부 <small>${d?d.n+' · '+hm(Math.max(0,c.until-n))+' 남음':ok?'마친 칸 '+stDone()+'/'+stN():'평판 Lv '+STUDY.rl+'부터 열려요'}</small></h4>${d?`<p class="muted">끝나면 ${stEff(c.k)} · 마친 칸 ${stDone()}/${stN()}</p>`:''}${s.inf>n?`<p class="muted">손님 덕분에 유입 +${Math.round(EX2.gu.inf*100)}% · ${hm(s.inf-n)} 남음</p>`:''}
  <div class="xrow">${xb('e2stm','공부 고르기','',!ok)}${c?xb('gemst','지금 끝내기 '+gemP(gemStCost(c)),'gemx'+((S.gem||0)<gemStCost(c)?' dim':'')):''}${c&&s.ad.st<STUDY.ad?xb('e2stad',(S.noAds?'바로 받기 · ':'▶ 광고 보고 ')+STUDY.adMin+'분 줄이기 '+(STUDY.ad-s.ad.st)+'/'+STUDY.ad,'gold',!al):''}${xb('e2smm',(S.noAds?'바로 받기 · ':'▶ ')+'샘플 받기 '+sl+'/'+smN(),'',sl<=0||!al)}</div></div>`}
// 22판: 공부(Lv5) 전 3일차부터는 샘플 받기만 따로
function e2Sample(){const sl=smN()-ex2().ad.sm;return `<div class="xcard"><h4>제약회사 샘플</h4><div class="xrow">${xb('e2smm',(S.noAds?'바로 받기 · ':'▶ ')+'샘플 받기 '+sl+'/'+smN(),'',sl<=0||adLeft()<=0)}</div></div>`}
function e2Guest(){const s=ex2(),g=s.gu;if(!g)return gemGuCard(s);const t=`<small>남은 시간 ${Math.max(0,Math.ceil((g.until-Date.now())/1000))}초</small>`,st=' style="border-color:#d69a00"';
  if(g.k==='lec')return `<div class="xcard xoff"${st}><h4>초빙 강사가 왔어요 ${t}</h4><p>출장 세미나: 진료스킬 바로 +1 · 연수비의 ${Math.round(EX2.gu.lecX*100)}% · 자리 비움 없음</p><div class="xrow">${xb('e2lec','출장 세미나','gold')}</div></div>`;
  const ad=s.ad.gu>=EX2.gu.ad?xb('e2guad','오늘 손님 광고는 다 봤어요','gold',1):adLeft()>0?xb('e2guad',(S.noAds?'바로 받기 · ':'▶ 광고 보고 ')+hm(EX2.gu.infMin*60000)+' 유입 +'+Math.round(EX2.gu.inf*100)+'%','gold'):xb('e2guad','광고 소진 · '+adWait()+' 뒤 갱신','gold xoff-ad',1);
  return `<div class="xcard xoff"${st}><h4>${GUEST[g.k]} ${t}</h4><div class="xrow">${xb('e2gu','받기 +'+fmt(guRew()))}${ad}</div></div>`}
function e2Act(k,n,w){const s=ex2();
  if(k==='e2stm')return stOpen();
  if(k==='e2sel'){stSel=w;return stOpen()}
  if(k==='e2st'){const d=STUDY.n[w];if(!d||s.cur||!stCan(w))return;const c=stShown&&stShown.k===w&&!$('modal').hidden?stShown.c:stCost(w),ms=stMs(w);if(!spend(c))return;s.cur={k:w,until:Date.now()+ms};closeModal();toast(d.n+' 공부를 시작했어요('+hm(ms)+')');save();return exRender(1)}
  if(k==='e2stad'){if(s.cur&&s.ad.st<STUDY.ad)adShow(()=>{const t=ex2();t.ad.st++;if(t.cur)t.cur.until-=STUDY.adMin*60000;stTick()});return}
  if(k==='e2smm')return modal(smHTML());
  if(k==='e2sm'){const o=S.staff.find(x=>x.id===n);if(!o||!smOK(o,w)||s.ad.sm>=smN())return;adShow(()=>{const t=ex2(),v=EX2.sm.xp[Math.min(t.ad.sm,smN()-1)];t.ad.sm++;const g=xpGive(o,w,v*skXpX(o));toast('샘플 받기: '+o.name+' '+TR[w].n+' 경험 +'+g)});return}
  if(k==='e2gu'){if(!s.gu||s.gu.k==='lec')return;const v=guRew();S.money+=v;S.earned=(S.earned||0)+v;sfx('coin');toast('손님 보너스 '+fmt(v));return guDone()}
  if(k==='e2guad'){if(!s.gu||s.gu.k==='lec'||s.ad.gu>=EX2.gu.ad)return;adShow(()=>{const t=ex2();if(!t.gu||t.gu.k==='lec')return;t.ad.gu++;t.inf=Date.now()+EX2.gu.infMin*60000;S.arrT=Math.min(S.arrT||0,arrival());toast(hm(EX2.gu.infMin*60000)+' 동안 환자 유입 +'+Math.round(EX2.gu.inf*100)+'%');guDone()});return}
  if(k==='e2lec'){if(s.gu&&s.gu.k==='lec'){semOpen=1;modal(semHTML())}return}
  if(k==='e2sem'){const o=S.staff.find(x=>x.id===n);if(!o||!s.gu||s.gu.k!=='lec'||trainOn(o)||!trainList(o).includes(w)||!spend(semCost(o,w)))return;const l=skL(o,w)+1;o.tk[w]=l;sfx('up');toast(o.name+' '+TR[w].n+' 스킬 Lv'+l+'로 올랐어요(출장 세미나)');semOpen=0;closeModal();guDone();save();return}}
{const e=$('extra');if(e&&e.addEventListener)e.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-x]');if(b&&!b.disabled){sfx('tap');exClick(b.dataset.x)}})}
