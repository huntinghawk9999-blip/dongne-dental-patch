// 도트 그림: 사람·체어·소품·배경
// ---- 고해상도 그림 ----
// buf는 논리 크기의 2배라서, 아래 그림은 반 픽셀(고해상도 1점) 단위로 그려요
const put2=(c,x,y)=>b.drawImage(c,Math.round(x*2)/2,Math.round(y*2)/2,c.width/2,c.height/2);
function grid(w,h){
  const a=new Array(w*h).fill(null);
  const g={w,h,
    set(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<w&&y<h)a[y*w+x]=c;return g},
    get(x,y){return x>=0&&y>=0&&x<w&&y<h?a[y*w+x]:null},
    rect(x,y,rw,rh,c){for(let j=y;j<y+rh;j++)for(let i=x;i<x+rw;i++)g.set(i,j,c);return g},
    ell(cx,cy,rx,ry,c,keep){for(let j=Math.floor(cy-ry-1);j<=Math.ceil(cy+ry);j++)for(let i=Math.floor(cx-rx-1);i<=Math.ceil(cx+rx);i++){const dx=(i+.5-cx)/rx,dy=(j+.5-cy)/ry;if(dx*dx+dy*dy<=1&&(!keep||keep(i,j)))g.set(i,j,c)}return g},
    map(fn){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=a[y*w+x];if(c){const n=fn(x,y,c);if(n!==undefined)a[y*w+x]=n}}return g},
    outline(c){c=c||OL;const add=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!a[y*w+x]&&(g.get(x-1,y)||g.get(x+1,y)||g.get(x,y-1)||g.get(x,y+1)))add.push(y*w+x);add.forEach(i=>a[i]=c);return g},
    canvas(){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x2=cv.getContext('2d');
      for(let y=0;y<h;y++){let x=0;while(x<w){const c=a[y*w+x];if(!c){x++;continue}let e=x+1;while(e<w&&a[y*w+e]===c)e++;x2.fillStyle=c;x2.fillRect(x,y,e-x,1);x=e}}
      return cv}};
  return g;
}
const art=(key,fn)=>{let c=sprCache.get(key);if(!c){c=fn();sprCache.set(key,c)}return c};
// 사람 색 묶음 (8판: 명암 단계와 색 윤곽선을 늘림)
const mix=(a,b2,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b2.slice(1),16),f=(s)=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t);return '#'+((1<<24)+(f(16)<<16)+(f(8)<<8)+f(0)).toString(16).slice(1)};
// 색 윤곽선: 아래쪽 가장자리는 진한 선, 나머지는 옆 색을 어둡게 한 선
// 머리(정면): cx는 가운데 선, top은 머리 꼭대기
// 몸통 무늬: 역할별 옷
// 몸통 명암(왼쪽 빛, 오른쪽 그늘, 주름)
// ---- 9판 사람 그림: 손으로 찍은 머리 모양 틀 + 얼굴 + 몸 틀 ----
// 글자: h 머리 H 머리 빛 J 머리 반짝 d 머리 그늘 D 머리 진한 그늘 s 피부 S 피부 그늘 Z 피부 진한 그늘 l 피부 빛
//       t 윗옷 L 윗옷 빛 M 윗옷 밝은 빛 T 윗옷 그늘 U 윗옷 진한 그늘 b 바지 v 바지 빛 B 바지 그늘 k 신발 K 신발 빛 o 윤곽
const HAIR9=[
 [ // 0 남자 짧은 머리(삐죽)
 "......hh..hh......",".....hhhhhhhhh....","...hhHHhhhhhhhhh..","..hhHJHhhhhhhhhhd.",".hhhHhhhhhhhhhhhd.",".hhhhhhhhhhhhhhhdd",".hhhhhhhhhhhhhhhdd",".hhhdhhhhdhhhhhdd.",".hhd.hhhd.dhhhd.d.",".hh...hd...hhd..d.",".hh.............d.","..h.............d."],
 [ // 1 남자 옆 가르마
 "..................","......hhhhhhh.....","....hhHHHhhhhhh...","...hHHJhdhhhhhhh..","..hhHHhdhhhhhhhhd.","..hhhhdhhhhhhhhhd.",".hhhhdhhhhhhhhhhdd",".hhhdhhhhhhhhhhhdd",".hhd..ddhhhhhhhdd.",".hh.......ddhd.dd.",".hh.............d.","..h.............d."],
 [ // 2 여자 긴 생머리(앞머리)
 "..................","......hhhhhh......","....hhHHHhhhhh....","...hHHJhhhhhhhh...","..hHHhhhhhhhhhhd..",".hhhhhhhhhhhhhhhd.",".hhhhhhhhhhhhhhhd.",".hhhhhhhhhhhhhhhd.",".hhdhhdhhdhhdhhdd.",".hh.............d.",".hh.............dd",".hh.............dd",".hh.............dd",".hh.............dd",".hhh...........hdd",".hhh...........hdd",".hhh...........hdd"],
 [ // 3 여자 올림머리(똥머리)
 ".......hhhh.......","......hHJhhh......","....hhhDDDDhhh....","...hHHhhhhhhhhh...","..hHJhhhhhhhhhhd..","..hhhhhhhhhhhhhd..",".hhhhhhhhhhhhhhhd.",".hhhhhdhhhhhhhhhd.",".hhhhd..dhhhhhhdd.",".hhd.......ddhhdd.",".hh.............d.",".h..............d."],
 [ // 4 단발
 "..................",".....hhhhhhhh.....","...hhHHHhhhhhhh...","..hHHJhhhhhhhhhh..",".hHHhhhhhhhhhhhhd.",".hhhhhhhhhhhhhhhd.",".hhhhhhhhhhhhhhhd.",".hhhhhhhhdhhhhhhd.",".hhhhhhdd.ddhhhhd.",".hhhd........dhhd.",".hhd..........hhd.",".hh...........hdd.",".hh............dd.",".hhh..........hdd.","hhhh..........hhdd","hhhd..........dhdd",".dd............dd."],
 [ // 5 어르신 남자(정수리가 벗겨짐)
 "..................","......llllll......","....llllsssss.....","...llsssssssss....","..lsssssssssssS...",".hhssssssssssssSh.",".hhh..........hhd.",".hhh...........hdd",".hhd...........hdd",".hh............dd.",".hh.............d.","..h.............d."],
 [ // 6 어르신 여자(뽀글 파마)
 ".....h.hh.hh......","...hhhhhhhhhhh.h..","..hhHhHhhhhhhhhh..",".hhHJhHhhHhhhhhhh.","hhhHhhhhhhhhHhhhhd",".hhhhhHhhhhhhhhhd.","hhhhhhhhhhhhhhhhhd",".hhhdhhdhhdhhdhhd.","hhhd.d..d..d..dhhd",".hh............hd.","hhh............hdd",".hh.............d.","..h............hd."],
 [ // 7 남자아이(삐친 머리)
 ".........h........","......hhhhh.h.....","....hhHHhhhhhh....","...hHJHhhhhhhhh...","..hHHhhhhhhhhhhd..",".hhhhhhhhhhhhhhhd.",".hhhhhhhhhhhhhhhd.",".hhhhhhhhhhhhhhhd.",".hhdhhhdhhhdhhhdd.",".hh.d..d...d..hdd.",".h..............d."],
];
HAIR9[8]=HAIR9[4]; // 8 여자아이: 단발 + 리본
// 틀 찍기. rot이면 90도 돌려서(위가 왼쪽) 찍어요
// 머리 하나를 18×17 틀로 만들어요
// 뒷머리(긴 머리)는 몸보다 먼저 그려요
// 윗옷 무늬(몸 틀 기준: 가운데 11|12, 몸통 위 y0)
// 서 있는 몸(24×38)
// 앉은 몸(24×34)
// 앉은 아이 몸(20×30)
// 누운 환자(체어와 같은 좌표 86×32). 머리 정수리가 왼쪽(머리받침 위)
// 환자 외형 만들기(연령대별)
const AGE9={
  kid:{hair:['#3a2a20','#5a3a2a','#1f1a18'],top:['#ff8a5b','#5bb8ff','#ffd34d','#7ad66b','#ff7fb0'],bot:['#3b5bab','#4a6b9a','#e0675b','#5a6b4a'],st:[7,8],tk:['tee']},
  young:{hair:['#7a4b2a','#a0663a','#3b2a22','#c08a52','#2b211c'],top:['#5b8fe5','#e5c35b','#5bc0a8','#d45b7a','#e57f5b','#f0f0f0'],bot:['#3b4a6b','#2b2b33','#8aa0c8','#4a3b2b'],st:[0,1,2,3,4],tk:['tee','hood']},
  mid:{hair:['#1f1a18','#2b211c','#3b2e28'],top:['#3a4f6c','#5a6b4a','#7a3b44','#7a8a99','#4a4a55','#8b6a4a'],bot:['#2b2b33','#3b4a6b','#4a3b2b'],st:[1,0,4,3],tk:['shirt','tee']},
  old:{hair:['#d8d8d8','#bfbfbf','#9a9a9a','#eeeeee'],top:['#a0826a','#8a5a5a','#6a7a6a','#b09878','#6a6a8a'],bot:['#4a4a4a','#5a5a4a','#3b3b44'],st:[5,6],tk:['cardi']}};
function mkLook(age,seed){
  const A=AGE9[age]||AGE9.young;let s=(seed*2654435761+1013904223)>>>0;const r=n=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)%n};const pk=a=>a[r(a.length)];
  const st=pk(A.st),f=[2,3,4,6,8].includes(st);
  return {age,st,f,hair:pk(A.hair),skin:pk(['#f2c7a0','#e8b48c','#d9a47c','#f5d2b0']),top:pk(A.top),bot:pk(A.bot),tk:pk(A.tk),gl:age==='old'?r(2)===0:age==='mid'?r(5)===0:false,ex:r(3),bd:age==='mid'&&!f&&r(2)===0};
}

// ---- 위에서 본 오스템 K5 체어 (86×32) ----
const UP={N:'#2f3a5c',L:'#43517c',HL:'#6a7cad',D:'#222a44',seam:'#28314e',W:'#f6f9fa',G:'#d3dde1',G2:'#a9b7bc'};
// 타구대(물 받는 그릇) 20×24
// 기구 쟁반 22×18
// 벽 모니터 20×13 (정면)
// 포스터 14×16 (이 모양)
// 승합차 48×26 (앞이 오른쪽)
// 고해상도 바닥 타일(위에서 본 모습)
// 반투명 조명 웅덩이
function pool(cx,cy,rx,ry){b.fillStyle='rgba(255,246,200,.17)';for(let j=-ry;j<ry;j+=.5){const t=(j+.25)/ry,hw=rx*Math.sqrt(Math.max(0,1-t*t));const q=v=>Math.round(v*2)/2;if(hw>0)b.fillRect(q(cx-hw),q(cy+j),q(hw*2),.5)}}

// ---- 8판 배경: 모두 고해상도(반 칸) 점으로, 크기별로 한 번만 그려 두고 다시 씀 ----
const BAY=[[0,.5],[.75,.25]];
// 세로 그러데이션(점 섞기)
function vgrad(g,x,y,w,h,c1,c2,lv){lv=lv||5;const cols=[];for(let k=0;k<lv;k++)cols.push(mix(c1,c2,k/(lv-1)));
  for(let j=0;j<h;j++){const t=h<2?0:j/(h-1);for(let i=0;i<w;i++){const v=Math.min(lv-1,Math.max(0,Math.floor(t*(lv-1)+BAY[(y+j)&1][(x+i)&1])));g.set(x+i,y+j,cols[v])}}}
const h2=(a,b2)=>{let h=(a*374761393+b2*668265263)>>>0;h=(h^(h>>>13))*1274126177>>>0;return h};
// 바닥 타일(위에서 본 모습), 타일 한 변 14점
// 벽(민트 벽지 + 징두리 판 + 걸레받이)
function wall(g,x0,y0,w,h,wain){
  vgrad(g,x0,y0,w,h-(wain||0),'#a6d8cb','#c3ebe1',5);
  for(let y=0;y<h-(wain||0);y++)for(let x=0;x<w;x++){
    const X=x0+x,Y=y0+y;if(X%12<6&&g.get(X,Y))g.set(X,Y,mix(g.get(X,Y),'#ffffff',.08));
    if((X%12===9&&Y%12===6)||(X%12===3&&Y%12===0))g.set(X,Y,'#d9f4ed');}
  g.rect(x0,y0,w,2,'#8cc8b9');g.rect(x0,y0+2,w,1,'#d4f1ea');   // 위 몰딩
  if(wain){const wy=y0+h-wain;
    g.rect(x0,wy,w,wain,'#9bd3c5');g.rect(x0,wy,w,1,'#e4f7f2');g.rect(x0,wy+1,w,1,'#7fbcae');
    for(let px=x0+3;px<x0+w-4;px+=24){const pw=Math.min(20,x0+w-4-px),ph=wain-8;if(pw<6)continue;
      g.rect(px,wy+4,pw,ph,'#a7dccf');g.rect(px,wy+4,pw,1,'#7fbcae');g.rect(px,wy+4,1,ph,'#7fbcae');g.rect(px,wy+3+ph,pw,1,'#d0eee6');g.rect(px+pw-1,wy+4,1,ph,'#d0eee6')}
    g.rect(x0,y0+h-3,w,3,'#6fa99b');g.rect(x0,y0+h-3,w,1,'#94cfc0');}
}
// 대기실 배경(벽, 창문, 안내판, 시계, 바닥)
// 화분 28×48
// 접수 데스크 84×28 (앞판과 윗판)
// 접수 모니터 28×24
// 소파(등받이+방석) 사람 수에 맞춰
// 소파 팔걸이 8×30
// 진료실 칸 배경(뒤 벽 + 타일 바닥)
// 체어 사이 칸막이(위는 반투명 유리, 아래는 판, 앞면 두께) 폭 6, 높이 H
// 하루 게이지 길 배경(잔디, 도로)
// 치과 건물 40×(높이)
// 반투명 그림자(사람 발밑)
