// 20판 미니게임 '방사선실' (엑스레이 퍼즐 + 문제 치아 판독)
const XRAY={room:1,every:120*60000,max:3,time:90,xp:[2,4,6,8],pay:[.01,.02,.03,.04],n6:1.2,adPlus:1};
const XR_PATH='assets/v2/xray/';
const XR_KINDS=['kid','adult','old'];
const XR_W=240,XR_H=120,XR_PAD=8;
let xrAns=null,xrImg={},xrSt=null;

function xrOpen(){return !!(S&&S.rooms&&S.rooms[XRAY.room]&&S.rooms[XRAY.room].open)}
function xrSync(){
  if(!xrOpen())return null;
  const now=Date.now();
  if(!S.xr)S.xr={film:1,at:now};
  const x=S.xr;
  if(x.film>=XRAY.max){x.at=now;return x}
  const add=Math.floor((now-x.at)/XRAY.every);
  if(add>0){x.film=Math.min(XRAY.max,x.film+add);x.at=x.film>=XRAY.max?now:x.at+add*XRAY.every}
  return x;
}
function xrNextMin(x){return Math.max(1,Math.ceil((XRAY.every-(Date.now()-x.at))/60000))}

// #extra 부가 콘텐츠 카드
function xrCard(){
  const ico=`<img src="${XR_PATH}film.png" width="16" height="16" alt="" style="image-rendering:pixelated;vertical-align:middle;margin-right:4px">`;
  if(!xrOpen())return `<div class="xcard" style="opacity:.6"><h4>${ico}방사선실</h4><p class="muted">진료실 2가 열리면 열려요</p></div>`;
  const x=xrSync(),full=x.film>=XRAY.max;
  const sub=full?'가득 참':'다음 필름까지 '+xrNextMin(x)+'분';
  const adBtn=full?'':(adLeft()>0?xb('xr:ad',`${S.noAds?'바로 ':'▶ 광고 보고 '}필름 +1`):xb('xr:ad','광고 소진 · '+adWait()+' 뒤 갱신','xoff-ad',1));
  const gb=full?'':xb('gemfilm','필름 +1 '+gemP(GEM.film)+' '+gemD().film+'/'+GEM.filmDay,'gemx'+((S.gem||0)<GEM.film?' dim':''),gemD().film>=GEM.filmDay);
  return `<div class="xcard"><h4>${ico}방사선실 <small>필름 ${x.film}/${XRAY.max} · ${sub}</small></h4><div class="xrow">${xb('xr:play','판독하기','gold',x.film<=0)}${adBtn}${gb}</div></div>`;
}
function xrClick(sub){
  if(sub==='play')xrStart();
  else if(sub==='ad'){
    const x=xrSync();if(!x||x.film>=XRAY.max)return;
    adShow(()=>{const s=xrSync();if(!s)return;s.film=Math.min(XRAY.max,s.film+XRAY.adPlus);if(s.film>=XRAY.max)s.at=Date.now();sfx('coin');toast('방사선 필름 +'+XRAY.adPlus+'장 받았어요');save();exRender(1)});
  }
}

// 이미지·정답표 로드
function xrLoadImg(name,cb){
  if(xrImg[name]&&xrImg[name].complete)return cb&&cb(xrImg[name]);
  const im=xrImg[name]||new Image();xrImg[name]=im;
  if(cb)im.addEventListener('load',()=>cb(im),{once:true});
  if(!im.src)im.src=XR_PATH+name;
}
function xrLoadAns(){
  if(xrAns)return Promise.resolve(xrAns);
  return fetch(XR_PATH+'answers.json').then(r=>r.json()).then(d=>{xrAns=d;return d}).catch(()=>null);
}

// 퍼즐 시작
function xrStart(){
  const x=xrSync();
  if(!x||x.film<=0)return toast('필름이 없어요');
  const wasFull=x.film>=XRAY.max;
  x.film--;if(wasFull)x.at=Date.now();
  save();exRender(1);
  const kind=pick(XR_KINDS),r3=!!(S.rooms[2]&&S.rooms[2].open);
  const cols=r3?4:3,rows=3,n=cols*rows;
  const tiles=[];for(let i=0;i<n;i++)tiles.push({id:i,rot:0});
  for(let k=0;k<8;k++){
    for(let i=n-1;i>0;i--){const j=(Math.random()*(i+1))|0;[tiles[i],tiles[j]]=[tiles[j],tiles[i]]}
    if(r3)tiles.forEach(t=>{t.rot=Math.random()<.45?1+((Math.random()*3)|0):0});
    if(!tiles.every((t,i)=>t.id===i&&t.rot===0))break;
  }
  xrSt={kind,cols,rows,rotOn:r3,tiles,sel:-1,phase:1,left:XRAY.time+(typeof s2L==='function'?S2FX.joma*s2L('joma').length:0),h:null,ans:[],found:[],chances:0,stars:0,done:0,sid:0,pay:0,xp:0,stage:0};
  xrLoadAns();
  ['lightbox.png','cell.png','rotate.png','stamp.png','ring.png','star.png','pano_'+kind+'.png'].forEach(f=>xrLoadImg(f,()=>xrDraw()));
  xrRenderModal();
  xrSt.h=setInterval(xrTick,1000);
}

function xrRenderModal(){
  const st=xrSt;if(!st)return;
  const cw=XR_W+XR_PAD*2,ch=XR_H+XR_PAD*2;
  const tip=st.phase===1
    ?(st.rotOn?'두 칸을 차례로 눌러 자리 교환 · 같은 칸을 다시 누르면 90° 회전':'두 칸을 차례로 눌러 자리를 바꿔 원래 사진으로 맞춰요')
    :'사진에서 문제 치아(충치 그림자)를 눌러 찾아요';
  modal(`<h2>방사선실 판독 <small id="xrtime">남은 시간 ${st.left}초</small></h2>
  <p class="muted" id="xrtip">${tip}</p>
  <div id="xrbar" style="display:flex;align-items:center;justify-content:space-between;margin:4px 0;font-size:13px"></div>
  <canvas id="xrcv" width="${cw}" height="${ch}" style="width:100%;max-width:360px;height:auto;aspect-ratio:${cw}/${ch};image-rendering:pixelated;display:block;margin:6px auto;cursor:pointer;touch-action:manipulation"></canvas>
  <div class="row">${B('xrclose','그만두기','시간 초과 처리',false,'ghost')}</div>`);
  const cv=$('xrcv');
  if(cv)cv.addEventListener('pointerdown',xrTap);
  xrUpdateBar();
  xrDraw();
}

function xrUpdateBar(){
  const st=xrSt,bar=$('xrbar');if(!st||!bar)return;
  if(st.phase===1){bar.innerHTML=`<span>${st.cols}×${st.rows} 퍼즐${st.rotOn?' · 회전 있음':''}</span><span></span>`;return}
  let stars='';for(let i=0;i<st.stars;i++)stars+=`<img src="${XR_PATH}star.png" width="16" height="16" alt="별" style="image-rendering:pixelated;vertical-align:middle;margin-left:2px">`;
  bar.innerHTML=`<span>남은 기회 <b>${st.chances}</b>회</span><span>판독 별 ${stars||'<span class="muted">0</span>'}</span>`;
}

function xrTick(){
  const st=xrSt;if(!st||st.done)return;
  if($('modal').hidden||!$('xrcv')){xrFinish(0);return}
  st.left--;
  const el=$('xrtime');if(el)el.textContent='남은 시간 '+Math.max(0,st.left)+'초';
  if(st.left<=0){
    const stage=st.phase===1?0:1+Math.min(2,st.stars);
    xrFinish(stage);
  }
}

function xrDraw(){
  const st=xrSt,cv=$('xrcv');if(!st||!cv)return;
  const ctx=cv.getContext('2d');if(!ctx)return;
  ctx.imageSmoothingEnabled=false;
  const cw=cv.width,ch=cv.height;
  ctx.clearRect(0,0,cw,ch);
  const lb=xrImg['lightbox.png'];
  if(lb&&lb.complete)ctx.drawImage(lb,0,0,cw,ch);
  else{ctx.fillStyle='#1c2630';ctx.fillRect(0,0,cw,ch)}
  const im=xrImg['pano_'+st.kind+'.png'];
  if(!im||!im.complete)return;
  const tw=XR_W/st.cols,th=XR_H/st.rows;
  const cellIm=xrImg['cell.png'],rotIm=xrImg['rotate.png'];

  if(st.phase===1){
    for(let i=0;i<st.tiles.length;i++){
      const t=st.tiles[i],dc=i%st.cols,dr=(i/st.cols)|0;
      const sc=t.id%st.cols,sr=(t.id/st.cols)|0;
      const dx=XR_PAD+dc*tw,dy=XR_PAD+dr*th;
      ctx.save();
      ctx.beginPath();ctx.rect(dx,dy,tw,th);ctx.clip();
      ctx.translate(dx+tw/2,dy+th/2);
      if(t.rot)ctx.rotate(t.rot*Math.PI/2);
      ctx.drawImage(im,sc*tw,sr*th,tw,th,-tw/2,-th/2,tw,th);
      ctx.restore();
      {ctx.strokeStyle='rgba(126,245,249,.7)';ctx.lineWidth=1;ctx.strokeRect(dx+.5,dy+.5,tw-1,th-1)}// cell.png는 속이 불투명한 빈 칸 그림이라 사진 위엔 선만
      if(st.rotOn&&t.rot&&rotIm&&rotIm.complete)ctx.drawImage(rotIm,dx+tw-14,dy+2,12,12);
      if(st.sel===i){ctx.strokeStyle='#ffd84d';ctx.lineWidth=2;ctx.strokeRect(dx+1,dy+1,tw-2,th-2);ctx.lineWidth=1}
    }
  }else{
    ctx.drawImage(im,XR_PAD,XR_PAD,XR_W,XR_H);
    if(st.phase===1.5){
      const sp=xrImg['stamp.png'];
      if(sp&&sp.complete)ctx.drawImage(sp,XR_PAD+XR_W/2-36,XR_PAD+XR_H/2-24,72,48);
      ctx.save();
      ctx.font='bold 16px "Do Hyeon",sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText('판독 완료',XR_PAD+XR_W/2,XR_PAD+XR_H/2);
      ctx.fillStyle='#c92a2a';ctx.fillText('판독 완료',XR_PAD+XR_W/2,XR_PAD+XR_H/2);
      ctx.restore();
    }else if(st.phase===2){
      const rg=xrImg['ring.png'];
      st.found.forEach(idx=>{
        const a=st.ans[idx];if(!a)return;
        const r=Math.max(a.r*2,14);
        if(rg&&rg.complete)ctx.drawImage(rg,XR_PAD+a.x-r,XR_PAD+a.y-r,r*2,r*2);
        else{ctx.strokeStyle='#ff4d4d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(XR_PAD+a.x,XR_PAD+a.y,r,0,Math.PI*2);ctx.stroke()}
      });
    }
  }
}

function xrTap(ev){
  const st=xrSt,cv=$('xrcv');if(!st||!cv||st.done||st.phase===1.5)return;
  const rect=cv.getBoundingClientRect();
  const px=(ev.clientX-rect.left)*(cv.width/rect.width)-XR_PAD;
  const py=(ev.clientY-rect.top)*(cv.height/rect.height)-XR_PAD;
  if(px<0||py<0||px>=XR_W||py>=XR_H)return;

  if(st.phase===1){
    const c=Math.floor(px/(XR_W/st.cols)),r=Math.floor(py/(XR_H/st.rows));
    const idx=r*st.cols+c;
    if(idx<0||idx>=st.tiles.length)return;
    sfx('tap');
    if(st.sel<0){st.sel=idx}
    else if(st.sel===idx){
      if(st.rotOn)st.tiles[idx].rot=(st.tiles[idx].rot+1)%4;
      st.sel=-1;
    }else{
      [st.tiles[st.sel],st.tiles[idx]]=[st.tiles[idx],st.tiles[st.sel]];
      st.sel=-1;
    }
    xrDraw();
    if(st.tiles.every((t,i)=>t.id===i&&t.rot===0))xrStage1Done();
  }else if(st.phase===2){
    if(st.chances<=0)return;
    let hit=-1;
    for(let i=0;i<st.ans.length;i++){
      if(st.found.includes(i))continue;
      const a=st.ans[i];
      if(Math.hypot(px-a.x,py-a.y)<=Math.max(a.r+6,11)){hit=i;break}
    }
    if(hit>=0){
      st.found.push(hit);st.stars++;sfx('coin');
    }else{
      st.chances--;sfx('miss');
    }
    xrUpdateBar();xrDraw();
    if(st.found.length>=st.ans.length||st.chances<=0){
      st.phase=2.5;
      setTimeout(()=>{if(xrSt===st&&!st.done)xrFinish(1+Math.min(2,st.stars))},650);
    }
  }
}

function xrStage1Done(){
  const st=xrSt;if(!st||st.done)return;
  st.phase=1.5;st.sel=-1;sfx('up');xrDraw();
  const tip=$('xrtip');if(tip)tip.textContent='퍼즐 완성! 잠시 뒤 문제 치아를 찾아요';
  xrLoadAns().then(d=>{
    setTimeout(()=>{
      if(xrSt!==st||st.done)return;
      const list=d&&Array.isArray(d[st.kind])?d[st.kind]:[];
      if(!list.length){xrFinish(1);return}
      st.ans=list;st.found=[];st.chances=list.length;st.phase=2;
      const tip2=$('xrtip');if(tip2)tip2.textContent='사진에서 문제 치아(충치 그림자) '+list.length+'곳을 눌러 찾아요';
      xrUpdateBar();xrDraw();
    },850);
  });
}

// 결과 및 보상 선택
function xrFinish(stage){
  const st=xrSt;if(!st||st.done)return;
  st.done=1;if(st.h){clearInterval(st.h);st.h=null}
  const hasN6=S.staff.some(s=>s.nm==='n6');
  const mul=hasN6?XRAY.n6:1;
  st.stage=stage;
  st.xp=Math.round(XRAY.xp[stage]*mul*10)/10;
  st.pay=Math.max(XRAY.pay[stage]>0?10000:0,Math.round(avgDay()/DAYK*XRAY.pay[stage]*mul/10000)*10000);// 20판 QA P5: 최소 1만원
  S.money+=st.pay;S.earned=(S.earned||0)+st.pay;
  if(stage>=1&&gemD().xr<GEM.xrDay){gemD().xr++;gemGive(GEM.xr,'방사선 판독 성공')}
  save();
  if(stage===0)sfx('miss');else sfx('up');
  xrShowResult();
}

function xrEligibleStaff(){
  return S.staff.filter(s=>!s.temp&&s.tk&&Object.keys(s.tk).some(t=>TR[t]&&skL(s,t)>0&&skL(s,t)<xpCapNow()));
}
function xrEligibleTrs(s){
  return Object.keys(s.tk||{}).filter(t=>TR[t]&&skL(s,t)>0&&skL(s,t)<xpCapNow()).sort((a,b)=>TR[a].tier-TR[b].tier);
}

function xrShowResult(){
  const st=xrSt;if(!st)return;
  const titles=['시간 초과','퍼즐 완성','판독 성공!','완벽 판독!!'];
  const hasN6=S.staff.some(s=>s.nm==='n6');
  const ss=xrEligibleStaff();
  let body=`<h2>방사선실 · ${titles[st.stage]}</h2>
  <p>보상: <b>${fmt(st.pay)}</b> (지급됨) · 진료 경험치 <b>+${st.xp}</b>${hasN6?' <small class="muted">(은솔 ×1.2 적용)</small>':''}</p>`;
  if(!ss.length){
    body+=`<p class="muted">경험치를 받을 수 있는 직원이 없어요(모두 경험 상한 Lv${xpCapNow()}).</p><div class="row">${B('xrdone','닫기')}</div>`;
  }else if(!st.sid){
    body+=`<p class="muted">경험치를 줄 직원을 고르세요.</p><div class="plist">`+
      ss.map(s=>B('xrstaff:'+s.id,`<span class="tag ${s.role}">${ROLE[s.role].n}</span> ${s.name}`,'Lv '+s.lv,false,'ghost')).join('')+
      `</div>`;
  }else{
    const s=S.staff.find(x=>x.id===st.sid);
    const ts=s?xrEligibleTrs(s):[];
    if(!s||!ts.length){st.sid=0;return xrShowResult()}
    body+=`<p><b>${s.name}</b>의 어떤 질환에 경험치 +${st.xp}을 줄까요?</p><div class="plist">`+
      ts.map(t=>{const sl=skL(s,t),cur=Math.floor((s.tx&&s.tx[t])||0),need=SKL.xpNeed*sl;
        return B('xrtr:'+s.id+':'+t,`${TR[t].n} Lv${sl}`,`경험치 ${cur}/${need}`,false,'ghost')}).join('')+
      `</div><div class="row">${B('xrback','다른 직원 고르기','',false,'alt')}</div>`;
  }
  modal(body);
}

function xrGiveXp(sid,t){
  const st=xrSt;if(!st)return;
  const s=S.staff.find(x=>x.id===sid);
  if(!s||!TR[t])return;
  const sl0=skL(s,t);
  if(sl0>0&&sl0<xpCapNow()){
    s.tx=s.tx||{};
    s.tx[t]=(s.tx[t]||0)+st.xp;
    while(skL(s,t)<xpCapNow()&&s.tx[t]>=SKL.xpNeed*skL(s,t)){
      s.tx[t]-=SKL.xpNeed*skL(s,t);
      s.tk[t]=skL(s,t)+1;
      toast(s.name+' '+TR[t].n+' 스킬 Lv'+s.tk[t]+'로 올랐어요');
    }
    if(skL(s,t)>=xpCapNow())s.tx[t]=0;
    else toast(s.name+' '+TR[t].n+' 경험치 +'+st.xp);
  }
  xrSt=null;closeModal();save();exRender(1);
}

function xrAct(k,n,w){
  if(k==='xrclose'){xrFinish(0);return}
  if(k==='xrstaff'){if(xrSt){xrSt.sid=n;xrShowResult()}return}
  if(k==='xrback'){if(xrSt){xrSt.sid=0;xrShowResult()}return}
  if(k==='xrtr'){xrGiveXp(n,w);return}
  if(k==='xrdone'){xrSt=null;closeModal();exRender(1);return}
}
