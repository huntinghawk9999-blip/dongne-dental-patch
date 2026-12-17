// 다크모드(기획 docs/dark-mode-plan.md 0e05b76 2·4·5·7·9절): ⚙ 화면 테마 [밝게·어둡게·폰 설정 따르기], 저장 S.theme, 처음 값 밝게
// UI 색은 style.css의 --dk-* 변수(다크에만 있음). 진료실 캔버스는 그림 그대로 + 약 15% 어둠 한 겹, 인물은 1px 밝은 테. 판·틀 PNG는 아트 *_dk.png가 있으면 바꿔 끼워요
const THEME={dim:'rgba(6,18,15,.25)',night:'rgba(14,22,58,.42)',ring:'rgba(230,242,238,.6)',n:{light:'밝게',dark:'어둡게',auto:'폰 설정 따르기'}};
const mqDark=typeof matchMedia==='function'?matchMedia('(prefers-color-scheme: dark)'):null;
const themeNow=()=>{const t=(typeof S!=='undefined'&&S&&S.theme)||'light';return t==='auto'?(mqDark&&mqDark.matches?'dark':'light'):t};
const dkOn=()=>themeNow()==='dark';
// 인물 1px 밝은 테: 그림은 2배 도트라 테 두께는 그림 2칸(화면 1도트)
const PERS=/^v2\/(char_v3|staff_back|named\/staff_back|patient_walk|patient_seat|patient\/|villain\/(seat|walk))/;
const IMGO={};
function imgO(p,o){let c=IMGO[p];if(c)return c;if(typeof document==='undefined')return o;
  const w=o.naturalWidth,h=o.naturalHeight,mk=()=>{const x=document.createElement('canvas');x.width=w;x.height=h;return x};
  const sil=mk(),sx=sil.getContext('2d');sx.drawImage(o,0,0);sx.globalCompositeOperation='source-in';sx.fillStyle='#e6f2ee';sx.fillRect(0,0,w,h);
  const ring=mk(),rx=ring.getContext('2d');for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,-1],[-1,1],[1,1]])rx.drawImage(sil,dx,dy);
  c=IMGO[p]=mk();const cx=c.getContext('2d');cx.globalAlpha=.6;cx.drawImage(ring,0,0);cx.globalAlpha=1;cx.drawImage(o,0,0);return c}
const imgDk=(p,o)=>o&&dkOn()&&PERS.test(p)?imgO(p,o):o;
// 진료실 캔버스 어둠 한 겹(끄는 설정 없음). 08-draw draw()에서 장면을 옮긴 뒤, 글자를 그리기 전에 불러요
function dkDim(ctx,w,h){if(!dkOn())return;ctx.fillStyle=THEME.dim;ctx.fillRect(0,0,w,h)}
// 판·틀 PNG: x.png → x_dk.png, x_hd.png → x_dk_hd.png. 파일이 있을 때만 바꿔요(없으면 원래 그림)
const DKF={};// url → true(있음)/false(없음)/Promise
const dkName=u=>u.replace(/(_hd)?\.png(\?.*)?$/,(m,hd)=>'_dk'+(hd||'')+'.png');
function dkHas(u){if(u in DKF)return DKF[u];if(typeof Image==='undefined')return false;
  return DKF[u]=new Promise(res=>{const im=new Image();im.onload=()=>{DKF[u]=true;res(true)};im.onerror=()=>{DKF[u]=false;res(false)};im.src=dkName(u)})}
const UIPNG=/assets\/v2\/ui\/[^"')\s]+\.png/;
function dkImg(el){if(!el||el.tagName!=='IMG'||!UIPNG.test(el.getAttribute('src')||''))return;
  const o=el.dataset.osrc||el.getAttribute('src');if(!dkOn()){if(el.dataset.osrc){el.src=el.dataset.osrc;if(el.dataset.oset)el.srcset=el.dataset.oset}return}
  if(/_dk(_hd)?\.png/.test(o))return;el.dataset.osrc=o;if(el.getAttribute('srcset'))el.dataset.oset=el.getAttribute('srcset');
  const go=()=>{if(!dkOn())return;el.src=dkName(o);if(el.dataset.oset)el.srcset=el.dataset.oset.replace(/[^\s,]+\.png/g,u=>DKF[u]===true?dkName(u):u)};
  const r=dkHas(o);if(r===true)go();else if(r&&r.then)r.then(ok=>ok&&go());
  if(el.dataset.oset)el.dataset.oset.replace(/[^\s,]+\.png/g,u=>{const q=dkHas(u);if(q&&q.then)q.then(()=>{});return u})}
// CSS 배경 그림(판·틀): 있는 *_dk만 골라 다크 규칙을 만들어 끼워요
function dkCss(){if(typeof document==='undefined')return;let st=document.getElementById('dkcss');if(!st){st=document.createElement('style');st.id='dkcss';document.head.appendChild(st)}
  if(!dkOn()){st.textContent='';return}const R=[];
  const walk=rs=>{for(const r of rs){if(r.cssRules&&!r.selectorText){walk(r.cssRules);continue}const bg=r.style&&r.style.backgroundImage;if(bg&&UIPNG.test(bg)&&!/_dk/.test(bg))R.push([r.selectorText,bg])}};
  for(const sh of document.styleSheets){if(sh.ownerNode===st)continue;try{walk(sh.cssRules)}catch(e){}}
  const urls=[...new Set(R.flatMap(([,bg])=>bg.match(/url\("?([^")]+)"?\)/g).map(m=>m.replace(/^url\("?|"?\)$/g,''))))];
  Promise.all(urls.map(u=>Promise.resolve(dkHas(u)).then(ok=>[u,ok]))).then(L=>{if(!dkOn())return;const ok=new Set(L.filter(x=>x[1]).map(x=>x[0]));
    st.textContent=R.filter(([,bg])=>[...ok].some(u=>bg.includes(u))).map(([sel,bg])=>sel.split(',').map(s=>':root[data-theme=dark] '+s.trim()).join(',')+'{--dk-text:#e6f2ee;--dk-muted:#a9bdb7;color:#e6f2ee;background-image:'+bg.replace(/url\("?([^")]+)"?\)/g,(m,u)=>ok.has(u)?'url("'+dkName(u)+'")':m)+'}').join('\n')})}
function themeApply(){if(typeof document==='undefined'||!document.documentElement)return;document.documentElement.dataset.theme=dkOn()?'dark':'light';
  document.querySelectorAll('img').forEach(dkImg);dkCss();if(typeof foldBg==='function')foldBg()}
if(typeof MutationObserver!=='undefined'&&typeof document!=='undefined'&&document.body&&document.body.nodeType)new MutationObserver(ms=>{if(!dkOn())return;for(const m of ms)m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.tagName==='IMG')dkImg(n);else if(n.querySelectorAll)n.querySelectorAll('img').forEach(dkImg)})}).observe(document.body,{childList:true,subtree:true});
if(mqDark&&mqDark.addEventListener)mqDark.addEventListener('change',()=>{if(S&&S.theme==='auto')themeApply()});
const themeCard=()=>'<div class="card"><h3>화면 테마</h3><div class="row">'+Object.keys(THEME.n).map(k=>B('theme:'+k,THEME.n[k],'',false,((S.theme||'light')===k?'':'alt'))).join('')+'</div><p class="muted">폰 설정 따르기는 폰이 다크 모드일 때 어둡게 바뀌어요.</p></div>';
function themeAct(k,v){if(k!=='theme')return false;if(!THEME.n[v])return true;S.theme=v;save();themeApply();if(typeof setHTML==='function'&&!$('modal').hidden&&$('mbox').querySelector('.setw'))modal(setHTML());return true}
themeApply();
