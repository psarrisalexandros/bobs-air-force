/* Who may stand where. The terrain keeps three kinds of stretch free: the home strip, and a lane for bosses that sail or drive.
   Everything else on the ground claims its own space before it is placed. */
const SURFACE={ship:'s',carrier:'s',tank:'g'},OPEN_LEVELS=[22,32,52]; /* convoys that leave the road or cross open water */
function zoneList(){return BG.zones||(BG.zones=[])}
function zoneAdd(z){const q=zoneList();q.push(z);if(q.length>8)q.shift();WL.zones(q)}
function lastChunk(){return Math.max(-1,...BG.ch.keys(),...BG.pend)}
function bossLane(L,md,d0){
 const kind=SURFACE[BOSS[regionOf(L)][0]];
 if(md==='weekly')return kind&&{t:kind,a:d0+350,b:1e9};
 return L%5===0&&kind&&md!=='endless'?{t:kind,a:d0+1400+(sortieLength(L)-28)*40,b:1e9}:null;
}
/* Every flight leaves from its own clear strip. It is usually ready before the results screen closes. */
function homeAt(n,L,md){
 for(const z of zoneList())if(z.b>n*CH-40)z.b=n*CH-40;
 const d0=n*CH;zoneAdd({t:'h',a:d0-240,b:d0+560});
 const lane=bossLane(L,md,d0);if(lane)zoneAdd(lane);
 if(md!=='weekly'&&md!=='endless'&&(L===7||L===37))for(const a of [620,1300,1300+(THIRD(L)-22)*40])zoneAdd({t:'s',a:d0+a,b:d0+a+460}); /* room for the three boat convoys among the islands */
 if(md!=='weekly'&&md!=='endless'&&OPEN_LEVELS.includes(L))zoneAdd({t:'o',a:d0+230,b:d0+4200});
 return d0
}
function prepareHome(L){
 if(!L||L>60||regionOf(L)%6!==bgKind||regionOf(L)!==BG.seed||!BG.ready)return;
 const n=lastChunk()+1;homeAt(n,L,'story');BG.next={n,L,key:BG.key};
 for(let i=0;i<3;i++)chunkReq(n+i)
}
function newHome(L,md){
 const q=BG.next;BG.next=null;
 if(!BG.ch.size&&!BG.pend.size&&BG.dist===0){zoneList().length=0;homeAt(0,L,md)}
 else{
  let n=lastChunk()+1;
  if(q&&q.key===BG.key&&q.L===L&&(md==='story'||md==='replay')&&q.n>=BG.dist/CH)n=q.n;else homeAt(n,L,md);
  BG.dist=n*CH
 }
 refreshWorld()
}
function refreshWorld(){
 const a=Math.floor(BG.dist/CH),b=Math.floor((BG.dist+H+20)/CH);
 BG.queue=BG.queue.filter(q=>{if(q.n>=a)return true;BG.pend.delete(q.n);return false});
 BG.ready=true;for(let i=a;i<=b;i++)if(!BG.ch.has(i))BG.ready=false;
 worldStream()
}
/* A bridge can be far away. Its flight then starts from a strip in front of it. */
function bridgeHome(wb){
 const n=Math.floor((wb-H-800)/CH);homeAt(n,G.L,G.md);BG.dist=n*CH;G.d0=BG.dist;G.rw.wy=BG.dist+235;refreshWorld()
}
/* While the player is in the menus, the next strip gets ready out of sight. */
function keepHome(){
 if(mode==='play'||mode==='pause'||mode==='leg'||!BG.ready||regionOf(S.level)!==BG.seed)return;
 const q=BG.next;if(!q||q.L!==S.level||q.n<BG.dist/CH)prepareHome(S.level)
}
/* A patrol sector that ends with a sailing or driving boss is flown over the right terrain. */
function sectorWorld(leg){
 const region=leg%3===0&&SURFACE[BOSS[(leg/3-1)%12][0]]?(leg/3-1)%12:regionOf(G.L);initBg(1+region*5,1);
 for(const z of zoneList())z.b=Math.min(z.b,BG.dist+H+600);
 if(leg%3===0){const lane=SURFACE[BOSS[region][0]];if(lane)zoneAdd({t:lane,a:BG.dist+3700,b:1e9})}
 refreshWorld()
}
/* ---- claims on the ground ---- */
function laneDistance(f,x,wy,hh){let d=1e9;for(let w=wy-hh;w<=wy+hh;w+=Math.max(4,hh/3))d=Math.min(d,Math.abs(x-f(w,bgKind)));return d}
function groundType(x,wy){const i=gridAt(x,wy);return i<0?(bgKind===0?1:-1):TMPC.Mg[i]}
function footprint(x,wy,hw,hh,sea){
 const nx=Math.max(1,Math.ceil(hw/8)),ny=Math.max(1,Math.ceil(hh/8));
 for(let i=-nx;i<=nx;i++)for(let j=-ny;j<=ny;j++){const m=groundType(x+hw*i/nx,wy+hh*j/ny);if(sea?m!==1:m<0||m===1||m>=8)return false}
 return true
}
function claimed(x,wy,hw,hh){
 const n=Math.floor(wy/CH);
 for(let i=n-1;i<=n+1;i++){const c=BG.ch.get(i);if(c)for(const o of c.occ||[])if(Math.abs(o.x-x)<o.hw+hw&&Math.abs(o.wy-wy)<o.hh+hh)return true}
 return false
}
function openGround(x,wy,hw,hh,sea,near={}){
 if(x<24+hw*.5||x>416-hw*.5||(near.zone!==''&&(WL.busy(wy-hh,near.zone)||WL.busy(wy+hh,near.zone))))return false;
 if(!sea){
  if(WL.HAS.road[bgKind]&&laneDistance(WL.road,x,wy,hh)<hw+17)return false;
  if(WL.HAS.rail[bgKind]&&laneDistance(WL.rail,x,wy,hh)<hw+(near.rail||12))return false;
  if(WL.ridge(wy-hh,bgKind)>.02||WL.ridge(wy+hh,bgKind)>.02)return false
 }
 return footprint(x,wy,hw,hh,sea)&&!claimed(x,wy,hw,hh)
}
/* scenery with a plan: roads link villages, stations sit on the railway, bases hang off the road, bridges and tunnels where they are needed */
function worldFeatures(ch,c,rr){
 const n=ch.n,k=bgKind,wy0=n*CH,T=(x,wy)=>[x*TS,((n+1)*CH-wy)*TS],hasRoad=WL.HAS.road[k],hasRail=WL.HAS.rail[k],sea=!hasRoad;
 ch.occ=[];BG.ch.set(n,ch);
 const roofs=[['#e9dcc0','#b9a988'],['#d9c9a0','#a89468'],['#c9523a','#8a3324'],['#8a5a34','#5c3a20'],['#7c4a3a','#4a2c22'],['#dcc59a','#b89a68']][k],
  dirt=k===5?'#ceb48a':k===2?'#a8926a':'#9a8460',
  take=(x,wy,hw,hh,o)=>ch.occ.push({x,wy,hw,hh,...o}),
  inside=(wy,hh)=>wy-hh>=wy0+1&&wy+hh<=wy0+CH-1,
  house=(x,wy,a,w,l,rf)=>{const p=T(x,wy);c.save();c.translate(p[0],p[1]);c.rotate(a);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(-w/2+4,-l/2+5,w,l);c.fillStyle=rf[0];c.fillRect(-w/2,-l/2,w/2,l);c.fillStyle=rf[1];c.fillRect(0,-l/2,w/2,l);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(-.7,-l/2,1.4,l);c.restore();ch.houses.push([p[0],p[1],a,w,l,rf[0],k===5?1:0])},
  path=(pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((q,i)=>{const p=T(q[0],q[1]);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.stroke()},
  pad=(x,wy,w,l,col)=>{const p=T(x,wy);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(p[0]-w+3,p[1]-l+4,w*2,l*2);c.fillStyle=col;c.fillRect(p[0]-w,p[1]-l,w*2,l*2)},
  slot=(x,wy,pref,o)=>{const q=Object.assign({x,wy,pref,id:n+':'+ch.slots.length},o);ch.slots.push(q);return q},
  /* Try the planned spot first, then its neighbours. Nothing is forced in. */
  seatSlot=(x,wy,pref,r=15,water=false)=>{
   for(const [dx,dy]of [[0,0],[18,0],[-18,0],[0,26],[0,-26],[36,12],[-36,-12],[56,0],[-56,0],[30,60],[-30,-60]]){
    const X=x+dx,Y=wy+dy;if(!inside(Y,2)||!openGround(X,Y,r,r,water,{zone:'ho'}))continue;
    const q=slot(X,Y,pref);take(X,Y,r,r,{id:q.id});return q
   }
   return null
  },
  deck=(x,wy,pref,o)=>{const q=slot(x,wy,pref,o);return q},
  mark=(m,hw,hh,rail)=>{if(!inside(m.wy,0)||!openGround(m.x,m.wy,hw,hh,false,{rail}))return false;ch.marks.push(m);take(m.x,m.wy,hw,hh);return true};
 if(hasRoad){
  if(k===4){let pv=WL.ridge(wy0,k)>.5;for(let w=wy0+4;w<wy0+CH;w+=4){const t=WL.ridge(w,k)>.5;if(t!==pv){for(const f of[WL.rail,WL.road]){const x=f(w,k),p=T(x,w);c.fillStyle='#2a2a2c';c.fillRect(p[0]-11,p[1]-6,22,12);ch.marks.push({k:'portal',x,wy:w,up:t?1:0});take(x,w,22,24)}pv=t}}}
  if(hasRail&&WL.HAS.river[k]&&k!==4)for(const b of bridgesIn(wy0,wy0+CH)){const wm=(b[0]+b[1])/2,s=(WL.rail(wm+3,k)-WL.rail(wm-3,k))/6,len=b[1]-b[0]+16;ch.marks.push({k:'bridge',x:WL.rail(wm,k),wy:wm,a:Math.atan2(s,1),len});take(WL.rail(wm,k),wm,18,len/2+6)}
  /* The airfield is the largest thing here, so it chooses first. */
  if((k===2||k===5)&&n%3===1){
   const wy=wy0+CH/2,rx=WL.road(wy,k),list=rx<250?[1,-1]:[-1,1];
   for(const sd of list){
    let x=null;for(let off=78;off<=150;off+=6){const q=sd>0?rx+off-22:rx-off-22;if(q+22<92||q+22>352)continue;if(openGround(q+22,wy,62,130,false)){x=q;break}}
    if(x===null)continue;
    path([[rx,wy-40],[x+(sd>0?-10:40),wy-40]],k===2?'#4a4c50':dirt,6);pad(x+22,wy,64,131,k===5?'#bfa77c':'#7f8a66');
    const id='b'+n,o={own:id,dk:2.5};ch.props.push({k:'base',x,wy,id});take(x+22,wy,66,133);
    deck(x+72,wy+102,'fuel',{pad:id});deck(x+40,wy+104,'fuel',{pad:id});if(!LIVE3)paintStrip(c,...T(x+22,wy));deck(x-28,wy-96,'aa',{pad:id});deck(x+38,wy-10,'parked',{pad:id});deck(x+38,wy+18,'parked',{pad:id});deck(x+48,wy-108,'radar',o);deck(x+70,wy+32,'hangar',o);deck(x+70,wy-30,'hangar',o);break
   }
  }
  if(rr()<.62){const wy=wy0+70+rr()*(CH-140),rx=WL.road(wy,k),s=(WL.road(wy+3,k)-WL.road(wy-3,k))/6,ang=Math.atan2(s,1),cnt=7+Math.floor(rr()*8);
   if(WL.ridge(wy,k)<.2){
    const side=rr()<.5?-1:1;let home=false;
    for(const q of [side,-side])if(mark({k:k===5?'wtower':'church',x:rx+q*32,wy,a:-ang},9,17)){const p=T(rx+q*32,wy);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(p[0]-7,p[1]-12,22,30);home=true;break}
    if(hasRail)for(const q of [1,-1]){const sx=WL.rail(wy,k)+20*q;if(q>0&&Math.abs(sx-rx)>38&&mark({k:'station',x:sx,wy},9,24,8)){path([[rx,wy],[sx+8,wy]],dirt,4);pad(sx,wy,7,26,'#8f8d84')}}
    for(let i=0;i<cnt;i++){const al=(rr()-.5)*150,sd=rr()<.5?-1:1,off=25+rr()*26,y=wy+al,x=WL.road(y,k)+sd*off,w=10+rr()*5,l=15+rr()*9,turn=rr()<.3?1.57:0;
     if(!inside(y,8)||!openGround(x,y,7,7,false))continue;
     take(x,y,7,7);if(off>30)path([[WL.road(y,k),y],[x,y]],dirt,3);house(x,y,-ang+turn,w,l,roofs)}
    seatSlot(rx+(rr()<.5?-50:50),wy+(rr()-.5)*120,'aa');if(rr()<.5)seatSlot(rx+(rr()<.5?-36:36),wy+70,'radar');if(rr()<.6)seatSlot(rx+(rr()<.5?-66:66),wy+(rr()-.5)*70,'ammo')}}
  for(let i=0;i<2;i++){const wy=wy0+rr()*CH,x=WL.road(wy,k)+(rr()<.5?-1:1)*(40+rr()*90);seatSlot(x,wy,rr()<.5?'bunker':'aa',17)}
  if(k===3||k===5){const wy=wy0+40+rr()*(CH-80),x=40+rr()*360,kind=k===5?(n%4===2?'pyramid':'derrick'):'ftower',pyr=kind==='pyramid';
   if(mark({k:kind,x,wy},pyr?44:10,pyr?40:10)&&kind==='derrick')seatSlot(x+34,wy,'fuel',16)}
  groundArt(ch,c,rr,T,take)}
 else{
  /* Ships first, then platforms, then islands and rocks. */
  if(n%4===2)for(let i=0;i<5;i++){const x=110+rr()*220,wy=wy0+CH/2;if(!openGround(x,wy,62,152,true))continue;
   ch.props.push({k:'carrier',x,wy,id:'c'+n});take(x,wy,62,156);deck(x-29,wy+80,'aa',{dk:38});deck(x+11,wy-70,'aa',{dk:38});deck(x-16,wy+118,'radar',{own:'c'+n,dk:38});break}
  if(rr()<.45)seatSlot(70+rr()*300,wy0+60+rr()*(CH-120),'rig',26,true);
  if(k===1)for(let i=0;i<14;i++){const x=40+rr()*360,wy=wy0+rr()*CH;
   if(i<5){const a=rr()*3;if(inside(wy,8)&&openGround(x,wy,8,8,false)){take(x,wy,8,8);house(x,wy,a,10,14,roofs)}}
   else if(i<8)seatSlot(x,wy,i===5?'bunker':'aa');
   else if(i===8)mark({k:'lighthouse',x,wy},8,8)}
  if(k===0)for(let i=0;i<2;i++){const x=rr()*440,wy=wy0+12+rr()*(CH-24),r=(2+rr()*3)/TS;if(!openGround(clamp(x,30,410),wy,10,10,true))continue;
   const p=T(x,wy),E=(x,y,rx,ry,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill()},q=r*TS;E(p[0],p[1],q*2.2,q*1.6,'rgba(255,255,255,.35)');E(p[0],p[1],q,q*.8,'#5d5a52');E(p[0]-q*.3,p[1]-q*.3,q*.45,q*.35,'#8d897e');
   ch.marks.push({k:'rock',x,ty:p[1],wy,r});take(x,wy,8,8)}}
}
/* Late regions have marks on the ground. They belong to the ground, under everything that flies over it. */
function groundArt(ch,c,rr,T,take){
 if(!dusk)return;const k=bgKind,wy=ch.n*CH+60+rr()*(CH-120),x=70+rr()*300;
 const ring=(x,wy,r,col,w)=>{const p=T(x,wy);c.beginPath();c.arc(p[0],p[1],r*TS,0,TAU);c.strokeStyle=col;c.lineWidth=w*TS;c.stroke()};
 if(k===2&&openGround(x,wy,34,34,false)){ring(x,wy,30,'rgba(244,210,147,.34)',4);ring(x+10,wy+23,13,'rgba(244,210,147,.34)',3);take(x,wy,2,2)}
 if(k===5)for(let j=0;j<2;j++){const X=x+j*64-32,Y=wy+j*30,r=17+4*j;if(!openGround(X,Y,r,r,false))continue;const p=T(X,Y),E=(y,a,b,col)=>{c.beginPath();c.ellipse(p[0],p[1]+y,a*TS,b*TS,0,0,TAU);c.fillStyle=col;c.fill()};E(0,r,r*.66,'rgba(57,30,50,.3)');E(8,r-1,r*.6,'rgba(255,222,160,.18)')}
}
/* ---- units that arrive during the flight ---- */
const UNIT={zone:''},AFLOAT={boat:1,tboat:1,sub:1,rig:1},ON_LAND={aa:1,radar:1,fuel:1,truck:1,tank:1,bunker:1,sam:1,slight:1,treegun:1,silo:1,camel:1,ammo:1,hangar:1,biker:1,parked:1};
const unitWorld=e=>e.wy!==undefined?[e.wx,e.wy]:[e.x+220-W/2-G.gx,H-e.y+BG.dist];
function unitClear(e,x,wy,r){
 for(const o of G.en)if(o!==e&&o.ground&&!o.gone&&!o.road&&!o.rail){const q=unitWorld(o);if(Math.hypot(q[0]-x,q[1]-wy)<r+o.r+2)return false}
 return true
}
function seatUnit(e){
 if(!e.ground||e.road||e.rail!==undefined||e.mb||e.slot||e.own||!BG.ready)return;
 const sea=!!AFLOAT[e.k];if(!sea&&!ON_LAND[e.k])return;
 const lane=sea&&!e.mc&&!e.tag&&(G.L===32||e.k==='tboat'&&(G.L===7||G.L===37)); /* the two convoy columns need the whole lane */
 if(e.k==='camel')e.x=e.x0;
 const at=unitWorld(e),r=e.r,tb=e.k==='tboat',long=tb||e.k==='boat'?r+6:r;
 const fits=(x,wy)=>{if(lane)return false;if((G.L===22||G.L===52)&&!e.tag&&!e.mc&&x>131-r-14&&x<309+r+14)return false;
  if(!openGround(x,wy,tb?r+10:r,long,sea,UNIT)||!unitClear(e,x,wy,r))return false;
  if(tb)for(let w=40;w<=440;w+=40)if(!openGround(x,wy-w,r+10,20,true,UNIT))return false;
  return true
 };
 const place=(x,wy)=>{const dx=x-at[0],dy=wy-at[1];if(e.wy!==undefined){e.wx+=dx;e.wy+=dy}e.x+=dx;e.x0+=dx;if(e.wy===undefined)e.y-=dy;if(e.cy!==undefined)e.cy-=dy};
 for(let up=0;up<=(e.mc?120:200);up+=40)for(let d=0;d<=200;d+=20)for(const s of d?[1,-1]:[1]){
  const x=at[0]+s*d,wy=at[1]+up;if(x<70||x>370||!fits(x,wy))continue;
  place(x,wy);
  if(tb){let a=46;const ok=a=>{for(let w=0;w<=440;w+=35)for(const q of [-1,1])if(!openGround(x+q*a,wy-w,r,18,true,UNIT))return false;return true};while(a>10&&!ok(a))a-=12;e.sway=Math.max(6,a)}
  if(e.k==='camel'){let m=0;while(m<180&&openGround(x+e.dir*(m+6),wy,r,r,false,UNIT))m+=6;e.limit=e.x0+e.dir*m}
  return
 }
 /* No room at all: a boat becomes a seaplane, anything else stays home. */
 if(sea){if(e.mc||e.tag){for(let d=0;d<=200;d+=10)for(const s of [1,-1])for(let up=0;up<=300;up+=30){const x=at[0]+s*d,wy=at[1]+up;if(x>40&&x<400&&footprint(x,wy,r,r,true)&&unitClear(e,x,wy,r)){place(x,wy);e.sway=0;return}}}
  else{Object.assign(e,{k:'seaplane',ground:false,r:13,dir:e.x<W/2?1:-1,hp:4*G.hm,max:4*G.hm});delete e.dive;delete e.dk}return}
 if(!e.tag&&!e.mc){e.gone=2;G.spawned--;return}
 /* A target of the mission must arrive: over water it comes on a pontoon. */
 if(groundType(...at)!==1)return;
 const R0=r*1.6;e.barge={};
 for(let up=0;up<=80;up+=40)for(let d=0;d<=180;d+=15)for(const s of [1,-1]){const x=at[0]+s*d,wy=at[1]+up;if(x>70&&x<370&&footprint(x,wy,R0,R0,true)&&!claimed(x,wy,R0,R0)&&unitClear(e,x,wy,R0))return place(x,wy)}
}
/* One line of traffic: nobody drives through the vehicle in front, and everybody waits for the train. */
function traffic(dt){
 airRoom(dt);
 for(const e of G.en)if(e.k==='tboat')e.hold=G.en.some(o=>o!==e&&o.ground&&!o.gone&&o.y>e.y&&o.y-e.y<e.r+o.r+16&&Math.abs(o.x-e.x0)<(e.sway??46)+e.r+o.r);
  else if(e.k==='camel')e.hold=G.en.some(o=>o!==e&&o.ground&&!o.road&&o.rail===undefined&&!o.gone&&Math.abs(o.y-e.y)<e.r+o.r+1&&(o.x-e.x)*e.dir>0&&(o.x-e.x)*e.dir<e.r+o.r+4);
 const q=G.en.filter(e=>e.road&&!e.rail&&!e.gone);if(!q.length)return;
 q.sort((a,b)=>a.wy-b.wy);
 for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i];if(!!a.portal!==!!b.portal)continue;const gap=(a.r+b.r)*1.12+3;if(b.wy-a.wy<gap)b.wy=b.wy>H+BG.dist-8?a.wy+gap:Math.min(a.wy+gap,b.wy+75*dt)}
 const tr=G.tr;if(!tr||!WL.HAS.rail[bgKind])return;
 for(const e of q){const ahead=Math.abs(WL.road(e.wy-e.r,bgKind)-WL.rail(e.wy-e.r,bgKind))<e.r+10,on=Math.abs(WL.road(e.wy,bgKind)-WL.rail(e.wy,bgKind))<e.r+4;
  if(ahead&&!on&&tr.wy<e.wy+60&&tr.wy+190>e.wy-40&&!tr.dead)e.wy+=(e.v||0)*dt}
}

/* The big slow flyers keep off each other's wings. Small ones may cross, they are gone in a second. */
const WIDE={heavy:1.45,ufo:1.35,heli:1.5,balloon:1.2,gondola:1.5};
function airRoom(dt){
 const q=G.en.filter(e=>WIDE[e.k]&&!e.gone&&!e.tag&&!e.mc&&e.y<H);
 for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){
  const a=q[i],b=q[j],need=a.r*WIDE[a.k]+b.r*WIDE[b.k],dx=b.x-a.x,dy=b.y-a.y;
  if(Math.abs(dy)>=need||dx*dx+dy*dy>=need*need)continue;
  const v=Math.min((a.y<0||b.y<0?150:a.path||b.path?130:70)*dt,(Math.sqrt(need*need-dy*dy)-Math.abs(dx))/(a.path||b.path?1:2)),s=dx>0||!dx&&i%2?1:-1;
  for(const [e,d]of [[a,-s],[b,s]]){if(e.k==='gondola'||e.path)continue; /* one hangs on its cable, the squadron leader keeps its course */
   if(e.dir&&(e.x>40||d>0)&&(e.x<W-40||d<0))e.dir=d;const x=clamp(e.x+d*v,24,W-24)-e.x;if(!x&&(a.path||b.path))e.y-=Math.min(40,e.y+60)*dt*3;e.x+=x;if(e.x0!==undefined)e.x0+=x}
 }
}

function bargeModel(){
 const root=new THREE.Group();G3=root;const st=dull(0x7d858d),dk=dull(0x3b4249),ye=dull(0xd9b23a,.8);
 B3(2,.3,2,st,[0,0,0]);B3(1.8,.04,1.8,dk,[0,.16,0]);
 for(const q of [-1,1]){B3(1.9,.05,.08,ye,[0,.19,q*.9]);B3(.08,.05,1.9,ye,[q*.9,.19,0]);V3(.14,.14,2.1,dk,[q*1.02,-.02,0])}
 return root
}
