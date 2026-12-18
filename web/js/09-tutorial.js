// 튜토리얼
// ---------- 안내 ----------
// 22판(docs/onboarding-pacing-plan.md, 원장님 결정 P1~P8): 6단계 글 안내를 없애고 글 없는 30초 체험(20-open.js obTick)으로 바꿨어요. 게임 시계는 멈추지 않아요
// 15판 상황 팁(S.t2=키, 한 번씩만 S.tips). 1·2는 예전 저장의 진료실 2 안내. 게임은 멈추지 않고 8초 뒤 저절로 닫혀요
// 22판: 수치 규칙은 처음 그 일이 생길 때 한 줄(첫 만남 알림, TIPN = 가리킬 곳 없이 글만). 새 기능·첫 만남 알림은 대기열로 하나씩, 40초 간격(OB.gap)
const TUT2={1:'진료실 2가 열렸어요. 진료팀이 알아서 맡아요',2:'진료실 2 체어를 눌러 성능을 올리면 진료 속도가 빨라져요',rep5:'평판 Lv25부터 잇몸 치료 환자가 와요. 해당 진료스킬이 있는 직원이 필요해요',lock:'자물쇠 환자는 지금 직원으로 못 받아요. 진료 연수·채용을 하거나 눌러서 돌려보낼 수 있어요',rate60:'치료 가능률이 60%보다 낮아요. 진료 연수나 채용으로 받을 수 있는 환자를 늘려요',r2:'진료실 2가 열렸어요. 진료팀이 알아서 맡아요',
  slowSk:'스킬이 낮아 느려요 · 연수로 올려요',bad1:'나쁜 소문이 났어요 · 시간이 지나면 빠져요',cons1:()=>'코디가 추가 진료를 권해요 · '+CONS.sec+'초 뒤 자동',
  pay1:'내일 월급·임대료·세금이 나가요',full1:'대기실이 꽉 찼어요 · 체어·직원이 모자라요',ch2:()=>'체어를 하나 더 들이면 손님을 두 배로 받아요'+(rlv()<addchRl(0)?' (평판 Lv'+addchRl(0)+'부터)':''),raise1:'멘탈이 낮은 직원이 월급 인상을 요구해요',
  gen1:'체어 세대를 바꿀 수 있어요 · 체어 창에서',dl2:'평판 Lv75부터 질환이 2개인 환자가 와요'};
const TIPN=new Set(['slowSk','bad1','cons1','pay1','full1','raise1','gen1','dl2']);
const t2Txt=k=>{if(typeof k==='string'&&k.startsWith('nf:'))return '새 기능! '+UL[k.slice(3)];const v=TUT2[k];return typeof v==='function'?v():v};
// 알림 대기열: 한 번에 하나, 앞 알림에서 40초 지나야 다음(30초 체험 중엔 안 띄움)
function tip(k){S.tips=S.tips||{};if(S.tips[k])return;S.tips[k]=1;S.nfQ=S.nfQ||[];S.nfQ.push(k);nfPop()}
function nfPop(){if(S.t2||!S.nfQ||!S.nfQ.length||obOn()||Date.now()-(S.nfAt||0)<OB.gap*1000)return;nfShow(S.nfQ.shift())}
function nfShow(k){S.t2=k;S.tipAt=S.nfAt=Date.now();save()}
const t2Blk=()=>S.t2===1||S.t2===2||S.t2==='r2';// 진료실 2 안내 중엔 체어 연타 대신 안내를 따라가요
const slowNow=()=>S.rooms.some(r=>r.open&&r.ch.slice(0,r.n).some(c=>{if(!c.p||c.s!==6||!c.who)return false;const s=S.staff.find(x=>x.id===c.who);return !!s&&subSk(s,c)<1}));
let tipT=0;
function tipCheck(){if(S.tut||S.intro)return;if(typeof S.t2==='string'&&Date.now()-(S.tipAt||0)>8000){S.t2=0;return}if(S.t2)return;nfPop();if(S.t2)return;
  if(S.queue.some(q=>q.hard))tip('lock');else if(rlv()>=25&&1-lockShare()<.6)tip('rate60');if(S.t2)return;
  const n=Date.now();if(n-tipT<1000)return;tipT=n;const T=S.tips||{},f=(k,c)=>!S.t2&&!T[k]&&c()&&tip(k);// 첫 만남 알림(1초마다 한 번 보기)
  f('bad1',()=>(S.bad||0)>0);f('full1',()=>S.queue.length>=seats());f('cons1',()=>S.rooms.some(r=>r.ch.some(c=>c.p&&c.p.cx)));f('raise1',()=>!!S.mevt&&S.mevt.k==='raise');
  f('pay1',()=>domOf(dayNo())===30);f('dl2',()=>rlv()>=75);f('gen1',()=>S.rooms.some(r=>r.open&&r.ch.slice(0,r.n).some(genOK)));f('slowSk',slowNow);
  if(!S.t2&&chairsOpen()===1&&S.queue.length>=2&&S.ch2Day!==dayNo()){S.ch2Day=dayNo();S.nfQ=S.nfQ||[];if(!S.nfQ.includes('ch2'))S.nfQ.push('ch2');nfPop()}}// 23.1.0: 체어 1대에 손님이 밀리면 하루 한 번 체어 들이기 안내
// 새 기능 알림이 가리킬 곳(화면 단추). 캔버스 안 기능은 글만
const NFH={rep:'#rbtn',gem:'#gbtn',gemshop:'#gbtn',score:'#sbtn',spd:'#spd',staff:'#nstaff',rooms:'#nrooms',goals:'#extra',news:'#extra',study:'#extra',xray:'#extra'};
function t2Target(){if(TIPN.has(S.t2))return {N:1};
  if(typeof S.t2==='string'&&S.t2.startsWith('nf:')){const q=NFH[S.t2.slice(3)],e=q&&tq(q);return e&&!e.hidden?{H:e}:{N:1}}
  const a=cell(1,0);if(S.t2===1){const e=cell(1,2);return {L:{x:a.x,y:a.y,w:e.x+e.w-a.x,h:a.h}}}if(S.t2===2||S.t2==='r2')return {L:a};
  if(S.t2==='lock')return {L:seatRect(0)};
  if(S.t2==='ch2'){const e=tq('#nrooms');return e&&!e.hidden?{H:e}:{N:1}}
  if(S.t2)return {H:tq('#nrooms')};return null}
// 6단계 안내는 없앴어요(옛 저장의 S.tut는 migrate에서 0). 다른 곳의 tutOn() 검사는 그대로 두고 늘 꺼짐
const tutOn=()=>false;
const anyBusy=()=>S.rooms.some(r=>r.open&&r.ch.some(c=>c.p));
function tutCheck(){ulTick();if(!S.tut)tipCheck()}
const tq=q=>document.querySelector?document.querySelector(q):(q[0]==='#'?$(q.slice(1)):null);
const mOpen=()=>!$('modal').hidden;
function tutTarget(){if(obOn())return obTarget();return S.t2?t2Target():null}
function freeCell(){for(let ri=0;ri<3;ri++){const r=S.rooms[ri];if(!r.open)continue;for(let ci=0;ci<r.n;ci++)if(!r.ch[ci].p)return cell(ri,ci)}return cell(0,0)}
let tutKey='',tutSc=null,tutFg='';
function tutUI(){
  const el=$('coach');if(!el)return;
  const show=(obOn()||S.t2)&&!S.intro&&!S.pending&&($('modal').hidden||obOn());// 체험 중엔 평판 창 안 단추도 가리켜요
  const tg=show&&tutTarget(),ap=$('app');
  if(!tg||!ap||(tg.H===null)){if(!el.hidden){el.hidden=true;tutKey=''}return}
  const sp=$('cspot'),fg=$('cfing'),tp=$('ctip'),ra=ap.getBoundingClientRect(),txt=obOn()?tg.txt||'':t2Txt(S.t2);
  if(tg.N||!obOn()&&typeof S.t2==='string'&&S.t2.startsWith('nf:')){// 첫 만남·새 기능 알림: 글은 늘 게임 화면 위쪽 알림 자리(하루 게이지 바로 아래)에 두고, 단추는 손가락 없이 테두리만 반짝여요
    // 23판(오너 사진): 글이 단추 옆에 붙어 HUD 단추·글을 덮고 손가락이 다른 줄을 가리키던 것을 고쳐요
    const hb=tg.H&&tg.H.getBoundingClientRect?tg.H.getBoundingClientRect():null,rc=cv.getBoundingClientRect(),k=rc.width/(cv.width/K||1),sy=Math.round(Math.max(rc.top-ra.top+(Y.gauge+4)*k,rc.top-ra.top+52));
    const key='n'+S.t2+':'+ra.width+':'+sy+(hb?':'+Math.round(hb.left)+','+Math.round(hb.top)+','+Math.round(hb.width):'');if(key===tutKey&&!el.hidden)return;tutKey=key;el.hidden=false;
    fg.style.display='none';sp.style.display=hb?'':'none';if(hb)Object.assign(sp.style,{left:Math.round(hb.left-ra.left-3)+'px',top:Math.round(hb.top-ra.top-3)+'px',width:Math.round(hb.width+6)+'px',height:Math.round(hb.height+6)+'px'});
    tp.style.display='';tp.textContent=txt;const tw=tp.offsetWidth||200;
    Object.assign(tp.style,{left:Math.round(Math.max(6,((ra.width||390)-tw)/2))+'px',top:sy+'px'});return}
  sp.style.display='';fg.style.display='';tp.style.display=txt?'':'none';
  if(tg.H&&tg.H!==tutSc){tutSc=tg.H;if(tg.H.closest&&tg.H.closest('#sbody,#mbox')&&tg.H.scrollIntoView)tg.H.scrollIntoView({block:'center'})}// 21.0.x: 시트·창 안 단추는 보이게 굴림
  let r;
  if(tg.L){const rc=cv.getBoundingClientRect(),k=rc.width/(cv.width/K||1);r={x:rc.left-ra.left+tg.L.x*k,y:rc.top-ra.top+tg.L.y*k,w:tg.L.w*k,h:tg.L.h*k}}
  else{const b=tg.H.getBoundingClientRect();r={x:b.left-ra.left,y:b.top-ra.top,w:b.width,h:b.height}}
  const pad=4;r={x:Math.round(r.x-pad),y:Math.round(r.y-pad),w:Math.round(r.w+pad*2),h:Math.round(r.h+pad*2)};
  const tap=!!tg.tap,key=(obOn()?'o':'b'+S.t2)+(tap?'t':'')+txt+':'+r.x+','+r.y+','+r.w+','+r.h+':'+ra.width;
  if(key===tutKey&&!el.hidden)return;tutKey=key;el.hidden=false;
  const fk=tap?'tap':'fing';if(tutFg!==fk){tutFg=fk;fg.innerHTML=tap?tapSVG():fingSVG()}// 체어 연타: 톡톡 손가락 2프레임
  Object.assign(sp.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
  tp.textContent=txt;
  const up=r.y>96,cx=r.x+r.w/2,FW=30,FH=tap?40:39,tw=tp.offsetWidth||200,th=tp.offsetHeight||34;
  fg.className=(up?'':'up')+(tap?' tap':'');
  const fy=up?r.y-FH-2:r.y+r.h+2;Object.assign(fg.style,{left:Math.round(cx-FW/2)+'px',top:fy+'px'});
  const ty=up?fy-th-4:fy+FH+4;Object.assign(tp.style,{left:Math.round(Math.max(6,Math.min((ra.width||390)-tw-6,cx-tw/2)))+'px',top:ty+'px'});
}
// 손가락(픽셀) 그림
// 18.0.8: 손가락은 아트 새 그림(28×37, 아래를 가리킴). 22판: ③ 연타는 v2/fx/ui/tap 2프레임(30×40)
function fingSVG(){return '<img src="assets/v2/ui/code/finger.png" width="28" height="37" alt="" style="image-rendering:pixelated">'}
function tapSVG(){return '<img src="assets/v2/fx/ui/tap_0.png" width="30" height="40" alt="" style="image-rendering:pixelated"><img class="tf1" src="assets/v2/fx/ui/tap_1.png" width="30" height="40" alt="" style="image-rendering:pixelated">'}
function tutArt(){}
if($('cfing')){$('cfing').innerHTML=fingSVG();tutFg='fing'}
function tutText(){}
// ---------- [?] 말풍선(22판 2단계, E16·E17): 섹션 글은 한 줄, 자세한 건 [?]를 누르면 2~3줄. 다시 누르거나 바깥을 누르면 닫혀요 ----------
const HQ={
  tr:()=>'진료 종류(평판으로 열려요)<br>'+Object.keys(TR).map(t=>'<span style="white-space:nowrap;margin-right:6px">'+icoN(t,20)+'</span>').join(' '),
  bad:()=>`못 받는 환자는 자물쇠로 보여요. 기다리다 떠나면 대기실 인내심 -1칸, 먼저 돌려보내면 손해 없이 그 손님만 놓쳐요. 직원이 그 치료를 배우면 받을 수 있어요.`,
  spd:'진료 속도 = 직원 레벨 × 체어(핸드피스) × 오후 지침(체력). <br>체어 업그레이드는 속도만 올려요.',
  hyg:'위생사는 의사 1명당 2명까지 둘 수 있어요. <br>직원마다 질환별 진료스킬이 있어요. 질환 레벨보다 많이 낮으면 느리거나 못 해요. 연수 중에는 자리를 비워요.',
  vil:()=>`보스 웨이브를 깬 빌런 환자는 가끔(하루 최대 1명) 와서 말썽을 부려요. 눌러서 카드 3장 중 하나로 대응해요. 상성 직군이면 +${Math.round(VILX.job*100)}%p. <br>성공: 진료비 ×${VILX.fee}·보석. 실패: 대기실 인내심 -1칸(별점 사냥꾼은 -${VILX.v2lose}칸), 하루 1번. 평판 10마다 '보스 도전'이 생기고, 새 빌런은 보스에서 처음 만나요. ${VILX.met}번 만나면 단골이 돼요.`,
  day:()=>`하루는 실제 ${DAY/60000}분이에요. 매월 1일에 월급·임대료·세금이 나가요. <br>응급 환자는 직접 빨리 옮기면 진료비 ×3이에요.`,
  boss:()=>`직원과 별도로 부원장(최대 ${VICE.num}명)을 영입하면 자리를 비운 동안에도 병원이 더 오래 자동으로 돌아가요.`,
  job:()=>`돈을 내고 공고를 내면 지원자가 ${JOB.gap/1000}초마다 1명씩 와요. <br>직군을 고르면 그 직군만 와요. 지원자는 최대 ${JOB.max}명까지 기다려요.`,
  // 23.1판 QA: 직원 탭 본문 설명 글을 [?] 말풍선으로 옮겼어요
  apps:'체력: 오후(하루 60% 뒤) 속도 감소를 줄임·자리 비운 동안 수익<br>멘탈: 치과 전체 기다림<br>손재주: 스킬 경험치 배수·스킬 부족 감속 완화<br>정치력: 그 팀 진료비',
  crew:()=>`직원은 자동으로 진료팀(페이원장 1·위생사 ${TEAM.hyg}·조무사 ${TEAM.aide})에 들어가 어느 진료실이든 빈 체어를 맡아요. 팀 자리를 넘는 지원 인력은 더할수록 효과가 줄어요. <br>의사는 대표원장(나)과 부원장 말고는 모두 페이원장이에요. 멘탈이 낮은 직원은 퇴사하거나 월급 인상을 요구하는 일이 잦아요. 내보내기로 해고나 권고사직을 할 수 있어요. <br>코디네이터는 접수·문진·수납을 맡아요. 대기실 왼쪽 접수 데스크를 눌러 배치해요.`,
  pay:()=>`멘탈이 낮은 직원은 퇴사하거나 월급 인상을 요구해요. <br>월 임대료·관리비 ${fmt(rentOf())} · 세금은 지난달 수입의 ${Math.round(SPEND.tax*100)}%예요. <br>직원은 진료팀(페이원장 1·위생사 2·조무사 1)으로 자동으로 묶여요. 코디는 접수 데스크를 눌러요.`,
  rate:()=>`지금 평판에서 오는 환자 중 바로 받을 수 있는 비율이에요. <br>못 받는 환자가 떠나면 대기실 인내심이 줄어 금이빨 평가가 낮아져요.`,
  wait:()=>'연령별 참는 시간<br>'+Object.values(AGE).map(a=>a.n+' '+Math.round(a.pat*(1+.15*(wL()-1)))+'초').join(' · '),
  promo:'한 번에 하나만 켜져요. 같은 홍보를 또 사면 효과는 2번까지 겹치고 그 뒤로는 기간만 늘어요. <br>다른 홍보를 사면 지금 홍보를 바꿔요.',
  rec:()=>`하루는 실제 ${DAY/60000}분, 끝날 때마다 정산해요. <br>평판이 오를수록 진료비와 오는 환자가 조금씩 늘어요(지금 진료비 +${Math.round((repFee()-1)*100)}%). 진료실 2는 평판 Lv${ROOM_LV[1]}, 3은 Lv${ROOM_LV[2]} 보스를 깨면 열려요.`,
  chair:'세대를 바꾸면 시트·무영등·카메라가 저절로 올라요. <br>올리기 버튼은 길게 누르면 연달아 사요. 진료팀(페이원장 1·위생사 2·조무사 1)이 어느 진료실이든 빈 체어 2개를 맡아요.',
  st_stamina:'체력: 오후(하루 60% 뒤)에 덜 지쳐요 · 자리 비운 동안 수익',st_mental:'멘탈: 치과 전체 대기 환자 인내심',st_skill:'손재주: 스킬 경험치 배수 · 스킬 부족 감속 완화',st_politics:'정치력: 그 팀 진료비'};
let hqOpen='',hqEl=null;
const hq=k=>`<button class="hq" data-act="hq:${k}" aria-label="자세히" title="자세히"><img src="assets/v2/fx/ui/help_${hqOpen===k?1:0}.png" width="13" height="13" alt="?"></button>`;
function hqClose(){const b=$('hqb');if(b)b.hidden=true;if(hqEl&&hqEl.querySelector){const i=hqEl.querySelector('img');if(i)i.src='assets/v2/fx/ui/help_0.png'}hqOpen='';hqEl=null}
function hqShow(k){if(hqOpen===k){hqClose();return}const el=hqEl0;hqClose();const b=$('hqb'),v=HQ[k];if(!b||!v)return;hqOpen=k;hqEl=el;
  b.innerHTML=typeof v==='function'?v():v;b.hidden=false;if(el&&el.querySelector){const i=el.querySelector('img');if(i)i.src='assets/v2/fx/ui/help_1.png'}
  const ap=$('app');if(!el||!ap||!el.getBoundingClientRect)return;const ra=ap.getBoundingClientRect(),r=el.getBoundingClientRect(),bw=b.offsetWidth||260,bh=b.offsetHeight||60;
  let y=r.bottom-ra.top+4;if(y+bh>ra.height-6)y=r.top-ra.top-bh-4;
  Object.assign(b.style,{left:Math.round(Math.max(6,Math.min(ra.width-bw-6,r.left-ra.left+r.width/2-bw/2)))+'px',top:Math.round(Math.max(6,y))+'px'})}
let hqEl0=null;// 마지막으로 누른 [?](말풍선 위치용)
// 22판: 새 게임에서 기능 창(도움말 말고)을 처음 열면 그 창의 첫 [?]를 한 번 저절로 보여 줘요. 옛 저장(S.hqA=1)·모두 열기(ul.all)·30초 체험 중엔 안 함
function hqAuto(){if(S.hqA||!S.ul||S.ul.all||tab==='help'||obOn())return;const b=$('sbody'),m=/data-act="hq:([a-z_]+)"/.exec(b&&b.innerHTML||'');if(!m)return;
  S.hqA=1;hqEl0=b.querySelector?b.querySelector('[data-act="hq:'+m[1]+'"]'):null;hqShow(m[1]);save()}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('pointerdown',e=>{const t=e.target,q=t&&t.closest?t.closest('[data-act^="hq:"]'):null;hqEl0=q;if(hqOpen&&!q&&!(t&&t.closest&&t.closest('#hqb')))hqClose()},true);
