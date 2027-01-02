// Saved progress and purchase entitlements have different lifetimes.
const DB='bobsAirForce2', RECEIPT=DB+'-owned', previousKey='bobsAirForce1', initial=()=>JSON.parse(JSON.stringify(DEF));
let S=initial(), pendingSave=null, storageProblem=false;
function purchases(p=S){return {dbl:!!p.dbl,noads:!!p.noads,starter:!!p.starter}}
function cleanPilot(raw,paid){
 const known=v=>PLANES.some(p=>p.id===v);
 if(!raw||!Number.isInteger(raw.level)||raw.level<1||raw.level>60||!Array.isArray(raw.planes)||!raw.up||!raw.planes.includes(raw.plane)||!known(raw.plane)||raw.version>2)throw Error('Pilot');
 const s=initial(),num=(x,lo=0,hi=999999999)=>Number.isFinite(x)?Math.max(lo,Math.min(hi,Math.floor(x))):lo;
 for(const k of Object.keys(s))if(typeof s[k]==='boolean'&&typeof raw[k]==='boolean')s[k]=raw[k];
 s.betsy=num(raw.betsy,0,31);if(raw.tut===1)s.tut=true;
 for(const [id,pic] of Object.entries(raw.album||{})){
  if(typeof pic==='string'&&pic.length<24000&&/^(4|9|24|29|34|39|54|59)-[012]$/.test(id)&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(pic))s.album[id]=pic
 }
 s.autoTip=raw.autoTip?1:0;s.level=raw.level;s.plane=raw.plane;s.planes=[...new Set(['bi',...raw.planes.filter(known)])];s.coins=num(raw.coins);s.tries=num(raw.tries??3,1,3);
 s.cleared=num(raw.cleared??(s.won?60:s.level-1),0,60);s.ace=num(raw.ace,0,7);s.best=num(raw.best);s.paint=num(raw.paint,0,7);
 for(const k in s.up)s.up[k]=num(raw.up[k],s.up[k],UP[k].lv.length);
 for(const k in s.sk)s.sk[k]=num(raw.sk?.[k],0,5);
 for(const k of ['co','wm']){let n=num(raw[k]?.lv,0,k==='co'?5:4);s[k]={lv:n,own:n?1:0}}
 if(s.planes.includes(raw.wm?.pl))s.wm.pl=raw.wm.pl;
 for(const k of ['stars','loss','captures','ach','st','flown','rk'])for(const [id,v]of Object.entries(raw[k]||{})){
  if(!/^[a-zA-Z0-9]{1,24}$/.test(id)||id in Object.prototype)continue;
  if(['stars','loss','captures'].includes(k)&&!(+id>=1&&+id<=60))continue;
  if(k==='rk'){if(Number.isFinite(v))s.rk[id]=Math.min(1,Math.max(0,v))}else s[k][id]=num(v,0,k==='stars'||k==='captures'?7:99999999)
 }
 for(const [k,v]of Object.entries({ctrl:['finger','float','fixed'],q:['low','med','high','max'],qm:['auto','set'],chat:['off','less','normal'],bombType:['cluster','bomb'],side:[1,-1],offset:[35,55,80]}))if(v.includes(raw[k]))s[k]=raw[k];
 if(raw.qa&&Array.isArray(raw.qa.fail))s.qa={lv:num(raw.qa.lv,0,3),fail:[0,1,2,3].map(i=>num(raw.qa.fail[i],0,9)),day:String(raw.qa.day||'').slice(0,10)};
 if(/^\d{4}-\d\d?-\d\d?$/.test(raw.daily))s.daily=raw.daily;
 s.wk={id:num(raw.wk?.id),best:Number.isFinite(raw.wk?.best)?raw.wk.best:0,done:num(raw.wk?.done,0,1)};
 if(Object.hasOwn(UP,raw.deal?.k)&&[20,25,30].includes(raw.deal.pct))s.deal={k:raw.deal.k,n:num(raw.deal.n,1,3),pct:raw.deal.pct};
 if(Array.isArray(raw.log))s.log=raw.log.slice(-180).filter(t=>t&&known(t.p)).map(t=>({p:t.p,l:num(t.l,1,60),t:num(t.t),manual:num(t.manual),prompt:num(t.prompt),choice:String(t.choice||'').replace(/[^a-z]/gi,'').slice(0,12),ok:!!t.ok,goal:!!t.goal,why:num(t.why,0,6),stars:num(t.stars,0,3),score:num(t.score),via:num(t.via,0,4),kit:String(t.kit||'').replace(/[^\d.]/g,'').slice(0,20)}));
 for(let k of ['crew','missions','hangar'])if(typeof raw.seen?.[k]==='string')s.seen[k]=raw.seen[k].slice(0,150);
 return Object.assign(s,paid)
}
function save(){
 try{localStorage.setItem(DB,JSON.stringify(S));storageProblem=false;return true}
 catch(e){storageProblem=true;return false}
}
function saveRights(){try{localStorage.setItem(RECEIPT,JSON.stringify(purchases()))}catch{storageProblem=true}}
function bootPilot(){
 try{
  const cur=localStorage.getItem(DB),old=localStorage.getItem(previousKey),paid=localStorage.getItem(RECEIPT);
  if(cur||old){
   const data=JSON.parse(cur||old);S=cleanPilot(data,purchases(paid?JSON.parse(paid):data));
   if(!cur){localStorage.setItem(DB+'-backup',old);saveRights();save()}
  }else if(paid)Object.assign(S,purchases(JSON.parse(paid)))
 }catch{storageProblem=true}
}
function saveCode(){const {noads,dbl,starter,album,...portable}=S;return btoa(unescape(encodeURIComponent(JSON.stringify(portable))))}
function decodeSave(t){if(!t||t.length>300000)throw Error();return cleanPilot(JSON.parse(decodeURIComponent(escape(atob(t.trim())))),purchases())}
function replacePilot(next){
 const old=S;
 try{localStorage.setItem(DB+'-backup',JSON.stringify(S))}catch{storageProblem=true;toast('Could not back up your pilot. Nothing changed.');return false}
 S=Object.assign(next,purchases(old),{q:old.q,qm:old.qm,qa:old.qa}); /* graphics belong to the device, not to the pilot */if(!save()){S=old;toast('Could not save your pilot. Nothing changed.');return false}
 saveRights();OV=null;G=null;pendingSave=null;selPlane=null;carryDeaths=0;menu();return true
}
function rewarded(kind,ok){
 const pilot=S,run=G,receipt=LAST;let called=false;
 const done=v=>{if(called)return;called=true;if(v&&G===run&&pilot===S&&LAST===receipt)ok()};
 try{if(S.noads||!window.BobBridge?.rewarded)done(true);else window.BobBridge.rewarded(kind,done)}catch{if(!called){called=true;toast('No video available. Try again later.')}}
}
function grant(k){if(k==='noads')S.noads=true;else if(k==='doubler')S.dbl=true;else if(k==='starter'&&!S.starter){S.coins+=5000;S.starter=true}else return;save();saveRights()}
// A native sheet may resolve after the player has left the store.
function refreshStore(){if(mode==='shop'&&SCR==='store')store()}
function purchase(k){
 const B=window.BobBridge;if(!B?.purchase)return toast('Offline edition. No payment made.');
 let used=false;try{B.purchase(k,ok=>{if(used)return;used=true;if(ok)grant(k);refreshStore();toast(ok?'Purchase complete.':'Purchase cancelled.')})}catch{toast('Store unavailable. Check your account before retrying.')}
}
function restoreRights(){
 const B=window.BobBridge;if(!B?.restore)return toast('Store restoration needs a connected store build.');
 try{B.restore(items=>{if(!Array.isArray(items))return toast('No purchases restored.');for(const k of items)if(k==='doubler'||k==='noads')grant(k);refreshStore();toast('Store check complete.')})}catch{toast('Could not reach the store.')}
}

