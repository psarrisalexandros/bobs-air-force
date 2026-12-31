let inArchive=false,chapter=0,mapFilter='campaign',mapFocus=0,expanded=new Set(),pendingReset=false;
const fmt=n=>String(n).padStart(2,'0');
NIC.home='<path d="M2 11L12 3l10 8v10h-7v-7H9v7H2z"/>';
function seenState(k){
 if(k==='missions')return today()+'/'+weekId();
 if(k==='crew')return CREWT.map(([t])=>+dotCrewTab(t)).join('')+'-'+PAINTS.filter((_,i)=>paintOK(i)).length;
 return Object.keys(UP).filter(canUp).join(',')+PLANES.filter(p=>!S.planes.includes(p.id)&&p.price<=S.coins).map(p=>p.id).join('-')
}
function markVisited(k){if(unseen(k)){S.seen[k]=seenState(k);save()}}
function unseen(k){return S.seen[k]!==seenState(k)}
function airName(id){return PLANES.find(p=>p.id===id)?.name||''}
function flyStrip(){return `<button class="launch" data-a="fly"><span>${plane().name}</span>Fly ${fmt(S.level)} ›</button>`}
function pilotArt(){
 const el=$('pvhome'),c=el.getContext('2d'),w=el.width,h=el.height;
 pvFn=t=>{
  if(S.calm)t=0;c.clearRect(0,0,w,h);c.save();c.scale(w/640,h/302);
  for(let i=0;i<6;i++){
   const x=(t*(19+i*2)+130*i)%850-105,y=60+i%3*72;
   c.fillStyle='#fffae224';c.beginPath();c.ellipse(x,y,91,5,0,0,TAU);c.fill()
  }
  c.save();c.translate(343,148+Math.sin(2*t)*6);c.rotate(.53+.036*Math.sin(t));c.shadowColor='#0817289c';c.shadowBlur=15;c.shadowOffsetY=14;drawPlane(c,S.plane,129,{...load(),t,live:1});c.restore();
  c.save();c.translate(120,176);c.fillStyle='#f3543e';c.beginPath();c.moveTo(12,40);c.bezierCurveTo(64,58,87,20+Math.sin(t*5)*13,137,37);c.lineTo(117,46);c.lineTo(134,58);c.bezierCurveTo(92,43,69,76,6,61);c.closePath();c.fill();
  c.save();c.fillStyle='#192d38';c.strokeStyle='#e7ae56';c.lineWidth=4;c.beginPath();c.roundRect(-41,38,81,62,20);c.fill();c.stroke();
  c.fillStyle='#714a32';c.beginPath();c.roundRect(-33,50,66,47,10);c.fill();c.strokeStyle='#efcf8b';c.lineWidth=5;c.beginPath();c.moveTo(-26,54);c.lineTo(0,79);c.lineTo(26,54);c.stroke();
  c.fillStyle='#ea553b';c.beginPath();c.roundRect(-36,39,73,18,8);c.fill();
  c.translate(0,-2);c.rotate(-.08+.055*Math.sin(t*2));if(!drawHead(c,'BOB',0,-6,56)){face(c,'BOB',0,0,51);
  for(const x of [-21,21]){c.beginPath();c.arc(x,-31,17,0,TAU);c.fillStyle='#133e56';c.fill();c.lineWidth=5;c.strokeStyle='#db9c46';c.stroke();c.strokeStyle='#b9eeff';c.beginPath();c.arc(x,-31,10,3.8,5.1);c.stroke()}}
  c.restore();c.restore();
  c.restore()
 };pvFn(T)
}
function menu(){
 OV=null;G=null;LAST=null;pendingSave=null;pendingReset=false;inArchive=false;
 setMusic('menu');mode='menu';hud.hidden=true;initBg(S.level);layoutControls();NAVK='home';
 const l=S.level,n=totalStars(),r=regionOf(l),next=PLANES.find(p=>p.id===S.pin)||PLANES.find(p=>!S.planes.includes(p.id));
 const missed=Array.from({length:S.cleared},(_,j)=>j+1).find(j=>starsOf(j)<3);
 panel(`<div class="row"><small class="grow">★ ${n} / 180</small>${coinBtn()}</div>
 <div class="mast"><h1>BOB'S<br>AIR FORCE</h1><canvas id="pvhome" width="640" height="302"></canvas><p>${S.won?'“Do we put it back?”':'“I’ll fly. You make me look good.”'}</p></div>
 <section class="brief"><small>${regName(l)} · ${1+(l-1)%5} OF 5</small>
 <h2>${l%5?MIS[pickMission(l)][0]:BOSS[r][1]}</h2><p>${BRIEF[l-1]}</p>${l===60?finalIntel():''}
 <div class="strip">${plane().name} · Gun ${lvl('gun')} <b>${S.tries} ♥ · ${S.auto?'AUTO':'YOU'}</b></div></section>
 <button class="go" data-a="fly">${S.won?'Replay the Moon':'Fly '+fmt(l)}  ›</button>
 ${S.won?'<button data-a="recap">Flight log &amp; Endless</button>':S.pin&&next?bestBtn():missed?`<button data-replay="${missed}">Replay ${fmt(missed)} · ${3-starsOf(missed)} ★ left</button>`:`<button class="dispatch" data-a="today">Daily · ${S.daily===today()?'Complete':'+'+dailySpec().reward+' coins'} <span>View mission ›</span></button>`}`,1);SCR='menu';pilotArt()
}
function hangar(){
 OV=null;G=null;LAST=null;mode='shop';setMusic('menu');hud.hidden=true;NAVK='hangar';selPlane=S.plane;
 panel(`<div class="row"><h2 class="grow">Hangar</h2>${coinBtn()}</div><section class="brief"><small>FLIGHT READY · ${plane().year}</small><h2>${plane().name}</h2><canvas id="pvhome" width="640" height="302"></canvas><div class="strip">Gun ${lvl('gun')} · Armour ${lvl('armor')} <b>${Math.round(plane().hp*(1+lvl('armor')*.25))} HP</b></div></section>
 <button class="big" data-a="planes"><b>Change aircraft</b><span>${S.planes.length} of 8 owned · compare models</span></button>
 <button class="big" data-a="upg"><b>Upgrade ${plane().name}</b><span>Weapons, bombs, drones and armour</span></button>
 ${bestBtn()}${flyStrip()}`);SCR='bay';if(GL3){const c=$('pvhome').getContext('2d');pvFn=t=>hangarScene(c,S.calm?0:t,S.plane)}else pilotArt()
}
const airRole={bi:'Bob lobs a grenade from the cockpit. Return after the Moon for the Betsy medal.',ww:'Twin fire available with a gun upgrade. Equipment is sold separately.',sr:'Campaign camera radius +20%, rising to +35% for 3 s after a roll.',f16:'Select a tight or wide pattern with three or more barrels.',f117:'Searchlights need 0.8 s to lock. Campaign missiles turn half as fast against you.',f22:'Roll to direct a guided missile to the nearest escort threat.',star:'Arc 2+ adds a link and gains 21% more reach in the campaign.',ufo:'A direct bomb strike pushes nearby rounds away.'};
function planeCompare(p){
 const diff=(v,w)=>v-w>0?'+'+(v-w).toFixed(0):String(Math.round(v-w)),o=plane(),own=S.planes.includes(p.id);
 return `<section class="brief"><small>${p.id===o.id?'AIRCRAFT ROLE':'COMPARED WITH '+o.name}</small><p>${airRole[p.id]}</p>
 ${p!==o?`<p>Hull ${diff(p.hp,o.hp)} · Speed ${diff(p.speed,o.speed)} · Gun cap ${diff(p.caps.gun,o.caps.gun)}</p>`:''}
 ${!own?`<p class="note">${S.coins<p.price?'Save '+(p.price-S.coins)+' more':'Balance after purchase · '+(S.coins-p.price)}</p><button data-a="pin">${S.pin===p.id?'Remove savings goal':'Save for this aircraft'}</button>`:''}
 ${p===o&&p.id==='f16'?`<button data-a="spread">Salvo · ${S.spread?'Wide':'Tight'}</button>`:''}</section>`
}
function upgradeDemo(fits,np,show,pr,have){
 const U=UP[selUp],full=Math.round(U.base*Math.pow(U.mul,show-1)/10)*10;
 return `<div class="compare"><small>${fits?'Fitted · '+lvl(selUp):'Preview on '+np.name} → ${show}</small><canvas id="pvtest" width="620" height="115"></canvas>
 ${show===have+1&&fits?`<p class="note">${pr!==full?'<s>'+full+'</s> · Gus −'+S.deal.pct+'% · ':''}${pr} coins · ${pr<=S.coins?'Balance '+(S.coins-pr):'Need '+(pr-S.coins)}</p>`:''}</div>`
}
function previewWeapon(n,id){
 const el=$('pvtest'),c=el.getContext('2d'),old=pvFn,k=selUp,now=lvl(k);
 pvFn=t=>{
  old(t);if(S.calm)t=.5;c.clearRect(0,0,el.width,el.height);c.save();c.scale(el.width/620,el.height/115);
  [now,n].forEach((v,j)=>{
   c.save();c.translate(52+310*j,59);c.save();c.rotate(Math.PI/2);drawPlane(c,j?id:plane().id,37,{t,[k]:v});c.restore();
   c.strokeStyle='#ff8863';c.lineWidth=3;c.beginPath();c.arc(208,0,16,0,TAU);c.stroke();
   if(v){
    c.fillStyle=j?'#ffd158':'#9ddaff';c.strokeStyle=c.fillStyle;
    if(k==='armor'){c.beginPath();c.arc(0,0,38+v*1.6,0,TAU);c.stroke()}
    else if(k==='laser'||k==='elec'){c.lineWidth=v+1;c.beginPath();c.moveTo(34,0);for(let i=0;i<10;i++)c.lineTo(37+i*19,k==='elec'?Math.sin(i*9+t*20)*12:0);c.stroke()}
    else{
     const rows=k==='gun'?GUNN[v]:k==='cluster'?v*2:k==='bomb'?1:Math.min(4,v),rate=k==='gun'?[0,4,5.5,5.5,5.5,14,11,7,8][v]:2.5;
     for(let i=0;i<rows;i++)for(let h=0;h<Math.ceil(rate*.32);h++){
      const dx=((t*rate+h)%Math.ceil(rate*.32))/Math.ceil(rate*.32)*170;
      const dy=(i-(rows-1)/2)*(8+(rows>2?dx*(id==='f16'?S.spread?.145:.023:.085):0));c.fillRect(35+dx,dy-2,k==='bomb'?8+v*3:11,k==='bomb'?7+v:5)
     }
    }
   }
   c.restore()
  });c.restore()
 }
}
function skillGain(k,n){
 const value=v=>({bomb:(20*(1-.08*v)).toFixed(1)+'s',dodge:'+'+3*v+'%',aim:'+'+5*v+'%',magnet:(v?34+32*v:0)+'px',luck:(8.5+v*1.5)+'%',coin:'+'+6*v+'%'})[k];
 return `<b class="gold">${value(n)}${n<5?' → '+value(n+1):''}</b>`
}
function crewExtras(){
 if(crewTab==='wing')return `<button data-a="side">Doris · ${S.side<0?'Left':'Right'} wing ⇄</button>`;
 if(crewTab==='paint')return `<p>★ ${totalStars()} / 180 · 120 photo album · 150 tail badge · 180 honours</p>`;
 return ''
}
function fallbackCrew(pv){
 const c=pv.getContext('2d'),w=pv.width,h=pv.height;pvFn=t=>{
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);if(crewTab==='wing'||crewTab==='paint')drawPlane(c,crewTab==='wing'?wingId():S.plane,h*.39,{t});else face(c,crewTab==='co'?'PRU':'BOB',0,0,h*.36);c.restore()};pvFn(T)
}
function settingsExtras(){
 return `<h2>Flight controls</h2><button data-a="offset">Finger offset · ${S.offset}px</button>
 <div class="two"><button data-tg="left">Left handed · ${S.left?'On':'Off'}</button><button data-tg="calm">Less motion · ${S.calm?'On':'Off'}</button></div><button data-a="controls">Check controls</button><button data-a="backup">Review last backup</button>`
}
function controls(){
 panel(`<h2>Check controls</h2><p>Move the marker. Release to reset. No progress is recorded.</p><canvas id="pvpad" width="320" height="370"></canvas><button class="go" data-a="settings">Done</button>`);
 const pad=$('pvpad'),c=pad.getContext('2d');let start=null;
 function paint(x=160,y=210){c.clearRect(0,0,320,370);c.strokeStyle=skyblue;c.lineWidth=2;c.beginPath();c.arc(x,y,15,0,TAU);c.stroke();c.fillStyle=amber;c.fillRect(x-3,y-3,6,6);c.font='bold 14px sans-serif';c.fillText('BOMB',S.left?17:252,338);if(S.ctrl==='fixed'){c.beginPath();c.arc(S.left?242:78,282,50,0,TAU);c.stroke()}}
 function drag(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)*320/r.width,y=(e.clientY-r.top)*370/r.height;
 if(e.type==='pointerdown'){pad.setPointerCapture?.(e.pointerId);start=S.ctrl==='fixed'?[S.left?242:78,282]:[x,y]}
 if(!start)return;S.ctrl==='finger'?paint(x,y-(e.pointerType==='mouse'?0:S.offset)):paint(160+clamp(x-start[0],-42,42)*3,210+clamp(y-start[1],-42,42)*3)}
 for(const ev of ['pointerdown','pointermove'])pad.addEventListener(ev,drag);
 for(const ev of ['pointerup','pointercancel'])pad.addEventListener(ev,()=>{start=null;paint()});paint()
}
function missions(){
 OV=null;mode='shop';NAVK='missions';hud.hidden=true;
 const ds=dailySpec(),limit=Math.max(S.cleared,S.level),r=regionOf(mapFocus||S.level);
 if(!expanded.size&&!mapFocus)expanded.add(r);
 let html=`<div class="row"><h2 class="grow">Missions</h2><small>★ ${totalStars()} / 180</small>${coinBtn()}</div>
 <div class="tabs">${[['campaign','Regions'],['missing','Missing ★'],['boss','Bosses'],['today','Today']].map(([k,t])=>`<button data-filter="${k}" class="${mapFilter===k?'sel':''}">${t}</button>`).join('')}</div>`;
 if(mapFilter==='today')html+=`<section class="brief"><small>DAILY · ${ds.plane.name} · ${fmt(ds.L)}</small><h2>${MIS[pickMission(ds.L)][0]}</h2><p>${BRIEF[ds.L-1]}</p><p class="note">Daily equipment stays on this mission. ${S.daily===today()?'Reward collected.':'Complete the objective for +'+ds.reward+' once today.'}</p><button class="go" data-a="daily">Play Daily</button></section>
 <section class="brief"><small>WEEKLY · ${plane().name}</small><h2>${weekSpec().name}</h2><p>${S.wk.id===weekId()&&S.wk.done?'Your best · '+S.wk.best+'s':'First win · +800'}</p><button data-a="weekly">Fly Weekly</button></section>
 <button data-a="endless" ${S.won?'':'disabled'}>Endless · ${S.won?S.best+' km':'Finish the campaign first'}</button>`;
 else{
  let shown=0;
  for(let i=0;i<12;i++){
   const first=1+i*5,ls=Array.from({length:5},(_,j)=>first+j),score=ls.reduce((s,j)=>s+starsOf(j),0),open=expanded.has(i)||mapFilter!=='campaign';
   const visible=ls.filter(l=>mapFilter==='campaign'||(mapFilter==='boss'?l%5===0&&l<=limit:l<=S.cleared&&starsOf(l)<3));
   if(!visible.length)continue;shown++;
   if(mapFilter==='campaign')html+=`<button id="reg${i}" class="region ${i===r?'here':''}" data-region="${i}" ${first>limit?'disabled':''}><span>${fmt(i+1)} ・ ${regName(first)}</span><b>${score}/15 ★  ${first>limit?'·':open?'−':'+'}</b></button>`;
   if(open&&first<=limit)for(const l of visible){
    let k=pickMission(l),title=k==='boss'?BOSS[i][1]:MIS[k][0],play=l<=limit;
    html+=`<button id="map${l}" class="route ${l===(mapFocus||S.level)?'sel':''}" data-lv="${l}" ${play?'':'disabled'}><b>${fmt(l)}</b><span>${title}<small>${play?BRIEF[l-1]:'Finish '+fmt(l-1)}</small></span><i>${'★'.repeat(starsOf(l))+'☆'.repeat(3-starsOf(l))}</i></button>`
   }
  }
  if(!shown)html+='<p class="brief">No flights in this filter. Fly a region to add entries.</p>'
 }
 panel(html);SCR='missions';
 const sc=ui.querySelector?.('.scr'),row=ui.querySelector?.('#map'+(mapFocus||S.level))||ui.querySelector?.('#reg'+r);
 if(sc&&row)sc.scrollTop=Math.max(0,row.offsetTop-184)
}
function comic(r,archiveView=false){chapter=r;inArchive=archiveView;comicPanel(r);comicStamp(r)}
function flightEntry(t){return `<div class="line"><b>${fmt(t.l)} · ${airName(t.p)} · ${t.score} coins</b><small>${kinds[t.via]} · ${t.t}s · ${t.manual}s manual ${t.prompt?'('+t.prompt+'s tutorial) ':''}· ${reasons[t.why]} · ${t.stars} ★</small><small>Kit ${t.kit} ${t.choice?'· '+t.choice:''}</small></div>`}
function archive(recap=false){
 mode='shop';NAVK='more';const stars=totalStars(),top=[...S.log].sort((a,b)=>b.stars-a.stars||b.score-a.score).slice(0,3);
 let contents=`<h2>${recap?'Bob’s logbook':'Flight archive'}</h2><section class="brief"><small>${S.cleared} / 60 FLIGHTS</small><h2>★ ${stars} / 180</h2><p>${Object.keys(S.flown).map(airName).join(' · ')||'Ready for takeoff'}</p>${stars>=180?'<h2>★ Full honours ★</h2><p>Gus has polished every medal. Twice.</p>':''}</section>
 <button data-filter="missing">Find missing stars</button>${S.won?'<button class="go" data-a="endless">Endless patrol</button>':''}
 <h2>Top flights</h2>${top.map(flightEntry).join('')||'<p class="note">Results will appear after your first flight.</p>'}
 <h2>Comics</h2>${STORY.map((_,i)=>5*(i+1)<=S.cleared?`<button data-comic="${i}">${fmt(i+1)} · ${BOSS[i][1]}</button>`:'').join('')||'<small>Beat the first boss to unlock.</small>'}
 <h2>Service medals</h2><p>${stars>=150?'★':'☆'} Ace tail badge · 150 stars</p>
 <p>${S.betsy===31?'★':'☆'} Rusty reunion · ${(S.betsy||0).toString(2).split('1').length-1}/5</p><p class="note">Replay region 1 with Rusty Betsy after the Moon.</p>`;
 if(stars>=120)contents+='<h2>Photo album</h2>'+Object.entries(PHOTO_TARGETS).map(([l,p])=>`<small>Flight ${fmt(l)}</small>${albumStrip(l,p)}`).join('');
 else contents+='<small>Photo album · 120 stars</small>';
 contents+=' <details><summary>Recent flights · on this device</summary>'+S.log.slice().reverse().map(flightEntry).join('')+'</details><button data-a="menu">Home</button>';
 panel(contents);SCR='more2'
}
function previewSave(backup){
 try{
  pendingSave=backup?cleanPilot(JSON.parse(localStorage.getItem(DB+'-backup')),purchases()):decodeSave($('svl').value);
  const p=pendingSave;
  panel(`<div class="card"><small>${backup?'LOCAL BACKUP':'SAVE PREVIEW'}</small><h2>Replace this pilot?</h2><table><tr><td></td><td>Current</td><td>Incoming</td></tr><tr><td>Flight</td><td>${S.level}</td><td>${p.level}</td></tr><tr><td>Coins</td><td>${S.coins}</td><td>${p.coins}</td></tr><tr><td>Aircraft</td><td>${S.planes.length}</td><td>${p.planes.length}</td></tr></table><p>${airName(p.plane)} · Your permanent purchases stay here.</p><button data-a="cancelSave">Cancel</button><button class="go" data-a="acceptSave">Replace progress</button></div>`,1)
 }catch{pendingSave=null;toast(backup?'No readable backup on this device.':'Invalid save. Paste the complete code.')}
}
function action(b,d,a){
 if(a!=='erase')pendingReset=false;
 if(mode==='over'&&G?.logged&&S.log.length&&!S.log.at(-1).choice&&a!=='dbl'){S.log.at(-1).choice=d.replay?'replay':d.bb?'advice':a||'';save()}
 if(d.filter){mapFilter=d.filter;missions();return true}
 if(d.region!==undefined){const i=+d.region;if(expanded.has(i))expanded.delete(i);else expanded.add(i);mapFocus=1+i*5;missions();return true}
 if(d.lv||d.replay){
  const l=+(d.lv||d.replay);if(l<1||l>Math.max(S.cleared,S.level)||!Number.isInteger(l))return true;
  mapFocus=l;expanded.add(regionOf(l));startLevel({L:l,md:l===S.level&&!S.won&&!d.replay?'story':'replay'});return true
 }
 if(d.comic!==undefined){if((+d.comic+1)*5<=S.cleared)comic(+d.comic,true);return true}
 if(d.wp&&d.wp!=='auto'&&!S.planes.includes(d.wp))return true;
 if(d.buy&&purchases()[d.buy])return true;
 if(a==='buyu'&&(curShow!==S.up[selUp]+1||SCR!=='upg'))return true;
 switch(a){
 case 'fly':startLevel(S.won?{L:60,md:'replay'}:{});break;
 case 'next':if(LAST&&LAST.boss&&!LAST.comic&&LAST.md==='story'){LAST.comic=1;comic(regionOf(LAST.L))}else startLevel();break;
 case 'retry':startLevel(LASTO?.md&&LASTO.md!=='story'?LASTO:{});break;
 case 'resume':if(mode==='pause')resumeFlight();break;
 case 'quit':resetInputs();OV=null;G=null;LASTO={};hangar();break;
 case 'land':if(mode==='leg')endlessOver();break;
 case 'salvo':case 'patch':if(mode==='leg')changeSector(a==='salvo');break;
 case 'nodeath':if(G?.rev&&mode==='over'&&!G.logged)afterDeath2();break;
 case 'revive':
  if(G?.rev&&mode==='over'&&!G.logged&&!G.rescued)rewarded('revive',()=>{
   if(mode!=='over'||G.logged||G.rescued)return;G.rescued=true;G.dead=0;G.hp=G.maxHp*.6;G.inv=3;G.eb=[];G.tg=[];G.lowSaid=0;setMusic(G.bossObj?'boss':'battle');resumeFlight()
  });break;
 case 'dbl':
  if(LAST&&!S.dbl&&!LAST.dbl&&mode==='over')rewarded('double',()=>{
   if(LAST.dbl||mode!=='over')return;LAST.dbl=true;S.coins+=LAST.coins;
   const entry=S.log.at(-1);
   if(G?.logged&&entry&&entry.l===LAST.L&&entry.score===LAST.coins)entry.score+=LAST.coins;
   bump('earned',LAST.coins);achCheck();save();sfx('buy');b.disabled=true;b.textContent='Doubled ✓';if($('earned'))$('earned').textContent='+'+2*LAST.coins
  });break;
 case 'endless':if(S.won)startLevel({md:'endless',L:31});break;
 case 'upg':upg();break;
 case 'hangar':hangar();break;
 case 'pin':S.pin=selPlane===S.pin?'':selPlane;save();planes();break;
 case 'spread':S.spread=!S.spread;save();planes();break;
 case 'side':S.side*=-1;save();crew();break;
 case 'offset':S.offset=({35:55,55:80,80:35})[S.offset];save();settings();break;
 case 'controls':controls();break;
 case 'today':mapFilter='today';missions();break;
 case 'skipcomic':if(inArchive)archive();else if(chapter===11)archive(true);else startLevel();break;
 case 'recap':archive(true);break;
 case 'archive':archive();break;
 case 'restore':restoreRights();break;
 case 'svcopy':{const t=$('svt');t.select?.();const manual=()=>toast('Select and copy the code above.');if(!navigator.clipboard?.writeText)manual();else navigator.clipboard.writeText(t.value).then(()=>toast('Save code copied.'),manual);break}
 case 'svload':previewSave(false);break;
 case 'backup':previewSave(true);break;
 case 'cancelSave':pendingSave=null;settings();break;
 case 'acceptSave':if(pendingSave)replacePilot(pendingSave);break;
 case 'reset':pendingReset=true;panel(`<div class="card"><h2>Start over?</h2><p>This resets flights, coins, crew, upgrades, records and medals. Permanent purchases stay with this device. A backup will be kept.</p><button class="go" data-a="settings">Cancel</button><button data-a="erase">Erase pilot progress</button></div>`,1);break;
 case 'erase':if(pendingReset){pendingReset=false;replacePilot(Object.assign(initial(),{ctrl:S.ctrl,left:S.left,offset:S.offset,calm:S.calm}))}break;
 default:return false
 }
 return true
}
bootPilot();
function albumStrip(l,labels){
 return photoStrip({pts:labels.map((label,j)=>({label,ok:!!(S.captures[l]&1<<j),shot:S.album[l+'-'+j]}))})
}
function comicStamp(r){
 const c=$('cmc').getContext('2d');c.save();c.translate(525,730);c.rotate(.12);
 c.fillStyle='#fffbec';c.strokeStyle='#281e1a';c.lineWidth=3;c.fillRect(-66,-34,132,88);c.strokeRect(-66,-34,132,88);
 const shot=S.album[(r*5+4)+'-2'];
 if(shot&&typeof Image!=='undefined'){
  const img=new Image(),frame=c.canvas;img.onload=()=>{if(frame!==$('cmc'))return;c.save();c.translate(525,730);c.rotate(.12);c.drawImage(img,-61,-29,122,78);c.restore()};img.src=shot
 }else{
  c.fillStyle='#234258';c.fillRect(-60,-28,120,59);c.fillStyle='#dca044';c.fillRect(-22,-7,44,32);c.fillRect(-14,-24,3,21);c.fillStyle='#273443';c.fillRect(-18,-3,26,10);
  c.fillStyle='#ffce5c';c.font='bold 11px sans-serif';c.textAlign='center';c.fillText(r===11?'HOME':'TX · '+fmt(r+1),0,46)
 }
 c.restore()
}
