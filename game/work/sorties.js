/* ---- longer sorties ----
   Missions 1-3 keep their own length. From mission 4 on, the first 45 seconds are followed by a second act with new formations. */
function longSortie(L){return L>3}
function sortieLength(L){return L===1?40:L<=3?43:L===5?42:L%5===0?58:76}
/* The third column of the convoy missions. */
function thirdColumn(){return G.ms.k==='convoy'&&longSortie(G.L)&&G.md!=='weekly'&&G.md!=='endless'}
const THIRD=L=>L===32?30:42;
function convoySize(){return thirdColumn()?12:8}
/* Formations. Every craft of a formation follows a path instead of the habit of its kind. */
function flyPath(e,dt){
 const p=e.path,t=e.t-(p.wait||0);
 if(p.k==='cross'){
  if(t<0)return;
  const u=t*p.v/(W+80);e.x=(p.dir>0?-40:W+40)+p.dir*u*(W+80);e.y=p.y+p.dip*Math.sin(Math.PI*clamp(u,0,1));
  if(u>=1)e.gone=2
 }else if(p.k==='snake'){e.y+=58*dt;e.x=W/2+p.a*Math.sin(e.y*.0165+p.ph)}
 else if(p.k==='wall')e.y+=62*dt;
 else if(p.k==='lead'){
  if(t<p.stay){e.y+=(p.y-e.y)*Math.min(1,dt*1.5);p.s=(p.s||0)+dt;e.x=W/2+112*Math.sin(p.s*.62+p.ph)}else e.y+=95*dt
 }else if(p.k==='wing'){
  const o=p.of;if(o&&!o.gone&&o.t<o.path.stay){e.x+=(o.x+p.dx-e.x)*Math.min(1,dt*3);e.y+=(o.y+p.dy-e.y)*Math.min(1,dt*3)}else{e.path={k:'wall'}}
 }
}
/* In the first ten missions the aircraft is still slow and thin: the formations come, but they shoot half as often. */
function gentle(){return G.L<11}
function flyer(k,x,y,path,o={}){if(gentle()&&o.ft)o.ft*=3;spawn(k,x,y,{path,...o});return G.en[G.en.length-1]}
function small(){const L=G.L;return L>=31?'drone':['seaplane','seaplane','duster','zig','zig','duster'][bgKind]}
function squad(){return gentle()?3+(G.L>7):4+Math.min(4,Math.floor(G.L/13))}
const RAIDS={
 cross(side=Math.random()<.5?1:-1){
  const n=squad();warnFlight(side>0?'Raid from the left':'Raid from the right');G.signal={x:side>0?22:W-22,time:2};
  for(let i=0;i<n;i++)flyer('grunt',-60,-60,{k:'cross',dir:side,v:112,y:95+(i%2)*34,dip:95,wait:1.6+i*.42},{ft:R(2.4,4.5)});
  if(G.L>=21)for(let i=0;i<n-2;i++)flyer('grunt',-60,-60,{k:'cross',dir:-side,v:112,y:70+(i%2)*30,dip:60,wait:5+i*.42},{ft:R(6,8)})
 },
 snake(){
  const n=squad()+2,ph=R(0,TAU),k=small();warnFlight('Snake formation');
  for(let i=0;i<n;i++)flyer(k,W/2,-30-i*27,{k:'snake',a:118,ph},{ft:R(1.5,4)})
 },
 wall(){
  const gap=1+Math.floor(Math.random()*5),k=G.L>=11&&G.L%2?'jet':'grunt';warnFlight('Fighter wall • find the gap');
  for(let row=0;row<(G.L>=16?2:1);row++)for(let i=0;i<7;i++)if(Math.abs(i-(row?6-gap:gap))>.5)flyer(k,36+i*48,-30-row*150,{k:'wall'},{ft:R(1.2,3)})
 },
 hunt(){
  warnFlight('Hunters inbound');const n=3+Math.min(4,Math.floor(G.L/12));
  for(let i=0;i<n;i++)spawn('kami',i%2?W-34:34,-30-i*46)
 },
 /* The squadron leader stays until it falls, and carries supplies. */
 lead(){
  const L=G.L;warnFlight('Squadron leader ahead');
  const e=flyer('heavy',W/2,-45,{k:'lead',y:128,ph:R(0,TAU),stay:20},{leader:1,ft:2.4});e.hp=e.max=e.max*(L<11?1.5:3.4);e.r=25;
  for(const d of L>=16?[-1,1,-2,2]:[-1,1])flyer(L>=11?'jet':'grunt',W/2+d*46,-75,{k:'wing',of:e,dx:d*44,dy:-20-Math.abs(d)*6},{ft:R(2.5,4.5)})
 },
 flak(){
  /* Camera missions have no guns: the answer is where to fly. */
  const safe=Math.floor(Math.random()*5),power=7+G.L*.13;warnFlight('Flak belt • find the gap');
  for(let j=0;j<2;j++)for(let i=0;i<5;i++)if(i!==safe)telegraph((i+.5)*W/5,clamp(G.py,160,H-90)-j*78,W/10*.92,2+j*.35,power,'row')
 }
};
function raid(at,k,arg){onceAt('raid'+at,at,()=>{G.spT=Math.max(G.spT,3.2);RAIDS[k](arg)})}
function supply(at,k){onceAt('supply'+at,at,()=>{const q=k||(G.hp<G.maxHp*.85?'fix':'shield');G.pk.push({x:R(90,W-90),y:-10,t:0,k:q})})}
/* The second act, by kind of mission. */
function secondAct(){
 const L=G.L,m=G.ms;if(!longSortie(L))return;
 if(gentle()){supply(24);supply(41)}const turn=gentle()?0:Math.floor(L/5)%3,mix=[['snake','cross'],['wall','snake'],['cross','wall']][turn];
 switch(m.k){
 case 'boss':raid(L===5?18:16,mix[0]);raid(30,mix[1]);if(L>5)raid(44,'hunt');supply(L===5?37:53);break;
 case 'convoy':
  if(!G.flag.third&&G.t>THIRD(L)-2){G.flag.third=true;warnFlight('Wave 3 • '+(L===22?'Tunnel opens':bgKind<2?'Left':'Follow the road'));G.signal={x:bgKind<2||L===22||L===52?91:180,time:2}}
  raid(33,mix[0]);raid(57,'lead');supply(51);break;
 case 'escort':
  guardWave(-1,L===18?43:40,L===18?'heli':L===58?'drone':'kami');guardWave(1,57,L===18?'heli':L===58?'drone':'kami');
  raid(33,mix[0]);raid(48,mix[1]);raid(65,'hunt');supply(52);break;
 case 'recon':
  raid(13,'flak');raid(29,mix[0]);raid(37,'flak');raid(51,mix[1]);supply(24,'shield');supply(44);supply(58,'shield');break;
 case 'bridge':
  raid(46,mix[0]);raid(59,'lead');supply(50);break;
 default:
  raid(33,mix[0]);raid(45,mix[1]);raid(59,'lead');supply(55)
 }
}
/* Bosses take longer, and call for help on the way: a formation at three parts left, supplies at two. */
function bossStretch(r){return G.md==='endless'?1:r===0?1:r===1?1.4:r===11?1.45:2.2}
function bossCalls(left){
 if(!campaign()||!longSortie(G.L))return;
 if(left===3){const L=G.L,n=squad();for(let i=0;i<n;i++)flyer(small(),W/2,-30-i*27,{k:'snake',a:135,ph:L},{ft:R(2,4.5)})}
 if(left===2)G.pk.push({x:R(90,W-90),y:-10,t:0,k:G.hp<G.maxHp*.85?'fix':'shield'})
}
function comboPay(){return Math.min(longSortie(G.L)&&G.md!=='endless'?6:8,Math.floor(G.combo/5))}
/* ---- the shield shows its hits: one ring for each ---- */
function shieldHit(){
 const n=--G.tmp.shield;G.ring={i:n};G.inv=.4;sfx('hit');
 G.pickup=[n?'SHIELD '+n+'/3':'SHIELD GONE',1.8]
}
function drawShield(c,dt=1/60){
 const n=G.tmp.shield,R0=[27,36,45],col=['#ffd45e','#8dffb0','#7ee6ff'];
 const ring=(r,i,a,w)=>{c.globalAlpha=a*.35;c.lineWidth=w*2.6;c.strokeStyle=col[i];c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.globalAlpha=a;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()};
 if(n){c.globalAlpha=.16;c.fillStyle=col[n-1];c.beginPath();c.arc(0,0,R0[n-1],0,TAU);c.fill();for(let i=0;i<n;i++)ring(R0[i],i,.9,2.4)}
 const g=G.ring;if(g){const u=(G.runClock-(g.at??=G.runClock))/.45;if(u>=1)G.ring=null;else if(!S.calm)ring(R0[g.i]+26*u,g.i,(1-u)*.9,3)}
 c.globalAlpha=1
}
