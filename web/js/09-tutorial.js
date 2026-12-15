// 튜토리얼
// ---------- 튜토리얼 ----------
// 클릭 유도형: 누를 곳만 밝히고 손가락으로 짚어, 직접 누르면 다음 단계로
// 15판: 6단계. 4 진료실 레벨업, 5 같은 화면에서 체어 성능 레벨업(첫 업그레이드 비용이 모자라면 지원)
const TUT={1:'환자를 눌러요',2:'빈 체어를 눌러요',3:'진료가 끝날 때까지 기다려요',4:'진료실 메뉴에서 체어 성능을 올려요',5:'진료실 메뉴에서 체어 성능을 올려요',6:'직원 메뉴를 눌러요'};
const TUTN=6;let tutBase=0;
// 15판 상황 팁(S.t2=키, 한 번씩만 S.tips). 1·2는 예전 저장의 진료실 2 안내. 게임은 멈추지 않고 8초 뒤 저절로 닫혀요
const TUT2={1:'진료실 2를 눌러 직원을 배치해요',2:'진료실 2 체어를 눌러 성능을 올리면 진료 속도가 빨라져요',rep5:'평판 Lv5부터 잇몸 치료 환자가 와요. 해당 진료스킬이 있는 직원이 필요해요',lock:'자물쇠 환자는 지금 직원으로 못 받아요. 진료 연수·채용을 하거나 눌러서 돌려보낼 수 있어요',rate60:'치료 가능률이 60%보다 낮아요. 진료 연수나 채용으로 받을 수 있는 환자를 늘려요',r2:'진료실 2가 열렸어요. 진료실을 눌러 직원을 배치해 주세요'};
function tip(k){S.tips=S.tips||{};if(S.tips[k]||tutOn())return;S.tips[k]=1;S.t2=k;S.tipAt=Date.now();save()}
function tipCheck(){if(S.tut||S.intro)return;if(typeof S.t2==='string'&&Date.now()-(S.tipAt||0)>8000){S.t2=0;return}if(S.t2)return;
  if(S.queue.some(q=>q.hard))tip('lock');else if(rlv()>=5&&1-lockShare()<.6)tip('rate60')}
function t2Target(){const a=cell(1,0);if(S.t2===1){const e=cell(1,2);return {L:{x:a.x,y:a.y,w:e.x+e.w-a.x,h:a.h}}}if(S.t2===2||S.t2==='r2')return {L:a};
  if(S.t2==='lock')return {L:seatRect(0)};
  if(S.t2)return {H:tq('nav button[data-tab="rooms"]')};return null}
// 튜토리얼 4·5단계 비용이 모자라면 차액을 지원해요(막히지 않게)
function tutFund(c,m){if(S.money<c){S.money=c;toast(m)}}
// 18판(QA T1·T2, 원장님: 튜토리얼 동안 게임은 멈춤): 안내 6단계 내내 환자 도착·인내·이벤트·하루 시계가 멈춰요
const tutOn=()=>S.tut>=1&&S.tut<=TUTN;
const anyBusy=()=>S.rooms.some(r=>r.open&&r.ch.some(c=>c.p));
function tutSpawn(){if(S.tut<=2&&!S.queue.length&&!anyBusy())S.queue.push({id:++S.seq,type:'norm',age:'young',tr:'scale',pat:45,max:45,look:{hair:'#7a4b2a',skin:'#f2c7a0',top:'#e57f5b',bot:'#3b4a6b',age:'young',st:4,f:true,tk:'tee',ex:1}})}
function tutCheck(){
  const t=S.tut;if(!t){tipCheck();return}
  if(t<=2&&anyBusy())tutGo(3);
  else if(t===1&&sel)tutGo(2,1);
  else if(t===2&&!sel)tutGo(1,1);
  else if(t===3&&S.served>tutBase){tutFund(cost.cup(S.rooms[0].ch[0]),'첫 체어 업그레이드 비용을 지원해 드려요');tutGo(5)}
  else if(t===4){tutFund(cost.cup(S.rooms[0].ch[0]),'첫 체어 업그레이드 비용을 지원해 드려요');tutGo(5)}
  else if(t===5&&cl(S.rooms[0].ch[0])>=2){closeSheet();tutGo(6)}
  else if(t===6&&tab==='staff')tutGo(7);
}
function tutGo(n,quiet){const end=n>TUTN;S.tut=end?0:n;if(end)S.arrT=Math.min(S.arrT||0,3);if(!quiet)sfx(end?'up':'buy');if(end)toast('좋아요! 이제 자유롭게 운영해 보세요');save();tutUI(true)}
const tq=q=>document.querySelector?document.querySelector(q):null;
function tutTarget(){
  const t=S.tut;if(!t&&S.t2)return t2Target();
  if(t===1&&drag&&drag.moved)return {L:freeCell()};
  if(t===1)return S.queue.length?{L:seatRect(0)}:null;
  if(t===2)return {L:freeCell()};
  if(t===3){let L=null;S.rooms.forEach((r,ri)=>r.ch.forEach((ch,ci)=>{if(!L&&ch.p)L=cell(ri,ci)}));return L?{L}:null}
  if(t===4)return {H:tab==='rooms'?tq('#sbody [data-act="cup:0:0"]'):tq('nav button[data-tab="rooms"]')};
  if(t===5)return {H:tab==='rooms'?tq('#sbody [data-act="cup:0:0"]'):tq('nav button[data-tab="rooms"]')};
  if(t===6)return {H:tq('nav button[data-tab="staff"]')};
  return null;
}
function freeCell(){for(let ri=0;ri<3;ri++){const r=S.rooms[ri];if(!r.open)continue;for(let ci=0;ci<r.n;ci++)if(!r.ch[ci].p)return cell(ri,ci)}return cell(0,0)}
let tutKey='';
function tutUI(){
  const el=$('coach');if(!el)return;
  const show=(S.tut||S.t2)&&!S.intro&&!S.pending&&$('modal').hidden;
  const tg=show&&tutTarget(),ap=$('app');
  if(!tg||!ap||(tg.H===null)){if(!el.hidden){el.hidden=true;tutKey=''}return}
  const ra=ap.getBoundingClientRect();let r;
  if(tg.L){const rc=cv.getBoundingClientRect(),k=rc.width/(cv.width/K||1);r={x:rc.left-ra.left+tg.L.x*k,y:rc.top-ra.top+tg.L.y*k,w:tg.L.w*k,h:tg.L.h*k}}
  else{const b=tg.H.getBoundingClientRect();r={x:b.left-ra.left,y:b.top-ra.top,w:b.width,h:b.height}}
  const pad=4;r={x:Math.round(r.x-pad),y:Math.round(r.y-pad),w:Math.round(r.w+pad*2),h:Math.round(r.h+pad*2)};
  const key=(S.tut||'b'+S.t2)+':'+r.x+','+r.y+','+r.w+','+r.h+':'+ra.width;
  if(key===tutKey&&!el.hidden)return;tutKey=key;el.hidden=false;
  const sp=$('cspot'),fg=$('cfing'),tp=$('ctip');
  Object.assign(sp.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
  tp.textContent=S.tut?TUT[S.tut]:TUT2[S.t2];
  const up=r.y>96,cx=r.x+r.w/2,FW=30,FH=39,tw=tp.offsetWidth||200,th=tp.offsetHeight||34;
  fg.className=up?'':'up';
  const fy=up?r.y-FH-2:r.y+r.h+2;Object.assign(fg.style,{left:Math.round(cx-FW/2)+'px',top:fy+'px'});
  const ty=up?fy-th-4:fy+FH+4;Object.assign(tp.style,{left:Math.round(Math.max(6,Math.min((ra.width||390)-tw-6,cx-tw/2)))+'px',top:ty+'px'});
}
// 손가락(픽셀) 그림
// 18.0.8: 손가락은 아트 새 그림(28×37, 아래를 가리킴)
function fingSVG(){return '<img src="assets/v2/ui/code/finger.png" width="28" height="37" alt="" style="image-rendering:pixelated">'}
function tutArt(){}
if($('cfing'))$('cfing').innerHTML=fingSVG();
function tutText(){}
