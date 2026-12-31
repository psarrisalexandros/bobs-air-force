/* Sculpted heads: every head faces +Z, is about one unit in radius, and is shared by hangar, cockpit and portraits. */
let FQ=1; // detail: 1 for hangar and portraits, lower for cockpits
const HC=(c,k,o)=>mat('HC'+c+(o?JSON.stringify(o):''),Object.assign({color:new THREE.Color(c).convertSRGBToLinear(),metalness:0,roughness:.72,envMapIntensity:.55},o));
const HV=()=>mat('HVskin',{vertexColors:true,metalness:0,roughness:.58,envMapIntensity:.5}),HB=()=>mat('HVhair',{vertexColors:true,metalness:0,roughness:.85,envMapIntensity:.4});
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
const HMET=c=>HC(c,1,{metalness:.85,roughness:.28,envMapIntensity:1.3});
const HLENS=()=>HC(0xd8f3ff,1,{transparent:true,opacity:.2,roughness:.04,metalness:.1,envMapIntensity:2.2,depthWrite:false});
const near3=(v,x,y,z,w)=>{const a=v.x-x,b=v.y-y,c=v.z-z;return Math.exp(-(a*a+b*b+c*c)/(w*w))};
const near2=(v,x,y,w)=>near3(v,x*Math.sign(v.x||1),y,v.z,w)*(v.z>0?1:0);
/* warp(d,p) moves the point p of direction d; tint(d,c) paints it. Returns S(x,y,off): a point of the skin. */
function sculpt(m,warp,tint,seg){
 const n=Math.round((seg||56)*Math.max(.4,FQ)),g=new THREE.SphereGeometry(1,n,Math.round(n*.75));g.rotateY(Math.PI/2);
 const a=g.attributes.position,C=new Float32Array(a.count*3),d=new THREE.Vector3(),p=new THREE.Vector3(),c=new THREE.Color();
 for(let i=0;i<a.count;i++){d.fromBufferAttribute(a,i).normalize();p.copy(d);warp(d,p);a.setXYZ(i,p.x,p.y,p.z);tint(d,c);C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
 g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();
 /* close the shading seam at the back of the head */
 const N=g.attributes.normal,w=n+1;for(let r=0;r<a.count/w;r++){const i=r*w,j=i+n,x=N.getX(i)+N.getX(j),y=N.getY(i)+N.getY(j),z=N.getZ(i)+N.getZ(j),l=Math.hypot(x,y,z)||1;N.setXYZ(i,x/l,y/l,z/l);N.setXYZ(j,x/l,y/l,z/l)}
 add3(g,m);
 return(x,y,off,back)=>{const v=new THREE.Vector3(x,y,Math.sqrt(Math.max(0,1-x*x-y*y))*(back?-1:1)).normalize(),q=v.clone();warp(v,q);q.addScaledVector(v,off||0);return[q.x,q.y,q.z]}}
/* tapered strand of hair through pts; fat(0..1) is its thickness profile */
function lock(pts,r,col,o){o=o||{};const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]))),s=FQ<1?4:o.seg||8,k=FQ<1?4:6,g=new THREE.TubeGeometry(cv,s,1,k),a=g.attributes.position,C=new Float32Array(a.count*3),A=lin(col),B=A.clone().multiplyScalar(o.dark||.55),q=new THREE.Vector3(),e=new THREE.Color();
 for(let i=0;i<=s;i++){const t=i/s,ce=cv.getPointAt(t),w=r*(o.fat?o.fat(t):Math.max(.06,Math.sin(Math.PI*(.18+.8*t))));e.copy(B).lerp(A,Math.min(1,.25+t));for(let j=0;j<=k;j++){const n=i*(k+1)+j;q.fromBufferAttribute(a,n).sub(ce).multiplyScalar(w).add(ce);a.setXYZ(n,q.x,q.y,q.z);C[n*3]=e.r;C[n*3+1]=e.g;C[n*3+2]=e.b}}
 g.setAttribute('color',new THREE.BufferAttribute(C,3));return add3(g,HB())}
const EYET={};
function eyeTex(iris){if(EYET[iris])return EYET[iris];const c=mk(512,256),x=c.getContext('2d');x.fillStyle='#fbf7ee';x.fillRect(0,0,512,256);
 x.translate(128,128);const s=x.createRadialGradient(0,0,38,0,0,88);s.addColorStop(0,'#fffdf8');s.addColorStop(1,'#ecd9cc');x.fillStyle=s;x.fillRect(-128,-128,256,256);
 x.strokeStyle='rgba(205,80,70,.4)';x.lineWidth=1.4;const r=rng(9);for(let i=0;i<14;i++){const a=r()*TAU;x.beginPath();x.moveTo(Math.cos(a)*86,Math.sin(a)*86);x.quadraticCurveTo(Math.cos(a+.2)*70,Math.sin(a+.2)*70,Math.cos(a+.05)*56,Math.sin(a+.05)*56);x.stroke()}
 const g=x.createRadialGradient(0,8,6,0,0,37);g.addColorStop(0,iris[1]);g.addColorStop(.75,iris[0]);g.addColorStop(1,'#1a1512');x.fillStyle=g;x.beginPath();x.arc(0,0,37,0,TAU);x.fill();
 x.strokeStyle='rgba(255,255,255,.22)';for(let i=0;i<26;i++){const a=i*TAU/26;x.beginPath();x.moveTo(Math.cos(a)*18,Math.sin(a)*18);x.lineTo(Math.cos(a)*32,Math.sin(a)*32);x.stroke()}
 x.fillStyle='#0b0908';x.beginPath();x.arc(0,0,18,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(12,-13,8,0,TAU);x.fill();x.globalAlpha=.6;x.beginPath();x.arc(-12,13,4,0,TAU);x.fill();
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return EYET[iris]=t}
/* up/low: height of each lid edge in radians; tilt>0 lifts the outer corner */
function eye3(x,y,z,r,o){const sg=Math.sign(x)||1,T=eyeTex(o.iris);at3(x,y,z,r,()=>{
 const e=add3(new THREE.SphereGeometry(1,FQ<1?14:30,FQ<1?10:20),mat('HEye'+o.iris[0],{map:T,metalness:0,roughness:.16,envMapIntensity:.5}));e.rotation.set(-(o.ly||0),o.lx||0,0);
 const lid=HC(o.lid),ti=(o.tilt||0)*sg,n=FQ<1?12:26,up=add3(new THREE.SphereGeometry(1.1,n,8,0,TAU,0,Math.PI/2),lid),lo=add3(new THREE.SphereGeometry(1.08,n,8,0,TAU,Math.PI/2,Math.PI/2),lid);up.rotation.set(-o.up,0,ti);lo.rotation.set(o.low,0,ti*.4);
 const ed=(w,c,a,b)=>{const g=new THREE.TorusGeometry(1.1,w,6,n,Math.PI);g.rotateX(Math.PI/2);add3(g,HC(c)).rotation.set(a,0,b)};ed(.055,o.lash||0x3a2118,-o.up,ti);ed(.04,o.rim||0xc98468,o.low,ti*.4);
 if(o.lashes&&FQ===1)for(let i=0;i<5;i++){const a=.25+i*.2;at3(0,0,0,1,()=>{const p=[Math.sin(a)*1.1*sg,0,Math.cos(a)*1.1],q=[Math.sin(a+.12)*1.42*sg,.2,Math.cos(a+.12)*1.36];lock([p,[(p[0]+q[0])/2,.03,(p[2]+q[2])/2],q],.045,o.lash)}).rotation.set(-o.up,0,ti)}})}
function ear3(sg,col,s,x){at3((x||.99)*sg,-.03,-.06,s,()=>{const m=HC(col),d=HC(new THREE.Color(col).multiplyScalar(.72).getHex());S3(1,m,[0,0,0],[.42,1,.72]);S3(.62,d,[.2*sg,.02,.12],[.42,1,.72]);const t=add3(new THREE.TorusGeometry(.78,.17,6,16),m);t.position.set(.2*sg,.03,.04);t.rotation.y=Math.PI/2;t.scale.set(.8,1.08,1);S3(.32,m,[.12*sg,-.86,.12])},0)}
/* small beads need few triangles */
function dot3(r,m,pos,sc){const me=add3(new THREE.SphereGeometry(r,8,6),m);me.position.set(pos[0],pos[1],pos[2]);if(sc)me.scale.set(sc[0],sc[1],sc[2]);return me}
/* smooth sweep used for lips and creases */
function crease(pts,r,c){return lock(pts,r,c,{fat:t=>Math.max(.12,Math.sin(Math.PI*t)),dark:.9})}
function teeth(w,h,y,z,n,gold){for(let i=0;i<n;i++){const t=(i-(n-1)/2)/n;B3(w/n*.9,h*(1-.35*Math.abs(t)),.05,i===gold?HMET(0xffc23c):HC(0xfff4dc,1,{roughness:.25}),[t*w,y,z-t*t*.32],[0,-t*.7,0])}}
function skinTint(base,o){const B=lin(base),R=lin(o.blush||0xe0694c),D=lin(o.shade||0x9a5636),Q=o.stub?lin(o.stub):null;return(d,c)=>{c.copy(B);
 c.lerp(R,Math.min(.75,(o.cheek||.5)*near2(d,.56,-.26,.3)+(o.nose||.3)*near3(d,0,-.2,.98,.24)));
 c.lerp(D,Math.min(.6,.5*near2(d,o.ex||.36,.14,.27)+.35*near3(d,0,-.42,.9,.12)+.45*Math.max(0,-.72-d.y)*2));
 if(Q){const k=clamp((-.26-d.y)*4,0,1)*clamp((d.z+.35)*2,0,1)*(1-near2(d,.52,-.22,.22));c.lerp(Q,.42*k)}
 if(o.more)o.more(d,c)}}
const ANG=(a,e)=>[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];

function goggles3(y,z,tilt,frame){at3(0,y,z,1,()=>{const br=HMET(0xd59a34),lea=HC(frame||0x3b2114);for(const sg of[1,-1])at3(.4*sg,0,0,1,()=>{
  const pad=add3(new THREE.TorusGeometry(.375,.095,10,FQ<1?16:36),lea);pad.position.z=-.07;pad.scale.set(1,1,1.3);const rim=add3(new THREE.TorusGeometry(.36,.055,10,FQ<1?16:36),br);rim.position.z=.07;
  const L=S3(.36,HLENS(),[0,0,.06],[1,1,.3]);L.renderOrder=3;if(FQ===1){for(let i=0;i<6;i++){const a=i*TAU/6+.3;dot3(.022,HMET(0xf6d58a),[Math.cos(a)*.36,Math.sin(a)*.36,.12])}
   const gl=add3(new THREE.TorusGeometry(.25,.022,6,14,.8),mat('Hglint',{color:0xffffff,emissive:0xffffff,emissiveIntensity:.7,transparent:true,opacity:.75}));gl.position.z=.15;gl.rotation.z=1.75}},.2*sg);
  B3(.12,.07,.07,br,[0,.02,.11]);T3(.045,.016,br,[0,.02,.15])}).rotation.x=tilt||0}
function strap3(y,r,c){const g=new THREE.CylinderGeometry(r,r*.99,.15,40,1,true);const m=add3(g,HC(c));m.position.set(0,y,-.02);return m}

function headBob(q){q=q||S.sk;const sob=q.dodge|0,skin=0xf0a878,tip=sob>=3?0xe58a68:sob?0xdf6048:0xd93a2c,hair=[0xd9731f,0xc55f17,0xe88a32];
 const s=sculpt(HV(),(d,p)=>{const y=d.y;p.x*=1.0+.1*near2(d,.72,-.35,.42);p.y*=1.04;if(y<0)p.x*=1+.05*y;
  p.z+=.09*near2(d,.52,-.3,.3)-.13*near2(d,.4,.13,.25)+.07*near3(d,0,-.42,.9,.36)+.12*near3(d,0,-.86,.5,.26)-.05*near3(d,0,-.68,.73,.13);p.y-=.05*near3(d,0,-.9,.42,.3);p.z*=.96},
  skinTint(skin,{cheek:.62,nose:.4,blush:sob>=3?0xe57a5a:0xdd5240,stub:0x9a6a50,ex:.4}));
 for(const sg of[1,-1])eye3(.385*sg,.12,.71,.27,{iris:['#3f86b8','#8fd0ec'],lid:0xeb9d70,rim:0xd27a60,up:sob?.62:sg>0?.5:.16,low:.5,tilt:-.14,lx:sob?.05:-.24*sg,ly:sob?.02:-.06});
 goggles3(.12,.9,.02);
 /* nose: bridge, bulb and nostrils, redder while the bottle is about */
 stick([0,.04,.9],[0,-.2,1.02],.085,HC(skin));at3(0,-.235,1.06,1,()=>{S3(.185,HC(tip,1,{roughness:.42}),[0,0,0],[1.08,.94,.95]);for(const sg of[1,-1]){S3(.1,HC(tip,1,{roughness:.5}),[.145*sg,-.035,-.05],[1,.85,.95]);dot3(.03,HC(0x5a1c14),[.075*sg,-.15,.03],[1.2,.5,1])}
  if(!sob&&FQ===1)for(const z of[[-.1,.07,.13],[.09,.02,.155]])crease([[z[0],z[1],z[2]],[z[0]+.03,z[1]-.03,z[2]+.012],[z[0]+.02,z[1]-.07,z[2]+.006]],.008,0x8a1420)});
 /* grin with a gap, under the moustache */
 at3(0,-.62,.86,1,()=>{S3(.23,HC(0x4a1212),[0,.0,-.05],[1.1,.55,.5]);teeth(.32,.1,.045,.09,4,q.coin?0:-1);S3(.1,HC(0xd8605a),[0,-.075,.02],[1.1,.4,.6]);crease([[-.25,.02,-.02],[0,-.15,.08],[.25,.02,-.02]],.042,0xc8644e)});
 /* handlebar moustache, combed strand by strand */
 const R=rng(5);for(const sg of[1,-1])for(let i=0;i<13;i++){const k=i/12,a=R()*.03,y0=-.36-.09*k,len=.5+.2*(1-Math.abs(k-.4));lock([[.02*sg,y0,1.09-.05*k],[(.2+a)*sg,y0-.09-.05*k,1.1-.07*k],[(.2+len*.52)*sg,y0-.13-.02*k,.94-.05*k],[(.2+len*.84)*sg,y0+.02+.05*(1-k),.8],[(.24+len*.86)*sg,y0+.17+.05*(1-k),.75]],.078-.02*k,hair[i%3],{seg:12,fat:t=>Math.max(.05,Math.pow(Math.sin(Math.PI*Math.min(1,.16+t*.86)),.8))})}
 /* flying cap: sculpted crown, seams, fur edge, flaps and buckles */
 const lea=0x7a431f,cap=sculpt(HB(),(d,p)=>{const f=Math.max(0,d.z);p.multiplyScalar(1.085);p.y=Math.max(p.y,.4-.03*Math.abs(d.x)-(f<.1?.95*(1-f*10):0));p.y+=.06;p.x*=1.01;const seam=Math.min(Math.abs(d.x),1);p.y-=.025*Math.exp(-seam*seam*900)},(d,c)=>{c.copy(lin(lea)).multiplyScalar(.78+.3*Math.max(0,d.y)+.12*Math.sin(d.x*9+d.y*7)*Math.sin(d.z*8));if(Math.abs(d.x)<.022)c.multiplyScalar(.5)},64);
 if(FQ===1)for(let i=0;i<6;i++)for(const sg of[1,-1]){const a=.5+i*.13;dot3(.013,HC(0xe8c48a),[.055*sg,1.13*Math.sin(a)+.03,1.1*Math.cos(a)])}
 const fr=rng(11),fur=[0xead2a4,0xd9b981,0xf6e6c2],nf=FQ<1?16:46;for(let i=0;i<nf;i++){const a=(i/(nf-1)-.5)*2.9;dot3(.075+.022*fr(),HC(fur[i%3],1,{roughness:1}),[Math.sin(a)*1.06,.475+.02*fr()-.02*Math.abs(Math.sin(a)),Math.cos(a)*1.04-.02],[1,.85,.8])}
 const st=strap3(.12,1.12,0x2c1a10);st.scale.set(1,1,.97);st.geometry.dispose();st.geometry=new THREE.CylinderGeometry(1,1,.15,40,1,true,.62,TAU-1.24);
 for(const sg of[1,-1]){at3(.985*sg,-.3,.2,1.12,()=>{S3(.36,HC(0x6b3a1b),[0,.02,0],[.34,1.45,.9]);S3(.35,HC(0xe6cc9c,1,{roughness:1}),[-.045*sg,.0,.03],[.34,1.5,.97]);dot3(.03,HMET(0xe0a93e),[.13*sg,-.12,.06])},0);
  lock([[.98*sg,-.72,.24],[.92*sg,-.95,.3],[.97*sg,-1.12,.32]],.05,0x4a2814,{fat:()=>.9});B3(.03,.09,.09,HMET(0xe0a93e),[.96*sg,-.84,.28])}}

function headPru(){const skin=0xf2b48e,hair=[0x5b3118,0x47240f,0x6e3f20];
 const s=sculpt(HV(),(d,p)=>{const y=d.y;p.x*=.95;p.y*=1.06;if(y<.05){const k=Math.min(1,(.05-y));p.x*=1-.3*k*k-.07*k}p.z+=.07*near2(d,.52,-.18,.3)-.12*near2(d,.35,.1,.24)+.05*near3(d,0,-.5,.86,.26)+.1*near3(d,0,-.88,.47,.2)-.035*near3(d,0,-.7,.7,.11);p.z*=.95},
  skinTint(skin,{cheek:.42,nose:.16,blush:0xe8705c,ex:.36}));
 for(const sg of[1,-1]){eye3(.355*sg,.08,.72,.245,{iris:['#4b7a4a','#9cc77f'],lid:0xd98d74,rim:0xd08a70,up:sg>0?.3:.18,low:.42,tilt:.1,lash:0x24120a,lashes:1,lx:.1,ly:.02});
  /* one eyebrow is permanently unconvinced */
  const up=sg>0?.14:0;lock([[.13*sg,.4+up*.4,.98],[.34*sg,.47+up,.93],[.56*sg,.42+up*.7,.8]],.042,hair[1],{dark:.9,fat:t=>Math.max(.15,1-t*.75)});ear3(sg,0xe9a47e,.17,.95);S3(.05,HC(0xfffaf0,1,{roughness:.15}),[.99*sg,-.25,-.02])}
 /* nose */
 lock([[0,.1,.9],[0,-.08,1.0],[0,-.2,1.1]],.075,0xefab84,{dark:.97,fat:t=>.7+.35*t});S3(.075,HC(0xee9f7c),[0,-.205,1.075],[1,.85,1]);for(const sg of[1,-1])S3(.05,HC(0xe39371),[.065*sg,-.225,1.02],[1,.8,1]);
 /* lips, pressed together so nothing rude gets out */
 crease([[-.2,-.52,.88],[-.08,-.485,.97],[0,-.505,.985],[.08,-.485,.97],[.21,-.5,.88]],.042,0xb83c40);crease([[-.17,-.535,.89],[0,-.565,.975],[.17,-.525,.89]],.055,0xcf5552);crease([[-.22,-.522,.88],[0,-.527,1.0],[.23,-.498,.88]],.013,0x5a1518);dot3(.022,HC(0x4a2414),[.34,-.42,.93]);
 /* round spectacles on a chain */
 const gd=HMET(0xc99538),dk=HC(0x2a1a18,1,{roughness:.3});for(const sg of[1,-1]){at3(.37*sg,.07,1.0,1,()=>{add3(new THREE.TorusGeometry(.31,.036,10,FQ<1?16:40),dk);S3(.3,HLENS(),[0,0,0],[1,1,.16]).renderOrder=3;if(FQ===1){const gl=add3(new THREE.TorusGeometry(.21,.018,6,12,.7),mat('Hglint',{color:0xffffff}));gl.position.z=.06;gl.rotation.z=1.8}},.16*sg);stick([.67*sg,.1,.94],[.97*sg,.06,.0],.024,dk);lock([[.93*sg,.05,.1],[1.0*sg,-.3,.12],[.82*sg,-.8,.1],[.45*sg,-1.12,-.1]],.016,0xd9a94a,{seg:18,fat:()=>1})}
 lock([[-.075,.12,1.05],[0,.16,1.08],[.075,.12,1.05]],.03,0x2a1a18,{fat:()=>1,dark:1});
 /* hair: a smooth base with combed strands running into the bun */
 const line=x=>.66-.62*x*x;
 sculpt(HB(),(d,p)=>{p.multiplyScalar(1.05);p.y*=1.04;if(d.z>-.12&&d.y<line(d.x)+.02||d.y<-.62)p.multiplyScalar(.86)},(d,c)=>c.copy(lin(hair[1])).multiplyScalar(.9),60);
 const R=rng(3),n=FQ<1?12:40,at=(a,e,k)=>{const D=ANG(a,e);return[D[0]*k*.985,D[1]*k*1.05,D[2]*k*.98]};for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*2,a=u*1.75,e=Math.asin(clamp(line(Math.min(1,Math.abs(Math.sin(a)))*(Math.abs(a)>1.57?1:1)),-.2,.9))-.02+.04*R(),b=a*.92;lock([at(a,e-.05,1.0),at(a,e+.16,1.085),at(b,e+(1.2-e)*.5,1.1),at(b*.8,1.16,1.1),[Math.sin(b)*.14,1.2,-.16]],.068+.018*R(),hair[i%3],{seg:11,dark:.72,fat:t=>.12+.95*Math.sin(Math.PI*Math.min(1,.02+t*.95))})}
 at3(0,1.32,-.24,1,()=>{S3(.34,HC(hair[1]),[0,0,0],[1,.88,1]);for(let i=0;i<(FQ<1?4:9);i++){const a=i*TAU/9;const P=[];for(let j=0;j<6;j++){const b=a+j*.55,e=-.9+j*.42;P.push([Math.cos(b)*Math.cos(e)*.36,Math.sin(e)*.33,Math.sin(b)*Math.cos(e)*.36])}lock(P,.075,hair[i%3],{dark:.75,fat:t=>.6+.5*Math.sin(Math.PI*t)})}});
 T3(.27,.045,HC(0xb8332f),[0,1.14,-.22],[Math.PI/2-.1,0,0]);
 /* two pencils, sharpened */
 for(const sg of[1,-1]){const A=[-.5*sg,1.18,-.12],B=[.5*sg,1.5,-.28];stick(A,B,.036,HC(0xf0b429));stick(B,[.545*sg,1.515,-.288],.038,HC(0xe07a7a));const t=add3(new THREE.ConeGeometry(.036,.1,8),HC(0xf1d3a4));t.position.set(-.545*sg,1.165,-.112);t.rotation.z=1.26*sg;dot3(.014,HC(0x222222),[-.59*sg,1.15,-.106])}
 for(const sg of[1,-1])lock([[.86*sg,.3,.42],[.97*sg,-.02,.4],[.86*sg,-.3,.45],[.92*sg,-.42,.5]],.036,hair[0])}

function headGus(){const skin=0xe39a6c,bd=[0x4a2c18,0x5e3a20,0x37200f,0x74482a];
 const s=sculpt(HV(),(d,p)=>{const y=d.y;p.x*=1.06+.06*near2(d,.75,-.45,.5);p.y*=.99;p.z+=.12*near2(d,.3,.36,.24)+.09*near2(d,.55,-.2,.26)-.13*near2(d,.35,.1,.2);if(y<-.2){const k=clamp((-.2-y)*3,0,1)*clamp((d.z+.4)*2,0,1);p.multiplyScalar(1+.1*k)}p.z*=.97},
  skinTint(skin,{cheek:.5,nose:.5,blush:0xc9543a,shade:0x7a3f26,ex:.34,more:(d,c)=>{const k=clamp((-.3-d.y+.34*Math.max(0,Math.abs(d.x)-.5)*2)*7,0,1)*clamp((d.z+.5)*3,0,1);c.lerp(lin(bd[2]),k);const o=near3(d,.62,.0,.78,.12)+near3(d,.7,-.08,.7,.08)+.8*near3(d,-.2,.52,.83,.09);c.lerp(lin(0x2a211c),Math.min(.72,o*.8))}}));
 for(const sg of[1,-1]){eye3(.335*sg,.11,.79,.19,{iris:['#7a4a1e','#c98d43'],lid:0xcf8258,rim:0xb5674a,up:.3,low:.34,tilt:.2,lx:.04});ear3(sg,0xd98a60,.23,1.05);
  /* tired bags and crow's feet */
  crease([[.17*sg,-.05,.98],[.34*sg,-.1,.98],[.5*sg,-.04,.88]],.028,0xb8694a);if(FQ===1)for(const e of[-.03,.06])crease([[.56*sg,.1+e*.5,.85],[.63*sg,.1+e*1.6,.79],[.7*sg,.1+e*2.6,.71]],.012,0x99553a);
  /* eyebrows you could lose a spanner in */
  const R=rng(20+sg);for(let i=0;i<(FQ<1?4:11);i++){const k=i/10;lock([[(.08+k*.4)*sg,.3+.13*k,1.05-.12*k],[(.16+k*.42)*sg,.39+.12*k+.05*R(),1.1-.15*k],[(.27+k*.45)*sg,.4+.08*k+.06*R(),1.0-.17*k]],.062,bd[i%4])}}
 crease([[-.06,.3,1.03],[-.045,.38,1.05],[-.05,.46,1.0]],.016,0x8a4a30);crease([[.05,.3,1.03],[.04,.37,1.05],[.05,.44,1.0]],.016,0x8a4a30);
 /* broken nose with a plaster */
 lock([[0,.22,.98],[.05,.06,1.1],[.0,-.1,1.13]],.12,0xdd9064,{dark:.95,fat:t=>.75+.35*t});S3(.17,HC(0xd97a55,1,{roughness:.5}),[0,-.13,1.14],[1.15,.9,.9]);for(const sg of[1,-1]){S3(.095,HC(0xd2734f),[.16*sg,-.155,1.06],[1,.85,1]);dot3(.032,HC(0x4a1c12),[.085*sg,-.25,1.12],[1.2,.5,1])}
 at3(.02,.07,1.205,1,()=>{B3(.26,.075,.02,HC(0xf3d9b4),[0,0,0],[-.35,0,.22]);B3(.08,.075,.024,HC(0xe5bf92),[0,0,.002],[-.35,0,.22])});
 /* mouth and beard */
 S3(.17,HC(0x3a0f0d),[0,-.43,.98],[1.15,.32,.5]);crease([[-.18,-.44,1.02],[0,-.5,1.1],[.18,-.44,1.02]],.045,0xb9584a);
 const R=rng(7),rows=FQ<1?3:7,cols=FQ<1?9:19;for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){const k=r/(rows-1),a=((i+(r%2)*.5)/(cols-1)-.5)*(3.3-k*1.1)+(R()-.5)*.08,e=-.42-k*.72+.36*Math.max(0,Math.abs(a)-.7)*(1-k),D=ANG(a,e);if(Math.abs(a)<.28&&k<.1)continue;const j=1.09,L=.3+.14*R()+.12*k*(1-Math.min(1,Math.abs(a))),P=[D[0]*j*1.07,D[1]*j*.98,D[2]*j*.97];
  lock([[P[0]*.93,P[1]*.93+.05,P[2]*.93],[P[0]*1.05,P[1]-.03,P[2]*1.05],[P[0]*1.06+(R()-.5)*.1,P[1]-L*.65,P[2]*1.05],[P[0]*.97+(R()-.5)*.12,P[1]-L,P[2]*(.98+.06*R())]],.105+.03*R(),bd[Math.floor(R()*4)],{seg:7})}
 for(const sg of[1,-1])for(let i=0;i<9;i++){const k=i/8;lock([[.03*sg,-.27-.07*k,1.13],[(.17+.05*k)*sg,-.31-.08*k,1.15-.03*k],[(.38+.1*(1-k))*sg,-.42-.08*k,1.03],[(.5+.14*(1-k))*sg,-.58-.03*k,.93]],.075,bd[i%4])}
 /* cap with a peak, stitched panels and a badge */
 const ov=0x2a66a8;sculpt(HB(),(d,p)=>{p.multiplyScalar(1.1);p.y=Math.max(p.y*.97,.56-.2*Math.max(0,-d.z));p.y+=.05;p.x*=1.03;p.y+=.03*Math.sin(d.x*5+1)*Math.max(0,d.y)},(d,c)=>{c.copy(lin(ov)).multiplyScalar(.75+.35*Math.max(0,d.y));const a=Math.atan2(d.x,d.z),q=Math.abs(((a/(TAU/6))%1+1)%1-.5);if(q>.485)c.multiplyScalar(.55);if(near3(d,-.5,.7,.5,.2)>.4)c.multiplyScalar(.6)},64);
 const bn=add3(new THREE.CylinderGeometry(1.115,1.13,.17,44,1,true),HC(0x1c4777));bn.position.set(0,.63,-.0);bn.scale.set(1.02,1,.99);
 {const g=new THREE.SphereGeometry(1,28,10,0,Math.PI,0,Math.PI/2);const v=add3(g,HC(0x1c4777));v.position.set(0,.57,.86);v.rotation.set(.2,0,0);v.scale.set(.82,.13,.7);const u=add3(new THREE.CircleGeometry(1,28,0,Math.PI),HC(0x122f50));u.position.set(0,.568,.86);u.rotation.set(Math.PI/2+.2,0,0);u.scale.set(.82,.7,1)}
 at3(0,.87,1.0,1,()=>{const b=add3(new THREE.CylinderGeometry(.17,.17,.04,26),HC(0xf4ead4));b.rotation.x=Math.PI/2;T3(.17,.022,HMET(0xe0a93e),[0,0,0]);B3(.045,.24,.03,HMET(0x8fa1b3),[0,0,.03],[0,0,.7]);B3(.045,.24,.03,HMET(0x8fa1b3),[0,0,.03],[0,0,-.7])}).rotation.x=-.5;S3(.075,HC(0x1c4777),[0,1.13,0],[1,.6,1]);
 stick([-1.15,.05,-.35],[-1.08,.22,.55],.04,HC(0xe8a92a));{const t=add3(new THREE.ConeGeometry(.04,.12,8),HC(0xf1d3a4));t.position.set(-1.073,.232,.61);t.rotation.x=Math.PI/2-.18}
 for(const sg of[1,-1])for(let i=0;i<4;i++)lock([[1.0*sg,.5,.1+i*.09],[1.12*sg,.2,.12+i*.09],[1.09*sg,-.05,.16+i*.09],[1.05*sg,-.25,.2+i*.09]],.07,bd[i%4])}

function headDoris(){const skin=0xf5bd9c,hair=[0xf0c65a,0xdca93c,0xf9dc8a];
 sculpt(HV(),(d,p)=>{p.y*=1.03;if(d.y<0)p.x*=1-.2*d.y*d.y;p.z+=.1*near2(d,.5,-.28,.28)-.11*near2(d,.35,.1,.24)+.05*near3(d,0,-.5,.86,.3)+.1*near3(d,0,-.88,.47,.2);p.z*=.95},skinTint(skin,{cheek:.45,nose:.25,blush:0xec6a78,ex:.36}));
 for(const sg of[1,-1]){eye3(.35*sg,.08,.72,.25,{iris:['#2f79c4','#9ad6ff'],lid:0xe79c92,rim:0xd98a78,up:.62,low:.36,tilt:.12,lash:0x2a140c,lashes:1,ly:.05});lock([[.14*sg,.42,.98],[.34*sg,.52,.93],[.56*sg,.45,.8]],.036,0xb07a24,{dark:.9});}
 S3(.09,HC(0xee9a80),[0,-.17,1.06],[1,.85,1]);lock([[0,.08,.92],[0,-.06,1.0],[0,-.16,1.07]],.07,0xf2b292,{dark:.97,fat:t=>.7+.3*t});
 at3(0,-.5,.87,1,()=>{S3(.25,HC(0x5a1218),[0,-.02,-.06],[1.1,.5,.5]);S3(.25,HC(0xfff8ea,1,{roughness:.2}),[0,.02,-.03],[1.02,.3,.5]);crease([[-.31,.08,-.03],[-.12,.07,.09],[0,.05,.1],[.12,.07,.09],[.31,.08,-.03]],.038,0xc8203a);crease([[-.3,.07,-.03],[-.16,-.08,.07],[0,-.13,.1],[.16,-.08,.07],[.3,.07,-.03]],.05,0xd42a44)});
 if(FQ===1)for(const sg of[1,-1])for(const f of[[.42,-.17],[.52,-.12],[.5,-.24]])dot3(.016,HC(0xc07848),[f[0]*sg,f[1],.93-.25*(f[0]-.4)]);
 const cap=0x9c2740;sculpt(HB(),(d,p)=>{const f=Math.max(0,d.z);p.multiplyScalar(1.085);p.y=Math.max(p.y,.5-(f<.3?1.1*(1-f/.3):0));p.y+=.05},(d,c)=>{c.copy(lin(cap)).multiplyScalar(.78+.32*Math.max(0,d.y));if(Math.abs(Math.abs(d.x)-.42)<.018)c.multiplyScalar(.55)},60);
 at3(0,.84,.76,.74,()=>goggles3(0,.02,-.7,0x5a1424));const R=rng(4);for(const sg of[1,-1])for(let i=0;i<9;i++){const y=.42-i*.13,x=.9+.1*Math.sin(i*.9);const P=[];for(let j=0;j<6;j++){const b=j*1.25+i;P.push([(x+Math.cos(b)*.1)*sg,y-j*.035,.42-i*.03+Math.sin(b)*.1])}lock(P,.066,hair[i%3],{seg:18})}
 for(let i=0;i<7;i++){const x=-.36+i*.12;lock([[x,.6,.93],[x+.05,.5,1.06],[x+.15,.44,1.02],[x+.2,.52,.97]],.06,hair[i%3])}
 for(const sg of[1,-1])S3(.05,HMET(0xf0c050),[.92*sg,-.52,.3])}

function headAce(){const skin=0xe8b08c,hr=0x17120f;
 sculpt(HV(),(d,p)=>{p.x*=.9;p.y*=1.13;if(d.y<0)p.x*=1-.22*d.y*d.y;p.z+=.1*near2(d,.5,-.12,.22)-.12*near2(d,.33,.12,.22)-.05*near2(d,.5,-.5,.24)+.08*near2(d,.3,.36,.2)+.2*near3(d,0,-.9,.43,.2);p.z*=.96},skinTint(skin,{cheek:.35,nose:.35,shade:0x7f4a38,ex:.33}));
 for(const sg of[1,-1]){eye3(.325*sg,.12,.77,.2,{iris:['#5d6f7c','#b8cad6'],lid:0xc98a70,rim:0xb06a58,up:sg>0?.12:.32,low:.3,tilt:.24,lx:.12,ly:-.05});ear3(sg,0xdd9c78,.2,.9);const u=sg>0?0:.12;lock([[.09*sg,.29+u*.3,1.05],[.3*sg,.4+u*.6,1.02],[.58*sg,.43+u*.7,.82]],.07,hr,{dark:.9,fat:t=>Math.max(.1,1.05-t)});crease([[.24*sg,-.2,.98],[.42*sg,-.34,.92],[.44*sg,-.56,.82]],.02,0xa8664a)}
 /* long nose, kept high */
 lock([[0,.28,.95],[0,.1,1.13],[0,-.08,1.25],[0,-.18,1.16]],.115,0xe0a07a,{dark:.96,fat:t=>.7+.4*t});S3(.1,HC(0xd98768),[0,-.14,1.2],[1,.9,1]);for(const sg of[1,-1])S3(.065,HC(0xd58a68),[.085*sg,-.17,1.1]);
 /* waxed moustache, recently serviced */
 for(const sg of[1,-1])for(let i=0;i<8;i++){const k=i/7;lock([[.02*sg,-.29-.05*k,1.12],[.2*sg,-.37-.05*k,1.12],[.48*sg,-.38-.04*k,1.0],[.76*sg,-.24-.02*k,.92],[.88*sg,-.02,.92],[.8*sg,.08,.95],[.73*sg,.02,.97]],.062,i%3?hr:0x33261f,{seg:18,fat:t=>Math.max(.1,1-t*.92)})}
 crease([[-.17,-.56,.93],[.02,-.58,1.0],[.2,-.51,.93]],.036,0xa84a40);for(let i=0;i<7;i++){const x=(i-3)*.045;lock([[x*1.3,-.72-.5*Math.abs(x),.84],[x*1.4,-.88,1.02],[x*.9,-1.05,1.05],[x*.15,-1.28,1.0]],.06,hr)}
 crease([[-.62,.02,.8],[-.6,-.16,.86],[-.52,-.34,.88]],.022,0xb5574a);
 /* monocle on a cord */
 at3(.34,.11,1.0,1,()=>{add3(new THREE.TorusGeometry(.25,.032,10,36),HMET(0xe6b040));S3(.24,HLENS(),[0,0,0],[1,1,.2]).renderOrder=3;const g=add3(new THREE.TorusGeometry(.17,.018,6,12,.8),mat('Hglint',{color:0xffffff}));g.position.z=.06;g.rotation.z=1.7},.16);lock([[.58,.05,.95],[.76,-.3,.8],[.72,-.8,.6],[.5,-1.15,.3]],.014,0x1a1a1a,{seg:20,fat:()=>1});
 /* black leather cap, red band, gold K */
 sculpt(HB(),(d,p)=>{const f=Math.max(0,d.z);p.multiplyScalar(1.07);p.x*=.93;p.y=Math.max(p.y*1.13,.52-(f<.25?1.2*(1-f/.25):0));p.y+=.05},(d,c)=>{c.copy(lin(0x2c2a33)).multiplyScalar(.75+.6*Math.max(0,d.y));if(Math.abs(d.x)<.03)c.copy(lin(0xb3241c))},60);
 at3(0,.98,.66,.68,()=>goggles3(0,.02,-.75,0x15110f));}

function headBase(){const skin=0xc98458,gr=[0xb9b6ae,0x94918a,0xd8d5cc];
 sculpt(HV(),(d,p)=>{p.x*=1.0;p.y*=1.06;p.z+=.08*near2(d,.5,-.35,.3)-.12*near2(d,.34,.12,.22)+.09*near3(d,0,-.88,.47,.26)+.06*near2(d,.28,.36,.22);p.x*=1+.06*near2(d,.7,-.5,.35);p.z*=.96},skinTint(skin,{cheek:.35,nose:.35,blush:0xb5523a,shade:0x6e3a24,stub:0x7d6555,ex:.34}));
 for(const sg of[1,-1]){eye3(.335*sg,.11,.77,.205,{iris:['#4a5b3a','#93a870'],lid:0xb06c48,rim:0x99573c,up:.22,low:.2,tilt:-.18,ly:-.03});ear3(sg,0xc07a50,.2,.98);crease([[.17*sg,-.08,.95],[.34*sg,-.15,.96],[.5*sg,-.08,.86]],.032,0x9a5a3c);for(let i=0;i<6;i++)lock([[(.1+i*.08)*sg,.36+.02*i,1.02-.04*i],[(.18+i*.08)*sg,.44,1.05-.05*i],[(.3+i*.08)*sg,.4-.02*i,.96-.05*i]],.052,gr[i%3])}
 lock([[0,.2,.95],[0,.02,1.06],[0,-.12,1.12]],.115,0xc27a50,{dark:.95,fat:t=>.7+.35*t});S3(.15,HC(0xbd6c48),[0,-.14,1.11],[1.1,.9,.9]);for(const sg of[1,-1])S3(.08,HC(0xb86a46),[.13*sg,-.165,1.05]);
 for(const sg of[1,-1])for(let i=0;i<14;i++){const k=i/13;lock([[(.01+.25*k)*sg,-.3-.03*k,1.1-.07*k],[(.06+.3*k)*sg,-.4-.04*k,1.13-.1*k],[(.07+.36*k)*sg,-.54-.05*k,1.06-.13*k]],.06,gr[i%3],{seg:14})}
 crease([[-.2,-.62,.92],[0,-.6,1.0],[.2,-.62,.92]],.042,0x8f4636);
 for(const sg of[1,-1])for(let i=0;i<5;i++)lock([[1.0*sg,.45,-.05+i*.1],[1.05*sg,.22,-.02+i*.1],[1.0*sg,.02,.05+i*.08]],.06,gr[i%3]);
 /* peaked cap */
 const nv=0x3f5a45;sculpt(HB(),(d,p)=>{const r=Math.hypot(p.x,p.z)||1,k=d.y>.32?1.28:1.1;p.multiplyScalar(k);p.y=clamp(p.y,.5,1.02+.16*Math.max(0,d.z))+.05*Math.sin(d.x*4)},(d,c)=>c.copy(lin(nv)).multiplyScalar(.7+.45*Math.max(0,d.y)),56);
 const bn=add3(new THREE.CylinderGeometry(1.12,1.1,.2,44,1,true),HC(0x22352a));bn.position.set(0,.56,0);{const v=add3(new THREE.SphereGeometry(1,28,10,0,Math.PI,0,Math.PI/2),HC(0x15171a,1,{roughness:.2}));v.position.set(0,.47,.84);v.rotation.x=.38;v.scale.set(.86,.1,.58)}
 lock([[-.8,.53,.8],[0,.5,1.14],[.8,.53,.8]],.035,0xe0a93e,{fat:()=>1,dark:1});S3(.11,HMET(0xe6b040),[0,.76,1.17],[1,1,.4]);for(const sg of[1,-1])lock([[.08*sg,.76,1.16],[.24*sg,.8,1.15],[.36*sg,.87,1.1]],.05,0xe6b040);
 /* headset and microphone */
 const dk=HC(0x23262b,1,{roughness:.35});for(const sg of[1,-1]){const c=V3(.29,.29,.17,dk,[1.09*sg,-.02,.02]);c.rotation.z=Math.PI/2;const f=V3(.22,.22,.19,HC(0x74c97c,1,{roughness:.35}),[1.1*sg,-.02,.02]);f.rotation.z=Math.PI/2}
 lock([[1.12,-.15,.1],[1.05,-.55,.55],[.68,-.72,.95],[.32,-.68,1.13]],.03,0x30343a,{fat:()=>1,dark:1,seg:14});S3(.095,HC(0x15171a,1,{roughness:1}),[.28,-.67,1.15],[1.3,1,1])}

/* ---- portraits: the same heads, photographed once and reused in every dialogue ---- */
const FACES={BOB:headBob,PRU:headPru,GUS:headGus,DORIS:headDoris,ACE:headAce,BASE:headBase},FBACK={BOB:['#ffd98a','#d9862c'],PRU:['#cfe0ff','#5b7fc0'],GUS:['#bfe0f5','#3f77a5'],DORIS:['#ffd9ec','#d86f9f'],ACE:['#ffb59f','#a92f22'],BASE:['#c4efc6','#3f8a4c']},PICS={};
let KEYL=null,RIML=null;
/* the shop light comes from behind the aircraft, so people get a lamp of their own */
function faceLight(on){if(!KEYL){KEYL=new THREE.DirectionalLight(0xfff0dc,0);KEYL.position.set(-1.6,1.9,2.6);RIML=new THREE.DirectionalLight(0xa9d2ff,0);RIML.position.set(2.4,.9,-.6);SC3.add(KEYL,RIML)}KEYL.intensity=on;RIML.intensity=on*.55}
function headPic(who){if(!GL3||!FACES[who])return null;const key=who+(who==='BOB'?bobKey():'');if(key in PICS)return PICS[key];
 try{const m=instance('Xhead'+key,()=>{const root=new THREE.Group();G3=root;FACES[who]();return root});m.position.set(0,0,0);m.rotation.set(.03,who==='ACE'?-.34:.3,0);
  SC3.add(m);faceLight(1.02);CAMP.position.set(0,.12,5.6);CAMP.lookAt(0,.1,0);R3.render(SC3,CAMP);faceLight(0);SC3.remove(m);const c=mk(384,384);c.getContext('2d').drawImage(R3.domElement,0,0,384,384);for(const k in PICS)if(k.startsWith(who))delete PICS[k];return PICS[key]=c}
 catch(e){console.error('portrait',who,e&&e.stack);return PICS[key]=null}}
/* 5.6 away through a 30 degree lens: one head radius is a third of the half picture */
function drawHead(c,who,x,y,r){const p=headPic(who);if(!p)return false;const s=r*3;c.imageSmoothingQuality='high';c.drawImage(p,x-s/2,y-s/2,s,s);return true}
function face(c,who,x,y,r){const p=headPic(who);if(!p)return flatFace(c,who,x,y,r);const B=FBACK[who];c.save();const g=c.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r*1.05);g.addColorStop(0,B[0]);g.addColorStop(1,B[1]);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
 c.beginPath();c.rect(x-r*2,y-r*2,r*4,r*2);c.arc(x,y,r,0,Math.PI);c.clip();drawHead(c,who,x,y+r*(who==='GUS'?-.1:who==='PRU'?.14:.04),r*({GUS:.72,PRU:.72,ACE:.76}[who]||.82));c.restore();
 c.save();c.strokeStyle='#0b151d';c.lineWidth=Math.max(1.5,r*.06);c.beginPath();c.arc(x,y,r,0,Math.PI);c.stroke();c.restore()}
function dorisPic(){const c=$('pvdoris');if(c)face(c.getContext('2d'),'DORIS',84,88,74)}
/* take the photographs while a menu is open, one per tick, so a flight never stutters */
function developFaces(){const L=Object.keys(FACES);const step=()=>{const w=L.shift();if(!w)return;if(mode!=='play')headPic(w);else{L.unshift(w);return setTimeout(step,1500)}setTimeout(step,60)};if(GL3)setTimeout(step,250)}
