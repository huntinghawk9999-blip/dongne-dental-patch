// 22판 첫 30초 체험 · 기능 하나씩 열기
// docs/onboarding-pacing-plan.md(원장님 결정 P1~P8): 처음엔 치과·돈만. 글 없는 30초 체험(시계는 돌고, 반짝 치아 13초·응급 18초·평판 26초는 꼭). 나머지 기능은 쓸 수 있게 될 때 "새 기능!" 한 줄(40초 간격, 하나씩)
const OB={len:30,spk:13,emg:18,rep:26,p2:6,rush:2,gap:40,idle:5,slow:.35};// 23.1.0 slow: 첫 3일 체어 1대일 때 대기 인내심 줄어드는 빠르기
// 새 기능 한 줄 소개(빈 글 = 소개 없이 조용히 열림)
const UL={rep:'치료하면 평판 경험치가 쌓여 손님이 늘어요',gem:'',goal:'',staff:'코디가 접수를 맡으면 환자가 2배예요',fac:'대기실·데스크를 넓혀요',rooms:'체어를 늘리고 성능을 올려요',
  spd:'광고를 보면 15분 동안 2배로 빨라요',score:'어디가 막혔는지 보여 줘요',goals:'오늘의 진료 목표를 채우면 선물을 받아요',guest:'',cry:'',
  gemshop:'보석으로 시간을 줄여요',news:'동네 소식과 제약회사 샘플이 와요',study:'원장님이 공부하면 병원 전체가 빨라져요',cap:'',r2:'',bug:'',xray:'방사선실에서 필름을 판독해요'};
// 열리는 계기(3절 해금 순서표)
const ULC={rep:()=>rlv()>=2||!obOn()&&(S.rx||0)>0,gem:()=>(S.gem||0)>0,goal:()=>!obOn(),
  staff:()=>S.apps.length>0||rlv()>=2&&!obOn(),fac:()=>!!deskP(),rooms:()=>!obOn(),/* 26.0.1(오너): 체어는 처음부터 돈만. 30초 체험만 끝나면 열려요(코디 배치·일지 조건 삭제) */
  spd:()=>dayNo()>=2&&!S.pending&&!S.dayShow&&!mOpen(),score:()=>chairs0()>=2,goals:()=>dayNo()>=2,guest:()=>dayNo()>=2,cry:()=>dayNo()>=2,
  gemshop:()=>!!(S.ul&&S.ul.spd)&&(S.gem||0)>=15,/* 22.0.0 QA: 첫 정산 → 배속 → 보석 상점 순서 */news:()=>dayNo()>=3,study:()=>rlv()>=STUDY.rl,cap:()=>rlv()>=75,r2:()=>rlv()>=75,bug:()=>!obOn(),xray:()=>!!(S.rooms[1]&&S.rooms[1].open)};
const ulOn=k=>!S.ul||!!(S.ul.all||S.ul[k]);
const obOn=()=>!!S.ob;
// 새 기능 열기: 옛 저장(S.ulOld)은 첫 한 번 조용히 열어요
let ulT=0;
// 23판: S.ulK = 이 저장이 아는 기능 목록. 판올림으로 새로 생긴 기능이 처음 볼 때 이미 조건을 채웠으면(옛 저장이 이미 가진 기능) 알림 없이 열어요
function ulTick(){if(!S.ul||S.ul.all)return;const n=Date.now();if(n-ulT<500)return;ulT=n;const q=S.ulOld,kn=S.ulK;
  for(const k in ULC)if(!S.ul[k]&&ULC[k]()){S.ul[k]=1;if(!q&&UL[k]&&!(kn&&!kn.includes(k)))tip('nf:'+k)}if(q)delete S.ulOld;
  if(!kn||kn.length!==Object.keys(ULC).length)S.ulK=Object.keys(ULC)}
// ── 30초 대본(실제 초). 손가락만, 글은 평판 한 줄
function obTick(dt){const o=S.ob;if(!o)return;const t=o.t=(o.t||0)+dt;
  if(!o.p0){o.p0=1;if(!S.queue.length&&!anyBusy())spawn();S.arrT=OB.p2}// 0초 첫 환자, 6초 둘째 환자
  if(t>=OB.spk&&!o.spk){o.spk=1;const s=ex2(),r=S.rooms[0];let ci=r.ch.slice(0,r.n).findIndex(c=>c.p);s.spk={ri:0,ci:Math.max(0,ci),left:EX2.sp.life};s.sp1=1;if(viewOn())sfx('ding')}
  if(t>=OB.emg&&!o.emg){o.emg=1;obEmg()}
  if(t>=OB.rep&&!o.rep){o.rep=1;S.ul.rep=1;S.tips=S.tips||{};S.tips['nf:rep']=1;nfShow('nf:rep')}// 돈이 모자라면 차액 지원
  if(o.rep&&!o.rush&&rlv()>=2){o.rush=1;if(chairsOpen()>=2)for(let i=0;i<OB.rush;i++)if(S.queue.length<seats())spawn()}// 평판 올리면 손님이 몰려와요
  obIdleTick();if(t>=OB.len)obEnd()}
// 5초 손 놓음: 같은 단계에서 5초 동안 누르지 않으면 직원이 대신 처리하고(반짝 치아 받기·응급·대기 환자 앉히기) 손가락은 다음 할 일로
function obIn(){if(typeof S!=='undefined'&&S&&S.ob)S.ob.in=S.ob.t||0}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('pointerdown',obIn,true);
const obIdle=()=>{const o=S.ob;return !!o&&o.t-Math.max(o.in||0,o.st||0)>=OB.idle};
function obIdleTick(){const o=S.ob,k=obStep();if(k!==o.k){o.k=k;o.st=o.t}if(!obIdle())return;
  if(k==='spk'){const p=S.ex.s2.spk;spkTap(p.ri,p.ci);return}
  if(k==='emg')S.queue.forEach(q=>{if(emgHold(q))q.et=FEEL.emg.wait});// 응급도 직원이 바로 받아요
  if(k==='q'||k==='sel'||k==='emg')S.rooms.forEach((r,ri)=>{if(!r.open||!roomStaff(ri).length)return;r.ch.slice(0,r.n).forEach((c,ci)=>{if(c.p)return;const q=S.queue.find(q=>fits(ri,ci,q)&&!emgHold(q));if(q){if(sel===q.id)sel=null;seat(ri,ci,q)}})})}
// 지금 단계: 평판 → 반짝 치아 → 응급 → 고른 환자 → 진료 중 체어 톡톡 → 대기 환자
function obStep(){const o=S.ob;if(o.rep&&rlv()<2)return 'rep';if(o.spk&&S.ex&&S.ex.s2&&S.ex.s2.spk)return 'spk';if(S.queue.some(emgHold))return 'emg';if(sel)return 'sel';
  if(S.rooms.some(r=>r.ch.slice(0,r.n).some(c=>c.p&&!(c.walk>0))))return 'tap';return S.queue.length?'q':''}
function obEmg(){if(S.queue.length>=seats())S.queue.pop();spawn();const q=S.queue[S.queue.length-1];if(!q)return;
  q.type='emg';q.pat=q.max=q.max*.5;if(!['cav','ext'].includes(q.tr)||q.trs.length>1){q.tr='cav';q.trs=['cav'];q.dl={cav:dlRoll('cav')};delete q.hard}if(viewOn())sfx('alert')}
function obEnd(){S.ob=null;if(S.t2==='nf:rep'&&rlv()>=2)S.t2=0;save()}
// 손가락이 가리킬 곳: 평판 단추 → 반짝 치아 → (응급은 그림 손가락) → 고른 환자의 빈 체어 → 진료 중 체어 톡톡 → 대기 환자
// 평판을 올린 뒤엔 체험 끝까지 그 한 줄을 손가락과 같이 보여 줘요
function obTarget(){const g=obTg();if(g&&S.ob.rep&&rlv()>=2&&!g.txt)g.txt=UL.rep;return g}
function obTg(){const o=S.ob;
  if(o.rep&&rlv()<2)return {H:mOpen()?tq('#mbox [data-act="repbuy:0:1"]')||tq('#mbox [data-act="mclose"]'):$('rbtn'),txt:UL.rep};
  const k=S.ex&&S.ex.s2&&S.ex.s2.spk;if(o.spk&&k)return {L:cell(k.ri,k.ci)};
  if(S.queue.some(emgHold))return null;
  if(sel)return {L:freeCell()};
  let L=null;if(!obIdle())S.rooms.forEach((r,ri)=>r.ch.slice(0,r.n).forEach((c,ci)=>{if(!L&&c.p&&!(c.walk>0))L=cell(ri,ci)}));if(L)return {L,tap:1,txt:o.rep?undefined:'톡톡 누르면 진료가 빨라져요!'};// 손 놓으면 톡톡은 건너뛰어요
  return S.queue.length?{L:seatRect(0)}:null}
// 23판 인트로 → 대표원장 고르기 → 30초 체험(docs/intro-plan.md). 새 게임: 인트로 전체(마지막 6프레임 반복, 탭하면 넘어감).
// 다음부터: 짧은 인트로(4컷 f54~f63 한 번, 탭하면 건너뜀). 옛 저장: 짧은 인트로 뒤 고르기 한 번. 고르는 동안·인트로 동안은 S.intro로 게임이 멈춰요
const INTRO={n:64,loop:58,short:54,on:43,cap:3000,stall:2000,dtMax:100,hint:300,tapGap:300,ms:i=>i<36?80:i<42?83:i===42?600:i<47?83:i===47?166:i<54?100:i<58?83:300,
  // 프레임 k=[기준 프레임,x,y]: 기준(-1=빈 판) 위에 fNN.webp(무손실, 바뀐 칸만 잘라 투명 처리)를 (x,y)에 덮어요. [j]만 있으면 j와 같은 그림(파일 없음). f54부터는 f54 이후만 기준으로 써요(짧은 인트로)
  d:[[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0],[5,0,18],[6,0,359],[7,0,258],[8,5,18],[9,16,359],[10,26,359],[7,0,18],[12,46,359],[13,57,359],[14,20,18],[15,77,258],[16,88,359],[17,21,18],[18,108,359],[19,93,258],[20,22,18],[21,139,359],[22,149,359],[17,21,18],[24,170,359],[25,180,359],[26,24,18],[27,93,258],[28,211,359],[29,25,18],[30,232,379],[31,93,258],[32,26,18],[33],[33],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0],[41],[41,15,177],[41],[41,15,177],[41,15,177],[41,15,177],[47,43,173],[47,41,171],[47,40,171],[48],[49],[50],[-1,0,0],[54,0,0],[54,0,0],[54,0,0],[57,115,321],[57,115,323],[58],[59],[58],[59]]};
const DIRL={m:'남자',f:'여자'};// 24판: 소개 문구 삭제(그림만 꽉 차게)
const IN={m:null,full:false,f:0,t:0,last:0,pick:null,el:null,cv:null,im:[],c:[],dr:-1,bad:[],ws:0,tt:0,hs:false,hint:null,selAt:0};
function inStart(){IN.full=!S.dir&&!!S.ob&&!S.served&&!S.introSeen;IN.m='intro';IN.f=IN.full?0:INTRO.short;IN.t=0;IN.last=0;IN.pick=null;IN.dr=-1;IN.bad=[];IN.ws=0;IN.tt=0;IN.hs=false;IN.snd="";S.intro=true;inLoad(IN.f);inDom();audioStart()}// 25.0.1: 오프닝 음악 없음. 소리는 간판 불 켜질 때 효과음 하나(INTRO.on)
// 앞 프레임부터 셋씩 차례로 받아요(전부 기다리지 않고, 받은 데까지 재생)
// 못 받으면 한 번 다시(캐시 피해서), 그래도 안 되면 그 프레임은 앞 그림을 그대로 써요(IN.bad)
function inLoad(a){if(typeof Image!=='function')return;let i=a;
  const get=(k,r)=>{const m=new Image();IN.im[k]=m;m.onload=nx;m.onerror=()=>{if(IN.im[k]!==m)return;if(!r)return get(k,1);IN.bad[k]=1;nx()};
    m.src='assets/v2/intro/f'+String(k).padStart(2,'0')+'.webp'+(r?'?r='+Date.now():'')};
  const nx=()=>{while(i<INTRO.n&&INTRO.d[i].length<3)i++;if(i>=INTRO.n)return;get(i++,0)};nx();nx();nx()}
// 프레임 k를 다 맞춘 캔버스(기준이 아직이면 null). 같은 그림은 캔버스를 같이 써요
function inComp(k){if(IN.c[k])return IN.c[k];const [j,x,y]=INTRO.d[k];if(x==null)return IN.c[k]=inComp(j);
  if(IN.bad[k]){const f=j>=0?inComp(j):k>0?inComp(k-1):null;return f?IN.c[k]=f:null}
  const m=IN.im[k];if(!m||!m.complete||!m.naturalWidth)return null;const b=j<0?null:inComp(j);if(j>=0&&!b)return null;
  const c=document.createElement('canvas');c.width=260;c.height=390;const g=c.getContext&&c.getContext('2d');if(!g)return null;
  g.imageSmoothingEnabled=false;if(b)g.drawImage(b,0,0);g.drawImage(m,x,y);IN.im[k]=null;return IN.c[k]=c}
const inReady=k=>typeof Image!=='function'||!!inComp(k);
// 한 판에 흐른 시간은 dtMax까지만 셈(화면 복귀·끊김 뒤 몰아서 넘기지 않음). 짧은 인트로는 cap에서 끝, 다음 그림이 stall 넘게 안 오면 건너뜀
function inTick(now){if(!IN.m)return;if(!S.intro)return inClose();if(IN.m!=='intro')return;
  const dt=IN.last?Math.min(Math.max(now-IN.last,0),INTRO.dtMax):0;IN.last=now;if(!dt)return;
  if(!IN.full&&(IN.tt+=dt)>=INTRO.cap)return inEnd();
  if(!inReady(IN.f))return inStall(dt,IN.f);if(IN.dr!==IN.f)inDraw();IN.t+=dt;
  while(IN.t>=INTRO.ms(IN.f)){let n=IN.f+1;if(n>=INTRO.n){if(!IN.full)return inEnd();n=INTRO.loop}
    if(!inReady(n)){IN.t=INTRO.ms(IN.f);return inStall(dt,n)}IN.t-=INTRO.ms(IN.f);IN.f=n;inDraw();if(n===INTRO.on)IN.snd=sfxFile(SIGN_SFX)}// f43: 간판 불이 처음 켜지는 컷
  IN.ws=0;inHint()}
// 기다리는 중: 안내 글을 띄우고, 오래 걸리면 다음에 준비된 프레임으로(없으면 인트로 끝)
function inStall(dt,n){IN.ws+=dt;inHint();if(IN.ws<=INTRO.stall)return;IN.ws=0;
  for(let k=n+1;k<INTRO.n;k++)if(inReady(k)){IN.f=k;IN.t=0;inDraw();return inHint()}
  inEnd()}
function inHint(){const h=IN.dr<0||IN.ws>INTRO.hint;if(h===IN.hs)return;IN.hs=h;if(IN.hint)IN.hint.hidden=!h}
function inDraw(){IN.dr=IN.f;const c=IN.cv,m=IN.c[IN.f];if(!c||!c.getContext||!m)return;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(m,0,0)}
function inTap(){if(IN.m!=='intro')return;inEnd()}// 25.0.1: 음악이 없어져 첫 탭도 바로 건너뜀(소리가 막혀 있으면 효과음은 그냥 안 남)
function inEnd(){if(!S.dir){IN.m='sel';IN.selAt=Date.now();inDom()}else if(!S.spec)specOpen();else inClose()}
// 26.0.1 원장 전공(기획 b3f19bd 5절 B안): 외모 다음에 고르고, 옛 저장은 처음 켤 때 1번. 아이콘·카드 그림은 아트가 오면 바꿔요(지금은 글 카드)
function specOpen(){IN.m='spec';IN.pick=null;IN.selAt=Date.now();inDom()}
function specPick(k){if(IN.m!=='spec'||!SPEC[k])return;IN.pick=k;const e=IN.el;if(!e||!e.querySelectorAll)return;e.querySelectorAll('.spc').forEach(b=>{b.classList.toggle('on',b.dataset.s===k);b.setAttribute('aria-pressed',b.dataset.s===k)});e.querySelector('.dgo').disabled=false}
function specGo(){if(IN.m!=='spec'||!SPEC[IN.pick])return;S.spec=IN.pick;if(S.ob&&!S.served){S.ob.t=0;S.start=Date.now()}inClose()}
function inClose(){IN.m=null;if(IN.el&&IN.el.remove)IN.el.remove();IN.el=IN.cv=null;IN.im=[];IN.c=[];IN.bad=[];IN.hint=null;S.intro=false;save()}
function dirPick(k){if(IN.m!=='sel'||!DIRL[k])return;IN.pick=k;const e=IN.el;if(!e||!e.querySelectorAll)return;
  e.querySelectorAll('.dc').forEach(b=>{b.classList.toggle('on',b.dataset.d===k);b.setAttribute('aria-pressed',b.dataset.d===k)});e.querySelector('.dgo').disabled=false}
function dirGo(){if(IN.m!=='sel'||!IN.pick)return;S.dir=IN.pick;S.introSeen=1;if(S.ob&&!S.served){S.ob.t=0;S.start=Date.now()}if(!S.spec)return specOpen();inClose()}// 30초 체험·하루 시계는 이 단추부터
// 그림은 기기 픽셀 정수 배율(2배 이상 들어가면)로 키워요. 정수로 2배가 안 되는 큰 화면(PC 1366x768 등)은 화면 높이 80%까지 소수 배율(pixelated). 1배보다 줄이진 않아요
function inFit(){const c=IN.cv;if(!c||!c.style)return;const d=devicePixelRatio||1,W=innerWidth||260,H=innerHeight||390,fit=Math.min(W*d/260,H*d/390);
  const s=Math.floor(fit)>=2?Math.floor(fit):Math.max(1,Math.min(fit,H*.8*d/390));c.style.width=260*s/d+'px';c.style.height=390*s/d+'px'}
function inDom(){const b=document.body;if(!b||!b.appendChild)return;let e=IN.el;
  if(!e){e=IN.el=document.createElement('div');e.id='intro';b.appendChild(e);e.addEventListener('click',inClick)}
  if(IN.m==='intro'){e.className='in';e.setAttribute('aria-label','인트로. 누르면 넘어가요');e.innerHTML='<canvas width="260" height="390"></canvas><p class="ih">누르면 넘어가요</p>';IN.cv=e.firstChild;IN.hint=e.lastChild||null;IN.hs=null;inHint();inFit();return}
  if(IN.m==='spec'){e.className='sel spec';e.setAttribute('aria-label','원장 전공 고르기');IN.cv=IN.hint=null;e.innerHTML='<p class="dh">원장 전공 고르기</p><div class="sp">'+'<div class="spr">'+Object.entries(SPEC).map(([k,v])=>'<button class="spc" data-s="'+k+'" aria-pressed="false">'+TIMG('card_major_'+SPECI[k],112,150,'spcb')+TIMG('major_'+SPECI[k],24,24,'spci')+'<b>'+v.n+'</b><small>'+v.d.replace(/ ([+-])/g,'&nbsp;$1')+'</small></button>').join('')+'</div>'+'<p class="muted">나중에 ⚙ 설정에서 1번 무료로 바꿀 수 있어요</p></div><button class="btn dgo" disabled>이 전공으로 시작</button>';return}
  e.className='sel';e.setAttribute('aria-label','대표원장 고르기');IN.cv=IN.hint=null;
  e.innerHTML=`<p class="dh">눌러서 대표원장 선택</p><div class="dp">${['m','f'].map(k=>`<button class="dc" data-d="${k}" aria-pressed="false"><img src="assets/v2/illust/director_${k}.webp" width="400" height="600" alt="${DIRL[k]} 대표원장"></button>`).join('')}</div><button class="btn dgo" disabled>이 원장으로 시작</button>`}
// 고르기 화면이 뜬 뒤 tapGap 동안은 탭을 무시해요(건너뛰던 연타가 카드에 떨어지지 않게)
function inClick(ev){if(IN.m==='intro')return inTap();if(Date.now()-IN.selAt<INTRO.tapGap)return;const t=ev.target;if(IN.m==='spec'){const s=t.closest&&t.closest('[data-s]');if(s)specPick(s.dataset.s);else if(t.closest&&t.closest('.dgo'))specGo();return}const c=t.closest&&t.closest('[data-d]');if(c)dirPick(c.dataset.d);else if(t.closest&&t.closest('.dgo'))dirGo()}
if(typeof addEventListener==='function')addEventListener('resize',inFit);
