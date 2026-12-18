// 꾸미기 보관함(기획 decor-inventory-plan 8-2, 오너 12-18 "이대로 주문"). 효과는 S.wLv·S.decor 그대로(가지고 있으면 효과), 놓기는 보기용
// S.inv{id:1} 가진 장식, S.place{slot:id} 놓은 자리, S.invNew 빨간 점, S.invMsg 옛 저장 첫 토스트
// art:1 = 그림(v2/furniture/<id>, 다크 _dk)이 있어요. 없으면 카드에 이름만, [놓기] 잠김
const DECO={wreath:{n:'개원 축하 화환',k:'stand',art:1},w2:{n:'잡지꽂이',k:'stand'},w3:{n:'정수기',k:'stand'},w4:{n:'큰 화분',k:'stand'},w5:{n:'수족관',k:'stand'},
  d1:{n:'벽시계',k:'wall'},d2:{n:'치아 액자',k:'wall'},d3:{n:'자격증 액자',k:'wall'},d4:{n:'공기청정기',k:'stand'},d5:{n:'키즈 장난감통',k:'stand'},d6:{n:'치아 모형 진열장',k:'stand'},d7:{n:'스탠드 조명',k:'stand'},d8:{n:'그림 액자',k:'wall'},d9:{n:'관엽식물',k:'stand'},d10:{n:'벽 조명',k:'wall'}};
for(const k in DECO)DECO[k].art=1;// 12-18 본 그림(아트 72a67dd) 다 들어옴. 새 장식을 넣을 땐 그림 전까지 art:0
// 꾸미기 자리 14칸(지도 px, 왼쪽 위). 세움 27×48, 벽걸이 24×16. r=진료실(열려야 보임)
// 뺀 칸(캡처 확인): lobby_l(의자 8개면 왼쪽 끝이 데스크), lobby_w1~3(의자 8개면 앉은 환자 머리·진료 말풍선이 벽을 덮음), 진료실 안 벽(체어 환자 진료 말풍선·⚙ 단추와 겹침, 진료실 3은 창문) → 진료실 벽걸이는 양옆 복도 벽(r*_wl 관리 단추 아래, r*_wr 오른쪽 복도 위). 대신 현관 앞 길에 세움 2칸(street_l·street_m, 하루 게이지에서 10px). 진료실 바닥 r*_f는 체어 칸 대신 오른쪽 복도(환자 길 x330에서 12px)
const DSLOT={door_l:{n:'현관 왼쪽',k:'stand',x:96,y:396},door_r:{n:'출구 왼쪽',k:'stand',x:300,y:396},lobby_r:{n:'대기실 오른쪽 복도',k:'stand',x:342,y:340},
  street_l:{n:'현관 앞 길 왼쪽',k:'stand',x:50,y:396},street_m:{n:'현관 앞 길 가운데',k:'stand',x:262,y:396}};
[0,1,2].forEach(ri=>{const t=(2-ri)*104,s='r'+(ri+1);DSLOT[s+'_f']={n:'진료실 '+(ri+1)+' 옆 복도',k:'stand',x:342,y:t+44,r:ri};
  DSLOT[s+'_wl']={n:'진료실 '+(ri+1)+' 왼쪽 복도 벽',k:'wall',x:9,y:t+82,r:ri};DSLOT[s+'_wr']={n:'진료실 '+(ri+1)+' 오른쪽 복도 벽',k:'wall',x:343,y:t+20,r:ri}});
const DSZ={stand:[27,48],wall:[24,16]};
let DECOM=null;// 놓기 모드 {id}
const decoInv=()=>S.inv||(S.inv={}),decoPl=()=>S.place||(S.place={});
const decoAt=id=>Object.keys(decoPl()).find(k=>S.place[k]===id)||null;
const slotOn=k=>{const s=DSLOT[k];return s&&(s.r==null||!!(S.rooms[s.r]&&S.rooms[s.r].open))};
function decoGo(m){const t=$('toast');toast(m+' [놓으러 가기]');if(t){t.style.pointerEvents='auto';t.onclick=()=>{t.onclick=null;t.style.pointerEvents='';decoOpen()}}}
// 효과 값(S.wLv·S.decor)·화환을 보고 보관함을 채워요. 새로 들어온 게 있으면 빨간 점 + 토스트
function decoSync(quiet){const v=decoInv(),add=[];const a=id=>{if(!v[id]){v[id]=1;add.push(id)}};
  if(S.wreath)a('wreath');for(let i=2;i<=Math.min(5,S.wLv||1);i++)a('w'+i);for(let i=1;i<=Math.min(10,S.decor||0);i++)a('d'+i);
  if(add.length){S.invNew=1;if(!quiet){const n=DECO[add[add.length-1]].n;decoGo(n+ju(n,'이','가')+' 보관함에 들어왔어요')}}return add.length}
function decoPut(slot,id){const s=DSLOT[slot],d=DECO[id];if(!s||!d||s.k!==d.k||!d.art||!decoInv()[id]||!slotOn(slot))return false;const p=decoPl(),o=decoAt(id);if(o)delete p[o];p[slot]=id;save();return true}
function decoBack(id){const o=decoAt(id);if(o){delete S.place[o];save()}}
function decoDraw(top){if(top){if(!DECOM)return;const k=DECO[DECOM.id].k,[w,h]=DSZ[k],on=(T>>4)&1;
    for(const s in DSLOT){const z=DSLOT[s];if(z.k!==k||!slotOn(s))continue;b.fillStyle=on?'#ffcf6a':'#fff';for(let i=0;i<w;i+=4){b.fillRect(I(z.x+i),J(z.y),1,.5);b.fillRect(I(z.x+i),J(z.y+h)-.5,1,.5)}for(let j=0;j<h;j+=4){b.fillRect(I(z.x),J(z.y+j),.5,1);b.fillRect(I(z.x+w)-.5,J(z.y+j),.5,1)}}return}
  const p=S.place;if(!p)return;const dk=typeof dkOn==='function'&&dkOn()?'_dk':'';
  for(const kk of ['wall','stand'])for(const s in p){const z=DSLOT[s],d=DECO[p[s]];if(!z||!d||z.k!==kk||!slotOn(s))continue;const im=V2('furniture/'+p[s]+dk)||V2('furniture/'+p[s]);if(!im)continue;const[w,h]=DSZ[z.k];put2(im,I(z.x+(w-im.width)/2),J(z.y+h-im.height))}}
// 놓기 모드: 맞는 종류 칸을 누르면 확인 창, 바깥을 누르면 끝
function decoTap(p){if(!DECOM)return false;const x=(p.x-BX)*2,y=(p.y-BY)*2,k=DECO[DECOM.id].k,[w,h]=DSZ[k];
  const s=Object.keys(DSLOT).find(s=>{const z=DSLOT[s];return z.k===k&&slotOn(s)&&x>=z.x-2&&x<z.x+w+2&&y>=z.y-2&&y<z.y+h+2});
  if(!s){decoEnd();return true}const o=S.place&&S.place[s],d=DECO[DECOM.id];
  modal(`<h2>${DSLOT[s].n}</h2><p>${d.n}${o&&o!==DECOM.id?'을(를) 놓고 '+DECO[o].n+ju(DECO[o].n,'은','는')+' 보관함으로 돌아가요':ju(d.n,'을','를')+' 여기에 놓을까요?'}</p><div class="row">${B('decoSet:'+s,o&&o!==DECOM.id?'바꾸기':'여기에 놓기')}${B('decoEnd','그만두기','',0,'ghost')}</div>`);return true}
function decoEnd(){DECOM=null;const e=$('decoDone');if(e)e.hidden=true;if(!$('modal').hidden)closeModal()}
function decoMode(id){DECOM={id};closeModal();if(typeof closeSheet==='function')closeSheet();let e=$('decoDone');if(!e){e=document.createElement('button');e.id='decoDone';e.className='btn';e.dataset.act='decoEnd';e.textContent='완료';document.body.appendChild(e)}e.hidden=false;toast('반짝이는 칸을 눌러 놓아요 · 바깥을 누르면 끝나요')}
function decoCard(){return `<div class="card"><h3><img class="dico" src="assets/v2/ui/deco/btn.png" alt="">꾸미기${S.invNew?' <span class="rdot">●</span>':''}</h3><p class="muted">가진 장식을 치과에 놓아요. 효과는 가지고만 있어도 켜져요</p>${B('deco','꾸미기 보관함')}</div>`}
function decoOpen(t){S.invNew=0;if(S.invMsg)S.invMsg=0;const v=decoInv(),tab=t||decoOpen.t||0;decoOpen.t=tab;
  const tb=`<div class="row">${B('decoTab:0','<img class="dico" src="assets/v2/ui/deco/tab_item.png" alt="">장식','',0,tab?'ghost':'')}${B('decoTab:1','<img class="dico" src="assets/v2/ui/deco/tab_fac.png" alt="">시설','',0,tab?'':'ghost')}</div>`;let body;
  if(!tab){const ids=Object.keys(DECO).filter(id=>v[id]);body=ids.length?'<div class="dgrid">'+ids.map(id=>{const d=DECO[id],at=decoAt(id),im=d.art?`<img src="assets/v2/furniture/${id}.png" alt="">`:'';
      return `<div class="dcard">${im}<b>${d.n}</b><small>${!d.art?'그림 준비 중':at?'놓음: '+DSLOT[at].n:'보관 중'}</small>${at?B('decoMv:'+id,'옮기기')+B('decoBk:'+id,'보관함으로','',0,'ghost'):B('decoPut:'+id,'놓기','',!d.art)}</div>`}).join('')+'</div>':'<p class="muted">아직 장식이 없어요. 대기실을 꾸미거나 인테리어 공사를 하면 들어와요</p>'}
  else{const dk=deskP(),dc=S.decor||0;body=`<div class="card"><h3>대기실 Lv ${S.wLv}</h3><p>의자 ${seats()}개 · 인내심 +${Math.round(15*(wL()-1))}%</p>${B('decoW','업그레이드',S.wLv>=MAX.w?'최고 단계':!dk?'코디가 데스크에 있어야 해요':fmt(cost.w()),S.wLv>=MAX.w||!dk||S.money<cost.w())}</div>`
    +`<div class="card"><h3>인테리어 ${dc}/${SPEND.decorMax}단계</h3><p>기다림 +${Math.round(SPEND.decorPer*100*dc)}%</p><p class="muted">돈 쓰기 이벤트로 올라요</p></div>`}
  modal(`<h2>꾸미기 보관함</h2>${tb}${body}<div class="row">${B('mclose','닫기','',0,'ghost')}</div>`);save()}
function decoAct(k,v){if(k==='deco'){decoOpen();return true}if(k==='decoTab'){decoOpen(+v);return true}if(k==='decoPut'||k==='decoMv'){decoMode(v);return true}
  if(k==='decoW'){act('w');decoOpen(1);return true}if(k==='decoBk'){decoBack(v);decoOpen();return true}if(k==='decoEnd'){decoEnd();return true}
  if(k==='decoSet'){if(DECOM&&decoPut(v,DECOM.id)){sfx('buy');toast(DECO[DECOM.id].n+ju(DECO[DECOM.id].n,'을','를')+' '+DSLOT[v].n+'에 놓았어요')}decoEnd();return true}return false}
// 옛 저장 첫 화면 토스트(한 번)
function decoTick(){if(S.invMsg&&!S.intro&&$('modal').hidden&&!(typeof obOn==='function'&&obOn())){S.invMsg=0;decoGo('그동안 꾸민 물건이 보관함에 들어왔어요');save()}}
