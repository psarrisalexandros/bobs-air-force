// These are focused state-transition tests, independent of the full campaign runs.
let checks=0,errors=0;
function check(v,label){checks++;if(!v)errors++;sayLog(v?'ok':'FAIL',checks,label)}
function launchAt(n,id='bi',md='story'){
 fresh();S.tut=true;S.level=n;S.cleared=n-1;S.plane=id;if(id!=='bi')S.planes.push(id);
 startLevel({L:n,md});
}
let restored,receipt,video;
fresh();S.tut=true;window.BobBridge={
 restore(cb){restored=cb},purchase(k,cb){receipt=cb},rewarded(k,cb){video=cb}
};
store();act('restore');act('menu');act('fly');const prior=G;
restored(['doubler','noads','starter']);
check(mode==='play'&&G===prior&&!hud.hidden,'a late restore leaves the pilot in flight');
check(S.noads&&S.dbl&&!S.starter&&S.coins===0,'restoring non-consumable rights grants no coins');
fresh();S.tut=true;store();purchase('starter');act('fly');receipt(true);receipt(true);
check(mode==='play'&&S.coins===5000,'a late purchase stays in flight and pays once');
launchAt(2);G.spawned=G.killed=10;G.ms.done=true;levelClear();
const basePay=LAST.coins,wallet=S.coins;
act('dbl');video(true);video(true);act('dbl');
check(S.coins===wallet+basePay,'one video payment for one flight');
check(S.log.at(-1).score===basePay*2,'result and archive agree on doubled pay');
check(JSON.parse(saved[DB]).log.at(-1).score===basePay*2,'doubled archive entry survives reload');
launchAt(3);G.spawned=G.killed=4;levelClear();const refused=S.coins;act('dbl');video(false);video(true);
check(S.coins===refused,'cancelled reward cannot become a success');
act('dbl');video(true);check(S.coins===refused+LAST.coins,'a separate new video can pay');
launchAt(5);G.dead=.001;G.deaths=1;G.hp=0;afterDeath();act('revive');act('nodeath');video(true);
check(G.logged&&G.hp===0&&mode==='over'&&S.tries===2,'revive refused before delayed video callback');
delete window.BobBridge;
if(typeof autoInterval==='function'){
 launchAt(30);check(autoInterval()===.07,'early campaign keeps previous AUTO timing');
 launchAt(31);const start=autoInterval();launchAt(60);
 check(start>.07&&autoInterval()>start&&autoInterval()<=.31,'progressive late-game AUTO timing');
 launchAt(51,'f22','replay');check(autoInterval()>.07,'replay matches campaign');
 for(const m of ['daily','weekly','endless']){launchAt(55,'f22',m);check(autoInterval()===.07&&combatTier()===0&&plane().id==='f22',m+' unchanged reaction')}
 launchAt(59,'sr');check(G.nogun&&autoInterval()===.07,'photography retains default timing');
 check(Math.abs(photoRadius()-40.8)<.001,'Blackbyrd wider camera');G.rolledAt=G.t;
 check(Math.abs(photoRadius()-45.9)<.001,'Blackbyrd roll bonus');G.t+=3;
 check(Math.abs(photoRadius()-40.8)<.001,'Blackbyrd bonus expires');
 launchAt(45,'f117');check(trackingFactor(plane())===.25,'Night Triangle homing resistance');
 G.md='weekly';check(trackingFactor(plane())===.5,'Weekly tracking unchanged');
 launchAt(41,'star');S.up.elec=2;G.elT=0;G.tk=1;G.spT=10;
 spawn('grunt',G.px,G.py-190,{ft:10});let e=G.en[0];update(1/60);
 check(e.hp<e.max&&G.arcs.length>0,'Star Bobfighter can arc across 190 units');
 launchAt(55,'f22');G.ap={tx:40,ty:400,t:.3};inp.keys.ArrowRight=true;
 const x=G.px;update(1/60);check(!G.ap&&G.px>x&&!G.auto,'direct manual override cancels the last plan');
 delete inp.keys.ArrowRight;update(1/60);check(G.auto&&G.ap&&G.ap.t>0,'release computes a fresh route');
}
if(typeof escortPercent==='function'){
 check(escortPercent({hp:97.1,max:100})===98&&escortPercent({hp:-1,max:100})===0,'escort health at both HUD positions');
 launchAt(60,'ufo');G.spawned=G.killed=1;G.ms.done=true;levelClear();
 check(S.won&&S.cleared===60&&S.level===60&&ui.innerHTML.includes('Epilogue'),'campaign ends correctly at 60');
 const restoredPilot=decodeSave(saveCode());
 check(restoredPilot.won&&restoredPilot.cleared===60&&restoredPilot.level===60,'completed pilot survives transfer');
 act('next');act('skipcomic');check(ui.innerHTML.includes('Endless patrol'),'epilogue leads to the archive and Endless');
 act('menu');act('fly');check(G.md==='replay'&&G.L===60,'post-campaign Fly replays the Moon');
}
sayLog('TOTAL',checks,'FAILURES',errors);
if(errors)throw Error('Review checks failed: '+errors)
