// 26.0.0 12절 폴드·플립(docs/v26-overhaul-plan.md 12절, 기획 d2305a4)
// - 9:21처럼 긴 화면: 게임은 9:19.5까지만 늘리고 남는 위아래는 띠 배경(css --AH)
// - 폴드 펼침(정사각형에 가까운 큰 화면): 9:16 기둥 그대로, 좌우는 넓은 배경
// - 플립 커버(작고 정사각형에 가까운 화면): 플레이하지 않고 안내 한 장('펼쳐서 진료하세요'·오늘 수입·대기 환자)
// - 접고 펼칠 때: 다시 불러오지 않고 배치만 다시(resize), 게임 시간 0.3초 멈춤
const FOLD={coverMin:460,coverRatio:1.3,pause:300,jump:40};// 판정 기준값은 실기기 측정 뒤 다시 잡아요
let foldWH=null,foldT=0;
const foldWide=()=>typeof innerWidth!=='undefined'&&innerWidth/Math.max(1,innerHeight)>=3/4;// 폴드 펼침(좌우 배경이 깔리는 배치)
const foldCover=(w,h)=>Math.min(w,h)<FOLD.coverMin&&Math.max(w,h)/Math.max(1,Math.min(w,h))<FOLD.coverRatio;
// 아트 edb7081: 커버 그림 160x176(남·여), 숫자 칸 수입 x26~75·대기 x98~148, y151~164. 정수배
const FA='assets/v2/ui/fold/';
function foldCoverHTML(){const ds=S.ds||{earned:0},earn=Math.max(0,(S.earned||0)-(ds.earned||0)),q=(S.queue||[]).length,
  k=Math.max(1,Math.floor(Math.min(innerWidth/160,(innerHeight-48)/176))),g=S.dir==='f'?'f':'m',sl=(x0,x1,t)=>'<span style="left:'+x0*k+'px;width:'+(x1-x0)*k+'px;top:'+151*k+'px;height:'+13*k+'px;font-size:'+Math.max(9,7*k)+'px;line-height:'+13*k+'px">'+t+'</span>';
  return '<div class="fcw"><b>펼쳐서 진료하세요</b><div class="fcv2" style="width:'+160*k+'px;height:'+176*k+'px"><img src="'+FA+'flip_cover_'+g+'.png" width="'+160*k+'" height="'+176*k+'" alt="">'+sl(26,75,fmt(earn))+sl(98,148,q+'명')+'</div></div>'}
// 좌우(폴드 펼침)·위아래(9:20.5보다 긴 화면) 배경 그림: #app 자리에 맞춰 정수배로 깔아요
function foldBg(){const ap=$('app');let R=$('fbg');if(!R&&ap){R=document.createElement('div');R.id='fbg';document.body.insertBefore(R,document.body.firstChild)}if(!ap||!R)return;const r=ap.getBoundingClientRect(),w=innerWidth,h=innerHeight,L=[];
  if(r.left>=8){const k=Math.max(1,Math.floor(h/444)),sw=150*k,sh=444*k,y=Math.round((h-sh)/2);L.push('url('+FA+'fold_side_l.png) '+Math.round(r.left-sw)+'px '+y+'px/'+sw+'px '+sh+'px no-repeat','url('+FA+'fold_side_r.png) '+Math.round(r.right)+'px '+y+'px/'+sw+'px '+sh+'px no-repeat')}
  if(r.top>=4){const k=Math.max(1,Math.floor(w/374)),bw=374*k,x=Math.round((w-bw)/2);L.push('url('+FA+'flip_top.png) '+x+'px '+Math.round(r.top-60*k)+'px/'+bw+'px '+60*k+'px no-repeat','url('+FA+'flip_bottom.png) '+x+'px '+Math.round(r.bottom)+'px/'+bw+'px '+40*k+'px no-repeat')}
  if(typeof dkOn==='function'&&dkOn())L.forEach((x,i)=>{L[i]=x.replace(/(fold_side_[lr]|flip_top|flip_bottom).png/,'$1_dk.png')});/* 12-17 다크: 아트 밤판(9a32884), 남색 막 없앰(dark-mode-plan 10절) */R.style.background=L.length?L.join(','):''}// 12-17 다크: 거리 배경도 밤 톤(dark-mode-plan 5절)
function foldCheck(){if(typeof innerWidth==='undefined'||typeof document==='undefined')return;const w=innerWidth,h=innerHeight,c=$('cover');if(!c)return;
  if(foldWH&&(Math.abs(foldWH[0]-w)>FOLD.jump||Math.abs(foldWH[1]-h)>FOLD.jump)){// 접기·펼치기
    if(typeof hitStop!=='undefined')hitStop=Math.max(hitStop,Date.now()+FOLD.pause);try{resize()}catch(e){}}
  foldWH=[w,h];requestAnimationFrame(foldBg);const on=foldCover(w,h);if(c.hidden===on)c.hidden=!on;if(on)c.innerHTML=foldCoverHTML();
  clearInterval(foldT);if(on)foldT=setInterval(()=>{if(!c.hidden)c.innerHTML=foldCoverHTML()},1000)}
if(typeof window!=='undefined'&&window.addEventListener){addEventListener('resize',foldCheck);if(window.visualViewport)visualViewport.addEventListener('resize',foldCheck);setTimeout(foldCheck,0);addEventListener('load',foldCheck)}
