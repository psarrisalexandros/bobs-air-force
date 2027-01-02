// Shield bar, longer sorties and automatic graphics. GAME=<html> node check.cjs longer.js
{
let n=0;const ok=(v,t)=>{if(!v)throw Error('FAILED '+t);n++;sayLog('ok',n,t)};
const fly=(L,o={})=>{fresh();fill();S.level=L;act('fly');settle();G.count=0;G.inv=999;Object.assign(S,o)};
// shield: one third for each pickup, one third less with every hit, then the hull
fly(6);S.auto=false;
for(const n of [1,2,3,3]){G.en=[];G.eb=[];G.pk=[{x:G.px,y:G.py,t:0,k:'shield'}];step(1);ok(G.tmp.shield===n&&G.pickup[0]==='SHIELD · '+n+'/3'+(n===3?' MAX':''),'pickup '+n)}
ok(!pickupOptions().includes('shield'),'a full shield drops no more');
const cells=()=>{let r=[];const f=rectHUD;rectHUD=(x,y,w,h,c)=>r.push(c);G.lostShield=null;shieldBar(0,0,96,5);rectHUD=f;return r.filter(c=>c===SHIELD_BLUE).length};
ok(cells()===3,'bar full');G.inv=0;const hp=G.hp;
for(const left of [2,1,0]){damage(10);ok(G.tmp.shield===left&&G.hp===hp&&G.pickup[0]===(left?'SHIELD '+left+'/3':'SHIELD GONE')&&cells()===left,'shield '+left);G.inv=0}
G.dr=[];damage(10);ok(G.hp<hp,'hull after the shield');
// first missions stay short, later ones have a third convoy column and formations
ok([1,2,3].map(sortieLength).join()==='40,43,43','missions 1-3 untouched');
for(const L of [7,12]){fly(L);let s=0;while(mode==='play'&&s<120){step(30);s+=.5;}const seen=Object.keys(G.flag).filter(k=>/^raid/.test(k));ok(G.ms.tot===12&&seen.length>=2&&s>70&&s<100,'mission '+L+' three columns '+G.ms.tot+', formations '+seen+', '+s+' s')}
fly(2);G.t=30;ok(!thirdColumn()&&convoySize()===8,'mission 2 keeps two columns');
// graphics: up to the maximum, down only if it helps, never against a choice
const run=(fps,sec=14)=>{mode='play';for(let i=0;i<sec*60;i++)fpsWatch(1/(typeof fps==='function'?fps():fps))};
const begin=q=>{fresh();Object.assign(S,q);QM.off=false;S.level=6;act('fly');settle();G.count=0;startGraphics();qualityReset()};
begin({});ok(S.q==='max'&&autoGraphics(),'starts at maximum');run(60);ok(S.q==='max','stays at maximum when smooth');
begin({});run(()=>({max:28,high:40,med:58,low:60})[S.q]);ok(S.q==='med'&&S.qa.fail[3]===1,'finds the level that is smooth');
begin({});run(30,30);ok(S.q==='max'&&QM.off,'battery saver does not lower the graphics');
begin({});run(()=>({max:30,high:45,med:45,low:45})[S.q],30);ok(S.q==='high','keeps the last step that helped');
begin({});run(()=>({max:3,high:5,med:20,low:60})[S.q],60);ok(S.q==='low','leaves a level that crawls');
begin({q:'low'});run(60);ok(S.q==='low'&&!autoGraphics(),'an old choice stays');
begin({q:'med'});ok(S.q==='max','the old default becomes automatic');
S.qa={lv:1,fail:[0,0,1,1],day:'2000-1-1'};startGraphics();ok(S.q==='high','another day, another try');
S.qa={lv:1,fail:[0,0,3,3],day:'2000-1-1'};startGraphics();ok(S.q==='med','after three tries it stays');
S.qm='auto';const seq=[];for(let i=0;i<5;i++){nextQuality();seq.push(qualityLabel())}ok(seq.join()==='low,medium,high,maximum,auto (maximum)','settings cycle');
const back=cleanPilot(JSON.parse(JSON.stringify(S)),{});ok(back.q==='max'&&back.qm==='auto'&&back.qa.lv===3,'saved with the pilot');
sayLog('PASS',n)
}
