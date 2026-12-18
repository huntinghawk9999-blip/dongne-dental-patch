// 메뉴 시트·버튼·창
// ---------- 시트와 버튼 ----------
let tab=null,tswSel=null;// tswSel: 23.0.0 자리 바꾸기 첫 번째로 고른 직원
// 24.0.0: 창 아래끝을 실제 탭 윗선에 맞춰요(탭이 뜨거나 높이가 바뀌어도 겹치지 않게). 열 때와 화면 크기가 바뀔 때 불러요
function sheetFit(){const sh=$('sheet'),nv=document.querySelector&&document.querySelector('nav'),ap=$('app');if(!sh||sh.hidden||!nv||!ap||!nv.offsetHeight||!nv.getBoundingClientRect)return;sh.style.bottom=Math.max(0,Math.round(ap.getBoundingClientRect().bottom-nv.getBoundingClientRect().top))+'px'}
function openSheet(t,ri){tab=t;if(t==='staff'){S.appSeen=true}if(t==='fac')S.facSeen=1;$('sheet').hidden=false;sheetFit();if(typeof hqClose==='function')hqClose();renderSheet();hqAuto();document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tab===t));if(ri>=0){const el=document.getElementById('room'+ri);el&&el.scrollIntoView({block:'start'})}}
function closeSheet(){tab=null;$('sheet').hidden=true;if(typeof hqClose==='function')hqClose();if(typeof skTipClose==='function')skTipClose();document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-pressed','false'))}
const B=(act,label,sub,dis,cls,hold)=>`<button class="btn ${cls||''}" data-act="${act}"${hold?' data-hold="1"':''}${dis?' disabled':''}>${label}${sub?'<small>'+sub+'</small>':''}</button>`;
function roomsHTML(){
  return blkChip()+S.rooms.map((r,i)=>{
    if(!r.open)return `<div class="card" id="room${i}"><h3>진료실 ${i+1} <small>잠김</small></h3><p>평판 Lv${ROOM_LV[i]} 보스를 깨면 체어 1개로 시작하고, 오는 환자도 늘어요.</p><p class="muted">평판 Lv${ROOM_LV[i]} 보스를 깨면 열려요(지금 평판 Lv ${rlv()})</p></div>`;
    const ar=addchRl(i);
    return `<div class="card" id="room${i}"><h3>진료실 ${i+1} <small>진료비 ×${repFee().toFixed(2)}(평판) · 체어 ${r.n}개</small></h3>
    ${r.ch.slice(0,r.n).map((c,ci)=>`<div class="staff"><div><span class="nm">체어 ${ci+1}</span> <span class="muted">${c.g}세대 · Lv ${cl(c)}/${pCap(c)} · 속도 ×${chMult(c).toFixed(2)} · 진료비 +${Math.round((seatX(c)-1)*100)}%</span></div>${B('cinfo:'+i+':'+ci,'체어 올리기',genOK(c)?'세대를 바꿀 수 있어요':'체어 창 열기',false,'alt')}</div>`).join('')}
    <div class="row" style="margin-top:8px">${B('addch:'+i,'체어 들이기',r.n>=3?'3개 모두 있어요':(r.n+1)+'번째 체어 · '+chFee(i)+(ar>1?' · 평판 Lv '+ar:'')+(estTxt('chair')?' · '+estTxt('chair'):''),r.n>=3||S.money<cost.addch(i)||rlv()<ar,'ghost')}</div></div>`;
  }).join('')+decoCard()+unlockHTML()+'<p class="muted">체어 창에서 핸드피스를 올려요. 세대를 바꾸면 시트·무영등·카메라가 저절로 올라요. 올리기 버튼은 길게 누르면 연달아 사요. 진료팀(페이원장 1·위생사 '+TEAM.hyg+'·조무사 '+TEAM.aide+')이 어느 진료실이든 빈 체어를 맡아요(팀당 동시에 '+TEAM.chairs+'개).</p>';
}
// 22판(원장님 결정 '의사 진료도 함께'): 배치된 의사·위생사가 각각 할 수 있는 진료(열린 질환만)를 나눠 보여요
const canBy=(ri,t,ro)=>unl(t)&&skRoles(t).includes(ro)&&S.staff.some(s=>act1(s)&&hasR(s,ri,ro)&&skL(s,t)>0);
const canIco=(ri,ro,z,ci)=>Object.keys(TR).filter(t=>(ci==null||chairOK(ri,ci,t))&&canBy(ri,t,ro)).map(t=>'<span style="white-space:nowrap">'+icoN(t,z)+'</span>').join(' ');
const canHTML=(ri,z,ci)=>{const d=canIco(ri,'doc',z,ci),h=canIco(ri,'hyg',z,ci);return d||h?'<b>의사</b> '+(d||'없음')+' · <b>위생사</b> '+(h||'없음'):''};
// 22판 체어(chair-growth-v2-plan.md 3절): 핸드피스 줄만 단추, 보조 3종은 세대 따라 · 상한이면 [세대 바꾸기]
const PIMG=(f,w)=>`<img src="assets/v2/chair_gen/ui/${f}.png" width="${w}" height="${w}" alt="" style="image-rendering:pixelated;vertical-align:middle">`;
const pEff={hp:L=>'속도 ×'+(1+PART.hp*(L-1)).toFixed(2),seat:g=>'진료비 +'+Math.round(PART.seat*(g-1)*100)+'%',lit:g=>'감속 완화 '+Math.round(PART.lit*(g-1)*100)+'%',cam:g=>'고가 진료 ×'+(1+PART.cam*(g-1)).toFixed(2)};
function chairInfo(ri,ci,up){const r=S.rooms[ri],c=r.ch[ci],p=c.p,L=pt(c).hp,cap=pCap(c),nx=genNext(c),why=genWhy(c),mx=L>=cap,co=cost.cup(c);
  const ic=k=>`<span style="position:relative;display:inline-block">${PIMG(PART.ico[k],32)}${up===k?`<span style="position:absolute;right:-6px;top:-6px">${PIMG('plus0',16)}</span>`:''}</span>`;
  const hp=`<div class="staff"><div>${ic('hp')} <span class="nm">${PART.n.hp}</span> <span class="muted">Lv ${L}/${cap} · ${pEff.hp(L)}${mx?'':' → ×'+(1+PART.hp*L).toFixed(2)}</span></div>${B('cup:'+ri+':'+ci+':hp','올리기',mx?'상한이에요':fmt(co)+(estTxt('cup',PART.hp/chMult(c))?' · '+estTxt('cup',PART.hp/chMult(c)):''),mx||S.money<co,'alt',1)}</div>`;
  const sub=k=>`<div class="staff"><div>${ic(k)} <span class="nm">${PART.n[k]}</span> <span class="muted">Lv ${c.g} · 세대 따라 오름 · ${pEff[k](c.g)}${nx?' · 다음 세대 '+pEff[k](c.g+1).replace(/^[^×+0-9]+/,''):''}</span></div></div>`;
  const bt=!mx?B('cauto:'+ri+':'+ci,'돈 되는 만큼 올리기','핸드피스 · '+fmt(co)+'부터',S.money<co,'ghost'):nx?B('cgen:'+ri+':'+ci,(c.g+1)+'세대로 바꾸기',fmt(nx.c),!!why||S.money<nx.c,'ghost'):'';
  modal(`<h2>진료실 ${ri+1} · 체어 ${ci+1} </h2><p>${PIMG('badge'+c.g,16)} ${c.g}세대 · Lv ${L}/${cap} · 속도 ×${chMult(c).toFixed(2)}</p>${hp}${['seat','lit','cam'].map(sub).join('')}<p class="muted">${!nx?'마지막 세대예요':why||(c.g+1)+'세대로 바꾸면 핸드피스 상한이 Lv '+Math.min(PART.max,(c.g+1)*PART.per)+'로 올라요'}</p>${p?`<p>지금 진료 중: ${trName(p)} · ${STEPS[c.s].n} 단계</p>`:''}<div class="row">${B('mclose','닫기','',false,'ghost')}${bt}</div>`,()=>chairInfo(ri,ci,up))
}
function unlockHTML(){
  const ok=c=>c?'<b style="color:var(--dk-mint,#1e7a6e)">✓</b>':'<b style="color:var(--dk-red,#a02a2a)">·</b>';
  const rows=Object.keys(TR).map(t=>{const d=TR[t];
    if(unl(t))return `<p>${ok(1)} ${icoN(t,24)} <small class="muted">열림 · ${ROLE[d.need].n} 필요</small></p>`;
    return `<p>${ok(0)} 잠김 · ${icoN(t,24)} <small class="muted">진료비 ${fmt(d.fee)}</small> <br><small>${unlText(t)||'기본 진료'}</small></p>`}).join('');
  return `<div class="card"><h3>진료 해금 ${hq('tr')}</h3><p class="muted">처음에는 스케일링·충치 치료·불소 도포를 할 수 있어요. 평판 레벨을 올리면 새 진료가 열려요. 평판 Lv 75부터 질환 2개, Lv 140부터 3개까지 겹친 환자가 와요.</p>${rows}</div>`;
}
const nmSpan=x=>x.nm?`<span class="nm" data-act="nmpic:${x.nm}" style="cursor:pointer">${x.name}<img src="assets/v2/ui/named_badge.png" width="12" height="12" alt="네임드" style="width:12px;height:12px;image-rendering:pixelated;vertical-align:middle;margin-left:3px"></span>`:`<span class="nm">${x.name}</span>`;
function staffHTML(){
  const apps=S.apps.map((a,i)=>{
    return `<div class="staff"><div><span class="tag ${a.role}">${ROLE[a.role].n}</span> ${nmSpan(a)} <span class="muted">${stIco('level','레벨')}${a.lv}</span>${a.st&&a.st.rare?` <b style="color:var(--dk-gold2,#c98a00)">${a.st.rare==='all'?'고른 인재':'특기 인재'}</b>`:''}<br><small class="muted">월급 ${fmt(payOf(a))}</small>${statHTML(a)}${tkHTML(a)}</div>${B('hire:'+i,'채용',fmt(cost.hire(a))+(estTxt('hire',a)?' · '+estTxt('hire',a):''),S.money<cost.hire(a))}<div class="row" style="grid-column:1/-1">${B('drop:'+i,'돌려보내기','자리 비우기',false,'ghost')}</div></div>`}).join('')||'<p class="muted">지원자가 없어요. 구인 공고를 내면 지원자가 와요.</p>';
  const jr=S.jobRole||'any',RN={any:'전체',doc:'페이원장',hyg:'치과위생사',aide:'간호조무사',desk:'데스크'};
  const job=S.job?`<p><b>${JOB[S.job.k].n} 진행 중</b> · 남은 지원자 ${S.job.left}명 · 다음 지원자 ${hm(Math.max(0,S.job.next-Date.now()))} 뒤</p>${gemAceBtn()}`:`<div class="row">${Object.keys(RN).map(r=>B('jobrole:'+r,RN[r],r===jr?'선택됨':'',false,r===jr?'':'alt')).join('')}</div>`+Object.entries(JOB).filter(([k])=>k!=='gap'&&k!=='max').map(([k,j])=>{const c=jobCost(k),lock=rlv()<j.rl,full=S.apps.length>=JOB.max;return B('job:'+k,j.n,lock?'평판 Lv '+j.rl+'부터':full?'지원자 자리가 꽉 찼어요':'지원자 '+j.num+'명'+(j.up?' · 수준 +'+j.up:'')+' · '+fmt(c),lock||full||S.money<c)}).join('');
  const list=S.staff.map(s=>{const where=s.role==='desk'?(s.off?'대기 중 · 접수 데스크를 눌러 배치':'접수 데스크'):tmWhere(s);
    const tag=s.temp?' <span class="muted">(대체 인력)</span>':'';
    return `<div class="staff"><div><span class="tag ${s.role}">${ROLE[s.role].n}</span> ${nmSpan(s)}${tag} <span class="muted">${stIco('level','레벨')}${s.lv} · ${where}${s.temp?'':' · 월급 '+fmt(payOf(s))} · 근속 ${tenure(s)}일${s.temp?'':' · 성장까지 '+(GROW.every-tenure(s)%GROW.every)+'일'}${sulk(s)?' · 갈등으로 속도 -'+Math.round(sulk(s)*100)+'%':''}</span>${statHTML(s)}${tkHTML(s)}</div><div></div>
    <div class="row" style="grid-column:1/-1">${s.temp||!s.tk?'':trainOn(s)?B('trad:'+s.id,S.noAds?'바로 연수 끝내기':'▶ 광고로 연수 끝내기','연수 중 · '+Math.ceil((s.train.until-Date.now())/60000)+'분 남음',adLeft()<=0,'gold')+B('gemtr:'+s.id,'보석으로 끝내기',gemP(gemTrCost(s)),false,gemCls(gemTrCost(s))):(trainList(s).length?B('train:'+s.id,'진료 연수','스킬 +1 · 자리 비움',tutOn(),'ghost'):'')}${TEAM.swap&&!s.temp&&(s.role==='hyg'||s.role==='aide')&&S.staff.filter(o=>o.role===s.role&&!o.temp).length>1?B('tsw:'+s.id,tswSel===s.id?'바꿀 상대 고르는 중':'자리 바꾸기',tswSel===s.id?'다시 누르면 그만둬요':tswSel&&stf(tswSel)&&stf(tswSel).role===s.role?'여기와 바꾸기':'같은 직군과 팀 자리 바꾸기',false,'ghost'):''}${s.temp?'':B('slv:'+s.id,'레벨업',s.lv>=MAX.slv?'최고 레벨':'속도 +12% · '+fmt(cost.slv(s))+(estTxt('slv',s)?' · '+estTxt('slv',s):''),s.lv>=MAX.slv||S.money<cost.slv(s),'',1)}</div></div>`}).join('');
  const boss=`<div class="card"><h3>대표원장${stT().F?` <img src="assets/v2/study/misc/badge_doctor.png" width="16" height="16" alt="박사" style="width:16px;height:16px;image-rendering:pixelated;vertical-align:middle">`:""} <small>나</small></h3><p class="muted">병원 전체를 운영해요.${viceSeen()?' 직원과 별도로 부원장을 영입하면 자리를 비운 동안에도 병원이 더 오래 자동으로 돌아가요.':''}</p>${viceHTML()}</div>`;
  return boss+gachaCard()+(S.apps.length?`<div class="card"><h3>면접 본 신입 <small>${S.apps.length}명</small></h3>${apps}</div>`:'')+`
  <div class="card"><h3>우리 직원 ${hq('crew')} <small>${staffN()}명</small></h3><p>${dateTxt(dayNo())} · 다음 월급날 ${monOf(dayNo())+1}월 1일 · 한 달 월급 ${fmt(payroll().reduce((m,x)=>m+payOf(x),0))}${(S.owed||0)>0?' · <b>밀린 월급 '+fmt(S.owed)+'</b>':''} · 월 임대료·관리비 ${fmt(rentOf())} · 세금은 지난달 수입의 ${Math.round(SPEND.tax*100)}%${(S.dues||0)>0?' · <b>밀린 임대료·세금 '+fmt(S.dues)+'</b>':''}${S.decor?' · 인테리어 '+S.decor+'단계':''}</p>${teamLine()}<p class="muted">할 수 있는 진료(치과 전체): ${canHTML(0,20)||'없음'}</p>${list}</div>`;
}
function facHTML(){const dk=deskP(),dks=S.staff.filter(s=>s.role==='desk'),no='코디네이터를 배치해 주세요',ok=Math.round((1-lockShare())*100),okC=ok>=80?'var(--dk-mint,#1e7a6e)':ok>=50?'var(--dk-gold2,#c98a00)':'var(--dk-red,#a02a2a)',bd=S.bad||0;
  // 11.5판(사용자 요청): 코디네이터 배치는 접수 데스크 메뉴에서. 배치돼 있어야 시설 업그레이드와 효과가 켜져요
  const drow=s=>{const here=atDesk(s);return B('desk:'+s.id,`<span class="tag desk">${ROLE.desk.n}</span> ${s.name} <span class="muted">Lv ${s.lv}</span>`,here?'데스크 근무 중 · 누르면 대기로 빼요':dk?'자리가 꽉 찼어요':'대기 중 · 누르면 데스크로 와요',!!s.leave||(!here&&!!dk),here?'':'ghost')};
  return `<div class="card"><h3>치료 가능률 ${hq('rate')} <b style="color:${okC}">${ok}%</b>${bd>0?` <small style="color:var(--dk-red,#a02a2a)">나쁜 소문 ×${bd.toFixed(1)} · ${Math.ceil(BAD.sec-(S.badT||0))}초 뒤 -1</small>`:''}</h3><p class="muted">지금 평판(Lv ${rlv()})에서 오는 환자 중 바로 받을 수 있는 비율이에요.${bd>0?' 나쁜 소문으로 환자 유입 -'+Math.round(BAD.arr*bd*100)+'% · 진료비 -'+Math.round(BAD.fee*bd*100)+'%.':' 못 받는 환자가 떠나면 인내심이 줄어요.'}</p></div>
  <div class="card"><h3>코디네이터 배치 <small>${dk?'근무 중':'비어 있음'}</small></h3><p>코디네이터가 데스크에 있어야 대기실·접수 데스크 업그레이드를 할 수 있고 그 효과도 켜져요. 비어 있으면 Lv1 기준으로 돌아가요.</p>${dks.length?dks.map(drow).join(''):'<p class="muted">코디네이터가 없어요. 직원 메뉴에서 데스크 코디네이터를 채용해 주세요.</p>'}</div>
  <div class="card"><h3>대기실 ${hq('wait')} <small>Lv ${S.wLv}${dk?'':' · 효과 꺼짐'}</small></h3><p>의자 ${seats()}개, 환자가 참는 시간 ${Math.round((1+.15*(wL()-1))*100)}%</p><p class="muted">${Object.values(AGE).map(a=>a.n+' '+Math.round(a.pat*(1+.15*(wL()-1)))+'초').join(' · ')}</p>${B('w','대기실 꾸미기',S.wLv>=MAX.w?'최고 단계':!dk?no:'의자 +1, 인내심 +15% · '+fmt(cost.w()),S.wLv>=MAX.w||!dk||S.money<cost.w())}</div>
  <div class="card"><h3>접수 데스크 <small>Lv ${S.dLv}${dk?'':' · 효과 꺼짐'}</small></h3><p>자리를 비워도 ${offTxt()}까지 수익이 쌓여요${vicesA().length?' (부원장 +'+hms((offH()-capH())*3600000)+' 포함)':''}. 오는 환자 +${Math.round(LOAD.desk*(dL()-1)*100)}%</p>${B('d','접수 데스크 업그레이드',S.dLv>=MAX.d?'최고 단계':!dk?no:'방치 상한 +10분 · '+fmt(cost.d()),S.dLv>=MAX.d||!dk||S.money<cost.d())}</div>
  <div class="card"><h3>병원 홍보${promoOn()?' <small>'+PROMO[S.promo.k].n+(promoN(S.promo)>1?' ×2':'')+' 중 · '+hm(S.promo.until-Date.now())+' 남음</small>':''}</h3><p>일정 기간 환자가 더 빨리 와요. 한 번에 하나만 켜지고, 같은 홍보는 2번까지 겹쳐요. 자선 진료는 공짜지만 진료비를 안 받고 평판을 더 얻어요.</p><p class="muted">체어·직원이 모자라면 대기실이 차서 기다리다 돌아가는 환자도 늘어요.</p>${Object.entries(PROMO).map(([k,p])=>{const c=promoCost(k),rest=p.free&&promoRest();return B('promo:'+k,p.n,(p.free?'유입 ×2 · 진료비 0원 · 평판 경험치 ×'+p.rx+' · '+p.days+'일'+(rest?' · '+hm(rest)+' 뒤 다시':' · 무료'):promoTxt(k)+' · '+p.days+'일 · '+fmt(c)+(p.gem?' + 보석 '+p.gem:'')),!!rest||S.money<c||(p.gem&&(S.gem||0)<p.gem))}).join('')}</div>
  <div class="card"><h3>기록</h3><p>진료한 환자 ${S.served.toLocaleString('ko-KR')}명 · 놓친 환자 ${S.missed.toLocaleString('ko-KR')}명 · 평판 Lv ${rlv()}</p>${S.lastDay?`<p>최근 정산(${S.lastDay.n>1?S.lastDay.from+'~'+S.lastDay.to+'일차':S.lastDay.from+'일차'}): ${fmt(S.lastDay.earned)} · 환자 ${S.lastDay.served}명 · 놓친 환자 ${S.lastDay.missed}명</p>`:''}<p class="muted">하루는 실제 ${DAY/60000}분이에요. 하루가 끝날 때마다 그날을 정산해요.</p><p class="muted">평판이 오를수록 진료비와 오는 환자가 조금씩 늘어요(지금 진료비 +${Math.round((repFee()-1)*100)}%, 오는 환자 분당 ${(60/arrival()).toFixed(1)}명). 진료실 2는 평판 Lv${ROOM_LV[1]}, 진료실 3은 평판 Lv${ROOM_LV[2]} 보스를 깨면 열려요.</p></div>`;
}
function helpHTML(){
  // 22판(P8·튜토리얼 문구 계획): 도움말은 5줄 요약, 자세한 건 [?]
  return `<div class="card"><h3>이렇게 해요</h3><p>1. 대기 환자를 눌러 빈 체어에 앉혀요. 가만히 두면 직원이 받아요. ${hq('wait')}</p>
  <p>2. 진료 중인 체어를 누르면 빨라져요(길게 누르면 계속). 반짝 치아·응급 환자는 바로 눌러요.</p>
  <p>3. 치료할수록 평판이 올라요. 평판 10마다 보스가 와요. ${hq('tr')}</p>
  <p>4. 직원·체어·시설을 늘려 병원을 키워요. 새 기능은 쓸 수 있을 때 하나씩 열려요. ${hq('spd')}</p>
  <p>5. 하루는 ${DAY/60000}분, 매월 1일에 월급·임대료·세금이 나가요. ${hq('day')}</p></div>
  <div class="card"><h3>1차 시제품 범위</h3><p class="muted">진료실 3개, 진료 13종(평판 해금), 직원·부원장·진료스킬·연수, 각종 이벤트, 오프라인 정산, 자동 저장, 8비트 소리를 지원해요.</p></div>
  ${obOn()?`<div class="card"><h3>체험 건너뛰기</h3><p class="muted">처음 30초 체험을 끝내고 바로 시작해요.</p>${B('tutskip','체험 건너뛰기','',false,'alt')}</div>`:''}
  ${TEST?`<div class="card"><h3>처음부터 다시 <small>테스트 버전 전용</small></h3><p class="muted">저장된 진행을 지우고 첫 화면과 안내부터 다시 시작해요.</p>${B('reset','처음부터 다시 하기','',false,'ghost')}</div>`:''}`;
}
// 9.4판: 길게 누르는 중에는 시트 전체를 다시 그리지 않고 누른 버튼만 고쳐요.
// 전체를 다시 그리면 손가락 아래 버튼이 지워져서, 손을 뗀 신호가 사라지고 반복이 안 멈췄어요
function renderSheet(){if(!tab)return;if(hold&&hold.el&&hold.el.isConnected){softHold();return}$('stitle').textContent={rooms:'진료실',staff:'직원',fac:'시설',help:'도움말'}[tab];const sb=$('sbody'),top=sb.scrollTop;morph(sb,{rooms:roomsHTML,staff:staffHTML,fac:facHTML,help:helpHTML}[tab]());sb.scrollTop=top}

function spend(c){if(S.money<c){sfx('no');return false}S.money-=c;sfx('buy');return true}
function act(a){
  const [k,v,w,x]=a.split(':'),n=+v;
  if(gachaAct(k,v)||qAct(k,v)||themeAct(k,v)||decoAct(k,v))return;
  if(k.startsWith('xr')){xrAct(k,n,w);return}if(k.startsWith('e2')){e2Act(k,n,w);return}if(k.startsWith('gem')){gemAct(k,n,w);return}if(k==='score'){modal(scoreHTML());return}if(k==='hq'){hqShow(v);return}if(k==='news'){newsShow();return}if(k.startsWith('vx')){vilAct(k,v);return}if(k==='upd'){updAct(v);return}
  if(k==='bug'||k==='errx'){bugAct(k,v);return}// 22판 제보(21-bug.js)
  if(k==='close')return closeSheet();
  if(k==='goal'){ngGo();return}
  if(k==='cinfo'){chairInfo(n,+w);return}
  if(k==='cup'||k==='cauto'||k==='cgen'){const c=S.rooms[n]&&S.rooms[n].ch[+w];let up='';// 22판: cup:방:체어(:hp) 핸드피스 한 칸 · cauto 돈 되는 만큼 · cgen 세대 바꾸기
    if(c){const buy=()=>pt(c).hp<pCap(c)&&spend(cost.cup(c))?(c.parts.hp++,up='hp',true):false;
      if(k==='cup')buy();
      else if(k==='cauto'){for(let i=0;i<60&&buy();i++);}
      else if(genOK(c)&&spend(genCost(c))){c.g++;pt(c);c.swapT=Date.now();sfx('up');toast(c.g+'세대 체어로 바꿨어요');gemGive(GEM.gen[c.g],c.g+'세대 체어 첫 교체','gen'+c.g)}}
    if(!$('modal').hidden){chairInfo(n,+w,up);save();return}}
  else if(k==='addch'){const r=S.rooms[n];if(r.open&&r.n<3&&rlv()<addchRl(n)){toast('평판 Lv '+addchRl(n)+' 이상이어야 진료실 '+(n+1)+'에 체어를 들일 수 있어요');sfx('no');return}if(r.open&&r.n<3&&r.lv<addchLv(n)){toast('진료실 '+(n+1)+ju((n+1),'이','가')+' Lv '+addchLv(n)+ju(addchLv(n),'이','가')+' 되어야 체어를 들일 수 있어요');sfx('no');return}if(r.open&&r.n<3&&spend(cost.addch(n))){if(n===1)S.r2free=0;r.n++;r.ch.push(chairObj());closeModal();toast('진료실 '+(n+1)+'에 체어를 들였어요')}}
  else if(k==='askopen'){closeSheet();askOpen(n);return}
  else if(k==='open'){askOpen(n);return}
  else if(k==='promo'){const p=PROMO[v];if(!p)return;const old0=promoOn();if(p.free&&old0&&old0.k===v){toast(p.n+'은 겹치지 않아요');sfx('no');return}if(p.free&&promoRest()){toast(p.n+'은 '+hm(promoRest())+' 뒤에 다시 할 수 있어요');sfx('no');return}if(p.gem&&(S.gem||0)<p.gem){gemShort(p.gem);return}const c=promoCost(v);if(spend(c)){if(p.gem)gemSpend(p.gem,p.n);const old=promoOn();if(old&&old.k===v){const n0=promoN(old);old.n=Math.min(PROMO_STACK,n0+1);old.until+=p.days*DAY;old.told=0;S.arrT=Math.min(S.arrT||0,arrival());sfx('buy');toast(old.n>n0?p.n+' 2번 겹침! 환자 유입 +'+Math.round(p.x*old.n*100)+'% · 기간 '+p.days+'일 더':p.n+' 기간만 '+p.days+'일 더(효과는 2번까지만 겹쳐요)');return}
    qAdd('pr_'+v);S.promo={k:v,n:1,from:Date.now(),until:Date.now()+p.days*DAY};if(p.free)S.promoRest=S.promo.until+p.rest*DAY;S.arrT=Math.min(S.arrT||0,arrival());sfx('buy');toast(p.n+' 시작! '+p.days+'일 동안 환자 유입 +'+Math.round(p.x*100)+'%'+(p.free?' · 진료비 0원 · 평판 경험치 ×'+p.rx:'')+(old?' ('+PROMO[old.k].n+ju(PROMO[old.k].n,'은','는')+' 끝남)':''))}}
  else if(k==='w'){if(deskP()&&S.wLv<MAX.w&&spend(cost.w())){S.wLv++;decoSync()}}
  else if(k==='d'){if(deskP()&&S.dLv<MAX.d&&spend(cost.d()))S.dLv++}
  else if(k==='desk'){const s=S.staff.find(s=>s.id===n);if(!s||s.role!=='desk'||s.leave)return;
    if(atDesk(s))s.off=1;else if(deskP()){sfx('no');toast('접수 데스크에는 코디네이터 1명만 앉아요');return}else delete s.off;
    sfx('tap');save();tab&&renderSheet();return}
  else if(k==='polmed'){polEnd(true);return}
  else if(k==='polleave'){polEnd(false);return}
  else if(k==='job'){const j=JOB[v];if(!j||S.job)return;if(rlv()<j.rl){toast(j.n+ju(j.n,'은','는')+' 평판 Lv '+j.rl+'부터 할 수 있어요');sfx('no');return}if(S.apps.length>=JOB.max){toast('지원자 자리가 꽉 찼어요');sfx('no');return}const c=jobCost(v);if(spend(c)){S.job={k:v,role:S.jobRole||'any',left:j.num,next:Date.now()};sfx('buy');toast(j.n+ju(j.n,'을','를')+' 냈어요. 지원자가 '+JOB.gap/1000+'초마다 와요')}}
  else if(k==='jobrole'){S.jobRole=v}
  else if(k==='drop'){if(S.apps[n]){S.apps.splice(n,1)}}
  else if(k==='hire'){const ap=S.apps[n];if(!ap)return;if(spend(cost.hire(ap))){S.staff.push({id:++S.seq,role:ap.role,lv:ap.lv,name:ap.name,hired:Date.now(),st:{...ap.st},...(ap.tk?{tk:{...ap.tk}}:{}),...(ap.nm?{nm:ap.nm}:{}),...(ap.role==='desk'&&deskP()?{off:1}:{})});S.apps.splice(n,1);if(ap.nm){const s0=S;setTimeout(()=>{if(S===s0)gemGive(GEM.named,'네임드 첫 영입','named:'+ap.nm)},2300)};toast(ap.name+' '+ROLE[ap.role].n+ju(ROLE[ap.role].n,'을','를')+' 채용했어요'+(ap.role==='desk'?(S.staff[S.staff.length-1].off?' (대기 중 · 접수 데스크에서 바꿔 앉혀요)':''):(teamFix(),' ('+tmWhere(S.staff[S.staff.length-1]).split(' · ')[0]+')')))}}// 23.0.0: 진료팀에 자동으로 들어가요
  else if(k==='tsw'){const s=stf(n);if(!s)return;if(!tswSel||tswSel===n||!stf(tswSel)||stf(tswSel).role!==s.role){tswSel=tswSel===n?null:n;if(tswSel)toast('자리를 바꿀 같은 직군 직원을 눌러요')}
    else{const o=stf(tswSel);tswSel=null;if(teamSwap(o.id,s.id)){sfx('tap');toast(o.name+ju(o.name,'과','와')+' '+s.name+' 자리를 바꿨어요')}else{sfx('no');toast('같은 팀끼리는 바꿀 수 없어요')}}}
  else if(k==='cpk'||k==='cex'||k==='cgo'){consAct(k,v);return}
  else if(k==='train'){const s=S.staff.find(s=>s.id===n);if(s)modal(trainHTML(s));return}
  else if(k==='trgo'){const s=S.staff.find(s=>s.id===n);if(!s||trainOn(s))return;const c=trainCost(s,w);if(c&&spend(c)){const to=skL(s,w)+1;s.train={t:w,lv:to,until:Date.now()+trMin(to)*60000};S.trN=(S.trN||0)+1;closeModal();toast(s.name+' '+TR[w].n+' 연수를 떠났어요('+trMin(to)+'분 · 그동안 자리 비움)')}}
  else if(k==='trad'){const s=S.staff.find(s=>s.id===n);if(s&&trainOn(s))adShow(()=>{if(s.train)s.train.until=Date.now();trainTick()})}
  else if(k==='slv'){const s=S.staff.find(s=>s.id===n);if(s&&s.lv<capLv(s)&&spend(cost.slv(s))){s.lv++;qAdd('lvup');if(!$("modal").hidden&&/직원 인벤토리|★/.test($("mbox").textContent))modal(invDHTML(s.id))}}
  else if(k==='reset'){if(TEST)confirmReset();return}
  else if(k==='exp'){save();const c='DD1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));modal(`<h2>기록 코드</h2><p class="muted">아래 코드를 전부 복사해서 옮길 곳의 '기록 코드 불러오기'에 붙여 넣어요.</p><textarea id="xcode" readonly rows="5" style="width:100%">${c}</textarea><div class="row">${B('expcp','복사하기')}${B('mclose','닫기','',false,'ghost')}</div>`);return}
  else if(k==='expcp'){const t=$('xcode');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>toast('복사했어요'),()=>{try{document.execCommand('copy');toast('복사했어요')}catch(e){toast('길게 눌러 직접 복사해 주세요')}});return}
  else if(k==='imp'){modal(`<h2>기록 코드 불러오기</h2><p class="muted">지금 기록은 불러온 기록으로 바뀌어요.</p><textarea id="xcode" rows="5" style="width:100%" placeholder="DD1:로 시작하는 코드"></textarea><div class="row">${B('impgo','불러오기')}${B('mclose','그만두기','',false,'ghost')}</div>`);return}
  else if(k==='impgo'){let n=null;try{const c=$('xcode').value.trim();if(c.startsWith('DD1:'))n=migrate(JSON.parse(decodeURIComponent(escape(atob(c.slice(4))))))}catch(e){}
    if(!n){sfx('no');toast('코드가 올바르지 않아요');return}S=n;sel=null;closeModal();closeSheet();settle(Date.now()-S.savedAt);save();cloudSave(true);toast('기록을 불러왔어요');return}
  else if(k==='claim'){claim();leaveCheck();return}
  else if(k==='mkeep'||k==='mlet'||k==='mraise'||k==='mdeny'){const s=S.staff.find(x=>x.id===n);S.mevt=null;closeModal();if(s){
    if(k==='mkeep'){s.raise=(s.raise||1)*MENT.keep;s.grudge=0;toast(s.name+ju(s.name,'이','가')+' 남기로 했어요. 월급 '+fmt(payOf(s)))}
    else if(k==='mlet'){S.staff=S.staff.filter(x=>x.id!==s.id);toast(s.name+ju(s.name,'이','가')+' 퇴사했어요')}
    else if(k==='mraise'){s.raise=(s.raise||1)*MENT.ask;toast(s.name+' 월급이 '+fmt(payOf(s))+'이 됐어요')}
    else{s.grudge=Date.now()+MENT.grudgeDays*DAY;toast(s.name+ju(s.name,'이','가')+' 서운해해요. '+MENT.grudgeDays+'일 동안 퇴사 확률이 올라가요')}}}
  else if(k==='syes'||k==='sno'){spendDo(k==='syes');return}
  else if(k==='vhire'){if(vicesA().length<VICE.num&&rlv()>=VICE.rl&&spend(hireViceCost())){const v=vcand();v.since=Date.now();S.vices.push(v);S.vcand=null;sfx('up');toast('부원장 '+v.name+ju(v.name,'을','를')+' 영입했어요. 자리를 비워도 '+offTxt()+'까지 병원이 돌아가요')}}
  else if(k==='vlv'){const v=vicesA().find(x=>x.id===n)||vicesA()[0];if(v&&v.lv<VICE.max&&spend(viceCost(v)))v.lv++}
  else if(k==='mclose')return closeModal();
  else if(k==='nmpic'){const d=NAMED[v];if(!d)return;
    const tks=d.tk||NSK[v]?`<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;margin:6px 0">${(x=>uqIco(x,'nm'+v)+Object.keys(x.tk).filter(t=>TR[t]).map(t=>tkIco(x,t,'nm'+v)).join(''))({nm:v,tk:d.tk||{}})}</div>`:'';
    modal(`<div class="nmpic" style="text-align:center"><img src="assets/v2/named/portrait_v3/${v}.jpg" onerror="this.remove()" width="160" height="200" alt="${d.n}" style="width:160px;height:auto;image-rendering:auto;border-radius:6px"><h2 style="margin:6px 0 4px">${d.n} <small class="muted">${ROLE[d.role].n}</small></h2><p>${d.intro}</p>${tks}<p><b>고유 효과: </b>${d.fx}</p></div><div class="row">${B('mclose','닫기')}</div>`);return}
  else if(k==='away'){sendAway(n);closeModal();sel=null;return}
  else if(k==='doreset'){if(!TEST)return;try{localStorage.removeItem(KEY)}catch(e){}
    // 21.0.x 테스터 ①: 직전 판 알림·늦게 주는 보석 타이머를 지워요
    {clearTimeout(toast.h);const t=$('toast');if(t){t.classList.remove('on');t.textContent=''}if(typeof gemRT!=='undefined'){clearTimeout(gemRT);gemRT=0;gemRl=0}if(typeof scMT!=='undefined'){clearTimeout(scMT);scMT=0;scMV=0}}S=Object.assign(fresh(),{noAds:S.noAds,boost:0,fast:false});adEnd=0;sel=null;drag=null;closeModal();closeSheet();save();cloudSave(true);if(typeof inStart==='function')inStart();return}// 23.1판: 새 게임처럼 인트로 전체 → 원장 고르기 → 30초 체험
  else if(k==='start0'){S.intro=false;S.tut=0;S.ob=null;S.ul={all:1};closeModal();save();return}// 체험 없이 모든 기능 열기(시험·개발용, 화면 단추 없음)
  else if(k==='tutskip'){if(S.ob){S.ob=null;S.t2=0}closeSheet();save();tutUI();toast('체험을 건너뛰었어요. 기능은 쓸 수 있을 때 하나씩 열려요');return}// 22판 P2: 설정(도움말 창)의 체험 건너뛰기
  else if(k==='menu'){menuToggle();return}
  else if(k==='set'){menuClose();modal(setHTML(),()=>modal(setHTML()));return}
  else if(k==='stbook'){menuClose();modal(dexHTML());return}// 뽑기 2판 인벤토리가 들어오면 그쪽으로
  else if(k==='savebox'){menuClose();modal(saveHTML());return}
  else if(k==='credit'){menuClose();modal(creditHTML());return}
  else if(k==='fps'){S.fps=+v;save();modal(setHTML());return}
  else if(k==='sfxon'){snd.sfx=snd.sfx===false;sndSave();sndApply();modal(setHTML());return}
  else if(k==='help'){tab==='help'?closeSheet():openSheet('help');return}// 22판 P8: 위쪽 ?
  else if(k==='stats')return modal(statsHTML(),()=>modal(statsHTML()));// 22판 QA: 열린 동안 숫자만 1초마다 갱신(morph)
  else if(k==='repbuy'){if(obOn()&&rlv()<2){rxAdd(XPREP[1]-(S.rx||0));return}return modal(repHTML(),()=>modal(repHTML()))}// 25.0.0: 평판은 치료 경험치로 올라요. 첫 30초 체험만 Lv2를 선물로 채워요
  else if(k==='rxev'||k==='boss')return repAct(k);
  else if(k==='snd'){setSound(!snd.on);renderSheet();if(!$('modal').hidden&&$('mbox').querySelector('.setw'))modal(setHTML());return}
  else if(k==='spd'){if(S.noAds){S.fast=!fastOn();sfx('tap');save();return}return modal(spdHTML(),()=>modal(spdHTML()))}
  else if(k==='spdset'){S.fast=!fastOn();save();return closeModal()}
  else if(k==='adwatch'){adEnd=Date.now()+BOOST.adSec*1000;return modal(`<h2>광고 보는 중</h2><div class="adbox">시제품 모의 광고<b id="adsec">${BOOST.adSec}초</b>실제 광고가 아니에요</div><p class="muted">끝나면 2배속 ${BOOST.min}분을 받아요.</p>`)}
  else if(k==='adbuy')return modal(`<h2>광고 제거 구입</h2><p>2배속을 시간 제한 없이 쓸 수 있어요.</p><p>광고 보상(샘플·깜짝 손님·필름·연수 단축 등)도 광고 없이 바로 받아요.</p><p class="muted">시제품이라 실제 결제는 없어요. 누르면 산 것으로 저장만 해요.</p><div class="row">${B('adbuyok','산 것으로 하기','모의 구입')}${B('mclose','닫기','','','ghost')}</div>`)
  else if(k==='adbuyok'){S.noAds=true;S.fast=true;save();closeModal();sfx('buy');toast('광고 제거! 2배속을 무한으로 써요');return}
  else if(k==='blkgo'){blkGo(v);return}
  else if(k==='spec'){if(S.specCh||!SPEC[v]||S.spec===v)return;S.spec=v;S.specCh=1;save();sfx('buy');toast('전공을 '+SPEC[v].n+'(으)로 바꿨어요');modal(setHTML());return}
  else if(k==='vib'){S.vib=S.vib?0:1;if(S.vib)feel(2,{snd:null});save();renderSheet();return}
  else if(k==='lowfx'){S.lowFx=S.lowFx?0:1;save();renderSheet();if(!$('modal').hidden&&$('mbox').querySelector('.setw'))modal(setHTML());return}
  else if(k==='bgm'){snd.bgm=!snd.bgm;sndSave();sndApply();renderSheet();if(!$('modal').hidden&&$('mbox').querySelector('.setw'))modal(setHTML());return}
  save();renderSheet();
}
let hold=null;
const HOLD={delay:420,every:110,maxMs:20000};
// 반복을 멈추면, 반복이 한 번이라도 됐으면 시트를 한 번 새로 그려요
function stopHold(){if(!hold)return;const h=hold;clearTimeout(h.t);clearInterval(h.i);hold=null;if(h.fired)renderSheet()}
function softHold(){const h=hold,el=h.el,tmp=document.createElement('div');tmp.innerHTML={rooms:roomsHTML,staff:staffHTML,fac:facHTML,help:helpHTML}[tab]();
  const nb=tmp.querySelector&&tmp.querySelector('[data-act="'+h.a+'"]');if(!nb){stopHold();return}el.innerHTML=nb.innerHTML;el.disabled=nb.disabled;if(nb.disabled)stopHold()}
function holdTick(h){if(hold!==h)return;
  // 안전장치: 버튼이 화면에서 사라졌거나, 못 누르게 됐거나, 너무 오래 눌렸으면 멈춰요
  if(h.up||!h.el.isConnected||h.el.disabled||Date.now()-h.at>HOLD.maxMs){stopHold();return}
  act(h.a)}
// 손을 떼거나 취소된 신호: 반복 중이면 바로 멈추고, 아직 반복 전이면 '뗐음'만 적어 둬요(짧게 누르기는 아래 pointerup이 처리)
const HOLD_UP=['pointerup','touchend','mouseup'],HOLD_END=[...HOLD_UP,'pointercancel','touchcancel','lostpointercapture','dragstart','contextmenu'];
function holdEnd(e){const h=hold;if(!h)return;if(h.fired||!HOLD_UP.includes(e.type))stopHold();else{h.up=true;setTimeout(()=>{if(hold===h)stopHold()},0)}}
document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('[data-act]');stopHold();if(!el||el.disabled)return;
  hold={a:el.dataset.act,el,x:e.clientX,y:e.clientY,fired:false,up:false,at:Date.now()};
  if(el.dataset.hold){const h=hold;
    // 누른 버튼에도 직접 붙여서, 버튼이 다시 그려져도 손 뗀 신호를 잡아요
    HOLD_END.forEach(t=>el.addEventListener(t,holdEnd));
    h.t=setTimeout(()=>{if(hold!==h||h.up)return;h.fired=true;holdTick(h);h.i=setInterval(()=>holdTick(h),HOLD.every)},HOLD.delay)}});
HOLD_END.forEach(t=>window.addEventListener(t,holdEnd,true));
document.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)stopHold()});
document.addEventListener('pointerup',e=>{if(!hold)return;const h=hold;stopHold();if(h.fired)return;const el=e.target.closest&&e.target.closest('[data-act]');if(el&&el.dataset.act===h.a&&!el.disabled)act(h.a)});
document.addEventListener('pointerleave',stopHold);
window.addEventListener('blur',stopHold);window.addEventListener('pagehide',stopHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHold()});
document.addEventListener('click',e=>{if(e.detail!==0)return;const el=e.target.closest&&e.target.closest('[data-act]');if(el&&!el.disabled)act(el.dataset.act)});
document.querySelectorAll('nav button').forEach(x=>x.addEventListener('click',()=>tab===x.dataset.tab?closeSheet():openSheet(x.dataset.tab)));
document.addEventListener('contextmenu',e=>e.preventDefault());

// ---------- 창 ----------
// 21판 QA P2: re(다시 그리는 함수)를 넘긴 창은 열려 있는 동안 1초마다 다시 그려 가격·단추가 지금 돈·날짜를 따라가요(스크롤 유지, 바뀐 때만)
let mRe=null,mLast='',mQuiet=0,mT=0;
// 22판 QA: 다시 그릴 땐 창을 통째로 갈지 않고 바뀐 글자·속성만 고쳐요(누르던 단추가 손가락 밑에서 사라져 눌림이 씹히지 않게)
function morph(el,html){let t=null;try{t=document.createElement('template')}catch(e){}if(!t||!t.content||!el.childNodes){el.innerHTML=html;return}t.innerHTML=html;mPatch(el,t.content)}
function mPatch(a,b){const an=a.childNodes,bn=[...b.childNodes];bn.forEach((y,i)=>{const x=an[i];if(!x){a.appendChild(y);return}
  if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName){a.replaceChild(y,x);return}
  if(x.nodeType!==1){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;return}
  [...x.attributes].forEach(o=>{if(!y.hasAttribute(o.name))x.removeAttribute(o.name)});[...y.attributes].forEach(o=>{if(x.getAttribute(o.name)!==o.value)x.setAttribute(o.name,o.value)});
  if('disabled' in x)x.disabled=y.hasAttribute('disabled');mPatch(x,y)});while(an.length>bn.length)a.removeChild(a.lastChild)}
function modal(html,re){if(!mQuiet&&typeof hqClose==='function')hqClose();if(mQuiet){if(html!==mLast){const b=$('mbox'),m=$('modal'),a=b.scrollTop,c=m.scrollTop;morph(b,mLast=html);b.scrollTop=a;m.scrollTop=c}return}
  $('mbox').innerHTML=mLast=html;mRe=re||null;$('modal').hidden=false;const f=$('mbox').querySelector('button');f&&f.focus()}
function closeModal(){$('modal').hidden=true;mRe=null}
function mTick(){const n=Date.now();if(!mRe||n-mT<1000)return;mT=n;if($('modal').hidden){mRe=null;return}mQuiet=1;try{mRe()}catch(e){mRe=null}finally{mQuiet=0}}
$('modal').addEventListener('pointerdown',e=>{if(e.target===$('modal')&&$('mbox').querySelector('.nmpic'))closeModal()});
function showSettle(){const p=S.pending,nd=S.ds?dayNo()-S.ds.d:0;modal(`<h2>다시 오셨네요</h2><p>${hm(p.away)} 동안 직원들이 진료를 이어갔어요.${nd>0?' 그동안 '+nd+'일이 지났어요.':''}${p.capped?' 수입은 자동 운영 상한('+offTxt()+')까지만 쌓였어요. 넘긴 시간의 월급·임대료·세금은 반값만 나가요.':''}</p><div class="big">${fmt(p.money)}</div><ul><li>진료한 환자 ${p.pat.toLocaleString('ko-KR')}명</li><li>놓친 환자 ${p.miss.toLocaleString('ko-KR')}명</li>${p.lock>0?`<li>그중 못 받는 질환 환자 ${p.lock.toLocaleString('ko-KR')}명</li>`:''}${p.badLoss>0?`<li>나쁜 소문으로 줄어든 수입 ${fmt(p.badLoss)}</li>`:''}${typeof scAwayTxt==='function'&&scAwayTxt(p.sc0,p.sc1)?`<li>${scAwayTxt(p.sc0,p.sc1)}</li>`:''}</ul><div class="row">${B('claim','진료비 받기')}</div>`)}
function lockAsk(q){const rows=trsOf(q).map(t=>`<li>${icoN(t,22)} <small class="muted">${unlText(t)||'기본 진료'} · ${ROLE[TR[t].need].n} 필요</small></li>`).join('');modal(`<h2>지금 받을 수 없는 환자예요</h2><p>${AGE[ageOf(q)].n} · ${trName(q)} 환자를 받을 직원이 아직 없어요.</p><ul>${rows}</ul><p class="muted">기다리다 떠나면 인내심 -1칸, 먼저 돌려보내면 손해 없어요.</p><div class="row">${B('mclose','기다리게 두기','',false,'ghost')}${B('away:'+q.id,'돌려보내기','손님만 놓쳐요')}</div>`)}
// 19판(원장님 결정): 진료실은 돈으로 열지 않고 평판 레벨에 닿으면 저절로 열려요
function askOpen(i){modal(`<h2>진료실 ${i+1}</h2><p>평판 Lv${ROOM_LV[i]} 보스를 깨면 열려요. 지금 평판 Lv ${rlv()}${ju(rlv(),"이에요","예요")}. 평판은 치료를 끝낼 때마다 경험치로 올라요.</p><div class="row">${B('mclose','닫기','',false,'ghost')}</div>`)}
function askChair(i){const r=S.rooms[i],ar=addchRl(i);modal(`<h2>진료실 ${i+1}에 체어 들이기</h2><p>${r.n+1}번째 체어예요. ${chFee(i)}이 들고${ar>1?', 평판 Lv '+ar+' 이상이어야 해요':''}. 진료팀이 어느 진료실이든 빈 체어를 맡아요(한 팀에 체어 2개).</p><div class="row">${B('mclose','닫기','',false,'ghost')}${B('addch:'+i,'들이기',rlv()<ar?'지금 평판 Lv '+rlv():'',S.money<cost.addch(i)||rlv()<ar)}</div>`)}
// 11.4판(사용자 요청): 위쪽 금액을 누르면 지금까지의 게임 기록을 모아 보여 줘요
// 하루 평균은 끝난 날만으로 내요(오늘은 아직 덜 끝나서 빼요). S.ds = 오늘 시작할 때 찍어 둔 값
function statsHTML(){const d=dayNo(),n=x=>Math.round(x).toLocaleString('ko-KR'),E=S.earned||0,ds=S.ds,done=ds?ds.d-1:0,all=S.served+S.missed,rate=all?Math.round(S.served/all*100):0,
  st=S.staff.filter(s=>!s.temp),by=r=>st.filter(s=>s.role===r).length,pay=payroll().reduce((m,x)=>m+payOf(x),0),log=S.dayLog||[],mx=Math.max(1,...log.map(r=>r.earned)),
  tl=(k,v,i)=>`<div class="tl"><small>${k}</small><b>${v}</b>${i?'<i>'+i+'</i>':''}</div>`,kv=(k,v)=>`<div class="kv"><span>${k}</span><b>${v}</b></div>`,pb=p=>`<div class="pb"><span style="width:${Math.min(100,p)}%"></span></div>`;
  return `<div class="stw"><h2>게임 기록 <small>${d}일차 · ${dateTxt(d)}</small></h2>
<div class="sthero"><small>지금 가진 돈</small><b>${fmt(S.money)}</b></div>
<h3>수입</h3><div class="tg">${tl('오늘 번 돈',fmt(ds?E-ds.earned:E))}${tl('하루 평균',done?fmt(ds.earned/done):'-',done?'지난 '+done+'일 기준':'첫날이라 아직 없어요')}${tl('지금까지 번 돈',fmt(E))}${tl('한 달 고정 지출',fmt(pay+rentOf()),'월급 '+fmt(pay)+' · 임대료 '+fmt(rentOf()))}</div>
${(S.owed||0)+(S.dues||0)>0?`<div class="warn">밀린 돈: 월급 ${fmt(S.owed||0)} · 임대료·세금 ${fmt(S.dues||0)}</div>`:''}
<h3>환자</h3><div class="tg">${tl('진료한 환자',n(S.served)+'명')}${tl('놓친 환자',n(S.missed)+'명')}</div>${kv('진료율',all?rate+'%':'-')}${pb(rate)}
<h3>평판</h3>${repSec()}
<h3>병원</h3>${kv('진료실 · 체어',S.rooms.filter(r=>r.open).length+'개 · '+chairsOpen()+'개')}${kv('대기실 · 접수 데스크','Lv '+S.wLv+' · Lv '+S.dLv)}${kv('방치 상한',offTxt())}
<h3>직원 <small>${st.length}명</small></h3><div class="chips">${[['페이원장',by('doc')],['치과위생사',by('hyg')],['간호조무사',by('aide')],['코디네이터',by('desk')],['부원장',vicesA().length]].map(([k,v])=>`<span class="chip">${k}<b>${v}명</b></span>`).join('')}</div>
${log.length?`<h3>최근 정산</h3><div class="dl">${log.map(r=>`<span>${r.n>1?r.from+'~'+r.to:r.from}일차</span>${pb(r.earned/mx*100)}<b>${fmt(r.earned)}</b>`).join('')}</div>`:''}
</div><div class="row">${B('mclose','닫기')}</div>`}
function confirmReset(){modal(`<h2>처음부터 다시 할까요?</h2><p class="muted">테스트 버전 전용 기능이에요.</p><p>진료비, 직원, 부원장, 업그레이드가 모두 지워지고 첫 화면과 안내부터 다시 시작해요.</p><div class="row">${B('mclose','그만두기','',false,'alt')}${B('doreset','지우고 새로 시작','',false,'ghost')}</div>`)}

// 20판 직원 능력치·진료스킬 아이콘 표시(v2/ui/stat, v2/ui/skill)
const stIco=(n,alt)=>`<img src="assets/v2/ui/stat/${n}.png" width="12" height="12" alt="${alt||n}" style="image-rendering:pixelated;vertical-align:middle">`;
function statHTML(x){
  const hp=sv(x,'hp'),mt=sv(x,'mt'),sk=sv(x,'sk'),po=sv(x,'po'),
    tN=Math.round(Math.max(0,5-hp)*STATX.tired*100),mN=Math.round((mt-3)*STATX.mt*100),pN=Math.round((po-3)*STATX.po*100),
    sg=n=>(n>=0?'+':'')+n+'%',
    it=(ic,nm,v,ef)=>`<span class="stat" style="display:inline-flex;flex-direction:column;margin-right:6px"><span>${stIco(ic,nm)} ${v}</span><small class="muted" style="font-size:10px">${ef}</small></span>`;
  return '<span class="stats" style="display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:3px">'+
    it('stamina','체력',hp,tN?'오후 속도 -'+tN+'%':'오후에도 안 지침')+
    it('mental','멘탈',mt,'기다림 '+sg(mN))+
    it('dex','손재주',sk,'경험치 ×'+(1+STATX.skXp*(sk-3)).toFixed(2))+
    it('politics','정치력',po,'진료비 '+sg(pN))+'</span>';
}
// 23판 스킬 아이콘(기획 4절): 24px 틀(종류별 모양·색) + 등급 테두리 + 레벨 점 5개. 누르면 반투명 설명창(이름·효과 숫자·조건 3줄)
const skEsc=x=>String(x).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
// o: {kind, c(틀 색), g(등급), lv(점), ace, img:{src,w,h}, tip:[3줄], key}
function skIco(o){const K=SKI.kind[o.kind],sh=K.sh,c=o.c||K.c,gc=SKI.gcol[o.g]||'',im=o.img,
    px=v=>Math.floor((32-v)/2)+'px';// 24.0.0: 가운데 그림은 틀 위에 32칸 가운데(큰 그림은 틀 띠에 걸쳐요)
  const pic=`<img src="${im.src}" width="${im.w}" height="${im.h}" alt="" style="position:absolute;left:${px(im.w)};top:${px(im.h)};width:${im.w}px;height:${im.h}px;max-width:none;image-rendering:pixelated">`;
  // 틀: 아트(흰 회색 틀)를 색으로 곱해 칠하고 틀 모양으로 잘라요(CSS multiply+mask, 1:1이라 도트 그대로). 아트가 없으면 CSS 모양 틀
  const F=SKI.frame&&SKI.frame(sh),fr=F?`<span class="skfa" style="background:url(${F}),${c};background-blend-mode:multiply;-webkit-mask-image:url(${F});mask-image:url(${F})"></span>`:'',
    base=F?'':`<span class="skf sh-${sh}" style="background:${c}"></span>`;
  const gr=o.g>=2?(SKI.grade?`<img src="${SKI.grade(o.g)}" width="26" height="26" alt="" class="skgi">`:`<span class="skg sh-${sh}" style="background:${gc}"></span>`+(o.g>=3?'<i class="skspk"></i>':'')):'';
  let dots='';if(o.lv){const L=o.lv,D=SKI.dot;for(let i=0;i<5;i++){const k=i<L-5?'g':i<L?'w':'0';dots+=D&&k!=='0'?`<img src="${D[k]}" width="3" height="3" alt="" class="d${k}">`:`<i class="d${k}"></i>`}dots=`<span class="skdots">${dots}</span>`}
  const ace=o.ace?`<img src="assets/v2/ui/stat/special.png" width="10" height="12" alt="특기" class="skace">`:'';
  return `<span class="ski" role="button" tabindex="0" aria-label="${skEsc(o.tip[0])}" data-ski="${skEsc(o.key)}" data-tip="${skEsc(o.tip.join('|'))}">${gr}${base}<span class="skin sh-${sh}"></span>${fr}${pic}${dots}${ace}</span>`}
// 진료 스킬 설명 3줄: 이름·레벨 / 난이도별 속도(숫자) / 조건
function tkTip(s,t){const L=s.tk[t],g=x=>{const f=SKL.gapSpd[String(Math.max(-3,x))];return x>0?Math.min(1,f+STATX.skGap*(sv(s,'sk')-3)):f},m=maxDL(t),n=L+SKL.gapNo,
    f2=x=>'×'+g(x).toFixed(2),ws=skRoles(t).map(r=>r==='doc'?'의사':'위생사').join('·');
  const l2=`난이도 ${Math.min(L,m)}까지 속도 ${f2(0)}~${f2(-3)}`+(L<m?` · ${L+1}${ju(L+1,"은","는")} ${f2(1)}`+(L+2<=m?` · ${L+2}${ju(L+2,"은","는")} ${f2(2)}`:''):'');
  return [`${TR[t].n} Lv${L}${s.tk._ace===t?' · 특기':''}`,l2,`${ws}가 이 진료를 맡을 때`+(n<=m?` · 난이도 ${n}부터는 못 해요`:'')]}
const uqTip=id=>{const u=NSK[id];return [`${u.n} · 고유 스킬(${SKI.kind[u.k].n})`,u.ef,u.if]};
const uqIco=(x,key)=>{const u=NSK[x.nm];return u?skIco({kind:u.k,g:gradeOf(x),img:{src:SKI.uq.src(u.k),w:(SKI.uq.wh[u.k]||[SKI.uq.w,SKI.uq.h])[0],h:(SKI.uq.wh[u.k]||[SKI.uq.w,SKI.uq.h])[1]},tip:uqTip(x.nm),key:key+':uq'}):''};
const tkIco=(s,t,key)=>skIco({kind:'tr',c:SKI.tier[TR[t].tier-1],g:1,lv:s.tk[t],ace:s.tk._ace===t,img:{src:SKI.tr.src(t),w:SKI.tr.w,h:SKI.tr.h},tip:tkTip(s,t),key:key+':'+t});
// 19판 진료스킬 표시·진료 연수(기획 4-2). 연수: 질환 하나 +1(새로 배우면 기본값×2), 비용 기본값×1.7^현재Lv, 목표 레벨당 2분 자리 비움, 광고로 즉시 끝
function tkHTML(s){const key=s.id!=null?'s'+s.id:'a'+(s.name||'')+(s.nm||''),uq=s.nm?uqIco(s,key):'';if(!s.tk&&!uq)return '';const ks=Object.keys(s.tk||{}).filter(t=>TR[t]).sort((a,b)=>TR[a].tier-TR[b].tier);
  const tr=trainOn(s)?`<br><small class="muted">연수 중: ${TR[s.train.t].n} Lv${s.train.lv}</small>`:'';
  const body=uq+(ks.length?ks.map(t=>tkIco(s,t,key)).join(''):(s.tk?'<small class="muted">진료 스킬 없음</small>':''));
  return `<div class="skrow">${body}</div>${tr}`}
// 설명창: 하나만, 아이콘 옆(오른쪽, 화면 끝이면 왼쪽), 바깥·같은 아이콘 다시 누르면 닫혀요. 마우스·터치 모두 pointerdown
let skOpen='';
function skTipClose(){const b=$('skt');if(b)b.hidden=true;skOpen=''}
function skTipShow(el){const k=el.dataset.ski;if(skOpen===k){skTipClose();return}const b=$('skt');if(!b)return;
  const L=String(el.dataset.tip).split('|'),e=skEsc;b.innerHTML=`<b>${e(L[0])}</b><br>${e(L[1]||'')}<br><small>${e(L[2]||'')}</small>`;b.hidden=false;skOpen=k;
  const r=el.getBoundingClientRect(),W=(typeof innerWidth==='number'?innerWidth:390),H=(typeof innerHeight==='number'?innerHeight:700),w=b.offsetWidth||200,h=b.offsetHeight||54;
  let x=r.left+r.width+6,side='r';if(x+w>W-4){x=r.left-6-w;side='l'}x=Math.max(4,x);const y=Math.max(4,Math.min(H-h-4,r.top+r.height/2-h/2));
  b.className='sk'+side;b.style.left=Math.round(x)+'px';b.style.top=Math.round(y)+'px';b.style.setProperty&&b.style.setProperty('--ty',Math.round(r.top+r.height/2-y)+'px')}
const skDown=e=>{const t=e.target,q=t&&t.closest?t.closest('.ski'):null;if(q){skTipShow(q);return}if(skOpen&&!(t&&t.closest&&t.closest('#skt')))skTipClose()};
if(typeof document!=='undefined'&&document.addEventListener){document.addEventListener('pointerdown',skDown,true);document.addEventListener('scroll',()=>{if(skOpen)skTipClose()},true)}
const trainCost=(s,t)=>{if(!TR[t])return 0;const sl=skL(s,t);if(sl>=SKL.max)return 0;const b=SKL.train[TR[t].tier-1];return Math.round(b*Math.pow(SKL.trainMul,sl)*(sl?1:SKL.learnX)*(1-stV('trC'))/1000)*1000};
// 19판(K1): 올릴 질환이 없으면(전부 최고) 연수 버튼을 숨겨요
const trainList=s=>{const ro=s.role==='doc'?'doc':'hyg';return Object.keys(TR).filter(t=>unl(t)&&skRoles(t).includes(ro)&&skL(s,t)<SKL.max)};
function trainHTML(s){const ts=trainList(s);
  return `<h2>${s.name} 진료 연수</h2><p class="muted">질환 하나의 스킬을 1 올려요. 연수 동안(목표 레벨×${trMin(1)}분) 자리를 비워요. 광고를 보면 바로 끝나요.</p>`+
  ts.map(t=>{const c=trainCost(s,t),sl=skL(s,t);return `<p>${icoN(t,22)} <small class="muted">지금 Lv${sl} → Lv${sl+1} · ${trMin(sl+1)}분</small><br>${B('trgo:'+s.id+':'+t,sl?'연수 보내기':'새로 배우기',fmt(c),S.money<c)}</p>`}).join('')+`<div class="row">${B('mclose','닫기','',false,'ghost')}</div>`}
function trainTick(){S.staff.forEach(s=>{if(s.train&&s.train.until<=Date.now()){s.tk=s.tk||{};s.tk[s.train.t]=Math.max(skL(s,s.train.t),s.train.lv);toast(s.name+' '+TR[s.train.t].n+' 연수를 마쳤어요(Lv'+s.train.lv+')');delete s.train;save()}})}

// ── 26.0.0 ☰ 메뉴(docs/v26-overhaul-plan.md 6절): 왼쪽 위 ☰ → 왼쪽 반투명 판. 플레이에 바로 안 쓰는 메뉴 모음, 맨 아래 ⚙ 설정(7절, ☰ 안에만)
const UIC=(p,n)=>'<img class="uic" src="assets/v2/ui/'+p+'.png" width="'+(n||16)+'" height="'+(n||16)+'" alt="">';// 26.0.0 UI 도트(아트 78cda31), 정수배만
const MENUI={vxbook:'villain',stbook:'staff',stats:'achv',news:'notice',help:'help',credit:'info',savebox:'save'};
const MENU=[['qbook','원장 일지'],['vxbook','빌런 수첩'],['stbook','직원 도감'],['stats','업적·기록'],['news','공지·소식'],['help','도움말'],['credit','게임 정보'],['savebox','저장·불러오기']];
function menuOpen(){const m=$('menu');if(!m)return;$('menup').innerHTML='<h2>메뉴</h2>'+MENU.map(([k,n])=>'<button data-act="'+k+'">'+(k==='qbook'?UIC('quest/ico_journal_hd',32):UIC('menu/menu_'+MENUI[k],32))+n+(k==='qbook'&&qAlert()?'<img class="qdot" src="assets/v2/ui/quest/dot_alert.png" alt="">':'')+'</button>').join('')+'<button class="mset" data-act="set">'+UIC('menu/ico_gear',32)+'설정</button>';m.hidden=false;$('menub')&&$('menub').setAttribute('aria-expanded','true')}
function menuClose(){const m=$('menu');if(m&&!m.hidden){m.hidden=true;$('menub')&&$('menub').setAttribute('aria-expanded','false')}}
function menuToggle(){const m=$('menu');if(m&&!m.hidden)menuClose();else{closeSheet();menuOpen()}}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('pointerdown',e=>{const m=$('menu');if(!m||m.hidden)return;if(e.target===m)return menuClose()},true);
/* 26.0.1 테스터 버그: 누르는 순간(pointerdown) 닫으면 손을 뗄 때 click이 뒤 캔버스로 빠져 창이 안 열렸어요. 항목은 click이 끝난 뒤 닫아요 */
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#menup [data-act]');if(b&&b.dataset.act!=='set')setTimeout(menuClose,0)});
// ⚙ 설정: 배경음·효과음(켜기·크기), 프레임 제한, 진동, 번쩍 줄이기, 버그·건의
const volRow=(k,n,on)=>'<div class="vol"><span>'+n+'</span><input type="range" min="0" max="100" step="10" value="'+(snd[k]==null?100:snd[k])+'" aria-label="'+n+' 크기" oninput="sndVol(\''+k+'\',this.value)"'+(on?'':' disabled')+'></div>';
function setHTML(){const f=S.fps==null?60:S.fps;
  return '<div class="setw"><h2>'+UIC('menu/ico_gear',32)+'설정</h2>'
  +'<div class="card"><h3>원장 전공'+(SPEC[S.spec]?' <small>지금: '+SPEC[S.spec].n+'</small>':'')+'</h3><p class="muted">'+(S.specCh?'전공은 이미 한 번 바꿨어요':'1번 무료로 바꿀 수 있어요(그 뒤로는 못 바꿔요)')+'</p><div class="row">'+Object.entries(SPEC).map(([k,v])=>B('spec:'+k,TIMG('major_'+SPECI[k],24)+' '+v.n,v.d,!!S.specCh||S.spec===k,S.spec===k?'':'alt')).join('')+'</div></div>'
  +'<div class="card"><h3>'+UIC('settings/set_bgm')+'소리</h3><div class="row">'+B('snd',snd.on?'소리 끄기':'소리 켜기','',false,'alt')+'</div>'
  +'<div class="row">'+B('bgm',snd.bgm?'배경음 끄기':'배경음 켜기','',!snd.on,'alt')+B('sfxon',snd.sfx!==false?'효과음 끄기':'효과음 켜기','',!snd.on,'alt')+'</div>'
  +volRow('bv','배경음',snd.on&&snd.bgm)+volRow('sv','효과음',snd.on&&snd.sfx!==false)+'</div>'
  +'<div class="card"><h3>'+UIC('settings/set_fps')+'프레임</h3><p class="muted">낮추면 배터리를 아껴요.</p><div class="row">'+[[30,'30'],[60,'60'],[0,'무제한']].map(([v,n])=>B('fps:'+v,(f===v?'✓ ':'')+n,'',false,f===v?'':'alt')).join('')+'</div></div>'
  +'<div class="card"><h3>'+UIC('settings/set_vib')+UIC('settings/set_flash')+'진동 · 화면</h3><div class="row">'+B('vib',S.vib?'진동 끄기':'진동 켜기','',false,'alt')+B('lowfx',S.lowFx?'번쩍 줄이기 끄기':'번쩍 줄이기 켜기','',false,'alt')+'</div><p class="muted">번쩍 줄이기를 켜면 화면 번쩍임·흔들림이 없어요.</p></div>'+themeCard()
  +'<div class="card"><h3>'+UIC('settings/set_bug')+'버그·건의 보내기</h3><p class="muted">이상한 점이나 바라는 점을 알려 주세요. 버전·기기 정보만 같이 가요(이름·연락처는 안 모아요).</p>'+B('bug:help','제보하기','',false,'alt')+'</div>'
  +'<div class="row">'+B('mclose','닫기')+'</div></div>'}
const saveHTML=()=>'<h2>저장·불러오기</h2><p class="muted">게임은 저절로 저장돼요. 기록 코드를 복사해 다른 곳(웹 ↔ 앱)에서 붙여 넣으면 하던 게임을 이어서 해요.</p><div class="row">'+B('exp','기록 코드 내보내기','',false,'alt')+B('imp','기록 코드 불러오기','',false,'alt')+'</div><div class="row">'+B('mclose','닫기','',false,'ghost')+'</div>';
const creditHTML=()=>'<h2>게임 정보</h2><p><b>동네치과 원장님</b> · 버전 '+VER+'</p><p class="muted">치과 경영 게임. 도트 그림·8비트 소리.</p><div class="row">'+B('mclose','닫기')+'</div>';
