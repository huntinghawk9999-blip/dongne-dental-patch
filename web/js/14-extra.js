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
function adLeft(){const x=exS();if(x.adDay!==adToday()){x.adDay=adToday();x.adN=0}return EX.adMax-x.adN}
let adRun=0;
function adShow(done){if(adRun)return;if(adLeft()<=0)return toast('오늘 볼 수 있는 광고를 다 봤어요(하루 '+EX.adMax+'번)');
  let s=EX.adSec;adRun=1;modal(`<h2>광고 보는 중</h2><div class="adbox">시제품 모의 광고<b id="adsec2">${s}초</b>실제 광고가 아니에요</div>`);
  // 창을 닫으면(뒤로 가기 포함) 보상 없이 멈춰요
  const h=setInterval(()=>{s--;const e=$('adsec2'),open=e&&!$('modal').hidden;if(open)e.textContent=s+'초';if(s>0&&open)return;clearInterval(h);adRun=0;if(!open)return;exS().adN++;closeModal();done();save();exRender(1)},1000)}
// ── ① 방치 정산 카드: settle()이 #extra가 보이면 창 대신 여기에 쌓아요. 게임은 멈추지 않아요
function offCard(p){const x=exS(),o=x.off||{money:0,pat:0,miss:0,away:0,capped:false};
  o.money+=p.money;o.pat+=p.pat;o.miss+=p.miss;o.away+=p.away;o.capped=o.capped||p.capped;x.off=o;save();exRender(1)}
function offClaim(m){const x=exS(),o=x.off;if(!o)return;const v=o.money*m;S.money+=v;S.earned=(S.earned||0)+v;S.served+=o.pat;S.missed+=o.miss;x.off=null;
  sfx('coin');toast('방치 수익 '+fmt(v)+' 받았어요'+(m>1?'(광고 ×2)':''));save();exRender(1)}
// ── ② 오늘의 진료 목표: 게임 하루마다 3개. 보상은 그날 수입의 7%(최소 1만 원), 3개 다 받으면 선물 상자 10%(최소 3만 원). 임시값
function goalsNew(){const x=exS(),un=(S.unl||[]).filter(t=>TR[t]),lv=typeof rlv==='function'?rlv():1,pick=un.slice().sort(()=>Math.random()-.5).slice(0,1);
  x.goals=[{k:'serve',n:6+Math.min(10,Math.floor(lv/2)),c:0,got:0},...pick.map(t=>({k:'tr',tr:t,n:3,c:0,got:0})),{k:'zero',n:1,c:0,got:0}];
  while(x.goals.length<3)x.goals.splice(1,0,{k:'serve',n:3,c:0,got:0});x.box=0;x.inc=0;x.day=dayNo()}
// '대기 0명으로 하루 마감'은 날이 바뀌는 순간 대기실이 비어 있으면 저절로 받아요(자리 비운 사이 넘어간 날은 빼요)
function exDay(){const x=exS();if(x.day!==dayNo()){const z=x.goals.find(g=>g.k==='zero');
  if(z&&!z.got&&dayNo()-x.day===1&&!S.pending&&!x.off&&!S.queue.length){z.c=1;z.v=goalRew()}
    dayEndPay(x);goalsNew()}return x}
// 18.0.8(G1): 상자는 3개(대기 0명 포함) 모두 달성해야 열려요. 대기 0명은 마감 때 정해지니, 그때 못 받은 목표·상자를 한꺼번에 넣어 줘요
function dayEndPay(x){let v=0;x.goals.forEach(g=>{if(!g.got&&g.c>=g.n){g.got=1;v+=g.v??goalRew()}});if(!x.box&&x.goals.length&&x.goals.every(g=>g.got)){x.box=1;v+=boxRew()}
  if(v){S.money+=v;S.earned=(S.earned||0)+v;toast('어제 진료 목표 보상 '+fmt(v)+(x.box?' (선물 상자 포함)':''))}}
// 코디네이터 자동 상담 결과: 1시간(게임 시간)마다 한 줄로 요약, 비싼 진료(×3 이상) 수락은 따로 한 줄
function exCons(ok,c){const x=exS(),s=x.cs||(x.cs={n:0,ok:0,t:Date.now()});s.n++;if(ok)s.ok++;if(ok&&c.x>=3)newsAdd('코디네이터 상담: '+c.n+' 수락')}
function exConsSum(){const x=exS(),s=x.cs;if(!s||!s.n||Date.now()-s.t<DAY/24)return;newsAdd('지난 1시간 상담 '+s.n+'건 중 '+s.ok+'건 수락');x.cs={n:0,ok:0,t:Date.now()}}
function exDone(p,fee){const x=exDay();x.inc+=Math.max(0,fee||0);x.goals.forEach(g=>{if(g.k==='serve'||(g.k==='tr'&&trsOf(p).includes(g.tr))){g.c=Math.min(g.n,g.c+1);if(g.c>=g.n&&g.v==null)g.v=goalRew()}})}// 18판: 보상은 달성 순간 수입 기준으로 고정(g.v)
const goalTxt=g=>g.k==='serve'?'환자 '+g.n+'명 진료하기':g.k==='zero'?'대기 0명으로 하루 마감':TR[g.tr].n+' '+g.n+'건';
const goalRew=()=>Math.max(EX.goalMin,Math.round(exS().inc*EX.goalPct/1000)*1000),boxRew=()=>Math.max(EX.boxMin,Math.round(exS().inc*EX.boxPct/1000)*1000);
function goalClaim(i){const x=exDay(),g=x.goals[i];if(!g||g.got||g.c<g.n)return;g.got=1;const v=g.v??goalRew();S.money+=v;S.earned=(S.earned||0)+v;sfx('coin');toast('진료 목표 달성! '+fmt(v));save();exRender(1)}
function boxClaim(){const x=exDay();if(x.box||!x.goals.every(g=>g.got))return;x.box=1;const v=boxRew();S.money+=v;S.earned=(S.earned||0)+v;sfx('up');toast('선물 상자: '+fmt(v));save();exRender(1)}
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
  if(o)h+=`<div class="xcard xoff"><h4>자리 비운 사이 <small>${hm(o.away)}${o.capped?' · 상한까지만':''}</small></h4><p>진료 ${o.pat}명 · 수입 <b>${fmt(o.money)}</b></p>${o.capped?'<p class="muted">상한을 넘긴 시간은 진료가 멈추고, 그동안 월급·임대료·세금은 반값만 나가요</p>':''}<div class="xrow">${xb('off1','받기')}${(adLeft()>0?xb('off2','▶ 광고 보고 ×2','gold'):xb('off2','광고 소진 · '+adWait()+' 뒤 갱신','gold xoff-ad',1))}</div></div>`;
  const cs=consOn()?exCards():[];
  if(consOn()){h+=`<div class="xcard"><h4>상담 <small>방침</small></h4><div class="xrow">${Object.keys(CPOL).map(k=>xb('pol:'+k,CPOL[k].n,x.pol===k?'on':'')).join('')}</div><p class="muted">${CPOL[x.pol].d}</p>`;
    cs.forEach(({ri,ci,p})=>{const cx=p.cx,key=ri+':'+ci,cp=consP();
      h+=`<div class="xcons${exFocusKey===key?' focus':''}" data-card="${key}"><p><b>진료실 ${ri+1} · ${AGE[ageOf(p)].n} ${trName(p)}</b> · 예산 ${CONS.bud[p.bud].n} · 관심 ${CONS.int[p.int]}</p>
      <div class="xrow">${xb(`c:${key}:k:base`,'기본만',cx.k==='base'?'on':'')}${cx.ks.map(k=>{const c=CONS.card[k];return xb(`c:${key}:k:${k}`,`${c.n} ×${c.x} · ${Math.round(Math.min(1,consAcc(p,k,cx.e,cp)+CONS.man)*100)}%`,(cx.k===k?'on':'')+(c.x>CONS.bud[p.bud].cap?' warn':''))}).join('')}</div>
      <div class="xrow">${Object.keys(CONS.exp).map(e=>xb(`c:${key}:e:${e}`,CONS.exp[e].n,cx.e===e?'on':'')).join('')}</div>
      <div class="xrow">${xb(`c:${key}:go:1`,'상담하기','gold',!cx.k)}${xb(`c:${key}:auto:1`,'코디에게 맡기기')}</div></div>`});
    if(!cs.length)h+=`<p class="muted">비싼 진료 상담이 생기면 여기에 카드로 남아요(최대 ${EX.cards}장)</p>`;h+='</div>'}
  const all=x.goals.every(g=>g.got);
  h+=`<div class="xcard"><h4>오늘의 진료 목표 <small>${x.day}일차</small></h4>${x.goals.map((g,i)=>`<div class="xgoal${g.got?' done':''}"><span>${g.got?'✔':g.c>=g.n&&g.k!=='zero'?'★':'□'} ${goalTxt(g)}</span><span>${g.got?'받음':g.k==='zero'?'마감 때 대기 '+S.queue.length+'명':g.c>=g.n?xb('g:'+i,'받기 '+fmt(g.v??goalRew()),'gold'):g.c+'/'+g.n}</span></div>`).join('')}
    <div class="xrow">${x.box?'<span class="muted">선물 상자를 받았어요</span>':xb('box','🎁 선물 상자'+(all?' '+fmt(boxRew()):' (3개 다 하면 · 대기 0명은 마감 때)'),'gold',!all)}</div></div>`;
  h+=e2Study()+`${typeof xrCard==='function'?xrCard():''}`+e2Guest()+`<div class="xcard"><h4>동네 소식</h4><div class="xnews">${x.news.length?x.news.map(n=>`<p><small>${n.d}일</small> ${n.m}</p>`).join(''):'<p class="muted">아직 소식이 없어요</p>'}</div></div>`;
  return h}
let exLast='',exT=0;
function exRender(force){if(!exOn())return;const n=Date.now();if(!force&&n-exT<500)return;exT=n;const h=exHTML();if(h===exLast)return;const e=$('extra'),st=e.scrollTop;e.innerHTML=h;e.scrollTop=st;exLast=h}
function exTick(){exDay();exConsSum();exRender()}
function exClick(a){const p=a.split(':');
  if(a==='off1')offClaim(1);else if(a==='off2')adShow(()=>offClaim(2));else if(p[0]==='g')goalClaim(+p[1]);else if(a==='box')boxClaim();
  else if(p[0]==='pol'){exS().pol=p[1];save();exRender(1)}else if(p[0]==='c')cardAct(+p[1],+p[2],p[3],p[4]);else if(p[0]==='xr'&&typeof xrClick==='function')xrClick(p[1]);else if(p[0].startsWith('e2'))e2Act(p[0],+p[1],p[2])}
// ── 20판 부가 콘텐츠 2단계(docs/extra-content-plan.md 9절, 결정 S1~S3). 수치는 01-data.js의 EX2 한곳에 있어요
// 원장 공부(돈+실제 시간, 진료스킬 보조 4갈래) · 샘플 받기(광고→경험치) · 반짝 치아(가속+경험치) · 깜짝 손님(받기=작은 돈, 광고=유입 +10%, 진료실3 뒤 초빙 강사)
const STUDY={edu:{n:'교육 체계',d:l=>'진료 경험치 +'+Math.round(EX2.st.edu*100*l)+'%'},
  tra:{n:'연수 협약',d:l=>'연수 비용 -'+Math.round(EX2.st.trC*100*l)+'% · 연수 시간 -'+Math.round(EX2.st.trT*100*l)+'%'},
  hire:{n:'인재 네트워크',d:l=>'구인 때 고급 스킬 +'+Math.round(EX2.st.has*100*l)+'%p · 특기 +'+Math.round(EX2.st.ace*100*l)+'%p · 네임드 +'+Math.round(EX2.st.nm*100*l)+'%p'},
  care:{n:'환자 응대',d:l=>'자물쇠 환자 대기 +'+Math.round(EX2.st.wait*100*l)+'% · 나쁜 소문 빨리 빠짐 +'+Math.round(EX2.st.bad*100*l)+'%'}};
const GUEST={blog:'리뷰 블로거가 진료를 받고 갔어요',pharm:'옆 동네 약사님이 인사 왔어요',stud:'치위생과 실습생이 견학 왔어요'};
function ex2(){const x=exS();if(!x.s2)x.s2={lv:{},cur:null,ad:{},spk:null,spT:EX2.sp.every,gu:null,guN:0,inf:0};const s=x.s2;if(s.ad.d!==adToday())s.ad={d:adToday(),st:0,sm:0,gu:0};return s}
// 경험치 주기: 경험 상한(SKL.xpCap) 안에서만 올라요. 넘친 경험치는 다음 레벨로 넘겨요
function xpGive(s,t,v){let sl=skL(s,t);if(!sl||sl>=SKL.xpCap||!TR[t])return 0;s.tx=s.tx||{};s.tx[t]=(s.tx[t]||0)+v;let up=0;while(sl<SKL.xpCap&&s.tx[t]>=SKL.xpNeed*sl){s.tx[t]-=SKL.xpNeed*sl;sl++;up=1}
  s.tk[t]=sl;if(sl>=SKL.xpCap)s.tx[t]=0;if(up)toast(s.name+' '+TR[t].n+' 스킬 Lv'+sl+'로 올랐어요');return Math.round(v*10)/10}
// ① 원장 공부: 비용 = max(최솟값, 하루 평균 수입×배수). Lv1~2 평판 5부터, Lv3~5 진료실3 뒤. 한 번에 하나
const stOpen=l=>l<=2?rlv()>=EX2.st.rl:!!(S.rooms[2]&&S.rooms[2].open);
const stCost=k=>{const l=stLv(k);return l>=EX2.st.max?0:Math.round(Math.max(EX2.st.min[l],avgDay()*EX2.st.mul[l])/10000)*10000};
function stTick(){const s=ex2(),c=s.cur;if(!c||c.until>Date.now())return;s.lv[c.k]=Math.max(stLv(c.k),c.lv);s.cur=null;sfx('up');toast(STUDY[c.k].n+' Lv'+c.lv+' 공부를 마쳤어요');save()}
function stHTML(){const s=ex2(),c=s.cur;
  return `<h2>원장 공부</h2><p class="muted">돈과 실제 시간을 들여 병원 전체를 키워요. 한 번에 하나씩이에요.${c?' 지금 '+STUDY[c.k].n+' 공부 중이에요.':''}</p>`+Object.keys(STUDY).map(k=>{const d=STUDY[k],l=stLv(k),cost=stCost(k),op=stOpen(l+1);
    return `<p><b>${d.n}</b> <small class="muted">Lv${l}/${EX2.st.max}${l?' · '+d.d(l):''}</small><br>${l>=EX2.st.max?'<small class="muted">다 배웠어요</small>':B('e2st:0:'+k,'Lv'+(l+1)+' 공부하기',d.d(l+1)+' · '+fmt(cost)+' · '+hm(EX2.st.m[l]*60000),!op||!!c||S.money<cost)+(op?'':'<br><small class="muted">'+(l+1<=2?'평판 Lv '+EX2.st.rl+'부터':'진료실 3을 열면')+' 열려요</small>')}</p>`}).join('')+`<div class="row">${B('mclose','닫기','',false,'ghost')}</div>`}
// ② 샘플 받기: 광고 1번마다 고른 직원·질환(스킬 1 이상, 상한 전)에 경험치 +8→+4→+2(손재주 배수 적용), 하루 3번
const smOK=(o,t)=>!!TR[t]&&skL(o,t)>=1&&skL(o,t)<SKL.xpCap,smN=()=>EX2.sm.xp.length;
function smHTML(){const s=ex2(),v=EX2.sm.xp[Math.min(s.ad.sm,smN()-1)],L=S.staff.filter(o=>o.tk&&!o.temp&&Object.keys(o.tk).some(t=>smOK(o,t)));
  return `<h2>제약회사 샘플</h2><p class="muted">광고를 보면 고른 직원의 진료스킬 하나에 경험치 +${v}을 줘요. 오늘 ${s.ad.sm}/${smN()}번 받았고, 스킬 Lv${SKL.xpCap} 전까지만 올라요.</p>`+
  (s.ad.sm>=smN()?'<p>오늘 샘플은 다 받았어요</p>':L.length?L.map(o=>`<p><b>${o.name}</b><br>${Object.keys(o.tk).filter(t=>smOK(o,t)).map(t=>B('e2sm:'+o.id+':'+t,TR[t].n+' Lv'+skL(o,t),'경험 '+Math.floor((o.tx&&o.tx[t])||0)+'/'+SKL.xpNeed*skL(o,t),adLeft()<=0,'ghost')).join(' ')}</p>`).join(''):`<p class="muted">경험치를 받을 스킬이 없어요(Lv${SKL.xpCap} 미만만)</p>`)+`<div class="row">${B('mclose','닫기','',false,'ghost')}</div>`}
// ③ 반짝 치아: 게임 시간 평균 90초마다 체어 하나에 10초. 누르면 그 체어 10초 진료 ×2, 지금 단계 담당이 지금 질환 경험치 +1(스킬 1 이상일 때). 돈은 없어요
function spkTick(dt){const s=ex2();S.rooms.forEach(r=>r.ch.forEach(c=>{if(c.fx>0)c.fx=Math.max(0,c.fx-dt)}));
  if(s.spk){s.spk.left-=dt;if(s.spk.left<=0)s.spk=null;return}
  if(tutOn()||S.intro)return;s.spT-=dt;if(s.spT>0)return;s.spT=EX2.sp.every*(.6+.8*Math.random());
  const L=[];S.rooms.forEach((r,ri)=>{if(r.open)for(let ci=0;ci<r.n;ci++)L.push([ri,ci])});if(L.length){const [ri,ci]=pick(L);s.spk={ri,ci,left:EX2.sp.life}}}
const spkAt=(ri,ci)=>{const k=S.ex&&S.ex.s2&&S.ex.s2.spk;return !!(k&&k.ri===ri&&k.ci===ci)};
function spkTap(ri,ci){if(!spkAt(ri,ci))return false;const s=ex2(),c=S.rooms[ri].ch[ci];s.spk=null;c.fx=EX2.sp.sec;let m='진료 가속 '+EX2.sp.sec+'초';
  if(c.p){const x=curSub(c),st=x&&S.staff.find(o=>o.id===c.who),v=st?xpGive(st,x.t,EX2.sp.xp*skXpX(st)):0;if(v)m+=' · '+st.name+' 경험 +'+v}
  if(Math.random()<EX2.sp.chain)s.spT=1;sfx('coin');toast('선물 받음: '+m);save();return true}
// ④ 깜짝 손님: 실제 4분 안팎마다(2배속이면 2배 드물게) 60초 머묾. 받기=하루 수입 2%(최소 3만), 광고=1시간 유입 +10%(하루 5번). 진료실3 뒤 30%는 초빙 강사
let semOpen=0;
const guGap=()=>EX2.gu.every*1000*(fastOn()?EX2.gu.fast:1)*(.7+.6*Math.random());
const guRew=()=>Math.round(Math.max(EX2.gu.min,avgDay()*EX2.gu.pct)/1000)*1000;
const semCost=(o,t)=>Math.round(trainCost(o,t)*EX2.gu.lecX/1000)*1000;// 초빙 강사 출장 세미나: 연수비(원장 공부 할인 포함)×0.7, 즉시 +1, 자리 비움 없음
function guTick(){const s=ex2(),n=Date.now(),g=s.gu;
  if(g){if(g.until>n||adRun||(g.k==='lec'&&semOpen&&!$('modal').hidden))return;s.gu=null;semOpen=0;s.guN=n+guGap();return}
  if(!s.guN)s.guN=n+guGap();if(n<s.guN||tutOn()||S.intro)return;
  s.gu={k:S.rooms[2]&&S.rooms[2].open&&Math.random()<EX2.gu.lec?'lec':pick(Object.keys(GUEST)),until:n+EX2.gu.life*1000};newsAdd(s.gu.k==='lec'?'초빙 강사가 왔어요':GUEST[s.gu.k])}
function guDone(){const s=ex2();s.gu=null;semOpen=0;s.guN=Date.now()+guGap();save();exRender(1)}
function semHTML(){const L=S.staff.filter(o=>o.tk&&!o.temp&&!trainOn(o)&&trainList(o).length);
  return `<h2>출장 세미나</h2><p class="muted">초빙 강사가 직원 1명의 진료스킬 하나를 바로 1 올려 줘요. 연수비의 ${Math.round(EX2.gu.lecX*100)}%이고 자리를 비우지 않아요(최대 Lv${SKL.max}).</p>`+
  (L.length?L.map(o=>`<p><b>${o.name}</b><br>${trainList(o).map(t=>{const c=semCost(o,t),l=skL(o,t);return B('e2sem:'+o.id+':'+t,TR[t].n+' Lv'+l+'→'+(l+1),fmt(c),S.money<c,'ghost')}).join(' ')}</p>`).join(''):'<p class="muted">올릴 수 있는 직원이 없어요</p>')+`<div class="row">${B('mclose','닫기','',false,'ghost')}</div>`}
function e2Tick(dt){stTick();spkTick(dt);guTick()}
function e2Study(){const s=ex2(),c=s.cur,n=Date.now(),ok=rlv()>=EX2.st.rl,sl=smN()-s.ad.sm,al=adLeft()>0;
  return `<div class="xcard"><h4>원장 공부 <small>${c?STUDY[c.k].n+' Lv'+c.lv+' · '+hm(Math.max(0,c.until-n))+' 남음':ok?'쉬는 중':'평판 Lv '+EX2.st.rl+'부터 열려요'}</small></h4>${c?`<p class="muted">끝나면 ${STUDY[c.k].d(c.lv)}</p>`:''}${s.inf>n?`<p class="muted">손님 덕분에 유입 +${Math.round(EX2.gu.inf*100)}% · ${hm(s.inf-n)} 남음</p>`:''}
  <div class="xrow">${xb('e2stm','공부 고르기','',!ok)}${c&&s.ad.st<EX2.st.ad?xb('e2stad','▶ 광고 보고 '+EX2.st.adMin+'분 줄이기 '+(EX2.st.ad-s.ad.st)+'/'+EX2.st.ad,'gold',!al):''}${xb('e2smm','▶ 샘플 받기 '+sl+'/'+smN(),'',sl<=0||!al)}</div></div>`}
function e2Guest(){const s=ex2(),g=s.gu;if(!g)return '';const t=`<small>남은 시간 ${Math.max(0,Math.ceil((g.until-Date.now())/1000))}초</small>`,st=' style="border-color:#d69a00"';
  if(g.k==='lec')return `<div class="xcard xoff"${st}><h4>초빙 강사가 왔어요 ${t}</h4><p>출장 세미나: 진료스킬 바로 +1 · 연수비의 ${Math.round(EX2.gu.lecX*100)}% · 자리 비움 없음</p><div class="xrow">${xb('e2lec','출장 세미나','gold')}</div></div>`;
  const ad=s.ad.gu>=EX2.gu.ad?xb('e2guad','오늘 손님 광고는 다 봤어요','gold',1):adLeft()>0?xb('e2guad','▶ 광고 보고 '+hm(EX2.gu.infMin*60000)+' 유입 +'+Math.round(EX2.gu.inf*100)+'%','gold'):xb('e2guad','광고 소진 · '+adWait()+' 뒤 갱신','gold xoff-ad',1);
  return `<div class="xcard xoff"${st}><h4>${GUEST[g.k]} ${t}</h4><div class="xrow">${xb('e2gu','받기 +'+fmt(guRew()))}${ad}</div></div>`}
function e2Act(k,n,w){const s=ex2();
  if(k==='e2stm')return modal(stHTML());
  if(k==='e2st'){const d=STUDY[w],l=stLv(w),c=stCost(w);if(!d||s.cur||l>=EX2.st.max||!stOpen(l+1)||!spend(c))return;s.cur={k:w,lv:l+1,until:Date.now()+EX2.st.m[l]*60000};closeModal();toast(d.n+' Lv'+(l+1)+' 공부를 시작했어요('+hm(EX2.st.m[l]*60000)+')');save();return exRender(1)}
  if(k==='e2stad'){if(s.cur&&s.ad.st<EX2.st.ad)adShow(()=>{const t=ex2();t.ad.st++;if(t.cur)t.cur.until-=EX2.st.adMin*60000;stTick()});return}
  if(k==='e2smm')return modal(smHTML());
  if(k==='e2sm'){const o=S.staff.find(x=>x.id===n);if(!o||!smOK(o,w)||s.ad.sm>=smN())return;adShow(()=>{const t=ex2(),v=EX2.sm.xp[Math.min(t.ad.sm,smN()-1)];t.ad.sm++;const g=xpGive(o,w,v*skXpX(o));toast('샘플 받기: '+o.name+' '+TR[w].n+' 경험 +'+g)});return}
  if(k==='e2gu'){if(!s.gu||s.gu.k==='lec')return;const v=guRew();S.money+=v;S.earned=(S.earned||0)+v;sfx('coin');toast('손님 보너스 '+fmt(v));return guDone()}
  if(k==='e2guad'){if(!s.gu||s.gu.k==='lec'||s.ad.gu>=EX2.gu.ad)return;adShow(()=>{const t=ex2();if(!t.gu||t.gu.k==='lec')return;t.ad.gu++;t.inf=Date.now()+EX2.gu.infMin*60000;S.arrT=Math.min(S.arrT||0,arrival());toast(hm(EX2.gu.infMin*60000)+' 동안 환자 유입 +'+Math.round(EX2.gu.inf*100)+'%');guDone()});return}
  if(k==='e2lec'){if(s.gu&&s.gu.k==='lec'){semOpen=1;modal(semHTML())}return}
  if(k==='e2sem'){const o=S.staff.find(x=>x.id===n);if(!o||!s.gu||s.gu.k!=='lec'||trainOn(o)||!trainList(o).includes(w)||!spend(semCost(o,w)))return;const l=skL(o,w)+1;o.tk[w]=l;sfx('up');toast(o.name+' '+TR[w].n+' 스킬 Lv'+l+'로 올랐어요(출장 세미나)');semOpen=0;closeModal();guDone();save();return}}
{const e=$('extra');if(e&&e.addEventListener)e.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-x]');if(b&&!b.disabled){sfx('tap');exClick(b.dataset.x)}})}
