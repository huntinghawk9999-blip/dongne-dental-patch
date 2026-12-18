// 게임 수치·설정
// 테스트 버전 표시: 정식 버전에서는 false로 바꾸면 '처음부터(테스트)' 버튼과 도움말의 초기화 카드가 사라져요
const TEST=true;
let LW=190;const  DAY=3*60*1000, KEY='dongne-dental-v1';
// 9.8판(사용자 요청): 하루 15분 → 5분. 실제 시간 기준 흐름은 그대로 두려고 DAYK(=1/3)로 맞춰요:
// 한 달 월급·임대료 ×DAYK, 하루마다 굴리는 확률 ×DAYK, 며칠짜리 기간(근속·휴직·홍보 등) ÷DAYK
const DAYK=DAY/(15*60*1000),perDay=p=>1-Math.pow(1-p,DAYK),days=n=>Math.round(n/DAYK);
const C={wall:'#bfe9df',wall2:'#aadccf',wallD:'#8ccabb',floor:'#eadfc8',floor2:'#dccdb0',ink:'#12403c',teal:'#1e7a6e',tealL:'#38a892',white:'#f7fbf9',grey:'#c3cfcc',greyD:'#8a9c98',gold:'#ffc94a',red:'#e5484d',pink:'#f59ab5',navy:'#3a4f8c',sky:'#cdeefc',lamp:'#fff3b0',wood:'#b98a5a',woodD:'#8d6440',plant:'#4caf6a',dark:'#061d1b',road:'#3d4f4b',roadL:'#56706a'};
const STEPS=[{n:'접수',role:'desk',d:2,z:0},{n:'문진',role:'desk',d:2,z:0},{n:'검사',role:'hyg',d:3,z:1},{n:'진단',role:'doc',d:2,z:1},{n:'상담',role:'cons',d:3,z:1},{n:'준비',role:'hyg',d:2,z:2},{n:'치료',role:'doc',d:0,z:2},{n:'정리',role:'hyg',d:2,z:2},{n:'수납·예약',role:'desk',d:2,z:3}];
// 19판 진료 시스템 개편(기획 docs/skill-level-plan.md 9절, 원장님 결정 11절). 수치는 모두 여기서 바꿔요
// 질환 레벨(DL): 환자 질환마다 1~maxDL. 직원 진료스킬(SL, s.tk[질환]): 페이원장=의사 단계, 위생사(조무사 업무 전환 포함)=위생사 단계
// gapSpd: DL−SL 차이별 속도, gapNo 이상이거나 SL 0이면 그 단계를 못 해요. on=false면 스킬을 보지 않아요(옛 시험용)
const SKL={on:true,unlock:{scale:1,cav:1,flu:1,ext:10,gum:25,endo:45,ortho:75,crown:90,wis:100,implant:120,bridge:140,bone:175,sinus:200},
  maxDL:[10,9,8,7,6],kStart:17,kMax:12,kPerDay:1,spread:[[0,.55],[-1,.25],[1,.12],[-2,.08]],
  gapSpd:{'-3':1.15,'-2':1.1,'-1':1.05,'0':1,'1':.75,'2':.5,'3':.25},gapNo:4,leaveFee:0,offBad:0,partial:false,
  has:[.85,.55,.3,.15,.07],jobLv:{local:[1,2],site:[1,4],head:[3,7]},tierCut:[0,0,0,-1,-2],ace:{local:.1,site:.15,head:.25},aceUp:2,
  roomLv:[1,100,200],max:10,xpNeed:8,xpHard:2,xpCap:5,train:[300000,600000,1500000,4000000,8000000],trainMul:1.7,learnX:2,trainMin:2};
// 20판 부가 콘텐츠 2단계 수치(docs/extra-content-plan.md 9-4, 임시값·QA 뒤 조정). 처리는 14-extra.js
// sm 샘플 받기: 광고 1번마다 경험치 +8→+4→+2(하루 3번, 경험 상한 안). sp 반짝 치아: 평균 every초(게임 시간)마다 체어에 life초, 누르면 그 체어 sec초 진료 ×x + 경험치 xp, 연쇄 chain
// gu 깜짝 손님: 평균 every초(실제, 2배속이면 ×fast)마다 life초. 받기=하루 수입×pct(최소 min), 광고=infMin분 유입 +inf(하루 ad번). 진료실3 뒤 lec 확률로 초빙 강사(연수비×lecX, 즉시 +1)
const EX2={
  sm:{xp:[8,4,2]},sp:{every:90,life:10,sec:10,x:2,xp:1,chain:.1},gu:{every:240,fast:2,life:60,ad:5,pct:.02,min:30000,inf:.1,infMin:60,lec:.3,lecX:.7}};
// 21판 원장 공부 트리(docs/study-tree-plan.md). 처리·화면은 14-extra.js. 수치는 여기 한곳
const STUDY={
  r:[{n:'1라운드',mul:.5,min:500000,m:60,gem:5},{n:'2라운드',mul:1.5,min:3000000,m:180,gem:10},{n:'3라운드',mul:4,min:50000000,m:360,gem:20},{n:'결승',mul:10,min:300000000,m:720,gem:50}],// 라운드: 비용=max(min, 하루 평균 수입×mul), 시간 m분(실제), 첫 완료 보석 gem
  rl:25,frl:255,// R1 해금 평판, 결승 해금 평판(R2=진료실2, R3=진료실3 연 뒤)
  fin:1.2,cap:1,// 결승 마치면 모든 공부 효과 ×1.2, 수련 병원 경험 상한 +1
  ad:3,adMin:30,// 광고 30분 단축 하루 3번
  conv:[0,0,0,50000000,200000000],// 옛 저장 변환: 옛 Lv4·5에 돌려줄 돈
  n:{a1:{r:0,n:'진료 기록 정리',s:'기록 정리',e:{edu:.2}},a2:{r:0,n:'후배 지도법',s:'후배 지도',e:{edu:.2}},
    b1:{r:0,n:'연수 기관 제휴',s:'기관 제휴',e:{trC:.1}},b2:{r:0,n:'연수 일정 관리',s:'일정 관리',e:{trT:.2}},
    c1:{r:0,n:'채용 박람회',s:'채용 박람',e:{has:.05}},c2:{r:0,n:'추천 인맥',e:{ace:.04}},
    d1:{r:0,n:'대기실 응대',s:'대기실',e:{wait:.25}},d2:{r:0,n:'불만 응대',e:{bad:.2}},
    A:{r:1,n:'교육 체계',p:['a1','a2'],e:{edu:.3}},B:{r:1,n:'연수 협약',p:['b1','b2'],e:{trC:.15,trT:.2}},
    C:{r:1,n:'인재 네트워크',s:'인재망',p:['c1','c2'],e:{has:.1,ace:.06,nm:.03}},D:{r:1,n:'환자 응대',p:['d1','d2'],e:{wait:.5,bad:.3}},
    AB:{r:2,n:'수련 병원 지정',s:'수련 병원',p:['A','B'],e:{edu:.3,trT:.1},x:'경험 상한 Lv6'},CD:{r:2,n:'지역 대표 치과',s:'대표 치과',p:['C','D'],e:{inf:.05,nm:.02}},
    F:{r:3,n:'치의학 박사',s:'치의학 박사',p:['AB','CD'],e:{},x:'모든 공부 효과 ×1.2 · 칭호 박사'}}};
const stT=()=>(typeof S!=='undefined'&&S&&S.ex&&S.ex.s2&&S.ex.s2.tree)||{};// 마친 칸 {a1:1,...}
const stV=k=>{const t=stT();let v=0;for(const id in STUDY.n)if(t[id])v+=STUDY.n[id].e[k]||0;return v*(t.F?STUDY.fin:1)};// 효과 합(결승 ×1.2)
const xpCapNow=()=>SKL.xpCap+(stT().AB?STUDY.cap:0);// 경험 상한(수련 병원 +1)
// 옛 저장(갈래 Lv)을 트리로: Lv1 앞 칸, Lv2 뒤 칸, Lv3+ R2 칸, Lv4·5는 돈으로 돌려줘요. 하던 옛 공부는 취소하고 그 레벨 최솟값을 돌려줘요
function stMig(s){const x=s&&s.ex&&s.ex.s2;if(!x||!x.lv)return;const t=x.tree=x.tree||{},M={edu:'a',tra:'b',hire:'c',care:'d'},old=[500000,2000000,10000000,50000000,200000000];let back=0;
  for(const k in M){const l=x.lv[k]||0,b=M[k];if(l>=1)t[b+'1']=1;if(l>=2)t[b+'2']=1;if(l>=3)t[b.toUpperCase()]=1;for(let i=4;i<=Math.min(5,l);i++)back+=STUDY.conv[i-1]}
  if(x.cur&&!STUDY.n[x.cur.k]){back+=old[(x.cur.lv||1)-1]||0;x.cur=null}delete x.lv;if(back){s.money=(s.money||0)+back;x.back=back}}
const infX=()=>(typeof S!=='undefined'&&S&&S.ex&&S.ex.s2&&S.ex.s2.inf>Date.now()?1+EX2.gu.inf:1)*(1+stV('inf'));// 21판 지역 대표 치과
const trMin=to=>Math.round(SKL.trainMin*to*(1-stV('trT'))*10)/10;// 20판: 연수 시간(분), 원장 공부 '연수 협약'으로 줄어요
const CHSPD=.05;
// 20판 네임드 직원 8명(원장님 결정): 진료실3 개원 때 1명 확정, 그 뒤 헤드헌팅 지원자 1명당 NAMEDX.head 확률. 시작 Lv5·능력치 4~5·채용비 ×3·월급 ×1.5. 그림 v2/named/{staff,staff_back,staff_front,portrait}/{id}.png(portrait는 .jpg 640×800, 같은 이름으로 교체 가능)
const NAMEDX={room:2,head:.08,lv:5,hireX:3,payX:1.5};
// 23.0.0 진료팀(자세한 규칙은 01-data.js teamFix·planAll·capAll)
// TEAM(바꿀 곳은 여기만): hyg·aide=팀 자리 수(aide는 0이나 1), chairs=팀이 동시에 맡는 체어 수(T2, 원장님 확인 2),
//   swap=직원 창 '자리 바꾸기'(T1, 원장님 확인 켬), up·dec=지원 인력 수확 체감 H(n)=1+up×(1−dec^n) → 1명 +30%, 2명 +45%, 끝까지 +60%
// NMX: 네임드 '같은 팀' 효과(n5만 치과 전체)
const TEAM={hyg:2,aide:1,chairs:2,swap:true,up:.6,dec:.5};
const NMX={n1:1.2,n2:1.12,n3:1.18,n5:.94,n6:1.3,n7:1.3};
const HN=n=>1+TEAM.up*(1-Math.pow(TEAM.dec,Math.max(0,n)));
const NAMED={
 n1:{n:'한결',role:'doc',tk:{cav:9,endo:8},st:{hp:4,mt:5,sk:5,po:4},fx:'같은 팀 직원 경험치 +20%',intro:'신경치료까지 꼼꼼한 보존과 실력파예요.'},
 n2:{n:'서윤',role:'doc',tk:{ext:8,wis:8,implant:7},st:{hp:5,mt:5,sk:5,po:4},fx:'같은 팀 발치·사랑니·임플란트·뼈이식·상악동 치료 속도 +12%',intro:'손이 빠른 외과 전문 원장이에요.'},
 n3:{n:'도현',role:'doc',tk:{ortho:9},st:{hp:4,mt:5,sk:4,po:5},fx:'같은 팀 교정 진료비 +18%',intro:'교정 상담에 자신 있는 원장이에요.'},
 n4:{n:'지안',role:'doc',tk:{crown:8,bridge:8},st:{hp:4,mt:5,sk:5,po:5},fx:'상담 수락 +5%p',intro:'보철 설명이 친절해 환자들이 믿고 맡겨요.'},
 n5:{n:'하린',role:'hyg',tk:{scale:9,flu:9,gum:8},st:{hp:5,mt:5,sk:4,po:4},fx:'치과 전체 기다림 +6%',intro:'환자 마음을 편하게 해 주는 베테랑 위생사예요.'},
 n6:{n:'은솔',role:'hyg',tk:{wis:7,implant:7,sinus:7},st:{hp:4,mt:5,sk:5,po:4},fx:'방사선 촬영 속도 +30%·방사선실 보상 +20%',intro:'엑스레이라면 누구보다 빠르고 정확해요.'},
 n7:{n:'보람',role:'hyg',tk:{scale:7,ortho:7},st:{hp:5,mt:5,sk:4,po:5},fx:'같은 팀 위생사·조무사 경험치 +30%',intro:'후배들을 잘 가르치는 선임 위생사예요.'},
 n8:{n:'라온',role:'desk',st:{hp:4,mt:5,sk:5,po:5},fx:'상담 수락 +8%p·인내심 깎임 -20%',intro:'환자 응대가 매끄러운 데스크 코디예요.'},
 n9:{n:'노바',role:'aide',tk:{scale:8,flu:8,gum:7},st:{hp:5,mt:5,sk:5,po:4},fx:'같은 방 보조 속도 +10%',intro:'석션 하나로 진료실을 평정한 전설의 조무사예요.',art:'n9_nova'}};// 12-17(staff-names-plan 6·7절): art 그림 자리, 파일 없으면 직군 기본 그림
// 23판 스킬 아이콘(기획 4절): 네임드 고유 스킬 = 이름·종류(SKI.kind)·효과 숫자·발동 조건. 숫자는 위 fx·실제 계산(03-rules·01-data nmIn)과 같아요
const NSK={n1:{n:'수평 집착',k:'grow',ef:'팀원 경험치 +20%',if:'한결이 대장인 팀(본인 빼고)'},
 n2:{n:'반짝 셀카',k:'speed',ef:'발치·사랑니·임플란트·뼈이식·상악동 속도 +12%',if:'같은 팀일 때'},
 n3:{n:'화분과 대화',k:'income',ef:'교정 진료비 +18%',if:'같은 팀일 때'},
 n4:{n:'미러 수사',k:'consult',ef:'상담 수락 +5%p',if:'출근해 있을 때(병원 전체)'},
 n5:{n:'석션 덤벨',k:'calm',ef:'기다림 +6%',if:'근무 중일 때(치과 전체)'},
 n6:{n:'칫솔 수집가',k:'xray',ef:'방사선 촬영 속도 +30% · 보상 +20%',if:'같은 팀일 때(촬영) · 병원에 있을 때(방사선실)'},
 n7:{n:'마스크 히어로',k:'grow',ef:'위생사·조무사 경험치 +30%',if:'같은 팀일 때(본인 빼고)'},
 n8:{n:'예약 타로',k:'consult',ef:'상담 수락 +8%p · 떠난 손님 인내심 깎임 20% 막기',if:'데스크에서 일할 때'},
 n9:{n:'초신성 석션',k:'speed',ef:'보조 속도 +10%',if:'같은 방일 때'}};
// 스킬 아이콘 그림·틀 표 하나(바꿀 곳은 여기만). 종류: 모양(sh)+색(c). 진료 스킬 틀 색은 질환 단계(tier)색. 등급 테두리: ★2 은, ★3 금(★1 없음)
// 그림 w·h는 원본 크기 그대로 1:1로 찍어요(줄이지 않음). 아트가 오면 tr·uq를 새 파일(24×24·16×16)로, frame·grade를 경로 함수로 바꾸면 끝
const SKI={kind:{tr:{sh:'circle',n:'진료 스킬'},speed:{sh:'square',c:'#f2c94c',n:'속도'},income:{sh:'hex',c:'#d4a017',n:'수입'},calm:{sh:'shield',c:'#ff8fb8',n:'만족·인내'},
  consult:{sh:'bubble',c:'#7fc8ff',n:'상담'},grow:{sh:'diamond',c:'#5fcf6f',n:'성장'},xray:{sh:'cutsq',c:'#b5e04a',n:'방사선'},team:{sh:'flag',c:'#a77fe0',n:'팀 버프'}},
 tier:['#5fcf6f','#7fc8ff','#a77fe0','#ff9f43','#ff5a5a'],gcol:[null,null,'#c8d0d8','#ffd34a'],
 tr:{src:t=>'assets/v2/ui/skill24/tr_'+t+'.png',w:24,h:24},/* 24.0.0 아트 12-16 */// 임시: 지금 진료 그림(33×36) 가운데만 보여요 → 아트: assets/v2/ui/skill24/tr_{t}.png 24×24
 uq:{src:k=>'assets/v2/ui/skill24/kind_'+k+'.png',w:16,h:16,wh:{speed:[16,17],consult:[19,17],xray:[17,19],team:[19,16]}},/* 24.0.0 아트 12-16: 칸보다 큰 그림은 그 크기 그대로 */// 임시: 네임드 배지 → 아트: assets/v2/ui/skill24/kind_{k}.png 16×16
 frame:sh=>'assets/v2/ui/skill24/frame_'+sh+'.png',// 아트 12-15(24×24, 흰 회색 → 코드가 색을 곱해 칠함). null이면 CSS 모양 틀
 grade:g=>'assets/v2/ui/skill24/grade_'+(g>=3?'gold':'silver')+'.png',// 26×26(★3 반짝 포함). null이면 CSS 1픽셀 테두리
 dot:{w:'assets/v2/ui/skill24/lvdot_white.png',g:'assets/v2/ui/skill24/lvdot_gold.png'}};// 3×3 레벨 점
const gradeOf=x=>(x&&x.gr)||(x&&x.nm?3:1);// 등급: 지금은 네임드 ★3, 나머지 ★1(뽑기 등급이 생기면 x.gr)
const nmApp=id=>{const d=NAMED[id];return{role:d.role,lv:NAMEDX.lv,name:d.n,st:{...d.st},...(d.tk?{tk:{...d.tk}}:{}),nm:id}};
const nmFree=()=>Object.keys(NAMED).filter(id=>!S.staff.some(s=>s.nm===id)&&!(S.apps||[]).some(a=>a.nm===id));
const nmIn=(ri,id)=>S.staff.some(s=>s.nm===id&&act1(s)&&(id!=='n8'||s.role==='desk'));// 23.0.0: 데스크 n8만 씀(같은 팀 효과는 nmTm·nmCh)
// 20판 큰 이벤트 수치(진료실 단계 0·1·2): 선택 지출 상한, 벌금 상한·최소, 벌금 = 하루 평균 수입 × fineDay
const EVT={bigFrom:1,cap:[500000,3000000,20000000],fineCap:[0,3000000,15000000],fineMin:[0,300000,1000000],fineDay:.5,firstWarn:true};
// 19판(원장님 결정): 첫 의사(페이원장)와 첫 위생사는 진료실1 단계(평판 roomLv[1] 전)에 열리는 질환을 모두 Lv startLv로 갖고 시작해요(초반 떠남 완화)
SKL.startLv=1;
const startTk=ro=>{const tk={};Object.keys(SKL.unlock).filter(t=>SKL.unlock[t]<SKL.roomLv[1]&&SUB[t].some(x=>x[1]===ro)).forEach(t=>tk[t]=SKL.startLv);return tk};
const maxDL=t=>SKL.maxDL[TR[t].tier-1];
const skL=(s,t)=>(s&&s.tk&&s.tk[t])||0;
const dlOf=(p,t)=>(p&&p.dl&&p.dl[t])||1;
// 스킬 담당 직종: 의사 단계는 페이원장, 위생사 단계는 위생사(조무사는 업무 전환일 때만)
const skRoles=t=>[...new Set(SUB[t].map(x=>x[1]))];
function skF(s,t,dl){if(!SKL.on)return 1;const sl=skL(s,t);if(!sl)return 0;const g=dl-sl;if(g>=SKL.gapNo)return 0;const f=SKL.gapSpd[String(Math.max(-3,g))];return g>0?Math.min(1,f+STATX.skGap*(sv(s,'sk')-3)):f}
// 진료실3 뒤 질환 레벨 상승(k): 기준 레벨 = 1+round(k×(최대DL−1)/12), 퍼짐 spread
function dlRoll(t){const k=S.dlk||0;if(!k)return 1;const m=maxDL(t),base=1+Math.round(k*(m-1)/SKL.kMax);let x=Math.random(),d=0;for(const [o,w] of SKL.spread){x-=w;if(x<=0){d=o;break}}return Math.max(1,Math.min(m,base+d))}
// 구인 때 진료스킬: 그 직종이 맡는 질환마다 등급 확률로 보유, 레벨은 공고별 범위(T4 −1·T5 −2), 특기면 하나 +2. 최소 1개 보장
function mkTk(role,job){if(role!=='doc'&&role!=='hyg'&&role!=='aide')return undefined;const ro=role==='doc'?'doc':'hyg',jl=SKL.jobLv[job]||SKL.jobLv.local,tk={};
  Object.keys(TR).filter(t=>skRoles(t).includes(ro)&&(typeof S!=='undefined'&&S?rlv():1)>=SKL.unlock[t]).forEach(t=>{const tr=TR[t].tier;if(Math.random()<SKL.has[tr-1]+(tr>=3?stV('has'):0)){const lv=jl[0]+Math.floor(Math.random()*(jl[1]-jl[0]+1))+SKL.tierCut[tr-1];tk[t]=Math.max(1,lv)}});
  const ks=Object.keys(tk);if(!ks.length)tk[ro==='doc'?'cav':'scale']=1;else if(Math.random()<(SKL.ace[job]||.1)+stV('ace')){const k=ks[Math.floor(Math.random()*ks.length)];tk[k]=Math.min(SKL.max,tk[k]+SKL.aceUp);return Object.assign(tk,{_ace:k})}
  return tk}
const ZC=['#8fd3f4','#ffd86b','#7fdcb5','#ff9f8f'];
// 15판 진료 해금: 체어마다 따로. cg=그 체어의 성능 레벨, room=진료실 번호(0부터) 이상에서만. 평판·직원 수 조건은 없어요
// tier: 1 기본·2 일반·3 전문·4 고급·5 최상급(평판에 따라 오는 비율이 달라요, DIST). sn·col: 대기 환자 머리 위 질환 표시
const TR={scale:{n:'스케일링',fee:15000,t:4,need:'hyg',tier:1,room:0,cg:1,sn:'스',col:'#9fd8f5'},cav:{n:'충치 치료',fee:40000,t:7,need:'doc',tier:1,room:0,cg:1,sn:'충',col:'#ffb48f'},flu:{n:'불소 도포',fee:10000,t:3,need:'hyg',tier:1,room:0,cg:1,sn:'불',col:'#bfe8ff'},
 ext:{n:'발치',fee:30000,t:5,need:'doc',tier:2,room:0,cg:5,sn:'발',col:'#ff9aa0'},gum:{n:'잇몸 치료',fee:50000,t:6,need:'doc',tier:2,room:0,cg:5,sn:'잇',col:'#ffb3c8'},endo:{n:'신경 치료',fee:80000,t:8,need:'doc',tier:2,room:0,cg:8,sn:'신',col:'#ffcf9a'},
 ortho:{n:'교정',fee:120000,t:10,need:'doc',tier:3,room:1,cg:10,sn:'교',col:'#c9b6ff'},crown:{n:'크라운',fee:150000,t:9,need:'doc',tier:3,room:1,cg:12,sn:'크',col:'#ffe08a'},wis:{n:'사랑니 발치',fee:100000,t:8,need:'doc',tier:3,room:1,cg:12,sn:'사',col:'#f7a8a8'},
 implant:{n:'임플란트',fee:300000,t:14,need:'doc',tier:4,room:1,cg:20,sn:'임',col:'#ffd76a'},bridge:{n:'브릿지',fee:250000,t:12,need:'doc',tier:4,room:1,cg:20,sn:'브',col:'#e6d3a3'},
 bone:{n:'치조골 이식',fee:200000,t:12,need:'doc',tier:5,room:2,cg:30,sn:'골',col:'#8fe3c8'},sinus:{n:'상악동 거상술',fee:350000,t:15,need:'doc',tier:5,room:2,cg:30,sn:'상',col:'#a8d8c8'}};
// 15판: 평판 레벨별 질환 단계 비율(1~5단계, %). 1단계는 언제나 30% 이상
const DIST=[[1,[100,0,0,0,0]],[3,[75,25,0,0,0]],[10,[55,25,20,0,0]],[14,[40,25,20,15,0]],[17,[32,20,20,16,12]],[30,[30,18,20,18,14]]];
const tierShare=lv=>{const L=rqAt(lv||rlv());let d=DIST[0][1];for(const [l,x] of DIST)if(L>=l)d=x;return d};
// 나쁜 소문(15판, 25.0.0 2차: 육아휴직 해고 적발(법 위반)에서만 쌓임. n8·공부 bad는 떠난 손님 인내심 깎임 막기(합 상한 50%)): 최대 10. 1스택마다 유입 -3%·진료비 -2%, 게임 시간 60초마다 -1
const BAD={max:10,leave:1,send:.5,arr:.03,fee:.02,sec:60};
const badArr=()=>1-BAD.arr*(S.bad||0),badFee=()=>1-BAD.fee*(S.bad||0);
const wpick=o=>{const ks=Object.keys(o);let x=Math.random()*ks.reduce((m,k)=>m+o[k],0);for(const k of ks){x-=o[k];if(x<=0)return k}return ks[0]};
function pickTr(ag){const w=MIX[ag]||MIX.norm,sh=tierShare();let x=Math.random()*100,tr=1;for(let i=0;i<5;i++){x-=sh[i];if(x<=0){tr=i+1;break}}let o={};for(const t in w)if(TR[t].tier===tr&&unl(t))o[t]=w[t];if(!Object.keys(o).length)for(const t in w)if(TR[t].tier===1)o[t]=w[t];return wpick(o)}// 19판: 등급 안에서도 해금된 질환만
const trW=(t,lv)=>{const d=TR[t],sh=tierShare(lv)[d.tier-1];if(!sh||!unlAt(t,lv))return 0;let s=0;for(const k in MIX.norm)if(TR[k].tier===d.tier&&unlAt(k,lv))s+=MIX.norm[k];return sh/100*(MIX.norm[t]||0)/s};
const lockShare=lv=>Math.max(0,1-Object.keys(TR).filter(anySlot).reduce((m,t)=>m+trW(t,lv),0));
// 9.5판: 치료(수술)별 세부 단계와 담당. 담당이 진료실에 없으면 그 단계에서 막대가 멈춰요. 시간 합계는 예전 치료 시간과 같아요(기본값)
// 위생사 단계는 치과위생사 업무 범위(치석 제거·불소 도포·인상 채득·교정용 호선 장착·방사선 촬영) 안에서만 정했어요
const SUB={scale:[['치석 제거','hyg',3],['불소 도포','hyg',1]],
 cav:[['마취','doc',1.5],['충치 삭제','doc',2.5],['충전','doc',2],['교합 확인','doc',1]],
 ext:[['진료','doc',1],['마취','doc',1],['절개','doc',1],['발치','doc',2]],
 ortho:[['인상 채득','hyg',2],['브래킷 부착','doc',4],['호선 장착','hyg',2],['교합 확인','doc',2]],
 implant:[['방사선 촬영','hyg',1],['마취','doc',2],['절개','doc',2],['드릴링','doc',3],['식립','doc',4],['봉합','doc',2]],
 bone:[['마취','doc',2],['절개','doc',2],['뼈 이식','doc',5],['차폐막','doc',1.5],['봉합','doc',1.5]],
 flu:[['치면 세마','hyg',1],['불소 도포','hyg',2]],
 gum:[['치석 제거','hyg',2],['마취','doc',1],['치근 활택','doc',2],['소독','doc',1]],
 endo:[['마취','doc',1.5],['신경 제거','doc',3],['근관 세척','doc',2],['근관 충전','doc',1.5]],
 crown:[['마취','doc',1.5],['치아 삭제','doc',3],['인상 채득','hyg',2],['크라운 접착','doc',2.5]],
 wis:[['방사선 촬영','hyg',1],['마취','doc',1.5],['절개','doc',1.5],['분할 발치','doc',3],['봉합','doc',1]],
 bridge:[['마취','doc',2],['지대치 삭제','doc',4],['인상 채득','hyg',2],['브릿지 접착','doc',4]],
 sinus:[['방사선 촬영','hyg',1],['마취','doc',2],['절개','doc',2],['상악동 거상','doc',5],['뼈 이식','doc',3],['봉합','doc',2]]};
// 12판(사용자 요청) 고가치료 상담: 진단 뒤 '상담' 단계에서 코디네이터(데스크·대기 누구든)가 고가 치료를 권해요. 코디네이터가 없으면 건너뛰어요
// p: 한 환자에게 고가 카드가 나올 확률. card.x: 기본 진료비의 몇 배를 더 받는지(수납 때 함께). 미백·라미네이트는 평판 Lv rl, 교정·임플란트는 그 진료 해금 레벨부터
// bud.cap: 예산별로 무리 없는 배수(넘으면 과잉 권유: 수락률 ×(cap/x)^over, 수락해도 review 확률로 평판 cut 하락)
// acc: 기본 수락률, match: 설명 카드가 관심사와 맞으면 더함, sec: 고르는 시간(초, 지나면 코디네이터가 예산 안에서 알아서 권해요)
const CONS={pause:false,rl:25,p:.5,acc:.4,match:.25,over:2,review:.2,cut:.01,sec:10,
  card:{white:{n:'미백',x:1},lami:{n:'라미네이트',x:3},ortho:{n:'교정',x:2,tr:'ortho'},implant:{n:'임플란트',x:4,tr:'implant'}},
  exp:{photo:{n:'전후 사진 보여주기',int:'look'},split:{n:'분할 납부 안내',int:'price'},sale:{n:'이벤트 할인',int:'fast',up:.1,fee:.85,d:'오늘 시작하면 추가 진료비 -15%'}},
  bud:[{n:'낮음',cap:1},{n:'보통',cap:2},{n:'높음',cap:4}],int:{price:'가격',look:'외모',fast:'빠른 치료'}};
const subsT=t=>SUB[t].map(([n,role,d])=>({n,role,d,t}));
const subsOf=p=>trsOf(p).flatMap(subsT);
// 평판 단계별 한 환자가 가질 수 있는 질환 수(최대 3개)와, 질환이 하나 더 붙을 확률
const MULTI={max:t=>t>=3?3:t>=2?2:1,chance:.35};
const ROLE={doc:{n:'페이원장',hire:120000,top:C.white,bot:'#dfe9e6',hair:'#2b211c'},hyg:{n:'치과위생사',hire:70000,top:C.pink,bot:C.pink,hair:'#5a3a2a'},aide:{n:'간호조무사',hire:45000,top:'#8fd3b8',bot:'#6fbfa0',hair:'#3b2a20'},desk:{n:'데스크 코디네이터',hire:60000,top:C.navy,bot:'#2a355c',hair:'#1f1a18'}};
const PT={norm:{n:'일반',pat:45,mult:1},kid:{n:'아이',pat:28,mult:.8},emg:{n:'응급',pat:22,mult:3}};
const MIX={norm:{scale:5,cav:4,flu:3,ext:1,gum:2,endo:2,ortho:2,crown:2,wis:1,implant:2,bridge:1,bone:1,sinus:1},kid:{scale:2,cav:6,flu:4,ext:4,ortho:3},young:{scale:6,cav:4,flu:2,ext:1,gum:1,endo:2,ortho:3,crown:1,wis:3,implant:1},mid:{scale:4,cav:4,flu:1,ext:2,gum:3,endo:3,ortho:1,crown:3,wis:1,implant:3,bridge:2,bone:2,sinus:1},old:{scale:2,cav:2,ext:4,gum:3,endo:2,crown:3,implant:5,bridge:4,bone:3,sinus:3},emg:{ext:6,cav:4}};
// 9판 연령대: 대기실에서 참는 시간(초)과 오는 비율. 응급은 이 시간의 절반
const AGE={kid:{n:'어린이',pat:28,w:.24},young:{n:'청년',pat:38,w:.3},mid:{n:'중장년',pat:46,w:.28},old:{n:'어르신',pat:60,w:.18}};
const ageOf=q=>(q.look&&q.look.age)||q.age||(q.type==='kid'?'kid':'mid');
const isKid=q=>ageOf(q)==='kid';
// 확장 난이도: 진료실 1의 체어 증설은 쉽게, 진료실 2·3은 개설·증설 비용과 조건을 크게 올림
const TIERS=[1,25,75,140,225,260], ROOM_LV=SKL.roomLv, CH_COST=[[40000,120000],[3000000,12000000],[25000000,100000000]], CH_LV=[[0,0],[10,20],[10,20]];
// 25.0.0 개정 2(docs/rep-td-plan.md 0-2-6): 평판 Lv 1~500. XPK 기준점 [새 Lv, 누적 경험치, 환산 옛 Lv]. XPREP[i] = Lv i+1 누적 경험치(기준점 사이 로그 보간), rqAt(L) = 환산 옛 Lv(직선)
// 진료실 2·3은 Lv100·200 보스를 깨면 열려요(23-rep.js bossWin). 체어 증설은 진료실별 2·3번째 체어에 평판 레벨(CH_RL)도 필요해요
const XPK=[[1,0,1],[2,3,1.5],[10,30,3],[25,120,5],[50,480,8],[75,1200,10],[100,2300,12],[140,5000,15],[200,15000,18],[225,22000,20],[260,40000,25],[300,60000,30],[350,80000,35],[400,120000,40],[450,165000,45],[500,220000,50]];
const xpSeg=L=>{let k=0;while(k<XPK.length-2&&XPK[k+1][0]<L)k++;return k};
const rqAt=L=>{L=Math.max(1,Math.min(500,L));const k=xpSeg(L),[a,,p]=XPK[k],[b,,q]=XPK[k+1];return p+(q-p)*(L-a)/(b-a)};
const XPREP=(()=>{const a=[];for(let L=1;L<=500;L++){const k=xpSeg(L),[l0,x0]=XPK[k],[l1,x1]=XPK[k+1];let x=L===l0?x0:L===l1?x1:x0<=0?x1*(L-l0)/(l1-l0):Math.exp(Math.log(x0)+(Math.log(x1)-Math.log(x0))*(L-l0)/(l1-l0));x=Math.round(x);if(L>1&&x<=a[L-2])x=a[L-2]+1;a.push(x)}return a})(), CH_RL=[];// 개정 2(0-2-3) 기본은 [[5,18],…], 오너 결정(12-16): 진료실 1의 2번째 체어는 평판 제한 없음(1)
const SUR='김이박최정강조윤장임한오서신권황안송류홍'.split(''), GIV=['서연','지훈','민서','도윤','하은','준호','수아','예준','지민','현우','유나','태윤','소율','건우','다인','시우','채원','은호'];
const LOOK={hair:['#2b211c','#5a3a2a','#1f1a18','#7a4b2a','#3b3b3b'],skin:['#f2c7a0','#e8b48c','#d9a47c','#f5d2b0'],top:['#e57f5b','#5b8fe5','#8b6fd1','#e5c35b','#5bc0a8','#d45b7a','#7a8a99'],bot:['#3b4a6b','#4a3b2b','#2b2b33','#5a6b4a']};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const $=id=>document.getElementById(id);
const rm=()=>{try{if(S&&S.lowFx)return true}catch(e){}return matchMedia('(prefers-reduced-motion: reduce)').matches};// 22판 3단계: 설정 '효과 줄이기'도 같이 봐요

function fmt(n){n=Math.floor(n);if(n<10000)return n.toLocaleString('ko-KR')+'원';if(n<1e8){const m=n/1e4;return (m<100?m.toFixed(1).replace(/\.0$/,''):Math.floor(m).toLocaleString('ko-KR'))+'만원'}if(n<1e12)return (n/1e8).toFixed(2).replace(/\.?0+$/,'')+'억원';return (n/1e12).toFixed(2).replace(/\.?0+$/,'')+'조원'}
function hms(ms){const s=Math.round(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return [h&&h+'시간',m&&m+'분',x&&x+'초'].filter(Boolean).join(' ')||'0초'}
const offTxt=()=>hms(offH()*3600000);
function hm(ms){const m=Math.floor(ms/60000);return m>=60?Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':''):Math.max(1,m)+'분'}

const chairObj=()=>({p:null,s:0,t:0,wait:0,parts:{hp:1,seat:1,lit:1,cam:1},g:1});
// 직원 스탯 4종(1~5, 3이 보통): 체력·멘탈·스킬·정치력
const STAT={hp:'체력',mt:'멘탈',sk:'손재주',po:'정치력'};
// 9.3판: 지원자 스탯은 평판 단계별로 범위가 달라요. 대부분 낮게 들어오고, 근속 일수에 따라 올라요
// 평판 단계(0~5)별: 보통 수준(mid), 들어올 수 있는 최고(cap), 한 스탯만 높은 지원자 확률(hi), 네 스탯이 고루 높은 지원자 확률(all)
const APPST={mid:[1.5,1.8,2.1,2.4,2.7,3],cap:[3,3,4,4,5,5],hi:[.05,.07,.09,.11,.13,.15],all:[0,.005,.01,.02,.03,.04]};
// 근속 성장: 근속 3일(실제 45분)마다 스탯 하나 +1(최대 5)
const GROW={every:days(3)};
const stTier=()=>typeof S!=='undefined'&&S&&S.rooms?tier():0;
const rs=t=>Math.max(1,Math.min(APPST.cap[t],Math.round(APPST.mid[t]+(Math.random()+Math.random()-1)*.9)));
function mkSt(t0){const t=t0==null?stTier():t0,ks=['hp','mt','sk','po'];const st={};ks.forEach(k=>st[k]=rs(t));
  if(Math.random()<APPST.all[t]){ks.forEach(k=>st[k]=Math.max(4,Math.min(5,APPST.cap[t]-(Math.random()<.5?1:0))));st.rare='all'}
  else if(Math.random()<APPST.hi[t]){const k=pick(ks);st[k]=Math.min(5,Math.max(st[k]+2,APPST.cap[t]));st.rare='hi'}
  return st}
const sv=(x,k)=>(x&&x.st&&x.st[k])||3;
const pips=x=>'<span class="stats">'+Object.keys(STAT).map(k=>`<span class="stat">${STAT[k]} ${'●'.repeat(sv(x,k))}<i>${'●'.repeat(5-sv(x,k))}</i></span>`).join('')+'</span>';
function newApp(t,ro,job){const role=ro&&ro!=='any'?ro:pick(['doc','hyg','desk','doc','hyg','aide']);const lv=1+Math.floor(Math.random()*Math.random()*4);const a={role,lv,name:pick(SUR)+pick(GIV),st:mkSt(t)},tk=mkTk(role,job||'local');if(tk)a.tk=tk;return a}
function fresh(){const now=Date.now();return {v:4,seenVer:'new',dlk:0,vib:1,lowFx:0,resetNote:!!S0old,start:now,dayMs:DAY,pay:[],savedAt:now,unl:['scale','cav','flu'],money:30000,rx:0,rxBank:0,rxV:2,wst:0,wbox:0,boss:{clr:[],try:0},monE:0,served:0,missed:0,seq:3,wLv:1,dLv:1,arrT:3,
 rooms:[0,1,2].map(i=>({open:i===0,lv:1,chair:1,n:1,ch:[chairObj()]})),
 gachaV:1,staff:[{id:1,role:'doc',lv:1,name:pick(SUR)+pick(GIV),hired:now,tk:startTk('doc')},{id:2,role:'hyg',lv:1,name:pick(SUR)+pick(GIV),hired:now,tk:startTk('hyg')}],teams:[],teamV:1,vices:[],
 appDay:1,apps:[],appSeen:false,queue:[],pending:null,intro:false,tut:0,ul:{},ob:{t:0},ngV:3,q1v:2,chV:2,trV:15,bad:0,badT:0}}
// 21판 QA C1: 옛 저장 변환(migrate→pt→chConv)이 PART를 쓰니 불러오기보다 먼저 정의해요
// 22판 체어(docs/chair-growth-v2-plan.md 2절): 돈으로는 핸드피스만 올려요. 세대 = 핸드피스 상한 10칸을 여는 열쇠, 보조 3종은 세대 따라 저절로
const PART={k:['hp','seat','lit','cam'],
  n:{hp:'핸드피스',seat:'시트',lit:'무영등',cam:'구강 카메라'},
  ico:{hp:'part_handpiece',seat:'part_seat',lit:'part_light',cam:'part_camera'},
  c0:{hp:50000},grow:1.25,// 핸드피스 올리는 비용: 5만 × 1.25^(Lv−1) (20판 체어와 같음)
  hp:.05,// 핸드피스 Lv당 진료 속도 +5%(Lv50 ×3.45)
  max:50,// 핸드피스 최고 Lv
  per:10,// 세대당 핸드피스 상한(세대 × 10)
  seat:.02,// 시트: 세대마다 이 체어 진료비 +2%(5세대 +8%)
  lit:.15,// 무영등: 세대마다 스킬 차이 감속 15% 완화(5세대 −60%)
  cam:.05,// 구강 카메라: 세대마다 고가 진료 확률 +5%(5세대 ×1.2)
  gen:[null,{c:0,rl:1},{c:1e5,rl:1},{c:1e6,rl:1,room:1},{c:1e7,rl:1,room:2},{c:5e7,rl:1}]};/* 26.0.1(오너 '빼고 돈만'): 세대 평판 조건 삭제(2세대 Lv50·5세대 Lv255 → 1) */// 세대: 바꾸는 비용·평판·열린 진료실(속도 보너스 없음)
// 20판 체어 Lv → 핸드피스 Lv 그대로, 세대 = ⌈Lv÷10⌉(평판 조건 안 따짐, R5). 옛 저장·c.lv를 넣은 시험도 여기로 와요
function chConv(lv){const hp=Math.min(PART.max,Math.max(1,Math.round(lv)||1));return {g:Math.max(1,Math.ceil(hp/10)),hp}}
// 21판 시험 저장(부품·세대 속도 보너스) → 그때 속도 이상이 되는 가장 낮은 핸드피스 Lv
function chConv21(p,g){const m=(1+.03*((p&&p.hp||1)-1))*[1,1,1.02,1.04,1.06,1.08][g||1];return chConv(Math.ceil(1+(m-1)/PART.hp-1e-9))}
function pt(c){if(c.lv!=null||!c.parts){const o=chConv(c.lv||1);c.parts={hp:o.hp};c.g=o.g;delete c.lv}if(!c.g)c.g=1;const P=c.parts;P.seat=P.lit=P.cam=c.g;return P}// 보조 3종 Lv = 세대
const cl=c=>c?pt(c).hp:1;// 체어 아래 Lv = 핸드피스 Lv(1~50)
const pCap=c=>Math.min(PART.max,(pt(c),c.g)*PART.per);
// 23.0.0(기획 5-1): 진료실마다 의사를 대장으로 팀을 만들고 같은 방 위생사·조무사를 먼저 넣어요(옛 방 동료가 같은 팀). 남는 사람은 teamFix가 채우거나 지원 인력
// room·leave.room·진료실 스위치 sw·조무사 적발 기록(aDay·warn.aide·aevt)을 지우고, 대기(room -1)였던 직원도 근무해요. 첫 실행 때 한 번 안내(teamTip)
function teamMig(s){const st=s.staff||[],T=s.teams=s.teams||[];const rm=x=>x.leave&&x.leave.room!=null?x.leave.room:x.room;
  (s.rooms||[]).forEach((r,ri)=>{const inR=st.filter(x=>!x.temp&&rm(x)===ri),hs=inR.filter(x=>x.role==='hyg'),as=inR.filter(x=>x.role==='aide');
    inR.filter(x=>x.role==='doc').forEach(d=>{if(T.some(t=>t.lead===d.id))return;T.push({lead:d.id,hyg:hs.splice(0,TEAM.hyg).map(x=>x.id),aide:TEAM.aide>0&&as.length?as.shift().id:null})})});
  st.forEach(x=>{delete x.room;if(x.leave)delete x.leave.room});(s.rooms||[]).forEach(r=>{delete r.sw});delete s.aDay;delete s.aevt;if(s.warn)delete s.warn.aide;
  if(st.length)s.teamTip=st.some(x=>x.role==='aide')?1:2;teamFix(s)}
// 25.0.0 옛 저장(★ 평판) → 평판 경험치(rep-td-plan 5절): 레벨 그대로, 경험치는 그 Lv 시작점. 그 Lv보다 낮은 보스는 깬 것으로(보석 없음), 딱 보스 Lv면 아직(웨이브 바 '보스 도전')
// migrate는 01-data.js를 읽는 중에 돌아서 아래에 있는 BOSS를 못 써요 → 보스 Lv는 여기 숫자로 둬요(BOSS.lv와 같게)
// 옛 Lv L → 새 Lv: 환산 옛 Lv가 L인 새 Lv(기준점 사이 직선, 반올림). 단 그 옛 Lv에서 열려 있던 것이 닫히지 않게 해금 Lv까지 올림(옛 7→45 신경, 11→90 크라운, 19→215·24→255)
const OLDTHR={7:45,11:90,19:215,24:255};
function lvOfOld(L){if(L>=XPK[XPK.length-1][2])return 500;let N=1;for(let k=0;k<XPK.length-1;k++){const [a,,p]=XPK[k],[b,,q]=XPK[k+1];if(L>=p&&L<=q){N=Math.round(a+(b-a)*(L-p)/(q-p));break}}return Math.max(N,OLDTHR[L]||0)}
function rxMig(s){const OLD=[0,5,10,15,20,26,35,46,61,80,100,126,159,199,250,307,378,464,570,700,864,1066,1315,1622,2000,2402,2885,3466,4163,5000],
    O40=[0,10,30,60,120,190,300,480,755,1200,1550,2000,2700,3700,5000,6300,7950,10000,12250,15000,16900,19100,21550,24300,27400,30900,34850,39300,44350,50000,54550,59550,65000,70950,77450,84550,92300,100750,109950,120000];
  let L=1;if(s.rxV===1)O40.forEach((v,i)=>{if((s.rx||0)>=v)L=i+1});else OLD.forEach((v,i)=>{if((s.best||0)>=v)L=i+1});
  let N=lvOfOld(L);
  const r=s.rooms||[],o2=!!(r[1]&&r[1].open),o3=!!(r[2]&&r[2].open);if(N>100&&!o2)N=100;if(N>200&&!o3)N=200;// 진료실이 아직이면 그 보스 앞에서 멈춤
  const clr=[];for(let b=10;b<N;b+=10)clr.push(b);if(o2&&!clr.includes(100))clr.push(100);if(o3&&!clr.includes(200))clr.push(200);// 이미 연 진료실은 절대 닫지 않음
  s.rx=XPREP[N-1];s.rxBank=0;s.wst=s.wst||0;s.wbox=s.wbox||0;s.boss={clr,try:0};s.rxMigN=clr.length;s.wsn={};s.wsg={};
  if(N>=2&&!s.rxV)s.rxNote=1;delete s.stars;delete s.best;delete s.repGain;delete s.repHint;s.rxV=2}
function migrate(s){
  if(!s)return null;
  if(s.v===1){s.rooms.forEach(r=>{r.n=1;r.ch=[{p:r.p||null,s:r.s||0,t:r.t||0,wait:r.wait||0}];delete r.p;delete r.s;delete r.t;delete r.wait});s.v=2}
  if(s.v===2&&s.tut==null)s.tut=0;
  if(s.v===2){s.staff.forEach(x=>{if(x.hired==null)x.hired=s.savedAt||Date.now()});if(!s.vices){s.vices=s.vice?[{id:(s.seq=(s.seq||3)+1),name:s.vice.name,lv:s.vice.lv,since:s.vice.since,st:{hp:3,mt:3,sk:3,po:3}}]:[]}delete s.vice;[...s.staff,...(s.apps||[])].forEach(x=>{if(!x.st)x.st={hp:3,mt:3,sk:3,po:3}});if(s.tut&&!s.tutV)s.tut=s.tut===3?4:s.tut===2?3:s.tut>=4?0:1;s.tutV=2;if(!s.chV){s.rooms.forEach(r=>r.ch.forEach(c=>{c.lv=Math.max(1,r.chair||1)}));s.chV=1}s.rooms.forEach(r=>r.ch.forEach(c=>{if(c.p&&!c.p.trs)c.p.trs=[c.p.tr]}));(s.queue||[]).forEach(q=>{if(!q.trs)q.trs=[q.tr]})}
  if(s.v===2&&(s.dayMs||900000)!==DAY){const sv=s.savedAt||Date.now();s.start=sv-(sv-(s.start||sv))*DAY/(s.dayMs||900000);s.dayMs=DAY}
  // 26.0.0 하루 5분→3분: 지금 날짜(n일차)를 그대로 두고 시작 시각만 맞춰요
  if(s.v>=3&&s.dayMs&&s.dayMs!==DAY){const sv=s.savedAt||Date.now();s.start=sv-(sv-(s.start||sv))*DAY/s.dayMs;s.dayMs=DAY}
  if(s.v===2&&!s.pay)s.pay=[];
  if(s.v===2&&!s.trV){const old=['ext','ortho','implant','bone'].filter(t=>(s.unl||[]).includes(t));if(old.length){const r=s.rooms[0];let ci=0;r.ch.slice(0,r.n).forEach((c,i)=>{if((c.lv||1)>(r.ch[ci].lv||1))ci=i});s.vet={room:0,chair:ci,trs:old}}s.trV=15;s.bad=s.bad||0;s.badT=s.badT||0}
  if(s.v===4)stMig(s);// 21판 공부 트리
  if(s.v===4&&s.coFree==null&&(s.best||0)>=5)s.coFree=1;// 22판: 이미 평판 Lv2를 넘긴 저장엔 코디 무료 지원자를 다시 보내지 않아요
  if(s.v===4&&!(s.chV>=2)){(s.rooms||[]).forEach(r=>(r.ch||[]).forEach(c=>{if(c.lv==null&&c.parts){const o=chConv21(c.parts,c.g);c.parts={hp:o.hp};c.g=o.g}pt(c)}));s.chV=2}// 22판: 20판 체어 Lv·21판 부품을 핸드피스·세대로 옮겨요
  if(s.v===4){if(s.vib==null)s.vib=1;if(s.lowFx==null)s.lowFx=0}// 22판 3단계: 진동 켬·효과 줄이기 끔이 기본
  // 22판 첫 30초·기능 하나씩(P1~P8): 옛 저장은 체험·시작 창 없이, 원래 처음부터 보이던 기능은 모두 열어 둬요(공부·방사선실·진료실 안내 같은 잠긴 것만 평판 따라 조용히)
  if(s.v===4&&s.ul==null){if(s.intro&&!s.served){s.ul={};s.ob={t:0};s.apps=[]}else{s.ul={rep:1,gem:1,goal:1,staff:1,fac:1,rooms:1,spd:1,score:1,goals:1,guest:1,cry:1,news:1,gemshop:1};s.ulOld=1;s.ob=null;s.hqA=1}s.intro=false;if(s.tut>=1&&s.tut<=6)s.tut=0}
  if(s.v===4&&!s.ngV){if(s.ng!=null)s.ng=[0,0,1,2][s.ng]??s.ng;s.ngV=2}
  // 23판(오너 사진: 129일차인데 첫 목표·'새 기능!'): 체험을 끝낸 저장은 이미 이룬 목표를 한 번에 정리(ngMig, 19-feel ngTick)하고,
  // 새로 생긴 기능 중 이미 조건을 채운 건 알림 없이 열어요(ulOld). 이후 판은 ulK(알던 기능 목록)로 같은 일을 해요
  if(s.rooms&&s.rooms[1]&&s.rooms[1].open&&!s.r2gift){s.r2gift=1;s.wreath=1}// Lv100 보상은 소급 안 하고 화환만
  if(!s.inv){s.inv={};if(s.wreath)s.inv.wreath=1;for(let i=2;i<=Math.min(5,s.wLv||1);i++)s.inv['w'+i]=1;for(let i=1;i<=Math.min(10,s.decor||0);i++)s.inv['d'+i]=1;s.place=s.place||{};if(Object.keys(s.inv).length){s.invNew=1;s.invMsg=1}}// 꾸미기 보관함: 옛 저장은 보관함에만(놓지 않음)
  if(s.v===4&&!(s.q1v>=2)){const m={1:4,3:1,4:6,5:3,6:7,7:5};['gemOnce','qok'].forEach(k=>{const o=s[k];if(!o)return;const t={};for(const a in m)if(o['q1_'+a]){t['q1_'+m[a]]=o['q1_'+a];delete o['q1_'+a]}Object.assign(o,t)});s.q1v=2}// 26.0.1: 일지 1장 순서가 바뀌어 끝낸 칸을 새 자리로 옮겨요(보석은 다시 안 줘요)
  if(s.v===4&&s.ngV<3){if(!s.ob&&(s.served||0)>=30)s.ngMig=1;s.ngV=3}
  if(s.v===4&&s.ul&&!s.ulK&&!s.ob&&(s.served||0)>=30){s.ulOld=1;s.nfQ=(s.nfQ||[]).filter(k=>!String(k).startsWith('nf:'));if(String(s.t2).startsWith('nf:'))s.t2=0}
  if(s.v===4&&!s.teamV){teamMig(s);s.teamV=1}
  if(s.v===4&&!s.gachaV){s.gachaV=1;// 26.0.0 뽑기 개편: 공고·대기 지원자 정리, 네임드=★3, 개편 기념 고급 10연 1번 + 천장 20
    if(s.job&&typeof jobCost==="function"){try{s.money=(s.money||0)+jobCost(s.job.k)}catch(e){}}s.job=null;s.gemHH=null;
    (s.staff||[]).forEach(x=>{if(x.nm)x.gr=3;if(!x.nm&&x.lv>10)x.cap=x.lv;x.raise=x.raise&&x.raise>1?x.raise:x.raise;x.grudge=0});
    s.gacha={pity:20,day:"",dayN:0,first10:0,free10:1,edu:0,gOpen:1,dOpen:1,gold1:1};if(s.rooms&&s.rooms[2]&&s.rooms[2].open)s.r3gift=1;s.dex={};(s.staff||[]).forEach(x=>{if(x.id!==1)s.dex[x.nm||("r_"+x.role)]=1})}
  if(s.v===4&&!s.vil)s.vil={d:0,met:{},reg:{},wk:0,gem:{},at:0,sd:0,pd:0,ad:0,lf:null};// 24.0.0 빌런 수첩(없으면 빈 것으로)// 23.0.0 진료실 배치 → 진료팀
  if(s.v===4&&(s.rxV||0)<2)rxMig(s);
  if(s.v===4&&(s.staff||[]).some(x=>x.leave||x.temp)){const back=[];s.staff=s.staff.filter(x=>!x.temp);s.staff.forEach(x=>{if(x.leave){delete x.leave;back.push(x.name)}});if(back.length)s.lvMsg=back}// 12-17 육아휴직 삭제: 휴직자는 바로 복귀, 대체 인력은 환급 없이 떠나요// 25.0.0 평판 경험치
  return s.v===4?s:null;// 19판(원장님 결정): 진료 시스템이 바뀌어 v2 저장은 새로 시작(안내 1회)
}
let S,S0old=false;
let raw0=null;try{const raw=raw0=localStorage.getItem(KEY);S0old=!!raw&&JSON.parse(raw).v!==4;S=migrate(raw?JSON.parse(raw):null)}catch(e){S=null;console.error(e)}
// 21판 QA C1: 옛 저장을 못 읽어 새로 시작할 땐 덮어쓰기 전에 원본을 따로 남겨요
if(!S&&raw0){try{if(!localStorage.getItem(KEY+'_bak'))localStorage.setItem(KEY+'_bak',raw0)}catch(e){}S0old=true}
if(!S)S=fresh();

const tier=()=>{const l=rlv();let t=0;TIERS.forEach((v,i)=>{if(l>=v)t=i});return t};
// 받침에 따라 조사를 골라요(a: 받침 있음, b: 없음)
const ju=(w,a,b)=>{const s=String(w);if(/\d$/.test(s))return '013678'.includes(s.slice(-1))?a:b;// 숫자는 읽는 소리(영·일·삼·육·칠·팔은 받침)
  const c=s.charCodeAt(s.length-1)-0xAC00;return c>=0&&c<11172&&!(c%28)?b:a};
const rq=()=>rqAt(rlv());// 환산 옛 Lv(소수): 진료비·유입·질환 비율처럼 '레벨마다 몇 %'는 이걸로
const rlv=()=>{const x=S.rx||0;let l=1;XPREP.forEach((v,i)=>{if(x>=v)l=i+1});return l};
// 14판: 소문난 치과는 조금 비싸도 와요. 평판 Lv당 진료비 +1% (진료실 진료비 배율과 따로 곱해요)
// 20판: 진료실 레벨 삭제 → 진료비 성장은 평판 5%/Lv + 질환 레벨 10%/Lv
// 20판 3단계: 평판 진료비 5%→8%/Lv(진료실 레벨 배수가 빠져 줄어든 중반 수입 보충)
// 22판(원장님 결정): 기본 속도 ×1.5로 화면은 빨라져도 성장 속도(진료실 해금·30/60일 수입)는 그대로 두려고 진료비에 FEEK를 곱해요(봇 3씨앗으로 맞춤)
const FEEK=.66;/* 26.0.1(오너 12-18, 기획 b3f19bd 7-2): 초반 손님 90%·전공 넣으며 .665→.65, 정식 sim 30일 92%라 허용 범위(.65~.66) 끝 .66 */// 12-17 오너 확정(staff-merge-plan 13절 5ce5049): .79 → .67(−15%), 기획 14절(da917c1) .665: 정식 봇 30일 95%·60일 99%
const REPFEE=.06,repFee=()=>1+REPFEE*(rq()-1),DLFEE=.05,dlFee=(p,t)=>1+DLFEE*(dlOf(p,t)-1);
const chairsOpen=()=>S.rooms.reduce((a,r)=>a+(r.open?r.n:0),0);
// 11.5판(사용자 요청): 대기실·데스크 시설 효과는 코디네이터가 데스크에 배치돼 있어야 켜져요(없으면 Lv1 기준)
const wL=()=>deskP()?S.wLv:1,dL=()=>deskP()?S.dLv:1;
const seats=()=>Math.min(8,3+wL());
const capH=()=>2+(dL()-1)*10/60;// 18판(방치 정산 안 A, 원장님 확정): 기본 2시간, 데스크 레벨마다 +10분
// (예전) 11.4판(사용자 요청): 기본 방치 상한 6시간(데스크 Lv1), 레벨마다 +30초
const act1=s=>!s.leave&&!trainOn(s);// 19판: 연수 중엔 자리를 비워요(배치는 유지)
const trainOn=s=>!!(s.train&&s.train.until>Date.now());
const staffN=()=>S.staff.filter(s=>!s.temp).length;
// 부원장: 평판 Lv 10부터 영입. 영입하면 자리 비운 동안 자동 운영 상한이 늘어남(4+2×레벨 시간, 전체 최대 12시간)
// 부원장: 여러 명(기본 최대 3명). 스탯 4종은 직원과 같음
const VICE={rl:75,show:50,cost:1000000,max:10,num:3,grow:1.5,per:.08};
const vicesA=()=>S.vices||[];
const vsulk=v=>v.sulk&&v.sulk.until>Date.now()?v.sulk.pen:0;
const viceCost=v=>Math.round(300000*1.6**(v.lv-1));
const hireViceCost=()=>Math.round(VICE.cost*VICE.grow**vicesA().length);
const viceH=v=>Math.max(1,Math.round((4+2*v.lv+(sv(v,'hp')-3))*(1-vsulk(v))));
const offH=()=>vicesA().length?Math.min(12,capH()+vicesA().reduce((m,v)=>m+viceH(v),0)):capH();
const viceSpd=()=>1+vicesA().reduce((m,v)=>m+.03*sv(v,'sk')*(1-vsulk(v)),0);
const vicePo=()=>vicesA().reduce((m,v)=>Math.max(m,sv(v,'po')),0);
const polGuard=()=>vicesA().length?Math.max(.25,1-.15*vicePo()):1;
const mkVice=()=>({id:++S.seq,lv:1,name:pick(SUR)+pick(GIV),st:mkSt()});
const vcand=()=>S.vcand||(S.vcand=mkVice());
const atDesk=s=>act1(s)&&s.role==='desk'&&!s.off;// off=1: 채용했지만 데스크에 배치 안 함
const deskLv=()=>S.staff.filter(atDesk).reduce((m,s)=>Math.max(m,s.lv),0);
// 23.0.0(원장님 결정 R2·R4): 간호조무사 위생사 업무 스위치·적발·벌금은 당분간 삭제. 조무사는 '준비'(5) 단계만 해요(되살릴 땐 12판 AIDE·aideRoll 참고)
const grp=ro=>ro==='aide'?'hyg':ro;
const hasR=(s,ri,ro,c)=>s.role===ro||ro==='hyg'&&s.role==='aide'&&!!(c&&c.s===5);
// 23.0.0: 진료실 구분 없이 치과 전체(ri는 예전 호출과 맞추려고 받기만 해요)
const roleLv=(ri,role)=>role==='desk'?deskLv():S.staff.filter(s=>act1(s)&&hasR(s,ri,role)).reduce((m,s)=>Math.max(m,s.lv),0);
const roomStaff=ri=>S.staff.filter(s=>act1(s)&&s.role!=='desk');
// 23.0.0(원장님 결정 R1·R2·R5, docs/no-room-assign-plan.md): 진료실별 배치 없앰. 페이원장 1명이 대장인 '진료팀'(위생사 2·조무사 1)이 어느 진료실이든 빈 체어를 맡아요
const stf=id=>S.staff.find(s=>s.id===id);
const tmIds=t=>[t.lead,...t.hyg,...(t.aide!=null?[t.aide]:[])];
// 자리 주인이 휴직 중이면 대체 인력(leave.cover)이 그 자리에서 일해요. 연수·휴직으로 빈 자리는 null
const tmAt=id=>{const s=stf(id);if(!s)return null;if(s.leave&&s.leave.cover){const c=stf(s.leave.cover);return c&&act1(c)?c:null}return act1(s)?s:null};
const teamOf=s=>{if(!s)return null;const id=s.temp||s.id;return (S.teams||[]).find(t=>tmIds(t).includes(id))||null};
const tmHas=(t,id)=>!!t&&tmIds(t).some(x=>{const o=stf(x);return o&&o.nm===id&&act1(o)});
const nmTm=(s,id)=>tmHas(teamOf(s),id);
// 12-17 ★2·노바 스킬 효과(staff-merge-plan 13절 5ce5049): 출근해 팀에서 일할 때만(데스크는 데스크 근무), 같은 효과 둘이면 더해요
const S2ON=s=>!!s&&act1(s)&&(s.role==='desk'?atDesk(s):!!teamOf(s));
const s2L=k=>S.staff.filter(s=>(k==='n9'?s.nm===k:s.cid===k&&gradeOf(s)===2)&&S2ON(s));
const chRi=c=>S.rooms.findIndex(r=>r.ch.includes(c));
const s2Room=(k,ri)=>ri<0?0:s2L(k).filter(s=>{const t=teamOf(s);return t&&S.rooms[ri]&&S.rooms[ri].ch.some(c=>c.p&&c.p.tm===t.lead)}).length;
const s2Tm=(k,c)=>c&&c.p?s2L(k).filter(s=>{const t=teamOf(s);return t&&t.lead===c.p.tm}).length:0;
const S2FX={dang:.05,turbo:.05,kira:.05,sense:.05,combi:.03,n9:.1,swish:.1,sona:.05,placebo:.1,djwait:.05,time:.1,logout:.05,joma:3};
function s2Sp(s,c){if(!c||!c.p)return 1;const ri=chRi(c),x=typeof curSub==='function'?curSub(c):null,t=x&&x.t;let f=1;
  if(s.cid==='dang'&&gradeOf(s)===2&&S2ON(s)&&dayProg()>=STATX.tiredAt)f+=S2FX.dang;// 당직: 오후엔 지치지 않고 +5%
  if(c.s===6&&t==='cav')f+=S2FX.turbo*s2Tm('turbo',c);if(t==='scale')f+=S2FX.kira*s2Tm('kira',c);
  if(s.role==='aide'){if(s.cid==='sense'&&gradeOf(s)===2&&S2ON(s))f+=S2FX.sense;f+=S2FX.n9*s2Room('n9',ri)}
  if(s.role==='doc')f+=S2FX.combi*s2Tm('combi',c);
  if(c.s===7&&s2Tm('swish',c))f/=1-S2FX.swish*s2Tm('swish',c);// 스위시: 정리 시간 −10%
  return f}
// 인내가 줄어드는 빠르기 배수: 방(ri)은 소나 +5%·플라시보 −10%, 대기실(ri 없음)은 DJ 웨이팅 +5%
const s2Calm=ri=>ri==null?1/(1+S2FX.djwait*s2L('djwait').length):Math.max(.5,1-S2FX.placebo*s2Room('placebo',ri))/(1+S2FX.sona*s2Room('sona',ri));
const s2Pay=()=>1+S2FX.time*s2L('time').length+S2FX.logout*s2L('logout').length;// s와 같은 팀에 그 네임드가 근무 중
const nmCh=(c,id)=>tmHas(c&&c.p&&c.p.tm?(S.teams||[]).find(t=>t.lead===c.p.tm):null,id);// 그 체어를 맡은 팀
// 자동 편성: 의사마다 팀 하나. 빈자리는 팀 밖 위생사·조무사가 레벨 높은 순으로, 대장 레벨이 높은 팀부터 채워요. 그만둔 사람은 자리에서 빠져요
function teamFix(st){st=st||S;if(!st||!st.staff)return [];const T=st.teams=st.teams||[],by=id=>st.staff.find(s=>s.id===id&&!s.temp),roleOf=id=>(by(id)||{}).role;
  for(let i=T.length-1;i>=0;i--){const t=T[i];if(roleOf(t.lead)!=='doc'){T.splice(i,1);continue}t.hyg=(t.hyg||[]).filter(id=>roleOf(id)==='hyg');if(t.aide!=null&&roleOf(t.aide)!=='aide')t.aide=null}
  const seen=new Set();T.forEach(t=>{seen.add(t.lead);t.hyg=t.hyg.filter(id=>!seen.has(id)&&!!seen.add(id));if(t.aide!=null){if(seen.has(t.aide))t.aide=null;else seen.add(t.aide)}});
  st.staff.forEach(s=>{if(s.role==='doc'&&!s.temp&&!seen.has(s.id)){T.push({lead:s.id,hyg:[],aide:null});seen.add(s.id)}});
  const lvOf=id=>{const s=by(id);return s?gradeOf(s)*1000+s.lv:0},byLead=()=>T.slice().sort((a,b)=>lvOf(b.lead)-lvOf(a.lead));// 팀장 등급 → 레벨 순(편성 화면 1팀과 같게, 기획 12-17)
  const free=ro=>st.staff.filter(s=>s.role===ro&&!s.temp&&!seen.has(s.id)).sort((a,b)=>b.lv-a.lv);
  free('hyg').forEach(s=>{const t=byLead().find(t=>t.hyg.length<TEAM.hyg);if(t){t.hyg.push(s.id);seen.add(s.id)}});
  free('aide').forEach(s=>{const t=TEAM.aide>0&&byLead().find(t=>t.aide==null);if(t){t.aide=s.id;seen.add(s.id)}});
  return T}
// T1(TEAM.swap): 같은 직군 두 사람 자리 바꾸기(팀↔팀, 팀↔지원 인력). 팀을 만들거나 없애는 단추는 없어요
function teamSwap(a,b){const x=stf(a),y=stf(b);if(!TEAM.swap||!x||!y||x===y||x.role!==y.role||x.role==='doc'||x.role==='desk'||x.temp||y.temp)return false;teamFix();const ta=teamOf(x),tb=teamOf(y);if(ta&&ta===tb)return false;
  const put=(t,from,to)=>{if(!t)return;if(t.aide===from)t.aide=to;else{const i=t.hyg.indexOf(from);if(i>=0)t.hyg[i]=to}};put(ta,a,b);put(tb,b,a);return true}
const tmWhere=s=>{const t=teamOf(s);if(!t)return '지원 인력';const L=stf(t.lead),nm=L?L.name:'';if(!tmAt(t.lead))return nm+' 팀 · 대장이 자리를 비워 지원 인력으로';
  return nm+' 팀'+(t.lead===(s.temp||s.id)?' 대장':'')+' · '+(S.rooms.some(r=>r.ch.some(c=>c.p&&c.p.tm===t.lead))?'진료 중':'대기 중')};
// 지금 일하는 팀: 대장(또는 대장 대체 인력)이 자리에 있어야 해요. 대장이 빠진 팀은 쉬고 팀원은 지원 인력이 돼요
const teamsA=()=>teamFix().map(t=>{const lead=tmAt(t.lead);return lead?{id:t.lead,lead,hyg:t.hyg.map(tmAt).filter(Boolean),aide:t.aide!=null?tmAt(t.aide):null}:null}).filter(Boolean);
const inTeamA=(s,A)=>A.some(x=>x.lead===s||x.hyg.includes(s)||x.aide===s);
const supportOf=A=>{A=A||teamsA();return S.staff.filter(s=>act1(s)&&s.role!=='desk'&&!inTeamA(s,A))};
const teamCap=A=>{A=A||teamsA();return (A.length||(roomStaff().length?1:0))*TEAM.chairs};// 동시에 진료할 수 있는 체어 수
const busyN=()=>S.rooms.reduce((m,r)=>m+(r.open?r.ch.slice(0,r.n).filter(c=>c.p).length:0),0);
// 직원 창 한 줄: 권장 팀 수(열린 체어 ÷ 팀당 체어), 지원 인력 수.
// 23.1판: 예전 효율은 마지막 한 명을 빼면 팀이 통째로 사라져 수입 전부를 그 사람 몫으로 셌어요(1976%·코디 뒤 2484%). 팀원(대장·팀 자리)은 팀 단위라 %를 안 보여요.
// 마지막에 뽑은 사람이 팀 밖 지원 인력일 때만: 그 사람이 늘린 하루 수입(도착 간격×진료비) ÷ 하루 월급. 100% 미만이면 '더 뽑아도 월급만 늘어요'
const dayInc=()=>{const x=capAll();if(!x)return 0;const a=arrival(true,true);return a>0?DAY/1000*BOOST.base/a*(x.fee||0):0};
function teamLine(){const A=teamsA(),SP=supportOf(A),sup=SP.length,C=chairsOpen(),rec=Math.ceil(C/TEAM.chairs);
  const last=S.staff.filter(s=>!s.temp&&s.role!=='desk').slice(-1)[0];let eff=null;
  if(last&&SP.includes(last)&&typeof payOf==='function'){const i1=dayInc(),keep=S.staff;let i0=i1;try{S.staff=keep.filter(s=>s!==last);i0=dayInc()}finally{S.staff=keep;teamFix()}const pay=payOf(last)/30;eff=pay>0?(i1-i0)/pay:null}
  return `<p class="muted">권장 팀 <b>${rec}</b>개(열린 체어 ${C}개) · 지금 팀 ${A.length}개 + 지원 ${sup}명${eff!=null?' · 지원 효율 <b>'+Math.round(eff*100)+'%</b>':''}${eff!=null&&eff<1?' <span style="color:var(--dk-muted,#888)">· 더 뽑아도 월급만 늘어요</span>':''}</p>`+tmGap(A)}
// 23.0.0 QA(디렉터): 팀 빈자리 한 줄. 22판처럼 의사·위생사만 뽑으면 조무사 자리가 빈 걸 모를 수 있어요
const tmGap=A=>{const h=A.reduce((n,t)=>n+Math.max(0,TEAM.hyg-(t.hyg||[]).length),0),d=TEAM.aide>0?A.filter(t=>!t.aide).length:0,L=[];
  if(h)L.push('위생사 '+h+'자리');if(d)L.push('조무사 '+d+'자리');return L.length?'<p class="muted" style="color:var(--dk-red,#a05a00)">팀에 '+L.join('·')+' 비어 있어요. 뽑으면 팀이 더 빨라져요</p>':''};
// 25.0.0(rep-td-plan 8절): 평판 경험치·웨이브·보스·치과 행사 수치. 처리는 23-rep.js
// RX.t[치료 단계] 경험치, 응급 ×1.5·빌런 성공 ×2·빌런 단골 ×1.5, 질환 레벨(dl) Lv2부터 Lv당 +5%(최대 +25%)
const RX={t:[0,1,2,4,6,8],emg:1.5,vil:2,reg:1.5,dl:.05,dlMax:.25};
// 웨이브(하루): 인내심 10칸, 금이빨 1개 = 처리량 추정의 70%, 2개 = +인내심 5칸↑, 3개 = 추정 100%+인내심 9칸↑+빌런 막음. 금이빨 10개마다 상자(보석 3, 보스 2 뒤 6)
const WAVE={life:10,goal:.7,s2:5,s3:9,s3full:1,box:10,gem:3,gem2:6,gem2At:200,stage:[[30,5],[60,10],[90,20]]};// gem2At: 이 보스를 깨면 상자 보석 2배(옛 '보스 2')
// 보스 웨이브 개정 2(0-2-4·0-2-6, Q8·Q9 아니요): 평판 10마다 50번. 큰 보스 100·200(진료실 2·3, 유입 ×1.5, -5%p), 500 마지막(4명·엔딩). 같은 빌런이 보스로 다시 나올 때마다 -3%p(최대 -9%p), 첫 보스 +10%p
// 그날 나온 빌런마다 1번 이상 막으면 클리어. 시각: 1명 at1, 2명은 둘째가 +stag, 4명 at4 두 바퀴(둘씩). 보석 작은 3×47 + 큰 30×2 + 마지막 50 = 251
const BOSS={lv:10,max:500,vil:{},big:{100:{room:1,gift:1},200:{room:2}},rounds:{500:4},// 12-18 Lv60~100(기획 boss-60-100 7절): 보스 1명씩, 500 금쪽이 4번, 100 보상 gift(진료실 2 첫 체어 무료·다음 날 유입 ×1.2·화환)
  say:{60:'제가 다 알아보고 왔으니 겁먹지 마세요.',70:'비켜, 내가 먼저야.',80:'어? 오늘이 보스 날이었어요? 금방 가요!',90:'보스 기념 칫솔 세트 있죠? 다섯 개만요.',100:'2호점 오픈이라며? 개업 기념 반값 해 줘요.',500:'나 다시 왔지롱! 이번엔 네 번 와야 집에 갈 거야~'},last:500,arr:1.3,bigArr:1.5,bigCut:.05,rep:.03,repMax:.09,first:.1,cap:.85,min:.2,need:1,at1:[.25,.5,.75],stag:.05,at4:[.2,.4,.6,.8],gem:{s:3,big:30,last:50}};
'v1|v3|v1|v6|v2|v4|v5|v7|v8|v1|v3|v6|v2|v4|v5|v7|v8|v1|v3|v6|v2|v4|v5|v7|v8|v1|v3|v6|v2|v4|v5|v7|v8|v1|v3|v6|v2|v4|v5|v7|v8|v1|v3|v6|v2|v4|v5|v7|v8|v9'.split('|').forEach((x,i)=>{BOSS.vil[(i+1)*BOSS.lv]=x.split('+')});
// v4·v5·v7·v8 그림이 나오기 전엔 있는 4명으로 대신(겹치면 v1→v3→v6→v2 중 아직 안 나온 쪽)
const VSUB={v4:'v1',v5:'v3',v7:'v6',v8:'v2',v9:'v1'},VORD=['v1','v3','v6','v2'];
// 첫 보스 v9 이썩은 금쪽이(docs/boss-kid-plan.md). 오너 결정(12-16): 그림 32장이 나온 뒤 넣을지 정해요. 오너 확정(12-16): 25.0.0에 넣어요. V9ON=false면 표·발치 해금·도감·연출 모두 꺼짐
// 켜면: BOSS.vil[10]=v9, 발치는 Lv10 보스 클리어로 열림(BOSSUNL). v9 그림(VIL.v9.art)이 아직 없으면 보스엔 v1이 대신 나오고 전용 연출은 건너뛰어요
const V9ON=true;
if(V9ON)BOSS.vil[10]=['v9'];
// 보스 클리어로 여는 질환(평판 Lv 대신). 옛 저장에서 이미 열린 질환(S.unl)은 그대로. Q6 확정(c2ebe9a)
const BOSSUNL=V9ON?{ext:10}:{},BOSSUNL_MSG='원장님이 비전 발치술을 익혔어요! 이제 발치 환자가 와요';
// 치과 행사: 하루 평균 수입 × cost → 오늘 번 평판 경험치 +30%(하루 끝에), 하루 1번. 확장(체어) 비용 +15%
const EVENT_RX={cost:.3,x:.3,min:30000}, EXPAND_X=1.15;
// 22판: 보조 3종은 세대만 봐요(1세대는 효과 없음)
const seatX=c=>c?1+PART.seat*((pt(c),c.g)-1):1, litK=c=>c?1-PART.lit*((pt(c),c.g)-1):1, camX=c=>c?1+PART.cam*((pt(c),c.g)-1):1;
const genNext=c=>(pt(c),PART.gen[c.g+1]||null);
const genFull=c=>pt(c).hp>=pCap(c);// 핸드피스가 상한에 닿음
const genWhy=c=>{const x=genNext(c);if(!x)return '';if(!genFull(c))return '핸드피스를 Lv '+pCap(c)+'까지 올리면 바꿀 수 있어요';if(x.room&&!S.rooms[x.room].open)return '진료실 '+(x.room+1)+ju(x.room+1,'을','를')+' 열면 바꿀 수 있어요';if(rlv()<x.rl)return '평판 Lv '+x.rl+ju(x.rl,'이','가')+' 되면 바꿀 수 있어요';return ''};
const genOK=c=>!!genNext(c)&&!genWhy(c), genCost=c=>(genNext(c)||{c:0}).c;
const chairs=()=>S.rooms.flatMap(r=>r.open?r.ch.slice(0,r.n):[]);
// 15판: 이 체어에서 이 진료를 할 수 있는지(체어 성능 레벨·진료실 번호). S.vet: 15판 전 기록의 '경력 인정' 체어는 예전에 열린 진료를 조건 없이 해요
const vetOK=(ri,ci,t)=>{const v=S.vet;return !!(v&&v.room===ri&&v.chair===ci&&v.trs.includes(t))};
// 19판(원장님 결정): 체어별 질환 해금은 없앴어요. 질환은 평판(SKL.unlock)만으로 열리고, 체어 업그레이드는 속도만 올려요
const chairOK=(ri,ci,t)=>true;// 20판: 진료 가능 여부는 의사·직원·환자로만
const RUNL={wis:1,sinus:2},unlRoom=t=>!RUNL[t]||!(typeof S!=='undefined'&&S&&S.rooms)||!!(S.rooms[RUNL[t]]&&S.rooms[RUNL[t]].open);// 개정 2: 사랑니·상악동은 진료실 2·3이 열려야
const unlB=t=>bossClr(BOSSUNL[t])||!!(S.unl&&S.unl.includes(t));// 보스로 여는 질환: 깬 보스(그림 대신 나온 빌런이어도) 또는 옛 저장에서 이미 열림
const unl=t=>(BOSSUNL[t]?unlB(t):rlv()>=SKL.unlock[t])&&unlRoom(t);
const unlAt=(t,l)=>(BOSSUNL[t]?unlB(t):(l||rlv())>=SKL.unlock[t])&&unlRoom(t);// 22판 QA: 평판 올리기 미리보기는 다음 레벨 기준으로 해금을 봐요(lockShare(l+1))
const rolesT=t=>[...new Set([...STEPS.filter((x,i)=>i!==6&&!x.skip&&x.role!=='desk'&&x.role!=='cons').map(x=>x.role),...SUB[t].map(x=>x[1])])];
// 9.5.1판(사용자 결정): 육아휴직으로 빈 자리의 담당 단계는 멈추지 않고 반 속도로 진행(speedR의 .5)
const leaveGap=(ri,ro)=>S.staff.some(x=>x.leave&&x.role===ro&&x.role!=='desk');// 23.0.0: 치과 전체
const canDo=(ri,t)=>S.rooms[ri].open&&rolesT(t).every(ro=>roleLv(ri,ro)>0||leaveGap(ri,ro));
// 9.2판 질환 아이콘(14×12 점): 스케일링=물방울·치석, 충치=구멍 난 치아, 발치=뽑힌 치아·위 화살표, 교정=브래킷·철사, 임플란트=크라운·나사, 치조골 이식=뼈
// 18.0.8: 질환 아이콘은 아트 새 그림(pill/*.png 16×15)을 2배로 보여줘요(px는 예전 호출과 맞추려고 받기만 해요)
function icoSVG(t){return `<img class="ico" src="assets/v2/ui/code/pill/${t}.png" width="32" height="30" alt="${TR[t].n}" style="image-rendering:pixelated;vertical-align:middle">`}
const icoN=(t,px)=>icoSVG(t,px)+' '+TR[t].n;
const trsOf=p=>p.trs||[p.tr];
// 9.5판: 지금 단계의 담당과 시간. 치료 단계(6)는 질환별 세부 단계를 차례로 거쳐요
const curSub=c=>{const xs=subsOf(c.p);return xs[Math.min(c.u||0,xs.length-1)]};
const stepRole=c=>c.s===6?curSub(c).role:STEPS[c.s].role;
const stepDur=c=>c.s===6?curSub(c).d:STEPS[c.s].d;
const RSN={doc:'의사',hyg:'위생사',desk:'데스크'};
// 멈춤 이유: 진료실에 의사·위생사가 아무도 없으면 'all', 지금 단계 담당이 없으면 그 역할, 아니면 null
// 11판: 데스크 단계는 코디네이터가 있으면 코디네이터, 없으면 그 진료실 위생사가 반 속도로 맡아요
const deskP=()=>S.staff.find(atDesk)||null;
// 12판: 상담은 데스크·대기 중인 코디네이터 누구든(스킬 높은 사람). 평판 Lv CONS.rl 전에는 상담할 카드가 없어 건너뛰어요
const consP=()=>S.staff.filter(s=>act1(s)&&s.role==='desk').sort((a,b)=>sv(b,'sk')-sv(a,'sk')||b.lv-a.lv)[0]||null;
// 18판(원장님 지시): 상위·부가 진료 영업 팝업은 별도 콘텐츠 기획이 나올 때까지 끔. 시험은 CONS.pause=false로 켜서 확인
const consOn=()=>!CONS.pause&&rlv()>=CONS.rl&&!!consP();
const needRole=c=>{const ro=stepRole(c);return ro==='desk'&&!deskP()?'hyg':ro};
const blocked=(ri,c)=>{const cr=roomStaff();if(!cr.length)return 'all';const ro=stepRole(c);if(ro==='desk'&&deskP()||ro==='cons')return null;const r2=needRole(c);return !cr.some(s=>hasR(s,ri,r2,c))&&!leaveGap(ri,r2)?r2:null};// 23.0.0: 치과 전체에 그 일을 할 사람이 없을 때만
// 수납(진료 막대와 따로): 코디네이터 스킬 1~5 → 기본 속도 ×0.5~1.5(레벨 보너스 더함), 없으면 위생사가 기본의 50%
const PAYQ={d:2,hyg:.5,max:12};
const payX=s=>(S.spec==='mgmt'?1.1:1)*(typeof vilReg==='function'?1+vilReg().pay:1)*(s&&s.role==='desk'?(.5+.25*(sv(s,'sk')-1))*(1+.12*(s.lv-1))*(1-sulk(s)):PAYQ.hyg);
// 사람 한 명은 한 번에 체어 하나만: 이번 순간 누가 어느 체어를 맡는지 정해요(23.0.0: 치과 전체 planAll)
// 하던 체어를 먼저, 그다음 먼저 앉은 환자 순서. 반환: 체어별 {who,sp} 또는 {wait:역할} 또는 {bk:역할}
const SURG=['ext','wis','implant','bone','sinus'];
const subSk=(s,c)=>{if(!c||c.s!==6||!c.p)return 1;const x=curSub(c),dl=dlOf(c.p,x.t);let f=skF(s,x.t,dl);if(f>0&&f<1&&dl>skL(s,x.t))f=1-(1-f)*litK(c);/* 21판 무영등: 스킬 차이 감속 완화 */return f*(SURG.includes(x.t)&&nmTm(s,'n2')?NMX.n2:1)*(x.n==='방사선 촬영'&&nmTm(s,'n6')?NMX.n6:1)};// 20판 네임드 n2·n6(23.0.0: 같은 팀)
const spP=(s,c,k)=>pow(s)*(k||1)*s2Sp(s,c)*chMult(c)*viceSpd()*subSk(s,c)*(c&&c.broke>Date.now()?SPEND.brokeX:1);
// 23.0.0: 치과 전체에서 한 번에 정해요. ① 체어마다 맡을 팀(c.p.tm=대장 id, 환자가 끝날 때까지 그대로, 팀당 TEAM.chairs개, 덜 바쁜 팀·대장 스킬×힘 순)
// ② 단계 담당: 팀원 → 지원 인력 → (팀에 그 직군이 없을 때만) 다른 팀 한가한 사람 ③ 같은 팀 위생사 둘째(속도 합산) ④ 남는 지원 인력은 체어에 고루 붙어 ×H(n)
// 팀이 하나도 없으면(대장이 모두 휴직·연수) 지원 인력끼리 한 묶음(id 0)으로 체어를 맡아요
function planAll(){const A=teamsA(),P=S.rooms.map(()=>[]),used=new Set(),dk=deskP(),act=roomStaff();
  const busy=[];S.rooms.forEach((r,ri)=>{if(r.open)r.ch.forEach((c,ci)=>{if(ci<r.n&&c.p)busy.push({c,ri,ci})})});busy.sort((a,b)=>(a.c.ord||0)-(b.c.ord||0));
  const TT=A.length?A:act.length?[{id:0,lead:null,hyg:[],aide:null}]:[],load=new Map(TT.map(t=>[t.id,0])),tm=new Map(TT.map(t=>[t.id,t]));
  busy.forEach(x=>{const k=x.c.p.tm;if(k!=null&&load.has(k)&&load.get(k)<TEAM.chairs)load.set(k,load.get(k)+1);else x.c.p.tm=null});
  const fit=(t,c)=>t.lead?pow(t.lead)*trsOf(c.p).reduce((m,u)=>m*(skRoles(u).includes('doc')?Math.max(.01,skF(t.lead,u,dlOf(c.p,u))):1),1):0;
  busy.forEach(x=>{if(x.c.p.tm!=null)return;let b=null;for(const t of TT){const l=load.get(t.id);if(l>=TEAM.chairs)continue;const f=fit(t,x.c);if(!b||l<b.l||l===b.l&&f>b.f)b={t,l,f}}
    if(b){x.c.p.tm=b.t.id;load.set(b.t.id,b.l+1)}});
  const core=new Set();TT.forEach(t=>{if(load.get(t.id))[t.lead,...t.hyg,t.aide].forEach(s=>s&&core.add(s.id))});
  const sup=act.filter(s=>!core.has(s.id));// 지원 인력: 팀 자리 밖·쉬는 팀·체어 못 잡은 팀
  const best=(xs,c)=>xs.filter(s=>!used.has(s.id)&&subSk(s,c)>0).sort((a,b)=>pow(b)*subSk(b,c)-pow(a)*subSk(a,c))[0];
  const pick=(x,keepOnly)=>{const c=x.c,pl=P[x.ri],t=tm.get(c.p.tm),bk=blocked(x.ri,c);if(bk){pl[x.ci]={bk};return}
    const ro=stepRole(c);if(ro==='desk'&&dk){pl[x.ci]={who:dk.id,role:'desk',sp:spP(dk,c)};return}
    if(ro==='cons'){const cp=consP();pl[x.ci]={who:cp&&cp.id,role:'cons',sp:cp?spP(cp,c):1};return}
    const need=needRole(c),k=ro==='desk'?.5:1,can=s=>hasR(s,x.ri,need,c);
    if(!t){if(!keepOnly)pl[x.ci]={wait:need};return}// 팀이 모두 체어 TEAM.chairs개씩 맡고 있어요
    const all=act.filter(can);
    if(!all.length||leaveGap(x.ri,need)&&!all.some(s=>subSk(s,c)>0)){pl[x.ci]={who:null,role:need,sp:.5*k*chMult(c)*viceSpd()};return}// 육아휴직 빈 자리: 반 속도
    if(!all.some(s=>subSk(s,c)>0)){pl[x.ci]={bk:need};return}// 19판: 스킬 있는 사람이 없으면 멈춤(환자 인내심이 줄어요)
    const mine=[t.lead,...t.hyg,t.aide].filter(s=>s&&can(s)),vac=!mine.some(s=>subSk(s,c)>0),tiers=[mine,sup.filter(can),vac?all:[]];
    let s=null;for(const L of tiers){s=keepOnly?L.find(o=>o.id===c.who&&!used.has(o.id)&&subSk(o,c)>0):best(L,c);if(s)break}
    if(!s){if(!keepOnly)pl[x.ci]={wait:need};return}
    used.add(s.id);pl[x.ci]={who:s.id,role:need,sp:spP(s,c,k)}};
  busy.forEach(x=>pick(x,true));
  busy.filter(x=>!P[x.ri][x.ci]).forEach(x=>pick(x,false));
  busy.forEach(x=>{const p=P[x.ri][x.ci];if(p)p.tm=x.c.p.tm});
  // 11.2판: 같은 팀 위생사 둘째가 위생사 단계 체어에 함께 붙어요(속도 합산)
  busy.filter(x=>{const p=P[x.ri][x.ci];return p&&p.who&&p.role==='hyg'&&stepRole(x.c)==='hyg'}).forEach(x=>{const p=P[x.ri][x.ci],t=tm.get(x.c.p.tm);if(!t)return;
    const s=best(t.hyg.filter(s=>hasR(s,x.ri,'hyg',x.c)),x.c);if(!s)return;used.add(s.id);p.who2=s.id;p.sp+=spP(s,x.c)});
  // 지원 인력: 남는 사람을 자기 직군 단계 중인 체어에 하나씩 돌아가며 붙여요. 체어 하나에 n명이면 속도 ×H(n)
  const pool=sup.filter(s=>!used.has(s.id)),tg=busy.filter(x=>{const p=P[x.ri][x.ci];return p&&p.who&&(p.role==='doc'||p.role==='hyg')});
  for(let moved=true;pool.length&&moved;){moved=false;for(const x of tg){const p=P[x.ri][x.ci],i=pool.findIndex(s=>hasR(s,x.ri,p.role,x.c)&&subSk(s,x.c)>0);if(i<0)continue;(p.sup=p.sup||[]).push(pool.splice(i,1)[0].id);moved=true}}
  tg.forEach(x=>{const p=P[x.ri][x.ci];if(p.sup)p.sp*=HN(p.sup.length)});
  return P}
const crewPlan=ri=>planAll()[ri];

const frac6=c=>{const xs=subsOf(c.p),u=Math.min(c.u||0,xs.length-1),tot=xs.reduce((m,x)=>m+x.d,0);return (xs.slice(0,u).reduce((m,x)=>m+x.d,0)+c.t*xs[u].d)/tot};
// 9.1판: 진료실 2에 체어가 2개가 된 뒤부터 지금 체어로 못 받는 질환 환자(hard)도 와요. 못 받고 돌아가도 평판은 안 깎여요
const HARD={chance:.2};
const phase2=()=>!!(S.rooms[1]&&S.rooms[1].open&&S.rooms[1].n>=2);
const anySlot=t=>S.rooms.some((r,ri)=>{for(let ci=0;ci<r.n;ci++)if(canChair(ri,ci,t)&&skOK(ri,t,baseDL(t)))return true;return false});
const canChair=(ri,ci,t)=>canDo(ri,t)&&ci<S.rooms[ri].n&&chairOK(ri,ci,t);
// 19판: 그 진료실에 이 질환·레벨을 맡을 스킬 있는 사람이 직종마다 있어야 받아요(연수·휴직 중인 사람은 빼요)
const skBest=(ri,t,ro,dl)=>S.staff.filter(s=>act1(s)&&hasR(s,ri,ro)).reduce((m,s)=>Math.max(m,skF(s,t,dl)),0);
const skOK=(ri,t,dl)=>!SKL.on||skRoles(t).every(ro=>skBest(ri,t,ro,dl)>0||leaveGap(ri,ro));
const baseDL=t=>{const k=S.dlk||0;return k?1+Math.round(k*(maxDL(t)-1)/SKL.kMax):1};
const fits=(ri,ci,p)=>trsOf(p).every(t=>canChair(ri,ci,t)&&skOK(ri,t,dlOf(p,t)));
const trName=p=>trsOf(p).map(t=>TR[t].n).join(' + ');
const unlText=t=>BOSSUNL[t]?'평판 Lv'+BOSSUNL[t]+' 보스를 깨면 열려요':RUNL[t]?'진료실 '+(RUNL[t]+1)+'(평판 Lv'+SKL.unlock[t]+' 보스)를 열면 열려요':SKL.unlock[t]>1?'평판 Lv '+SKL.unlock[t]+'에 열려요':'';// 19판(K3): 질환은 평판으로만 열려요
// 진행 바는 늘 저절로 참. 속도만 직원(레벨·스킬)과 체어 성능, 부원장으로 달라짐
const dur=(i,t)=>i===6?TR[t].t:STEPS[i].d;
const durP=(i,p)=>i===6?trsOf(p).reduce((m,t)=>m+TR[t].t,0):STEPS[i].d;
const chMult=c=>c?1+PART.hp*(pt(c).hp-1):1;// 22판: 핸드피스만(방치 정산도 이것만, C7)
const sulk=s=>s.sulk&&s.sulk.until>Date.now()?s.sulk.pen:0;
// 20판 능력치(원장님 결정): 손재주는 속도 대신 경험치 배수(STATX.skXp)·스킬 부족 감속 완화, 체력은 오후 지침(하루 60% 뒤 (5-체력)×4% 감속)
const STATX={tiredAt:.6,tired:.04,skXp:.15,skGap:.05,mt:.08,po:.06};
const tired=s=>s.cid==='dang'&&typeof gradeOf==='function'&&gradeOf(s)===2&&S2ON(s)?0:dayProg()>=STATX.tiredAt?STATX.tired*Math.max(0,5-sv(s,'hp')):0;
const pow=s=>(1+.12*(s.lv-1))*(typeof grX==="function"?grX(s):1)*(1-tired(s))*(1-sulk(s));
let capB=null;// 23.0.0: capAll이 계산하는 동안만 지원 인력 속도 배수 H(n)를 직군별로 곱해요
const rolePow=(ri,role)=>S.staff.filter(s=>role==='desk'?atDesk(s):act1(s)&&hasR(s,ri,role)).reduce((m,s)=>Math.max(m,pow(s)),0)*(capB&&capB[role]||1);
const avgSt=(xs,k)=>xs.length?xs.reduce((m,s)=>m+sv(s,k),0)/xs.length:3;
// 23.0.0: 진료비(정치력) = 그 체어를 맡은 팀 대장 + 데스크 코디 평균(체어를 모르면 근무 중인 의사 전체), 인내(멘탈) = 치과 전체 근무 직원, 하린(n5) 근무 중이면 ×NMX.n5
const sales=(ri,c)=>{const l=c&&c.p&&c.p.tm?tmAt(c.p.tm):null;return 1+STATX.po*(avgSt([...(l?[l]:S.staff.filter(s=>act1(s)&&s.role==='doc')),...S.staff.filter(atDesk)],'po')-3)};
const calm=ri=>(1-STATX.mt*(avgSt(S.staff.filter(act1),'mt')-3))*(S.staff.some(s=>s.nm==='n5'&&act1(s))?NMX.n5:1)*s2Calm(ri);
const stamina=()=>1+.08*(avgSt(S.staff.filter(act1),'hp')-3);
// 26.0.1 원장 전공(기획 b3f19bd 7-2). 보존: 대표원장이 있는 진료실 충치·신경 치료 +10%, 치주: 위생사 +5%, 경영: 수납 +10%·레벨업 비용 -5%
const SPEC={cons:{n:'보존과',d:'대표원장 충치·신경 치료 속도 +10%'},perio:{n:'치주과',d:'위생사 진료 속도 +5%'},mgmt:{n:'경영 원장',d:'수납 속도 +10% · 직원 레벨업 비용 -5%'}};
const spX=(ri,i,t,role)=>S.spec==='cons'&&i===6&&(t==='cav'||t==='endo')&&S.staff.some(s=>s.id===1&&act1(s)&&hasR(s,ri,'doc'))?1.1:S.spec==='perio'&&role==='hyg'?1.05:S.spec==='mgmt'&&i===8?1.1:1;
function speed(ri,i,t,c){const role=i===6&&TR[t].need==='hyg'?'hyg':STEPS[i].role;const pw=role==='cons'?1:role==='desk'&&!deskP()?.5*(rolePow(ri,'hyg')||1):rolePow(ri,role);return (pw||.5)*spX(ri,i,t,role)*chMult(c)*viceSpd()*(c&&c.broke>Date.now()?SPEND.brokeX:1)}
const speedR=(ri,role,c)=>(rolePow(ri,role)||.5)*chMult(c)*viceSpd()*(c&&c.broke>Date.now()?SPEND.brokeX:1);
const stepT=(ri,k,t,ch)=>k===6?subsT(t).reduce((m,x)=>m+x.d/(speedR(ri,x.role,ch)*spX(ri,6,t,x.role)),0):dur(k,t)/speed(ri,k,t,ch);
// 9.4판 성장 속도: 비용 곡선·진료비 배수·최고 레벨을 한곳에 모았어요(기본값, 조정 가능)
// 9.3판까지: 진료실 2만×1.12배, 체어 3만×1.15배, 직원 고용비×0.5×1.45배, 진료비 레벨당 +10%·25/50/100에서 2배, 진료실 레벨 상한 없음
const BAL={room:[30000,1.2],slv:[2,2.1],w:[40000,1.8],d:[50000,1.5],feeStep:.08,feeX:1.5};
const feeMult=lv=>(1+BAL.feeStep*(lv-1))*(lv>=25?BAL.feeX:1)*(lv>=50?BAL.feeX:1)*(lv>=100?BAL.feeX:1);
// 9.2판: 환자 도착 간격을 실제 처리 능력(체어·직원·성능)에 맞춤. 체어 1개일 때는 처리량의 약 75%만 와서 대기실이 잘 안 넘쳐요
// 11.3판: 평판 레벨 1마다 오는 환자 +1%(Lv 30이면 +29%, 예전 단계당 +3%·최대 +15%)
// 23.1.0: 홍보 전 유입만 처리량×max 안으로(홍보·소문은 그 뒤에 곱해 화면에 쓴 +% 그대로). real=추정 처리량 대비 실제(걷기·수납) 비율
const LOAD={early:.9,eLv:10,base:.75,perChair:.03,desk:.04,rl:.01,max:1.05,min:2.5,real:.85};
// 11판: 진료실 처리량 = 체어 쪽 속도와 사람 쪽 속도(한 사람은 한 체어씩) 중 작은 값. 수납은 막대 밖에서 따로 줄을 서요
function roomCap(i){const r=S.rooms[i];if(!r.open)return null;const dk=deskP();let cap=0,fee=0,ws0=0,nc=0;const W={doc:0,hyg:0};
  for(let ci=0;ci<r.n;ci++){const ch=r.ch[ci],ts=Object.keys(TR).filter(t=>canChair(i,ci,t)&&skOK(i,t,baseDL(t)));if(!ts.length)continue;
    let ws=0,cyc=0,fe=0;ts.forEach(t=>{const w=trW(t);ws+=w;let c=assignDelay();for(let k=0;k<8;k++){if(STEPS[k].skip||k===4&&!consOn())continue;c+=stepT(i,k,t,ch)}cyc+=w*c;fe+=w*FEEK*TR[t].fee*(1+DLFEE*(baseDL(t)-1))*repFee()*sales(i);
      if(ci===0){ws0+=w;for(let k=0;k<8;k++){const x=STEPS[k];if(x.skip||k===6||k===4)continue;const ro=x.role==='desk'?(dk?null:'hyg'):x.role;if(ro)W[ro]+=w*x.d/(x.role==='desk'?.5:1)/(rolePow(i,ro)||.5)}
        subsT(t).forEach(x=>W[x.role]+=w*x.d/(rolePow(i,x.role)||.5)/(SKL.on?skBest(i,t,x.role,baseDL(t))||1:1))}});
    if(!ws)continue;cap+=ws/cyc;fee+=fe/ws*(ws/cyc);nc++}
  if(!cap)return null;
  return {rate:cap,fee:fee/cap,n:nc,W,ws0}}// 23.0.0: 진료실은 체어 쪽 처리량만, 사람 쪽은 capAll
// 23.0.0(기획 ⑩): 치과 전체 처리량 = 팀이 맡을 수 있는 체어(팀 수×TEAM.chairs)만큼의 체어 처리량과
// 사람 쪽(의사 = 체어를 잡은 팀 대장, 위생사 = 팀 자리 몫) 중 작은 값. 넘치는 사람(지원 인력)은 체어마다 고루 붙는다 치고 그 직군 단계 속도 ×H(n)
function capAll(){const A=teamsA(),act=roomStaff(),C=S.rooms.reduce((m,r,i)=>m+(r.open?r.n:0),0);if(!C)return null;
  const use=Math.min(C,(A.length||(act.length?1:0))*TEAM.chairs);if(!use)return null;
  const Tc=Math.min(A.length,use),h=act.filter(s=>s.role==='hyg').length,hu=Math.min(h,TEAM.hyg*Math.max(1,Tc)),P={doc:[Tc,A.length-Tc],hyg:[hu,h-hu]};
  let cap=0,fee=0,n=0,W=null,ws0=0;capB={doc:HN(P.doc[1]/use),hyg:HN(P.hyg[1]/use)};
  try{S.rooms.forEach((r,i)=>{const x=roomCap(i);if(!x)return;cap+=x.rate;fee+=x.rate*x.fee;n+=x.n;if(!W&&x.ws0){W=x.W;ws0=x.ws0}})}finally{capB=null}
  if(!cap||!n)return null;let rate=cap*Math.min(1,use/n);
  if(W)for(const ro in W){if(!W[ro]||!P[ro])continue;rate=Math.min(rate,Math.max(1,P[ro][0])*ws0/W[ro])}
  return {rate,fee:fee/cap}}
const payCap=()=>Infinity;// 18판: 수납 과정 생략
function capRate(){const x=capAll();let cap=x?x.rate:0;cap=Math.min(cap,payCap());const m=MULTI.max(tier()),e=1+(m>=2?MULTI.chance:0)+(m>=3?MULTI.chance**2:0);return cap*LOAD.real/(1+.6*(e-1))}// 23.1.0: 걷기·수납 시간만큼 실제 처리량에 맞춤(LOAD.real)
const loadF=()=>Math.min(LOAD.max,((rlv()<LOAD.eLv?LOAD.early:LOAD.base)+LOAD.perChair*(chairsOpen()-1))*(1+LOAD.desk*(dL()-1))*(1+LOAD.rl*(rq()-1)));
// 9.6판 병원 홍보(사용자 요청): 돈을 내고 켜는 시간제 버프. 범위가 넓을수록 환자 유입 +%·기간·비용이 커져요(기본값, 조정 가능)
// 한 번에 하나만 켜져요. 새로 사면 지금 홍보를 바꿔요. 비용은 최근 하루 평균 수입에 비례(최소값 있음)
// 26.0.0 홍보 4종(자선 기간은 게임 날짜 그대로 1일·쉬는 시간 2일, 기획 지시)(docs/v26-overhaul-plan.md 10절): 평판 제한 없음. 자선=0원·진료비 0·유입 ×2·평판 경험치 ×1.5·1일·쉬는 시간 2일·겹침 없음. 방송·육튜브는 돈+보석
const PROMO={free:{n:'자선 진료',x:1,days:1,k:0,min:0,free:1,rest:2,rx:1.5},town:{n:'동네 홍보',x:.2,days:days(1),k:.1/DAYK,min:100000},tv:{n:'방송 홍보',x:.5,days:days(2),k:.4/DAYK,min:1000000,gem:10},yt:{n:'육튜브 홍보',x:1,days:days(3),k:1/DAYK,min:3000000,gem:30}};
const promoRest=()=>Math.max(0,(S.promoRest||0)-Date.now());
// 구인 공고: 돈을 내면 지원자가 차례로 들어옴(자동 교체 없음). up=지원자 수준(평판 단계에 더함), rl=필요 평판 레벨
const JOB={local:{n:'동네 구인 공고',num:2,up:0,k:.05,min:30000,rl:1},site:{n:'치과 구인 사이트',num:3,up:1,k:.3,min:150000,rl:25},head:{n:'헤드헌팅',num:3,up:2,k:1,min:1000000,rl:140},gap:20000,max:6};
// 11판 2배속(사용자 요청): 광고를 보면 실제 시간 15분, 광고 제거를 사면 무한. 시제품은 광고·구입 모두 모의(실제 광고·결제 없음)
// 하루·월급·홍보 기간은 실제 시간 그대로라 빨라지지 않고, 진료·환자 도착·기다림만 2배로 흘러요
// 22판(원장님 결정): 기본 속도는 예전의 ×1.5, 광고 2배속은 예전 기본의 ×3(새 기본의 2배). 단추 글자는 그대로 ×2
const BOOST={base:1.5,x:3,min:15,adSec:5};
const gameX=()=>fastOn()?BOOST.x:BOOST.base;
const fastOK=()=>!!S.noAds||(S.boost||0)>Date.now();
const fastOn=()=>fastOK()&&S.fast!==false;
const promoOn=()=>S.promo&&PROMO[S.promo.k]&&Date.now()<S.promo.until?S.promo:null;
// 11판: 같은 홍보를 다시 누르면 효과는 2번까지만 겹치고(최대 ×2), 그 뒤로는 기간만 늘어요
const PROMO_STACK=2;const promoN=p=>Math.min(PROMO_STACK,(p&&p.n)||1);
const promoX=()=>{const p=promoOn();return p?1+PROMO[p.k].x*promoN(p):1};
const arrivalX=(m,noBad)=>{const c=capRate();return c>0?Math.max(LOAD.min,1/(c*Math.min(LOAD.max,loadF())*m*(1+vilReg().arr)*(typeof bossArr==='function'?bossArr():1)*(S.r2day&&typeof dayNo==='function'&&dayNo()===S.r2day?1.2:1)))/(noBad?1:badArr()):20};// 24.0.0: m=홍보·소문 배수, 빌런 단골 유입
const arrival=(noPromo,noBad)=>arrivalX(noPromo?1:promoX()*infX(),noBad);
// 24.0.0 후반 홍보 A안(docs/late-promo-plan.md, 오너 승인): 도착 간격 하한(LOAD.min)에 잘린 홍보 몫의 50%를 진료비 보너스로(상한 +50%). 잘림이 없으면 0
const PROMO_FEE={share:.5,max:.5};
const promoFeeB=(want,got)=>1+Math.min(PROMO_FEE.max,Math.max(0,PROMO_FEE.share*(want/got-1)));
const promoEff=(k,n)=>{if(!(capRate()>0))return {arr:0,fee:0};const w=1+PROMO[k].x*n,i=infX(),got=arrivalX(i)/arrivalX(w*i);return {arr:got-1,fee:promoFeeB(w,got)-1}};// 홍보 k를 n번 겹쳐 켠 지금 치과의 실제 효과
const promoFee=()=>{const p=promoOn();return p&&PROMO[p.k].free?0:p?1+promoEff(p.k,promoN(p)).fee:1};
const promoTxt=k=>{const p=PROMO[k],o=promoOn(),n=o&&o.k===k?Math.min(PROMO_STACK,promoN(o)+1):1,e=promoEff(k,n),w=Math.round(p.x*n*100),a=Math.round(e.arr*100),f=Math.round(e.fee*100);return '환자 유입 +'+w+'%'+(a<w||f>0?' → 지금 치과에선 +'+a+'%'+(f>0?' · 진료비 +'+f+'%':''):'')};
const assignDelay=()=>deskLv()?1.5:4;
const cost={lv:r=>Math.round(BAL.room[0]*BAL.room[1]**(r.lv-1)),cup:c=>Math.round(PART.c0.hp*PART.grow**(pt(c).hp-1)),w:()=>Math.round(BAL.w[0]*BAL.w[1]**(S.wLv-1)),d:()=>Math.round(BAL.d[0]*BAL.d[1]**(S.dLv-1)),slv:s=>Math.round((S.spec==='mgmt'?.95:1)*ROLE[s.role].hire*BAL.slv[0]*BAL.slv[1]**(s.lv-1)),hire:a=>Math.round((a.nm?NAMEDX.hireX:1)*ROLE[a.role].hire*(1+.35*(a.lv-1))*(a.st?1+.06*(sv(a,'hp')+sv(a,'mt')+sv(a,'sk')+sv(a,'po')-12):1)),addch:i=>i===1&&S.r2free&&S.rooms[1].n===1?0:Math.round(CH_COST[i][S.rooms[i].n-1]*EXPAND_X)};
const addchLv=i=>0;// 20판: 진료실 레벨 삭제, 체어 증설은 평판(CH_RL)만
const addchRl=i=>1;// 26.0.0: 체어는 돈만(CH_RL 삭제)
const MAX={w:5,d:11,slv:20,room:100};
const dayNo=()=>Math.floor((Date.now()-S.start)/DAY)+1;
const dayProg=()=>((Date.now()-S.start)%DAY)/DAY;

const chFee=i=>cost.addch(i)?fmt(cost.addch(i)):'무료(개원 축하)';// Lv100 보상: 진료실 2 첫 체어
