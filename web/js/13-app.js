// 앱(APK): 켤 때 자동 패치, 뒤로가기. 앱·웹 공통: 켜 둔 동안 새 판 배너(아래 upd*)
const VER='26.0.0';// 게임 묶음 번호. app/release.js가 패치를 낼 때 올려요
const PATCH='https://raw.githubusercontent.com/huntinghawk9999-blip/dongne-dental-patch/main/version.json';
const UPD={every:900e3,back:300e3,remind:3600e3};// 새 판 알림: 확인 간격·화면 복귀 최소 간격·'나중에' 뒤 다시 알림
let capU=null,updAt=0,updBusy=false,updM=null,updLater=null,updGo=false;
const vcmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
// 패치 창을 닫을 때 방치 정산 창이 가려져 있었으면 다시 띄워요(#1처럼 멈추지 않게)
const patchDone=()=>{if(S.pending)showSettle();else closeModal()};
async function patchCheck(U){let m;
  try{const r=await fetch(PATCH+'?t='+Date.now(),{cache:'no-store'});m=await r.json()}catch(e){return}// 인터넷이 없으면 지금 버전으로 해요
  if(!m||vcmp(m.version,VER)<=0)return;
  const nat=(await U.current()).native;
  if(m.minNative&&vcmp(nat,m.minNative)<0){modal(`<h2>새 앱 버전이 나왔어요</h2><p>받아서 다시 설치해 주세요(지금 앱 ${nat} → 새 앱 ${m.minNative}). 덮어서 설치하면 기록은 그대로예요.</p><div class="row">${m.apk?`<a class="btn" href="${m.apk}" target="_blank" rel="noopener">새 앱 받기</a>`:''}${B('mclose','나중에','',false,'ghost')}</div>`);return}
  save();modal(`<h2>패치 받는 중</h2><p>${VER} → ${m.version}</p><div class="big" id="ptp">0%</div><p class="muted">끝나면 게임이 다시 켜져요.</p>`);
  try{const b=await U.download({url:m.url,version:m.version,checksum:m.sha256});await U.set({id:b.id})}// set이 새 묶음으로 다시 켜요
  catch(e){patchDone();toast('패치를 못 받았어요. 다음에 켤 때 다시 받아요')}}
(async()=>{const C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
  const U=capU=C.Plugins.CapacitorUpdater,A=C.Plugins.App;updAt=Date.now();// 켤 때는 아래 patchCheck가 확인해요
  A.addListener('appStateChange',s=>{if(s&&s.isActive)updBack()});
  try{await U.notifyAppReady()}catch(e){}// 안 부르면 새 묶음이 고장 난 걸로 보고 되돌려요
  U.addListener('download',e=>{const x=$('ptp');if(x)x.textContent=Math.round(e.percent)+'%'});
  let bk=0;A.addListener('backButton',()=>{if(!$('modal').hidden&&!$('ptp'))return S.pending||S.intro?null:closeModal();if(tab)return closeSheet();if(Date.now()-bk<2000)return A.exitApp();bk=Date.now();toast('한 번 더 누르면 게임을 끝내요')});// 정산·첫 화면 창은 뒤로가기로 안 닫아요
  patchCheck(U);ntfInit(C)})();
// 26.0.0 업데이트 폰 알림(runners/upd.js): 켤 때 지금 판을 알려 주고, 처음 한 번 알림을 받을지 물어요(안드로이드 13+ 허용 창)
let ntfP=null;
async function ntfInit(C){const R=C.Plugins.BackgroundRunner,L=ntfP=C.Plugins.LocalNotifications;if(!R||!L)return;
  try{const nat=(await capU.current()).native;await R.dispatchEvent({label:'com.dongnedental.app.upd',event:'seen',details:{ver:VER,nat}})}catch(e){}
  try{await L.createChannel({id:'update',name:'업데이트 알림',description:'새 업데이트가 나오면 알려 드려요',importance:3})}catch(e){}
  let p='granted';try{p=(await L.checkPermissions()).display}catch(e){}
  if(p==='granted'||localStorage.getItem('ntfAsk'))return;
  const ask=()=>{if(updWait()||!$('modal').hidden)return setTimeout(ask,5000);localStorage.setItem('ntfAsk','1');
    modal(`<h2>업데이트 알림</h2><p>새 업데이트가 나오면 게임을 꺼 둬도 폰 알림으로 알려 드릴게요.</p><div class="row">${B('upd:ntfyes','알림 받기')}${B('upd:ntfno','괜찮아요','',false,'ghost')}</div>`)};
  setTimeout(ask,3000)}

// 22.1판 새 판 알림(docs/update-notice-plan.md): 켜 둔 동안 15분마다·화면 복귀(5분 지남) 때 version.json 확인.
// 새 판이면 노란 배너 [받기][나중에](진료는 안 멈춤). force면 묻지 않고 저장 뒤 바로 받아요. 30초 체험·정산·튜토리얼 중엔 기다려요
const updOn=()=>isApp()||typeof location!=='undefined'&&/^https?:$/.test(location.protocol)&&typeof fetch==='function';
async function updCheck(){if(updBusy||!updOn())return;updBusy=true;updAt=Date.now();let m=null;
  try{const r=await fetch(PATCH+'?t='+Date.now(),{cache:'no-store'});m=await r.json()}catch(e){}// 인터넷이 없으면 조용히 넘어가요
  updBusy=false;if(m&&m.version&&vcmp(m.version,VER)>0)updM=m}
function updBack(){if(!document.hidden&&Date.now()-updAt>=UPD.back)updCheck()}
document.addEventListener('visibilitychange',updBack);
const updWait=()=>S.intro||S.pending||!!S.ob||tutOn();
function updTick(){if(Date.now()-updAt>=UPD.every)updCheck();const b=$('updn');
  const show=!!updM&&!updGo&&!updWait()&&!updM.force&&(!updLater||vcmp(updM.version,updLater.v)>0||Date.now()-updLater.at>=UPD.remind);
  if(updM&&updM.force&&!updGo&&!updWait())return updGet();
  if(show&&(b.hidden||b.dataset.v!==updM.version)){b.dataset.v=updM.version;b.innerHTML=`<span>새 판 ${mdEsc(updM.version)}${ju(updM.version,"이","가")} 나왔어요${updM.title?' · '+mdEsc(updM.title):''}</span>${B('upd:get','받기')}${B('upd:later','나중에','',false,'ghost')}`;b.hidden=false}
  else if(!show&&!b.hidden)b.hidden=true}
function updGet(){if(!updM||updGo)return;updGo=true;$('updn').hidden=true;save();
  if(isApp()&&capU)return patchCheck(capU).then(()=>{updGo=false;updM=null});// 앱: 지금의 패치 받기(받는 중 % → 다시 켬)
  location.replace(location.pathname+'?v='+encodeURIComponent(updM.version))}// 웹: 캐시를 피해 새 판으로 다시 열어요
function updAct(v){if(v==='ntfyes'||v==='ntfno'){closeModal();if(v==='ntfyes'&&ntfP)ntfP.requestPermissions().then(r=>toast(r&&r.display==='granted'?'업데이트 알림을 켰어요':'설정에서 알림을 켜면 받을 수 있어요')).catch(()=>{});return}
  if(v==='get')updGet();else if(v==='later'&&updM){updLater={v:updM.version,at:Date.now()};$('updn').hidden=true}}
