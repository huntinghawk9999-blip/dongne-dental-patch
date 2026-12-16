// 21판 보석 화폐(docs/gem-plan.md, 결정 G1~G6). 얻는 곳·쓰는 곳은 모두 gemGive·gemSpend(쓸 때는 gemAsk)만 불러요
// 수치는 모두 GEM 한곳에. 날짜 한도(하루·7일)는 광고처럼 실제 날짜 기준이에요
const GEM={
  att:[5,5,5,10,5,5,20],// 출석 7일 주기(합 55)
  rep:5,repMax:30,// 평판 오를 때 환산 옛 Lv(rq) 2~30마다 — 개정 2 Lv500에서도 같은 날에 받게
  xr:1,xrDay:3,// 방사선 퍼즐 성공 1개, 하루 3번까지
  goal:3,// 오늘의 진료 목표 3개 모두(선물 상자)
  named:20,// 네임드 첫 영입(네임드마다 한 번)
  ad:3,adDay:2,// 광고 보고 보석, 하루 2번(광고 10번 한도에 같이 셈)
  score:[10,30,80,200],// 진료력 고비 1천·1만·10만·100만(진료력 기능이 gemGive로 씀)
  gen:[0,0,5,10,20,40],// 체어 세대 교체(2~5세대, 세대마다 처음 한 번, 칸 번호=세대)
  adSkip:3,// 광고 없이 광고 보상 받기
  spd:10,spdMin:60,// 2배속 1시간
  stPer:10,// 원장 공부: 남은 10분당 1개(올림)
  trPer:1,// 연수: 남은 1분당 1개(최소 1)
  film:3,filmDay:3,// 방사선 필름 +1, 하루 3번
  head:150,headDays:7,// 네임드 헤드헌팅, 7일에 한 번(진료실 3 뒤)
  ace:30,// 구인 공고 특기 1명 확정
  gu:5,guMin:10,guDay:3,// 놓친 깜짝 손님 다시 부르기: 10분 안, 하루 3번
  cash:30,cashMin:500000,cashLog:3,// 급한 돈: 하루 평균 수입 1일치, 하루 1번(기록 3일 미만이면 50만 원)
  ask2:50,// 이만큼 넘게 쓰면 한 번 더 물어요
  log:30,// 기록 남길 건수
  shop:[{k:'handful',n:'보석 한 줌',g:100,w:1200},{k:'pouch',n:'보석 주머니',g:550,w:5900,d:'+10%'},{k:'chest',n:'보석 상자',g:1200,w:11000,d:'+20%'},
    {k:'first',n:'첫 구매 묶음',g:300,w:1900,d:'2배속 3시간 · 한 번만'},{k:'open',n:'개원 기념 묶음',g:500,w:9900,d:'광고 제거 · 한 번만'}]};
const GP='assets/v2/gem/';
function gemS(){if(typeof S.gem!=='number')S.gem=0;if(!S.gemLog)S.gemLog=[];if(!S.gemOnce)S.gemOnce={};if(!S.att)S.att={d:'',n:0};return S}
function gemD(){gemS();const t=adToday();if(!S.gemD||S.gemD.d!==t)S.gemD={d:t,got:0,ad:0,xr:0,film:0,gu:0,cash:0};return S.gemD}
const gemFmt=n=>n<=9999?String(n):(Math.floor(n/1000)/10).toFixed(1).replace(/\.0$/,'')+'만';
const gemIco=z=>`<img class="gico" src="${GP}gem${z}.png" width="${z<16?16:z}" height="${z<16?16:z}" alt="보석">`;
const gemP=n=>gemIco(8)+n;// 단추 가격 표시 ◆n
const gemCls=n=>'gemb'+((S.gem||0)<n?' dim':'');
// ── 얻기: 일회 키(once)가 있으면 한 번만 줘요. 받으면 HUD로 날아가고 토스트(동네 소식에도 남음)
function gemGive(n,why,once){gemS();n=Math.round(n);if(!(n>0))return 0;if(once){if(S.gemOnce[once])return 0;S.gemOnce[once]=1}
  S.gem+=n;gemD().got+=n;gemLog(n,why);feel(3,{snd:'coin'});toast('보석 +'+n+' · '+why);gemFly(n);save();return n}
const gemAdd=(n,why)=>gemGive(n,why);// 다른 기능(진료력 등)이 부르는 입구
function gemLog(n,why){S.gemLog.unshift({d:typeof dayNo==='function'?dayNo():0,n,m:why});if(S.gemLog.length>GEM.log)S.gemLog.length=GEM.log}
// ── 쓰기: 모자라면 안내하고 false
function gemShort(n){sfx('no');toast('보석이 '+(n-(S.gem||0))+'개 모자라요 · 출석·진료 목표로 모을 수 있어요');return false}
function gemSpend(n,why){gemS();if(S.gem<n)return gemShort(n);S.gem-=n;gemLog(-n,why);sfx('buy');save();return true}
let gemPend=null;
function gemAsk(n,what,fn){gemS();if(S.gem<n)return gemShort(n);gemPend={n,what,fn,step:0};
  modal(`<h2>${gemIco(32)} 보석 쓰기</h2><p>${what}에 보석 ${n}개를 쓸까요? (남은 보석 ${S.gem-n})</p><div class="row">${B('gemok','쓸게요',gemP(n),false,'gemb')}${B('mclose','그만둘게요','',false,'ghost')}</div>`)}
// ── 날아가기 연출(fly0~3). 화면이 없으면(시험) 건너뛰어요
function gemFly(n){try{const b=document.body,t=$('gbtn');if(!b||!b.appendChild||!t||!t.getBoundingClientRect)return;const r=t.getBoundingClientRect(),st=$('stage').getBoundingClientRect();
  const k=Math.min(6,Math.max(1,Math.ceil(n/10)));for(let i=0;i<k;i++){const e=document.createElement('img');e.className='gfly';e.alt='';e.src=GP+'fly0.png';
    const x0=st.left+st.width/2+(i-k/2)*14,y0=st.top+st.height/2,x1=r.left+8,y1=r.top+r.height/2-8;e.style.left=x0+'px';e.style.top=y0+'px';b.appendChild(e);
    let f=0,s=0;const h=setInterval(()=>{f++;e.src=GP+'fly'+(f%4)+'.png';s=Math.min(1,f/(14+i*2));const q=s*s;e.style.left=(x0+(x1-x0)*q)+'px';e.style.top=(y0+(y1-y0)*s-Math.sin(s*Math.PI)*40)+'px';
      if(s>=1){clearInterval(h);e.remove();t.classList.add('pop');setTimeout(()=>t.classList.remove('pop'),250)}},40)}}catch(e){}}
// ── 평판 Lv 보상: 오른 만큼 한꺼번에(옛 저장도 한 번에 받음). 레벨업·열림 알림을 덮지 않게 2.3초 뒤에 줘요
let gemRl=0,gemRT=0;
function gemRep(){gemRT=0;if(!S||S.intro)return;gemS();const l=Math.min(GEM.repMax,Math.floor(rq()));let v=0;for(let i=2;i<=l;i++)if(!S.gemOnce['rep'+i]){S.gemOnce['rep'+i]=1;v+=GEM.rep}if(v)gemGive(v,'평판 Lv '+rlv()+' 보상')}
function gemTick(){if(!S||S.intro||gemRT)return;gemS();const l=Math.min(GEM.repMax,Math.floor(rq()));if(l===gemRl)return;gemRl=l;
  for(let i=2;i<=l;i++)if(!S.gemOnce['rep'+i]){gemRT=setTimeout(gemRep,2300);return}}
// ── 출석
const attCan=()=>gemS().att.d!==adToday();
function attClaim(){if(!attCan())return;const a=S.att,v=GEM.att[a.n];a.d=adToday();a.n=(a.n+1)%GEM.att.length;a.full=a.n===0;gemGive(v,'출석 '+(a.n||GEM.att.length)+'일째')}
function attHTML(){const a=gemS().att,can=attCan(),all=!can&&a.full;
  return `<div class="gcal">${GEM.att.map((v,i)=>{const done=all||i<a.n,today=can&&i===a.n,big=i===GEM.att.length-1?'best':v>GEM.att[0]?'big':'';
    const im=done?'done':today?'today':big||'';return `<div class="gday${today?' on':''}"><img src="${GP}cal_day${im?'_'+im:''}.png" width="48" height="48" alt=""><small>${i+1}일 · ${v}</small></div>`}).join('')}</div>`}
// ── 급한 돈·헤드헌팅
const gemCash=()=>((S.dayLog||[]).filter(r=>r.n>0).length<GEM.cashLog?GEM.cashMin:Math.round(avgDay()/10000)*10000);
function headWhy(){const r=S.rooms[NAMEDX.room];if(!r||!r.open)return '진료실 3을 열면 돼요';if(!nmFree().length)return '네임드를 모두 만났어요';if(S.apps.length>=JOB.max)return '지원자 자리가 꽉 찼어요';
  const w=(S.gemHH||0)+GEM.headDays*86400000-Date.now();return w>0?Math.ceil(w/86400000)+'일 뒤 다시 돼요':''}
// ── 구인 특기 확정: 다음 지원자 1명(진료 직종)에 특기를 붙여요
function gemAceApp(j,a){if(!j||j.ace!==1||!a||a.nm)return a;if(!a.tk)a=newApp(Math.min(5,stTier()+JOB[j.k].up),pick(['doc','hyg']));
  const ks=Object.keys(a.tk||{}).filter(k=>k!=='_ace');if(!ks.length)return a;if(!a.tk._ace){const k=pick(ks);a.tk[k]=Math.min(SKL.max,a.tk[k]+SKL.aceUp);a.tk._ace=k}j.ace=2;return a}
const gemAceBtn=()=>!S.job||S.job.role==='desk'?'':S.job.ace?'<p class="muted">특기 확정 지원자가 와요</p>':`<div class="row">${B('gemace','특기 1명 확정',gemP(GEM.ace),false,gemCls(GEM.ace))}</div>`;
// ── 공부·연수 단축 값
const gemStCost=c=>Math.max(1,Math.ceil((c.until-Date.now())/(GEM.stPer*60000)));
const gemTrCost=s=>Math.max(1,Math.ceil((s.train.until-Date.now())/60000)*GEM.trPer);
// ── 놓친 깜짝 손님 카드(14-extra e2Guest가 손님이 없을 때 불러요)
function gemGuCard(s){const m=s.gm,n=Date.now();if(!m||n-m.t>GEM.guMin*60000)return '';const d=gemD();
  return `<div class="xcard"><h4>놓친 손님 <small>${Math.ceil((m.t+GEM.guMin*60000-n)/60000)}분 안 · 오늘 ${d.gu}/${GEM.guDay}</small></h4><div class="xrow">${xb('gemgu','다시 부르기 '+gemP(GEM.gu),'gemx'+((S.gem||0)<GEM.gu?' dim':''),d.gu>=GEM.guDay)}</div></div>`}
// ── 보석 창
function gemHTML(){const d=gemD(),hw=headWhy(),onceL=Math.max(0,GEM.repMax-Math.max(1,Math.min(GEM.repMax,Math.floor(rq())))),nmL=Object.keys(NAMED).filter(id=>!S.gemOnce['named:'+id]).length;
  return `<h2>${gemIco(32)} 보석 ${(S.gem||0).toLocaleString('ko-KR')}개</h2><p class="muted">오늘 받은 보석 ${d.got}개</p>
  <h3>출석</h3>${attHTML()}<div class="row">${attCan()?B('gematt','출석 보상 받기',gemP(GEM.att[S.att.n]),false,'gemb'):'<span class="muted">오늘 출석했어요. 내일 또 와요</span>'}</div>
  <div class="row">${B('gemadw',(S.noAds?'바로 받기':'▶ 광고')+' 보석 '+GEM.ad,'오늘 '+d.ad+'/'+GEM.adDay+(adLeft()<=0?' · 광고 소진':''),d.ad>=GEM.adDay||adLeft()<=0,'gold')}
  ${B('gemcash','<img class="gico" src="'+GP+'urgent.png" width="16" height="16" alt=""> 급한 돈 '+fmt(gemCash()),gemP(GEM.cash)+' · 하루 1번',d.cash>=1,gemCls(GEM.cash))}
  ${B('gemhead','네임드 헤드헌팅',gemP(GEM.head)+(hw?' · '+hw:' · 지원자로 바로 와요'),!!hw,gemCls(GEM.head))}</div>
  <h3>얻는 곳</h3><p class="muted">출석 · 광고(하루 ${GEM.adDay}번) · 진료 목표 3개(${GEM.goal}) · 방사선 판독(${GEM.xr}, 하루 ${GEM.xrDay}번) · 평판 Lv당 ${GEM.rep}(남은 ${onceL}번) · 네임드 첫 영입 ${GEM.named}(남은 ${nmL}명) · 진료력 돌파 ${GEM.score.join('·')} · 원장 공부 라운드 첫 완료 ${STUDY.r.map(r=>r.gem).join('·')} · 체어 세대 교체 ${GEM.gen.slice(2).join('·')}</p>
  <h3>상점</h3><div class="gshop">${GEM.shop.map(p=>`<div><img src="${GP}shop_${p.k}.png" width="32" height="32" alt=""><span><b>${p.n}</b><br>${gemIco(8)} ${p.g}개 · ${fmt(p.w)}${p.d?' · '+p.d:''}</span>${B('gemshop:'+p.k,'준비 중','',true,'ghost')}</div>`).join('')}</div>
  <p class="muted">결제는 아직 준비 중이에요</p><div class="row">${B('mclose','닫기','',false,'ghost')}</div>`}
function gemAct(k,n,w){gemS();const d=gemD();
  if(k==='gem')return modal(ulOn('gemshop')?gemHTML():`<h2>${gemIco(32)} 보석 ${(S.gem||0).toLocaleString('ko-KR')}개</h2><p>보석을 모으는 중이에요. 15개가 모이면 상점·출석·광고 보상이 열려요.</p><div class="row">${B('mclose','닫기','',false,'ghost')}</div>`);// 22판 P7: 그전엔 모으는 중만
  if(k==='gemok'){const p=gemPend;if(!p)return closeModal();if(p.n>=GEM.ask2&&!p.step){p.step=1;return modal(`<h2>${gemIco(32)} 한 번 더 확인</h2><p>보석 ${p.n}개는 큰돈이에요. 정말 쓸까요?</p><div class="row">${B('gemok','네, 쓸게요',gemP(p.n),false,'gemb')}${B('mclose','그만둘게요','',false,'ghost')}</div>`)}
    gemPend=null;closeModal();if(gemSpend(p.n,p.what))p.fn();return}
  if(k==='gematt'){attClaim();return modal(gemHTML())}
  if(k==='gemadw'){if(d.ad>=GEM.adDay)return;adShow(()=>{gemD().ad++;gemGive(GEM.ad,'광고 보상');modal(gemHTML())});return}
  if(k==='gemad'){const f=adDone;if(!f||adLeft()<=0)return;return gemAsk(GEM.adSkip,'광고 없이 보상 받기',()=>{adDone=null;adRun=0;exS().adN++;f();save();exRender(1)})}
  if(k==='gemcash'){if(d.cash>=1)return;const v=gemCash();return gemAsk(GEM.cash,'급한 돈 '+fmt(v),()=>{gemD().cash++;S.money+=v;sfx('coin');toast('급한 돈 '+fmt(v)+' 받았어요');save()})}
  if(k==='gemhead'){if(headWhy())return toast(headWhy());return gemAsk(GEM.head,'네임드 헤드헌팅(지원자 1명)',()=>{if(headWhy())return;const a=nmApp(pick(nmFree()));S.apps.push(a);S.appSeen=false;S.gemHH=Date.now();sfx('up');toast(a.name+' 님이 지원했어요. 직원 메뉴에서 볼 수 있어요');save()})}
  if(k==='gemspd'){if(S.noAds)return;return gemAsk(GEM.spd,'2배속 '+GEM.spdMin+'분',()=>{S.boost=Math.max(Date.now(),S.boost||0)+GEM.spdMin*60000;S.fast=true;sfx('up');toast('2배속 '+GEM.spdMin+'분 받았어요');save()})}
  if(k==='gemst'){const c=ex2().cur;if(!c)return;return gemAsk(gemStCost(c),'공부 바로 끝내기',()=>{const t=ex2().cur;if(t)t.until=Date.now();stTick();exRender(1)})}
  if(k==='gemtr'){const s=S.staff.find(o=>o.id===n);if(!s||!trainOn(s))return;return gemAsk(gemTrCost(s),s.name+' 연수 바로 끝내기',()=>{if(s.train)s.train.until=Date.now();trainTick()})}
  if(k==='gemfilm'){const x=xrSync();if(!x||x.film>=XRAY.max||d.film>=GEM.filmDay)return;return gemAsk(GEM.film,'방사선 필름 +1장',()=>{const s=xrSync();if(!s)return;gemD().film++;s.film=Math.min(XRAY.max,s.film+1);if(s.film>=XRAY.max)s.at=Date.now();toast('방사선 필름 +1장 받았어요');save();exRender(1)})}
  if(k==='gemgu'){const s=ex2(),m=s.gm;if(!m||s.gu||Date.now()-m.t>GEM.guMin*60000||d.gu>=GEM.guDay)return;return gemAsk(GEM.gu,'놓친 손님 다시 부르기',()=>{const t=ex2();if(t.gu||!t.gm)return;gemD().gu++;t.gu={k:t.gm.k,until:Date.now()+EX2.gu.life*1000};t.gm=null;toast('손님을 다시 불렀어요');save();exRender(1)})}
  if(k==='gemace'){if(!S.job||S.job.ace||S.job.role==='desk')return;return gemAsk(GEM.ace,'지원자 1명 특기 확정',()=>{if(S.job){S.job.ace=1;toast('다음 지원자 1명은 특기를 가져와요');save()}})}
  if(k==='gemshop')return toast('결제는 준비 중이에요')}
