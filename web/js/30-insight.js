// 26.0.1 오늘 막힌 곳 + 예상 하루 이득(기획 b3f19bd 3절, 오너 12-18)
// 하루 기록(진료 중 화면에서만 셈, 방치 정산은 빼요): 체어 시간·빈 시간, 담당 없어 멈춘 시간(접수·수납 담당은 따로), 자리가 없어 돌아간 손님
function dst(){const d=dayNo();if(!S.dst||S.dst.d!==d){if(S.dst&&S.dst.d<d)S.dsL=Object.assign(S.dst,{earn:(S.earned||0)-S.dst.e0,serv:(S.served||0)-S.dst.s0});
  S.dst={d,chT:0,idleT:0,stopT:0,deskT:0,full:0,e0:S.earned||0,s0:S.served||0}}return S.dst}
// 어림 바탕: 지난 하루(진료 화면에서 1분 넘게 본 날), 없으면 오늘 지금까지를 하루로 늘려요
function dayBase(){const L=S.dsL&&S.dsL.chT>=60?S.dsL:null;if(L)return {earn:L.earn,serv:L.serv,D:L};const D=S.dst;if(!D||D.chT<60)return null;
  const f=Math.max(.05,((Date.now()-S.start)%DAY)/DAY);return {earn:((S.earned||0)-D.e0)/f,serv:((S.served||0)-D.s0)/f,D}}
// 막힌 곳: 큰 순서. v = 하루 중 그만큼 막힌 비율(0~1)
const BLK={guest:{n:'손님 부족',go:'promo',bt:'홍보'},staff:{n:'사람 부족',go:'tab:staff',bt:'직원'},seat:{n:'자리 부족',go:'tab:rooms',bt:'체어'},desk:{n:'수납 부족',go:'job:desk',bt:'코디'}};
function blkList(D,serv){if(!D||D.chT<=0)return [];const sec=t=>hm(t*1000),L=[
  {k:'guest',v:D.idleT/D.chT,s:'체어가 하루 '+Math.round(D.idleT/D.chT*100)+'% 놀았어요'},
  {k:'staff',v:D.stopT/D.chT,s:'담당자가 없어 '+sec(D.stopT)+' 멈췄어요'},
  {k:'seat',v:D.full/Math.max(1,D.full+(serv||0)),s:'자리가 없어 '+D.full+'명이 돌아갔어요'},
  {k:'desk',v:D.deskT/D.chT,s:'접수·수납 담당이 없어 '+sec(D.deskT)+' 멈췄어요'}];
  return L.filter(x=>x.v>=.03).sort((a,b)=>b.v-a.v)}
function blkHTML(D,serv){const L=blkList(D,serv).slice(0,3);if(!L.length)return '';return '<div class="card blk"><h3>오늘 막힌 곳</h3>'+L.map(x=>'<p>'+TIMG('block_'+BLKI[x.k],12)+' <b>'+BLK[x.k].n+'</b> · '+x.s+'</p>').join('')+'</div>'}
// 진료실 위 칩: 가장 큰 1개 + 권하는 단추
function blkChip(){const b=dayBase(),x=b&&blkList(b.D,b.serv)[0];if(!x)return '';return '<div class="card blkchip"><p>'+TIMG('block_'+BLKI[x.k],12)+' <b>'+BLK[x.k].n+'</b> · '+x.s+'</p>'+B('blkgo:'+x.k,BLK[x.k].bt,'',false,'alt')+'</div>'}
function blkGo(k){const g=BLK[k]&&BLK[k].go;if(!g)return;if(g==='promo'){closeSheet();return promoGo()}if(g.startsWith('job:')){S.jobRole=g.slice(4);return openSheet('staff')}openSheet(g.slice(4))}
// 예상 하루 이득(어림): 'gain'은 하루 진료비가 늘 몫, 'pay'는 하루로 나눈 월급
const man=x=>(x>=0?'+':'−')+(Math.abs(x)/1e4).toFixed(Math.abs(x)<1e5?1:0)+'만';
function estTxt(k,a){const b=dayBase();if(!b||b.earn<=0)return '';const D=b.D,util=1-D.idleT/D.chT,n=Math.max(1,chairsOpen());let g=0;
  if(k==='chair')g=Math.min(b.earn/n,b.earn*D.full/Math.max(1,b.serv));// 돌아간 손님만큼, 체어 1개 몫까지
  else if(k==='hire')g=b.earn*(a.role==='desk'?D.deskT:(D.stopR||{})[a.role]||0)/D.chT-payOf(a)/30;// 그 직군 때문에 멈춘 시간만 메운다고 봐요, 월급 빼고
  else if(k==='cup')g=b.earn*util*a/n;// a = 이 체어 속도 오름 비율
  else if(k==='slv'){const s=a,p0=pow(s),p1=p0*(1+.12*s.lv)/(1+.12*(s.lv-1));g=b.earn*util*(p1/p0-1)/Math.max(1,S.staff.filter(x=>x.role===s.role&&!x.temp).length)-payOf(s)*.15/(1+.15*(s.lv-1))/30}
  return '예상 하루 약 '+man(g)}
// 그림(아트 ab51870 v2/ui/tester): 1배 + _hd(2x), 다크 _dk는 29-theme가 바꿔요
const TIMG=(n,w,h,c)=>'<img'+(c?' class="'+c+'"':'')+' src="assets/v2/ui/tester/'+n+'.png" srcset="assets/v2/ui/tester/'+n+'_hd.png 2x" width="'+w+'" height="'+(h||w)+'" alt="" style="image-rendering:pixelated;vertical-align:middle">';
const SPECI={cons:'cons',perio:'perio',mgmt:'biz'},BLKI={guest:'guest',staff:'staff',seat:'seat',desk:'pay'};
