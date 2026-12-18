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
// ── 화면 위 줄: 원장 일지(27-quest)의 지금 장 다음 목표. 오늘의 진료 목표가 있으면 3초마다 번갈아 보여요(26.0.0, 옛 '다음 목표' NG 10개는 일지 1장으로)
const chairs0=()=>S.rooms[0].n;
function ngTxt(){const x=exS(),g=(x.goals||[]).find(g=>!g.got&&g.k!=='zero');return g&&ulOn('goals')?'오늘: '+goalTxt(g)+' '+g.c+'/'+g.n:''}
const qEnd=()=>typeof qBoxGot==='function'&&qBoxGot(QUEST.length-1);
function ngLine(){if(!qEnd())return qLine();const sc=clinicScore(),nx=10**Math.ceil(Math.log10(sc+1));return QIC+'진료력 '+fmt(nx).replace('원','')+'까지 '+(nx-sc).toLocaleString('ko-KR')}
let ngT=0;function ngHud(){const e=$('goal');if(!e)return;const h=!ulOn('goal')||!!S.intro;if(e.hidden!==h)e.hidden=h;if(h){if(e.dataset.k){e.dataset.k='';e.innerHTML='';e.classList&&e.classList.remove('wv')}return}const n=Date.now();if(n-ngT<500)return;ngT=n;
  {const wv=waveMode()&&waveHTML();if(e.classList)e.classList[wv?'add':'remove']('wv');if(wv){if(e.dataset.k!==wv){e.dataset.k=wv;e.innerHTML=wv}return}}// 25.0.0 웨이브 바(보스는 언제나 먼저)
  const td=ngTxt(),k=td&&Math.floor(n/3000)%2?QIC+esc(td)+(qAlert()?'<img class="qdot" src="assets/v2/ui/quest/dot_alert.png" alt="">':''):ngLine();if(e.dataset.k===k)return;e.dataset.k=k;e.innerHTML=k}
function ngGo(){const wm=waveMode();if(wm==='boss')return act('boss');if(wm)return act('repbuy');act('qbook')}
// ── 코디네이터 무료 지원자: 평판 Lv2가 되면 1명(공고비 없음, 채용비는 그대로)
function coFreeTick(){if(S.coFree||obOn()||S.intro||rq()<2)return;// 26.0.0: 옛 평판 2(새 Lv5 무렵) 첫 무료 면접 ★1 코디
S.coFree=1;const a=newApp(stTier(),'desk');a.lv=1;S.apps=S.apps||[];if(S.apps.length>=JOB.max)S.apps.shift();S.apps.push(a);S.appSeen=false;
  toast('평판 Lv'+rlv()+' 축하! 공고비 없이 코디네이터 지원자가 왔어요. 코디가 있으면 환자가 약 2배예요')}
// ── 한 틱
let signG=10;
function feelTick(dt){const rd=realDt(dt);signG=Math.min(FEEL.sign.bank,signG+dt);coFreeTick();qTick();if(tutOn())return;
  for(const q of S.queue){if(q.type==='emg'&&!q.self)q.et=(q.et||0)+rd;
    if(q.cry>0){q.cry-=rd;if(q.cry<=0){delete q.cry;q.pat-=q.max*FEEL.cry.lose}}}}
// ── 체어 연타
let tapLog=[];
// 26.0.1 체어 누르기(기획 b3f19bd 4절): 누르기는 가속만, 설정은 ⚙. 콤보는 1.2초 안에 이어 누르기. ×10이 차면 반짝 치아가 15초 빨리 와요(평균 간격 상한 그대로)
const COMBO={gap:1200,show:[5,10],spk:15};let combo={n:0,t:0};
const GEAR={dx:5,dy:5,r:8};const gearHit=(p,ri,ci)=>{const c=cell(ri,ci);return Math.abs(p.x-(c.x+c.w-GEAR.dx))<=GEAR.r&&Math.abs(p.y-(c.y+GEAR.dy))<=GEAR.r};
// 손님 부르기 단추(대기실 빈 글 아래, 지도 좌표)
const CALLB={x0:160,x1:290,y0:356,y1:376};const callOn=()=>!obOn()&&!S.intro&&ulOn('rooms')&&!S.queue.length;
const callHit=p=>{const ix=(p.x-BX)*2,iy=(p.y-BY)*2;return callOn()&&ix>=CALLB.x0&&ix<=CALLB.x1&&iy>=CALLB.y0&&iy<=CALLB.y1};
function promoHint(){if(dayNo()!==1||(S.tips&&S.tips.promoHint)||promoOn())return;(S.tips=S.tips||{}).promoHint=1;toast('원장: "손님이 적을 땐 홍보예요!"')}
const chairT=(ri,ci)=>{const c=S.rooms[ri].ch[ci];let t=0;for(let k=0;k<8;k++){if(STEPS[k].skip||k===4&&!consOn())continue;t+=stepT(ri,k,c.p.tr,c)}return isFinite(t)?t:0};
function chairTap(ri,ci){const r=S.rooms[ri],c=r&&r.ch[ci];if(!c||ci>=r.n||!c.p||c.walk>0||(c.p.cx&&c.p.cx.card)||!viewOn())return false;if(c.p.vboss&&c.p.vs===1)return bossTap(c.p)||true;if(c.p.vil&&c.p.vs===1&&vilOpen(c.p.vid))return true;
  const p=c.p,n=Date.now();tapLog=tapLog.filter(t=>n-t<1000);if(tapLog.length>=FEEL.tap.rate){feel(1,{snd:null});return true}tapLog.push(n);
  p.tn=(p.tn||0)+1;if(p.T0==null)p.T0=chairT(ri,ci);c.tapT=n;combo=n-combo.t>COMBO.gap?{n:1,t:n}:{n:combo.n+1,t:n};
  const x=Math.min(FEEL.tap.cut,FEEL.tap.max-(p.tcut||0));if(x>0){p.tcut=Math.round(((p.tcut||0)+x)*1000)/1000;c.carry=(c.carry||0)+x*p.T0}
  const cc=cell(ri,ci),fx0={x:cc.x+cc.w/2,y:cc.y+10,t:0};if(x>0&&p.T0)fx.push({x:cc.x+cc.w-6,y:cc.y+18,t:0,small:1,s:'+'+(x*p.T0).toFixed(1)+'초'});
  if(COMBO.show.includes(combo.n)||combo.n>10&&combo.n%10===0){fx.push({x:cc.x+cc.w/2,y:obOn()?cc.y+cc.h-6:cc.y-6,t:0,s:'콤보 ×'+combo.n})/* 체험 중엔 칸 위에 톡톡 손가락이 있어 아래쪽에 띄워요(QA 7352fcb) */;c.cmbT=n;if(combo.n===10){const s=ex2();if(!s.spk&&s.spT>0)s.spT=Math.max(1,s.spT-COMBO.spk)}}
  ffx('emote/e'+((p.tn-1)%4+1),fx0.x,fx0.y,700);
  if(p.tn===FEEL.tap.n){p.bonus=(p.bonus||0)+FEEL.tap.fee;feel(3,{x:fx0.x,y:fx0.y-6,snd:'coin'});fx.push(Object.assign(fx0,{s:'정성! +'+Math.round(FEEL.tap.fee*100)+'%'}))}
  else feel(tapLv(p.tn),{x:fx0.x,y:fx0.y+8,snd:x>0?undefined:null});// 상한(-30%) 뒤엔 소리만 없음(흔들림·진동은 늘)
  return true}
// 26.0.0 길게 누르기: 0.25초 넘게 누르면 1초 6번 자동 연타, 손 떼면 멈춤(상한·수치는 chairTap 그대로)
let tapHold=null;const HOLD_MS=250;
function holdEnd(){if(tapHold){clearTimeout(tapHold.t);clearInterval(tapHold.i);tapHold=null}}
function holdStart(ri,ci){holdEnd();const h=tapHold={};h.t=setTimeout(()=>{h.i=setInterval(()=>{if(tapHold!==h||!chairTap(ri,ci))holdEnd()},Math.ceil(1000/FEEL.tap.rate))},HOLD_MS)}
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
const TOUCH={vib:[0,20,35,50,[60,80,60]],snd:[0,'tick','tap','chime','up'],part:[0,1,4,8,12],shake:[0,2,3,3,5],shakeMs:[0,90,130,160,280],gap:70,flash:150};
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
