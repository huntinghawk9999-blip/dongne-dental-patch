// 패치 노트: 간단한 마크다운 → HTML, '새 소식' 창. app/release.js도 이 파일의 mdHTML로 notes/index.html을 만들어요
function mdEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function mdHTML(md){const out=[];let ul=false,para=[];
  const inl=s=>mdEsc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  const endP=()=>{if(para.length){out.push('<p>'+para.map(inl).join(' ')+'</p>');para=[]}},endU=()=>{if(ul){out.push('</ul>');ul=false}};
  for(const raw of String(md||'').replace(/\r/g,'').split('\n')){const l=raw.trim();let m;
    if(/^<!--.*-->$/.test(l))continue;// 초안 표시 같은 주석 줄은 안 보여요
    if(!l){endP();endU();continue}
    if((m=l.match(/^(#{1,4})\s+(.*)$/))){endP();endU();const h=m[1].length+1;out.push(`<h${h}>${inl(m[2])}</h${h}>`);continue}
    if((m=l.match(/^[-*]\s+(.*)$/))){endP();if(!ul){out.push('<ul>');ul=true}out.push('<li>'+inl(m[1])+'</li>');continue}
    endU();para.push(l)}
  endP();endU();return out.join('')}
// 이번 판 노트는 site/patchnote.js(window.PATCHNOTE={ver,md})에 들어 있어요. release.js가 묶기 전에 써 넣어서 앱에서 인터넷 없이도 보여요
const newsNote=()=>typeof PATCHNOTE!=='undefined'&&PATCHNOTE&&PATCHNOTE.md?PATCHNOTE:null;
function newsShow(){const n=newsNote();
  modal(n?`<h2>새 소식 · ${mdEsc(n.ver)}</h2><div class="news">${mdHTML(n.md)}</div><div class="row">${B('mclose','확인')}</div>`
    :`<h2>새 소식</h2><p class="muted">이번 판 소식을 찾지 못했어요.</p><div class="row">${B('mclose','닫기','',false,'ghost')}</div>`)}
// 판이 바뀐 뒤 처음 켤 때 한 번 띄워요. 새 게임은 첫 화면 전에 띄우지 않고 본 걸로 해요
function newsTick(){if(S.seenVer===VER)return;
  if(S.intro)return;if(S.seenVer==='new'){S.seenVer=VER;return}// 새 게임(fresh)은 'new'로 시작. 인트로·원장 고르기 동안은 기다려요
  if(tutOn()||S.pending||!$('modal').hidden)return;
  S.seenVer=VER;save();const n=newsNote();if(n&&n.ver===VER)newsShow()}
