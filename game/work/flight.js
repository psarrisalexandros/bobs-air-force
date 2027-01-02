// Timers advance only with their own flight. No callback survives a retry.
function later(fn,ms){(G.queue??=[]).push({fn,t:ms*.001})}
function resetInputs(){Object.assign(inp,{on:false,down:false,jx:0,jy:0,keys:{}});pid=null;$('joy').firstChild.style.transform='';if(S.ctrl!=='fixed')$('joy').hidden=true}
function layoutControls(){
 for(const [id,left]of [['bombwrap',S.left],['bombwrap2',!S.left]]){const s=$(id).style;s.left=left?'12px':'auto';s.right=left?'auto':'12px'}
 $('bombwrap2').style.display=S.both?'':'none';
 $('stage').classList.toggle('calm',S.calm)
}
function startLevel(o={}){
 pvFn=null;resetInputs();$('bomb').classList.remove('teach');OV=null;LAST=null;pendingSave=null;
 carryDeaths=(!o.md||o.md==='story')?(S.loss[o.L||S.level]||0):0;
 baseFlight(o);layoutControls();G.leg=1;G.nextLeg=90;G.traveled=0;
 if(G.md==='endless'){G.hm=G.hm0=1+30*.22}
 if(G.wg)G.wg.x=G.px+48*S.side;
 if(G.md==='story'&&G.L>1&&!G.tut&&G.L%5)G.msg=[BRIEF[G.L-1],2.2]
}
function pauseFlight(){
 if(mode!=='play'||!G)return;
 mode='pause';resetInputs();hud.hidden=true;G.count=0;
 panel(`<div class="card"><small>SORTIE ${G.L} · ${plane().name}</small><h2>Flight paused</h2><p>${G.md==='endless'?'Patrol sector '+G.leg:BRIEF[G.L-1]}</p><p class="note">${S.auto?'Hold to fly. Release for AUTO.':'Fly by hand. Tap AUTO to hand over.'} Space or the bomb button clears the area ahead.</p><button class="go" data-a="resume">Resume</button><button data-a="quit">Leave flight</button></div>`,1)
}
function resumeFlight(){resetInputs();ui.innerHTML='';mode='play';hud.hidden=false;G.count=3;G.msg=null;last=performance.now();placeJoy()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseFlight()});
addEventListener('blur',pauseFlight);addEventListener('pagehide',pauseFlight);
function audioCue(kind){
 if(!AU.ctx||!S.snd)return;
 const [a,b,t,v]=({warn:[695,471,.17,.047],ready:[490,820,.15,.035],lock:[246,414,.11,.029],low:[178,114,.29,.045],count:[460,450,.085,.043]})[kind];
 tone('sine',a,b,t,v)
}
function runtimeUI(dt){
 twinBomb();
 keepHome();
 if(AU.mg?.gain&&AU.ctx){
  const duck=mode==='pause'||mode==='leg'?.13:mode==='play'&&(G.warning||G.rc||G.hp<G.maxHp*.25)?.22:.48;
  if(AU.duck!==duck){AU.duck=duck;AU.mg.gain.setTargetAtTime(duck,AU.ctx.currentTime,.11)}
 }
 if(!storageProblem)document.getElementById('storage-alert')?.remove?.();if(storageProblem&&!document.getElementById('storage-alert')&&ui.insertAdjacentHTML)
  ui.insertAdjacentHTML('beforeend','<div id="storage-alert">Progress could not be saved. Export a copy in Settings.</div>')
}
function flightClock(dt){
 if(!G||dt<=0)return false;
 if(G.count>0){if(G.tick!==Math.ceil(G.count)){audioCue('count');G.tick=Math.ceil(G.count)}G.count=Math.max(0,G.count-dt);if(!G.count)G.tick=0;return false}
 const tasks=G.queue;G.queue=[];
 for(const a of tasks){if((a.t-=dt)<=0)a.fn();else G.queue.push(a)}
 if(G.dead)return true;
 G.runClock+=dt;const manual=!!manualNow()||!S.auto;if(manual){G.manual+=dt;if(G.tut)G.prompt=(G.prompt||0)+dt}
 for(const k of ['signal','intercept','warning','pickup','throw','pulse'])if(G[k]&&(G[k].time-=dt)<=0)G[k]=null;
 G.kick=Math.max(0,G.kick-dt);G.focus=Math.max(0,G.focus-dt);
 const b=G.bossObj,p=b?.pts[b.act];
 const target=p&&b.in?b.x+p.x:G.en.find(e=>(e.marked||e.mc||e.mb||e.k==='ace')&&!e.gone&&!e.hid&&e.y>0&&e.y<G.py&&Math.abs(G.px-e.x)<18)?.x;
 if(!G.focus&&manual&&Math.abs(G.px-target)<18&&!G.nogun){
  G.aligned+=dt;if(G.aligned>=.6){G.focus=2;audioCue('lock');G.aligned=0}
 }else G.aligned=0;
 if(G.bombCd>0&&G.bombCd<=dt)audioCue('ready');
 if(G.hp<=G.maxHp*.25&&(G.lowAt||0)<G.runClock){audioCue('low');G.lowAt=G.runClock+6}
 if(G.md==='endless'){
  if(G.phase==='clear'&&G.done<.4){legChoice();return false}
  if(G.runClock>=G.nextLeg&&G.phase==='waves'){
   if(G.leg%3===0){G.phase='boss';G.en=[];G.eb=[];G.tr=null;G.tg=[];G.L=(G.leg/3-1)%12*5+5;makeBoss();G.ms.done=false}
   else{legChoice();return false}
  }
 }
 return true
}
function distanceKm(){return Math.max(0,Math.round((G.traveled+BG.dist-G.d0)/10))}
function legChoice(){
 mode='leg';resetInputs();hud.hidden=true;
 panel(`<div class="card"><small>ENDLESS · ${distanceKm()} KM</small><h2>Sector ${G.leg} clear</h2><p>Hull ${Math.ceil(100*G.hp/G.maxHp)}% · Choose a supply drop.</p><button class="go" data-a="patch">Repair 35% hull</button><button data-a="salvo">Extra barrel for 90 s</button><button data-a="land">Land &amp; collect coins</button></div>`,1)
}
function changeSector(buff){
 G.traveled+=BG.dist-G.d0;G.leg++;
 G.L=1+5*((6+G.leg-1)%12);sectorWorld(G.leg);G.d0=BG.dist;
 Object.assign(G,{phase:'waves',boss:false,bw:null,done:0,bossObj:null,spT:3,nextLeg:G.runClock+90,spw:new Set(),tr:null,trT:G.t+14,en:[],eb:[],pb:[],pk:[],brk:[],dec:[],tg:[],queue:[],extra:buff?1:0});
 if(!buff)G.hp=Math.min(G.maxHp,G.hp+G.maxHp*.35);G.ms.done=false;G.inv=3;
 AU.reg=regionOf(G.L);weatherStart();setMusic('battle');resumeFlight()
}
Object.assign(PICK,{laser:['LASER','#77ffed'],elec:['ARC','#a7b3ff']});
function pickupOptions(){
 return Object.keys(PICK).filter(k=>k==='laser'||k==='elec'?!G.nogun&&lvl(k)<plane().caps[k]&&!G.tmp[k]:k==='fix'?G.hp<G.maxHp:k==='shield'?G.tmp.shield<3:!G.nogun)
}
function shotSpread(){return G.focus ? .009:plane().id==='f16'?(S.spread?.145:.023):.085}
function bombAction(tx,ty){
 const x=tx??G.px,y=ty??Math.max(120,G.py-180);
 if(plane().id==='bi'&&lvl('bomb')===1)G.throw={time:.24,x,y,sx:G.px,sy:G.py};
 if(plane().id==='ufo'&&(G.en.some(e=>!e.gone&&Math.hypot(e.x-x,e.y-y)<125)||G.bossObj&&Math.hypot(x-G.bossObj.x,y-G.bossObj.y)<130)){
  G.pulse={time:.36};for(const q of G.eb){let dx=q.x-G.px,dy=q.y-G.py,d=Math.hypot(dx,dy);if(d>0&&d<105){q.vx+=dx/d*165;q.vy+=dy/d*165}}
 }
}
function laterHit(fn,delay){if(delay)later(fn,240);else fn()}

// Only combat sorties 31–60 in the campaign or a replay scale up.
function combatTier(){return campaign()&&!G.tut&&!G.nogun&&G.L>30?(G.L-30)/30:0}
function autoInterval(){
 const tier=combatTier();
 return tier ? .14+.165*tier : .07
}
function trackingFactor(p){
 return (1-p.stealth)*(p.id==='f117'&&campaign()?.5:1)
}
