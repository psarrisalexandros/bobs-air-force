const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:390,height:800}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../app/www/index.html')+'');await p.waitForTimeout(2500);
const out=await p.evaluate(()=>{const Z=2048;R3.setSize(Z,Z,false);
 /* a model in a pose, cut to its own edges */
 const shot=(id,o,r,dist=3.6,bob=0,blade=0)=>{const pl=buildPlane(id,o);pl.traverse(n=>{if(n.name==='dyn:gear'&&id!=='bi')n.visible=false});const u=pl.userData;if(u.prop)u.prop.rotation.z=blade;
  const g=new THREE.Group();g.add(pl);pl.rotation.set(0,r[1],0);g.rotation.set(r[0],0,r[2]);SC3.add(g);faceLight(.9);CAMP.position.set(0,0,dist);CAMP.lookAt(0,0,0);CAMP.updateProjectionMatrix();R3.render(SC3,CAMP);faceLight(0);SC3.remove(g);
  const c=mk(Z,Z),x=c.getContext('2d');x.drawImage(R3.domElement,0,0);const d=x.getImageData(0,0,Z,Z).data;let a=Z,b=Z,e=0,f=0;for(let y=0;y<Z;y+=2)for(let q=0;q<Z;q+=2)if(d[(y*Z+q)*4+3]>150){a=Math.min(a,q);e=Math.max(e,q);b=Math.min(b,y);f=Math.max(f,y)}
  const pt=v=>{g.updateMatrixWorld(true);const k=new THREE.Vector3(...v).applyMatrix4(pl.matrixWorld).project(CAMP);return[((k.x*.5+.5)*Z-a)/(e-a),((-k.y*.5+.5)*Z-b)/(f-b)]};
  const pts=Object.fromEntries(Object.entries({tailL:[-.1,0,.95],tailR:[.1,0,.95],gunL:[-.14,.16,-.7],gunR:[.14,.16,-.7]}).map(([k,v])=>[k,pt(v)]));
  const k=mk(e-a+8,f-b+8);k.getContext('2d').drawImage(c,a-4,b-4,k.width,k.height,0,0,k.width,k.height);const so=mk(k.width,k.height),sx=so.getContext('2d');sx.drawImage(k,0,0);const im=sx.getImageData(0,0,k.width,k.height);for(let i=3;i<im.data.length;i+=4)im.data[i]=im.data[i]>215?255:0;sx.putImageData(im,0,0);return{c:k,so,w:k.width,h:k.height,pts}};
 const sky=(x,S,a,rays,cx,cy)=>{const g=x.createLinearGradient(0,0,0,S);a.forEach(([p,c])=>g.addColorStop(p,c));x.fillStyle=g;x.fillRect(0,0,S,S);x.save();x.translate(cx*S,cy*S);x.fillStyle=rays;for(let i=0;i<12;i++){const t=i*TAU/12+.1;x.beginPath();x.moveTo(0,0);x.arc(0,0,S*1.6,t,t+TAU/24);x.fill()}x.restore()};
 const clouds=(x,S,col)=>{x.fillStyle=col;for(const[a,b,r]of[[.0,1.0,.16],[.2,1.05,.17],[.42,1.07,.15],[.63,1.06,.17],[.84,1.03,.17],[1.0,.97,.14]]){x.beginPath();x.arc(a*S,b*S,r*S,0,TAU);x.fill()}};
 const put=(x,S,m,cx,cy,w,o={})=>{const W=w*S,H=W*m.h/m.w,X=cx*S-W/2,Y=cy*S-H/2;const at=n=>[X+m.pts[n][0]*W,Y+m.pts[n][1]*H];if(o.under)o.under(at,W);
  /* a clean edge so the shape reads at the size of a phone icon */
  const q=S*(o.edge??.012),t=mk(S,S),y=t.getContext('2d');y.imageSmoothingQuality='high';for(let i=0;i<32;i++)y.drawImage(m.so,X+Math.cos(i*TAU/32)*q,Y+Math.sin(i*TAU/32)*q,W,H);y.globalCompositeOperation='source-in';y.fillStyle=o.col||'#fff';y.fillRect(0,0,S,S);
  x.save();x.shadowColor='rgba(8,30,50,.45)';x.shadowBlur=S*.035;x.shadowOffsetY=S*.016;x.drawImage(t,0,0);x.restore();x.imageSmoothingQuality='high';x.drawImage(m.c,X,Y,W,H);if(o.over)o.over(at,W)};
 const jet=(x,a,dir,len,wid,cols)=>{x.save();x.translate(a[0],a[1]);x.rotate(dir);for(const[l,w,c]of[[1,1,cols[0]],[.72,.68,cols[1]],[.42,.38,cols[2]]]){x.fillStyle=c;x.beginPath();x.moveTo(0,-wid*w);x.quadraticCurveTo(len*l*.55,-wid*w*1.25,len*l,0);x.quadraticCurveTo(len*l*.55,wid*w*1.25,0,wid*w);x.fill()}x.restore()};
 const star=(x,a,r,c1,c2)=>{for(const[k,c]of[[1,c1],[.6,c2],[.3,'#fff']]){x.fillStyle=c;x.beginPath();for(let i=0;i<16;i++){const t=i*TAU/16,q=r*k*(i%2?.5:1);x.lineTo(a[0]+Math.cos(t)*q,a[1]+Math.sin(t)*q)}x.fill()}};
 const blue=[[0,'#1673c8'],[.6,'#5bbcf0'],[1,'#bfe9ff']],sun=[[0,'#3a1d6e'],[.45,'#e0482f'],[1,'#ffc14a']];
 const bi=shot('bi',{},[.62,Math.PI+.62,-.32],3.6,0,.5),biUp=shot('bi',{},[1.05,-.62,.1],4.4,0,.6),f22=shot('f22',{missile:0},[1.05,-.72,.12],3.8),f22b=shot('f22',{},[1.15,-.72,.02],3.8),biA=shot('bi',{},[1.0,-.5,-.02],4.4,0,.6),biF=shot('bi',{},[.3,Math.PI+.28,-.3],3.4,0,.5);
 const fire=['#ff7a1a','#ffc53a','#fff6cf'],cool=['#2f8cff','#8fd8ff','#ffffff'];
 const D={
  A:{bg:(x,S)=>{sky(x,S,blue,'rgba(255,255,255,.14)',.5,.55);clouds(x,S,'rgba(255,255,255,.95)')},fg:(x,S,k=1)=>put(x,S,biA,.5,.5-.01*k,.90*k)},
  B:{bg:(x,S)=>{sky(x,S,sun,'rgba(255,230,150,.13)',.3,.8)},fg:(x,S,k=1)=>put(x,S,f22,.5+.03*k,.5-.03*k,.76*k,{under:(at,W)=>{for(const n of['tailL','tailR'])jet(x,at(n),Math.PI*.70,W*.42,W*.06,fire)}})},
  C:{bg:(x,S)=>{sky(x,S,blue,'rgba(255,255,255,.14)',.5,.55);clouds(x,S,'rgba(255,255,255,.95)')},fg:(x,S,k=1)=>{put(x,S,f22b,.5+.17*k,.5-.19*k,.56*k,{edge:.009,under:(at,W)=>{for(const n of['tailL','tailR'])jet(x,at(n),Math.PI*.72,W*.4,W*.055,cool)}});put(x,S,biUp,.5-.10*k,.5+.12*k,.72*k)}},
  D:{bg:(x,S)=>{sky(x,S,sun,'rgba(255,230,150,.16)',.5,.5)},fg:(x,S,k=1)=>put(x,S,biF,.5,.47,1.0*k,{over:(at,W)=>{for(const n of['gunL','gunR'])star(x,at(n),W*.085,'#ff8a1e','#ffd94a')}})}};
 delete D.D;const res={};for(const n in D){const S=1024,c=mk(S,S),x=c.getContext('2d');D[n].bg(x,S);D[n].fg(x,S);res[n]=c.toDataURL();
  const f=mk(1296,1296),y=f.getContext('2d');D[n].fg(y,1296,.66);res[n+'-fg']=f.toDataURL();const g=mk(1296,1296);D[n].bg(g.getContext('2d'),1296);res[n+'-bg']=g.toDataURL()}
 return res});
for(const n in out)fs.writeFileSync(''+__dirname+'/'+n+'.png',Buffer.from(out[n].split(',')[1],'base64'));await b.close()})().catch(e=>{console.log(e);process.exit(1)})
