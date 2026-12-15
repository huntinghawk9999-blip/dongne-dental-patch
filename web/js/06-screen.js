// 화면 배치: 캔버스·좌표·그리기 도우미
// ---------- 화면 배치 ----------
// 위: 대기실 / 가운데: 3×3 체어 칸(줄 = 진료실) / 아래: 하루 게이지 길과 승합차
const cv=$('cv'),ctx=cv.getContext('2d'),buf=document.createElement('canvas'),b=buf.getContext('2d');
let K=1,LH=280,T=0,DPR=1,CW=63;
// 18판: 양쪽 복도 건물 배경(assets/building_v2, 374×444도트 = 논리 187×222). 위부터 3·2·1진료실(줄 104도트), 아래 대기실·현관
// 좌표는 도트(그림) 기준이고 I()/J()로 논리 좌표로 바꿔요. 값은 assets/v2/placement_v2.json
const BW=187,BH=222,BK=[[45,134],[141,230],[236,325]],CHX=[81,176,272],STX=[53,150,245];
let BX=0,BY=0;
const I=x=>BX+x/2,J=y=>BY+y/2,rtop=ri=>(2-ri)*104;
// wait=대기실 맨 위(논리), gauge=아래 하루 게이지 높이
const Y={wait:0,gauge:28};
// 18판(원장님 지시): 화면 순서는 위에서부터 구급차 하루 게이지 → 진료실 건물 → (HTML) 금액·설정 HUD
function layoutY(){Y.gauge=28;BY=Y.gauge;Y.wait=J(316)}
const cell=(ri,ci)=>({x:I(BK[ci][0]),y:J(rtop(ri)+8),w:(BK[ci][1]-BK[ci][0])/2,h:45.5});
const cellAt=x=>{const ix=(x-BX)*2;return ix<138?0:ix<233?1:2};
// 대기 의자 자리 가운데(도트 x): 데스크 오른쪽 벽을 따라 3칸·1칸 의자
// 18판 QA C3: 의자 8개면 오른쪽 벽(x324)을 넘지 않게 조금 당겨 붙이고, 화분 자리는 waitingRoom에서 벽으로 덮어요
function seatXs(n){const out=[],gs=[],full=n>=8;let x=full?121:124,left=n;while(left>0){const k=left>=3?3:1;gs.push({x,k});for(let j=0;j<k;j++)out.push(k===3?x+13+j*25:x+13);x+=k===3?76:(full?25:26);left-=k}seatXs.g=gs;return out}
const seatRect=i=>{const x=seatXs(seats())[i]||137;return {x:I(x-14),y:J(316),w:14,h:34}};
function resize(){
  const st=$('stage'),dpr=Math.min(3,devicePixelRatio||1),w=st.clientWidth;
  if(!(w>0))return;// 22.0.0 QA: 숨겨졌거나 아직 배치 전(너비 0)이면 이전 크기 그대로 둬요(LW=0이면 그리기가 멈춰요)
  // 18판: 화면 높이는 건물+하루 게이지만큼만(위로 붙임). 남는 자리는 아래 부가 콘텐츠 창(#extra)이 써요
  // 18판: 배율을 정수로 반올림하면 양옆이 비거나 잘려서, 건물 폭(BW)이 화면 폭에 꼭 맞게 배율을 잡아요
  // 23판(기종별 QA): 지도 높이를 화면 높이에 맞춰요. 남는 자리(HUD·목표 줄·새 판 알림·탭을 뺀 높이)에서 부가 창이 최소 EXMIN은 갖도록
  // 지도를 폭 기준 높이의 75%까지 줄이고, 그래도 모자라면 부가 창을 숨기고(오늘 목표는 '다음 목표' 줄에 같이 보여요) 지도가 남는 높이를 다 써요
  {const full=Math.ceil((BH+28)*w/BW),ex=$('extra'),ap=$('app'),nv=document.querySelector&&document.querySelector('nav');let need=full,exOn=true;
   if(ex&&ap&&nv){const hh=e=>e&&!e.hidden?e.offsetHeight||0:0,av=ap.clientHeight-hh($('top'))-hh($('goal'))-hh($('updn'))-hh(nv),EXMIN=96;
     const exE=!String(ex.innerHTML||'').trim();// 아직 열린 카드가 없으면(첫날) 부가 창 자리를 남기지 않아요
     if(av>0){if(av-full>=EXMIN||exE)need=Math.min(full,av);else if(av-Math.ceil(full*.75)>=EXMIN)need=av-EXMIN;else{need=Math.min(full,av);exOn=false}}
     if(ex.hidden===exOn)ex.hidden=!exOn}
   need+='px';if(st.style.height!==need)st.style.height=need}
  const h=st.clientHeight;if(!(h>0))return;
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);DPR=cv.width/Math.max(1,w);
  K=Math.max(1,cv.width/BW);LW=BW;LH=Math.floor(cv.height/K);
  // 21.0.x QA: 화면이 짧아 무대가 덜 커지면(예: 375×625) 아래(데스크 '시설'·접수)가 잘려서, 높이에 맞춰 줄이고 양옆을 비워요
  if(LH<BH+28){K=Math.max(.5,cv.height/(BH+28));LH=BH+28;LW=Math.floor(cv.width/K)}
  buf.width=LW*2;buf.height=LH*2;b.setTransform(2,0,0,2,0,0);b.imageSmoothingEnabled=false;CW=Math.floor(LW/3);BX=Math.round((LW-BW)/2);
  layoutY();
}
// 색 도우미
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,bl=n&255;const m=v=>Math.max(0,Math.min(255,Math.round(f>1?v+(255-v)*(f-1):v*f)));return '#'+((1<<24)+(m(r)<<16)+(m(g)<<8)+m(bl)).toString(16).slice(1)}
const OL='#1d2b2c';
const R=(x,y,w,h,c)=>{if(w<=0||h<=0)return;b.fillStyle=c;b.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
// 테두리와 명암이 있는 상자
function box(x,y,w,h,c,o){o=o||{};R(x,y,w,h,o.ol||OL);R(x+1,y+1,w-2,h-2,c);if(o.hi!==false)R(x+1,y+1,w-2,1,shade(c,1.35));if(o.sh!==false&&h>3)R(x+1,y+h-2,w-2,1,shade(c,.75))}
// 글자판 그림(스프라이트)을 한 번 그려 두고 다시 씀
const SPR={
 stand:[
 '...oooooo...','..oHHhhhho..','..ohhhhhho..','..ohssssho..','..osesseso..','..ocssssco..','...oSmmSo...',
 '..otTssTto..','.otttttttto.','otTttttttTto','otTttttttTto','osTttttttTso','.oobbbbbboo.','..obbBBbbo..',
 '..obbooBBo..','..obbooBBo..','..okkookko..','..oooooooo..'],
 sit:[
 '...oooooo...','..oHHhhhho..','..ohhhhhho..','..ohssssho..','..osesseso..','..ocssssco..','...oSmmSo...',
 '..otTssTto..','.otttttttto.','otTttttttTto','osTttttttTso','.oobbbbbboo.','..obbBBbbo..','..okkookko..','..oooooooo..'],
 kid:[
 '..oooooo..','.oHHhhhho.','.ohhhhhho.','.ohssssho.','.osesseso.','.ocssssco.','..oSmmSo..',
 '.ottTTtto.','otTttttTto','osTttttTso','.oobbbboo.','..okkkko..','..oooooo..'],
 face:['.ooooo.','ohhhhho','ohsssho','o'+'seses'+'o','o'+'cssSc'+'o','.ottto.','.ooooo.'],
 arrow:['..ooooo..','..ogggo..','..oGggo..','ooogggooo','.ogggggo.','..ogggo..','...ogo...','....o....'],
 van:[
 '.......oooooooooooooo..','......owwwwwwwwwwwwwwo.','.....owggowwwwwwwwwwwo.','....owgggowwwwwrwwwwwo.','...owggggowwwwrrrwwwwo.',
 '..owwwwwwowwwwwrwwwwwo.','.owwwwwwwowwwwwwwwwwwo.','.owwwwwwwowwwwwwwwwwwwo','.otttttttttttttttttttto','.owwwwwwwwwwwwwwwwwwwwo',
 '.ooookkkoooooooookkkooo','....okckko.....okckko..','.....okko.......okko...'],
};
const sprCache=new Map();
function spr(name,map){
  const key=name+JSON.stringify(map);let c=sprCache.get(key);
  if(!c){const rows=SPR[name];c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const g=c.getContext('2d');
    rows.forEach((row,y)=>{for(let x=0;x<row.length;x++){const ch=row[x];if(ch==='.')continue;const col=ch==='o'?OL:map[ch];if(!col)continue;g.fillStyle=col;g.fillRect(x,y,1,1)}});
    sprCache.set(key,c)}
  return c;
}
function look(o){return {h:o.hair,H:shade(o.hair,1.6),s:o.skin,S:shade(o.skin,.85),e:'#1f2328',c:shade(o.skin,.92),m:'#b4534f',t:o.top,T:shade(o.top,.78),b:o.bot,B:shade(o.bot,.75),k:'#2a2a31',w:C.white}}
const STAFF={doc:{hair:'#2b211c',skin:'#f2c7a0',top:'#f4f8f7',bot:'#4a5a8a',k:'coat',st:1,age:'mid',ex:1},hyg:{hair:'#5a3a2a',skin:'#f5d2b0',top:'#f59ab5',bot:'#e98aa8',k:'scrub',st:3,f:true,age:'young',ex:1},aide:{hair:'#3b2a20',skin:'#f2c7a0',top:'#8fd3b8',bot:'#6fbfa0',k:'scrub',st:3,f:true,age:'young',ex:1},desk:{hair:'#1f1a18',skin:'#e8b48c',top:'#3a4f8c',bot:'#2a355c',k:'suit',st:4,f:true,age:'young',ex:1}};
const put=(c,x,y)=>b.drawImage(c,Math.round(x),Math.round(y));
