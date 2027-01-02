// Run against the final HTML in an isolated mock document. This file is never in the app.
let nPassed=0;
function verify(v,msg){if(!v)throw Error('FAILED '+msg);sayLog('ok',++nPassed,msg)}
function story(l=1){fresh();S.level=l;S.cleared=l-1;S.tut=true;act('fly');settle()}
function allDown(){G.spawned=10;G.killed=10}
function crash(){G.inv=0;G.dr=[];G.tmp.shield=0;damage(9999);afterDeath();act('nodeath')}
function readyMenu(){fresh();act('menu')}
readyMenu();
for(let a of ['menu','missions','hangar','planes','upg','crew','trophies','more','settings','controls','savescr','archive','store']){
 act(a);pvFn?.(1);verify(ui.innerHTML.includes('<button')&&!ui.innerHTML.includes('undefined'),a+' screen')
}
for(const [k]of CREWT){act({ct:k});pvFn?.(1);verify(SCR==='crew',k+' tab')}
for(const [k]of CATS){act({c:k});pvFn?.(1);verify(SCR==='upg',k+' upgrades')}
for(const k of ['finger','float','fixed']){
 story();S.ctrl=k;placeJoy();step(60);
 const x=k==='fixed'?84:106,y=k==='fixed'?H-110:440;
 fire('cv','pointerdown',{clientX:x,clientY:y});fire('cv','pointermove',{clientX:x+50,clientY:y});step(4);verify(!G.auto,k+' takes over');
 fire('win','pointerup');step(4);verify(G.auto,k+' releases');
 fire('cv','pointerdown',{clientX:x,clientY:y});fire('win','pointercancel');step(3);verify(G.auto,k+' cancel')
}
story();step(100);fire('win','keydown',{key:'ArrowRight'});step(2);verify(!G.auto,'arrow override');fire('win','keyup',{key:'ArrowRight'});step(1);verify(G.auto,'keyboard release');
fire('win','blur');const t0=G.t;step(100);verify(mode==='pause'&&G.t===t0,'background pause');
act('resume');step(120);useBomb();verify(G.bombCd===0&&G.t===t0,'countdown blocks input');step(80);verify(G.t>t0,'resume after countdown');
useBomb();useBomb();verify(G.bombCd===20&&S.st.bombs===1,'bomb charged once');
let calls=0;later(()=>calls++,100);pauseFlight();act('quit');act('fly');settle();step(20);verify(!calls,'no stray callbacks');
for(const l of [14,19,44,49])for(const sequence of ['bridge','engine','same','pass','stationary']){
 story(l);const m=G.ms,e=G.en.find(x=>x.mb),tr=G.tr,engine=G.en.find(x=>x.k==='loco');
 if(!e||!engine||m.k!=='bridge')throw Error('Bridge setup '+l);
 if(sequence==='pass'){tr.wy=m.wb-1;missionStep(1/60);hurt(e,1e9)}
 if(sequence==='engine'||sequence==='stationary'){hurt(engine,1e9);missionStep(1/60);if(sequence==='stationary')G.t=m.deadline+.1;else hurt(e,1e9)}
 if(sequence==='bridge'){hurt(e,1e9);tr.wy=m.wb+3}
 if(sequence==='same'){tr.wy=m.wb;hurt(e,1e9);hurt(engine,1e9)}
 missionStep(1/60);missionStep(1/60);
 let win=!['pass','stationary'].includes(sequence);
 verify(!!m.done===win&&!!m.fail!==win&&(!win||S.st.bridges===1),l+' bridge '+sequence)
}
for(const route of ['retry','hangar','reload']){
 story(2);crash();
 if(route==='reload'){S=initial();bootPilot();act('fly')}else{act(route);if(route==='hangar')act('fly')}
 allDown();levelClear();verify(LAST.coins===173&&starsOf(2)===1,'crash penalty '+route)
}
story(9);S.coins=875;for(let i=0;i<3;i++){crash();if(i<2)act('retry')}
verify(S.level===6&&S.tries===3&&S.coins===875,'three losses restart region');
story(7);act({lv:'2'});crash();act('retry');verify(S.level===7&&S.tries===3&&G.md==='replay'&&G.L===2,'replay isolation');
for(const dbl of [false,true]){
 story();S.dbl=dbl;G.cb=100;allDown();levelClear();
 verify(LAST.coins===(dbl?714:357),'story pay · doubler '+dbl);
 let old=S.coins;levelClear();verify(S.coins===old,'no repeated payout '+dbl);
 act('dbl');act('dbl');verify(S.coins===old+(dbl?0:357),'no x4 '+dbl);
 fresh();S.won=true;S.dbl=dbl;act('endless');BG.dist=G.d0+1000;G.cb=15;endlessOver();verify(LAST.coins===(dbl?830:415),'patrol pay · doubler '+dbl)
}
fresh();S.coins=1500;act('daily');pauseFlight();act('quit');act({c:UP.drone.cat});act({u:'drone'});act('buyu');
verify(!OV&&plane().id==='bi'&&!S.up.drone&&S.coins===1500,'daily gear isolated');
act('daily');crash();verify(!OV&&S.tries===3,'daily loss clears overrides');act('retry');verify(G.md==='daily'&&OV,'retry daily');G.ms.done=false;G.spawned=100;G.killed=0;levelClear();verify(!OV&&S.daily!==today(),'missed daily unpaid');
for(let i=0;i<2;i++){act('daily');G.ms.done=true;allDown();levelClear();verify(S.daily===today()&&ui.innerHTML.includes(i?'already claimed':'+ '+dailySpec().reward),'daily objective '+i)}
for(let i=0;i<2;i++){act('weekly');G.phase='boss';makeBoss();verify(!G.bossObj.ops&&!OV&&plane().id===S.plane,'weekly stock mechanics '+i);G.bt=26-i;missionWin();allDown();levelClear();verify(S.wk.best===26-i&&ui.innerHTML.includes('Weekly reward')===(i===0),'weekly reward once '+i)}
fresh();S.level=18;S.coins=346;S.dbl=S.noads=S.starter=true;S.planes.push('ww');S.plane='ww';S.up.gun=3;
let code=saveCode();fresh();let imported=decodeSave(code);
verify(imported.level===18&&imported.plane==='ww'&&imported.coins===346&&imported.up.gun===3&&!imported.starter&&!imported.dbl&&!imported.noads,'transfer separates rights');
$('svl').value=code;act('svload');verify(pendingSave&&S.level===1,'preview before replace');act('acceptSave');verify(S.level===18,'replace on confirmation');
let before=JSON.stringify(S);$('svl').value='not-a-code!';act('svload');verify(!pendingSave&&JSON.stringify(S)===before,'reject invalid save');
S.dbl=S.noads=S.starter=true;act('reset');act('settings');act('erase');verify(S.coins===346,'cancel reset');act('reset');act('erase');verify(!S.coins&&S.dbl&&S.noads&&S.starter,'reset keeps permanent rights');
act('backup');act('acceptSave');verify(S.level===18&&S.coins===346&&S.dbl,'restore backup');
const oldSave=JSON.stringify({...initial(),level:15,cleared:undefined,version:undefined,coins:99});
delete saved[DB];delete saved[RECEIPT];saved[previousKey]=oldSave;bootPilot();
verify(S.level===15&&S.cleared===14&&S.coins===99&&saved[DB+'-backup']===oldSave,'v1 migration + backup');
let realStore=localStorage.setItem;localStorage.setItem=()=>{throw Error('storage disabled')};verify(!save()&&storageProblem,'storage warning');localStorage.setItem=realStore;
fresh();window.BobBridge={purchase(k,ok){ok(true);ok(true)},restore(done){done(['noads','doubler','starter'])}};purchase('starter');purchase('starter');verify(S.coins===5000&&S.starter,'starter paid once via mock');restoreRights();verify(S.noads&&S.dbl&&S.coins===5000,'mock restore');
window.BobBridge={purchase(k,ok){ok(false)}};fresh();purchase('starter');verify(S.coins===0,'cancel mocked purchase');
let finish;window.BobBridge={rewarded(kind,cb){finish=cb}};story();allDown();levelClear();act('dbl');let cash=S.coins;act('next');finish(true);verify(S.coins===cash,'late video callback');delete window.BobBridge;
story(3);G.fr.hp=G.fr.max*.6;missionWin();verify(secondMedal(G.ms,0),'escort threshold 60%');
story(32);G.t=7;missionStep(0);verify(G.ms.tot===8,'two convoys');G.ms.done=true;G.ms.double=true;verify(secondMedal(G.ms,0),'double interception medal');
story(6);G.ms.done=true;allDown();S.stars[6]=2;levelClear();verify(starsOf(6)===3,'merge medals');
story(5);G.phase='boss';makeBoss();const a=G.bossObj;a.y=130;a.in=true;S.auto=false;G.px=a.x+a.pts[a.act].x;for(let i=0;i<40;i++)flightClock(1/60);verify(G.focus>0&&shotSpread()<.02,'manual focus');
for(const l of [22,52]){fresh();fill();S.level=l;act('fly');settle();G.inv=999;
 let sec=0,first=false,second=false,hid=false,accessible=true;
 while(mode==='play'&&sec<115){step(10);sec+=1/6;for(const e of G.en)if(e.mc){if(e.hid){hid=true;const hp=e.hp;hurt(e,1000);if(e.hp!==hp)accessible=false}else if(e.y>0){if(e.group===1)first=true;else second=true}}}
 verify(hid&&accessible&&first&&second&&mode==='over'&&G.ms.tot===12&&G.ms.felled+G.ms.esc===12,'tunnel exposure and accounting '+l)}
for(const l of [4,9,24,29,34,39,54,59]){story(l);G.inv=999;S.auto=false;G.py=65;G.px=20;let at=0;for(let j=0;j<125*60&&mode==='play';j++){step(1);if(G.ms.exit&&!at)at=G.runClock}
 verify(mode==='over'&&at&&Math.abs(G.runClock-at-6)<.08,'last photo deadline '+l)}
fresh();fill();S.won=true;act('endless');settle();G.inv=999;
for(let i=1;i<=3;i++){
 let s=G.runClock,mini=false;while(mode==='play'&&G.runClock-s<170){step(10);if(G.bossObj)mini=true}
 verify(mode==='leg'&&G.runClock-s>=89.99&&mini===(i===3),'patrol sector '+i);
 const km=distanceKm();act(i===2?'patch':'salvo');settle();G.inv=999;verify(Math.abs(km-distanceKm())<2&&G.leg===i+1,'continue sector '+i)
}
fresh();S.coins=1e6;
for(const p of PLANES){
 act({p:p.id});if(p.id!=='bi')act('buyp');
 for(const k in p.caps){
  act({c:UP[k].cat});act({u:k});
  for(let tries=0;S.up[k]<p.caps[k]&&tries<9;tries++){let n=S.up[k];if(curShow===n)act({vl:'1'});act('buyu')}
 }
 verify(plane().id===p.id&&Object.keys(p.caps).every(k=>lvl(k)===p.caps[k]),'equipment limits '+p.id)
}
act({p:'bi'});act('usep');act('fly');verify(lvl('drone')===0&&S.up.drone>0&&!pickupOptions().includes('laser'),'switch aircraft caps');
sayLog('PASS',nPassed)
