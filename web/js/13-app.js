// 앱(APK) 전용: 켤 때 자동 패치, 뒤로가기. 웹에서는 아무것도 안 해요
const VER='21.0.0';// 게임 묶음 번호. app/release.js가 패치를 낼 때 올려요
const PATCH='https://raw.githubusercontent.com/huntinghawk9999-blip/dongne-dental-patch/main/version.json';
const vcmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
// 패치 창을 닫을 때 방치 정산 창이 가려져 있었으면 다시 띄워요(#1처럼 멈추지 않게)
const patchDone=()=>{if(S.pending)showSettle();else closeModal()};
async function patchCheck(U){let m;
  try{const r=await fetch(PATCH+'?t='+Date.now(),{cache:'no-store'});m=await r.json()}catch(e){return}// 인터넷이 없으면 지금 버전으로 해요
  if(!m||vcmp(m.version,VER)<=0)return;
  const nat=(await U.current()).native;
  if(m.minNative&&vcmp(nat,m.minNative)<0){modal(`<h2>새 앱이 나왔어요</h2><p>이번 업데이트는 앱을 새로 설치해야 해요. 덮어서 설치하면 기록은 그대로예요.</p><div class="row">${m.apk?`<a class="btn" href="${m.apk}" target="_blank" rel="noopener">새 앱 받기</a>`:''}${B('mclose','나중에','',false,'ghost')}</div>`);return}
  save();modal(`<h2>패치 받는 중</h2><p>${VER} → ${m.version}</p><div class="big" id="ptp">0%</div><p class="muted">끝나면 게임이 다시 켜져요.</p>`);
  try{const b=await U.download({url:m.url,version:m.version,checksum:m.sha256});await U.set({id:b.id})}// set이 새 묶음으로 다시 켜요
  catch(e){patchDone();toast('패치를 못 받았어요. 다음에 켤 때 다시 받아요')}}
(async()=>{const C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
  const U=C.Plugins.CapacitorUpdater,A=C.Plugins.App;
  try{await U.notifyAppReady()}catch(e){}// 안 부르면 새 묶음이 고장 난 걸로 보고 되돌려요
  U.addListener('download',e=>{const x=$('ptp');if(x)x.textContent=Math.round(e.percent)+'%'});
  let bk=0;A.addListener('backButton',()=>{if(!$('modal').hidden&&!$('ptp'))return S.pending||S.intro?null:closeModal();if(tab)return closeSheet();if(Date.now()-bk<2000)return A.exitApp();bk=Date.now();toast('한 번 더 누르면 게임을 끝내요')});// 정산·첫 화면 창은 뒤로가기로 안 닫아요
  patchCheck(U)})();
