// 22판 초반 손맛(docs/early-game-feedback-plan.md, 원장님 결정): 코디 무료 지원자·응급 직접 받기·우는 아이·다음 목표·첫 3일 이벤트·체어 연타·대기 환자 탭·간판 두드리기
// 손맛(탭) 효과는 화면을 보고 있을 때만 생겨요. 방치·오프라인 정산(offline·consOff)에는 넣지 않아요. 불이익으로 플레이를 막지 않아요
const FEEL={early:3,
  emg:{wait:20,self:3,staff:1.5,p:.1,pEarly:.15},// 응급: 20초(실제) 동안 자동 배정 안 함. 직접 옮기면 ×3, 지나면 직원이 받고 ×1.5. 첫 3일 15%
  cry:{p:.15,sec:10,pat:.5,fee:.2,lose:.3},// 우는 아이: 아이 15%, 10초 안에 누르면 인내심 +50%·진료비 +20%, 아니면 인내심 -30%(약한 불이익)
  tap:{cut:.03,max:.3,n:10,fee:.1,rate:6},// 이모티콘 4종은 v2/fx/emote/e1~e4// 체어 연타: 한 번 -3%, 한 환자 최대 -30%, 10번째에 진료비 +10%. 1초 6번까지
  wtap:{pat:.2},// 대기 환자 탭: 빈 체어로 바로(접수·문진 건너뜀), 없으면 인내심 +20%(1번)
  sign:{cd:10,cdEarly:6,cut:.5,cap:.3,bank:60},// 간판: 다음 환자 도착 -50%, 10초(첫 3일 6초)에 1번, 늘어나는 유입은 평소의 +30%까지
  sp:{first:20,early:40},// 반짝 치아: 튜토리얼 뒤 첫 번째 20초, 첫 3일 40초 안팎
  ng:{gem:2}};
const early=()=>dayNo()<=FEEL.early;
const viewOn=()=>typeof document==='undefined'||!document.hidden;
const realDt=dt=>dt/(typeof gameX==='function'?gameX():1);
// ── 응급 환자
const emgHold=q=>!!q&&q.type==='emg'&&!q.self&&(q.et||0)<FEEL.emg.wait;
const emgX=p=>p.self?FEEL.emg.self:FEEL.emg.staff;
// ── 우는 아이
function feelSpawn(q){if(q&&q.age==='kid'&&!obOn()&&ulOn('cry')&&Math.random()<FEEL.cry.p)q.cry=FEEL.cry.sec+vilReg().cry}
function soothe(q){delete q.cry;q.pat=Math.min(q.max,q.pat+q.max*FEEL.cry.pat);q.bonus=(q.bonus||0)+FEEL.cry.fee;feel(2,{snd:'up'});feelFx(q,'+20%','part/smile');toast('아이를 달랬어요. 진료비 +'+Math.round(FEEL.cry.fee*100)+'%');return true}
function feelFx(q,s,p){const i=S.queue.indexOf(q),xs=seatXs(seats()),cx=xs[i],x=cx!=null?I(cx):I(225);fx.push({x,y:J(326),s,t:0,small:1});if(p)ffx(p,x,J(350),800)}
// ── 다음 목표(10단계, 단계마다 보석 2개 한 번만)
const chairs0=()=>S.rooms[0].n;
// 22판 P4: 코디 채용이 첫 목표(평판 Lv2는 30초 체험에서 올라 바로 넘어가요). 옛 저장 순서는 migrate에서 옮겨요(ngV 2)
const NG=[{n:'평판 Lv2 되기',ok:()=>rlv()>=2,go:'repbuy'},
  {n:'코디네이터를 뽑아 데스크에 앉히기',ok:()=>!!deskP(),go:'tab:staff'},
  {n:'2번째 체어 들이기',ok:()=>chairs0()>=2,go:'tab:rooms'},
  {n:'첫 환자 10명 진료하기',ok:()=>S.served>=10},
  BOSSUNL.ext?{n:'첫 보스 깨고 발치 열기',ok:()=>unl('ext'),go:'boss'}:{n:'평판 Lv10: 발치 환자 받기',ok:()=>rlv()>=10,go:'repbuy'},
  {n:'직원 연수 한 번 하기',ok:()=>(S.trN||0)>0||S.staff.some(s=>s.train),go:'tab:staff'},
  {n:'평판 Lv25: 잇몸 치료 · 원장 공부',ok:()=>rlv()>=25,go:'repbuy'},
  {n:'3번째 체어 들이기',ok:()=>chairs0()>=3,go:'tab:rooms'},
  {n:'평판 Lv100 보스: 진료실 2 열기',ok:()=>!!(S.rooms[1]&&S.rooms[1].open),go:'repbuy'},
  {n:'진료력 1만 돌파',ok:()=>clinicScore()>=10000,go:'score'}];
// 23판: 옛 저장(migrate의 ngMig)은 이미 이룬 마지막 목표까지 한 번에 넘겨요. 앞의 못 한 초보 목표(예: 코디)는 건너뛰고, 이룬 목표 보석은 한 줄로 모아 줘요
function ngMig(){delete S.ngMig;const a=S.ng||0;let m=-1;NG.forEach((g,i)=>{if(i>=a&&g.ok())m=i});if(m<a)return;
  gemS();let n=0,c=0;for(let i=a;i<=m;i++)if(NG[i].ok()&&!S.gemOnce['ng'+i]){S.gemOnce['ng'+i]=1;n+=FEEL.ng.gem;c++}
  S.ng=m+1;if(n)gemGive(n,'지난 목표 '+c+'개 정리');save()}
function ngTick(){if(obOn()||S.intro)return;if(S.ngMig)ngMig();let got=[];while((S.ng||0)<NG.length&&NG[S.ng||0].ok()){const i=S.ng||0;if(gemGive(FEEL.ng.gem,'다음 목표: '+NG[i].n,'ng'+i))got.push(NG[i].n);S.ng=i+1}
  if(got.length){feel(4);toast('목표 달성! '+got[got.length-1]+' · 보석 +'+FEEL.ng.gem*got.length);save()}}
function ngTxt(){const i=S.ng||0,x=exS(),g=(x.goals||[]).find(g=>!g.got&&g.k!=='zero'),td=g&&ulOn('goals')?' · 오늘: '+goalTxt(g)+' '+g.c+'/'+g.n:'';
  if(i<NG.length)return '다음 목표: '+NG[i].n+td;
  const sc=clinicScore(),nx=10**Math.ceil(Math.log10(sc+1));return '진료력 '+fmt(nx).replace('원','')+'까지 '+(nx-sc).toLocaleString('ko-KR')+td}
let ngT=0;function ngHud(){const e=$('goal');if(!e)return;const h=!ulOn('goal')||!!S.intro;if(e.hidden!==h)e.hidden=h;if(h)return;const n=Date.now();if(n-ngT<500)return;ngT=n;
  {const wv=waveMode()&&waveHTML();if(e.classList)e.classList[wv?'add':'remove']('wv');if(wv){if(e.dataset.k!==wv){e.dataset.k=wv;e.innerHTML=wv}return}}// 25.0.0 웨이브 바(튜토리얼 목표 뒤, 보스는 언제나 먼저)
const t=ngTxt(),ng=S.ng||0;if(ngHud.n!=null&&ng>ngHud.n)ngHud.at=n;ngHud.n=ng;// 목표 달성 → 깃발 휘날림 1.5초
  const f=n-(ngHud.at||0)<1500&&!(typeof rm==='function'&&rm())?1+((n>>8)&1):0,k=t+'|'+f;if(e.dataset.k===k)return;e.dataset.k=k;
  e.innerHTML='<img src="assets/v2/fx/ui/flag_'+f+'.png" width="16" height="20" alt="" style="image-rendering:pixelated;vertical-align:middle;margin-right:4px">'+t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c])}
function ngGo(){const wm=waveMode();if(wm==='boss')return act('boss');if(wm)return act('repbuy');const d=NG[S.ng||0],g=d?d.go:'score';if(!g)return toast(d.n);if(g.startsWith('tab:'))return openSheet(g.slice(4));act(g)}
// ── 코디네이터 무료 지원자: 평판 Lv2가 되면 1명(공고비 없음, 채용비는 그대로)
function coFreeTick(){if(S.coFree||obOn()||S.intro||rlv()<2)return;S.coFree=1;const a=newApp(stTier(),'desk');a.lv=1;S.apps=S.apps||[];if(S.apps.length>=JOB.max)S.apps.shift();S.apps.push(a);S.appSeen=false;
  toast('평판 Lv2 축하! 공고비 없이 코디네이터 지원자가 왔어요. 코디가 있으면 환자가 약 2배예요')}
// ── 한 틱
let signG=10;
function feelTick(dt){const rd=realDt(dt);signG=Math.min(FEEL.sign.bank,signG+dt);coFreeTick();ngTick();if(tutOn())return;
  for(const q of S.queue){if(q.type==='emg'&&!q.self)q.et=(q.et||0)+rd;
    if(q.cry>0){q.cry-=rd;if(q.cry<=0){delete q.cry;q.pat-=q.max*FEEL.cry.lose}}}}
// ── 체어 연타
let tapLog=[];
const chairT=(ri,ci)=>{const c=S.rooms[ri].ch[ci];let t=0;for(let k=0;k<8;k++){if(STEPS[k].skip||k===4&&!consOn())continue;t+=stepT(ri,k,c.p.tr,c)}return isFinite(t)?t:0};
function chairTap(ri,ci){const r=S.rooms[ri],c=r&&r.ch[ci];if(!c||ci>=r.n||!c.p||c.walk>0||(c.p.cx&&c.p.cx.card)||!viewOn())return false;if(c.p.vil&&c.p.vs===1&&vilOpen(c.p.vid))return true;
  const p=c.p,n=Date.now();tapLog=tapLog.filter(t=>n-t<1000);if(tapLog.length>=FEEL.tap.rate){feel(1,{snd:null});return true}tapLog.push(n);
  p.tn=(p.tn||0)+1;if(p.T0==null)p.T0=chairT(ri,ci);
  const x=Math.min(FEEL.tap.cut,FEEL.tap.max-(p.tcut||0));if(x>0){p.tcut=Math.round(((p.tcut||0)+x)*1000)/1000;c.carry=(c.carry||0)+x*p.T0}
  const cc=cell(ri,ci),fx0={x:cc.x+cc.w/2,y:cc.y+10,t:0};
  ffx('emote/e'+((p.tn-1)%4+1),fx0.x,fx0.y,700);
  if(p.tn===FEEL.tap.n){p.bonus=(p.bonus||0)+FEEL.tap.fee;feel(3,{x:fx0.x,y:fx0.y-6,snd:'coin'});fx.push(Object.assign(fx0,{s:'정성! +'+Math.round(FEEL.tap.fee*100)+'%'}))}
  else feel(tapLv(p.tn),{x:fx0.x,y:fx0.y+8,snd:x>0?undefined:null});// 상한(-30%) 뒤엔 소리만 없음(흔들림·진동은 늘)
  return true}
const tapLv=n=>n===FEEL.tap.n?3:n===5?2:1;// 연타: 매번 ①, 5번째 ②, 10번째(보너스) ③
// ── 대기 환자 탭
function waitTap(q){if(!viewOn())return false;if(q.vil&&q.vs&&vilOpen(q.id))return true;if(q.cry>0)return soothe(q);
  for(let ri=0;ri<S.rooms.length;ri++){const r=S.rooms[ri];if(!r.open||!roomStaff(ri).length)continue;for(let ci=0;ci<r.n;ci++){const c=r.ch[ci];if(c.p||!fits(ri,ci,q))continue;
    if(emgHold(q))q.self=1;seat(ri,ci,q);c.s=2;while(c.s<8&&STEPS[c.s].skip)c.s++;{const cc=cell(ri,ci);feel(q.self?3:2,{x:cc.x+cc.w/2,y:cc.y+cc.h/2,snd:q.self?'chime':'whoosh',p:'part/dust',ring:1})}toast('바로 진료실 '+(ri+1)+'로 안내했어요(접수·문진 건너뜀)'+(q.self?' · 응급 진료비 ×'+FEEL.emg.self:''));return true}}
  if(!q.wt){q.wt=1;q.pat=Math.min(q.max,q.pat+q.max*FEEL.wtap.pat);feel(1,{snd:'tap'});feelFx(q,'인내심 +'+Math.round(FEEL.wtap.pat*100)+'%','part/heart');return true}
  return false}
// ── 간판 두드리기(지도 도트 좌표, 입구 오른쪽 벽, 그림 v2/fx/ui/sign 58×18)
const SIGN={x:196,y:410,w:58,h:18};
const onSign=p=>{const ix=(p.x-BX)*2,iy=(p.y-BY)*2;return ix>=SIGN.x&&ix<SIGN.x+SIGN.w&&iy>=SIGN.y&&iy<SIGN.y+SIGN.h};
const signCd=()=>(early()?FEEL.sign.cdEarly:FEEL.sign.cd)*1000;
function signTap(){if(!viewOn()||tutOn()||S.intro)return false;const n=Date.now();if(n<(S.signAt||0)+signCd()){feel(1,{snd:null});return true}// 기다리는 중에도 터치 반응은 같게
  S.signAt=n;const x=Math.max(0,Math.min((S.arrT||0)*FEEL.sign.cut,FEEL.sign.cap*signG));signG=0;S.arrT=(S.arrT||0)-x;feel(2,{x:I(SIGN.x+SIGN.w/2),y:J(SIGN.y)-2,snd:'knock',p:'part/star'});
  fx.push({x:I(SIGN.x+SIGN.w/2),y:J(SIGN.y)-4,s:'환자를 불렀어요',t:0,small:1});return true}
// ── 그리기(아트 v2/fx, 도트 원래 크기 put2). 그림은 처음에 미리 불러 둬요
const FXP=['emote/e1','emote/e2','emote/e3','emote/e4','part/coin','part/dust','part/heart','part/ring','part/smile','part/spark','part/star','part/tear','tooth/pop','tooth/glow','tooth/tring','ui/cross','ui/cd','ui/guide','ui/tap'],FXN={coin:4,dust:3,ring:3,spark:3,star:3,pop:3,tring:4,cd:8};
const fxN=p=>FXN[p.split('/')[1]]||2;
if(typeof Image!=='undefined'){FXP.forEach(p=>{for(let i=0;i<fxN(p);i++)V2('fx/'+p+'_'+i)});['tooth/tooth','tooth/candy','ui/sign'].forEach(p=>V2('fx/'+p))}
const FV=(p,i)=>V2('fx/'+p+(i==null?'':'_'+i));
const putM=(m,cx,cy,z)=>{if(m){if(z){const w=m.width/2*z,h=m.height/2*z;b.drawImage(m,Math.round(cx-w/2),Math.round(cy-h/2),w,h)}else put2(m,cx-m.width/4,cy-m.height/4)}return m};// 가운데 맞춰 원래 크기로(z: 정수 확대)
const SPZ=3;// 반짝 치아 ×3 = 36칸(디렉터: 예전 선물보다 약 1.5배)
const FFX=[];// 그림 효과: {p,x,y,t,life,rise}
function ffx(p,x,y,life,rise){FFX.push({p,x,y,t:Date.now(),life:life||800,rise:rise==null?8:rise});if(FFX.length>30)FFX.shift()}
// ── 22판 3단계 터치 강도 4단계(docs/touch-feel-plan.md 1절): ①톡 ②착 ③쾅 ④축하. 시각·소리·진동·흔들림을 한곳에서. 콤보 숫자 표시·음높이 올리기는 없음(원장님 결정)
const TOUCH={vib:[0,8,15,25,[30,60,30]],snd:[0,'tick','tap','chime','up'],part:[0,1,4,8,12],shake:[0,1,1,1,2],shakeMs:[0,60,90,120,200],gap:70,flash:150};
let hapAt=-1e9,hapL=0,hapSel=0,shk=null;
// 진동: 앱(Capacitor Haptics 플러그인) → 브라우저 navigator.vibrate → 없으면 안 함. 설정 '진동' 끄면 안 함. 70ms 안엔 더 센 것만
function haptic(l){if(!l||!S.vib)return 0;const n=Date.now();if(n-hapAt<TOUCH.gap&&l<=hapL)return 0;hapAt=n;hapL=l;
  const C=typeof window!=='undefined'&&window.Capacitor,H=C&&C.Plugins&&C.Plugins.Haptics;
  try{if(H){let p;if(l===1){if(!hapSel&&H.selectionStart){hapSel=1;H.selectionStart()}p=H.selectionChanged()}else if(l===4)p=H.notification({type:'SUCCESS'});else p=H.impact({style:l===3?'MEDIUM':'LIGHT'});if(p&&p.catch)p.catch(()=>{});return l}
    const nv=typeof navigator!=='undefined'?navigator:null;if(nv&&typeof nv.vibrate==='function'){nv.vibrate(TOUCH.vib[l]);return l}}catch(e){}return 0}
// 화면 흔들림: 모든 터치 1도트(① 0.06·② 0.09·③ 0.12초), ④ 2도트·0.2초. 정수 도트만, 효과 줄이기면 없음.
// 25.0.1: 예전엔 ③④만 흔들리고 센 흔들림 뒤 0.5초 동안 약한 건 버려서, 같은 터치가 흔들릴 때도 안 흔들릴 때도 있었음 → 늘 흔들고, 센 것이 아직 흔들리는 중일 때만 덮지 않음
function shakeStart(l){const px=TOUCH.shake[l];if(!px||rm())return 0;const n=Date.now();if(shk&&shk.l>l&&n-shk.t<TOUCH.shakeMs[shk.l])return px;shk={l,t:n};return px}
function shakeX(){if(!shk||rm())return 0;const a=Date.now()-shk.t;if(a>=TOUCH.shakeMs[shk.l])return 0;return ((a/40|0)&1?-1:1)*TOUCH.shake[shk.l]}
const flashOn=()=>!!shk&&shk.l>=3&&!rm()&&Date.now()-shk.t<TOUCH.flash;// 번쩍임은 ③④만
// 파티클 n개를 둘레에 흩뿌림(효과 줄이기면 1/4)
function fxBurst(p,x,y,n,life){if(rm())n=Math.ceil(n/4);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.4,r=n>1?5+(i%2)*3:0;ffx(p,Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r*.6),life||600,5+(i%3)*2)}return n}
// feel(단계,{x,y,snd,p,ring}): snd를 null로 주면 소리 없음, 안 주면 단계 기본 소리
function feel(l,o){o=o||{};l=Math.max(0,Math.min(4,l|0));if(!l)return {l:0,hap:0,shake:0,snd:null,part:0};
  const r={l,hap:haptic(l),shake:shakeStart(l),snd:o.snd===undefined?TOUCH.snd[l]:o.snd,part:0};if(r.snd)sfx(r.snd);
  if(o.x!=null){if(l===1||o.ring)ffx('part/ring',o.x,o.y,300,0);r.part=l===1?fxBurst(o.p||'part/spark',o.x+(Math.random()<.5?-5:5),o.y-4,1,400):fxBurst(o.p||(l>=3?'part/coin':'part/star'),o.x,o.y,TOUCH.part[l])}
  return r}
function spkAge(){const k=S.ex&&S.ex.s2&&S.ex.s2.spk;return k?EX2.sp.life-k.left:null}
function spkDraw(cx,cy){const im=FV('tooth/tooth');if(!im)return false;const k=S.ex.s2.spk,a=spkAge(),mv=!rm();
  if(mv&&a<.8)putM(FV('tooth/glow',Math.floor(a/.4)&1),cx,cy,SPZ);// 빛 퍼짐
  const f=Math.max(0,k.left/EX2.sp.life);putM(FV('tooth/tring',Math.min(3,Math.floor((1-f)*4))),cx,cy,SPZ);// 남은 시간 원
  if(mv&&a<.45){if(!putM(FV('tooth/pop',Math.floor(a/.15)),cx,cy-Math.round(Math.sin(a/.45*Math.PI)*6),SPZ))putM(im,cx,cy,SPZ)}// 튀어 오름
  else putM(im,cx,cy+(mv?((T>>4)&1):0),SPZ);return true}
const signShake=()=>!rm()&&Date.now()-(S.signAt||0)<300?((T>>1)&1?.5:-.5):0;// 1도트 좌우
function feelDraw(){if(flashOn()){b.fillStyle='rgba(255,255,255,.85)';b.fillRect(0,0,LW,.5);b.fillRect(0,LH-.5,LW,.5);b.fillRect(0,0,.5,LH);b.fillRect(LW-.5,0,.5,LH)}// ③④ 흰 번쩍 테두리 1도트
  if(tutOn())return;const xs=seatXs(seats()),ph=(T>>3)&1;
  S.queue.forEach((q,i)=>{const cx=xs[i];if(cx==null||arriving(q)||(drag&&drag.id===q.id&&drag.moved))return;
    vilDraw(q,I(cx));
    if(q.cry>0){putM(FV('part/tear',ph),I(cx)-5,J(352));putM(FV('tooth/candy'),I(cx)+7,J(336))}// 우는 아이: 눈물·달래기 사탕
    if(emgHold(q)){putM(FV('ui/cross',ph),I(cx)-6,J(334));putM(FV('ui/cd',Math.min(7,Math.floor((q.et||0)/FEEL.emg.wait*8))),I(cx)+6,J(334));if(i===S.queue.findIndex(emgHold))putM(FV('ui/guide',ph),I(cx),J(388))}});// 응급: 십자·20초 시계·누르라는 손가락
  const sg=FV('ui/sign'),sx=I(SIGN.x)+signShake(),sy=J(SIGN.y);if(sg)put2(sg,sx,sy);else box(sx,sy,SIGN.w/2,SIGN.h/2,'#2f7f74');
  const left=(S.signAt||0)+signCd()-Date.now();if(left>0)putM(FV('ui/cd',Math.min(7,Math.floor((1-left/signCd())*8))),sx+SIGN.w/2+4,sy+SIGN.h/4);
  const n=Date.now();for(let i=FFX.length-1;i>=0;i--){const e=FFX[i],a=(n-e.t)/e.life;if(a>=1){FFX.splice(i,1);continue}const nf=fxN(e.p);putM(FV(e.p,Math.min(nf-1,Math.floor(a*nf*(nf>2?1:2))%nf)),e.x,e.y-a*e.rise)}}
function feelText(){if(tutOn()||FV('ui/sign'))return;txt('동네치과',I(SIGN.x+SIGN.w/2)+signShake(),J(SIGN.y+SIGN.h/2)-.5,8.5,'#fff','center',SIGN.w/2-2)}
