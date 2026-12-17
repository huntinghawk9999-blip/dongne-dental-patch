// 합동 수련회 = 직원 합성(기획 docs/staff-merge-plan.md 2·6·11절, 81b0591). 돈·보석 없이 재료 직원이 비용이에요
// ★1 3명(직군·레벨 무관) → ★2 12명 중 1명. 같은 직군 서로 다른 ★2 2명 → 그 직군 ★3 중 1명(진료실 3 뒤). 각각 현실 하루 1번
// 결과 레벨: 새로 오면 max(기본 레벨, 재료 최고 −1), 상한까지. 이미 있으면 경력 인정 +1, 5단 넘치면 ◆5. 합성 ★3은 천장 칸을 채우지 않아요(gRoll을 안 거쳐요)
const MERGE={n:{1:3,2:2},dup:5,say:{1:'세 명이 밤새 치실 명상을 하더니… 한 명만 돌아왔어요. 눈빛이 달라요!',2:'경력 노트를 다 읽은 두 사람이 전설의 선배를 모셔 왔어요!'}};
const MG={k:1,sel:[],ok:0};// 화면 상태(저장 안 함)
const mgS=()=>S.mg=S.mg||{d1:'',d2:''};
const mgLeft=k=>mgS()['d'+k]===realDay()?0:1;
const mgR3=ro=>Object.keys(NAMED).filter(id=>NAMED[id].role===ro);
const mgWhy=(s,k)=>!s?'없는 직원이에요':s.id===1?'대표원장은 못 가요':s.temp?'임시 직원은 못 가요':s.leave?'자리를 비운 직원이에요':trainOn(s)?'연수 중이에요':gradeOf(s)!==k?'★'+k+'만 넣어요':'';
function mgCheck(ids,k){const L=ids.map(stf),n=MERGE.n[k];
  if(k===2&&!star3On())return '진료실 3이 열려야 해요';
  if(ids.length!==n||new Set(ids).size!==n)return '★'+k+' '+n+'명을 넣어 주세요';
  for(const s of L){const w=mgWhy(s,k);if(w)return (s?s.name+': ':'')+w}
  const desk=S.staff.filter(s=>s.role==='desk'&&!s.temp);if(desk.length&&desk.every(s=>ids.includes(s.id)))return '마지막 남은 코디는 못 가요';
  if(k===2&&(L[0].role!==L[1].role||L[0].cid===L[1].cid))return '같은 직군의 서로 다른 ★2 두 명이에요';
  if(!mgLeft(k))return '오늘은 이미 다녀왔어요. 내일 또 가요';return ''}
const mgLv=(ids,k)=>Math.max(k===1?3:NAMEDX.lv,Math.max(...ids.map(id=>stf(id).lv))-1);
function mergeDo(ids,k){const why=mgCheck(ids,k);if(why){toast(why);if(typeof sfx==='function')sfx('no');return null}
  const L=ids.map(stf),lv=mgLv(ids,k),br=k===2?Math.min(GACHA.brMax,Math.floor(L.reduce((m,s)=>m+(s.br||0),0)/2)):0;
  S.staff=S.staff.filter(s=>!ids.includes(s.id));mgS()['d'+k]=realDay();
  const gr=k+1,cid=pick(k===1?Object.keys(STAR2):mgR3(L[0].role)),r=Object.assign({gr,cid},gJoin({gr,cid},MERGE.dup));
  if(r.new){r.s.br=br;r.s.lv=Math.min(capLv(r.s),lv)}
  if(typeof teamFix==='function')teamFix();qAdd('merge'+k);save();return r}
const mgDot=()=>mgLeft(1)&&S.staff.filter(s=>!mgWhy(s,1)).length>=3||star3On()&&mgLeft(2)&&['doc','hyg','aide','desk'].some(ro=>new Set(S.staff.filter(s=>s.role===ro&&!mgWhy(s,2)).map(s=>s.cid)).size>=2);
const MGI=(n,w,h,c)=>`<img class="uic${c?' '+c:''}" src="${"assets/v2/ui/merge/"}${n}.png" srcset="${"assets/v2/ui/merge/"}${n}_hd.png 2x" width="${w}" height="${h||w}" alt="">`;
const mgCard=(s,on)=>`<button class="gcard g${gradeOf(s)}${on?' mgon':''}" data-act="mgp:${s.id}"><b>${starTxt(gradeOf(s))}${s.br?' +'+s.br:''}</b><span>${s.name}</span><small>${ROLE[s.role].n} · Lv${s.lv}</small></button>`;
// 12-17 오너 '시안처럼 맞춤': 아트 docs/camp-layout.md(248b31e) 배치. 374폭 1배 좌표, 판·칸·탭은 편성(.dk) 조각 재사용, 다크는 *_dk(29-theme)
const MGT=[['all','전체'],['1','★1'],['2','★2'],['3','★3'],['mg','수련회']];
const mgTabs=on=>'<div class="dktab mgtab">'+MGT.map(([k,n])=>'<button class="'+(k===on?'on':'')+'" data-act="'+(k==='mg'?'mg':'invg:'+k)+'">'+n+'</button>').join('')+'</div>';
const mgPos=(x,y,w,h)=>'style="left:'+x+'px;top:'+y+'px'+(w?';width:'+w+'px':'')+(h?';height:'+h+'px':'')+'"';
function mgHTML(){const k=MG.k,n=MERGE.n[k],sel=MG.sel.map(stf).filter(Boolean),ro=k===2&&sel[0]?sel[0].role:null,lock2=!star3On(),lock=k===2&&lock2;
  const L=lock?[]:S.staff.filter(s=>!mgWhy(s,k)&&(!ro||s.role===ro)).sort((a,b)=>b.lv-a.lv||a.id-b.id),full=sel.length===n;
  const cell=(s,i)=>{const on=MG.sel.includes(s.id),g=gradeOf(s);return '<button class="dkcell g'+g+(on?' mgin':'')+'" '+mgPos(10+(i%4)*90,406+Math.floor(i/4)*118)+' data-act="mgp:'+s.id+'">'+dkStar(g)+'<span class="dkl">L'+s.lv+'</span>'+(on?MGI('cell_in',84,112,'mgci')+'<span class="mgtg">'+MGI('tag_in',34,12)+'<b>넣음</b></span>':'')+'<img class="dkf1" src="'+dkFace(s)+'" alt=""><span class="dkn">'+s.name+'</span></button>'};
  const slot=i=>{const s=sel[i],p=mgPos(16+i*62,231,56,56);return s?'<button class="mgs2" '+p+' data-act="mgp:'+s.id+'">'+MGI('slot_fill',56)+'<img class="mgf" src="'+dkFace(s)+'" alt=""></button>':'<span class="mgs2" '+p+'>'+MGI('slot_add',56)+'</span>'};
  const pick=(kk,x)=>kk===2&&lock2?'<span class="mgpk lock" '+mgPos(x,111,160,20)+'>'+MGI('lock_band',160,20)+'<b>★2 수련 · 진료실 3</b></span>':'<button class="mgpk'+(k===kk?' on':'')+'" '+mgPos(x,110,96,22)+' data-act="mgk:'+kk+'"><b>★'+kk+' 수련</b></button>';
  const H=406+Math.max(1,Math.ceil(L.length/4))*118+8;
  return '<div class="dk mgw" style="height:'+H+'px">'+mgTabs('mg')
  +'<div class="mgpan" '+mgPos(6,78,362,258)+'></div>'
  +'<span class="mga" '+mgPos(14,86)+'>'+MGI('ico_camp',16)+'</span><b class="mga mgtt" '+mgPos(36,85)+'>합동 수련회</b><span class="mga mgsub mgleft">오늘 남은 횟수 ★1 '+mgLeft(1)+' · ★2 '+mgLeft(2)+'</span>'
  +pick(1,14)+pick(2,118)
  +'<span class="mga" '+mgPos(127,140)+'>'+MGI('camp_'+(k===2?2:1),120,80)+'</span>'
  +[...Array(n)].map((_,i)=>slot(i)).join('')
  +'<span class="mga" '+mgPos(206,251)+'>'+MGI('arrow',24,16)+'</span><span class="mga" '+mgPos(238,231)+'>'+MGI('result_'+(k+1),56)+'</span><b class="mga mgrs" '+mgPos(300,246)+'>무작위 ★'+(k+1)+'</b><span class="mga mgsub mgdup" '+mgPos(300,264)+'>이미 있는 직원이 나오면 경력 +1단</span>'
  +'<span class="mga mgsub" '+mgPos(16,295)+'>'+(lock?'진료실 3을 열면 ★2 수련을 할 수 있어요':k===1?'아래 ★1 목록에서 3명을 눌러 넣어요':'아래 ★2 목록에서 같은 직군 2명을 눌러 넣어요')+'</span>'
  +'<b class="mga" '+mgPos(16,314)+'>예상 레벨</b><b class="mga mglv" '+mgPos(80,314)+'>'+(full?'Lv'+mgLv(MG.sel,k):'—')+'</b>'
  +'<button class="dkauto mggo" '+mgPos(6,342,362,30)+' data-act="mgo"'+(mgCheck(MG.sel,k)?' disabled':'')+'>수련회 보내기</button>'
  +'<b class="mga" '+mgPos(10,384)+'>★'+k+' 대기 '+L.length+'명</b><span class="mga mgsub mgsort">정렬: 레벨 ▼</span>'
  +(L.length?L.map(cell).join(''):'<span class="mga mgsub" '+mgPos(10,412)+'>'+(lock?'진료실 3을 열면 ★2 수련':'보낼 수 있는 ★'+k+' 직원이 없어요')+'</span>')
  +'<button class="mgx" data-act="mclose" aria-label="닫기">✕</button></div>'}
function mgGo(){const ids=[...MG.sel],k=MG.k,why=mgCheck(ids,k);if(why){toast(why);return}
  const T=S.teams||[],li=T.findIndex(t=>ids.includes(t.lead)),mi=li<0?T.findIndex(t=>tmIds(t).some(x=>ids.includes(x))):-1;/* 12-17 기획 14절: 팀원도 확인 */
  if(mi>=0&&!MG.ok){const w=stf(tmIds(T[mi]).find(x=>ids.includes(x)));modal(`<h2>팀에서 일하는 직원이에요</h2><p><b>${w.name}</b>${ju(w.name,'은','는')} 지금 ${mi+1}팀에서 일하고 있어요. 넣으면 그 자리가 비어요.</p><p class="muted">빠진 자리는 대기 직원이 저절로 채워요</p><div class="row">${B('mgy','넣을게요')}${B('mg','다시 고르기','',false,'ghost')}</div>`);return}
  if(li>=0&&!MG.ok){modal(`<h2>팀장이 있어요</h2><p>${li+1}팀 팀장 <b>${stf(T[li].lead).name}</b>이에요. 수련회에 넣을까요?</p><p class="muted">빠진 자리는 대기 직원이 저절로 채워요</p><div class="row">${B('mgy','넣을게요')}${B('mg','다시 고르기','',false,'ghost')}</div>`);return}
  const r=mergeDo(ids,k);MG.sel=[];MG.ok=0;if(!r)return modal(mgHTML());
  if(typeof sfx==='function')sfx(r.gr===3?'fan':'up');
  modal(gResHTML([r]).replace('<h2>면접 결과</h2>','<h2>합동 수련회 결과</h2><div class="mgcamp">'+MGI('camp_1',120,80,'mgcf')+'</div><p>'+MERGE.say[k]+'</p>').replace(/<p class="muted">[^<]*<\/p>/,'').replace(B('mclose','확인'),B('mg','수련회로')+B('mclose','확인')));if(typeof document!=='undefined'&&document.querySelector)mgCampRun()}
function mgAct(k,v){
  if(k==='mg'){MG.sel=[];MG.ok=0;modal(mgHTML());return true}
  if(k==='mgk'){MG.k=+v===2?2:1;MG.sel=[];modal(mgHTML());return true}
  if(k==='mgp'){const id=+v,i=MG.sel.indexOf(id);if(i>=0)MG.sel.splice(i,1);else if(MG.sel.length<MERGE.n[MG.k])MG.sel.push(id);modal(mgHTML());return true}
  if(k==='mgo'){MG.ok=0;mgGo();return true}
  if(k==='mgy'){MG.ok=1;mgGo();return true}
  return false}
// 육아휴직 삭제 이전(01-data migrate): 돌아온 직원 알림
if(typeof S!=='undefined'&&S&&S.lvMsg){const L=S.lvMsg;delete S.lvMsg;setTimeout(()=>L.forEach(n=>toast('휴직하던 '+n+ju(n,'이','가')+' 돌아왔어요!')),1500)}
// 모닥불 연출 3프레임(camp_1~3)을 잠깐 돌려요. 창이 바뀌면 멈춰요
const mgCampRun=()=>{let n=0;const t=()=>{const im=document.querySelector('.mgcf');if(!im)return;const f=n%3+1;im.src=im.src.replace(/camp_d/,'camp_'+f);im.srcset=(im.srcset||'').replace(/camp_d/,'camp_'+f);if(++n<12)setTimeout(t,250)};setTimeout(t,250)};
// 이름별 그림 자리: char_v3/<art>/front.png가 있으면 CH3OK에 넣어 그 그림을 써요(파일만 넣으면 바뀜)
(function ch3Probe(){if(typeof Image==='undefined'||typeof CH3OK==='undefined')return;[...Object.values(STAR2).map(c=>c.art),...Object.values(NAMED).map(d=>d.art)].filter(Boolean).forEach(id=>{const im=new Image();im.onload=()=>CH3OK.add(id);im.onerror=()=>{};im.src='assets/v2/char_v3/'+id+'/front.png'})})();
