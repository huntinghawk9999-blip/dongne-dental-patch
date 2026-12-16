// 24.0.0 네임드 빌런 환자 첫 판(docs/villain-patient-plan.md, 오너 V1~V6 확정): v1 흥정왕·v2 별점 사냥꾼·v3 확성기·v6 근육맨, 직군 상성만(성격 상성은 다음 판)
// 화면을 볼 때만 와요(오프라인·방치 정산엔 빌런 없음, 단골 상시 효과만). 그림은 아트 브랜치 558f4a8(걷기 walk 포함) — 경로는 VILART 한 곳만 보면 파일만 바꿔 끼울 수 있어요
const VILART={seat:id=>'villain/seat/'+id,walk:(id,dir,f)=>'villain/walk/'+id+'_'+dir+f,chair:id=>'villain/chair/'+id,back:id=>'villain/back/'+id,icon:id=>'villain/icon/'+id,bolt:'villain/icon/bolt',
  port:(id,good)=>'villain/portrait/'+(good?'good':'normal')+'/'+id,card:k=>'villain/card/'+({boss:'boss',staff:'staff',desk:'coord'})[k]};
const VIL={
  v1:{n:'흥정왕 깎두기',rl:10,age:'mid',job:['desk'],d:'대응 안 하면 이 환자 진료비 -30%',lines:['스케일링에 불소는 서비스죠?','카드 말고 쿠폰 도장으로 할게요.','옆 동네는 반값이던데(아마도).'],win:'대신 다음 정기 검진 예약을 오늘 잡아 드릴게요.',fix:'깎는 대신 동네에 소문을 냈어요.',reg:{k:'arr',v:.02,d:'환자 유입 +2%'}},
  v2:{n:'별점 사냥꾼 별바라기',rl:20,age:'young',job:['doc'],d:'실패하면 평판 ★-2 위험, 성공하면 ★+3',lines:['제 후기 구독자가 무려 37명이에요.','별 하나 뺄까 말까 고민 중이에요.','이 장면은 썸네일감이네요!'],win:'찍으셔도 돼요. 대신 제일 잘 나온 각도로요.',fix:'진짜 후기를 썼더니 구독자가 38명이 됐어요.',reg:{k:'rep',v:.03,d:'평판 올리기 비용 -3%'}},
  v3:{n:'확성기 통화맨 볼륨',rl:10,age:'mid',job:['desk'],d:'다른 대기 환자 인내심이 25% 빨리 줄어요',lines:['여보세요? 나 지금 치과! 치! 과!','잠깐만, 여기 의자 엄청 푹신해!','아 됐고, 노래 한 곡 불러 줄게.'],win:'통화하실 땐 여기 조용한 방 쓰셔도 돼요.',fix:'이제 대기실 DJ가 됐어요. 작게요.',reg:{k:'pat',v:.03,d:'대기 인내심 +3%'}},
  v6:{n:'공포의 근육맨 덜덜이',rl:20,age:'young',job:['hyg','aide'],d:'체어에 앉으면 비명! 다른 대기 환자 인내심 -10%',lines:['저 바늘… 지금 저 보고 웃었어요?','엄마아아!','괜찮아요, 저 하나도 안 무서… 으악!'],win:'숨 크게 쉬고, 하나 둘 셋에 끝나요.',fix:'이제 아이들 앞에서 안 무서운 척 담당이에요.',reg:{k:'cry',v:3,d:'우는 아이 달래기 시간 +3초'}}};
const VILX={from:0,rl:10,p:{10:.4,20:.5},win:[.2,.7],sec:20,auto:.1,base:{boss:.55,staff:.45,desk:.4},job:.1,min:.2,max:.95,gem:2,gemN:4,met:5,fee:2,cut:.3,regFee:1.5,regCap:.05,v3:.25,v6:.1,v2win:3,v2lose:2,pat:1.2};
const VCARD={boss:'원장 직접',staff:'직원 대응',desk:'코디 상담'};
// 저장: S.vil={d:굴린 날, met:{v1:만난 수}, reg:{v1:1 단골}, wk:빌런 주간(다음 판), gem:{보석 받은 수}, at:오늘 올 시각, sd:온 날, pd:불이익 받은 날, ad:광고 되돌린 날, lf:마지막 실패}
const vil0=()=>({d:0,met:{},reg:{},wk:0,gem:{},at:0,sd:0,pd:0,ad:0,lf:null});
function vS(){if(!S.vil)S.vil=vil0();const v=S.vil;['met','reg','gem'].forEach(k=>{if(!v[k])v[k]={}});return v}
const vilOK=()=>dayNo()>=VILX.from&&rlv()>=VILX.rl&&!obOn()&&!S.intro&&!tutOn();
const vilP=()=>{let p=0;for(const k in VILX.p)if(rlv()>=+k)p=VILX.p[k];return p};
// 단골 상시 효과 합(유입·인내·평판 비용 각각 +5% 상한)
function vilReg(){const o={arr:0,rep:0,pat:0,cry:0},v=typeof S!=='undefined'&&S&&S.vil;if(!v||!v.reg)return o;
  for(const id in v.reg)if(v.reg[id]&&VIL[id]){const r=VIL[id].reg;o[r.k]+=r.v}
  ['arr','rep','pat'].forEach(k=>{o[k]=Math.min(VILX.regCap,o[k])});return o}
// 하루 시작에 한 번: 확률(평판 Lv10 40%·Lv20+ 50%; 24.0.0 오너 결정: Lv10 흥정왕·통화맨, Lv20 근육맨·별점 사냥꾼)로 오늘 20~70% 사이 시각을 잡아요. 이미 70%가 지났으면 오늘은 없음
function vilRoll(){const v=vS(),d=dayNo();if(v.d===d)return;v.d=d;v.at=0;if(!vilOK())return;
  if(!(Math.random()<vilP()))return;
  const fr=((Date.now()-S.start)%DAY)/DAY,[a,b]=VILX.win;if(fr>=b)return;const f=Math.max(fr,a+Math.random()*(b-a));
  v.at=S.start+(d-1)*DAY+f*DAY}
// 누가 올까: 아직 개과천선 안 한 빌런(평판으로 풀림). 모두 단골이면 단골 하나
function vilPick(){const v=vS(),l=rlv(),pool=Object.keys(VIL).filter(id=>l>=VIL[id].rl&&!v.reg[id]);if(pool.length)return {id:pick(pool)};
  const rg=Object.keys(v.reg).filter(id=>v.reg[id]&&VIL[id]);return rg.length?{id:pick(rg),reg:1}:null}
// spawn() 안에서 붙여요(spawn.vil): 만남 수 +1, 5번째는 개과천선(자동 성공)
function vilSpawn(){const k=vilPick();if(!k)return true;const n0=S.queue.length;spawn.vil=k;spawn();spawn.vil=null;const q=S.queue[S.queue.length-1];
  if(S.queue.length===n0||!q||q.vil!==k.id)return false;vS().sd=dayNo();return true}
function vilMark(q,k){const v=vS(),id=k.id,V=VIL[id];q.vil=id;q.vt=0;
  if(k.reg){q.vreg=1;q.vs=0;toast('단골 '+V.n+' 님이 왔어요. 진료비 ×'+VILX.regFee);return}
  const m=v.met[id]=(v.met[id]||0)+1;
  if(m>=VILX.met){q.vs=0;q.vw=1;v.reg[id]=1;sfx('up');toast(V.n+ju(V.n,'이','가')+' 개과천선했어요! 이제 단골이에요 · '+V.reg.d);if($('modal').hidden)vilStory(id);return}
  q.vs=1;sfx('alert');toast('빌런 등장! '+V.n+' · 눌러서 대응해요')}
const vilHold=q=>!!q&&!!q.vil&&q.vs===1&&(q.vt||0)<VILX.sec;
const vilAll=()=>{const a=S.queue.filter(q=>q.vil);S.rooms.forEach(r=>r.ch.forEach(c=>{if(c.p&&c.p.vil)a.push(c.p)}));return a};
const vilQ=id=>id==null?null:vilAll().find(q=>(q.id??q.vid)===id)||null;
const vid=q=>q.id??q.vid;
// 말썽: v3 다른 대기 환자 인내심 소모 +25%(빌런 1명당), v6 체어에 앉을 때 비명(다른 대기 환자 인내심 -10% 한 번)
const vilPat=q=>{let n=0;for(const x of S.queue)if(x!==q&&x.vil==='v3'&&x.vs)n++;return 1+VILX.v3*n};
function vilSeat(p){if(p.vil!=='v6'||!p.vs)return;S.queue.forEach(q=>{if(q!==p)q.pat-=q.max*VILX.v6});sfx('miss');toast(VIL.v6.n+': "'+VIL.v6.lines[1]+'" 대기 환자 인내심 -'+Math.round(VILX.v6*100)+'%')}
// 진료비: 성공 ×2, 단골 ×1.5, v1 말썽 중 -30%
const vilFee=p=>!p||!p.vil?1:p.vreg?VILX.regFee:p.vw?VILX.fee:p.vil==='v1'&&p.vs?1-VILX.cut:1;
// 카드 확률(상한 95%·하한 20%). 원장: 공부 칸 ×1%p(최대 15) + 의사 상성. 직원: 상성 직군 중 근무 중 최고 스킬, 직군 맞으면 +10%p, 멘탈 ±2%p. 코디: 정치력 ±3%p, 라온(n8) +8%p, 하린(n5) +5%p, 직군 맞으면 +10%p
function vilOdds(id){const V=VIL[id],X=VILX,cl=x=>Math.max(X.min,Math.min(X.max,x)),aff=r=>V.job.includes(r)?X.job:0;
  const boss=cl(X.base.boss+Math.min(.15,.01*(typeof stDone==='function'?stDone():0))+aff('doc'));
  const st=S.staff.filter(s=>act1(s)&&s.role!=='desk'),af=st.filter(s=>V.job.includes(s.role)),pl=af.length?af:st;
  const who=pl.slice().sort((a,b)=>sv(b,'sk')-sv(a,'sk'))[0]||null,dp=deskP();
  return {boss,staff:who?cl(X.base.staff+(af.length?X.job:0)+.02*(sv(who,'mt')-3)):0,desk:dp?cl(X.base.desk+aff('desk')+.03*(sv(dp,'po')-3)+(nmIn(0,'n8')?.08:0)+(S.staff.some(s=>s.nm==='n5'&&act1(s))?.05:0)):0,who,dp}}
const vilBest=o=>['boss','staff','desk'].sort((a,b)=>o[b]-o[a])[0];
// 대응 결과. auto: 20초 지나 자동(가장 높은 카드, -10%p)
function vilDo(q,k,auto){if(!q||q.vs!==1)return null;const o=vilOdds(q.vil);if(auto)k=vilBest(o);let p=o[k]||0;if(!p)return null;if(auto)p=Math.max(0,p-VILX.auto);
  q.vt=VILX.sec;return Math.random()<p?vilWin(q,k,p):vilLose(q,k,p)}
function vilWin(q,k,p){const v=vS(),id=q.vil;q.vs=0;q.vw=1;let g=0;
  if((v.gem[id]||0)<VILX.gemN){v.gem[id]=(v.gem[id]||0)+1;g=gemGive(VILX.gem,'빌런 대응: '+VIL[id].n)}
  if(id==='v2')S.stars+=VILX.v2win;feel(3,{snd:'coin'});return {win:1,k,p,g}}
// 실패: 말썽은 계속(vs 2), 불이익은 하루 1번 — v2는 ★-2, 나머지는 나쁜 소문 +1(이미 반 넘게 쌓였거나 하면 ★-1)
function vilLose(q,k,p){const v=vS(),id=q.vil,d=dayNo();q.vs=2;let pen=null;
  if(v.pd!==d){v.pd=d;if(id==='v2'||(S.bad||0)>=BAD.max/2){const l=Math.min(id==='v2'?VILX.v2lose:1,S.stars);S.stars-=l;pen={st:l}}else{S.bad=Math.min(BAD.max,(S.bad||0)+1);pen={bad:1}}}
  sfx('miss');return {win:0,k,p,pen}}
// 24.0.0 오너: 빌런은 보스라 광고로 실패를 성공으로 바꾸는 기능은 없어요
function vilAuto(q){const was=vOpen===vid(q),r=vilDo(q,null,true);if(!r){q.vs=2;return}if(was){vOpen=null;vilRes(q,r,1)}else toast('자동 대응 '+(r.win?'성공':'실패')+' · '+VIL[q.vil].n+(r.win?(r.g?' · 보석 +'+r.g:''):r.pen?(r.pen.st!=null?' · 평판 ★-'+r.pen.st:' · 나쁜 소문 +1'):''));save()}
// 매 틱(4-events tick): 하루 굴리기, 올 시각이면 데려오기(화면 볼 때·응급 대기 없을 때), 20초 실제 시간 재기
let vOpen=null;
// 다른 창(시트·모달)을 보는 중이면 빌런이 기다려요. 빌런 카드 창(vOpen)은 다른 창으로 안 침
const vilBusy=()=>!$('sheet').hidden||(!$('modal').hidden&&vOpen==null);
function vilTick(dt){const v=vS();vilRoll();const n=Date.now(),rd=realDt(dt),bz=vilBusy();
  if(v.at&&n>=v.at){if(!vilOK()||v.sd===dayNo())v.at=0;else if(!bz&&viewOn()&&!S.pending&&!S.queue.some(emgHold)&&S.queue.length<seats()&&vilSpawn())v.at=0}
  if(!bz)for(const q of vilAll())if(q.vs===1){q.vt=(q.vt||0)+rd;if(q.vt>=VILX.sec)vilAuto(q)}
  if(vOpen!=null){const q=vilQ(vOpen);if($('modal').hidden||!$('mbox').innerHTML.includes('vxc:')||!q||q.vs!==1){if(!$('modal').hidden&&$('mbox').innerHTML.includes('vxc:'))closeModal();vOpen=null}else{const e=$('vsec');if(e)e.textContent=Math.max(0,Math.ceil(VILX.sec-q.vt))+'초'}}}
// ── 화면
const vImg=(p,w,h,st)=>`<img src="assets/v2/${p}.png" width="${w}" height="${h}" alt="" style="width:${w}px;height:${h}px;image-rendering:pixelated;${st||''}">`;
const vLine=id=>{const V=VIL[id],m=vS().met[id]||1;return V.lines[Math.min(V.lines.length-1,m-1)]};
function vilOpen(qid){const q=vilQ(qid);if(!q||q.vreg)return false;const v=vS();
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
  <ul>${r.win?`<li>이 환자 진료비 ×${VILX.fee}</li>${r.g?'<li>보석 +'+r.g+'</li>':'<li class="muted">보석은 빌런마다 '+VILX.gemN+'번까지 받았어요</li>'}${id==='v2'?'<li>평판 ★+'+VILX.v2win+'</li>':''}`
  :`<li>말썽이 계속돼요</li>${r.pen?(r.pen.st!=null?'<li>평판 ★-'+r.pen.st+'</li>':'<li>나쁜 소문 +1</li>'):'<li class="muted">불이익은 하루 1번이라 오늘은 없어요</li>'}`}</ul>
  <div class="row">${B('mclose','확인','',false,'alt')}</div>`)}
function vilStory(id){const V=VIL[id];modal(`<h2>개과천선 · ${V.n}</h2><div class="vhead">${vImg(VILART.port(id),72,72)}${vImg(VILART.port(id,1),72,72)}</div>
  <p>“${V.lines[0]}”</p><p>“원장님 덕분에 생각이 바뀌었어요.”</p><p><b>“${V.fix}”</b></p><p class="muted">이제 단골이에요: ${V.reg.d}(상시) · 가끔 와서 진료비 ×${VILX.regFee}</p><div class="row">${B('mclose','좋아요')}</div>`)}
function vilBook(){const v=vS();modal(`<h2>빌런 수첩 ${hq('vil')}</h2><p class="muted">만날 때마다 도장 1개, ${VILX.met}개면 개과천선해서 단골이 돼요.</p>`+Object.keys(VIL).map(id=>{const V=VIL[id],m=Math.min(VILX.met,v.met[id]||0),r=v.reg[id];
  return `<div class="card vbook">${m?vImg(VILART.port(id,r),72,72):'<div class="vq">?</div>'}<div><h3>${m?V.n:'???'}</h3><p class="vst">${'●'.repeat(m)+'○'.repeat(VILX.met-m)}</p><p class="muted">${r?'단골: '+V.reg.d:m?V.d:'평판 Lv '+V.rl+'부터 와요'}</p></div></div>`}).join('')+`<div class="row">${B('mclose','닫기')}</div>`)}
function vilAct(k,v){if(k==='vxbook')return vilBook();
  if(k==='vxc'){const q=vilQ(vOpen);vOpen=null;if(!q)return closeModal();const r=vilDo(q,v);if(!r)return closeModal();vilRes(q,r,0);save()}}
// 대기 줄 표시: 말썽 중 번개 말풍선 + 빌런 아이콘(그림 원래 크기)
function vilDraw(q,x){if(!q.vil||q.vreg)return;const ph=(T>>3)&1;if(q.vs===1)putM(V2(VILART.bolt),x-4,J(310)-ph);if(q.vs)putM(V2(VILART.icon(q.vil)),x+4,J(310))}
