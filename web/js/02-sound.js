// 소리(8비트 배경음·효과음)
// ---------- 소리 (코드로 만든 8비트) ----------
// 배경음: 퍼블릭 도메인 클래식 5곡을 8비트로 편곡(아래 TRACKS). 첫 곡 파헬벨 카논은 바탕음 D A B F# G D G A와 바이올린 첫 선율을 옮김.
const SND_KEY='dongne-dental-sound',MVOL=.2;
const snd={on:true,bgm:true};try{Object.assign(snd,JSON.parse(localStorage.getItem(SND_KEY)||'{}'))}catch(e){}
const sndSave=()=>{try{localStorage.setItem(SND_KEY,JSON.stringify(snd))}catch(e){}};
let ac=null,master=null,musicG=null,sfxG=null,mus={next:0,beat:0,timer:null};
const hz=m=>440*2**((m-69)/12);
function tone(m,t,d,type,g,dest){const o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(hz(m),t);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.008);v.gain.setValueAtTime(g,t+Math.max(.01,d*.6));v.gain.linearRampToValueAtTime(0,t+d);o.connect(v);v.connect(dest);o.start(t);o.stop(t+d+.03)}
// 11판 배경음 5곡(모두 퍼블릭 도메인 클래식을 8비트로 편곡), 예전보다 느린 템포로 돌아가며 재생
// 곡 데이터: u=한 칸(초), ev=[칸 위치, 음(MIDI), 길이(칸), 세기, 파형]
const BASS=[50,45,47,42,43,38,43,45];
const CHORD=[[66,69],[64,69],[66,71],[66,69],[67,71],[66,69],[67,71],[64,69]];
const MEL={A:[[78],[76],[74],[73],[71],[69],[71],[73]],B:[[74],[73],[71],[69],[67],[66],[67],[64]],
 C:[[74,78],[81,79],[78,74],[78,76],[74,71],[74,69],[67,71],[69,67]]};
const FORM=['',  'A','B','C','A','B','C',''];
// 줄 하나를 [음,길이] 목록으로 적으면 칸 위치를 이어 붙여요(음 0 = 쉼)
const line=(ev,seq,g,ty,at)=>{let t=at||0;for(const [m,d] of seq){if(m)ev.push([t,m,d,g,ty]);t+=d}return t};
function canonT(){const ev=[];FORM.forEach((sec,f)=>{for(let b=0;b<8;b++){const t=(f*8+b)*2;ev.push([t,BASS[b],1.9,.22,'triangle'],[t,CHORD[b][0],.9,.025,'square'],[t+1,CHORD[b][1],.9,.025,'square']);
  const m=sec&&MEL[sec][b];if(m){if(m.length===1)ev.push([t,m[0],1.8,.06,'square']);else ev.push([t,m[0],.95,.055,'square'],[t+1,m[1],.95,.055,'square'])}}});return {n:'파헬벨 · 카논',w:'1706년 사망',u:.575,ev,len:FORM.length*16}}
function gymT(){const ev=[];const bars=22;for(let i=0;i<bars;i++){const t=i*3,g=i%2===0;ev.push([t,g?43:38,2.9,.2,'triangle']);(g?[59,62,66]:[57,61,66]).forEach(m=>ev.push([t+1,m,1.9,.02,'square']))}
  const ph=[[0,1],[78,1],[81,1],[79,1],[78,1],[73,1],[71,1],[73,1],[74,1],[69,3],[66,3],[66,3],[66,3]];
  line(ev,ph,.06,'square',12);line(ev,[[0,1],[78,1],[81,1],[79,1],[78,1],[73,1],[71,1],[73,1],[74,1],[69,3],[73,3],[78,3],[76,3]],.06,'square',36);
  return {n:'사티 · 짐노페디 1번',w:'1925년 사망',u:.9,ev,len:bars*3+3}}
function bachT(){const ev=[];const B=[[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76],[60,64,69,76,81],[60,62,66,69,74],[59,62,67,74,79],[59,60,64,67,72],[57,60,64,67,72],[50,57,62,66,72],[55,59,62,67,71],[55,58,64,67,73],[53,57,62,69,74],[52,55,60,67,72],[55,59,62,65,71],[48,55,60,64,72]];
  B.forEach((c,i)=>{for(let h=0;h<2;h++){const t=i*16+h*8;ev.push([t,c[0]-12,7.8,.16,'triangle'],[t+1,c[1],6.8,.03,'square']);[2,3,4,2,3,4].forEach((k,j)=>ev.push([t+2+j,c[k],1,.05,'square']))}});
  return {n:'바흐 · 평균율 1권 전주곡 C장조',w:'1750년 사망',u:.27,ev,len:B.length*16+8}}
function eliseT(){const ev=[];const run=[[76,1],[75,1],[76,1],[75,1],[76,1],[71,1],[74,1],[72,1]];
  const a=[[69,1],[0,2],[60,1],[64,1],[69,1]],b=[[71,1],[0,2],[64,1],[68,1],[71,1]],c=[[72,1],[0,2],[64,1],[76,1],[75,1]],b2=[[71,1],[0,2],[64,1],[72,1],[71,1]],e=[[69,3],[0,3]];
  let t=line(ev,[[76,1],[75,1]],.06,'square',0);
  const A=t0=>{let x=line(ev,run.slice(2).concat([]),.06,'square',t0);return x};
  const bar=(seq,lh,t0)=>{[0,1,2].forEach(j=>ev.push([t0+j,lh[j],j?1:3,.14,'triangle']));return line(ev,seq,.06,'square',t0)};
  for(let r=0;r<2;r++){t=line(ev,run.slice(2),.06,'square',t);t=bar(a,[45,52,57],t);t=bar(b,[40,52,56],t);t=bar(c,[45,52,57],t);t=line(ev,run,.06,'square',t);t=bar(a,[45,52,57],t);t=bar(b2,[40,52,56],t);t=bar(e,[45,52,57],t);if(!r)t=line(ev,[[76,1],[75,1]],.06,'square',t-2)}
  return {n:'베토벤 · 엘리제를 위하여',w:'1827년 사망',u:.24,ev,len:t+4}}
function brahmsT(){const ev=[];const mel=[[64,1],[64,1],[67,4],[64,1],[64,1],[67,4],[64,1],[67,1],[72,2],[71,3],[69,1],[69,2],[67,2],[62,1],[64,1],[65,2],[62,2],[62,1],[64,1],[65,4],[62,1],[65,1],[71,1],[69,1],[67,2],[71,2],[72,4],
  [60,1],[60,1],[72,4],[69,1],[65,1],[67,4],[64,1],[60,1],[65,2],[67,2],[69,2],[67,4],[60,1],[60,1],[72,4],[69,1],[65,1],[67,4],[64,1],[60,1],[65,1],[64,1],[62,2],[62,2],[60,6]];
  const end=line(ev,mel,.06,'square',0);const roots=[48,48,48,43,43,43,43,48,53,48,43,48,53,48,43,48,48];
  roots.forEach((m,i)=>{const t=2+i*6;if(t<end){ev.push([t,m,5.6,.18,'triangle']);ev.push([t+2,m+16,1.8,.02,'square'],[t+4,m+19,1.8,.02,'square'])}});
  return {n:'브람스 · 자장가',w:'1897년 사망',u:.42,ev,len:end+4}}
const TRACKS=[canonT(),gymT(),bachT(),eliseT(),brahmsT()].map(x=>{const by=[];x.ev.forEach(e=>{const k=Math.floor(e[0]*2);(by[k]=by[k]||[]).push(e)});x.by=by;return x});
mus.tr=0;mus.pos=0;
function schedule(){
  if(!ac||ac.state!=='running')return;
  if(typeof S!=='undefined'&&S&&S.intro||ac.currentTime<OP.hold){mus.next=0;return}// 23판: 인트로·원장 고르기 동안엔 오프닝 음악만(겹치지 않게)
  if(mus.next<ac.currentTime)mus.next=ac.currentTime+.05;
  while(mus.next<ac.currentTime+.5){
    const T=TRACKS[mus.tr%TRACKS.length],hu=T.u/2;
    (T.by[mus.pos]||[]).forEach(([t,m,d,g,ty])=>tone(m,mus.next+(t*2-mus.pos)*hu,d*T.u*.95,ty,g,musicG));
    mus.next+=hu;mus.pos++;
    if(mus.pos>=T.len*2){mus.pos=0;mus.tr=(mus.tr+1)%TRACKS.length;mus.next+=1.5}
  }
}
function audioStart(){
  if(!snd.on)return;
  if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ac=new A()}catch(e){return}
    master=ac.createGain();master.gain.value=.6;master.connect(ac.destination);
    musicG=ac.createGain();musicG.gain.value=snd.bgm?MVOL:0;musicG.connect(master);
    sfxG=ac.createGain();sfxG.gain.value=.5;sfxG.connect(master)}
  if(ac.state==='suspended'){OP.unl=1;ac.resume()}// 23.1판: 이 탭이 막힌 소리를 연 탭(인트로에선 건너뛰지 않음)
  if(!mus.timer)mus.timer=setInterval(schedule,120);
  opSync();
}
// 23판 오프닝 음악(C안): 인트로에서 opening_c_intro 한 번 → 원장 고르기에선 opening_c_loop를 WebAudio loop로 끊김 없이.
// musicG(배경음 켜기/끄기·음량)를 거쳐 소리 설정을 바로 따라요. 처음 탭 전엔 ac가 멈춰 있다가 탭하면 이어서 나요. 받기·풀기 실패면 조용히 넘어가요
const OP={vol:.5,url:{i:'assets/v2/sound/opening_c_intro.mp3',l:'assets/v2/sound/opening_c_loop.mp3'},buf:{},p:{},want:null,src:null,g:null,k:null,iDone:0,hold:0,unl:0};
function opBuf(k){if(OP.buf[k]!==undefined||OP.p[k]||!ac||typeof fetch!=='function')return;
  try{OP.p[k]=fetch(OP.url[k]).then(r=>r.ok?r.arrayBuffer():Promise.reject(0)).then(b=>new Promise((ok,no)=>{const q=ac.decodeAudioData(b,ok,no);if(q&&q.then)q.then(ok,no)}))
    .then(x=>{OP.buf[k]=x||null;opSync()},()=>{OP.buf[k]=null})}catch(e){OP.buf[k]=null}}
// 인트로 곡이 끝나면 아무도 안 눌러도 반복 곡으로 이어져요
function opSrc(k){try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=OP.buf[k];s.loop=k==='l';g.gain.value=OP.vol;s.connect(g);g.connect(musicG);
  s.onended=()=>{if(OP.src!==s)return;OP.src=OP.g=OP.k=null;if(k==='i'){OP.iDone=1;if(OP.want==='i')OP.want='l'}opSync()};s.start();OP.src=s;OP.g=g;OP.k=k}catch(e){OP.src=OP.g=OP.k=null}}
function opSync(){if(!ac||!musicG||!snd.on||!OP.want)return;opBuf('i');opBuf('l');const w=OP.want;
  if(!w||OP.k===w||OP.k||(w==='i'&&OP.iDone))return;// 인트로 곡이 나는 중에 고르기로 오면 곡이 끝난 뒤 반복 곡
  if(OP.buf[w])opSrc(w)}
function opFade(sec){const s=OP.src,g=OP.g;OP.src=OP.g=OP.k=null;if(!s||!ac)return;
  try{const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+sec);s.stop(t+sec+.05)}catch(e){}}
function opPlay(k){OP.want=k;if(k==='i')OP.iDone=0;opSync()}
function opStop(sec){OP.want=null;if(OP.src&&ac)OP.hold=ac.currentTime+sec;opFade(sec)}// 줄어드는 동안엔 게임 배경음을 기다려요(겹침 없음)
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
