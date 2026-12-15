// 22판 제보: 게임 안 입구 3곳(도움말 단추·구석 벌레·오류 알림) → 패치 저장소 Pages /report/ 페이지(app/report/index.html)
// 주소 # 뒤에 버전·일차·평판·기기(짧게)·최근 오류만 실어요. 이름·저장·돈 같은 개인·진행 기록은 안 실어요(docs/bug-report-plan.md)
const RPT='https://huntinghawk9999-blip.github.io/dongne-dental-patch/report/',ERRK='dd_err',BUG={keep:5,send:3,max:1500,gap:60000,per:3,show:8000};
const errLog=()=>{try{const a=JSON.parse(localStorage.getItem(ERRK));return Array.isArray(a)?a.filter(x=>x&&typeof x.m==='string'):[]}catch(e){return []}};
// 오류 한 줄: 메시지 120자, 파일은 이름만(경로·주소 X), 주소·메일·긴 토큰은 가려요, 최근 5개만
const errClean=m=>String(m||'오류').replace(/[a-z][\w+.-]*:\/\/\S+|[A-Za-z]:\\\S+/gi,'[주소]').replace(/\S+@\S+\.\S+/g,'[메일]').replace(/[A-Za-z0-9_-]{24,}/g,'[긴값]').replace(/\s+/g,' ').trim().slice(0,120);
// 22.0.0 QA: 해롭지 않은 브라우저 경고(ResizeObserver 루프)·정보 없는 'Script error.'는 알림·기록 둘 다 안 해요
const errBenign=m=>/ResizeObserver loop/i.test(String(m||''))||/^\s*Script error\.?\s*$/i.test(String(m||''));
function errAdd(msg,src,line){try{
  if(errBenign(msg))return;
  const m=errClean(msg),f=String(src||'').split(/[?#]/)[0].split(/[\/\\]/).pop().slice(0,30);
  localStorage.setItem(ERRK,JSON.stringify([...errLog(),{m,f,l:+line||0,t:Date.now()}].slice(-BUG.keep)));errNote()}catch(e){}}
// 오류 알림: 1분에 한 번, 한 번 켤 때 3번까지, 8초 뒤 저절로 닫혀요
let errT=-1e9,errN=0;
function errNote(){const n=Date.now(),b=$('errn');if(!b||n-errT<BUG.gap||errN>=BUG.per)return;errT=n;errN++;b.hidden=false;
  const i=$('bugi');if(i)i.src='assets/v2/fx/ui/bug_1.png';clearTimeout(errNote.h);errNote.h=setTimeout(()=>{b.hidden=true},BUG.show)}
if(typeof window!=='undefined'){window.onerror=(m,s,l)=>{errAdd(m,s,l)};
  if(window.addEventListener)window.addEventListener('unhandledrejection',e=>{const r=e&&e.reason;errAdd('Promise: '+(r&&r.message||r),'',0)})}
const uaShort=()=>{const u=(typeof navigator!=='undefined'&&navigator.userAgent)||'';
  return ((u.match(/Android [\d.]+/)||u.match(/iPhone OS [\d_]+|iPad|Windows|Mac OS X|Linux/)||['?'])[0]+'; '+((u.match(/(Chrome|Firefox|Version)\/\d+/)||[''])[0])).slice(0,40)};
const isApp=()=>{const C=window.Capacitor;return !!(C&&C.isNativePlatform&&C.isNativePlatform())};
// 제보 주소: 정해진 칸만, 1500자 안(넘치면 오류 줄부터 줄여요)
function bugURL(from){const p={v:VER,p:isApp()?'app':'web',from:String(from||'').slice(0,8)};
  try{p.day=dayNo();p.rep=rlv()}catch(e){}
  p.ua=uaShort();p.s=Math.round(window.innerWidth||0)+'x'+Math.round(window.innerHeight||0)+'@'+(+(window.devicePixelRatio||1)).toFixed(1);
  const q=()=>Object.keys(p).map(k=>k+'='+encodeURIComponent(p[k])).join('&');
  let e=errLog().slice(-BUG.send).map(x=>x.m.slice(0,80)+' @'+String(x.f||'').slice(0,30)+':'+(+x.l||0)).join(' | ');
  while(e){p.err=e;if(RPT.length+1+q().length<=BUG.max)break;e=e.slice(0,-20).trim();if(!e)delete p.err}
  return RPT+'#'+q()}
// 앱: 외부 브라우저(Capacitor Browser 있으면) → 새 창 → 그래도 안 되면 저장하고 이 창에서 열어요
function bugGo(from){const u=bugURL(from),C=window.Capacitor,Br=C&&C.Plugins&&C.Plugins.Browser,b=$('errn');if(b)b.hidden=true;
  const here=()=>{try{save()}catch(e){}location.href=u};
  if(Br&&Br.open){Br.open({url:u}).catch(here);return u}
  let w=null;try{w=window.open(u,'_blank')}catch(e){}if(w){try{w.opener=null}catch(e){}}else here();return u}
function bugAct(k,v){if(k==='bug')return bugGo(v||'');const b=$('errn');if(b)b.hidden=true}
