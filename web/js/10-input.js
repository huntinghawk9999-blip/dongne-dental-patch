// 화면 조작(누르기·끌기)

// 18판(QA T1·T2, 원장님: 다른 터치는 당연히 막음): 튜토리얼 동안엔 안내가 가리키는 곳과 '안내 건너뛰기'만 눌려요
function tutAllow(e){
  if(!tutOn()||S.intro)return true;const el=e.target;
  if(el&&el.closest&&(el.closest('#cskip')||el.closest('#modal')))return true;
  const g=tutTarget();if(!g)return false;
  if(g.H)return !!(el&&g.H.contains&&g.H.contains(el));
  if(g.L&&el===cv){const p=lp(e),L=g.L;return p.x>=L.x-2&&p.x<=L.x+L.w+2&&p.y>=L.y-2&&p.y<=L.y+L.h+2}
  return false}
['pointerdown','click'].forEach(k=>document.addEventListener(k,e=>{if(!tutAllow(e)){e.stopPropagation();e.preventDefault()}},true));
cv.addEventListener('pointerdown',e=>{
  if(S.intro||!$('modal').hidden)return;
  const p=lp(e);if(decoTap(p))return;const q=queueAt(p);
  // 11.3판(사용자 요청): 시설 메뉴는 하단 버튼 대신 대기실의 접수 데스크(코디네이터)를 누르면 열려요
  if(!S.tut&&!sel&&onDesk(p)&&ulOn('fac')){tab==='fac'?closeSheet():openSheet('fac');return}
  if(!S.tut&&!sel&&!q&&onSign(p)&&signTap())return;// 22판 간판 두드리기
  if(q){drag={id:q.id,x:p.x,y:p.y,sx:p.x,sy:p.y,moved:false};cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);return}
  const h=hit(p);
  // 20판(원장님 지시): 진료실 화면에서 네임드 직원(그 체어 담당)을 누르면 일러스트 창
  if(!S.tut&&!sel&&callHit(p)){promoGo();return}// 26.0.1: 손님 부르기
  if(!S.tut&&!sel&&h&&h.zone==='cell'&&!obOn()&&ulOn('rooms')&&h.ci<S.rooms[h.ri].n&&S.rooms[h.ri].open&&gearHit(p,h.ri,h.ci)){S.rooms[h.ri].ch[h.ci].gearT=Date.now();chairInfo(h.ri,h.ci);return}// 26.0.1: 체어 설정은 ⚙만
  if(!S.tut&&!sel&&h&&h.zone==='cell'){if(typeof spkTap==='function'&&spkTap(h.ri,h.ci))return;if(!t2Blk()&&chairTap(h.ri,h.ci)){holdStart(h.ri,h.ci);return}const c=(S.rooms[h.ri].ch||[])[h.ci],nm=c&&c.who&&(S.staff.find(x=>x.id===c.who)||{}).nm;if(nm){act('nmpic:'+nm);return}}
  if(!S.tut&&S.t2&&h&&h.ri===1&&(h.zone==='cell'||h.zone==='head')){
    if(S.t2===1){S.t2=2;sel=null;sfx('buy');save();tutUI();return}
    if((S.t2===2||S.t2==='r2')&&h.zone==='cell'&&h.ci===0){S.t2=0;sel=null;save();tutUI();chairInfo(1,0);toast('체어 성능을 올리면 진료 속도가 빨라져요');return}
  }
  if(!h||h.zone==='wait'){sel=null;return}
  if(h.zone==='gauge'){if(TEST&&p.x>=LW-24){act('reset');return}if(ulOn('staff'))openSheet('staff');return}// 20.0.x: 집 그림 = 테스트 초기화
  const r=S.rooms[h.ri];
  if(!r.open){if(ulOn('r2'))askOpen(h.ri);return}
  if(sel){tryAssign(sel,h.ri,h.zone==='cell'?h.ci:null);sel=null;return}
  if(h.zone==='head'){ulOn('rooms')&&openSheet('rooms',h.ri);return}// 23.0.0: 직원 배치 창이 없어져 진료실 머리는 진료실 메뉴만 열어요
  if(h.ci>=r.n){if(ulOn('rooms'))askChair(h.ri);return}
  if(typeof spkTap==='function'&&spkTap(h.ri,h.ci))return;// 20판 반짝 치아
  {const cp=r.ch[h.ci]&&r.ch[h.ci].p;if(cp&&cp.cx&&cp.cx.card){exFocus(h.ri,h.ci);return}}// 18판: 상담 말풍선 체어 → 대기 카드로
});
cv.addEventListener('pointermove',e=>{if(!drag)return;const p=lp(e);drag.x=p.x;drag.y=p.y;if(Math.hypot(p.x-drag.sx,p.y-drag.sy)>4)drag.moved=true});
function endDrag(){if(!drag)return;const d=drag;drag=null;if(!d.moved){const tq=S.queue.find(x=>x.id===d.id);if(tq&&!S.tut&&tq.hard&&!S.rooms.some((r,ri)=>{for(let ci=0;ci<r.n;ci++)if(fits(ri,ci,tq))return true;return false})){sel=null;lockAsk(tq);return}if(tq&&!S.tut&&waitTap(tq)){sel=null;return}sel=sel===d.id?null:d.id;const q=S.queue.find(x=>x.id===sel);if(q&&!S.tut)toast(AGE[ageOf(q)].n+' · '+trName(q)+' 환자예요. 금색 테두리 체어를 눌러 주세요');return}const h=hit(d);if(h&&(h.zone==='cell'||h.zone==='head'))tryAssign(d.id,h.ri,h.zone==='cell'?h.ci:null)}
cv.addEventListener('pointerup',()=>{holdEnd();endDrag()});cv.addEventListener('pointercancel',()=>{holdEnd();drag=null});cv.addEventListener('pointerleave',()=>holdEnd());
