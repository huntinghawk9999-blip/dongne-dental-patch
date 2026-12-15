// 18판: HUD 버튼 아이콘(아트 세션 v2/ui/hud)
const HICO=n=>'<img class="ico" src="assets/v2/ui/hud/ico_'+n+'.png" alt="">';
// 정보줄·반복·시작
// ---------- 정보줄과 반복 ----------
function hud(){
  const sb=$('snd');if(sb){const l=snd.on?'소리 켬':'소리 끔';if(sb.dataset.l!==l){sb.dataset.l=l;sb.innerHTML=HICO(snd.on?'sound_on':'sound_off')+l;sb.setAttribute('aria-pressed',snd.on)}}
  const pb=$('spd');if(pb){const on=fastOn(),l=on?'×2'+(S.noAds?'':' '+mmss(S.boost-Date.now())):'×1';if(pb.dataset.l!==l){pb.dataset.l=l;pb.innerHTML=HICO(on?'speed2':'speed1')+l;pb.setAttribute('aria-pressed',on)}}
  $('money').textContent=fmt(S.money);const ge=$('gem');if(ge){const g=gemFmt(S.gem||0);if(ge.textContent!==g)ge.textContent=g}
  const l=rlv(),nx=REP[l];const pr=promoOn();$('stars').textContent='평판 Lv '+l+' · '+(nx!=null?'▲눌러 올리기 '+fmt(repCost()):'최고 레벨')+(pr?' · '+PROMO[pr.k].n+' +'+Math.round(PROMO[pr.k].x*promoN(pr)*100)+'%':'');
  const bd=$('bad');if(bd){const b=S.bad||0;bd.hidden=b<=0;if(b>0)bd.textContent='나쁜 소문 ×'+b.toFixed(1)+' ('+Math.ceil(BAD.sec-(S.badT||0))+'초)'}
  $('day').textContent=dateTxt(dayNo())+' · 진료 '+S.served.toLocaleString('ko-KR')+'명';$('cap').textContent='방치 상한 '+offTxt();
  if(typeof scoreHud==='function')scoreHud();
  const nb=$('nbadge'),c=S.apps.length;nb.hidden=S.appSeen||!c;nb.textContent=c;
}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// 모의 광고: 정해진 초가 지나면 2배속 15분을 줘요(실제 광고 아님)
let adEnd=0;
function adCheck(){if(!adEnd)return;const left=adEnd-Date.now(),e=$('adsec');if(left>0){if(e)e.textContent=Math.ceil(left/1000)+'초';return}
  adEnd=0;S.boost=Math.max(Date.now(),S.boost||0)+BOOST.min*60000;S.fast=true;save();if(e)closeModal();sfx('up');toast('2배속 '+BOOST.min+'분 받았어요')}
const spdHTML=()=>`<h2>속도 2배</h2><p>진료·환자 도착이 2배로 빨라져요. 하루·월급은 실제 시간 그대로예요.</p>${S.noAds?'<p>광고 제거를 샀어요. 언제든 무한으로 쓸 수 있어요.</p>':(S.boost||0)>Date.now()?'<p>남은 시간 '+mmss(S.boost-Date.now())+'</p>':''}
<div class="row">${fastOK()?B('spdset',fastOn()?'1배로 돌리기':'2배로 켜기'):''}${S.noAds?'':B('adwatch','광고 보고 '+BOOST.min+'분 더','시제품: 모의 광고')+B('gemspd','2배속 '+GEM.spdMin+'분',gemP(GEM.spd),false,gemCls(GEM.spd))+B('adbuy','광고 제거 구입','무한 2배속 · 모의 구입')}${B('mclose','닫기','','','ghost')}</div>`;
let last=performance.now(),saveT=0,sheetT=0;
function loop(now){
  const gap=now-last;last=now;
  if(tutOn()&&!S.intro)S.start+=gap;// 튜토리얼 동안 하루 시계 멈춤
  else if(gap>30000&&!S.intro)settle(gap);
  const dt=Math.min(gap/1000,.25);
  if(!S.intro&&!S.pending){tick(dt*(fastOn()?BOOST.x:1));tutCheck()}exTick();gemTick();mTick();
  adCheck();
  tutUI();
  draw();hud();
  saveT+=dt;if(saveT>5){saveT=0;save();cloudSave(false)}
  sheetT+=dt;if(sheetT>.5&&tab&&!hold){sheetT=0;renderSheet()}
  requestAnimationFrame(loop);
}
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(ac){document.hidden?ac.suspend():snd.on&&ac.resume()}if(document.hidden){hiddenAt=Date.now();save();cloudSave(true)}else if(hiddenAt){const g=Date.now()-hiddenAt;hiddenAt=0;last=performance.now();if(!S.intro)settle(g)}});
addEventListener('pagehide',()=>save());
new ResizeObserver(resize).observe($('stage'));resize();
if(S.intro)intro();else{settle(Date.now()-S.savedAt);if(S.pending)showSettle()}
requestAnimationFrame(loop);
cloudInit();
