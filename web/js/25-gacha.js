
// ── 26.0.0 면접 뽑기(docs/staff-gacha-plan.md 3-1~3-3·3-7·3-9, docs/v26-overhaul-plan.md 9절)
// 구인 공고 삭제. 골드 뽑기 = 일반 면접(돈, 현실 하루 5번), 다이아 뽑기 = 고급 면접 1회(보석 25)·10연(225, ★2 이상 1명 보장, 처음 1번은 100에 2명 보장)
// ★1 신입(무작위, 채용비 내고 채용 / '다음에요'면 교육 포인트), ★2 괴짜 4명(당직·소나·타임·조마), ★3 네임드 8명. ★2·★3은 바로 합류, 겹치면 경력 인정(돌파, 5단까지) → 넘치면 보석 20
// 천장: 면접마다 1칸, 60번째는 ★3. 진료실 3이 열리기 전엔 ★3이 안 나오고(★2로) 칸도 안 차요. 저장: S.gacha={pity,day,dayN,first10,free10,edu}, S.dex{키:1}
const GACHA={gold:{k:.1,min:30000,day:5},g1:25,g10:225,first10:100,p:{gold:[.935,.06,.005],gem:[.77,.2,.03]},pity:60,dupGem:20,brMax:5,dexGem:[5,10,20],eduMax:10};
// ★2 12명(이름 확정 staff-names-plan 6절). art: 이름별 그림 자리 char_v3/<art>/ — 파일이 없으면 직군 기본 그림(28-merge ch3Probe)
const STAR2={dang:{n:'당직',role:'doc',sk:'반쯤 잠든 손',d:'하루 후반에도 지치지 않는 손',art:'s2_dang'},sona:{n:'소나',role:'hyg',sk:'진료실 플레이리스트',d:'같은 방 환자 인내 +5%',art:'s2_sona'},time:{n:'타임',role:'desk',sk:'1분도 안 늦게',d:'수납 속도 +10%',art:'s2_time'},joma:{n:'조마',role:'hyg',sk:'덜덜 판독',d:'방사선 퍼즐 시간 +3초',art:'s2_joma'},
 turbo:{n:'터보',role:'doc',sk:'터보 핸드피스 부스트',d:'충치 치료 속도 +5%',art:'s2_turbo'},placebo:{n:'플라시보',role:'doc',sk:'믿으면 안 아파요',d:'같은 방 환자 인내 줄어드는 속도 −10%',art:'s2_placebo'},
 kira:{n:'키라',role:'hyg',sk:'키라키라 스케일링',d:'스케일링 속도 +5%',art:'s2_kira'},
 djwait:{n:'DJ 웨이팅',role:'desk',sk:'대기실 신청곡 받아요',d:'대기실 인내 +5%',art:'s2_djwait'},logout:{n:'로그아웃',role:'desk',sk:'6시 정각 로그아웃',d:'수납 속도 +5%',art:'s2_logout'},
 sense:{n:'센스',role:'aide',sk:'센스 백단 기구 토스',d:'보조 속도 +5%',art:'s2_sense'},swish:{n:'스위시',role:'aide',sk:'물티슈 이도류',d:'체어 정리 시간 −10%',art:'s2_swish'},combi:{n:'콤비',role:'aide',sk:'찰떡 콤비 플레이',d:'함께 일하는 의사 속도 +3%',art:'s2_combi'}};
const gS=()=>{if(!S.gacha)S.gacha={pity:0,day:'',dayN:0,first10:0,free10:0,edu:0};return S.gacha};
const capLv=s=>Math.min(MAX.slv+10,Math.max(s.cap||0,[10,15,20][gradeOf(s)-1]+2*(s.br||0)));// 등급 상한 10/15/20 + 돌파 1단마다 +2
const grX=s=>[1,1.1,1.2][gradeOf(s)-1]+.04*(s.br||0);// 진료력 ×1/1.1/1.2, 돌파 1단 +4%
const grPay=s=>[1,1.2,1.5][gradeOf(s)-1];
const star3On=()=>!!(S.rooms[2]&&S.rooms[2].open);
const goldCost=()=>Math.round(Math.max(GACHA.gold.min,GACHA.gold.k*avgDay())/10000)*10000;
const GOPEN={free:2,gold:3,gem:5};const lvForRq=q=>{for(let L=1;L<=500;L++)if(rqAt(L)>=q)return L;return 500};
const goldOn=()=>!!gS().gOpen||rq()>=GOPEN.gold,gemOn=()=>!!gS().dOpen||rq()>=GOPEN.gem;
const realDay=()=>{const d=new Date();return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()};
const goldLeft=()=>{const g=gS();if(g.day!==realDay()){g.day=realDay();g.dayN=0}return GACHA.gold.day-g.dayN};
const pityLeft=()=>GACHA.pity-gS().pity;
const starTxt=n=>'★'.repeat(n);
function gRoll(kind,guar){const p=GACHA.p[kind],g=gS(),r=Math.random();let gr=r<p[2]?3:r<p[2]+p[1]?2:1;
  if(star3On()){g.pity++;if(g.pity>=GACHA.pity)gr=3}else if(gr===3)gr=2;
  if(guar&&gr<2)gr=2;if(guar===3)gr=3;if(gr===3)g.pity=0;return gr}
function gDraw(kind,role,guar){const gr=gRoll(kind,guar);
  if(gr===1){const ro=role&&role!=='any'?role:pick(['doc','hyg','aide','desk']);return {gr:1,a:newApp(Math.min(5,stTier()),ro,'local')}}
  if(gr===2)return {gr:2,cid:pick(Object.keys(STAR2))};
  const fr=Object.keys(NAMED);return {gr:3,cid:pick(fr)}}
// 도감: ★1 직군 4칸 + ★2 4칸 + ★3 8칸. 처음 얻으면 보석 5/10/20(한 번만)
const DEX=[...['doc','hyg','aide','desk'].map(r=>['r_'+r,1]),...Object.keys(STAR2).map(k=>[k,2]),...Object.keys(NAMED).map(k=>[k,3])];
function dexGet(k,g){S.dex=S.dex||{};if(S.dex[k])return 0;S.dex[k]=1;return gemGive(GACHA.dexGem[g-1],'직원 도감 첫 등록','dex_'+k)||0}
const dexHas=k=>!!(S.dex&&S.dex[k])||S.staff.some(s=>s.nm===k||s.cid===k||(k==='r_'+s.role&&gradeOf(s)===1));
// ★2·★3 합류: 이미 있으면 돌파 +1, 5단 넘으면 보석 20
function gJoin(d,dupG){/* dupG: 5단 넘침 보석(합성 ◆5, 뽑기 GACHA.dupGem) */const has=S.staff.find(s=>d.gr===3?s.nm===d.cid:s.cid===d.cid);
  if(has){if((has.br||0)<GACHA.brMax){has.br=(has.br||0)+1;return {s:has,br:has.br}}const dg=dupG||GACHA.dupGem;gemGive(dg,'경력 인정 넘침(보석)');return {s:has,gem:dg}}
  let s;if(d.gr===3){const a=nmApp(d.cid);s={id:++S.seq,role:a.role,lv:a.lv,name:a.name,hired:Date.now(),st:a.st,tk:a.tk,nm:a.nm,gr:3}}
  else{const C=STAR2[d.cid],a=newApp(3,C.role,'site');s={id:++S.seq,role:C.role,lv:3,name:C.n,hired:Date.now(),st:a.st,tk:a.tk,cid:d.cid,gr:2}}
  if(s.role==='desk')s.off=1;S.staff.push(s);if(typeof teamFix==='function')teamFix();const gm=dexGet(d.cid,d.gr);return {s,new:1,gem:gm}}
// 한 번 뽑기: ★1은 '면접 본 신입'(S.apps)에 남아 채용/다음에요, ★2·★3은 바로 합류
function gOne(kind,role,guar){const d=gDraw(kind,role,guar);if(d.gr===1){S.apps.push(d.a);return {gr:1,a:d.a}}return Object.assign({gr:d.gr,cid:d.cid},gJoin(d))}
function gachaDo(k){const g=gS();let res=[];
  if(k==='gold'&&!goldOn())return;if((k==='g1'||k==='g10')&&!gemOn())return;
  if(k==='gold'){if(goldLeft()<=0){toast('골드 면접은 하루 '+GACHA.gold.day+'번이에요');sfx('no');return}const c=goldCost();if(!spend(c))return;g.dayN++;qAdd('gold');const f2=!g.gold1;g.gold1=1;res=[gOne('gold',S.jobRole,f2)]}
  else if(k==='g1'){const t=S.tix||{},tk=t.s3>0?3:t.s2>0?2:0;if(tk){t['s'+tk]--;res=[gOne('gem',null,tk)]}else{if(!gemSpend(GACHA.g1,'고급 면접'))return;res=[gOne('gem')]}qAdd('gem1')}// 확정 면접권(원장 일지)을 먼저 써요
  else if(k==='g10'){const free=g.free10>0,first=!free&&!g.first10,cost=free?0:first?GACHA.first10:GACHA.g10;if(cost&&!gemSpend(cost,'고급 면접 10연'))return;qAdd('gem10');qAdd('gem1');if(free)g.free10--;else if(first)g.first10=1;
    const need=first||free?2:1;for(let i=0;i<10;i++){const got=res.filter(r=>r.gr>=2).length,left=10-i;res.push(gOne('gem',null,need-got>=left))}}
  else return;
  save();gShow(res)}
const gName=r=>r.gr===1?r.a.name+' · '+ROLE[r.a.role].n:(r.gr===3?NAMED[r.cid].n:STAR2[r.cid].n)+' · '+ROLE[r.gr===3?NAMED[r.cid].role:STAR2[r.cid].role].n;
function gResHTML(res){return `<h2>면접 결과</h2><div class="gres">${res.map(r=>`<div class="gcard g${r.gr}"><b>${starTxt(r.gr)}</b><span>${gName(r)}</span><small>${r.gr===1?'신입 · 직원 탭에서 채용':r.new?'합류!':r.br?'경력 인정 '+r.br+'단':r.gem?'보석 +'+r.gem:''}</small></div>`).join('')}</div>
<p class="muted">${star3On()?'★3까지 '+pityLeft()+'번':'진료실 3을 열면 ★3이 나와요'}</p><div class="row">${B('mclose','확인')}</div>`}
function gachaCard(){const g=gS(),jr=S.jobRole||'any',RN={any:'전체',doc:'페이원장',hyg:'치과위생사',aide:'간호조무사',desk:'데스크'},gl=goldLeft(),c=goldCost(),free=g.free10>0,first=!free&&!g.first10;
  return `<div class="card"><h3>면접 ${B('gprob','확률','',false,'ghost')}</h3><p class="muted">${star3On()?'★3까지 <b>'+pityLeft()+'번</b>':'진료실 3을 열면 ★3이 나와요'} · ★2·★3은 바로 합류, 겹치면 경력 인정</p>
  <div class="row">${Object.keys(RN).map(r=>B('jobrole:'+r,RN[r],r===jr?'선택됨':'',false,r===jr?'':'alt')).join('')}</div>
  <div class="row">${goldOn()?B('gacha:gold','골드 면접',(g.gold1?'':'첫 면접 ★2 확정 · ')+fmt(c)+' · 오늘 '+gl+'/'+GACHA.gold.day+'번 · ★1은 고른 직군',gl<=0||S.money<c):B('mclose','골드 면접','평판 Lv'+lvForRq(GOPEN.gold)+'에 열려요',true)}</div>
  ${gemOn()?'':'<div class="row">'+B('mclose','다이아 면접','평판 Lv'+lvForRq(GOPEN.gem)+'에 열려요',true)+'</div>'}<div class="row"${gemOn()?'':' style="display:none"'}>${(t=>t?B('gacha:g1','다이아 면접 1회','★'+t+' 확정권 '+S.tix['s'+t]+'장',false):B('gacha:g1','다이아 면접 1회','보석 '+GACHA.g1,(S.gem||0)<GACHA.g1))(S.tix&&S.tix.s3>0?3:S.tix&&S.tix.s2>0?2:0)}${B('gacha:g10','다이아 면접 10연',free?'무료(개편 기념) · ★2 이상 2명':first?'처음 1번 보석 '+GACHA.first10+' · ★2 이상 2명':'보석 '+GACHA.g10+' · ★2 이상 1명',!free&&(S.gem||0)<(first?GACHA.first10:GACHA.g10))}</div>
  <div class="row">${B('inv','직원 인벤토리','',false,'alt')}${B('deck','진료팀 편성','',false,'alt')}</div></div>`}
function gProbHTML(){const P=GACHA.p,row=(n,p)=>`<tr><td>${n}</td><td>${(p[0]*100).toFixed(1)}%</td><td>${(p[1]*100).toFixed(1)}%</td><td>${(p[2]*100).toFixed(1)}%</td></tr>`;
  return `<h2>면접 확률</h2><table class="gp"><tr><th></th><th>★1</th><th>★2</th><th>★3</th></tr>${row('골드',P.gold)}${row('다이아',P.gem)}</table>
<p class="muted">★2는 4명(당직·소나·타임·조마) 각 같은 확률, ★3은 8명 각 같은 확률이에요. 진료실 3을 열기 전엔 ★3 몫이 ★2가 돼요. ${GACHA.pity}번째 면접은 ★3 확정(★3이 나오면 다시 0부터). 다이아 10연은 ★2 이상 1명 보장.</p><div class="row">${B('mclose','닫기')}</div>`}
// 직원 인벤토리: 카드 격자(직군 거르기·정렬) → 누르면 상세(레벨업·돌파·스킬)
function invHTML(){const f=S.invR||'all',so=S.invS||'g',RN={all:'전체',doc:'의사',hyg:'위생사',aide:'조무사',desk:'코디'};
  const gf=S.invG||'all',L=S.staff.filter(s=>s.id!==1&&!s.temp&&(f==='all'||s.role===f)&&(gf==='all'||String(gradeOf(s))===gf)).sort((a,b)=>so==='g'?gradeOf(b)-gradeOf(a)||b.lv-a.lv:b.lv-a.lv||gradeOf(b)-gradeOf(a));
  return `<div class="mgtabw">${mgTabs(gf)}</div><h2>직원 인벤토리 <small>${L.length}명</small></h2><div class="row">${Object.keys(RN).map(r=>B('invr:'+r,RN[r],'',false,r===f?'':'alt')).join('')}${B('mg',UIC('merge/ico_camp',16)+' 합동 수련회'+(mgDot()?' ●':''),'',false,'alt')}</div>
<div class="row">${B('invs:g','등급순','',false,so==='g'?'':'ghost')}${B('invs:l','레벨순','',false,so==='l'?'':'ghost')}</div>
<div class="ginv">${L.map(s=>`<button class="gcard g${gradeOf(s)}" data-act="invd:${s.id}"><b>${starTxt(gradeOf(s))}${s.br?' +'+s.br:''}</b><span>${s.name}</span><small>${ROLE[s.role].n} · Lv${s.lv}/${capLv(s)}</small></button>`).join('')||'<p class="muted">아직 직원이 없어요</p>'}</div><div class="row">${B('mclose','닫기')}</div>`}
const uqTxt=s=>s.cid&&STAR2[s.cid]?STAR2[s.cid].sk+' · '+STAR2[s.cid].d:s.nm&&NAMED[s.nm]?NAMED[s.nm].fx||'':'';
function invDHTML(id){const s=S.staff.find(x=>x.id===id);if(!s)return invHTML();const g=gradeOf(s),cap=capLv(s),uq=uqTxt(s);
  const tk=s.tk?Object.keys(s.tk).filter(t=>t[0]!=='_'&&TR[t]).map(t=>TR[t].n+' Lv'+s.tk[t]).join(' · '):'';
  return `<h2>${starTxt(g)} ${s.name}</h2><p>${ROLE[s.role].n} · 레벨 ${s.lv}/${cap} · 진료력 ×${grX(s).toFixed(2)}${g>1?' · 경력 인정 '+(s.br||0)+'/'+GACHA.brMax+'단':''}</p>
${uq?`<p><b>고유 스킬</b> ${uq}</p>`:''}${tk?`<p class="muted">진료 스킬: ${tk}</p>`:''}
<p class="muted">${g>1?'같은 직원을 또 뽑으면 경력 인정(돌파): 레벨 상한 +2, 진료력 +4%':'★1 신입은 레벨 상한 '+cap+'까지 올라요'}</p>
<div class="row">${s.lv<cap?B('slv:'+s.id,'레벨업',fmt(cost.slv(s))+(estTxt('slv',s)?' · '+estTxt('slv',s):''),S.money<cost.slv(s)):B('mclose','최고 레벨','',true)}${B('inv','← 목록','',false,'ghost')}</div>`}
// 진료팀 편성 세로판(시안 B 2×2, 기획 docs/team-deck-vertical-plan.md, 아트 조각 v2/ui/deck/ dad474f·5b3ff53): 374폭 세로 배치, 카드 176×138 4장, 격자 4열 84×112
// 인물은 게임과 같은 char_v3 앞모습을 정수배(카드 2배 발끝 y122, 격자 1배 발끝 y68)로 써요. 글자는 전부 코드로 얹어요
const DKR={doc:'의사',hyg:'위생사',aide:'조무사',desk:'코디'};
const dkTeams=()=>teamFix().filter(t=>stf(t.lead));
const dkFace=s=>{const c=ch3Id(s);return c?'assets/v2/char_v3/'+c+'/front.png':'assets/v2/staff/'+(s.role==='desk'?'desk':s.role+'_'+(s.id%2?'f':'m'))+'.png'};
const dkIco=r=>`<img class="dkic" src="assets/v2/ui/deck/role_${r}.png" alt="${DKR[r]}">`;
const dkStar=(g,all)=>`<span class="dks">${'★'.repeat(g)}${all?'<i>'+'★'.repeat(3-g)+'</i>':''}</span>`;
const dkBar=(n,v,c,y)=>`<span class="dkbl" style="top:${y}px">${n}</span><span class="dkb" style="top:${y}px"><i class="${c}" style="width:${Math.round(Math.max(0,Math.min(1,v))*44)}px"></i></span>`;
const dkSlots=t=>[['lead','doc',t.lead],['h0','hyg',t.hyg[0]],['h1','hyg',t.hyg[1]],...(TEAM.aide>0?[['aide','aide',t.aide]]:[])];
function dkCard(k,role,id,x,y,sel){const s=id!=null&&stf(id),at=`style="left:${x}px;top:${y}px" data-act="dks:${k}" data-sk="${k}" data-sr="${role}"`;
  if(!s)return `<button class="dkc dke dke_${role}${sel?' on':''}" ${at}><b>${DKR[role]}</b><span class="dkadd">+ 눌러서 넣기</span></button>`;
  const g=gradeOf(s);
  return `<button class="dkc g${g}${sel?' on':''}" ${at} data-dg="${s.id}">${k==='lead'?'<span class="dkld"><b>팀장</b></span>':''}
<img class="dkf" src="${dkFace(s)}" alt="">${dkStar(g,1)}<span class="dklv">${s.lv>=capLv(s)?'Lv'+s.lv+' (최고)':'Lv'+s.lv+'/'+capLv(s)}</span>
<b class="dknm">${s.name}</b><span class="dkro">${k==='lead'?'팀장 ':''}${DKR[s.role]}</span>${dkIco(s.role)}
${dkBar('진료력',grX(s)/1.4,'gd',96)}${dkBar('체력',sv(s,'hp')/5,'mt',109)}${dkBar('멘탈',sv(s,'mt')/5,'mt',122)}</button>`}
const dkCell=(s,tn,here,x,y)=>{const g=gradeOf(s);return `<button class="dkcell g${g}${here?' in':''}" style="left:${x}px;top:${y}px" data-act="dkp:${s.id}" data-dg="${s.id}">${dkStar(g)}<span class="dkl">L${s.lv}</span>${tn?`<span class="dktag">${tn}팀</span>`:here?'<span class="dktag dkme">이 팀</span>':''}<img class="dkf1" src="${dkFace(s)}" alt=""><span class="dkn">${s.name}</span>${dkIco(s.role)}</button>`};
// 팀을 뺐을 때와의 하루 수입 차이(teamLine과 같은 dayInc 셈). 팀 순서가 바뀌지 않게 S.teams도 되돌려요
function dkInc(t){const ids=tmIds(t),keep=S.staff,snap=(S.teams||[]).map(o=>[o,o.lead,[...(o.hyg||[])],o.aide]);let a=0,b=0;try{a=dayInc();S.staff=keep.filter(s=>!ids.includes(s.id));b=dayInc()}catch(e){}finally{S.staff=keep;S.teams=snap.map(([o,l,h,x])=>(o.lead=l,o.hyg=h,o.aide=x,o));teamFix()}return Math.max(0,a-b)}
function deckHTML(){const T=dkTeams(),n=T.length;if(!n)return `<h2>진료팀 편성</h2><p class="muted">의사가 있어야 팀을 꾸려요</p><div class="row">${B('mclose','닫기')}</div>`;
  const i=S.dkT=Math.max(0,Math.min(n-1,S.dkT||0)),t=T[i],sel=S.dkSel||null,SL=dkSlots(t),slr=sel&&(SL.find(z=>z[0]===sel)||[])[1];
  const f=slr||S.invR||'all',so=S.invS||'g',P=[[8,50],[190,50],[8,194],[190,194]];
  const L=S.staff.filter(s=>!s.temp&&(f==='all'||s.role===f)).sort((a,b)=>so==='g'?gradeOf(b)-gradeOf(a)||b.lv-a.lv:b.lv-a.lv||gradeOf(b)-gradeOf(a));
  const tno=s=>{const u=teamOf(s),j=u?T.indexOf(u):-1;return j>=0&&j!==i?j+1:0};
  const pw=tmIds(t).map(stf).filter(Boolean).reduce((m,s)=>m+grX(s),0),inc=dkInc(t),ld=stf(t.lead),uq=ld&&uqTxt(ld);
  const rows=Math.max(1,Math.ceil(L.length/4)),H=562+rows*118;
  return `<div class="dk" style="height:${H}px">
<div class="dktop"><button class="dkback" data-act="mclose" aria-label="닫기">◀</button><b>진료팀 편성</b><span class="dkm">${fmt(S.money)}</span><span class="dkg">💎 ${S.gem||0}</span></div>
<div class="dkboard"></div>${SL.map((z,j)=>dkCard(z[0],z[1],z[2],P[j][0],P[j][1],sel===z[0])).join('')}
<div class="dknav" data-sw="1"><button data-act="dkt:-1" data-nav="-1"${n<2?' disabled':''} aria-label="앞 팀"></button><span><b>${i+1}팀 / ${n}팀</b> · 체어 ${i*TEAM.chairs+1}·${i*TEAM.chairs+2} 담당</span><button data-act="dkt:1" data-nav="1"${n<2?' disabled':''} aria-label="다음 팀"></button></div>
<div class="dkdot">${T.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>
<div class="dksum" data-sw="1"><span>팀 진료력 <b>${pw.toFixed(2)}</b></span><span>하루 예상 수입 <b class="up">+${fmt(inc)}</b></span></div>
<div class="dkbon"><img class="dkldi" src="assets/v2/ui/deck/lead_ico.png" alt="">팀장 스킬: ${uq||'없음'}</div>
<button class="dkauto" data-act="deckauto">자동 편성</button>
<div class="dktab">${['all','doc','hyg','aide','desk'].map(r=>`<button class="${r===f?'on':''}" data-act="dkr:${r}">${r==='all'?'전체':DKR[r]}</button>`).join('')}</div>
<div class="dksort"><button data-act="dko">정렬: ${so==='g'?'등급':'레벨'} ▼</button><span>${sel?'넣을 '+DKR[slr]+'을 골라요':'칸을 누르거나 끌어다 놓아요'}</span><span>보유 ${S.staff.filter(s=>!s.temp).length}명</span></div>
<div class="dkgz" style="height:${rows*118}px"></div>
${L.map((s,j)=>dkCell(s,tno(s),teamOf(s)===t,10+j%4*90,562+Math.floor(j/4)*118)).join('')}
</div>`}
// 고른 칸(k, 없으면 S.dkSel)에 직원 넣기: 팀장 칸은 다른 팀 팀장과 맞바꾸기, 위생사·조무사는 teamSwap(다른 팀·지원 인력과 맞바꿈) 또는 빈 칸에 옮기기
function dkPut(id,k){const T=dkTeams(),t=T[S.dkT||0],y=stf(id);k=k||S.dkSel;if(!t||!k||!y)return false;const z=dkSlots(t).find(q=>q[0]===k);if(!z||y.role!==z[1])return false;
  if(k==='lead'){const u=T.find(q=>q.lead===id);if(!u||u===t)return false;const a=t.lead;t.lead=u.lead;u.lead=a;return true}
  const cur=z[2];if(cur===id)return false;
  if(cur!=null){if(teamOf(y)===t){if(k==='aide')return false;const a=t.hyg.indexOf(cur),b=t.hyg.indexOf(id);t.hyg[a]=id;t.hyg[b]=cur;return true}return teamSwap(cur,id)}
  const u=teamOf(y);if(u===t)return false;if(u){if(u.aide===id)u.aide=null;else u.hyg=u.hyg.filter(q=>q!==id)}
  if(k==='aide')t.aide=id;else t.hyg.push(id);teamFix();return true}
function deckAct(k,v){
  if(k==='deck'){if(typeof menuClose==='function')menuClose();S.dkSel=null;S.dkT=0;const ls=id=>{const s=stf(id);return s?gradeOf(s)*1000+s.lv:0};teamFix().sort((a,b)=>ls(b.lead)-ls(a.lead));modal(deckHTML());return true}
  if(k==='deckauto'){deckAuto();modal(deckHTML());return true}
  if(k==='dkt'){const n=dkTeams().length;S.dkT=((S.dkT||0)+(+v)+n)%Math.max(1,n);S.dkSel=null;modal(deckHTML());return true}
  if(k==='dks'){S.dkSel=S.dkSel===v?null:v;modal(deckHTML());return true}
  if(k==='dkr'){S.invR=v;S.dkSel=null;modal(deckHTML());return true}
  if(k==='dko'){S.invS=S.invS==='l'?'g':'l';modal(deckHTML());return true}
  if(k==='dkp'){if(!S.dkSel){modal(invDHTML(+v));return true}if(dkPut(+v)){qAdd('deck');save();dkFb(1)}else toast('그 칸에는 넣을 수 없어요');modal(deckHTML());return true}
  return false}
const dkFb=ok=>{if(typeof haptic==='function')haptic(ok?2:1);if(typeof sfx==='function')sfx(ok?'tap':'tick')};
// ── 4-1 드래그로 넣기(오너 지시 12-17). 탭(칸 누르기→직원 누르기)과 함께 써요
// 격자 칸: 0.18초 안에 8px 넘게 움직이면 스크롤, 0.18초 가만히 → 집힘(2px 뜨고 진동 1단) → 8px 넘게 움직이면 드래그, 0.5초 가만히면 상세
// 슬롯 카드: 8px 넘게 움직이면 바로 드래그, 0.5초 가만히면 상세. 좌우 밀기 팀 넘기기는 팀 넘기기 띠·팀 요약 줄에서만(24px)
const DRAG={pick:180,move:8,info:500,swipe:24,nav:600,back:150};
let dg=null;
const dkEnd=()=>{if(!dg)return;clearTimeout(dg.tp);clearTimeout(dg.ti);if(dg.el)dg.el.classList.remove('pk');dg=null};
const dkMarks=on=>{const d=document.querySelector('.dk');if(!d)return;d.classList.toggle('dkdrag',!!on);
  d.querySelectorAll('[data-sk]').forEach(e=>{e.classList.remove('dkok','dkno','dkhv');if(on)e.classList.add(e.dataset.sr===on.role&&!(on.sk&&on.sk===e.dataset.sk)?'dkok':'dkno')});
  
  if(on)d.querySelectorAll('[data-dg]').forEach(e=>{if(+e.dataset.dg===on.id&&(on.sk?e.dataset.sk===on.sk:!e.dataset.sk))e.classList.add('dkdim')})};
function dkStart(){const s=stf(dg.id);if(!s)return dkEnd();if(typeof stopHold==='function')stopHold();clearTimeout(dg.tp);clearTimeout(dg.ti);dg.st='drag';
  const g=document.createElement('div');g.className='dk dkgh';const T=dkTeams(),u=teamOf(s),j=u?T.indexOf(u):-1;
  g.innerHTML=dkCell(s,j>=0&&j!==(S.dkT||0)?j+1:0,false,0,0);document.body.appendChild(g);dg.gh=g;dg.role=s.role;dkMarks(dg);dkMove(dg.x,dg.y)}
function dkMove(x,y){const g=dg.gh;g.style.left=(x-42)+'px';g.style.top=(y-108)+'px';dg.x=x;dg.y=y;
  const d=document.querySelector('.dk'),el=document.elementFromPoint(x,y),sk=el&&el.closest('[data-sk]');
  if(d)d.querySelectorAll('.dkhv').forEach(e=>e.classList.remove('dkhv'));if(sk&&sk.classList.contains('dkok'))sk.classList.add('dkhv');
  const nb=el&&el.closest('[data-nav]');if(nb&&!nb.disabled){if(!dg.nav||dg.nav.b!==nb.dataset.nav)dg.nav={b:nb.dataset.nav,at:Date.now()};else if(Date.now()-dg.nav.at>=DRAG.nav){const n=dkTeams().length;S.dkT=((S.dkT||0)+(+dg.nav.b)+n)%n;S.dkSel=null;dg.sk=null;modal(deckHTML());dkMarks(dg);dg.nav={b:dg.nav.b,at:Date.now()};dkFb(0)}}else dg.nav=null;
  const mb=$('mbox'),r=mb&&mb.getBoundingClientRect();if(r){if(y<r.top+70)mb.scrollTop-=10;else if(y>r.bottom-50)mb.scrollTop+=10}}
function dkDrop(){const g=dg.gh,id=dg.id,el=document.elementFromPoint(dg.x,dg.y),sk=el&&el.closest('[data-sk]'),gz=el&&(el.closest('.dkgz')||el.closest('.dkcell'));
  let ok=false,msg='';
  if(sk){const r=sk.dataset.sr;if(r!==dg.role)msg=DKR[r]+' 칸이에요';else if(dg.sk===sk.dataset.sk)ok=null;else ok=dkPut(id,sk.dataset.sk)}
  else if(gz&&dg.sk)msg='팀 자리는 비울 수 없어요. 다른 직원을 끌어와 바꿔 주세요';
  if(ok){qAdd('deck');save();dkFb(1);g.remove();S.dkSel=null;dkMarks(null);modal(deckHTML());return}
  if(msg)toast(msg);if(ok!==null)dkFb(0);
  const o=dg.el&&dg.el.isConnected&&dg.el.getBoundingClientRect();g.style.transition='left .15s,top .15s';if(o){g.style.left=(o.left+o.width/2-42)+'px';g.style.top=(o.bottom-112)+'px'}
  setTimeout(()=>{g.remove();dkMarks(null)},DRAG.back)}
document.addEventListener('pointerdown',e=>{const d=e.target.closest&&e.target.closest('.dk');if(!d||d.classList.contains('dkgh'))return;dkEnd();
  const el=e.target.closest('[data-dg]'),sw=e.target.closest('[data-sw]'),mb=$('mbox');
  if(sw){dg={sw:1,x0:e.clientX,y0:e.clientY};return}if(!el)return;
  dg={el,id:+el.dataset.dg,sk:el.dataset.sk||null,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,st:'wait',st0:mb?mb.scrollTop:0,pid:e.pointerId};const me=dg;
  if(!dg.sk)dg.tp=setTimeout(()=>{if(dg!==me||me.st!=='wait')return;me.st='picked';el.classList.add('pk');if(typeof haptic==='function')haptic(1)},DRAG.pick);// 집힐 때는 진동 1단만
  dg.ti=setTimeout(()=>{if(dg!==me||(me.st!=='wait'&&me.st!=='picked'))return;if(typeof stopHold==='function')stopHold();const id=me.id;dkEnd();modal(invDHTML(id))},DRAG.info)});
document.addEventListener('pointermove',e=>{if(!dg||dg.sw)return;const dx=e.clientX-dg.x0,dy=e.clientY-dg.y0,far=Math.hypot(dx,dy)>DRAG.move;
  if(dg.st==='drag'){e.preventDefault();return dkMove(e.clientX,e.clientY)}
  if(dg.st==='scroll'){const mb=$('mbox');if(mb)mb.scrollTop=dg.st0-dy;return}
  if(!far)return;dg.x=e.clientX;dg.y=e.clientY;
  if(dg.sk||dg.st==='picked')return dkStart();
  dg.st='scroll';clearTimeout(dg.tp);clearTimeout(dg.ti);if(typeof stopHold==='function')stopHold()},{passive:false});
const dkUp=e=>{if(!dg)return;if(dg.sw){const dx=e.clientX-dg.x0,dy=e.clientY-dg.y0;dg=null;if(Math.abs(dx)>=DRAG.swipe&&Math.abs(dx)>Math.abs(dy)&&dkTeams().length>1){if(typeof stopHold==='function')stopHold();act('dkt:'+(dx<0?1:-1))}return}
  if(dg.st==='drag'){dkDrop();clearTimeout(dg.tp);clearTimeout(dg.ti);dg=null;return}dkEnd()};
document.addEventListener('pointerup',dkUp,true);document.addEventListener('pointercancel',e=>{if(dg&&dg.st==='drag'){dkDrop();dg=null}else dkEnd()},true);
function deckAuto(){S.teams=[];S.staff.forEach(s=>{if(s.role!=='doc')return});if(typeof teamFix==='function')teamFix();save();toast('진료력 높은 순으로 팀을 다시 짰어요')}
function dexHTML(){const n=DEX.filter(([k])=>dexHas(k)).length,RN={doc:'의사',hyg:'위생사',aide:'조무사',desk:'코디'};
  return `<h2>직원 도감 <small>${n}/${DEX.length}</small></h2><div class="ginv">${DEX.map(([k,g])=>{const h=dexHas(k),nmn=g===1?'신입 '+RN[k.slice(2)]:g===2?STAR2[k].n:NAMED[k].n;return `<div class="gcard g${g}${h?'':' gq'}"><b>${starTxt(g)}</b><span>${h?nmn:'???'}</span></div>`}).join('')}</div>
<p class="muted">처음 얻으면 보석 ★1 ${GACHA.dexGem[0]} · ★2 ${GACHA.dexGem[1]} · ★3 ${GACHA.dexGem[2]}</p><div class="row">${B('mclose','닫기')}</div>`}
function gachaAct(k,v){
  if(gShowAct(k,v))return true;
  if(k==='gacha'){gachaDo(v);return true}
  if(k==='gprob'){modal(gProbHTML());return true}
  if(k==='inv'){if(typeof menuClose==='function')menuClose();modal(invHTML());return true}
  if(k==='invr'){S.invR=v;modal(invHTML());return true}
  if(k==='invg'){S.invG=v;modal(invHTML());return true}
  if(k==='invs'){S.invS=v;modal(invHTML());return true}
  if(k==='invd'){modal(invDHTML(+v));return true}
  if(deckAct(k,v))return true;
  if(mgAct(k,v))return true;
  if(k==='dex'){if(typeof menuClose==='function')menuClose();modal(dexHTML());return true}
  return false}

// ── 26.0.0 봉투 열림 연출(staff-gacha 5절, 기획 지시): 3초 안, 언제든 건너뛰기. 그림은 정수배(뽑기 방 374x444 ×1, 봉투 48x36 ×2/×1, 카드 틀 64x84 ×2)
if(typeof SFX!=='undefined'&&!SFX.fan)SFX.fan=[[72,.08],[76,.08],[79,.08],[84,.1],[79,.06],[84,.3]];// 8비트 팡파르
const GUI='assets/v2/ui/gacha/',GSH={res:null,op:[],fake:[]};
const gEnvSrc=(c,f)=>GUI+'env_'+c+'_'+f+'.png';
function gShow(res){GSH.res=res;GSH.op=res.map(()=>0);GSH.fake=res.map(r=>r.gr===3&&Math.random()<.3);
  const one=res.length===1,pos=res.map((r,i)=>one?[139,146]:[47+(i%5)*58,262+Math.floor(i/5)*92]),sc=one?2:1;
  modal(`<div class="gsh" id="gsh"><img class="gbg" src="${GUI}gacha_room.png" width="374" height="444" alt="">
${res.map((r,i)=>`<button class="genv" id="genv${i}" data-act="gopen:${i}" style="left:${pos[i][0]}px;top:${pos[i][1]}px;animation-delay:${i*.05}s"><img src="${gEnvSrc(GSH.fake[i]?2:r.gr,'closed')}" width="${48*sc}" height="${36*sc}" alt="봉투"></button><div class="gtag" id="gtag${i}" style="left:${pos[i][0]-8}px;top:${pos[i][1]-22}px;width:${48*sc+16}px"></div>`).join('')}
<div class="gcd" id="gcd"></div><div class="gfl" id="gfl"></div>${B('gskip','건너뛰기','',false,'ghost gskip')}</div>
<div class="row" id="gbot">${one?'':B('gall','모두 열기')}</div>`);
  sfx('tap')}
function gFx(gr){if(gr===3){if(!rm()){const f=$('gfl');if(f){f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}}sfx('fan');if(typeof haptic==='function')haptic(4)}else if(gr===2){sfx('ding');const s=$('gsh');if(s)for(let k=0;k<6;k++){const e=document.createElement('i');e.className='gsp';e.style.left=(120+Math.random()*140)+'px';e.style.top=(60+Math.random()*140)+'px';e.style.animationDelay=(k*.05)+'s';s.appendChild(e)}}else sfx('tap')}
function gOpen(i){const r=GSH.res&&GSH.res[i];if(!r||GSH.op[i])return;GSH.op[i]=1;const b=$('genv'+i),im=b&&b.querySelector('img');
  const go=c=>{['open1','open2','open3'].forEach((f,k)=>setTimeout(()=>{if(im)im.src=gEnvSrc(c,f)},k*100));setTimeout(()=>gReveal(i),300)};
  if(GSH.fake[i]){if(im)im.src=gEnvSrc(3,'closed');if(!rm()){const f=$('gfl');if(f){f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}}setTimeout(()=>go(3),100)}else go(r.gr)}
function gReveal(i){const r=GSH.res&&GSH.res[i];if(!r)return;
  if(GSH.res.length===1){const c=$('gcd');if(c)c.innerHTML=`<div class="gcard2 g${r.gr}"><img src="${GUI}card_frame_${r.gr}.png" width="128" height="168" alt=""><b>${starTxt(r.gr)}</b><span>${gName(r).replace(' · ','<br>')}</span></div>`;
    const bt=$('gbot'),ai=S.apps.indexOf(r.a);if(bt)bt.innerHTML=r.gr===1&&ai>=0?B('hire:'+ai,'채용',fmt(cost.hire(r.a)),S.money<cost.hire(r.a))+B('drop:'+ai,'다음에요','',false,'alt'):B('mclose',r.br?'경력 인정 '+r.br+'단':r.gem?'보석 +'+r.gem:'합류!')}
  else{const t=$('gtag'+i);if(t)t.innerHTML=`<b class="g${r.gr}">${starTxt(r.gr)}</b>`;if(GSH.op.every(x=>x))setTimeout(()=>{if(GSH.res)modal(gResHTML(GSH.res))},500)}
  gFx(r.gr)}
function gAll(){GSH.res.forEach((r,i)=>setTimeout(()=>gOpen(i),i*100))}
function gShowAct(k,v){if(k==='gopen'){gOpen(+v);return true}if(k==='gall'){gAll();return true}if(k==='gskip'){const r=GSH.res;GSH.res=null;if(r)modal(gResHTML(r));return true}return false}

// 13절 Q13-1 C(오너): 게임 하루가 시작될 때마다 ★1 신입 무료 지원자 1명(뽑기 값 없음, 채용비는 그대로). 직군=S.jobRole, 줄 한도 3명(넘치면 오래된 무료 지원자가 떠남), rq()≥2부터, 오프라인 중에도 쌓임
const GFREE={max:3};
function gFreeDay(d){if(rq()<2){S.fApDay=d;return}const n=Math.min(GFREE.max,Math.max(1,d-(S.fApDay||d-1)));S.fApDay=d;S.apps=S.apps||[];
  for(let i=0;i<n;i++){const ro=S.jobRole&&S.jobRole!=='any'?S.jobRole:pick(['doc','hyg','aide','desk']),a=newApp(stTier(),ro,'local');a.free=1;S.apps.push(a)}
  let f=S.apps.filter(a=>a.free);while(f.length>GFREE.max){S.apps.splice(S.apps.indexOf(f[0]),1);f.shift()}S.appSeen=false}
