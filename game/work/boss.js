// Campaign bosses only. Weekly uses the original makeBoss, bossStep2 and projectile collisions.
const OPS=[
 ['Cross the gap in the salvos','Keep a lane open between the shells.'],
 ['Lift or tower? Line up to choose','Lift first slows takeoffs. Tower first cuts tracking.'],
 ['Break the tracks','Dodge the dust trail, then hit the rear armour.'],
 ['Find the open lane','Two arrows mark the first safe gap.'],
 ['Watch the gondola shadow','Leave the rings before the wreckage falls.'],
 ['Read the smoke','Only the smoking trail leads to the tank.'],
 ['Choose a mirror','Break a mirror to open that side. The return sweep reverses.'],
 ['Pick an engine','The deck banks. Follow the shadow and fire between launches.'],
 ['Cracks burst. Stripes roll.','Dodge a ring or get out of the rolling lane.'],
 ['Break the tractor beam','Fly diagonally out of the beam to expose the transmitter.'],
 ['Cut both cables','Watch the swinging gondola and the rocket lanes.'],
 ['Two craters. Two rifts. One core.','Follow the gaps in the meteor shower.']
];
function campaign(){return G&&(G.md==='story'||G.md==='replay')}
function initBoss(b){
 const r=regionOf(G.L);
 Object.assign(b,{ops:r+1,age:0,safe:0,next:1.55,cycle:0,turn:0,first:-1,phaseAt:0,choice:0,series:[],damageBank:0});
 // The first ship keeps all five points. Damage is scaled on the other bosses only for very heavy builds.
 const scale=G.md==='endless'?.42:[.55,1,.86,1,1,.94,1.08,1.12,1.19,1.32,1.48,1.68][r]*bossStretch(r);
 for(const p of b.pts){p.max*=scale;p.hp=p.max}
 const pair={1:[1,0],2:[1,2],6:[2,3],7:[1,3],10:[1,2],11:[1,2]}[r];
 b.pair=pair||null;if(pair)b.act=pair[0];
 if(r===11){b.order=[1,2,3,4,0];b.act=1}
 if(r===2)b.order=[1,2,0,3,4];
 if(r===10)b.order=[1,2,3,4,0];
 if(G.md==='endless')G.boss=true;
}
function effectiveHit(b,d){
 if(b.ops===1)return d;
 if(b.ops===12&&b.series.length===4&&!b.exposed)return 0;
 if(b.buried&&!b.open)return d*.15;
 if(b.exposed>0)d*=1.6;
 const p=b.pts[b.act],r=b.ops-1;
 if(r>=6&&G.md!=='endless'){
  // Keep powerful weapons useful while giving a readable attack cycle at the end of the campaign.
  const window=[0,0,0,0,0,0,3,3.8,4,4.6,5.3,10.6][r]*bossStretch(r);
  const cap=p.max*(.1+Math.max(0,b.age-b.phaseAt)*.90/window);
  const available=Math.max(0,cap+(p.carry||0)-(p.max-p.hp));const paid=Math.min(available,d);
  if(r===11)b.damageBank=Math.min(p.max*.24,b.damageBank+(d-paid)*.15);
  return paid
 }
 return d
}
function nextPoint(b,remaining,old){
 if(b.first===-1)b.first=b.act;
 b.series.push(b.act);b.phaseAt=b.age;bossCalls(remaining.length);
 if(b.ops===12&&b.series.length===4){b.next=b.age+.45;b.exposed=0;b.safe=.35;b.laneTime=0;G.tg=[];warnFlight('Core unlocking',.45)}
 b.choice=0;
 if(remaining.length===2){b.next=b.age+1.6;b.turn=0;b.cycle=0;b.safe=.66;b.scan=null;G.eb=G.eb.filter(q=>q.y>H*.68);b.beam=false}
 if(b.ops===12&&b.damageBank>0){const target=b.order.find(i=>remaining.includes(i));const q=b.pts[target];q.carry=Math.min(q.hp*.15,b.damageBank);q.hp-=q.carry;b.damageBank=0}
 if(b.order)return b.order.find(i=>remaining.includes(i));
 if(b.ops===2&&remaining.length===4)return 2;
 return remaining[Math.floor(Math.random()*remaining.length)]
}
function bossZone(x,y,r,time,d,type='blast'){
 telegraph(clamp(x,12,W-12),clamp(y,45,H-15),r,time,d,type);
 const q=G.tg[G.tg.length-1];q.boss=true;return q
}
function zoneImpact(q){
 if(q.kind==='bolt'&&G.fr&&[13,38].includes(G.L)&&Math.hypot(G.fr.x-q.x,G.fr.y-q.y)<q.r+14){G.ms.struck=true;G.fr.hp-=q.d}
 if(q.kind==='crack')for(let j=0;j<12;j++)eShoot(q.x,q.y,j*TAU/12,115);
 if(q.kind==='stripe')for(let j=-1;j<2;j++)eShoot(q.x+j*15,q.y,Math.PI/2,125);
 if(q.kind==='rock'&&G.L===57){for(const e of G.en)if(e.mc&&Math.hypot(e.x-q.x,e.y-q.y)<95)hurt(e,1000)}
}
function bossFlight(b,dt){
 if(!b.in||G.dead)return;
 const r=b.ops-1,phase=b.ph===2,py=clamp(G.py,120,H-70),power=(15+G.L*.23)*(G.md==='endless'?.75:1);
 b.age+=dt;b.safe=Math.max(0,b.safe-dt);b.exposed=Math.max(0,(b.exposed||0)-dt);
 if(!b.brief){b.brief=1;warnFlight(OPS[r][0],2.3)}
 if(b.pair&&b.first<0&&!G.auto&&!b.order){
  let j=b.pair.reduce((a,i)=>Math.abs(b.x+b.pts[i].x-G.px)<Math.abs(b.x+b.pts[a].x-G.px)?i:a);
  if(j!==b.act&&Math.abs(G.px-b.x-b.pts[j].x)<26){b.choice+=dt;if(b.choice>.18){b.act=j;b.choice=0}}else b.choice=0
 }
 const direction=b.cycle%2?1:-1;
 if(b.kind==='zep'&&b.act===3)b.x=Math.max(161,b.x);
 if(r===7&&b.first>=0)b.bank=(b.first===1?-1:1)*.14;
 if(r===2&&phase){
  const u=(b.age-(b.chargeStart??=b.age))%6;
  b.dust=u>2.6&&u<3.8;b.y=130+Math.min(190,H*.26)*clamp(Math.min((u-3.8)*1.8,(6-u)*.74),0,1);
  if(u>3.8&&u<4.5&&Math.abs(G.px-b.x)<52&&G.py<b.y+55)damage(power);
  if(u>4.5)b.exposed=.22
 }
 if(r===5){
  const u=b.age%7;
  b.buried=u>3.2&&u<5.4;b.open=b.buried&&Math.abs(G.px-(b.cycle%2?82:W-82))<34;
  if(b.open){b.interrupt=true;b.exposed=2}
  if(!b.buried&&u<1)b.interrupt=false;
  if(b.buried)b.x=b.cycle%2?82:W-82
 }
 if(r===9&&phase){
  const u=b.age%7;b.draft=u>2.3&&u<4.2;b.beam=u>4.2&&!b.escaped;
  if(u<1)b.escaped=false;
  if(b.beam){
   const dx=b.x-G.px,dy=b.y+50-G.py,v=plane().speed*.36*dt/Math.max(1,Math.hypot(dx,dy));
   G.px+=dx*v;G.py+=dy*v;
   if(Math.abs(dx)>95||G.roll){b.escaped=true;b.exposed=2;b.beam=false;warnFlight('Transmitter exposed',1.4)}
  }
 }
 if(r===10&&b.first!==-1)b.bank=(b.first===1?-1:1)*.12;
 if(r===10&&phase){
  b.swing=[b.x+118*Math.sin(b.age*2),b.y+142+20*Math.cos(b.age*4)];
  if(Math.hypot(G.px-b.swing[0],G.py-b.swing[1])<28)damage(power)
 }
 if(b.scan){
  let s=b.scan;s.t+=dt;
  if(s.t>1.3){s.x=s.from+(s.to-s.from)*Math.min(1,(s.t-1.3)/2.3);if(Math.abs(G.px-s.x)<11)damage(power)}
  if(s.t>3.7)b.scan=null
 }
 if(r===5&&b.buried&&!b.open&&b.age%7>4.96&&b.age%7<5.16&&!b.interrupt){
   b.interrupt=true;for(let j=-1;j<2;j++)eShoot(b.x+j*18,b.y+30,Math.PI/2,165)
 }
 if(b.age<b.next)return;
 let wait=phase?3.05:4.7;
 const point=b.pts[b.act];if(!point)return;
 const fan=(x,y,n,gap)=>{for(let i=0;i<n;i++){const a=.18+i*(Math.PI-.36)/(n-1);if(Math.abs(a-gap)>.2)eShoot(x,y,a,117+G.L)}};
 const lanes=(safe,n=5)=>{const dx=W/n;for(let i=0;i<n;i++)if(i!==safe)bossZone((i+.5)*dx,py,dx*.46,1.6,power,'row');b.lane=(safe+.5)*dx;b.laneTime=1.6;b.guided=r===11&&G.escortIntel};
 b.laneTime=0;
 switch(r){
 case 0:
  if(phase){const gap=Math.PI*.5+direction*.32;b.gap=gap;b.gapAt=b.age;fan(b.x,b.y+48,13,gap);b.salvo={gap,t:.48};wait=4.5} break;
 case 1:
  if(phase||b.cycle>0){spawn(b.first===0?'zig':'grunt',b.x-29,b.y-20,{to:0});wait=b.first===1?4.7:2.55}
  if(b.first!==0&&phase)eShoot(b.x+28,b.y,Math.PI/2,128,1);break;
 case 2:
  if(phase){warnFlight('Dust trail • dodge the charge',1.3);fan(b.x,b.y,14,1.57);wait=6}
  else bossZone(G.px,py,34,1.65,power);break;
 case 3:lanes((b.cycle*2+2)%5);b.guided=b.cycle===0;wait=phase?3.4:4.4;break;
 case 4:
  bossZone(G.px,py,phase?48:38,1.65,power,'egg');
  if(phase)bossZone(G.px+direction*70,py-92,34,2.1,power,'egg');break;
 case 5:if(!b.interrupt){bossZone(G.px,py,52,1.7,power,'sand');fan(b.x,b.y,9,1.57)}wait=3.5;break;
 case 6:{let lo=b.first===2?92:20,hi=b.first===3?W-92:W-20;
  b.scan={from:direction===1?lo:hi,to:direction===1?hi:lo,t:0,x:direction===1?lo:hi};wait=4.6;warnFlight('Mirror sweep',1.1);break}
 case 7:spawn('jet',clamp(b.x+(b.bank||0)*300,35,W-35),b.y+30,{x0:b.x,drift:(b.bank||0)*300});if(phase)fan(b.x,b.y,9,Math.PI/2+(b.bank||0));wait=phase?2.9:4;break;
 case 8:
  bossZone(G.px,py-110,34,1.65,power,b.cycle%2?'stripe':'crack');
  if(phase)bossZone(G.px+direction*90,py-100,30,1.9,power,b.cycle%2?'crack':'stripe');wait=3.5;break;
 case 9:if(!b.exposed)fan(b.x,b.y+45,12,b.beam?Math.PI/2:Math.PI*.32);break;
 case 10:
  if(phase){for(let j=-1;j<2;j++)eShoot(b.x+j*41,b.y+32,Math.PI/2+j*.25,148,1)}
  else bossZone(G.px,py,48,1.65,power,'egg');break;
 case 11:
  if(b.series.length<2){const left=b.series.length===0;b.scan={from:left?0:360,to:left?283:77,x:left?0:360,t:0};wait=4.5}
  else if(b.series.length<4){const gap=(b.cycle*2+1)%5;lanes(gap);
   for(let j=0;j<5;j++)if(j!==gap)for(let k=-1;k<=1;k++)eShoot(36+j*72+k*16,100,Math.PI/2,145);
   wait=3.25}
  else{warnFlight('Core open • fire!',1.55);b.exposed=1.8;wait=4;fan(b.x,b.y,13,Math.PI/2)}
  break
 }
 b.cycle++;b.next=b.age+wait
}
function secondSalvo(dt){
 const b=G.bossObj;if(!b?.ops)return;
 b.laneTime=Math.max(0,(b.laneTime||0)-dt);
 if(b.salvo&&(b.salvo.t-=dt)<=0){for(let i=0;i<13;i++){const a=.18+i*(Math.PI-.36)/12;if(Math.abs(a-b.salvo.gap)>.23)eShoot(b.x,b.y+44,a,126)}b.salvo=null}
}

