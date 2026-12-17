// 18판: HUD 버튼 아이콘(아트 세션 v2/ui/hud)
const HICO=n=>'<img class="ico" src="assets/v2/ui/hud/ico_'+n+'.png" alt="">';
// 정보줄·반복·시작
// ---------- 정보줄과 반복 ----------
function hud(){
  const sb=$('snd');if(sb){const l=snd.on?'소리 켬':'소리 끔';if(sb.dataset.l!==l){sb.dataset.l=l;sb.innerHTML=HICO(snd.on?'sound_on':'sound_off')+'<span class="wl">'+l+'</span>';sb.setAttribute('aria-label',l);sb.setAttribute('aria-pressed',snd.on)}}
  const pb=$('spd');if(pb){const on=fastOn(),l=on?'×2'+(S.noAds?'':' '+mmss(S.boost-Date.now())):'×1';if(pb.dataset.l!==l){pb.dataset.l=l;pb.innerHTML=HICO(on?'speed2':'speed1')+l;pb.setAttribute('aria-pressed',on)}}
  $('money').textContent=fmt(S.money);const ge=$('gem');if(ge){const g=gemFmt(S.gem||0);if(ge.textContent!==g)ge.textContent=g}
  const l=rlv();const pr=promoOn();{const pt=pr?' · '+PROMO[pr.k].n+' +'+Math.round(PROMO[pr.k].x*promoN(pr)*100)+'%':'';const rt=rxHud();$('stars').textContent='평판 Lv '+l+' · '+rt+pt;
   const s2=$('stars2');if(s2)s2.textContent='Lv '+l+' · '+rt+pt}// 23판: 좁은 틀(440px 이하)은 짧은 글(#stars2)로 HUD 2줄 유지
  const bd=$('bad');if(bd){const b=S.bad||0;bd.hidden=b<=0;if(b>0)bd.textContent='나쁜 소문 ×'+b.toFixed(1)+' ('+Math.ceil(BAD.sec-(S.badT||0))+'초)'}
  $('day').textContent=dateTxt(dayNo())+' · 진료 '+S.served.toLocaleString('ko-KR')+'명';$('cap').textContent='방치 상한 '+offTxt();
  if(typeof scoreHud==='function')scoreHud();if(typeof ngHud==='function')ngHud();
  const nb=$('nbadge'),c=S.apps.length;nb.hidden=S.appSeen||!c;nb.textContent=c;
  // 22판 P1·P8: 쓸 수 있게 될 때까지 숨겨요(20-open.js UL)
  const vis=(id,on)=>{const e=$(id);if(e&&e.hidden===on)e.hidden=!on};
  vis('rbtn',ulOn('rep'));vis('gbtn',ulOn('gem'));vis('sbtn',ulOn('score'));vis('spd',ulOn('spd'));vis('cap',ulOn('cap'));vis('day',ulOn('goal'));vis('bugb',ulOn('bug'));
  vis('nstaff',ulOn('staff'));vis('nrooms',ulOn('rooms'));vis('nav',ulOn('staff')||ulOn('rooms'));
}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// 모의 광고: 정해진 초가 지나면 2배속 15분을 줘요(실제 광고 아님)
let adEnd=0;
function adCheck(){if(!adEnd)return;const left=adEnd-Date.now(),e=$('adsec');if(left>0){if(e)e.textContent=Math.ceil(left/1000)+'초';return}
  adEnd=0;S.boost=Math.max(Date.now(),S.boost||0)+BOOST.min*60000;S.fast=true;save();if(e)closeModal();sfx('up');toast('2배속 '+BOOST.min+'분 받았어요')}
const spdHTML=()=>`<h2>속도 2배</h2><p>진료·환자 도착이 2배로 빨라져요. 하루·월급은 실제 시간 그대로예요.</p>${S.noAds?'<p>광고 제거를 샀어요. 언제든 무한으로 쓸 수 있어요.</p>':(S.boost||0)>Date.now()?'<p>남은 시간 '+mmss(S.boost-Date.now())+'</p>':''}
<div class="row">${fastOK()?B('spdset',fastOn()?'1배로 돌리기':'2배로 켜기'):''}${S.noAds?'':B('adwatch','광고 보고 '+BOOST.min+'분 더','시제품: 모의 광고')+B('gemspd','2배속 '+GEM.spdMin+'분',gemP(GEM.spd),false,gemCls(GEM.spd))+B('adbuy','광고 제거 구입','무한 2배속 · 모의 구입')}${B('mclose','닫기','','','ghost')}</div>`;
let last=performance.now(),saveT=0,sheetT=0;
function loop(now){// 26.0.0 프레임 제한(설정 30/60/무제한, 기본 60)
  {const fl=S&&S.fps!=null?S.fps:60;if(fl&&last&&now-last<1000/fl-2){requestAnimationFrame(loop);return}}
  // 22.0.0 QA: 한 판에서 오류가 나도 다음 판은 계속 돌아요. 오류는 제보 기록에 남기되 같은 오류는 한 번만
  try{
  const gap=now-last;last=now;
  if(gap>30000&&!S.intro)settle(gap);// 22판: 첫 30초 체험에도 시계는 돌아요
  const dt=Math.min(gap/1000,.25);
  if(!S.intro&&!S.pending&&!(typeof hitStop!=='undefined'&&Date.now()<hitStop)){tick(dt*gameX());obTick(dt);tutCheck()}exTick();gemTick();mTick();newsTick();updTick();inTick(now);
  adCheck();
  tutUI();
  draw();hud();
  saveT+=dt;if(saveT>5){saveT=0;save();cloudSave(false)}
  sheetT+=dt;if(sheetT>.5&&tab&&!hold){sheetT=0;renderSheet()}
  }catch(e){const m=String(e&&e.message||e);if(loop.em!==m){loop.em=m;if(typeof errAdd==='function')errAdd('loop: '+m,'',0)}}
  requestAnimationFrame(loop);
}
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(ac){document.hidden?ac.suspend():snd.on&&ac.resume()}if(document.hidden){hiddenAt=Date.now();save();cloudSave(true)}else if(hiddenAt){const g=Date.now()-hiddenAt;hiddenAt=0;last=performance.now();if(!S.intro)settle(g)}});
addEventListener('pagehide',()=>save());
{const ro=new ResizeObserver(()=>{resize();if(typeof sheetFit==='function')sheetFit()});['stage','app','top','goal','updn','extra','nav'].forEach(id=>{const e=$(id);if(e)ro.observe(e)})}resize();// 23판: HUD·목표 줄·새 판 알림 높이가 바뀌면 지도 높이를 다시 맞춰요
S.intro=false;settle(Date.now()-S.savedAt);if(S.pending)showSettle();inStart();// 22판 P2: 시작 창 없이 바로 치과 · 23판: 인트로 → (처음 한 번) 대표원장 고르기
// 23판: 뒤 스크립트(13-app.js VER 등)가 다 읽힌 뒤 돌려요. 먼저 돌면 'VER is not defined'로 오류 알림이 떠요
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(loop));else requestAnimationFrame(loop);
cloudInit();
