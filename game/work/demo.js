/* ---- hangar previews: each weapon shows what it really does in flight ---- */
const isBomb=k=>k==='bomb'||k==='cluster';
/* Same sizes as useBomb(). The pattern of the bomblets is one real drop, kept still so that levels can be compared. */
const BLAST=[0,135,175,215,275,999],BOMBLETS=[0,6,12,24];
const SPREAD=(()=>{const q=[];let a=7;const r=()=>(a=(a*16807)%2147483647)/2147483647;
 while(q.length<24){let best=null,bd=-1;for(let i=0;i<5;i++){const p=[(r()*2-1)*165,(r()*2-1)*185],d=Math.min(999,...q.map(o=>Math.hypot(o[0]-p[0],o[1]-p[1])));if(d>bd){bd=d;best=p}}q.push(best)}return q})();
const DUMMY=[['tank',166,262],['grunt',238,212],['tank',100,352],['grunt',84,206],['tank',286,344],['grunt',176,118],['tank',56,86],['grunt',310,112],['tank',304,470],['grunt',40,452],['tank',214,38]];
function fireball(c,x,y,r,age,col){
 if(age<0||age>1)return;const g=1-Math.pow(1-Math.min(1,age/.32),3),a=clamp(1.25-age*1.25,0,1);
 c.save();c.globalAlpha*=a;
 for(let i=8;i>=0;i--){const w=i*2.4+x,d=i?r*(.34+.2*(i%3)/2)*g:0,R=r*g*(i?.44+.05*(i%3):.7),X=x+Math.cos(w)*d,Y=y+Math.sin(w)*d,q=c.createRadialGradient(X,Y,0,X,Y,R+1);
  q.addColorStop(0,age<.45?'#fffbe6':'#ffd27a');q.addColorStop(.45,col);q.addColorStop(1,'rgba(255,90,30,0)');c.fillStyle=q;c.beginPath();c.arc(X,Y,R+1,0,TAU);c.fill()}
 c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(x,y,r*g,0,TAU);c.stroke();c.restore()
}
function fields(c,y){
 c.fillStyle='#5f8a44';c.fillRect(0,0,360,600);c.save();c.translate(0,y%600);
 for(const o of [0,-600]){c.fillStyle='#6d9a4c';c.fillRect(0,o,128,250);c.fillStyle='#a8a150';c.fillRect(244,300+o,116,300);c.fillStyle='#557d3d';c.fillRect(0,400+o,110,200);c.fillStyle='#b9a77c';c.fillRect(196,o,17,600)}c.restore()
}
/* One phone screen, 360 x 600 of the game: the bomb drops, and the burnt area stays to be read. */
function bombScreen(c,k,v,id,t){
 const cx0=180,cy0=300,py=490,cl=k==='cluster',n=cl?BOMBLETS[v]:1,at=.75,gap=.06,end=at+n*gap,u=S.calm?end+.95:t%(end+2.6);
 const hits=cl?SPREAD.slice(0,n).map((p,i)=>[cx0+p[0],cy0+p[1],80,at+i*gap]):[[cx0,cy0,BLAST[v],at]],col=!cl&&v===5?'#eaff7a':'#ffb13c';
 fields(c,0);
 /* what it reached */
 const nuke=!cl&&v===5;
 for(const h of hits){const a=clamp((u-h[3]-.15)*4,0,1);if(!a)continue;c.globalAlpha=a;
  c.fillStyle=cl?'rgba(255,140,40,.26)':'rgba(255,140,40,.36)';
  if(nuke)c.fillRect(0,0,360,600);else{c.beginPath();c.arc(h[0],h[1],h[2],0,TAU);c.fill()}
  const sr=cl?24:Math.min(h[2],330)*.42,g=c.createRadialGradient(h[0],h[1],0,h[0],h[1],sr);g.addColorStop(0,'rgba(25,16,10,.85)');g.addColorStop(.6,'rgba(35,24,14,.6)');g.addColorStop(1,'rgba(35,24,14,0)');c.fillStyle=g;c.beginPath();c.arc(h[0],h[1],sr,0,TAU);c.fill();c.globalAlpha=1}
 for(const d of DUMMY){
  const hit=hits.find(h=>Math.hypot(d[1]-h[0],d[2]-h[1])<h[2]+14&&u>h[3]+.12);if(hit)continue;
  c.save();c.translate(d[1],d[2]);drawEnemy(c,{k:d[0],era:0,ground:d[0]==='tank',r:d[0]==='tank'?19:17,aim:1.57},t);c.restore()}
 for(const h of hits){const a=clamp((u-h[3]-.15)*4,0,1);if(!a||nuke)continue;c.globalAlpha=a;c.strokeStyle=cl?'rgba(255,233,160,.55)':'#ffe9a0';c.lineWidth=cl?2.5:5;c.setLineDash(cl?[]:[14,10]);c.beginPath();c.arc(h[0],h[1],h[2],0,TAU);c.stroke();c.setLineDash([]);c.globalAlpha=1}
 c.save();c.translate(cx0,py);drawPlane(c,id,44,{t,live:1});c.restore();
 /* on its way down */
 for(const h of hits){const s=h[3]-.5,w=(u-s)/.5;if(w<=0||w>=1)continue;c.save();c.translate(cx0+(h[0]-cx0)*w,py-24+(h[1]-py+24)*w-(!cl&&v===1?60*Math.sin(w*Math.PI):0));c.rotate(!cl&&v===1?u*14:Math.atan2(h[0]-cx0,py-h[1]));const z=(cl?17:34)*(1.15-.5*w);c.scale(z,z);drawPart(c,'bomb',cl?2:v,t);c.restore()}
 for(const h of hits)fireball(c,h[0],h[1],Math.min(h[2],430),(u-h[3])/(cl?.7:1.15),col)
}
/* Two small phone screens: what is fitted now, and the level on show. */
function screens(c,now,n,id,draw){
 const list=now&&now!==n?[now,n]:[n];
 list.forEach((v,j)=>{
  const x=list.length>1?[104,336][j]:220,mine=list.length>1&&!j;
  c.save();c.translate(x,2);c.beginPath();c.roundRect(0,0,180,300,16);c.save();c.clip();c.save();c.scale(.5,.5);draw(c,v,mine?plane().id:id,mine?0:1);c.restore();c.restore();
  c.strokeStyle=mine?'#9ddaff':'#ffd158';c.lineWidth=3;c.beginPath();c.roundRect(0,0,180,300,16);c.stroke();
  c.fillStyle='rgba(8,16,24,.82)';c.beginPath();c.roundRect(9,8,86,23,7);c.fill();c.fillStyle=mine?'#9ddaff':'#ffd158';c.font='700 15px Chakra Petch,sans-serif';c.textAlign='center';c.fillText('LEVEL '+v,52,25);c.restore()
 });
 if(list.length>1){c.fillStyle='#ffd158';c.font='700 34px Chakra Petch,sans-serif';c.textAlign='center';c.fillText('›',310,162)}
}
/* ---- a small flight with the rules of the real one: same rates, same paths, same ranges ---- */
const DEMO_X=[75,180,285,115,245,150,300,65,210,95,265],DEMO_HP={gun:5,missile:9,laser:6,elec:4,drone:1.5,armor:99};
function demoFlight(k,v,id){return{k,v,id,t:0,foes:[],shots:[],fx:[],arcs:[],n:0,spawn:0,fire:.3,px:180,py:k==='elec'||k==='drone'?440:490,hp:1,dead:0,ang:0,dr:[0,.14,.28,.42,.56]}}
function demoHit(w,f,d){if(f.gone)return;f.hp-=d;f.flash=.1;if(f.hp<=0){f.gone=1;w.fx.push({x:f.x,y:f.y,r:34,t:0})}}
function demoStep(w,dt){
 const{k,v}=w;w.t+=dt;const X=w.px;w.px=180+(k==='armor'?36:k==='elec'||k==='drone'?40:86)*Math.sin(w.t*(k==='armor'?1:.8));
 if((w.spawn-=dt)<=0){const x=DEMO_X[w.n++%DEMO_X.length];if(k!=='armor'||w.foes.length<3)w.foes.push({x:k==='armor'?[90,180,270][w.foes.length]:x,y:75,hp:DEMO_HP[k],max:DEMO_HP[k],k:k==='missile'&&w.n%3===0?'heavy':'grunt',stop:k==='armor'?165:999,t:0,ft:.4+w.foes.length*.25});w.spawn=k==='missile'||k==='elec'?.5:.42}
 for(const f of w.foes){f.t+=dt;f.flash=Math.max(0,(f.flash||0)-dt);if(f.y<f.stop)f.y+=78*dt}
 w.fire-=dt;
 if(!v&&k!=='armor');
 else if(k==='gun'){if(w.fire<=0){w.fire=1/[0,4,5.5,5.5,5.5,14,11,7,8][v];const n=GUNN[v],d=[0,1,1,1.6,1.6,1.6,1.55,2.4,2.4][v];for(let i=0;i<n;i++){const o=i-(n-1)/2,a=-Math.PI/2+o*(n>2?w.id==='f16'?S.spread?.145:.023:.085:0);w.shots.push({x:w.px+o*8,y:w.py-24,vx:Math.cos(a)*520,vy:Math.sin(a)*520,d,r:2+d*.9})}}}
 else if(k==='missile'){if(w.fire<=0){w.fire=1.2;for(const x of v>4?[-22,-12,12,22]:v>1?[-14,14]:[0])w.shots.push({x:w.px+x,y:w.py,vx:x*2,vy:-260,d:v>4?12:v>2?10:6,r:4,mis:1,hom:v>3})}}
 else if(k==='laser'){w.beams=(v>1?[-17,17]:[17]).map(o=>w.px+o);const width=[0,3,3,6,11][v];for(const x of w.beams)for(const f of w.foes)if(f.y<w.py&&Math.abs(f.x-x)<width/2+14)demoHit(w,f,[0,8,8,14,22][v]*dt)}
 else if(k==='elec'){if(w.fire<=0){w.fire=.6;let at=[w.px,w.py];const used=new Set(),pts=[at],far=w.id==='star'&&v>1;
   for(let i=0;i<v*2+(far?1:0);i++){let best=null,bd=far?205:170;for(const f of w.foes)if(!used.has(f)&&!f.gone&&f.y>105){const d=Math.hypot(f.x-at[0],f.y-at[1]);if(d<bd){bd=d;best=f}}if(!best)break;used.add(best);at=[best.x,best.y];pts.push(at);demoHit(w,best,2+v)}
   if(pts.length>1)w.arcs.push({pts,t:.3})}}
 else if(k==='drone'){w.ang+=dt*2.1;for(let i=0;i<v;i++){const a=w.ang+i*TAU/v,x=w.px+Math.cos(a)*46,y=w.py+Math.sin(a)*40;if((w.dr[i]-=dt)>0)continue;let best=null,bd=220;for(const f of w.foes)if(!f.gone&&f.y>105){const d=Math.hypot(f.x-x,f.y-y);if(d<bd){bd=d;best=f}}if(!best){w.dr[i]=.2;continue}const b=Math.atan2(best.y-y,best.x-x);w.shots.push({x,y,vx:Math.cos(b)*460,vy:Math.sin(b)*460,d:.6,r:2.6});w.dr[i]=.7}}
 else if(!w.dead)for(const f of w.foes)if(f.y>=160&&(f.ft-=dt)<=0){f.ft=1.3;const a=Math.atan2(w.py-f.y,w.px-f.x);w.shots.push({x:f.x,y:f.y+12,vx:Math.cos(a)*300,vy:Math.sin(a)*300,foe:1,r:5})}
 for(const q of w.shots){
  if(q.mis){q.vy-=500*dt;if(q.hom){let best=null,bd=1e9;for(const f of w.foes)if(!f.gone){const d=Math.hypot(f.x-q.x,f.y-q.y);if(d<bd){bd=d;best=f}}if(best){const a=Math.atan2(best.y-q.y,best.x-q.x),s=Math.hypot(q.vx,q.vy);q.vx+=(Math.cos(a)*s-q.vx)*Math.min(1,dt*6);q.vy+=(Math.sin(a)*s-q.vy)*Math.min(1,dt*6)}}(q.trail??=[]).push([q.x,q.y]);if(q.trail.length>16)q.trail.shift()}
  q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y<70||q.y>620||q.x<0||q.x>360)q.gone=1;
  if(q.foe){if(!w.dead&&Math.hypot(q.x-w.px,q.y-w.py)<24){q.gone=1;w.hit=.15;w.hp-=.16/(1+.25*v);if(w.hp<=0){w.dead=1.5;w.fx.push({x:w.px,y:w.py,r:90,t:0});w.shots.forEach(z=>z.gone=1)}}}
  else for(const f of w.foes)if(!f.gone&&Math.hypot(f.x-q.x,f.y-q.y)<18+q.r){q.gone=1;if(q.mis)w.fx.push({x:q.x,y:q.y,r:v>2?34:26,t:0});demoHit(w,f,q.d);break}
 }
 w.hit=Math.max(0,(w.hit||0)-dt);if(w.dead&&(w.dead-=dt)<=0){w.dead=0;w.hp=1}
 if(k==='armor'&&!w.dead&&v&&w.t>14){w.t=0;w.hp=1}
 for(const a of w.arcs)a.t-=dt;for(const f of w.fx)f.t+=dt*1.7;
 w.arcs=w.arcs.filter(a=>a.t>0);w.fx=w.fx.filter(f=>f.t<1);w.shots=w.shots.filter(q=>!q.gone);w.foes=w.foes.filter(f=>!f.gone&&f.y<620)
}
function demoDrone(c,v,x,y,t){
 c.save();c.translate(x,y);c.fillStyle='#16222c';c.strokeStyle='#dff3ff';c.lineWidth=2;
 if(v>4){glowDot(c,0,0,17,'#a7b3ff')}
 else if(v>3){c.fillStyle='#dfe7ee';c.beginPath();c.moveTo(0,-13);c.lineTo(11,10);c.lineTo(0,5);c.lineTo(-11,10);c.fill();c.fillStyle='#ffb13c';c.fillRect(-2,7,4,6+3*Math.sin(t*50))}
 else if(v>2){for(const q of [-1,1])for(const z of [-1,1]){c.beginPath();c.moveTo(0,0);c.lineTo(q*9,z*9);c.stroke();c.beginPath();c.arc(q*9,z*9,5.5,0,TAU);c.stroke()}c.fillRect(-4,-4,8,8)}
 else{c.fillStyle=v>1?'#b9d9a0':'#d9b06a';c.fillRect(-13,-3,26,6);c.fillRect(-3,-10,6,21);c.fillRect(-6,8,12,4);c.beginPath();c.moveTo(-8*Math.cos(t*30),-11);c.lineTo(8*Math.cos(t*30),-11);c.stroke()}
 c.restore()
}
function demoDraw(c,w){
 const{k,v,t}=w;c.save();c.scale(1.24,1.24);c.translate(-35,-100);c.save();c.translate(0,60);fields(c,t*40);c.restore();
 if(k==='laser'&&v){const q=[0,3,3,6,11][v];for(const x of w.beams||[]){c.fillStyle='rgba(255,50,40,.28)';c.fillRect(x-q*1.6,0,q*3.2,w.py-16);c.fillStyle='#ff4a3c';c.fillRect(x-q/2,0,q,w.py-16);c.fillStyle='#ffe9e2';c.fillRect(x-q*.2,0,q*.4,w.py-16)}}
 for(const f of w.foes){c.save();c.translate(f.x,f.y);if(f.flash>0){c.fillStyle='rgba(255,240,180,.55)';c.beginPath();c.arc(0,0,23,0,TAU);c.fill()}c.scale(1.35,1.35);drawEnemy(c,{k:f.k,era:0,r:f.k==='heavy'?18:17},t);c.restore();
  if(f.hp<f.max&&k!=='armor'){c.fillStyle='#10202c';c.fillRect(f.x-16,f.y-27,32,5);c.fillStyle='#ffd158';c.fillRect(f.x-16,f.y-27,32*Math.max(0,f.hp/f.max),5)}}
 for(const a of w.arcs)for(const [lw,col]of [[9+2*v,'rgba(90,180,255,.35)'],[2+v,'#eaf8ff']]){c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.beginPath();a.pts.forEach((p,i)=>{if(!i)return c.moveTo(p[0],p[1]);const o=a.pts[i-1];for(let j=1;j<5;j++)c.lineTo(o[0]+(p[0]-o[0])*j/5+Math.sin(j*7+i*3+Math.floor(t*30))*8,o[1]+(p[1]-o[1])*j/5+Math.cos(j*5+i+Math.floor(t*30))*8);c.lineTo(p[0],p[1])});c.stroke()}
 for(const q of w.shots){
  if(q.mis){const z=v>2?1.7:1.3;if(q.trail.length>1){c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3*z;c.lineCap='round';c.beginPath();q.trail.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}
   c.save();c.translate(q.x,q.y);c.rotate(Math.atan2(q.vx,-q.vy));c.scale(z,z);c.fillStyle='#ffb13c';c.beginPath();c.moveTo(-3,8);c.lineTo(0,16+3*Math.sin(t*60));c.lineTo(3,8);c.fill();c.fillStyle='#f4f4f4';c.fillRect(-3,-8,6,16);c.fillStyle=q.hom?'#59c3ff':'#e8573f';c.beginPath();c.moveTo(-3,-8);c.lineTo(0,-14);c.lineTo(3,-8);c.fill();c.fillRect(-6,5,12,4);c.restore()}
  else if(q.foe){c.fillStyle='#ff5428';c.strokeStyle='#370e22';c.lineWidth=3;c.beginPath();c.arc(q.x,q.y,7,0,TAU);c.fill();c.stroke()}
  else{c.save();c.translate(q.x,q.y);c.rotate(Math.atan2(q.vx,-q.vy));c.fillStyle='rgba(255,190,60,.45)';c.fillRect(-q.r*1.3,-q.r*2.6,q.r*2.6,q.r*7);c.fillStyle='#fff0a8';c.fillRect(-q.r*.7,-q.r*2.6,q.r*1.4,q.r*5);c.restore()}
 }
 if(!w.dead){c.save();c.translate(w.px,w.py);const o={t,live:1};if(k!=='drone'&&v)o[k]=v;drawPlane(c,w.id,56,o);if(w.hit>0){c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(0,0,36,0,TAU);c.stroke()}c.restore()}
 if(k==='drone')for(let i=0;i<v;i++){const a=w.ang+i*TAU/v;demoDrone(c,v,w.px+Math.cos(a)*46,w.py+Math.sin(a)*40,t)}
 if(k==='armor'){const full=120*(1+.25*v),x=180-full/2;c.fillStyle='#10202c';c.fillRect(x-4,548,full+8,22);c.fillStyle=w.hp<.3?'#ff6b5c':'#8ff0c8';c.fillRect(x,552,full*Math.max(0,w.dead?0:w.hp),14)}
 for(const f of w.fx)fireball(c,f.x,f.y,f.r,f.t,'#ffb13c');
 c.restore()
}
function previewWeapon(n,id){
 const el=$('pvtest'),c=el.getContext('2d'),old=pvFn,k=selUp,now=lvl(k),from=T;let last=T;
 const W2=isBomb(k)?[]:[demoFlight(k,now,plane().id),demoFlight(k,n,id)];
 for(const w of W2){for(let i=0;i<150;i++)demoStep(w,1/60);
  /* Without motion the picture stops at a moment that shows the weapon at work. */
  for(let i=0;S.calm&&i<300&&!(k==='elec'?w.arcs.some(a=>a.pts.length>Math.min(w.v*2,4)):k==='missile'?w.shots.some(q=>q.trail?.length>11):k==='armor'?w.hit>0:w.shots.length>1||k==='laser');i++)demoStep(w,1/60)}
 pvFn=t=>{
  old(t);const dt=Math.min(.1,Math.max(0,t-last));last=t;
  if(!S.calm)for(const w of W2)for(let d=dt;d>0;d-=1/60)demoStep(w,Math.min(d,1/60));
  c.clearRect(0,0,el.width,el.height);c.save();c.scale(el.width/620,el.width/620);
  screens(c,now,n,id,isBomb(k)?(c,v,pid,j)=>bombScreen(c,k,v,pid,t-from):(c,v,pid,j)=>demoDraw(c,W2[j]));c.restore()
 }
}
