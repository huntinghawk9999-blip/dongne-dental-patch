// 저장
// ---------- 저장 ----------
let dirty=true,cloud=null,cloudBusy=false,cloudAt=0;
function save(){S.savedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}dirty=true}
async function cloudSave(force){
  if(!cloud||cloudBusy||!dirty)return;if(!force&&Date.now()-cloudAt<30000)return;
  cloudBusy=true;dirty=false;cloudAt=Date.now();
  try{await cloud.set({json:JSON.stringify(S),savedAt:S.savedAt})}catch(e){dirty=true}
  cloudBusy=false;
}
async function cloudInit(){
  try{
    if(!window.claude||!claude.use)return;
    const db=await claude.use('db'),user=await claude.use('user');if(!db||!user)return;
    const id=await user.id();if(!id)return;
    const ref=db.doc('data/users/'+id+'/save');const snap=await ref.get();
    if(snap.exists&&!(snap.metadata&&snap.metadata.fromCache)){
      const d=snap.data();
      if(d&&d.savedAt>S.savedAt+5000){const n=migrate(JSON.parse(d.json));if(n){S=n;closeModal();settle(Date.now()-S.savedAt);save();toast('다른 기기에서 하던 기록을 불러왔어요')}}
    }
    cloud=ref;cloudSave(true);
  }catch(e){}
}
