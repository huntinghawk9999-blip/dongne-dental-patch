// 화면 그리기: 대기실·체어 칸·게이지
/// ---- 대기실(18판: 건물 배경 아래칸, 데스크 왼쪽·대기 의자 벽을 따라) ----
const V2=p=>img('v2/'+p);
const TUI=n=>V2('ui/tester/'+n+(typeof dkOn==='function'&&dkOn()?'_dk':''));// 26.0.1 테스터 반영 UI(아트 ab51870), 다크는 _dk
// 18.0.8: 코드로 그리던 그림 8종은 아트 새 그림(v2/ui/code)으로 바꿨어요. 크기가 옛 그림(w0×h0 도트)과 다르면 늘이지 않고 가운데 맞춤
function putC(n,x,y,w0,h0){const m=V2('ui/code/'+n);if(m)put2(m,x+(w0-m.width)/4,y+(h0-m.height)/4);return m}
// 잠긴 질환 알약: 회색으로 바꾸고 자물쇠 표시를 덧그려요(불러온 뒤에만 만들어 둠)
function pillX(t){const m=V2('ui/code/pill/'+t),k=V2('ui/code/pill_lockmark');if(!m||!k||typeof document==='undefined')return null;
  return art('pillx'+t,()=>{const c=document.createElement('canvas');c.width=m.width;c.height=m.height;const x=c.getContext('2d');x.filter='grayscale(1)';x.drawImage(m,0,0);x.filter='none';x.drawImage(k,0,0);return c})}
function waitingRoom(){
  // 접수 데스크와 코디네이터(앞모습, 데스크 뒤)
  const dl=deskLv(),dp=deskP(),c3=ch3Id(dp),cd=V2(c3?'char_v3/'+c3+'/front':dp&&dp.nm?'named/staff_front/'+dp.nm:'staff_front/desk'),dk=V2('furniture/desk');
  // 24.0.0: 그림 크기가 달라도 옛 코디(28×53)와 발·가운데를 맞춰요(늘이지 않음)
  if(dl&&cd){const dx=I(69)+(28-cd.width)/4,dy=J(318)+(53-cd.height)/2+(rm()?0:(T>>5)%2*.5);put2(cd,dx,dy);
    if(dp&&tired(dp)>0){const sw=V2('ui/sweat');if(sw)put2(sw,dx+(cd.width-sw.width)/4,dy-sw.height/2)}}
  if(dk)put2(dk,I(46),J(330));
  // 22판 QA: 데스크 옆 '시설' 단추(진료실 '관리'와 같은 그림). 시설 창을 한 번 열기 전까지 손가락이 까딱여요(S.facSeen)
  {const fb=V2('ui/btn_manage');if(fb&&ulOn('fac'))put2(fb,I(9),J(334));if(!S.facSeen&&!S.tut&&ulOn('fac')){const fg=V2('ui/code/finger');if(fg)put2(fg,I(10),J(298)+(rm()?0:Math.abs(((T>>2)%16)-8)/2))}}
  // 대기 의자와 앉은 환자
  const xs=seatXs(seats());
  if(xs.length>=8){const bg=bldBG();if(bg)b.drawImage(bg,232,328,18,46,I(303),J(328),9,23)}// QA C3: 의자 8개면 화분을 벽으로 덮음
  seatXs.g.forEach(g=>{const c=V2('furniture/wait_chair'+g.k);if(c)put2(c,I(g.x),J(338))});
  S.queue.forEach((q,i)=>{
    if(drag&&drag.id===q.id&&drag.moved)return;
    const cx=xs[i];if(cx==null||arriving(q))return;
    const sp=(q.vil&&V2(VILART.seat(q.vil)))||V2('patient_seat/'+pk(q))||V2('ui/code/person_'+(isKid(q)?'kid':'sit'));if(!sp)return;const x=I(cx)-sp.width/4,y=J(376)-sp.height/2;
    if(sel===q.id)R(I(cx-13),J(378),13,1,C.gold);
    put2(sp,x,y);
    if(q.type==='emg'){box(I(cx)+3,y+3,5,7,C.white,{hi:false,sh:false});R(I(cx)+5,y+4,1,3,C.red);R(I(cx)+5,y+8,1,1,C.red)}
    pillsAt(q,I(cx)-6,J(321)+5).forEach(([t,px,py])=>{const no=q.hard&&!anySlot(t);if(S.dlk||dlOf(q,t)>1)DLB.push([px+8,py+7,dlOf(q,t)]);if(no){const m=pillX(t);if(m)put2(m,px,py-.25)}else putC('pill/'+t,px,py,16,14)});
    const f=Math.max(0,q.pat/q.max),by=J(380);R(I(cx)-6,by,12,3,OL);R(I(cx)-5,by+1,10,1,'#3a3a3a');R(I(cx)-5,by+1,Math.max(1,Math.round(10*f)),1,f>.5?'#5fd37a':f>.25?C.gold:C.red);
  });
  // 18판: 수납 과정 생략. 옛 저장의 수납 줄은 그리지 않고 뒤에서 마저 처리돼요
}

// 대기 환자 질환 표시 자리: 1개는 가운데, 2~3개는 두 줄
function pillsAt(q,x,y){const ts=trsOf(q),out=[];ts.forEach((t,k)=>{const row=ts.length===1?0:Math.floor(k/2),inRow=ts.length===1?1:Math.min(2,ts.length-row*2),col=ts.length===1?0:k%2;out.push([t,x+6-inRow*4+col*8,y-12-row*7])});return out}
// ---- 체어 칸 ----
function posterArt(x,y){box(x,y,9,11,C.white,{hi:false});R(x+2,y+2,5,4,'#dff3ff');R(x+3,y+3,3,3,C.white);R(x+2,y+3,1,3,OL);R(x+6,y+3,1,3,OL);R(x+3,y+2,3,1,OL);R(x+3,y+6,1,2,OL);R(x+5,y+6,1,2,OL);R(x+2,y+9,5,1,C.tealL)}
// ---- 8판 UI 조각(고해상도) ----
function roundBox(g,x,y,w,h,c1,c2){g.rect(x+1,y,w-2,h,OL);g.rect(x,y+1,w,h-2,OL);vgrad(g,x+1,y+1,w-2,h-2,c1,c2,4);g.set(x+1,y+1,OL);g.set(x+w-2,y+1,OL);g.set(x+1,y+h-2,OL);g.set(x+w-2,y+h-2,OL)}
function bubbleG(w,h){const W=w*2,H=h*2,g=grid(W,H+4);roundBox(g,0,0,W,H,'#ffe48f','#ffb92e');g.rect(3,2,W-6,1,'#fff6cf');g.rect(3,H-3,W-6,1,'#d69a00');
  g.rect(8,H-1,8,1,OL);g.rect(9,H-1,6,1,'#ffbb33');g.rect(9,H,6,1,OL);g.rect(10,H,4,1,'#ffbb33');g.rect(10,H+1,4,1,OL);g.rect(11,H+1,2,1,'#ffbb33');g.rect(11,H+2,2,1,OL);
  g.set(W-5,3,'#ffffff');return g}
function btnG(w,h){const W=w*2,H=h*2,g=grid(W,H);roundBox(g,0,0,W,H,'#ffe48f','#f2a91f');g.rect(3,2,W-6,1,'#fff6cf');g.rect(3,H-3,W-6,1,'#c98a00');return g}
function lockBG(w,h){const g=grid(w*2,h*2);for(let y=0;y<h*2;y++)for(let x=0;x<w*2;x++){const d=(x+y)%16;g.set(x,y,d<2?'#38625b':d<3?'#2f5953':'#2a4b46')}
  for(let x=0;x<w*2;x++){g.set(x,0,'#203f3b');g.set(x,1,'#24443f')}return g.canvas()}
function emptyBG(w,h){const g=grid(w*2,h*2);vgrad(g,0,0,w*2,h*2,'#27504a','#1f433e',4);
  for(let i=6;i<w*2-6;i+=8){g.rect(i,6,4,1,'#5b8f87');g.rect(i,h*2-7,4,1,'#5b8f87')}for(let i=6;i<h*2-6;i+=8){g.rect(6,i,1,4,'#5b8f87');g.rect(w*2-7,i,1,4,'#5b8f87')}
  return g.canvas()}
function lockArt(cx,cy){R(cx-4,cy-9,9,2,OL);R(cx-4,cy-9,2,7,OL);R(cx+3,cy-9,2,7,OL);R(cx-3,cy-8,1,6,C.grey);R(cx+3,cy-8,1,6,C.grey);box(cx-7,cy-3,15,12,C.gold);R(cx-6,cy-2,13,2,'#ffe08a');R(cx-1,cy+1,3,5,OL)}
function plusArt(cx,cy){R(cx-2,cy-7,5,15,OL);R(cx-7,cy-2,15,5,OL);R(cx-1,cy-6,3,13,C.gold);R(cx-6,cy-1,13,3,C.gold);R(cx-1,cy-6,3,1,'#ffe08a')}
function dashed(x,y,w,h,c){for(let i=0;i<w;i+=4){R(x+i,y,2,1,c);R(x+i,y+h-1,2,1,c)}for(let i=0;i<h;i+=4){R(x,y+i,1,2,c);R(x+w-1,y+i,1,2,c)}}
function roleOn(s){return STEPS[s].role}
// 16판: 도트 PNG(site/assets). 다 불러오기 전엔 null → 기존 코드 그림을 써요
const IMG={};
function img(p){if(typeof Image==='undefined')return null;let o=IMG[p];if(!o){o=IMG[p]=new Image();o.src='assets/'+p+'.png'}return o.complete&&o.naturalWidth?(typeof imgDk==='function'?imgDk(p,o):o):null}// 12-17 다크: 인물은 1px 밝은 테(29-theme)
// 18판(오너 지시): 제미나이 이전 옛 그림(assets 루트 staff_*, patient/, chair_lie/ 등)은 지웠어요. 그림은 v2/·building_v2/만 써요
// 환자 도트: 한 환자는 네 자세 모두 같은 성별·나이 그림
const pk=p=>(p.look&&p.look.f?'f':'m')+'_'+(p.age||'young');
// 이동 연출(그림만): 체어에 새 환자가 오면 옆모습(왼쪽 보게 뒤집음)으로 칸 오른쪽에서 걸어 들어와요. 처음 불러올 땐 생략
const WK={},FL=new Map();let WK0=0;
function flip(im){let c=FL.get(im);if(!c){c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.translate(im.width,0);g.scale(-1,1);g.drawImage(im,0,0);FL.set(im,c)}return c}
function walkIn(k,p,ms){const n=performance.now();if(!WK0)WK0=n;let w=WK[k];if(!w||w.p!==p)w=WK[k]={p,t:n-WK0<500||rm()?0:n};return w.t?Math.min(1,(n-w.t)/(ms||900)):1}
/// 18판 건물 배경 374×444도트: 게임 하루 = 09:00~18:00. 12시부터 30분 오후 그림으로 바뀌어요(26.0.0 밤 그림 삭제)
const BBG={k:'',c:null};
function bldBG(){
  const am=img('building_v2/am');if(!am)return null;
  const m=Math.floor(540+dayProg()*540),pm=img('building_v2/pm'),key=m+'_'+!!pm;if(BBG.k===key)return BBG.c;
  const cv=BBG.c||(BBG.c=document.createElement('canvas'));cv.width=374;cv.height=444;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const fa=(a,z)=>Math.min(1,Math.max(0,(m-a)/(z-a)));
  g.globalAlpha=1;g.drawImage(am,0,0);if(pm&&fa(720,750)>0){g.globalAlpha=fa(720,750);g.drawImage(pm,0,0)}g.globalAlpha=1;
  BBG.k=key;return cv}
// 진료 직원 뒷모습(첫 의사(페이원장)는 의사 그림)
// 24.0.0 원장·직원 도트 3차(v2/char_v3/{id}/front·back·back_t1·back_t2). 직원→그림 id는 여기 한곳. 되돌리려면 CH3ON=false
// 대표원장(직원 id 1)=director_m/f(S.dir), 네임드=n1~n8, 페이원장=pay(남)·pay_f, 위생사=hyg(여)·hyg_m, 조무사=aide, 코디=coord
// 12-16 조무사=aide, 페이원장 여=pay_f, 위생사 남=hyg_m 추가. 남녀는 옛 그림처럼 id 홀짝(홀수: 페이 여·위생사 남)
const CH3ON=true,CH3={doc:o=>o?'pay_f':'pay',hyg:o=>o?'hyg_m':'hyg',aide:()=>'aide',desk:()=>'coord'};
const CH3OK=new Set();// 12-17 이름별 그림 자리(STAR2·NAMED art): 파일이 실제로 있는 id만(28-merge ch3Probe가 채워요). 없으면 직군 기본 그림
const ch3Art=s=>{const a=s.cid&&STAR2[s.cid]?STAR2[s.cid].art:s.nm&&NAMED[s.nm]?NAMED[s.nm].art:null;return a&&CH3OK.has(a)?a:null};
const ch3Id=s=>!CH3ON||!s?null:ch3Art(s)||(s.nm&&NAMED[s.nm]&&!NAMED[s.nm].art?s.nm:null)||(s.id===1?'director_'+(S.dir==='f'?'f':'m'):CH3[s.role]?CH3[s.role](s.id%2===1):null);
function bkKey(s){const c=ch3Id(s);if(c)return 'char_v3/'+c+'/back';
  if(s.nm&&s.nm!=='n8')return 'named/staff_back/'+s.nm;const odd=s.id%2===1;if(s.id===1)return 'staff_back/doc_m';
  if(s.role==='doc')return 'staff_back/doc_'+(odd?'f':'m');if(s.role==='hyg')return 'staff_back/hyg_'+(odd?'m':'f');
  if(s.role==='aide')return 'staff_back/aide_'+(odd?'m':'f');return null}
function backImg(s){const k=bkKey(s);return k?V2(k):null}
/// 18판: 걷기는 천천히(초당 40도트), 발걸음 그림은 0.28초마다 바꿔요(원장님: 너무 촐싹대고 빠름)
const WV=.04;
// 18판 애니메이션(docs/animation-plan.md): 걸은 거리 7도트마다 1→0→2→0. 0(발 모음)은 1도트 위로, 없으면 1로 대신
// 빌런(v)은 villain/walk 2장(0·1)을 같은 7도트 걸음마다 번갈아요. 없으면 일반 환자 그림
// 빌런 걷기 도트엔 바닥 그림자가 없어서 발밑에 깔아요(아트 4c75100). 픽셀 타원: 위아래 줄은 좁게
function putSh(sp,x,y,sh){if(sh){const w=sp.width/2,h=sp.height/2,cx=Math.round(x+w/2),by=Math.round(y+h);b.fillStyle='rgba(0,0,0,.22)';const r=Math.max(4,Math.round(w*.32));b.fillRect(cx-r,by-1,r*2,1.5);b.fillRect(cx-r+2,by-1.5,r*2-4,.5);b.fillRect(cx-r+2,by+.5,r*2-4,.5)}put2(sp,x,y)}
function walkSp(k,dir,d,v){const vw=v&&V2(VILART.walk(v,dir,Math.floor(Math.max(0,d)/7)&1));if(vw)return{sp:vw,dy:0,sh:1};const f=[1,0,2,0][Math.floor(Math.max(0,d)/7)&3];const z=f===0&&V2('patient_walk/'+k+'_'+dir+'0');
  return z?{sp:z,dy:-.5}:{sp:V2('patient_walk/'+k+'_'+dir+(f===2?2:1)),dy:0}}
const SIT=.6;// 체어에 도착해 앉는 시간(초): 옆모습 0.15 → sit 0.25 → half 0.2
// 문 열림 그림(assets/v2/ui/door_*_open·half.png)이 있으면 환자가 문을 지날 때 덧그려요. 없으면 닫힌 채로 지나가요
function doorArt(kind,y){const d=Math.abs(y-424),f=d<32?'open':d<40?'half':null;/* 문 12도트 앞에서 미리 열림 */if(!f)return;const im=V2('ui/door_'+kind+'_'+f)||(f==='half'?null:V2('ui/door_'+kind+'_open'));if(im)put2(im,I(kind==='front'?125:331),J(403))}
// 진료를 마친 환자는 체어에서 오른쪽 복도로 걸어가 복도 아래 퇴장 문으로 나가요(그림만)
const WO=[];
// 새 환자는 정문으로 들어와(뒷모습) 대기실 앞쪽에서 옆으로 걸어 자기 의자에 앉아요(그림만)
const ARR=new Map(),SEEN=new WeakSet();let SEEN0=0;// 환자 객체 기준(새 게임에서 번호가 다시 써여도 안전)
function arriving(q){const a=ARR.get(q);return a&&!a.done}
// 그리기 전에 먼저: 새 환자 등록·도착 처리(대기실 그림과 한 프레임도 어긋나지 않게)
function arrTick(){const n=performance.now(),xs=seatXs(seats());
  if(!SEEN0){SEEN0=n;S.queue.forEach(q=>SEEN.add(q))}
  S.queue.forEach(q=>{if(SEEN.has(q))return;SEEN.add(q);if(!rm()&&n-SEEN0>800)ARR.set(q,{t:n})});
  for(const [q,a] of ARR){const i=S.queue.indexOf(q);if(i<0){ARR.delete(q);continue}
    const cx=xs[i]==null?300:xs[i];a.cx=cx;a.d1=448-392;a.d2=Math.abs(cx-152);if((n-a.t)*WV>=a.d1+a.d2){ARR.delete(q)}}}
function arrivals(){const n=performance.now();
  for(const [q,a] of ARR){if(drag&&drag.id===q.id&&drag.moved)continue;
    const e=(n-a.t)*WV,up=e<a.d1,y=up?448-e:392,x=up?152:152+Math.sign(a.cx-152)*(e-a.d1);
    doorArt('front',y);
    const ws=walkSp(pk(q),up?'back':'side',e,q.vil);let sp=ws.sp;if(!sp)continue;if(!up&&a.cx<152)sp=flip(sp);
    putSh(sp,I(x)-sp.width/4,J(y)-sp.height/2+ws.dy,ws.sh)}}
function walkOut(){const n=performance.now();arrivals();
  for(let i=WO.length-1;i>=0;i--){const w=WO[i],st=n-w.t,e=Math.max(0,st-450)*WV,rt=rtop(w.ri),x0=CHX[w.ci]+10,xr=330,y0=rt+93,d1=xr-x0,d2=452-y0,k=pk(w.p);
    if(rm()||e>d1+d2){WO.splice(i,1);continue}
    // 일어서기: half 0.15 → sit 0.15 → 옆모습 0.15초 뒤 걸어 나가요
    if(st<300){const cs=V2('chair_seat_s/'+k+(st<150?'_half':'_sit'));if(cs){put2(flip(cs),I(CHX[w.ci]),J(rt+19));continue}}
    const x=e<d1?x0+e:xr,y=e<d1?y0:y0+(e-d1);if(e>=d1)doorArt('exit',y);
    const ws=walkSp(k,e<d1?'side':'front',st<450?3:e,w.p.vil);if(!ws.sp)continue;
    putSh(ws.sp,I(x),J(y)-ws.sp.height/2+ws.dy,ws.sh)}}

function cellArt(ri,ci){
  const r=S.rooms[ri],rt=rtop(ri),c=cell(ri,ci),x0=BK[ci][0],x1=BK[ci][1];
  // 아직 없는 자리: 점선 자리 표시 + 더하기
  if(ci>=r.n){if(ci===r.n&&ulOn('rooms')){const dy=J(rt+40),dh=J(rt+94)-dy;dashed(c.x+3,dy,c.w-6,dh,'#c4b594');putC('plus',c.x+c.w/2-7.5,dy+dh/2-7.5,30,30)}return}
  const ch=r.ch[ci],busy=!!ch.p,wh=busy&&ch.who?S.staff.find(s=>s.id===ch.who):null;
  // 새 환자는 왼쪽 복도에서 옆모습으로 걸어 들어와요
  // 18판 QA B1: 걷기·앉기는 게임 상태(ch.walk 남은 초)를 따라가요(2배속·정지와 맞음). 마지막 SIT초는 앉는 동작
  const rem=busy&&ch.walk>0&&ch.walk0?ch.walk:0,wt=Math.max(.01,(ch.walk0||0)-SIT),wa=rem>SIT?Math.min(1,(ch.walk0-rem)/wt):1,se=rem>0&&rem<=SIT?SIT-rem:null,seated=busy&&!rem,k=busy?pk(ch.p):'';
  const cname=!busy?'empty':seated?k:rem>SIT?(wa>.95?'empty_up':wa>.85?'empty_half':'empty'):se<.15?'empty_up':se<.4?k+'_sit':k+'_half';
  const cs=(seated&&ch.p.vil&&V2(VILART.chair(ch.p.vil)))||V2('chair_seat_s/'+cname)||V2('chair_seat_s/'+(seated||se>=.15?k:'empty'));
  // 21판: 2세대부터 빈 체어·환자 누운 체어는 세대 그림(gen{g}, 환자 종류별 gen{g}_pat_{k}, 없으면 gen{g}_pat). 앉고 일어나는 중간 그림은 지금 그림
  const gn=(pt(ch),ch.g>1)?(cname==='empty'?V2('chair_gen/gen'+ch.g):seated?(V2('chair_gen/gen'+ch.g+'_pat_'+k)||V2('chair_gen/gen'+ch.g+'_pat')):null):null;
  if(gn||cs)put2(flip(gn||cs),I(CHX[ci])+(ch.tapT&&Date.now()-ch.tapT<120?(Math.random()<.5?-.5:.5):0),J(rt+19));// 26.0.1: 누르면 살짝 흔들려요
  if(ch.swapT&&Date.now()-ch.swapT<800){const sw=V2('chair_gen/ui/swap'+Math.min(3,Math.floor((Date.now()-ch.swapT)/200)));if(sw)put2(flip(sw),I(CHX[ci]),J(rt+19))}
  if(busy&&(rem>SIT||se!=null&&se<.15)){const d=(CHX[ci]-30)*wa,ws=walkSp(k,'side',se!=null?3:d,ch.p.vil);if(ws.sp){const px=10+(CHX[ci]-20)*wa;putSh(ws.sp,I(px),J(rt+93)-ws.sp.height/2+ws.dy,ws.sh)}}
  // 이 체어를 실제로 맡은 직원만 체어 왼쪽에 뒷모습으로(체어 위에 그림)
  // 18판 애니메이션: 진료 중엔 t1↔t2 0.4초씩 4번 뒤 0.6초 쉼, 쉴 땐 1.2초 주기로 1도트 숨쉬기(직원마다 시작이 달라요)
  if(wh&&wh.role!=='desk'){let si=backImg(wh),dy=0;const n=performance.now();
    if(!rm()){if(seated){const cy=(n+wh.id*397)%3800;if(cy<3200){const t=V2(bkKey(wh)+'_t'+(1+(Math.floor(cy/400)&1)));if(t)si=t}}
      else dy=((n+wh.id*733)%1200)<600?-.5:0}
    if(si){const sx=I(STX[ci]),sy=J(rt+92)-si.height/2+dy;put2(si,sx,sy);
      if(tired(wh)>0){const sw=V2('ui/sweat');if(sw)put2(sw,sx+(si.width-sw.width)/4,sy-sw.height/2)}}}
  // 18판(원장님 지시): 진행 막대는 누운 환자 머리 위 초록 세로 막대 하나, 아래부터 차요. 진료실 위 벽(rt+8) 안쪽에서 머리 위(rt+32)까지만
  if(seated){const ks=[];for(let k=0;k<8;k++)if(!(STEPS[k].skip||k===4&&!consOn()))ks.push(k);
    const f=Math.min(1,(ks.filter(k=>k<ch.s).length+(ks.includes(ch.s)?(ch.s===6?frac6(ch):ch.t):0))/ks.length);
    const bx=I(CHX[ci]+39),top=J(rt+10),h=J(rt+32)-top;R(bx,top,4,h,OL);R(bx+1,top+1,2,h-2,'#2f3a38');
    const fh=Math.round((h-2)*f*2)/2;if(fh>0){R(bx+1,top+h-1-fh,2,fh,'#5fd37a');R(bx+1,top+h-1-fh,1,fh,'#8ff0a4')}}

  // 26.0.0 보스 막대(15초): 체어 위 가로 막대(금색=채운 양, 아래 얇은 줄=남은 시간)
  if(busy&&ch.p.vboss&&ch.p.vs===1){const b=ch.p.bf||{t:0,f:0,need:1},w=40,bx=I(CHX[ci]+6),by=J(rt+6),fw=Math.min(1,b.f/b.need)*(w-2),tw=Math.max(0,1-b.t/BFIGHT.sec)*(w-2);
    R(bx,by,w,6,OL);R(bx+1,by+1,w-2,3,'#3a2a2a');if(fw>0){R(bx+1,by+1,fw,3,'#ffcf3a');R(bx+1,by+1,fw,1,'#fff0a0')}R(bx+1,by+4.5,tw,1,'#ff6b5a');
    txt(Math.round(b.f/b.need*100)+'%',bx+w/2,by-1,9,'#ffe14a','center',w,OL)}
  // 18판 상담 대기 카드가 있는 체어엔 말풍선(누르면 #extra 카드로)
  if(busy&&ch.p.cx&&ch.p.cx.card){const bx=I(CHX[ci]+20),by=J(rt+22)+((T>>4)&1)*.5;box(bx,by,10,7,C.white,{hi:false,sh:false});R(bx+2,by+3,1,1,OL);R(bx+4.5,by+3,1,1,OL);R(bx+7,by+3,1,1,OL)}
  // 20판 반짝 치아(부가 콘텐츠 2단계): 체어 위 반짝이는 별. 누르면 진료 가속+경험치(14-extra.js spkTap)
  if(typeof spkAt==='function'&&spkAt(ri,ci)){const sx=I(CHX[ci]+8)-6,sy=J(rt+30)-6;if(!spkDraw(sx+6,sy+6)){const sg=V2('ui/gift/tooth'+((T>>3)&3));if(sg)put2(sg,sx,sy)}}// 22판: 큰 반짝 치아 24도트·튀어 오름·빛 퍼짐·남은 시간 원(19-feel.js spkDraw). 새 그림이 아직 안 불러졌으면 20판 선물 그림
  // 질환 아이콘·응급 표시는 칸 왼쪽 위, 기다림 게이지는 그 위
  const ux=I(x0+4),ty=J(rt+12);
  if(busy){const ts=trsOf(ch.p);ts.forEach((t,k)=>putC('pill/'+t,ux+k*8,ty,16,14));
    if(ch.p.type==='emg'){const ex=ux+ts.length*8+1;box(ex,ty,7,9,C.white,{hi:false,sh:false});R(ex+2,ty+1,3,4,C.red);R(ex+2,ty+6,3,2,C.red)}
    if(blocked(ri,ch)){const fr=Math.max(0,1-ch.p.waited/ch.p.max),gy2=ty-5;R(ux,gy2,16,4,OL);R(ux+1,gy2+1,14,2,'#3a3a3a');R(ux+1,gy2+1,Math.max(1,Math.round(14*fr)),2,fr>.5?'#5fd37a':fr>.25?C.gold:C.red)}}
}
function roomRow(ri){
  const r=S.rooms[ri],rt=rtop(ri),c0=cell(ri,0);
  // 왼쪽 복도: 진료실 번호판과 관리 버튼(복도 폭 30을 꽉 채움)
  const pl=V2('ui/plate_'+(ri+1));if(pl)put2(pl,I(10),J(rt+12));
  // 18판(원장님 지시): 잠긴 진료실은 가리지 않고 관리 안 된 창고처럼. 그림(assets/v2/storage/room2·3.png, 280×92, 칸 영역 x45·위 벽 rt+8에 맞춤)이 오면 그걸 쓰고, 없으면 먼지 색만 얹어요
  if(!r.open){const st=V2('storage/room'+(ri+1));if(st)put2(st,I(45),J(rt+8));else{b.fillStyle='rgba(92,70,40,.32)';b.fillRect(I(45),J(rt+8),140,46)}
    if(ulOn('r2'))putC('lock',I(185)-7.5,J(rt+8)+5,30,36);return}
  const bt=V2('ui/btn_manage');if(bt&&ulOn('rooms'))put2(bt,I(9),J(rt+34));
  for(let ci=0;ci<3;ci++)cellArt(ri,ci);
}

function gaugeArt(){
  const gy=0,pr=dayProg();
  R(0,gy,LW,12,C.ink);R(0,gy+11,LW,1,OL);
  {const rd=V2('ui/code/road');if(rd)for(let x=0;x<LW;x+=rd.width/2)put2(rd,x,gy+12)}// 도로 374×32: 넓은 화면은 옆으로 이어 붙여요
  const ry=gy+21;for(let x=2;x<LW-20;x+=8)R(x,ry,4,1,'#c9d4d1');
  R(2,ry,Math.round((LW-24)*pr),1,C.gold);
  // 치과 건물
  const hx=LW-20,bh=Y.gauge-6;putC('clinic',hx-1,gy+6,40,bh*2);
  putC('ambulance',2+Math.round((LW-46)*pr),gy+14,48,26);
}
function scene(){
  T+=1;layoutY();
  // 건물 배경: 넓거나 긴 화면은 가장자리 줄을 늘려 채워요
  const bg=bldBG();if(bg){b.drawImage(bg,BX,BY,BW,BH);if(BY>0)b.drawImage(bg,0,0,374,1,BX,0,BW,BY);if(BX>0){b.drawImage(bg,0,0,1,444,0,0,BX,BY+BH);b.drawImage(bg,373,0,1,444,BX+BW,0,LW-BX-BW,BY+BH)}}
  if(typeof decoTick==='function'){decoTick();decoDraw(0)}// 꾸미기: 장식은 사람보다 먼저(뒤에) 그려요
  arrTick();
  waitingRoom();
  for(let ri=0;ri<3;ri++)roomRow(ri);
  walkOut();
  gaugeArt();
  // 고른 환자를 받을 수 없는 체어는 흐리게, 받을 수 있는 빈 체어는 금색 테두리
  const pq=S.queue.find(q=>q.id===(drag&&drag.moved?drag.id:sel));
  if(pq)S.rooms.forEach((r,ri)=>{if(!r.open)return;for(let ci=0;ci<r.n;ci++){const c=cell(ri,ci),ok=!r.ch[ci].p&&fits(ri,ci,pq);if(ok){b.fillStyle=C.gold;b.fillRect(c.x,c.y,c.w,1);b.fillRect(c.x,c.y+c.h-1,c.w,1);b.fillRect(c.x,c.y,1,c.h);b.fillRect(c.x+c.w-1,c.y,1,c.h)}else{b.fillStyle='rgba(6,29,27,.58)';b.fillRect(c.x,c.y,c.w,c.h)}}});
  if(drag&&drag.moved){const q=S.queue.find(q=>q.id===drag.id);if(q){
    const h=hit(drag);if(h&&h.ri>=0&&S.rooms[h.ri].open&&h.zone==='cell'&&h.ci<S.rooms[h.ri].n){const ok=!S.rooms[h.ri].ch[h.ci].p&&fits(h.ri,h.ci,q);const c=cell(h.ri,h.ci);b.strokeStyle=ok?C.gold:C.red;b.lineWidth=1;b.strokeRect(c.x+.5,c.y+.5,c.w-1,c.h-1);b.strokeRect(c.x+1.5,c.y+1.5,c.w-3,c.h-3)}
    const sp=(q.vil&&V2(VILART.seat(q.vil)))||V2('patient_seat/'+pk(q))||V2('ui/code/person_'+(isKid(q)?'kid':'sit'));if(sp)put2(sp,drag.x-sp.width/4,drag.y-sp.height/4)}}
  if(typeof decoDraw==='function')decoDraw(1);
  if(typeof feelDraw==='function')feelDraw();
  tutArt();
}
function txt(s,x,y,css,col,align,max,stroke){
  ctx.font=Math.round(css*DPR)+'px "Do Hyeon",system-ui,sans-serif';ctx.textAlign=align||'left';ctx.textBaseline='middle';
  if(stroke){ctx.lineWidth=Math.max(2,2.5*DPR);ctx.strokeStyle=stroke;ctx.lineJoin='round';ctx.strokeText(s,x*K,y*K,max?max*K:undefined)}
  ctx.fillStyle=col;ctx.fillText(s,x*K,y*K,max?max*K:undefined)}
// 19판: 대기 환자 머리 위 알약 옆에 질환 레벨 숫자(진료실3 연 뒤, 또는 레벨 2 이상일 때만)
const DLB=[];
function draw(){
  DLB.length=0;b.clearRect(0,0,LW,LH);scene();// 23판 QA: 지도를 줄여 양옆이 빌 때 지난 그림 잔상이 남지 않게
  ctx.imageSmoothingEnabled=false;ctx.fillStyle=OL;ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(buf,typeof shakeX==='function'?Math.round(shakeX()*K/2):0,0,LW*K,LH*K);if(typeof dkDim==='function')dkDim(ctx,cv.width,cv.height);// 22판 3단계: ③④ 화면 흔들림(정수 도트)
  DLB.forEach(([x,y,l])=>txt(String(l),x,y,8.5,'#fff','center',8,OL));
  if(!deskLv())txt('접수',I(83),J(364),11,C.ink,'center',30,'#fff');
  if(ulOn('fac'))txt('시설',I(24),J(371),10,C.ink,'center',15,'#fff');
  if(typeof feelText==='function')feelText();
  if(!S.queue.length){txt('기다리는 환자가 없어요',I(225),J(346),12,C.ink,'center',100,'#fff');if(callOn()){const o=promoOn(),l=o&&o.k==='free'||promoRest()?'손님 부르기: 동네 홍보':'손님 부르기: 자선 진료 · 무료';ctx.fillStyle='#ffcf6a';ctx.fillRect(I(CALLB.x0)*K,J(CALLB.y0)*K,(CALLB.x1-CALLB.x0)/2*K,(CALLB.y1-CALLB.y0)/2*K);ctx.strokeStyle=C.ink;ctx.lineWidth=K/2;ctx.strokeRect(I(CALLB.x0)*K,J(CALLB.y0)*K,(CALLB.x1-CALLB.x0)/2*K,(CALLB.y1-CALLB.y0)/2*K);txt(l,I(225),J((CALLB.y0+CALLB.y1)/2),11,C.ink,'center',(CALLB.x1-CALLB.x0)/2-4);promoHint()}}
  S.rooms.forEach((r,ri)=>{
    const rt=rtop(ri),cy=J(rt+53);
    if(!r.open){if(ulOn('r2'))txt('진료실 '+(ri+1)+' · 평판 Lv'+ROOM_LV[ri]+' 보스를 깨면 열려요',I(185),cy+6,12.5,'#fff','center',(325-45)/2-4,OL);return}
    if(ulOn('rooms'))txt('관리',I(24),J(rt+71),10,C.ink,'center',15,'#fff');
    for(let ci=0;ci<3;ci++){
      const c=cell(ri,ci),tx=c.x+c.w/2,ty=J(rt+84),tw=c.w-2;
      if(ci>=r.n){if(ulOn('rooms'))txt(ci===r.n?'체어 '+chFee(ri):'체어',tx,J(rt+30),11,'#fff','center',c.w-4,OL);continue}
      const ch=r.ch[ci];if(ulOn('rooms')&&!obOn()){const gi=TUI('btn_chair_gear'+(ch.gearT&&Date.now()-ch.gearT<150?'_down':''));if(gi)ctx.drawImage(gi,(c.x+c.w-GEAR.dx-4)*K,(c.y+GEAR.dy-4)*K,8*K,8*K)}// 아트 ab51870 톱니 16(지도 16px = 8)// 26.0.1: 체어 설정 단추(아트 오기 전 글자)
      if(ch.cmbT){const f=Math.floor((Date.now()-ch.cmbT)/110),si=f<3&&TUI('combo_spark_'+f);if(si)ctx.drawImage(si,(c.x+c.w/2-6)*K,(c.y+4)*K,12*K,12*K);else if(f>=3)ch.cmbT=0}// 콤보 반짝 3프레임
      if(ch.tapT&&Date.now()-ch.tapT<TOUCH.flash){ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(c.x*K,c.y*K,c.w*K,c.h*K)}// 누르면 번쩍
      // 20.0.x(원장님 지시): 체어 아래엔 진행상황 대신 체어 레벨만. 멈춤·직원 없음은 빨간 글자색으로만 알려요
      {const bad=!roomStaff(ri).length||ch.p&&blocked(ri,ch);const s='Lv '+cl(ch);txt(s,tx+3,ty,11,bad?C.red:C.teal,'center',tw-8,'#fff');
       const bw=((ctx.measureText(s)||{}).width||0)/K,bg=V2('chair_gen/ui/badge'+ch.g);// 세대 배지(바꿀 수 있으면 반짝)
       if(bg&&(!genOK(ch)||Math.floor(Date.now()/300)%2))ctx.drawImage(bg,(tx+3-bw/2-6)*K,(ty-2)*K,4*K,4*K)}
    }
  });

  const gy=0,left=DAY-((Date.now()-S.start)%DAY);
  {const fw=typeof foldWide==='function'&&foldWide(),fx=Math.ceil(64*DPR/K);txt(dateTxt(dayNo())+' · 다음 날까지 '+hm(left),fw?fx:LW/2,gy+6,12,'#fff',fw?'left':'center',fw?LW-fx-4:LW-8)}// 12절: 폴드 펼침이면 접힘선 피해 왼쪽(☰ 옆)
  for(let i=fx.length-1;i>=0;i--){const e=fx[i];e.t+=1/60;const a=Math.max(0,1-e.t/1.2);ctx.globalAlpha=a;txt(e.s,e.x,e.y-e.t*12,e.small?12:14,e.small?C.ink:'#8a5a00','center',undefined,e.small?undefined:'#fff');ctx.globalAlpha=1;if(e.t>1.2)fx.splice(i,1)}
  tutText();
  if(BFX)bfxDraw();// 첫 보스 전용 연출(24-bossfx.js, 켜졌을 때만)
}

// ---------- 화면 조작 ----------
let drag=null,sel=null;
function hit(p){
  if(bfxTap())return {zone:'bfx'};// 연출 중엔 조작 막고, 등장 컷인은 눌러서 넘김
  if(p.y<Y.gauge)return {zone:'gauge'};
  const ix=(p.x-BX)*2,iy=(p.y-BY)*2;
  if(iy>=312)return {zone:'wait'};
  if(iy<0)return null;
  const ri=2-Math.min(2,Math.floor(iy/104)),ly=iy-rtop(ri);
  // 복도: 왼쪽 관리 버튼은 진료실 메뉴(btn), 나머지 복도는 직원 배치
  if(ix<42||ix>=325)return {zone:'head',ri,x:p.x,btn:ix<42&&ly>=30&&ly<68};
  return {zone:'cell',ri,ci:cellAt(p.x)};
}
const onDesk=p=>{const ix=(p.x-BX)*2,iy=(p.y-BY)*2;return ix>=4&&ix<122&&iy>=312&&iy<378};

function lp(e){const rc=cv.getBoundingClientRect();return {x:(e.clientX-rc.left)/rc.width*(cv.width/K),y:(e.clientY-rc.top)/rc.height*(cv.height/K)}}
function queueAt(p){const ix=(p.x-BX)*2,iy=(p.y-BY)*2;if(iy<300||iy>400||p.y<Y.gauge)return null;const i=seatXs(seats()).findIndex(x=>Math.abs(ix-x)<=13);return i>=0&&S.queue[i]?S.queue[i]:null}
