// Briefs are shown in the hangar, on the mission map and after a missed objective.
const BRIEF=[
'Clear 70% • drag to take over','Stop both waves • 8 boats','Protect the left wing first','Three photos • six seconds to fly home','Break all five glowing targets',
'Follow the Baron’s trail','Beat the storm through the narrows','Break the generator to cut the light','Harbour, floatplane, flight deck','Pick the lift or the tower',
'Blind the airfield radar','Detonate the ammo near the bend','Silence the gun before the storm','Hit the marked bridge before the train','Break the tracks and dodge the dust',
'Trace the shadow beneath the trees','Follow the marked trucks through fog','Switch sides to stop the helicopters','Drop the bridge while the train runs','Find the gap between bomb strikes',
'Choose the radar or the supply plane','Watch the tunnel signal','Follow the cable lights','Two silos and a rocket launch','Watch for falling wreckage',
'Chase the Baron through first contact','Follow headlights, ignore the bikes','Share a repair with the bomber','Identify the alien wreckage','Strike the smoking trail',
'Take out both shield drones','Two columns meet at the buoy','Silence the scout before its flare','Wait for the submarine to surface','Break a mirror to open a lane',
'Only the real Baron leaves a shadow','Hit speedboats next to their cargo','Clear a path between lightning strikes','Find the flying carrier by its shadow','Bank the deck towards the broken engine',
'Cut the repair link','Stop the pairs before the fields','Hold formation for two seconds','Read the marked rail junction','Cracked eggs burst. Stripes roll.',
'Light up the hidden gun','Divert the convoy via the relay','Destroy the jammer for early warnings','Eliminate the escorts before the bridge','Roll out of the tractor beam',
'Discharge the tower into the drones','Follow the lead flare','Catch the turn over the cable car','Three photos, then leave the valley','Cut both cables and avoid the gondola',
'Recover the transmitter from the Baron','Knock debris into the column','Save the bomber and its transmitter','Craters, escape route, meteor path','Return the Moon to its rightful owner'
];
const PHOTO_TARGETS={4:['Buoy','Trawler','Lighthouse'],9:['Pier','Floatplane','Flight deck'],24:['Silo A','Silo B','Launch'],29:['Outpost','Radar','Alien panel'],34:['Periscope','Wake','Submarine'],39:['Port engine','Starboard','Shadow'],54:['Peak','Relay','Antenna'],59:['Craters','Safe lane','Meteors']};
const STORY=['Gus finds a transmitter in the wreck. It is still asking for tea.','Prudence tracks the signal inland. The Baron has our transmitter.','The radio is speaking fluent tractor.','A secret photograph points to the mountains.','The launch site is hidden beyond the dunes.','That third photo looks suspiciously like a spacecraft.','The buoys are blinking back.','Prudence has a photograph of the flight deck. From below.','Gus has found an egg with a serial number.','The signal is coming from above the peaks.','One last chase. The Baron has run out of excuses.','Bob rolls home in Rusty Betsy. Gus asks where the expensive one went. “Do we put it back?”'];
function missionStart(){
 originalMission();
 const m=G.ms,L=G.L;
 Object.assign(G,{manual:0,runClock:0,queue:G.queue||[],flag:{},events:[],warnings:0,comboCash:0,shotsReady:false,kick:0,focus:0,aligned:0,bonusSec:0,baronPay:0,med:0});
 if(G.md==='weekly'||G.md==='endless')return;
 if(m.k==='recon'){
  m.pts.forEach((q,j)=>{q.label=PHOTO_TARGETS[L]?.[j]||'Photo';q.wx=220+([0,-99,100][j])*(L===4?1:(L%3===0?-1:1));q.wy=BG.dist+H+240+j*(longSortie(L)?980:420)});
 }
 if(m.k==='escort'){G.fr.max*=(L===3?1.95:L===13?1.45:1)*(longSortie(L)?2.1:1);G.fr.hp=G.fr.max}
 if(m.k==='bridge'){m.axles=0;m.guard=0;m.hitAt=0;m.deadline=(m.wb-BG.dist+120)/40}
 G.dur=sortieLength(L);
 if(L===60&&S.stars[58]&1)G.escortIntel=true;
}
function photoRadius(){
 const r=G.L===4?43:34;
 if(plane().id!=='sr')return r;
 const roll=G.t-(G.rolledAt??-5)<3;
 return r*(campaign()?(roll?1.35:1.2):(roll?1.15:1))
}
function allowWave(){
 const L=G.L,t=G.t;
 if(G.md==='weekly'||G.md==='endless')return true;
 if(L===1&&t<12){if(t<5)for(let i=-1;i<=1;i++)spawn('grunt',180+45*i,-32,{ft:8});else if(t<7)spawn('zig',172,-26);return false}
 if(L===2||L===12)return !((t>2&&t<12)||(t>19&&t<28));
 if(L===3)return t>13;
 if(L===26&&t>13&&t<21||L===13&&t<11)return false;
 /* The sky has room for so many big aircraft. */
 if(longSortie(L)&&G.en.filter(e=>WIDE[e.k]&&!e.gone&&e.y<H).length>=4)return false;
 return !G.ms.exit
}
function missionStep(dt){
 const m=G.ms;ordinaryStep(dt);
 if(m.k==='bridge'&&!m.done&&!m.fail){
  if(G.tr?.dead&&!m.stopped){m.stopped=true;warnFlight('Engine stopped • hit the bridge',2)}
  if(G.t>=m.deadline||!G.tr){m.fail=true;warnFlight('Bridge intact • fly home',1.8)}
 }
 if(m.k==='recon'&&G.phase==='waves'){
  if(G.L===34&&!m.second){const miss=m.pts.find(t=>t.miss);if(miss){miss.miss=false;miss.wy=BG.dist+H+64;miss.wx=220;m.second=true;m.fail=false;warnFlight('Another surfacing!',1.25)}}
  if(!m.exit&&m.pts.every(q=>q.ok||q.miss)){
   m.exit=G.t+6;G.spT=999;G.trT=999;G.en=[];G.eb=[];G.tg=[];G.tr=null;G.dur=G.t;G.wxT=999;G.rq=[];G.rc=null;warnFlight('Camera stowed • return to base',1.75)
  }
  if(m.exit&&G.t>=m.exit-.95){G.en=[];G.eb=[];G.tg=[];G.phase='clear';G.done=.95}
 }
 if(m.k==='escort'&&G.fr){
  const f=G.fr;
  
  if(G.L===43){const close=Math.hypot(f.x+(G.t<19?-47:47)-G.px,f.y+46-G.py)<41;m.held=close?(m.held||0)+dt:0;if(m.held>2&&!m.help){m.help=true;G.eb=[];warnFlight('Gunner cleared the sky',1.3)}}
  if(G.L===28&&m.crate){const c=m.crate;c.y-=60*dt;c.x+=(f.x-c.x)*dt*1.6;
   if(Math.hypot(G.px-c.x,G.py-c.y)<29){G.hp=Math.min(G.maxHp,G.hp+G.maxHp*.35);m.crate=null;warnFlight('Bob repaired',1)}
   else if(c.y<=f.y+9){f.hp=Math.min(f.max,f.hp+f.max*.4);m.crate=null;warnFlight('Bomber repaired',1)}}
 }
}
function onceAt(tag,time,fn){if(G.t>=time&&!G.flag[tag]){G.flag[tag]=true;fn()}}
function missionUnit(k,x,tag,options={}){
 spawn(k,x,-27,{tag,cy:-27,ph:0,dir:x>180?-1:1,hy:130,bT:1,pop:0,...options});const e=G.en[G.en.length-1];e.marked=1;return e
}
function markGround(k,x,tag,options={}){
 return missionUnit(k,x,tag,{ground:true,wx:x+220-W*.5,wy:BG.dist+H+40,...options})
}
function guardWave(side,t,k='kami'){
 onceAt('signal'+t,t,()=>{if(!G.fr||G.jammer)return;G.intercept={x:side<0?55:305,time:2};warnFlight(side<0?'Cover the left wing':'Cover the right wing')});
 onceAt('entry'+t,t+2,()=>{if(G.fr)missionUnit(k,side<0?55:305,'raider',{tf:1,ft:.5})})
}
function convoyWave(){
 const L=G.L,m=G.ms,wave=m.s3?3:m.s2?2:1,sea=bgKind<2;
 for(let j=0;j<4;j++){
  const side=wave%2?-1:1,x=180+side*(L===2?65:98)+(j%2?14:-14);
  let e=missionUnit(sea?'boat':j%2?'truck':'tank',x,'cargo',{mc:1,group:wave%2?1:2,rank:j,ground:true,wy:BG.dist+H+32+j*(L===42?53:38),wx:x+40,v:L===22?15:21,road:!sea});
  if(L===2||L===12)e.hp=e.max*=.6;
  if(L===22||L===52){e.portal=106;e.gateX=wave%2?91:269;e.v=14;e.wy=BG.dist+H+32+j*52}
  if(L===42)e.wy=BG.dist+H+32+Math.floor(j/2)*148+j%2*34;
  if(L===32){e.wx=220+side*100;e.v=10}
 }
 m.tot+=4
}
function protectTarget(e){
 if(!G?.ms||G.md==='weekly')return false;
 if(e.hid||e.tag&&e.y<0||e.tag==='forest'&&G.L===46&&!G.revealed&&G.t<11)return true;
 return e.tag==='shielded'&&G.en.some(o=>o.tag==='power'&&!o.gone)&&G.t%5<3.2
}
function onDestroyed(e){
 const m=G.ms,f=G.flag;
 if(e.mb&&m.k==='bridge'&&!m.fail&&!m.done&&(!G.tr||G.tr.dead||G.tr.wy>=m.wb)){
  m.hitAt=G.t;m.both=m.guard>=2;missionWin();G.warning=null
 }
 if(e.mc){m.felled=(m.felled||0)+1;if(G.t-(m.last??-10)<=2)m.double=true;m.last=G.t;if(e.y>H*.68)m.late=true}
 if(e.tag==='radar')G.radarCut=true;
 if(e.tag==='generator'){G.dark=true;G.spot=0;for(const a of G.en)if(a.k==='slight')a.gone=1}
 if(e.tag==='armory'||e.tag==='decoy'||e.tag==='fragment'||e.tag==='tower'){
  for(const a of G.en)if(a!==e&&!a.gone&&(a.mc||a.tag==='power')&&Math.hypot(a.x-e.x,a.y-e.y)<175)hurt(a,500)
 }
 if(e.tag==='wire')G.diverted=true;
 if(e.tag==='rod')G.rodDown=true;
 if(e.tag==='jammer')G.jammer=false;
 if(e.tag==='wingguard')m.guard++;
 if(e.tag==='flarer')G.flareDown=true;
 if(e.tag==='repair')G.repairOff=true;
 if(e.tag==='support')G.pk.push({x:e.x,y:e.y,t:0,k:'fix'});
 if(e.tag==='silo')G.preventMissile=true;
 if(e.tag==='airfield')G.silent=true;
 if(e.k==='ace')G.gotBaron=true
}
function missionEvents(dt){
 secondSalvo(dt);
 if(G.md==='weekly'||G.md==='endless'||G.tut||G.phase!=='waves'||G.ms.exit)return;
 const m=G.ms,L=G.L,t=G.t;
 secondAct();
 if(m.k==='convoy'){
  for(const sec of [3,L===32?4.7:20])onceAt('wave'+sec,sec,()=>{warnFlight((sec===3?'Wave 1 • ':'Wave 2 • ')+(L===22?'Tunnel opens':L===52?'Follow the flare':bgKind<2?(sec===3?'Left':'Right'):'Follow the road'),1.9);G.signal={x:bgKind<2||L===22||L===52?(sec===3?91:269):180,time:2}});
  for(const e of G.en)if(e.mc&&!e.gone){
   if(L===32){e.wx=220+(e.group===1?-1:1)*Math.max(19,100-e.t*12);e.wy-=e.v*dt}
   if(L===47&&G.diverted)e.v=3;
   
  }
 }
 if(m.k==='escort'&&L!==3){guardWave(-1,6);guardWave(1,23)}
 const at=(n,cb)=>onceAt('extra'+n,n,cb),unit=missionUnit,ground=markGround;
 switch(L){
 case 1:at(7,()=>G.pk.push({x:180,y:160,k:'beam',t:0}));break;
 case 3:guardWave(-1,3);guardWave(1,14);break;
 case 6:at(11,()=>warnFlight('The Baron stole our transmitter!'));break;
 case 7:at(3,()=>telegraph(175,H*.68,38,1.8,12,'bolt'));break;
 case 8:at(2,()=>{ground('radar',130,'generator');ground('slight',232,'lamp')});break;
 case 11:groundEvent(3,'radar',165,'airfield');at(12,()=>{if(!G.silent)for(const x of [70,180,290])spawn('grunt',x,-40)});break;
 case 12:for(const n of [4,21])at(n,()=>ground('ammo',180,'armory',{road:true,v:13}));break;
 case 13:groundEvent(4,'aa',98,'flak');at(16,()=>{if(!G.rodDown)telegraph(266,H*.6,40,1.7,14,'bolt')});break;
 case 16:at(12,()=>ground('treegun',66,'forest'));break;
 case 17:at(10,()=>ground('truck',65,'empty'));break;
 case 18:guardWave(-1,13,'heli');guardWave(1,29,'heli');break;
 case 19:at(3,()=>warnFlight('Leave the engine running for a medal'));break;
 case 21:at(4,()=>{ground('radar',70,'radar');unit('heavy',284,'cache',{ft:999,mute:1})});break;
 case 23:at(8,()=>G.lightsUntil=18);break;
 case 24:at(50,()=>warnFlight('Watch for the rocket launch'));break;
 case 26:at(17,()=>{unit('ufo',160,'visitor',{hy:160,dir:1})});break;
 case 27:at(4,()=>ground('biker',240,'bike'));break;
 case 28:at(14,()=>{m.crate={x:G.px<180?254:106,y:H-10};warnFlight('Take the repair or let it reach your wing')});break;
 case 29:at(53,()=>warnFlight('Alien panel on approach'));break;
 case 31:at(4,()=>{ground('aa',180,'shielded');for(let x of [94,266])unit('drone',x,'power')});break;
 case 33:at(6,()=>unit('drone',88,'flarer'));at(10,()=>{if(!G.flareDown)for(let i=0;i<3;i++)unit('kami',80+i*85,'raider',{tf:1})});break;
 case 34:at(2,()=>warnFlight('Follow the bubbles'));break;
 case 36:at(14,()=>G.ghosts=true);break;
 case 37:for(const s of [5,22])at(s,()=>unit('tboat',s===5?85:275,'decoy'));break;
 case 38:at(13,()=>{for(const x of [74,286])telegraph(x,H*.57,58,2,20,'bolt')});break;
 case 41:
  at(3,()=>{unit('drone',118,'repair');ground('aa',225,'battery')});
  at(10,()=>{if(!G.repairOff)for(const e of G.en)if(e.tag==='battery')e.hp=Math.min(e.max,e.hp+e.max*.5)});break;
 case 46:at(3,()=>{ground('treegun',135,'forest',{ft:8});ground('slight',226,'finder')});break;
 case 47:groundEvent(1,'radar',180,'wire');break;
 case 48:at(1,()=>{G.jammer=true;ground('radar',185,'jammer')});at(23,()=>G.jammer=false);break;
 case 49:at(.5,()=>{for(let x of [88,262])unit('drone',x,'wingguard')});break;
 case 51:at(4,()=>{ground('radar',185,'tower');for(let x of [119,255])unit('drone',x,'power')});break;
 case 53:groundEvent(14,'silo',230,'silo');at(21,()=>{if(!G.preventMissile)eShoot(245,134,Math.PI/2,135,1)});break;
 case 56:at(14,()=>warnFlight('The transmitter is in his tail'));at(20,()=>{const a=G.en.find(e=>e.k==='ace');if(a)for(let j=-2;j<=2;j++)eShoot(a.x,a.y,1.57+j*.22,135)});break;
 case 57:for(const n of [9,26])at(n,()=>{const e=G.en.find(e=>e.mc);if(e){const q=unit('balloon',e.x,'fragment');q.y=e.y-42;bossZone(e.x,e.y+80,48,1.6,22,'rock')}});break;
 case 58:guardWave(1,12,'drone');guardWave(-1,31,'drone');break;
 case 59:at(3,()=>warnFlight('Bring these shots to the Moon'));break
 }
 function groundEvent(t,k,x,key){at(t,()=>ground(k,x,key))}
}

// Both entrances have a marked elevated approach. The background ridge never hides this road.
function tunnelRoad(e,y){
 const side=e.group===1?1:-1;return 40+e.gateX+side*(1-Math.cos(clamp(y-e.portal,0,510)/133))*51
}
function escortMissile(){
 if(G.rolledAt==null||G.guardedAt===G.rolledAt)return false;
 G.guardedAt=G.rolledAt;return true
}
function captureFrame(q){G.toCapture=q}
function exposeFilm(){
 const q=G.toCapture;G.toCapture=null;
 if(!q||!cv.toDataURL)return;
 try{
  const c=document.createElement('canvas');c.width=132;c.height=94;
  const g=c.getContext('2d');
  for(const img of LIVE3?[cv,$('gl'),$('fx')]:[cv])g.drawImage(img,(q.sx-66)*img.width/W,(q.sy-47)*img.height/H,img.width*132/W,img.height*94/H,0,0,132,94);
  q.shot=c.toDataURL('image/jpeg',.71);if(campaign())S.album[G.L+'-'+G.ms.pts.indexOf(q)]=q.shot
 }catch{}
}
function photoStrip(m){
 if(!m.pts)return '';
 return '<div class="stills">'+m.pts.map(q=>`<div>${q.shot?'<img alt="" src="'+q.shot+'">':''}${q.ok?'✓':'×'} ${q.label}</div>`).join('')+'</div>'
}
function finalIntel(){
 const a=S.captures[59]||0;
 return `<small>${S.stars[58]&1?'Escort standing by · ':''}${['Sweep the crater','Fly the gap','Watch the meteors'].filter((_,i)=>a&1<<i).join(' · ')}</small>`
}
function specialMoves(dt){
 if(!G.ms||G.tut||G.ms.exit||G.md==='weekly'||G.md==='endless'||G.phase!=='waves')return;
 const m=G.ms,t=G.t,L=G.L;
 if(t>G.dur+13&&m.k!=='recon'){
  for(const e of G.en)if(!e.gone&&!e.mc&&!e.mb&&e.k!=='ace')e.gone=2
 }
 if(L===13)onceAt('rod',4,()=>markGround('radar',270,'rod'));
 if(L===16&&t>11&&t<14)G.shadowAce=true;else G.shadowAce=false;
 if(L===19||L===13&&t>13||L===38)G.wx='storm';
 if(L===13&&t<13)G.wx='clear';
 if(L===8&&G.dark)for(const e of G.en)if(e.k==='slight')e.gone=2;
 if(L===23)onceAt('ambush',16,()=>missionUnit('heli',278,'raider',{tf:1}));
 if(L===30&&t>18)G.wx='sand';
 if(L===21)onceAt('rocket',8,()=>{
  const cache=G.en.find(e=>e.tag==='cache'&&!e.gone);
  if(cache){G.pk.push({x:cache.x,y:cache.y,t:0,k:'fix'});cache.gone=2;G.spawned--;warnFlight('Supply drop',1.25)}
  if(!G.radarCut)eShoot(80,125,Math.PI*.51,115,1)
 });
 if(L===26){if(t>16&&t<22){G.wx='clear';const a=G.en.find(e=>e.k==='ace');if(a)a.bT=1.65}else if(t>=22)G.wx='sand'}
 if(L===28&&m.crate&&G.fr&&m.crate.y>H-20)m.crate.y=Math.min(H-21,Math.max(G.py,G.fr.y)+5);
 if(L===43)onceAt('change',18,()=>{for(const x of [70,285])missionUnit('drone',x,'flank');warnFlight('Switch wings',1.5)});
 if(L===46){
  const e=G.en.find(q=>q.tag==='forest');
  if(e&&!G.revealed&&(Math.hypot(G.px-e.x,G.py-e.y)<53||t>10)){
   G.revealed=true;e.pop=1;e.ft=1.5;warnFlight('Gun revealed',1.2)
  }
  if(t>13)for(const z of G.en)if(z.tag==='finder')z.gone=2
 }
 if(L===56)onceAt('clones',17,()=>{G.ghosts=true;warnFlight('Find the shadow',1.3)});
 if(L===51)onceAt('charge',5,()=>{const z=G.en.find(e=>e.tag==='tower');if(z)telegraph(z.x,z.y+70,45,1.75,22,'bolt')});
 if(L===58&&G.fr){
  for(const e of G.en)if(e.tag==='raider'&&e.k==='drone'&&!e.gone){
   e.locked=(e.locked||0)+dt;if(e.locked>3&&!e.fired){e.fired=true;eShoot(e.x,e.y,Math.atan2(G.fr.y-e.y,G.fr.x-e.x),168)}
  }
 }
 if(m.k==='convoy'&&G.t>5){
  const lead=G.en.find(e=>e.portal&&!e.gone&&H-e.wy+BG.dist<e.portal);
  m.tunnel=lead?{x:lead.gateX+G.gx,sec:Math.max(0,(lead.portal-H+lead.wy-BG.dist)/54),group:lead.group}:null
 }
}
function engineNote(){
 const ctx=AU.ctx,run=mode==='play'&&S.snd&&!G.dead&&!G.count&&ctx&&ctx.state==='running';
 if(!run){if(AU.engine){AU.engine.g.gain.setTargetAtTime(.00001,ctx.currentTime,.07);AU.engine.o.stop(ctx.currentTime+.35);AU.engine=null}return}
 const id=plane().id,prop=id==='bi'||id==='ww',electric=id==='star'||id==='ufo';
 if(!AU.engine){
  const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=prop?190:electric?540:330;
  o.type=prop?'sawtooth':electric?'sine':'triangle';g.gain.value=.0001;o.connect(f);f.connect(g);g.connect(AU.sg);o.start();AU.engine={o,g}
 }
 const {o,g}=AU.engine,t=ctx.currentTime;
 o.frequency.setTargetAtTime((prop?60:electric?163:103)*(1+.19*(G.tk||0)+.07*Math.abs(G.bank||0)+.015*Math.sin(t*(prop?28:6))),t,.04);
 g.gain.setTargetAtTime((prop?.025:electric?.009:.019)*((G.rc||G.warning?.time) ? .42 : 1),t,.08)
}
