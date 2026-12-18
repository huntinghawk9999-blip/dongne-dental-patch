// 첫 보스 v9 전용 연출(docs/boss-kid-plan.md 2·3·4·6절): 등장 컷인·퇴치 전 준비(B 소매 걷기)·퇴치 컷(비전 발치술)·실패 컷.
// V9ON(01-data.js)이 켜져 있고, 아래 BFXART 그림이 모두 있을 때만 돌아요. 하나라도 없으면 지금처럼 배너·결과 창만(코드 수정 없이 파일만 넣으면 켜짐).
// 그림은 assets/v2/<경로>.png, 맵 좌표(374×444) 1:1로 그려요(도트 축소 금지). 소리는 assets/v2/sound/boss_<이름>.mp3, 파일이 없으면 소리 없이 지나가요.
const BOSSFX={win:2,in:.25,flash:.08,stop:100,pop:[0,.15],burst:[.02,.6],out:[1.75,1.9],vib:[60,40,90],fade:.15,skip:.4,dk:.6};// 12-18 등장 연출(기획 0e7b99a): 0~in초 날아옴(휙) → 착지 쾅. flash·pop·burst는 착지부터 잰 초
// 날아오는 방향: d 들어오는 쪽, rot 처음 기울기(도), amp·ms 착지 흔들림(맵 px). 새 컷은 BOSSCUT[lv].from 한 줄
const BFXFROM={l:{d:[-1,0],rot:-12,amp:6,ms:300},r:{d:[1,0],rot:20,amp:7,ms:300},t:{d:[0,-1],rot:0,amp:9,ms:450},b:{d:[0,1],rot:0,amp:6,ms:300}};// 26.0.0 5절: 번쩍 0.08초·히트 스톱 0.1초·130%→100% 튕김·흔들림 5칸·집중선·충격 별·위로 빠짐// 기획 e9e1984(0-3절): 원장 카드로 막으면 멈춤 큰 컷 1.5초(누르면 넘김) → 클리어 토스트
const KO_NAME={v9:'하라는 양치는 안하고'};// Q7 확정(c2ebe9a). 화면 위 가로 큰 글자(그림 ko_name이 있으면 그림)
// 컷: [시작초, 끝초, 그림들(겹쳐 그림 [경로, x, y], 경로 끝 '*'는 0·1 두 장 번갈아), 글자, 소리]. x·y는 맵(374×444) 왼쪽 위 기준
const BFXART={v9:{
  base:'villain/',// 아트 3f8dd3c: v9_fx/ 연출 23장, v9_mom/ 엄마 2장. [그림, x, y(맵 374x444 좌표), 움직임, 정수 배율(기본 1)]
  // 오너 12-16: 컷신은 극화 멈춤 큰 컷(kill_freeze, 남·여 _hd) 한 장만. 등장·준비·실패 컷은 빼고(빈 목록이면 연출 없이 바로 넘어가요), 썩은 이·말풍선은 그 위에 코드로
  in:[],prep:[],flee:[],// 등장·준비·실패 컷 없음(0-3절)
  ko:[[0,BOSSFX.win,[['v9_fx/kill_freeze',0,82]],'','slap']],from:'b'}};
const BFXSND=['slap','tada','whoosh'];// 짝 + 클리어 징글// 효과음 12개(문 쾅·데굴·떼쓰기·반짝·안경 팅·징글·휙·짝·이 퐁·딸깍·시원 샤라랑·뿌듯 빠밤)
// 이 연출에 쓰는 그림 경로 전부(assets/v2/ 아래, .png 빼고)
const bfxFiles=id=>{const A=BFXART[id];if(!A)return [];const o=new Set();['in','prep','ko','flee'].forEach(k=>A[k].forEach(c=>c[2].forEach(([p])=>{if(p.endsWith('*')){o.add(A.base+p.slice(0,-1)+'0');o.add(A.base+p.slice(0,-1)+'1')}else o.add(A.base+p)})));return [...o]};
// 켜짐: V9ON + 빌런 기본 그림 + 연출 그림 모두 있음. 소리 파일은 이때 미리 받아 둬요(없으면 null로 조용히)
function bossFxOK(id){if(!V9ON||!BFXART[id]||!vilArtOK(id))return false;const ok=bfxFiles(id).every(p=>!!V2(p));
  if(ok&&typeof sndBuf==='function')BFXSND.forEach(k=>sndBuf(bfxSnd(k)));return ok}
const bfxSnd=k=>'assets/v2/sound/boss_'+k+'.mp3';
// 컷 목록·길이: 짧은 판은 [시작, 끝, 원래 컷 번호]로 시각만 바꿔요
function bfxCuts(id,k,short){const A=BFXART[id],s=A[k].length&&A[k+'Short'];return short&&s?s.map(([a,b,i])=>[a,b,...A[k][i].slice(2)]):A[k]}
const bfxDur=(id,k,short)=>{const c=bfxCuts(id,k,short);return c.length?c[c.length-1][1]:0};
const bfxAt=(cuts,t)=>{for(let i=0;i<cuts.length;i++)if(t<cuts[i][1])return i;return -1};// t초에 보이는 컷 번호(끝나면 -1)
let BFX=null;// 재생 중: {id,k,cuts,t0,dur,skip,cb,last}
function bfxPlay(id,k,short,skip,cb){if(BFX)bfxEnd();const cuts=bfxCuts(id,k,short);if(!cuts.length){cb&&cb();return}BFX={id,k,cuts,t0:Date.now(),dur:cuts[cuts.length-1][1]*1000,skip,cb,last:-1};if(!$('modal').hidden)closeModal()}
// 26.0.0 쾅: 강한 진동 [60,40,90] + 게임 화면 0.1초 정지
let hitStop=0;
function bfxPunch(){hitStop=Date.now()+BOSSFX.stop;if(!S.vib)return;try{const C=typeof window!=='undefined'&&window.Capacitor,H=C&&C.Plugins&&C.Plugins.Haptics;if(H){const p=H.impact({style:'HEAVY'});if(p&&p.catch)p.catch(()=>{});return}if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(BOSSFX.vib)}catch(e){}}
// 집중선(가장자리에서 가운데로)과 충격 별(컷 네 귀퉁이). u 0→1로 퍼지며 사라짐. 번쩍 줄이기면 집중선만 옅게
function bfxBurst(cx,cy,u,lo){const a=(1-u)*(lo?.35:.9),W=187*K,H=222*K,R0=Math.hypot(W,H)/2;ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fff';
  for(let k=0;k<36;k++){const g=k/36*Math.PI*2+(k*.37%.12),r1=R0*(.62+.08*((k*7)%5)/5)-u*R0*.08,w=.018+.012*(k%3);ctx.beginPath();ctx.moveTo(cx+Math.cos(g)*R0*1.2,cy+Math.sin(g)*R0*1.2);ctx.lineTo(cx+Math.cos(g-w)*r1*0+Math.cos(g)*r1,cy+Math.sin(g)*r1);ctx.lineTo(cx+Math.cos(g+w)*R0*1.2,cy+Math.sin(g+w)*R0*1.2);ctx.fill()}
  if(!lo){const sz=(8+18*Math.sin(Math.min(1,u*2)*Math.PI/2))*K;ctx.fillStyle='#ffe14a';ctx.strokeStyle=OL;ctx.lineWidth=K;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{const x=cx+sx*W*.44,y=cy+sy*70*K;ctx.beginPath();for(let j=0;j<16;j++){const r=j%2?sz*.42:sz,g=j/16*Math.PI*2+u;ctx.lineTo(x+Math.cos(g)*r,y+Math.sin(g)*r)}ctx.closePath();ctx.fill();ctx.stroke()})}
  ctx.restore()}
function bfxEnd(){const x=BFX;BFX=null;if(x&&x.cb)x.cb()}
// 화면 누르기: 연출 중엔 게임 조작을 막고, 등장 컷인만 건너뛰어요
function bfxTap(){if(!BFX)return false;if(BFX.skip&&Date.now()-BFX.t0>=BOSSFX.skip*1000)bfxEnd();return true}// 처음 0.4초는 톡톡 누르던 손을 무시해요
function bfxSfx(k){if(!k||typeof sfxFile!=='function')return;(Array.isArray(k)?k:[k]).forEach(x=>sfxFile(bfxSnd(x),'',BFXVOL[x]||1))}
// 원장이 나오는 컷은 여자 원장(S.dir==='f')이면 <이름>_f.png를 먼저 써요(없으면 남자 원장 컷). 예: v9_fx/kill_windup_f.png
const BFXDIR=['enter_dir_face','prep_sleeve','prep_breath','prep_eye','kill_windup','kill_swing','kill_freeze','kill_result','fail_bleh','fail_run'];
const bfxDirCut=p=>BFXDIR.some(n=>p.split('/').pop().replace(/[01]$/,'')===n);
// 고해상도 판: <이름>_hd.png (여자 원장은 <이름>_f_hd.png 먼저). 있으면 도트 컷 대신 써요
const bfxHd=p=>(typeof S!=='undefined'&&S.dir==='f'&&bfxDirCut(p)&&V2(p+'_f_hd'))||V2(p+'_hd');
const bfxImg=p=>(typeof S!=='undefined'&&S.dir==='f'&&bfxDirCut(p)&&V2(p+'_f'))||V2(p);
const BFXVOL={pop:.6,sparkle:.6};// 아트 e3bc99a: pop·sparkle은 다른 소리보다 커서 0.6
// draw() 끝에서 불러요(맨 위에 덮음)
function bfxDraw(){if(!BFX)return;const t=(Date.now()-BFX.t0)/1000,i=bfxAt(BFX.cuts,t);if(i<0||t*1000>=BFX.dur)return bfxEnd();
  const c=BFX.cuts[i],A=BFXART[BFX.id],f=Math.floor(t/.15)&1,u=(t-c[0])/Math.max(.01,c[1]-c[0]),ko=BFX.k==='ko'&&c[2].length,lo=rm(),X=BOSSFX;if(i!==BFX.last){BFX.last=i;bfxSfx(ko?'whoosh':c[4])}const te=ko?t-X.in:t,F=BFXFROM[A.from]||BFXFROM.l,dk=typeof dkOn==='function'&&dkOn();
  if(ko&&!BFX.land&&te>=0){BFX.land=1;bfxSfx(c[4]);bfxPunch()}// 착지 쾅: 고유 소리·히트 스톱·진동
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(I(0)*K,J(0)*K,187*K,222*K);
  // 컷 자리: 날아옴(60→115%, 기울기→0) → 착지 115→100% 튕김 + 날아온 방향 흔들림, out초에 위로 빠짐. 효과 줄이기는 0.15초 페이드만
  const cx=I(187)*K,cy=J(222)*K,pu=Math.max(0,Math.min(1,(te-X.pop[0])/(X.pop[1]-X.pop[0]))),eb=1+2.7*Math.pow(pu-1,3)+1.7*Math.pow(pu-1,2),ou=ko?Math.max(0,Math.min(1,(t-X.out[0])/(X.out[1]-X.out[0]))):0;
  let ox=0,oy=0,sc=1,rot=0,al=1;if(ko){if(lo)al=Math.min(1,t/X.fade);else if(te<0){const e=1-Math.pow(1-t/X.in,2);ox=F.d[0]*(1-e)*200*K;oy=F.d[1]*(1-e)*240*K;sc=.6+.55*e;rot=F.rot*(1-e)*Math.PI/180}
    else{sc=1.15-.15*eb;const su=te*1000/F.ms;if(su<1){const a=F.amp*K/2*(1-su)*Math.cos(su*Math.PI*3);ox=-F.d[0]*a;oy=-F.d[1]*a}}}
  ctx.save();ctx.beginPath();ctx.rect(I(0)*K,J(0)*K,187*K,222*K);ctx.clip();ctx.globalAlpha=al;// 375폭: 맵 칸 밖(UI 단추 위)으로 안 튀어나가게
  if(ko){ctx.translate(cx+ox,cy+oy-ou*ou*240*K);ctx.rotate(rot);ctx.scale(sc,sc);ctx.translate(-cx,-cy)}
  for(const [p0,x0,y0,mv,s0,hw] of c[2]){const pp=A.base+(p0.endsWith('*')?p0.slice(0,-1)+f:p0),m=bfxImg(pp),hd=bfxHd(pp);if(!m&&!hd)continue;let x=x0,y=y0;
    if(mv==='fly'){x=170+150*u;y=180-120*u+160*u*u}else if(mv==='drop'){x=300;y=380-Math.abs(Math.sin(u*Math.PI*2))*12*(1-u)}// 썩은 이: 포물선으로 날아감 / 바닥에서 한 번 튐
    const s=s0||1;if(hd){const w0=m?m.width*s:374,tw=hw||w0,th=tw*hd.height/hd.width;if(hw&&m){x+=(w0-tw)/2;y+=(m.height*s-th)/2}ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(hd,I(x)*K,J(y)*K,tw/2*K,th/2*K);ctx.restore()}
    else ctx.drawImage(m,I(x)*K,J(y)*K,m.width/2*K*s,m.height/2*K*s)}// 도트 컷은 정수 배율만. _hd(고해상도 극화 컷, 오너 지시 12-16)는 도트 규칙 밖: 같은 자리에 기기 해상도로 줄여서(부드럽게) 그려요
  ctx.restore();
  if(ko&&te>=X.burst[0]&&te<X.burst[1]&&ou<1)bfxBurst(cx,cy,(te-X.burst[0])/(X.burst[1]-X.burst[0]),lo);
  if(ko&&te>=0&&te<X.flash&&!lo){ctx.fillStyle='rgba(255,255,255,'+(1-te/X.flash*.4)*(dk?X.dk:1)+')';ctx.fillRect(I(0)*K,J(0)*K,187*K,222*K)}// 다크는 번쩍 .6배
  if(c[3])txt(c[3],I(187),J(430),12,'#fff','center',180,OL);
  if(ko&&te>=0&&ou<1)txt(KO_NAME[BFX.id]||'',I(187),J(40),22,'#ffe14a','center',180,OL);
  if(BFX.skip&&t>=X.skip)txt('누르면 넘어가요',I(360),J(12),9,'#fff','right',80,OL)}
// 등장: 보스 날 그 빌런 첫 등장 때만(true면 배너 대신 컷인). 전체 판을 본 적 있으면 짧은 판
function bossIntroTry(id){return false}// 등장은 다른 빌런과 같은 배너(0-3절)
// 퇴치 컷이 끝나면 그 환자는 발치(ext) 치료 완료: 대기실·체어에서 빼고 진료비(빌런 승리 ×2) 받기
function bossKO(q,cb){bfxPlay(q.vil,'ko',0,1,()=>{bfxSfx('tada');bossExt(q);cb&&cb()})}
function bossExt(q){const t=VIL[q.vil]&&VIL[q.vil].tr||'ext';let hit=false;
  if(S.queue.includes(q)){S.queue=S.queue.filter(x=>x!==q);hit=true}
  else S.rooms.forEach(r=>r.ch.forEach(c=>{if(!hit&&c.p&&(c.p===q||(c.p.vid!=null&&c.p.vid===q.id))){q=c.p;c.p=null;c.s=0;c.t=0;c.u=0;c.wait=0;c.who=null;c.carry=0;hit=true}}));
  if(!hit)return 0;q.tr=t;q.trs=[t];q.dl={[t]:(q.dl&&q.dl[t])||1};
  const fee=Math.round(FEEK*TR[t].fee*repFee()*(PT[q.type]||PT.norm).mult*(1+(q.bonus||0))*badFee()*vilFee(q)*promoFee());paid({fee,p:q},null,null);exDone(q,fee);return fee}
// 카드를 고른 뒤: 전용 연출이면 준비 → (원장 카드 성공) 퇴치 컷 / (실패) 실패 컷 → 결과 창. 아니면 결과 창 바로
function bossFxRes(q,k,r,done){if(!q.vboss||!bossFxOK(q.vil)){if(BFX&&BFX.cut){const c0=BFX.cb;BFX.cb=()=>{c0&&c0();done()};return}return done()}const id=q.vil;
  r.win&&k==='boss'?bossKO(q,done):done()}
// 보스 클리어 컷(기획 boss-raccoon-plan 05fcb47): 그 보스 레벨을 깨면(어떤 카드든) 멈춤 큰 컷 1.5초(누르면 넘김) → 토스트. 그림 assets/v2/villain/<이름>.png(고해상도 <이름>_hd.png), 없으면 토스트만
const BOSSCUT={20:{img:{m:'boss20_raccoon_m',f:'boss20_raccoon_f'},sfx:'wave',from:'l'},30:{img:{m:'boss30_haggle_m',f:'boss30_haggle_f'},sfx:'dash',from:'r'},40:{img:{m:'boss40_gojarani_m',f:'boss40_gojarani_f'},sfx:'quake',from:'t',msg:'이보세요, 여긴 지금 진료실입니다. 거울은 없어요.'},50:{img:{m:'boss50_stress_m',f:'boss50_stress_f'},sfx:'ting',from:'l',msg:'지금 스트레스 엄청 받을 거야. 근데 그런 스트레스도 필요해.'}};// 30 뭉탱이 컷(기획 d9d7222)
const bossCutImg=lv=>{const C=BOSSCUT[lv];return C&&'villain/'+C.img[typeof S!=='undefined'&&S.dir==='f'?'f':'m']};
function bossCutPlay(lv,cb){const p=bossCutImg(lv);if(!p||!(typeof viewOn!=='function'||viewOn())||!(V2(p)||V2(p+'_hd')))return cb();
  BFXART['cut'+lv]={base:'',in:[],prep:[],flee:[],ko:[[0,BOSSFX.win,[[p,0,82]],'',BOSSCUT[lv].sfx]],from:BOSSCUT[lv].from};const go=()=>{bfxPlay('cut'+lv,'ko',0,1,cb);BFX.cut=1};if(typeof sndBuf==='function'){sndBuf(bfxSnd('whoosh'),()=>sndBuf(bfxSnd(BOSSCUT[lv].sfx),go))}else go()}// QA 7352fcb: 열 때 미리 받기는 ac 전이라 비어요, 컷 직전에 받아 틀어요
if(typeof Image!=='undefined')setTimeout(()=>{for(const lv in BOSSCUT){for(const g in BOSSCUT[lv].img){const p='villain/'+BOSSCUT[lv].img[g];V2(p);V2(p+'_hd')}if(BOSSCUT[lv].sfx&&typeof sndBuf==='function')sndBuf(bfxSnd(BOSSCUT[lv].sfx))}},0);/* 26.0.1: 컷 소리도 미리 받아 첫 컷부터 나게 */
// 그림은 처음 부를 때 받기 시작해요. 연출이 처음부터 나오게 V9ON이면 켤 때 미리 받아 둬요
if(typeof V9ON!=='undefined'&&V9ON&&typeof Image!=='undefined')setTimeout(()=>{for(const id in BFXART)bfxFiles(id).forEach(p=>{V2(p);V2(p+'_hd');if(bfxDirCut(p)){V2(p+'_f');V2(p+'_f_hd')}})},0);
