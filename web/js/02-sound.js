// 소리(효과음·배경음 파일 자리)
// 25.0.1(원장님 지시): 클래식 8비트 배경음(코드 악보 5곡)과 오프닝 음악(opening_c_*) 삭제.
// 배경음은 새 8비트 곡 파일 한 곳(BGM.url)만 봐요. 파일이 없거나 못 풀면 무음. 소리 켜기/끄기·배경음 켜기/끄기·효과음은 그대로
const SND_KEY='dongne-dental-sound',MVOL=.2;
const snd={on:true,bgm:true};try{Object.assign(snd,JSON.parse(localStorage.getItem(SND_KEY)||'{}'))}catch(e){}
const sndSave=()=>{try{localStorage.setItem(SND_KEY,JSON.stringify(snd))}catch(e){}};
let ac=null,master=null,musicG=null,sfxG=null,bgmT=null;
const hz=m=>440*2**((m-69)/12);
function tone(m,t,d,type,g,dest){const o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(hz(m),t);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.008);v.gain.setValueAtTime(g,t+Math.max(.01,d*.6));v.gain.linearRampToValueAtTime(0,t+d);o.connect(v);v.connect(dest);o.start(t);o.stop(t+d+.03)}
// 소리 파일 받기·풀기(파일마다 한 번). 없거나 못 풀면 null로 두고 조용히 넘어가요
const SBUF={},SBP={};
function sndBuf(url,cb){if(SBUF[url]!==undefined){if(cb)cb(SBUF[url]);return}if(!ac||typeof fetch!=='function'){if(cb)cb(null);return}
  try{if(!SBP[url])SBP[url]=fetch(url).then(r=>r.ok?r.arrayBuffer():Promise.reject(0)).then(b=>new Promise((ok,no)=>{const q=ac.decodeAudioData(b,ok,no);if(q&&q.then)q.then(ok,no)}))
    .then(x=>{SBUF[url]=x||null},()=>{SBUF[url]=null});SBP[url].then(()=>{if(cb)cb(SBUF[url])})}catch(e){SBUF[url]=null;if(cb)cb(null)}}
// 배경음 자리: 새 8비트 곡(mp3, 끊김 없는 반복)을 여기 넣으면 게임 중 WebAudio loop로 나요. 인트로·원장 고르기 동안엔 안 나요
const BGM={url:'assets/v2/sound/bgm_main.mp3',vol:.5,src:null,wait:0};
const bgmWant=()=>!!(ac&&musicG&&snd.on&&!(typeof S!=='undefined'&&S&&S.intro));
function bgmSync(){if(!bgmWant()){if(BGM.src&&typeof S!=='undefined'&&S&&S.intro){try{BGM.src.stop()}catch(e){}BGM.src=null}return}
  if(BGM.src||BGM.wait)return;BGM.wait=1;sndBuf(BGM.url,b=>{BGM.wait=0;if(!b||BGM.src||!bgmWant())return;
    try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=BGM.vol;s.connect(g);g.connect(musicG);s.start();BGM.src=s}catch(e){BGM.src=null}})}
function audioStart(){
  if(!snd.on)return;
  if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ac=new A()}catch(e){return}
    master=ac.createGain();master.gain.value=.6;master.connect(ac.destination);
    musicG=ac.createGain();musicG.gain.value=snd.bgm?MVOL:0;musicG.connect(master);
    sfxG=ac.createGain();sfxG.gain.value=.5;sfxG.connect(master);sndApply();sndBuf(SIGN_SFX)}// 간판 효과음은 미리 받아 둬요
  if(ac.state==='suspended')ac.resume();
  if(!bgmT)bgmT=setInterval(bgmSync,500);bgmSync();
}
// 인트로 간판 불 켜질 때 효과음(sign_on.mp3, 옛 네온 0.78초). 파일이 아직 없거나(받는 중 포함) 못 풀면 소리 없이 넘어가요
const SIGN_SFX='assets/v2/sound/sign_on.mp3';
function sfxFile(url,fb,vol){if(!ac||!snd.on||ac.state!=='running')return '';const b=SBUF[url];
  if(b){try{const s=ac.createBufferSource();s.buffer=b;if(vol&&vol!==1){const g=ac.createGain();g.gain.value=vol;s.connect(g);g.connect(sfxG)}else s.connect(sfxG);s.start();return 'file'}catch(e){}}
  if(fb){sfx(fb);return fb}return ''}
// 26.0.0 설정: 배경음·효과음 켜기와 크기(0~100, 기본 100)
function sndApply(){if(musicG)musicG.gain.value=snd.bgm?MVOL*(snd.bv==null?100:snd.bv)/100:0;if(sfxG)sfxG.gain.value=snd.sfx!==false?.5*(snd.sv==null?100:snd.sv)/100:0}
function sndVol(k,v){snd[k]=Math.max(0,Math.min(100,+v||0));sndSave();sndApply()}
function setSound(on){snd.on=on;sndSave();if(on){audioStart();if(ac)ac.resume()}else if(ac)ac.suspend()}
const SFX={tap:[[84,.04],[88,.05]],coin:[[83,.06],[88,.16]],buy:[[76,.04],[79,.06]],up:[[72,.07],[76,.07],[79,.07],[84,.16]],alert:[[81,.09],[77,.09],[81,.09],[77,.09]],miss:[[67,.1],[62,.18]],no:[[50,.1]],ding:[[88,.05],[93,.2]],tick:[[96,.03]],chime:[[84,.05],[88,.05],[91,.12]],knock:[[55,.04],[0,.04],[55,.04]],whoosh:[[72,.04],[78,.03],[84,.05]]};// 22판 3단계: 손맛 소리 4개(tick은 작게, 연타해도 음높이 그대로)
const sfxLast={};
function sfx(k){
  if(!ac||!snd.on||ac.state!=='running')return;
  const now=ac.currentTime;if(sfxLast[k]&&now-sfxLast[k]<.06)return;sfxLast[k]=now;
  let t=now;for(const [m,d] of SFX[k]){if(m)tone(m,t,d,k==='miss'||k==='alert'||k==='chime'||k==='knock'?'triangle':'square',k==='no'?.12:k==='tick'?.036:.09,sfxG);t+=d}
}
document.addEventListener('pointerdown',()=>audioStart(),true);
{const tb=$('treset');if(tb)tb.hidden=true}// 20.0.x(원장님 지시): 테스트 초기화는 위 오른쪽 집 그림에 숨김
$('snd')&&$('snd').addEventListener('click',()=>{setSound(!snd.on);renderSheet()});
