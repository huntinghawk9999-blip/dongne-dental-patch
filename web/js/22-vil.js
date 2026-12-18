// 24.0.0 네임드 빌런 환자 첫 판(docs/villain-patient-plan.md, 오너 V1~V6 확정): v1 흥정왕·v2 별점 사냥꾼·v3 확성기·v6 근육맨, 직군 상성만(성격 상성은 다음 판)
// 화면을 볼 때만 와요(오프라인·방치 정산엔 빌런 없음, 단골 상시 효과만). 그림은 아트 브랜치 558f4a8(걷기 walk 포함) — 경로는 VILART 한 곳만 보면 파일만 바꿔 끼울 수 있어요
const VILART={seat:id=>'villain/seat/'+id,walk:(id,dir,f)=>'villain/walk/'+id+'_'+dir+f,chair:id=>'villain/chair/'+id,back:id=>'villain/back/'+id,icon:id=>'villain/icon/'+id,bolt:'villain/icon/bolt',
  port:(id,good)=>'villain/portrait/'+(good?'good':'normal')+'/'+id,card:k=>'villain/card/'+({boss:'boss',staff:'staff',desk:'coord'})[k]};
const VIL={
  v1:{n:'흥정왕 깎두기',rl:10,age:'mid',job:['desk'],d:'대응 안 하면 이 환자 진료비 -30%',lines:['스케일링에 불소는 서비스죠?','카드 말고 쿠폰 도장으로 할게요.','옆 동네는 반값이던데(아마도).'],win:'대신 다음 정기 검진 예약을 오늘 잡아 드릴게요.',fix:'깎는 대신 동네에 소문을 냈어요.',reg:{k:'arr',v:.02,d:'환자 유입 +2%'}},
  v2:{n:'별점 사냥꾼 별바라기',rl:20,age:'young',job:['doc'],d:'실패하면 대기실 인내심 -2칸, 성공하면 평판 경험치 +30',lines:['제 후기 구독자가 무려 37명이에요.','별 하나 뺄까 말까 고민 중이에요.','이 장면은 썸네일감이네요!'],win:'찍으셔도 돼요. 대신 제일 잘 나온 각도로요.',fix:'진짜 후기를 썼더니 구독자가 38명이 됐어요.',reg:{k:'rep',v:.03,d:'평판 경험치 +3%'}},
  v3:{n:'확성기 영포티',s:'영포티',rl:10,age:'mid',job:['desk'],d:'다른 대기 환자 기다림 바가 25% 빨리 줄어요',lines:['여보세요? 나 지금 치과! 치! 과!','잠깐만, 여기 의자 엄청 푹신해!','아 됐고, 노래 한 곡 불러 줄게.'],win:'통화하실 땐 여기 조용한 방 쓰셔도 돼요.',fix:'이제 대기실 DJ가 됐어요. 작게요.',reg:{k:'pat',v:.03,d:'기다림 +3%'}},
  v6:{n:'공포의 근육맨 덜덜이',rl:20,age:'young',job:['hyg','aide'],d:'체어에 앉으면 비명! 다른 대기 환자 기다림 바 -10%',lines:['저 바늘… 지금 저 보고 웃었어요?','엄마아아!','괜찮아요, 저 하나도 안 무서… 으악!'],win:'숨 크게 쉬고, 하나 둘 셋에 끝나요.',fix:'이제 아이들 앞에서 안 무서운 척 담당이에요.',reg:{k:'cry',v:3,d:'우는 아이 달래기 시간 +3초'}},
  // 12-18 Lv60~90 보스(기획 boss-60-100 5-3·7-3). art:1 = 초상 그림이 와야 나와요(그 전엔 VSUB가 대신)
  v4:{n:'검색왕 블로그박사',s:'블로그박사',rl:60,age:'mid',job:['doc'],art:1,d:'상담 단계 시간 +50%',lines:['제가 블로그에서 다 보고 왔거든요.','이거 영상에선 5분이면 끝나던데요?','제 진단으론 사랑니예요. 99%.'],win:'그 블로그 글, 제가 쓴 거예요.',fix:'이제 블로그에 진짜 후기를 써요. 사진도 잘 나왔어요.',reg:{k:'cons',v:.03,d:'상담 시간 -3%'}},
  v5:{n:'새치기 회장님',s:'회장님',rl:70,age:'old',job:['desk'],art:1,d:'대기열 맨 앞으로 끼고, 대기실 인내심 -1칸',lines:['내가 이 동네 30년 토박이야.','번호표? 그런 건 젊은 사람들이나 뽑지.','원장 불러와, 원장!'],win:'회장님, 오늘은 제가 순서 회장이에요.',fix:'이제 대기실에서 순서표 나눠 주는 반장님이 됐어요.',reg:{k:'pay',v:.03,d:'수납 속도 +3%'}},
  v7:{n:'노쇼 예약왕 오분만',s:'오분만',rl:80,age:'young',job:['aide'],art:1,d:'체어를 잡고 30초 늦게 앉아요',lines:['어? 오늘이었어요? 금방 가요!','5분만요… 아니 15분만요!','예약 문자는 봤는데 까먹었어요.'],win:'다음 예약은 제가 직접 전화 드릴게요. 세 번이요.',fix:'이제 예약 10분 전에 와서 기다려요.',reg:{k:'arr',v:.02,d:'환자 유입 +2%'}},
  v8:{n:'사은품 수집가 덤여사',s:'덤여사',rl:90,age:'old',job:['hyg'],art:1,d:'정리 단계 시간 +50%',lines:['칫솔 하나만 더요. 아니 다섯 개만.','이 치실 샘플, 색깔별로 다 주세요.','가글은 큰 병으로 없어요?'],win:'칫솔은 하나면 돼요. 대신 하루 세 번이요.',fix:'이제 동네에 칫솔질 강의를 해요.',reg:{k:'tidy',v:.03,d:'정리 시간 -3%'}}};
// 첫 보스 v9(docs/boss-kid-plan.md 1·6절). V9ON(01-data.js)일 때만 들어가요. art: 이 그림(초상 normal)이 실제로 있어야 보스에 v9가 나와요(없으면 VSUB로 v1)
if(V9ON)VIL.v9={n:'이썩은 금쪽이',s:'금쪽이',rl:10,age:'kid',tr:'ext',job:['hyg'],art:1,d:'대응 안 하면 다른 대기 환자 기다림 바가 20% 빨리 줄고, 진료 시간 +30%',
  lines:['양치 안 해도 안 썩었거든? 메롱~','사탕 세 개만 먹고 할 거야아~','엄마아~ 나 집에 갈래애!!'],win:'어…? 하나도 안 아파! 시원해!',fix:'이제 동생한테 양치 가르쳐 줘요.',reg:{k:'kidPat',v:.05,d:'아이 환자 기다림 +5%'}};
// 그림 확인: art 표시가 있는 빌런은 초상 그림이 불러와졌을 때만 '있음'. 파일을 넣으면 코드 수정 없이 켜져요(처음 부를 때 불러오기 시작)
const vilArtOK=id=>!!VIL[id]&&(!VIL[id].art||(typeof img==='function'&&!!img('v2/'+VILART.port(id))));
if(typeof Image!=='undefined')setTimeout(()=>{for(const id in VIL)if(VIL[id].art)vilArtOK(id)},0);// 초상 미리 받기: 받기 전엔 v9 대신 v1이 Lv10에 끼어 수첩·보스 표가 어긋나요(QA 2db1b36)
// 25.0.0: v2 성공 = 평판 경험치 v2win, 실패 = 대기실 인내심 -v2lose칸(나머지 -1칸, 2차: 나쁜 소문 없음)
const VILX={step:.5,late:30,from:0,p:{1:.4,5:.5},win:[.2,.7],sec:20,auto:.1,base:{boss:.55,staff:.45,desk:.4},job:.1,min:.2,max:.95,gem:2,gemN:4,met:5,fee:2,cut:.3,regFee:1.5,regCap:.05,v3:.25,v6:.1,v2win:30,v2lose:2,pat:1.2};
if(V9ON)VILX.v9={pat:.2,slow:.3};// v9 말썽: 다른 대기 환자 기다림 +20% 빨리 줄어요, 체어에서 진료 시간 +30%
const VCARD={boss:'원장 직접',staff:'직원 대응',desk:'코디 상담'};
// 저장: S.vil={d:굴린 날, met:{v1:만난 수}, reg:{v1:1 단골}, wk:빌런 주간(다음 판), gem:{보석 받은 수}, at:오늘 올 시각, sd:온 날, pd:불이익 받은 날, ad:광고 되돌린 날, lf:마지막 실패}
const vil0=()=>({d:0,met:{},reg:{},wk:0,gem:{},at:0,sd:0,pd:0,ad:0,lf:null});
function vS(){if(!S.vil)S.vil=vil0();const v=S.vil;['met','reg','gem'].forEach(k=>{if(!v[k])v[k]={}});return v}
const vilOK=()=>dayNo()>=VILX.from&&vilMetB().length>0&&!obOn()&&!S.intro&&!tutOn()&&!bossDay();// 25.0.0: 보스를 깬 빌런만 확률 등장, 보스 날엔 확률 등장 없음
// 개정 2: 깬 보스에 나온 빌런만 확률 등장. 깬 빌런 1~4명 .4, 5명+ .5
// QA rev2 ②: 보스에서 실제로 만난 빌런은 S.boss.met에 남겨요(그림이 새로 들어와 bossIds가 바뀌어도 안 바뀜). met 없는 옛 저장은 처음 한 번만 깬 보스로 셈
const vilMetB=()=>{const b=bS();if(Array.isArray(b.met))return b.met.slice();const o=[];b.clr.forEach(c=>bossIds(c).forEach(id=>{if(!o.includes(id))o.push(id)}));b.met=o;return o.slice()};// met 없는 옛 저장은 처음 부를 때 지금 기준으로 굳혀요(그림이 들어오기 전)
const vilP=()=>{const n=vilMetB().length;let p=0;for(const k in VILX.p)if(n>=+k)p=VILX.p[k];return p};
// 단골 상시 효과 합(유입·인내·평판 비용 각각 +5% 상한)
function vilReg(){const o={arr:0,rep:0,pat:0,cry:0,kidPat:0,cons:0,tidy:0,pay:0},v=typeof S!=='undefined'&&S&&S.vil;if(!v||!v.reg)return o;
  for(const id in v.reg)if(v.reg[id]&&VIL[id]){const r=VIL[id].reg;o[r.k]+=r.v}
  ['arr','rep','pat','kidPat','cons','tidy','pay'].forEach(k=>{o[k]=Math.min(VILX.regCap,o[k])});return o}
// 하루 시작에 한 번: 확률(평판 Lv10 40%·Lv20+ 50%; 24.0.0 오너 결정: Lv10 흥정왕·영포티, Lv20 근육맨·별점 사냥꾼)로 오늘 20~70% 사이 시각을 잡아요. 이미 70%가 지났으면 오늘은 없음
function vilRoll(){const v=vS(),d=dayNo();if(v.d===d)return;v.d=d;v.at=0;if(!vilOK())return;
  if(!(Math.random()<vilP()))return;
  const fr=((Date.now()-S.start)%DAY)/DAY,[a,b]=VILX.win;if(fr>=b)return;const f=Math.max(fr,a+Math.random()*(b-a));
  v.at=S.start+(d-1)*DAY+f*DAY}
// 누가 올까: 아직 개과천선 안 한 빌런(평판으로 풀림). 모두 단골이면 단골 하나
function vilPick(){const v=vS(),l=rlv(),pool=vilMetB().filter(id=>VIL[id]&&!v.reg[id]);if(pool.length)return {id:pick(pool)};
  const rg=Object.keys(v.reg).filter(id=>v.reg[id]&&VIL[id]);return rg.length?{id:pick(rg),reg:1}:null}
// spawn() 안에서 붙여요(spawn.vil): 만남 수 +1, 5번째는 개과천선(자동 성공)
function vilSpawn(k0){const k=k0||vilPick();if(!k)return true;const n0=S.queue.length;spawn.vil=k;spawn();spawn.vil=null;const q=S.queue[S.queue.length-1];
  if(S.queue.length===n0||!q||q.vil!==k.id)return false;vS().sd=dayNo();return true}
function vilMark(q,k){const v=vS(),id=k.id,V=VIL[id];q.vil=id;q.vt=0;
  if(k.reg){q.vreg=1;q.vs=0;toast('단골 '+V.n+' 님이 왔어요. 진료비 ×'+VILX.regFee);return}
  if(k.boss)q.vboss=1;const m=v.met[id]=Math.min(k.boss?VILX.met-1:1e9,(v.met[id]||0)+1);// 25.0.0: 보스 날엔 개과천선(자동 성공) 없음
  if(m>=VILX.met){q.vs=0;q.vw=1;v.reg[id]=1;sfx('up');toast(V.n+ju(V.n,'이','가')+' 개과천선했어요! 이제 단골이에요 · '+V.reg.d);if($('modal').hidden)vilStory(id);return}
  q.vs=1;if(id==='v5'){const i=S.queue.indexOf(q);if(i>0){S.queue.splice(i,1);S.queue.unshift(q)}lifeCut(1)}if(id==='v7')q.vlate=VILX.late;// v5 새치기, v7 30초 늦게 앉음
  const bl=k.boss&&S.bz&&BOSS.say&&BOSS.say[S.bz.lv]&&(BOSS.vil[S.bz.lv]||[])[0]===id?(V.s||V.n)+': "'+BOSS.say[S.bz.lv]+'"':0;
  sfx('alert');if(!(k.boss&&bossIntroTry(id)))vilBanner(bl||(k.boss?'보스 빌런!':'빌런 출현!'));toast((k.boss?'보스 빌런 등장! ':'빌런 등장! ')+V.n+' · 눌러서 대응해요')}
const vilHold=q=>!!q&&!!q.vil&&!q.vboss&&q.vs===1&&(q.vt||0)<VILX.sec;// 26.0.0 보스는 카드 없이 바로 체어로
const vilAll=()=>{const a=S.queue.filter(q=>q.vil);S.rooms.forEach(r=>r.ch.forEach(c=>{if(c.p&&c.p.vil)a.push(c.p)}));return a};
const vilQ=id=>id==null?null:vilAll().find(q=>(q.id??q.vid)===id)||null;
const vid=q=>q.id??q.vid;
// 말썽: v3 다른 대기 환자 인내심 소모 +25%(빌런 1명당), v6 체어에 앉을 때 비명(다른 대기 환자 인내심 -10% 한 번)
const vilPat=q=>{let n=0,k=0;for(const x of S.queue)if(x!==q&&x.vs){if(x.vil==='v3')n++;else if(x.vil==='v9'&&VILX.v9)k++}return 1+VILX.v3*n+(k?VILX.v9.pat*k:0)};
const vilSlow=(p,s)=>(p&&p.vil==='v9'&&p.vs&&VILX.v9?1+VILX.v9.slow:1)*(p&&p.vs&&(p.vil==='v4'&&s===4||p.vil==='v8'&&s===7)?1+VILX.step:1)*(s===4?1-vilReg().cons:s===7?1-vilReg().tidy:1);// v4 상담·v8 정리 +50%, 단골 -3%// v9 말썽 중이면 체어 진료 시간 +30%
function vilSeat(p){if(p.vil!=='v6'||!p.vs)return;S.queue.forEach(q=>{if(q!==p)q.pat-=q.max*VILX.v6});sfx('miss');toast(VIL.v6.n+': "'+VIL.v6.lines[1]+'" 대기 환자 기다림 -'+Math.round(VILX.v6*100)+'%')}
// 진료비: 성공 ×2, 단골 ×1.5, v1 말썽 중 -30%
const vilFee=p=>!p||!p.vil?1:p.vreg?VILX.regFee:p.vw?VILX.fee:p.vil==='v1'&&p.vs?1-VILX.cut:1;
// 카드 확률(상한 95%·하한 20%). 원장: 공부 칸 ×1%p(최대 15) + 의사 상성. 직원: 상성 직군 중 근무 중 최고 스킬, 직군 맞으면 +10%p, 멘탈 ±2%p. 코디: 정치력 ±3%p, 라온(n8) +8%p, 하린(n5) +5%p, 직군 맞으면 +10%p
function vilOdds(id){const V=VIL[id],X=VILX,bm=0,cl=x=>Math.max(X.min,Math.min(bossDay()?BOSS.cap:X.max,x+bm)),aff=r=>V.job.includes(r)?X.job:0;
  const boss=cl(X.base.boss+Math.min(.15,.01*(typeof stDone==='function'?stDone():0))+aff('doc'));
  const st=S.staff.filter(s=>act1(s)&&s.role!=='desk'),af=st.filter(s=>V.job.includes(s.role)),pl=af.length?af:st;
  const who=pl.slice().sort((a,b)=>sv(b,'sk')-sv(a,'sk'))[0]||null,dp=deskP();
  return {boss,staff:who?cl(X.base.staff+(af.length?X.job:0)+.02*(sv(who,'mt')-3)):0,desk:dp?cl(X.base.desk+aff('desk')+.03*(sv(dp,'po')-3)+(nmIn(0,'n8')?.08:0)+(S.staff.some(s=>s.nm==='n5'&&act1(s))?.05:0)):0,who,dp}}
const vilBest=o=>['boss','staff','desk'].sort((a,b)=>o[b]-o[a])[0];
// 대응 결과. auto: 20초 지나 자동(가장 높은 카드, -10%p)
function vilDo(q,k,auto){if(!q||q.vs!==1||q.vboss)return null;/* 26.0.0: 보스는 15초 막대로만 */const o=vilOdds(q.vil);if(auto)k=vilBest(o);let p=o[k]||0;if(!p)return null;if(auto)p=Math.max(0,p-VILX.auto);
  q.vt=VILX.sec;return Math.random()<p?vilWin(q,k,p):vilLose(q,k,p)}
function vilWin(q,k,p){const v=vS(),id=q.vil;qAdd('vil');q.vs=0;q.vw=1;let g=0;
  if((v.gem[id]||0)<VILX.gemN){v.gem[id]=(v.gem[id]||0)+1;g=gemGive(VILX.gem,'빌런 대응: '+VIL[id].n)}
  if(id==='v2')rxAdd(VILX.v2win);feel(3,{snd:'coin'});vilDayMark(id,1);if(q.vboss)bossHit(id,1);return {win:1,k,p,g}}
// 실패: 말썽은 계속(vs 2), 불이익은 하루 1번 — v2는 대기실 인내심 -2칸, 나머지 -1칸(25.0.0 2차: 나쁜 소문 없음)
function vilLose(q,k,p){const v=vS(),id=q.vil,d=dayNo();q.vs=2;let pen=null;
  if(v.pd!==d){v.pd=d;pen={life:lifeCut(id==='v2'?VILX.v2lose:1)}}
  vilDayMark(id,0);if(q.vboss)bossHit(id,0);sfx('miss');return {win:0,k,p,pen}}
// 24.0.0 오너: 빌런은 보스라 광고로 실패를 성공으로 바꾸는 기능은 없어요
function vilAuto(q){const was=vOpen===vid(q),r=vilDo(q,null,true);if(!r){q.vs=2;return}if(was){vOpen=null;vilRes(q,r,1)}else toast('자동 대응 '+(r.win?'성공':'실패')+' · '+VIL[q.vil].n+(r.win?(r.g?' · 보석 +'+r.g:''):r.pen?' · 인내심 -'+r.pen.life+'칸':''));save()}
// 매 틱(4-events tick): 하루 굴리기, 올 시각이면 데려오기(화면 볼 때·응급 대기 없을 때), 20초 실제 시간 재기
let vOpen=null;
// 다른 창(시트·모달)을 보는 중이면 빌런이 기다려요. 빌런 카드 창(vOpen)은 다른 창으로 안 침
const vilBusy=()=>!$('sheet').hidden||(!$('modal').hidden&&vOpen==null);
function vilTick(dt){const v=vS();vilRoll();const n=Date.now(),rd=realDt(dt),bz=vilBusy();
  if(v.at&&n>=v.at){if(!vilOK()||v.sd===dayNo())v.at=0;else if(!bz&&viewOn()&&!S.pending&&!S.queue.some(emgHold)&&S.queue.length<seats()&&vilSpawn())v.at=0}
  bossFight(rd);if(!bz)for(const q of vilAll())if(q.vs===1&&!q.vboss){q.vt=(q.vt||0)+rd;if(q.vt>=VILX.sec)vilAuto(q)}
  if(vOpen!=null){const q=vilQ(vOpen);if($('modal').hidden||!$('mbox').innerHTML.includes('vxc:')||!q||q.vs!==1){if(!$('modal').hidden&&$('mbox').innerHTML.includes('vxc:'))closeModal();vOpen=null}else{const e=$('vsec');if(e)e.textContent=Math.max(0,Math.ceil(VILX.sec-q.vt))+'초'}}}
// ── 화면
const vImg=(p,w,h,st)=>`<img src="assets/v2/${p}.png" width="${w}" height="${h}" alt="" style="width:${w}px;height:${h}px;image-rendering:pixelated;${st||''}">`;
const vLine=id=>{const V=VIL[id],m=vS().met[id]||1;return V.lines[Math.min(V.lines.length-1,m-1)]};
function vilOpen(qid){const q=vilQ(qid);if(!q||q.vreg||q.vboss)return false;const v=vS();
  if(q.vs===2)return false;
  if(q.vs!==1)return false;
  const id=q.vil,V=VIL[id],o=vilOdds(id),job=V.job.map(r=>r==='doc'?'의사':ROLE[r].n).join('·');
  const who={boss:'대표원장',staff:o.who?o.who.name+' · '+ROLE[o.who.role].n:'근무 중인 직원 없음',desk:o.dp?o.dp.name:'데스크 코디 없음'};
  const card=k=>`<button class="btn vcard" data-act="vxc:${k}"${o[k]?'':' disabled'} style="background-image:url(assets/v2/${VILART.card(k)}.png)"><b>${VCARD[k]}</b><small>${who[k]}</small><span class="vp">${o[k]?Math.round(o[k]*100)+'%':'없음'}</span></button>`;
  vOpen=qid;sfx('tap');
  modal(`<div class="vhead">${vImg(VILART.port(id),72,72)}<div><h2>${V.n} ${hq('vil')}</h2><p>“${vLine(id)}”</p></div></div><p class="muted">말썽: ${V.d}</p>
  <div class="vrow">${['boss','staff','desk'].map(card).join('')}</div>
  <p class="muted">상성 직군: <b>${job}</b>(+${Math.round(VILX.job*100)}%p) · <span id="vsec">${Math.max(0,Math.ceil(VILX.sec-(q.vt||0)))}초</span> 안에 안 고르면 가장 높은 카드로 자동 대응해요(확률 -${Math.round(VILX.auto*100)}%p).</p>`);return true}
function vilRes(q,r,auto){const id=q.vil,V=VIL[id];
  modal(`<div class="vhead">${vImg(VILART.port(id),72,72)}<div><h2>${auto?'자동 대응 ':''}${r.win?'성공!':'실패'}</h2><p>“${r.win?V.win:vLine(id)}”</p></div></div>
  <ul>${r.win?`<li>이 환자 진료비 ×${VILX.fee}</li>${r.g?'<li>보석 +'+r.g+'</li>':'<li class="muted">보석은 빌런마다 '+VILX.gemN+'번까지 받았어요</li>'}${id==='v2'?'<li>평판 경험치 +'+VILX.v2win+'</li>':''}`
  :`<li>말썽이 계속돼요</li>${r.pen?'<li>대기실 인내심 -'+r.pen.life+'칸</li>':'<li class="muted">불이익은 하루 1번이라 오늘은 없어요</li>'}`}</ul>
  <div class="row">${B('mclose','확인','',false,'alt')}</div>`)}
function vilStory(id){const V=VIL[id];modal(`<h2>개과천선 · ${V.n}</h2><div class="vhead">${vImg(VILART.port(id),72,72)}${vImg(VILART.port(id,1),72,72)}</div>
  <p>“${V.lines[0]}”</p><p>“원장님 덕분에 생각이 바뀌었어요.”</p><p><b>“${V.fix}”</b></p><p class="muted">이제 단골이에요: ${V.reg.d}(상시) · 가끔 와서 진료비 ×${VILX.regFee}</p><div class="row">${B('mclose','좋아요')}</div>`)}
const vbLv=id=>(typeof BOSSL!=='undefined'&&BOSSL.find(b=>bossIds(b).includes(id)))||VIL[id].rl||0;// 수첩에 적힌 보스 레벨 순(QA 2db1b36)
function vilBook(){const v=vS();modal(`<h2>빌런 수첩 ${hq('vil')}</h2><p class="muted">만날 때마다 도장 1개, ${VILX.met}개면 개과천선해서 단골이 돼요.</p>`+Object.keys(VIL).filter(id=>vilArtOK(id)||v.met[id]).sort((a,b)=>vbLv(a)-vbLv(b)).map(id=>{const V=VIL[id],m=Math.min(VILX.met,v.met[id]||0),r=v.reg[id];
  return `<div class="card vbook">${m?vImg(VILART.port(id,r),72,72):'<div class="vq">?</div>'}<div><h3>${m?V.n:'???'}</h3><p class="vst">${'●'.repeat(m)+'○'.repeat(VILX.met-m)}</p><p class="muted">${r?'단골: '+V.reg.d:m?V.d:'평판 Lv'+(BOSSL.find(b=>bossIds(b).includes(id))||'')+' 보스 웨이브에 처음 와요'}</p></div></div>`}).join('')+`<div class="row">${B('mclose','닫기')}</div>`)}
function vilAct(k,v){if(k==='vxbook')return vilBook();
  if(k==='vxc'){const q=vilQ(vOpen);vOpen=null;if(!q)return closeModal();const r=vilDo(q,v);if(!r)return closeModal();bossFxRes(q,v,r,()=>vilRes(q,r,0));save()}}
// 대기 줄 표시: 말썽 중 번개 말풍선 + 빌런 아이콘(그림 원래 크기)
function vilDraw(q,x){if(!q.vil||q.vreg)return;const ph=(T>>3)&1;if(q.vs===1)putM(V2(VILART.bolt),x-4,J(310)-ph);if(q.vs)putM(V2(VILART.icon(q.vil)),x+4,J(310))}
