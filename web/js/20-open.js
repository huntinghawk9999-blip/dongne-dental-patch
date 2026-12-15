// 22판 첫 30초 체험 · 기능 하나씩 열기
// docs/onboarding-pacing-plan.md(원장님 결정 P1~P8): 처음엔 치과·돈만. 글 없는 30초 체험(시계는 돌고, 반짝 치아 13초·응급 18초·평판 26초는 꼭). 나머지 기능은 쓸 수 있게 될 때 "새 기능!" 한 줄(40초 간격, 하나씩)
const OB={len:30,spk:13,emg:18,rep:26,p2:6,rush:2,gap:40,idle:5};
// 새 기능 한 줄 소개(빈 글 = 소개 없이 조용히 열림)
const UL={rep:'평판이 오르면 손님이 늘어요',gem:'',goal:'',staff:'코디가 접수를 맡으면 환자가 2배예요',fac:'대기실·데스크를 넓혀요',rooms:'체어를 늘리고 성능을 올려요',
  spd:'광고를 보면 15분 동안 2배로 빨라요',score:'어디가 막혔는지 보여 줘요',goals:'오늘의 진료 목표를 채우면 선물을 받아요',guest:'',cry:'',
  gemshop:'보석으로 시간을 줄여요',news:'동네 소식과 제약회사 샘플이 와요',study:'원장님이 공부하면 병원 전체가 빨라져요',cap:'',r2:'',bug:'',xray:'방사선실에서 필름을 판독해요'};
// 열리는 계기(3절 해금 순서표)
const ULC={rep:()=>rlv()>=2||!obOn()&&S.money>=repCost(),gem:()=>(S.gem||0)>0,goal:()=>!obOn(),
  staff:()=>S.apps.length>0||rlv()>=2&&!obOn(),fac:()=>!!deskP(),rooms:()=>(S.ng||0)>=2||chairs0()>=2,
  spd:()=>dayNo()>=2&&!S.pending&&!S.dayShow&&!mOpen(),score:()=>chairs0()>=2,goals:()=>dayNo()>=2,guest:()=>dayNo()>=2,cry:()=>dayNo()>=2,
  gemshop:()=>!!(S.ul&&S.ul.spd)&&(S.gem||0)>=15,/* 22.0.0 QA: 첫 정산 → 배속 → 보석 상점 순서 */news:()=>dayNo()>=3,study:()=>rlv()>=STUDY.rl,cap:()=>rlv()>=10,r2:()=>rlv()>=10,bug:()=>!obOn(),xray:()=>rlv()>=ROOM_LV[1]};
const ulOn=k=>!S.ul||!!(S.ul.all||S.ul[k]);
const obOn=()=>!!S.ob;
// 새 기능 열기: 옛 저장(S.ulOld)은 첫 한 번 조용히 열어요
let ulT=0;
function ulTick(){if(!S.ul||S.ul.all)return;const n=Date.now();if(n-ulT<500)return;ulT=n;const q=S.ulOld;
  for(const k in ULC)if(!S.ul[k]&&ULC[k]()){S.ul[k]=1;if(!q&&UL[k])tip('nf:'+k)}if(q)delete S.ulOld}
// ── 30초 대본(실제 초). 손가락만, 글은 평판 한 줄
function obTick(dt){const o=S.ob;if(!o)return;const t=o.t=(o.t||0)+dt;
  if(!o.p0){o.p0=1;if(!S.queue.length&&!anyBusy())spawn();S.arrT=OB.p2}// 0초 첫 환자, 6초 둘째 환자
  if(t>=OB.spk&&!o.spk){o.spk=1;const s=ex2(),r=S.rooms[0];let ci=r.ch.slice(0,r.n).findIndex(c=>c.p);s.spk={ri:0,ci:Math.max(0,ci),left:EX2.sp.life};s.sp1=1;if(viewOn())sfx('ding')}
  if(t>=OB.emg&&!o.emg){o.emg=1;obEmg()}
  if(t>=OB.rep&&!o.rep){o.rep=1;if(rlv()<2&&S.money<repCost())S.money=repCost();S.ul.rep=1;S.tips=S.tips||{};S.tips['nf:rep']=1;nfShow('nf:rep')}// 돈이 모자라면 차액 지원
  if(o.rep&&!o.rush&&rlv()>=2){o.rush=1;for(let i=0;i<OB.rush;i++)if(S.queue.length<seats())spawn()}// 평판 올리면 손님이 몰려와요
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
  let L=null;if(!obIdle())S.rooms.forEach((r,ri)=>r.ch.slice(0,r.n).forEach((c,ci)=>{if(!L&&c.p&&!(c.walk>0))L=cell(ri,ci)}));if(L)return {L,tap:1};// 손 놓으면 톡톡은 건너뛰어요
  return S.queue.length?{L:seatRect(0)}:null}
