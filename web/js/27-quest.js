// 26.0.0 원장 일지(기획 docs/stage-quest-plan.md 6f3ce45, 오너 확정 12-17): 옛 '다음 목표'(NG 10개)를 5장 × 8목표로 키워요
// 장은 평판 보스 관문(Lv20·100·200·300·500)으로 나눠요. 관문을 깨면 다음 장이 열리고, 지난 장 목표는 언제든 받아요(막지 않음)
// 보석은 받기 버튼으로 gemGive(n,'원장 일지: '+목표,'q장_번호'). 관문 줄은 일지 보석 없이 원래 보스 보상만 보여 줘요(겹침 방지)
// 장 완료: 보석 + 확정 면접권(1~4장 ★2, 5장 ★3, S.tix). 새 기록 S.qc는 이 판부터 0으로 셈해요(옛 일은 셈하지 않음)
const QC=k=>(S.qc&&S.qc[k])||0;
function qAdd(k,n){S.qc=S.qc||{};S.qc[k]=(S.qc[k]||0)+(n||1)}
const qN=()=>S.staff.filter(s=>!s.temp).length,qMaxLv=()=>S.staff.reduce((m,s)=>Math.max(m,s.temp?0:s.lv),0);
const qGr=g=>S.staff.filter(s=>!s.temp&&gradeOf(s)>=g).length,qLeads=()=>teamFix().map(t=>stf(t.lead)).filter(Boolean);
const qBr=()=>S.staff.reduce((a,s)=>a+(s.br||0),0),qGen=()=>S.rooms.reduce((m,r)=>r.open?Math.max(m,...r.ch.slice(0,r.n).map(c=>c.g||1)):m,1);
const qDex=()=>DEX.filter(([k])=>dexHas(k)).length;// 5-1은 도감 전체 칸(지금 16칸, 기획 adb36b3 9절)
const bossGemOf=lv=>lv===BOSS.last?BOSS.gem.last:BOSS.big[lv]?BOSS.gem.big:BOSS.gem.s;
// c: [지금, 목표] 진행 숫자, ok가 없으면 c로 판단. old: 옛 NG에서 받은 ◆2를 빼 줄 키
const QUEST=[
 {n:'개원',say:'치과는 마음으로 여는 거예요. 의자도 좀 있으면 좋고요',gem:70,tix:2,g:[
  {n:'환자 10명 진료하기',c:()=>[S.served||0,10],gem:10,go:'promo',old:'ng3'},/* 26.0.1(오너 12-18, 기획 b3f19bd 1절 A안): 바로 되는 것 → 돈 → 레벨 잠금 순서 */
  {n:'2번째 체어 들이기',c:()=>[chairs0(),2],gem:10,go:'tab:rooms',old:'ng2'},
  {n:'직원 1명 레벨업',c:()=>[QC('lvup'),1],gem:10,go:'tab:staff'},
  {n:'구인 공고로 코디네이터를 뽑아 데스크에 앉히기',ok:()=>!!deskP(),gem:10,go:'job:desk',old:'ng1'},
  {n:'자선 진료 한 번 켜기',c:()=>[QC('pr_free'),1],gem:10,go:'promo'},
  {n:'골드 면접 1번 보기',c:()=>[QC('gold'),1],gem:15,go:'tab:staff',lock:()=>goldOn()?0:lvForRq(GOPEN.gold)},
  {n:'3번째 체어 들이기',c:()=>[chairs0(),3],gem:15,go:'tab:rooms',old:'ng7'},
  {n:'관문: 평판 Lv20 보스 깨기',gate:20}]},
 {n:'동네 치과',say:'이웃의 어금니가 곧 나의 어금니예요',gem:100,tix:2,g:[
  {n:'직원 9명 모으기',c:()=>[qN(),9],gem:15,go:'tab:staff'},
  {n:'진료팀 편성에서 직원 한 번 바꾸기',c:()=>[QC('deck'),1],gem:15,go:'deck'},
  {n:'다이아 면접 1번 보기',c:()=>[QC('gem1'),1],gem:20,go:'tab:staff',lock:()=>gemOn()?0:lvForRq(GOPEN.gem)},
  {n:'발치 환자 20명 진료',c:()=>[QC('tx_ext'),20],gem:15},
  {n:'직원 1명 Lv10 만들기',c:()=>[qMaxLv(),10],gem:15,go:'tab:staff'},
  {n:'방송 홍보 한 번 쓰기',c:()=>[QC('pr_tv'),1],gem:10,go:'tab:fac'},
  {n:'빌런 10번 대응하기',c:()=>[QC('vil'),10],gem:10},
  {n:'관문: 평판 Lv100 보스 깨고 진료실 2 열기',gate:100,ok:()=>!!(S.rooms[1]&&S.rooms[1].open)}]},
 {n:'두 진료실',say:'방이 둘이면 웃음도 둘이에요. 계산은 나중에 해요',gem:110,tix:3,g:[
  {n:'진료실 2에 체어 3개',c:()=>[S.rooms[1]&&S.rooms[1].open?S.rooms[1].n:0,3],gem:20,go:'tab:rooms'},
  {n:'직원 13명 모으기',c:()=>[qN(),13],gem:20,go:'tab:staff'},
  {n:'★2 직원을 팀장으로 세우기',ok:()=>qLeads().some(s=>gradeOf(s)>=2),gem:20,go:'deck'},
  {n:'경력 인정(돌파) 1번',c:()=>[qBr(),1],gem:25,go:'tab:staff'},
  {n:'교정 환자 받기',ok:()=>unl('ortho')||QC('tx_ortho')>0,gem:15},
  {n:'육튜브 홍보 한 번 쓰기',c:()=>[QC('pr_yt'),1],gem:20,go:'tab:fac'},
  {n:'오늘의 진료 목표 상자 5번 열기',c:()=>[QC('box'),5],gem:20},
  {n:'관문: 평판 Lv200 보스 깨고 진료실 3 열기',gate:200,ok:()=>!!(S.rooms[2]&&S.rooms[2].open)}]},
 {n:'세 진료실',say:'체어 아홉 개면 치과가 아니라 오케스트라예요',gem:120,tix:3,g:[
  {n:'체어 9개 모두',c:()=>[chairsOpen(),9],gem:25,go:'tab:rooms'},
  {n:'직원 17명 모으기',c:()=>[qN(),17],gem:25,go:'tab:staff'},
  {n:'모든 팀 팀장이 ★2 이상',ok:()=>{const L=qLeads();return L.length>0&&L.every(s=>gradeOf(s)>=2)},gem:25,go:'deck'},
  {n:'임플란트 환자 받기',ok:()=>unl('implant')||QC('tx_implant')>0,gem:20},
  {n:'직원 1명 Lv20',c:()=>[qMaxLv(),20],gem:25,go:'tab:staff'},
  {n:'다이아 10연 1번',c:()=>[QC('gem10'),1],gem:30,go:'tab:staff',lock:()=>gemOn()?0:lvForRq(GOPEN.gem)},
  {n:'네임드(★3) 1명 영입',c:()=>[qGr(3),1],gem:25,go:'tab:staff'},
  {n:'관문: 평판 Lv300 보스 깨기',gate:300}]},
 {n:'명문 치과',say:'명문은 간판이 아니라 치실에서 시작돼요',gem:200,tix:3,g:[
  {n:'직원 도감 모두 채우기',c:()=>[qDex(),DEX.length],gem:40,go:'stbook'},
  {n:'경력 인정 5단 직원 1명',ok:()=>S.staff.some(s=>(s.br||0)>=5),gem:40,go:'tab:staff'},
  {n:'★3 직원 3명',c:()=>[qGr(3),3],gem:40,go:'tab:staff'},
  {n:'치조골 환자 받기',ok:()=>unl('bone')||QC('tx_bone')>0,gem:30},
  {n:'5세대 체어 1개',c:()=>[qGen(),5],gem:30,go:'tab:rooms'},
  {n:'빌런 100번 대응',c:()=>[QC('vil'),100],gem:30},
  {n:'평판 Lv400 보스 깨기',gate:400},
  {n:'관문: 평판 Lv500 최종 보스',gate:500}]}];
const qKey=(c,i)=>'q'+(c+1)+'_'+(i+1);
function qGateOk(g){return g.ok?g.ok():bossClr(g.gate)}
// 이룬 목표는 S.qok에 남겨요(코디가 그만둬도 '받을 수 있음'은 그대로)
function qOk(c,i){const k=qKey(c,i);if(S.qok&&S.qok[k])return true;const g=QUEST[c].g[i];let v;try{v=g.gate?qGateOk(g):g.ok?g.ok():(x=>x[0]>=x[1])(g.c())}catch(e){v=false}if(v)(S.qok=S.qok||{})[k]=1;return !!v}
const qGot=(c,i)=>{const g=QUEST[c].g[i];return g.gate?qOk(c,i):!!(S.gemOnce&&S.gemOnce[qKey(c,i)])};
const qGem=(c,i)=>{const g=QUEST[c].g[i];if(g.gate)return 0;return Math.max(0,g.gem-(g.old&&S.gemOnce&&S.gemOnce[g.old]?FEEL.ng.gem:0))};// 옛 다음 목표에서 받은 ◆2는 빼고 차액만
const qOpen=c=>c===0||qOk(c-1,QUEST[c-1].g.length-1);
const qCan=(c,i)=>qOpen(c)&&!QUEST[c].g[i].gate&&qOk(c,i)&&!qGot(c,i);
const qDoneN=c=>QUEST[c].g.filter((_,i)=>qOk(c,i)&&qGot(c,i)).length;
const qBoxKey=c=>'q'+(c+1)+'_done',qBoxGot=c=>!!(S.gemOnce&&S.gemOnce[qBoxKey(c)]),qBoxOk=c=>qOpen(c)&&!qBoxGot(c)&&qDoneN(c)===QUEST[c].g.length;
function qAlert(){for(let c=0;c<QUEST.length;c++){if(!qOpen(c))break;if(qBoxOk(c))return true;for(let i=0;i<QUEST[c].g.length;i++)if(qCan(c,i))return true}return false}
// 지금 장 = 열린 장 중 완료 상자를 아직 못 연 첫 장(다 열었으면 마지막 열린 장)
function qCur(){let last=0;for(let c=0;c<QUEST.length;c++){if(!qOpen(c))break;last=c;if(!qBoxGot(c))return c}return last}
const qLk=g=>{try{return g.lock?g.lock():0}catch(e){return 0}};
const qNext=c=>{const G=QUEST[c].g;let i=G.findIndex((g,j)=>!qOk(c,j)&&!g.gate&&!qLk(g));if(i<0)i=G.findIndex((g,j)=>!qOk(c,j)&&!g.gate);if(i<0)i=G.findIndex((g,j)=>!qOk(c,j));return i};
function qClaim(c,i){if(!qCan(c,i))return 0;const g=QUEST[c].g[i],n=qGem(c,i);if(n>0)gemGive(n,'원장 일지: '+g.n,qKey(c,i));else{gemS();S.gemOnce[qKey(c,i)]=1}return n||1}
function qBox(c){if(!qBoxOk(c))return 0;const Q=QUEST[c];gemGive(Q.gem,'원장 일지: '+(c+1)+'장 '+Q.n+' 완료',qBoxKey(c));const t=S.tix=S.tix||{s2:0,s3:0};t['s'+Q.tix]=(t['s'+Q.tix]||0)+1;
  toast('★'+Q.tix+' 확정 면접권 1장을 받았어요! 다이아 면접에서 써요');return 1}
function qAll(){let n=0;for(let c=0;c<QUEST.length&&qOpen(c);c++){QUEST[c].g.forEach((_,i)=>{n+=qClaim(c,i)?1:0});n+=qBox(c)}save();return n}
// 새 기록을 더하는 입구(다른 파일이 불러요)
function qTx(p){try{for(const t of trsOf(p))qAdd('tx_'+t)}catch(e){}}
// 화면 위 줄: 지금 장의 다음 목표 + 진행 막대 + 알림 점(그림 오기 전 임시 도형)
const QIC='<img class="qic" src="assets/v2/ui/quest/ico_journal.png" width="16" height="16" alt="">';
function qLine(){const c=qCur(),Q=QUEST[c],i=qNext(c),done=qDoneN(c),N=Q.g.length,dot=qAlert()?'<img class="qdot" src="assets/v2/ui/quest/dot_alert.png" alt="">':'';
  const bar=qBarH(done/N,40)+`<span class="qcnt">${done}/${N}</span>`;
  if(i<0)return `${QIC}<b>${c+1}장</b> · ${qBoxOk(c)?'장 완료 보상을 받아요':'모든 목표를 이뤘어요'} ${bar}${dot}`;
  const g=Q.g[i],cc=g.c&&!g.gate?(x=>' '+Math.min(x[0],x[1])+'/'+x[1])(g.c()):'',gm=g.gate?'':' <span class="qgem">◆'+qGem(c,i)+'</span>';
  return `${QIC}<b>${c+1}장</b> · ${esc(g.n)}${cc}${gm} ${bar}${dot}`}
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
// 손님 부르기: 자선 진료(무료), 쓰는 중·쉬는 날이면 동네 홍보
function promoGo(){const o=promoOn();act('promo:'+(o&&o.k==='free'||promoRest()?'town':'free'))}
function qGo(c,i){const g=QUEST[c].g[i],go=g.gate?'boss':g.go;closeModal();if(!go)return toast(g.n);if(go.startsWith('tab:'))return openSheet(go.slice(4));if(go.startsWith('job:')){S.jobRole=go.slice(4);openSheet('staff');return setTimeout(()=>{const e=document.querySelector('#sbody [data-act^="jobrole:"]');e&&e.scrollIntoView&&e.scrollIntoView({block:'center'})},60)}if(go==='promo')return promoGo();act(go)}
// 일지 창(아트 3486cc0 v2/ui/quest, 374×560 판 위에 좌표로 얹어요. 글자는 코드)
const QA=n=>'assets/v2/ui/quest/'+n+'.png';
const qBarH=(r,w)=>`<span class="qbar" style="width:${w}px"><i style="width:${Math.round(r*w)}px"></i></span>`;
function qHTML(c){const C=qCur();c=c==null?(S.qTab!=null&&qOpen(S.qTab)?S.qTab:C):c;S.qTab=c;const Q=QUEST[c],N=Q.g.length,done=qDoneN(c);
  const tabs=QUEST.map((q,j)=>{const op=qOpen(j),cls=!op?'lock':j===c?'on':'off';return `<button class="qtab ${cls}" style="left:${6+j*73}px" ${op?`data-act="qtab:${j}"`:'disabled'}>${j+1}장${qBoxGot(j)?'<img class="qstp" src="'+QA('stamp_done')+'" alt="완료">':''}${op&&qHas(j)?'<img class="qdot" src="'+QA('dot_alert')+'" alt="">':''}</button>`}).join('');
  const rows=Q.g.map((g,i)=>{const ok=qOk(c,i),got=qGot(c,i),can=qCan(c,i),k=g.gate?'gate':can?'claim':got?'done':'doing',pr=g.c&&!ok?(x=>' <small>'+Math.min(x[0],x[1])+'/'+x[1]+'</small>')(g.c()):'';
    const rw=g.gate?'보스 보상 ◆'+bossGemOf(g.gate):'◆'+qGem(c,i);
    const bt=can?`<button class="qget" data-act="qget:${c}_${i}">받기</button>`:(g.gate?ok:got)?`<span class="qst">${g.gate?'깸':'받음'}</span>`:qLk(g)&&!ok?`<span class="qst qlk">Lv${qLk(g)}에<br>열려요</span>`:`<button class="qgo" data-act="qgo:${c}_${i}">가기</button>`;
    return `<div class="qrow ${k}" style="top:${100+i*40}px"><span class="qmk">${g.gate?'◎':ok?'✓':'○'}</span><span class="qn">${esc(g.n)}${pr}</span><span class="qrw">${rw}</span>${bt}</div>`}).join('');
  const bg=qBoxGot(c),bo=qBoxOk(c),chest=QA(bg?'chest_open':bo?'chest_glow':'chest_closed');
  return `<div class="qj"><b class="qtt">원장 일지</b><button class="qx" data-act="mclose" aria-label="닫기">✕</button>${tabs}
<b class="qch">${c+1}장 ${Q.n}</b>${qBarH(done/N,120)}<span class="qcn">${done}/${N}</span><p class="qsay">원장: "${Q.say}"</p>
${rows}
<div class="qfoot"><img class="qchest" src="${chest}" alt=""><img class="qtix" src="${QA('ticket_'+Q.tix)}" alt=""><span>장 완료 보상<br>◆${Q.gem} + ★${Q.tix} 확정 면접권</span>${bg?'<span class="qst">받음</span>':bo?`<button class="qget" data-act="qbox:${c}">열기</button>`:''}</div>
${qAlert()?'<button class="qall" data-act="qall">모두 받기</button>':''}</div>`}
const qHas=c=>qBoxOk(c)||QUEST[c].g.some((_,i)=>qCan(c,i));
function qAct(k,v){
  if(k==='qbook'){if(typeof menuClose==='function')menuClose();modal(qHTML());return true}
  if(k==='qtab'){modal(qHTML(+v));return true}
  if(k==='qget'){const [c,i]=v.split('_').map(Number);if(qClaim(c,i)){qAdd('qget');save()}modal(qHTML(c));return true}
  if(k==='qbox'){if(qBox(+v))save();modal(qHTML(+v));return true}
  if(k==='qall'){qAll();modal(qHTML());return true}
  if(k==='qgo'){const [c,i]=v.split('_').map(Number);qGo(c,i);return true}
  return false}
// 매 틱: 1초마다 이룬 목표를 S.qok에 남기고, 새로 받을 게 생기면 깃발 연출(받기는 직접)
let qT=0,qA0=null;function qTick(){if(obOn()||S.intro)return;const n=Date.now();if(n-qT<1000)return;qT=n;
  for(let c=0;c<QUEST.length&&qOpen(c);c++)QUEST[c].g.forEach((_,i)=>qOk(c,i));const a=qAlert();if(a&&qA0===false){feel(4);toast('원장 일지: 받을 보상이 생겼어요')}qA0=a}
