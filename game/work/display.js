// Bright outlines and distinct shapes keep danger visible over every terrain.
const cream='#fff4d8',amber='#ffca4c',mint='#87ffd1',skyblue='#9eeaff',coral='#ff7660';
function ink(txt,x,y,color=cream,size=11,align='center',max=325){
 cx.save();cx.textAlign=align;cx.font=`700 ${size}px "Chakra Petch",sans-serif`;cx.lineWidth=3.4;cx.strokeStyle='#041420ee';cx.lineJoin='round';cx.fillStyle=color;
 cx.strokeText(txt,x,y,max);cx.fillText(txt,x,y,max);cx.restore()
}
function rectHUD(x,y,w,h,fill='#081a2be6',r=6){
 cx.beginPath();cx.roundRect(x,y,w,h,r);cx.fillStyle=fill;cx.fill()
}
function ringHUD(x,y,r,c,width=2,f=1){
 cx.strokeStyle=c;cx.lineWidth=width;cx.beginPath();cx.arc(x,y,r,-Math.PI/2,TAU*f-Math.PI/2);cx.stroke()
}
function guideHUD(x,y,x2,y2,c,w=1.6){
 cx.beginPath();cx.lineWidth=w;cx.strokeStyle=c;cx.moveTo(x,y);cx.lineTo(x2,y2);cx.stroke()
}
const boostIcon={beam:'+1',thick:'●',rapid:'»',wing:'W',shield:'S',fix:'+',elec:'ϟ',laser:'L'};
function drawPickups(){
 for(const p of G.pk){
  const c=PICK[p.k]?.[1]||mint;
  cx.save();cx.translate(p.x,p.y);cx.fillStyle='#06172c';
  if(p.k==='shield'){cx.beginPath();cx.moveTo(0,-14);cx.lineTo(13,-9);cx.lineTo(10,6);cx.lineTo(0,15);cx.lineTo(-10,6);cx.lineTo(-13,-9);cx.closePath();cx.fill()}
  else if(p.k==='fix'){cx.beginPath();cx.arc(0,0,13,0,TAU);cx.fill()}
  else{cx.rotate(.7854);rectHUD(-11,-11,22,22,'#06172c',4)}
  cx.lineWidth=2;cx.strokeStyle=c;cx.stroke();cx.restore();
  ink(boostIcon[p.k],p.x,p.y+5,c,15);
  
 }
}
function bossSignals(b){
 if(!b.ops||!b.in)return;
 const q=b.pts[b.act],x=b.x+q.x,y=b.y+q.y;
 if(b.ops===12&&b.series.length===4&&!b.exposed)ink('SHIELD · '+Math.max(0,b.next-b.age).toFixed(1),x,y+34,skyblue);if(b.draft||b.dust){rectHUD(b.x-35,b.y+30,70,H,'#ffb54530');ink('↔  EVADE',b.x,H*.48,amber,14)}
 if(b.buried){for(let i=0;i<8;i++)ringHUD(b.x+Math.sin(i)*17,b.y+22+i*12,6+i,'#ecd19c77');ink('SMOKE',b.x,b.y+115)}
 if(b.laneTime>0&&(b.guided||S.co.lv>=3)){rectHUD(b.lane-27,128,54,H-180,'#64ffcc20');ink('›   ‹',b.lane,G.py-48,mint,24)}
 if(b.swing){const [tx,ty]=b.swing;guideHUD(b.x,b.y,tx,ty,'#1c2633',4);rectHUD(tx-17,ty-13,34,26,'#342019');rectHUD(tx-13,ty-10,26,10,amber);ringHUD(tx,ty,24,coral)}
 if(b.scan){
  const s=b.scan,warm=s.t<1.3;
  rectHUD(s.x-10,70,20,H-70,warm?'#ffcd452b':'#ff345386');guideHUD(s.x,77,s.x,H,warm?amber:'#fff0df',warm?1:3);
  if(warm)ink((s.from<s.to?'SWEEP  ››':'‹‹  SWEEP'),clamp(s.x,62,298),H*.55,amber,14)
 }
 if(b.bank)guideHUD(b.x-93,b.y-b.bank*120,b.x+93,b.y+b.bank*120,'#fffabb99',2);
 if(b.pair&&b.first<0&&!b.order)for(const i of b.pair)if(i!==b.act)ringHUD(b.x+b.pts[i].x,b.y+b.pts[i].y,20,skyblue,1.3);
 ringHUD(x,y,20,'#081320',5);ringHUD(x,y,20,b.exposed>0?mint:amber,3,clamp(q.hp/q.max,0,1));
 if(G.focus>0)guideHUD(G.px,G.py-20,x,y,'#85ffb764');
 if(b.exposed>0)ink('EXPOSED',x,y+34,mint);
 if(b.safe>0)ink('PHASE 2',180,278,amber,19);
 for(const q of G.tg)if(q.boss)ink(q.kind==='stripe'?'↓ ↓ ↓':q.kind==='crack'?'✳':q.t.toFixed(1),q.x,q.y+4,cream,12)
}
function drawFlightOverlay(){
 cx.save();cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 const b=G.bossObj,m=G.ms;fieldCues(m,b);if(b)bossSignals(b);
 for(const e of G.en){
  if(e.hid||e.gone||e.y<0||e.y>H)continue;
  if(e.mc||e.mb||e.marked||e.k==='treegun'&&e.ft<1.3){
   const c=e.mc||e.mb?amber:e.tag==='raider'?coral:skyblue;
   const r=e.r+5;
   for(const i of [-1,1]){guideHUD(e.x+i*r,e.y-5,e.x+i*r,e.y+5,c,2.4);guideHUD(e.x+i*r,e.y-5,e.x+i*(r-5),e.y-9,c)}
   if(e.mb||e.marked&&!e.mc)ink(e.mb?'BRIDGE':e.tag==='shielded'&&protectTarget(e)?'SHIELD':(e.tag||'').toUpperCase(),e.x,e.y-r-4,c,10)
  }
  if(e.k==='ace'&&G.ghosts){
   for(const dir of [-1,1]){cx.save();cx.translate(e.x+dir*94,e.y+24);cx.globalAlpha=.55;drawPlane(cx,'ww',19,{t:T});cx.restore()}
   rectHUD(e.x-16,e.y+29,32,8,'#0b172a80')
  }
 }
 if(m.crate){const c=m.crate;rectHUD(c.x-14,c.y-14,28,28);ink('+',c.x,c.y+7,mint,22)}
 if(G.fr){
  const f=G.fr,h=f.hp/f.max;rectHUD(f.x-32,f.y-43,64,7);rectHUD(f.x-30,f.y-41,60*clamp(h,0,1),3,h>.4?skyblue:coral);
  ink('ALLY  '+escortPercent(f)+'%',f.x,f.y-48,skyblue,10);
  if(G.L===43&&!m.help){const x=f.x+(G.t<19?-47:47);ringHUD(x,f.y+46,32,skyblue,1);ringHUD(x,f.y+46,32,mint,4,(m.held||0)/2)}
 }
 const burst=G.throw;
 if(burst){
  const u=1-burst.time/.24,x=burst.sx+(burst.x-burst.sx)*u,y=burst.sy+(burst.y-burst.sy)*u-55*Math.sin(u*Math.PI);
  ringHUD(x,y,6,'#232a15',6);ringHUD(x,y,8,amber,2)
 }
 if(G.smoke&&!G.dead){const s=G.smoke,u=(G.runClock-s.t)*4;if(u<1)ringHUD(s.x+3*u,s.y-10*u,1+5*u,'rgba(205,224,232,'+(.39*(1-u))+')',2)}
 if(G.pulse)ringHUD(G.px,G.py,110*(1-G.pulse.time/.36),mint,3);
 if(G.kick>0&&!G.nogun&&S.q!=='low'){const n=Math.min(7,GUNN[lvl('gun')]+G.tmp.beam+(G.extra||0));for(let i=0;i<n;i++)glowDot(cx,G.px+(i-(n-1)/2)*8,G.py-22,G.kick*78,'#ffc549')}
 if(totalStars()>=150&&!G.dead)ink('★',G.px,G.py+17,amber,10);
 if(G.focus>0||G.aligned>0)ringHUD(G.px,G.py,27,G.focus?mint:cream,2,G.focus?G.focus*.5:G.aligned/.6);
 // Draw hostile fire last, with a dark rim and a diamond for homing rounds.
 for(const q of G.eb){
  const r=q.r+1.6;cx.save();cx.translate(q.x,q.y);
  if(q.hom!==0){cx.rotate(.785);rectHUD(-r,-r,r*2,r*2,'#ff4572',1)}
  else{cx.beginPath();cx.arc(0,0,r,0,TAU);cx.fillStyle='#ff5428';cx.fill()}
  cx.strokeStyle='#370e22';cx.lineWidth=1.6;cx.stroke();cx.fillStyle='#fff9bd';cx.fillRect(-1.6,-1.6,3.2,3.2);cx.restore()
 }
 if(G.flash>0&&!S.calm){const z=G.epic?.until>G.runClock?G.epic:{x:G.px,y:G.py,r:98},g=cx.createRadialGradient(z.x,z.y,0,z.x,z.y,z.r);g.addColorStop(0,'rgba(255,235,194,'+Math.min(.24,G.flash)+')');g.addColorStop(1,'#ffdea800');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 cx.restore()
}
function flightHUD(m){
 const b=G.bossObj,f=G.fr,frac=G.hp/G.maxHp;
 const status={sweep:Math.round(100*G.killed/Math.max(1,G.spawned))+'% / 70%',convoy:(m.felled||0)+'/8 · '+(m.s2?'2/2':m.s1?'1/2':'Incoming'),bridge:m.done?'Bridge down':m.fail?'Crossed':G.tr?.dead?'Engine stopped':Math.ceil(m.eta||0)+' s to bridge',escort:f?'Escort · '+escortPercent(f)+'%':'Escort lost',recon:m.exit?'Home in '+Math.ceil(Math.max(0,m.exit-G.t))+' s':'Photos '+m.n+'/3',boss:G.md==='weekly'?G.bt.toFixed(1)+' s':b?b.pts.filter(q=>q.hp>0).length+' targets':'Approach',endless:distanceKm()+' km'};
 rectHUD(8,9,108,39);rectHUD(14,15,96,7,'#253646');rectHUD(14,15,96*clamp(frac,0,1),7,frac<.3?coral:mint);
 ink((G.md==='story'?'♥'.repeat(S.tries)+'   ':'')+'LV '+fmt(G.L)+' · '+Math.ceil(frac*100)+'%',14,39,cream,11,'left',96);
 rectHUD(120,9,119,39);ink(MIS[m.k][0].toUpperCase(),180,23,skyblue,10,'center',112);ink((m.fail?'× ':m.done?'✓ ':'')+status[m.k],180,40,m.fail?coral:m.done?mint:amber,12,'center',112);
 const u=G.md==='endless'?1-(G.nextLeg-G.runClock)/90:G.t/G.dur;
 if(!b){rectHUD(9,51,230,3,'#182836');rectHUD(9,51,230*clamp(u,0,1),3,amber)}
 if(G.combo>=5){ink('Combo '+G.combo+' · +'+Math.min(8,Math.floor(G.combo/5))+' per kill',350,68,amber,11,'right');rectHUD(252,72,98*clamp(G.cT/2.8,0,1),3,amber)}
 const active=Object.entries(G.tmp).filter(([k,v])=>v).map(([k,v])=>boostIcon[k]+(v>1?'×'+v:'')).join('  ');
 if(active)ink('TEMP  '+active,10,69,mint,10,'left',194);
 if(G.warning||G.msg&&!G.tut){const msg=G.warning?.text||G.msg[0];rectHUD(28,78,304,27);ink(msg,180,96,G.warning?amber:cream,13,'center',288)}
 if(G.pickup)ink(G.pickup[0]+(G.pickup[0]==='REPAIR'?'':' · TEMP'),180,H-83,mint);
 if(G.nogun)ink('CAMERA · GUNS OFF',180,H-57,skyblue,10);
 rectHUD(129,H-43,102,29);ink(G.auto?'AUTO':G.focus?'YOU · FOCUS':'YOU',180,H-23,G.auto?skyblue:amber,15);
 const label=$('bombtxt');if(!G.bombName)G.bombName=label.textContent;const next=G.bombCd>0?Math.ceil(G.bombCd)+' s':G.bombName;if(label.textContent!==next)label.textContent=next;
 if(G.count>0){rectHUD(142,H*.5-44,76,80);ink(Math.ceil(G.count),180,H*.5+14,amber,44)}
}
function radarOverlay(m){
 const q=G.signal||G.intercept;
 if(q)ink('▼',q.x,129,amber,22);
 if(G.spot>0)ink('TRACKED',G.px,G.py-35,coral);
 if(plane().id==='f117'&&G.lockTime>0)ink('LOCK '+Math.max(0,.8-G.lockTime).toFixed(1)+'s',G.px,G.py-35,skyblue);
 if(G.lightsUntil>G.t)for(let i=0;i<7;i++)ringHUD(24+i*52,146+Math.sin(i*.48)*25,3,amber);
 if(!G.tut&&!G.warning&&!G.msg&&!G.bossObj&&!G.tg.length&&!G.count&&!G.ms.exit&&G.py>212&&G.eb.every(e=>e.y>155||e.x>250))drawRadioCard()
}
function fieldCues(m,b){
 if(G.md==='weekly')return;
 cx.save();const L=G.L,f=G.fr,group=k=>G.en.filter(e=>!e.gone&&e.tag===k),tag=k=>group(k)[0],road=G.en.filter(e=>e.mc&&!e.gone),ace=G.en.find(e=>e.k==='ace');
 const link=(a,z,col)=>{if(!a||!z||a.hid||z.hid)return;cx.setLineDash([6,4]);cx.lineDashOffset=-T*13;guideHUD(a.x,a.y,z.x,z.y,col,2);cx.setLineDash([])};
 const ellipse=(x,y,w,h,fill)=>{cx.fillStyle=fill;cx.beginPath();cx.ellipse(x,y,w,h,0,0,TAU);cx.fill()};
 if(S.q!=='low')ambientCues(ellipse,b);
 if(m.k==='recon')for(let [i,q]of m.pts.entries()){
  if(q.ok||q.miss||q.sy<-45||q.sy>H+55)continue;
  const x=q.sx,y=q.sy;
  if(L===34){ellipse(x,y,17,40,'#061b366e');rectHUD(x-5,y-14,10,26,'#2c4151');for(let j=0;j<7;j++)ringHUD(x+Math.sin(j*3)*18,y-38+j*7,2+(T+j)%3,'#c7ffffa0',1)}
  if(L===39){ellipse(x,y,45,19,'#0510258c');if(i<2)ringHUD(x,y,10,'#c4f4ff',3)}
  if(L===59||L===29&&i===2){ringHUD(x,y,21,'#261636aa',6);ellipse(x,y,17,17,'#7c628aab');ink(['◉','↔','↘'][i],x,y+6,cream,17)}
  if(L===24||L===54){rectHUD(x-7,y-14,14,24,'#192639c8');ringHUD(x,y-10,5,coral);if(i===2)guideHUD(x,y-20,x,y-80,'#ffd895',2)}
 }
 if(f){
  const x=f.x,y=f.y;cx.beginPath();
  const shape=[[0,-34],[6,-13],[42,-4],[42,4],[7,2],[5,18],[17,25],[17,29],[0,27]];
  [...shape,...shape.slice().reverse().map(([x,y])=>[-x,y])].forEach(([u,v],i)=>i?cx.lineTo(x+u,y+v):cx.moveTo(x+u,y+v));
  cx.strokeStyle='#75e6ffee';cx.lineWidth=1.6;cx.stroke();ink('◆',x,y+8,skyblue,12);
  if(!G.jammer&&G.intercept)link({x:G.intercept.x,y:117},f,'#ffb074d6');
  if(!G.jammer)for(const e of group('raider'))if(e.locked<3||e.k==='heli'&&e.bT<1.2)link(e,f,coral);
  if(G.jammer)ink('RADIO JAMMED',180,122,coral)
 }
 if(G.wg){const w=G.wg;ink(w.ab<=0?'TIDY ✓':Math.ceil(w.ab||10)+'s',w.x,w.y+28,'#ffc4df',10)}
 if(b?.ops){
  if(b.gapAt&&b.age-b.gapAt<1.7){const x=b.x+Math.cos(b.gap)*215;ink('›   ‹',x,b.y+214,mint,21)}
  if(b.draft||b.beam)for(let j=0;j<16;j++){let v=(T*.85+j*.31)%1;ellipse((j*111%360)*(1-v)+v*b.x,(H-40)*(1-v)+v*b.y,4,1.7,'#a8dc65cc')}
  if(b.ops===6&&b.buried)for(let i=0;i<5;i++)ellipse(W-b.x,b.y+28*i,16,6,'#ddc28688');
  if(b.ops===8||b.ops===2||b.ops===1)for(const d of [-1,1])for(let i=0;i<6;i++)ellipse(b.x+d*(48+i*4),b.y+60+i*13+T*30%13,6+i,2,'#cffcff53');
  if(b.ops===7&&b.scan){for(const x of [22,338]){ringHUD(x,259,7,amber,2);ellipse(x,259,3,3,'#fce4a4')}}
  if(b.ops===12&&G.escortIntel&&b.age<6){drawSupportPlane();ink('ESCORT  ›  RIGHT',263,276,mint,11)}
 }
 if(m.k==='bridge'&&!m.done&&!m.fail){
  const e=G.en.find(e=>e.mb);
  if(e){
   const x=clamp(WL.rail(e.wy,bgKind)-220+W/2+G.gx,34,W-34),y=H-e.wy+BG.dist;
   if(y<90)ink('▼ BRIDGE',x,122,amber,11);
   else{for(const d of [-1,1]){ringHUD(x+33*d,y,5,mint,3);guideHUD(x+39*d,y-24,x+39*d,y+21,'#ffce55',2)}
    if(L===44)for(const d of [-1,1])guideHUD(x-82+d*3,y+76,x+86+d*3,y-78,'#ffd0976c',1.8)
   }
  }
 }
 if(m.tunnel){
  const a=m.tunnel;rectHUD(a.x-26,92,52,25,'#101c29',10);ringHUD(a.x-15,104,4,a.sec<.45?mint:amber,3);ink((a.group===1?'◆':'▲')+a.sec.toFixed(1),a.x+7,108,cream,11)
 }
 for(const e of road){
  if(e.hid)continue;
  if(L===17||L===27||L===42||L===47){
   for(const d of [-1,1])guideHUD(e.x+d*6,e.y+8,e.x+d*10,e.y+47,L===27?'#ffea97bb':'#ede7ad6e',3);
   if(L===42)ellipse(e.x,e.y+24,18,8,'#e1ba8060');
   if(L===47)ink(G.diverted?'DETOUR':'↓',e.x,e.y+29,cream,10)
  }
  if(L===7&&e.rank%2)ink('◆',e.x,e.y-25,skyblue);
  if(L===32)ringHUD(180+G.gx,378,8,amber,2)
 }
 if(G.shadowAce)ellipse(75+(G.t-11)*60,138,26,10,'#11193794');
 if(ace&&!ace.flee){if(L===6||L===36||L===56)for(let j=1;j<6;j++)ellipse(ace.x+Math.sin(T*3-j*.17)*j*3,ace.y-10*j,3+j,7,'#35314154');if(L===56)ringHUD(ace.x,ace.y-11,6,mint)}
 if(L===8)link(tag('lamp'),tag('generator'),amber);
 if(L===21)for(const q of G.eb)if(q.hom>0)guideHUD(q.x,q.y,q.x+q.vx*.6,q.y+q.vy*.6,'#ffaf77b0');
 if(L===31||L===51)for(const z of group('power'))link(z,tag(L===31?'shielded':'tower'),L===31&&G.t%5>3.2?'#92acbe55':skyblue);
 if(L===41)link(tag('repair'),tag('battery'),mint);
 if(L===46&&tag('finder'))link(tag('finder'),{x:G.px,y:G.py},'#ffe394aa');
 if(L===57||L===25)for(const q of G.tg)if(q.kind==='rock'||q.kind==='egg')ellipse(q.x,q.y,q.r*.7,q.r*.38,'#17142369');
 cx.restore()
}
function drawSupportPlane(){cx.save();cx.translate(268,235);drawPlane(cx,'ww',20,{t:T});cx.restore()}
// Terrain details follow world distance and share the same camera offset as the targets.
function ambientCues(oval,b){
 const t=G.t;
 if(bgKind<=1){
  for(const z of G.en)if(['boat','tboat','sub'].includes(z.k)&&z.y>0&&z.y<H){
   for(const d of [-1,1])for(let j=0;j<4;j++)oval(z.x+d*(8+j*4),z.y-7-j*7-(t*32)%7,2+j,1.3,'#ecffff85')
  }
  if(G.L===40&&b)for(let i of [-1,1])for(let j=0;j<8;j++)oval(b.x+i*(56+j*3),b.y+79+((T*68+j*11)%83),4+j,1.7,'#eefaff44')
 }
 if(bgKind===2&&G.L>=41){
  for(const d of [0,1]){const x=69+d*228+G.gx,y=(BG.dist+320*d)%880-56;ringHUD(x,y,30,'#f4d29344',4);ringHUD(x+10,y-23,13,'#f4d29344',3)}
 }
 if(bgKind===3&&G.L>=46&&(!b||!b.beam)){
  for(let i=0;i<10;i++)oval((44*i+24*Math.sin(T+i)+55)%W,(BG.dist+i*73)%H,3,1.3,'#f6df8290')
 }
 if(bgKind===4&&G.L>=51){
  const y=(BG.dist+200)%810-50,x=298+G.gx;
  guideHUD(x,y-23,x-8,y+13,'#29374399');guideHUD(x,y-23,x+8,y+13,'#29374399');oval(x,y-23,3,3,Math.sin(T*4)>0?'#ff8b54':'#992f25')
 }
 if(bgKind===5&&G.L>=56)for(let j=0;j<4;j++){
  const x=55+(j*97)%295+G.gx,y=(BG.dist+213*j)%870-50;
  oval(x,y,17+4*j,11+3*j,'#391e322b');oval(x,y+5,16+4*j,10+3*j,'#ffdea02b')
 }
}

// Detail the existing field pad in texture coordinates, without consuming gameplay RNG.
function paintStrip(c,x,y){
 c.save();c.translate(x,y);
 c.fillStyle='#504f50';c.fillRect(-57,-125,61,250);
 c.fillStyle='#646461';c.fillRect(-50,-125,47,250);
 c.fillStyle='#e7e2c7';
 for(const edge of [-53,-2])c.fillRect(edge,-122,2,244);
 for(let i=-96;i<=96;i+=24)c.fillRect(-28,i-6,3,12);
 for(const end of [-1,1])for(let n=0;n<6;n++)c.fillRect(-47+n*7,113*end-5,4,10);
 c.fillStyle='#74716a';c.fillRect(4,-85,53,172);
 c.strokeStyle='#eac15e';c.lineWidth=2;
 for(let i=-60;i<=60;i+=40){c.beginPath();c.moveTo(5,i);c.lineTo(39,i);c.lineTo(39,i+8);c.stroke()}
 for(const end of [-1,1]){
  c.fillStyle='#484a47';c.fillRect(17,100*end-7,35,22);
  c.fillStyle='#9da09a';c.fillRect(14,100*end-11,34,21);
  c.fillStyle='#d3cfc5';c.fillRect(14,100*end-11,34,8)
 }
 c.restore()
}

function escortPercent(f){return Math.ceil(100*clamp(f.hp/f.max,0,1))}
