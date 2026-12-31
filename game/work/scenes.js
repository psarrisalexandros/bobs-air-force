const qInfo=document.getElementById('report');const qBench=document.createElement('div');
qBench.style='position:fixed;bottom:0;left:0;z-index:10001;background:#031528e8;color:white;max-width:100%;font-size:13px';
document.body.appendChild(qBench);
const frameQA=()=>new Promise(r=>requestAnimationFrame(r));
async function runQA(){
let n=0,stages=[],fails=[];
function showQA(txt){qBench.textContent=txt+' · '+n+' checks · '+fails.join(', ')}
async function trial(name,fn){try{showQA(name);await fn();await frameQA();await frameQA();if(qInfo.textContent.includes('ERROR'))throw Error(qInfo.textContent);n++}catch(e){fails.push(name+' '+e.message);throw e}}
try{
if(!LIVE3)throw Error('Missing WebGL');
await trial('Home',()=>menu());
await trial('Hangar',()=>hangar());
for(let j=0;j<12;j++)await trial('Comic '+j,()=>comic(j,true));
await trial('Flight archive',()=>archive());
await trial('Pilot controls',()=>controls());
await trial('Settings',()=>settings());
for(const p of PLANES)await trial('Aircraft '+p.id,()=>{selPlane=p.id;planes()});
for(const k of Object.keys(UP))for(let i=1;i<=UP[k].lv.length;i++)await trial(k+' '+i,()=>{selUp=k;cat=UP[k].cat;viewKey=k;viewLv=i;upg()});
for(const c of CREWT)await trial(c[0],()=>{crewTab=c[0];crew()});
S.planes=PLANES.map(z=>z.id);S.plane='ufo';S.up={...plane().caps};S.sk=Object.fromEntries(Object.keys(S.sk).map(k=>[k,5]));S.wm={own:1,lv:4};S.co={own:1,lv:5};S.tut=true;
for(let i=5;i<=60;i+=5)await trial('Boss '+i,async()=>{
  S.level=i;startLevel();let c=0;
  while(!BG.ready&&++c<900)await frameQA();
  if(!BG.ready)throw Error('No background');
  G.phase='boss';G.en=[];G.tk=1;makeBoss();G.bossObj.y=130;G.bossObj.in=true;G.bossObj.t=5;G.inv=60;
  for(let f=0;f<12;f++)await frameQA();
  if($('gl').style.visibility!=='visible')throw Error('Canvas not visible');
  let b=G.bossObj;stages.push(i+' '+b.kind);for(let z=0;z<3&&G.bossObj;z++){G.bossObj.age+=15;bossHit(100000)}
  for(let f=0;f<15;f++)await frameQA();
  mode='menu';menu();await frameQA();
});
for(let i=1;i<=60;i++){if(i%5===0)continue;await trial('Flight '+i,async()=>{S.level=i;startLevel();let c=0;while(!BG.ready&&++c<900)await frameQA();if(!BG.ready)throw Error('World not ready');G.inv=400;G.tk=1;for(let t=0;t<22;t++){for(let j=0;j<30&&mode==='play';j++)update(1/30);if([6,11,16,21].includes(t))await frameQA()}if(mode==='play'&&$('gl').style.visibility!=='visible')throw Error('Canvas not visible');menu()})}
await trial('Photo strip',async()=>{
 S.level=4;startLevel();let at=0;while(!BG.ready&&++at<900)await frameQA();G.tk=1;G.inv=999;
 const q=G.ms.pts[0];q.wy=BG.dist+H-G.py;q.wx=220+G.px-W/2-G.gx;missionStep(.001);await frameQA();await frameQA();
 if(!q.shot||q.shot.length<1500||!S.album['4-0'])throw Error('Missing camera frame');
 menu()
});
showQA('Pass '+stages.join(' / '));
}catch(err){showQA('Failed '+err.message)}
}
runQA();
