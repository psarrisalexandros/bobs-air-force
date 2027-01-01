// Flies every mission and lists what overlaps and should not. GAME=<html> [SEED=815] [LV=5,10] [DBG=1] node check.cjs overlaps.js (about 2 minutes)
{
const box=(n,x,y,hw,hh,o)=>({n,x,y,hw,hh,...o}),HBX={ship:[46,118],carrier:[58,150],tank:[108,74]};
const LV=(globalThis.process.env.LV||'').split(',').filter(Boolean).map(Number);const tot={};const ex={};
function see(L,a,b,ov){const k=[a,b].join(' × ');const q=(tot[k]??={n:0,L:new Set(),max:0});q.n++;q.L.add(L);if(ov>q.max){q.max=ov;ex[k]=`L${L} t=${G.t.toFixed(1)} ${G.phase}`}}
function inter(a,b){const w=Math.min(a.x+a.hw,b.x+b.hw)-Math.max(a.x-a.hw,b.x-b.hw),h=Math.min(a.y+a.hh,b.y+b.hh)-Math.max(a.y-a.hh,b.y-b.hh);return w>3&&h>3?w*h/Math.min(4*a.hw*a.hh,4*b.hw*b.hh):0}
function shot(L){const dbg=(k,a)=>{if(globalThis.process.env.DBG&&!a.e.seen){a.e.seen=1;const{x,y,wx,wy,tag,slot,road,mc,sway,rail,t,own}=a.e;sayLog('DBG',L,k,a.n,JSON.stringify({x,y,wx,wy,tag,slot,road,mc,sway,rail,t,own,G:G.t}))}};
 const s=[],X=x=>x-220+W/2+G.gx,Y=w=>H-w+BG.dist;
 for(const c of BG.ch.values()){
  for(const p of c.props)p.k==='base'?s.push(box('base',X(p.x+22),Y(p.wy),60,128,{id:p.id})):s.push(box('carrierProp',X(p.x),Y(p.wy),55,146,{id:p.id}));
  for(const m of c.marks)s.push(box('mark:'+m.k,X(m.x),m.k==='rock'?Y((c.n+1)*CH-m.ty/TS):Y(m.wy),m.k==='rock'?4:m.k==='bridge'?10:9,m.k==='bridge'?m.len/2:9,{sc:1}));
  for(const h of c.houses)s.push(box('house',X(h[0]/TS),Y((c.n+1)*CH-h[1]/TS),h[3]/TS/2,h[4]/TS/2,{sc:1}))}
 const mv=[];
 const b=G.bossObj;if(b&&HBX[b.kind]){mv.push(box('BOSS-'+b.kind,b.x,b.y,...HBX[b.kind]))}
 if(G.rw){const k=G.rw.k||(bgKind===0||bgKind<2&&isWater(X(G.rw.wx),clamp(Y(G.rw.wy),0,H))?'c':'b');G.rw.k=k;mv.push(box('TAKEOFF-'+k,X(G.rw.wx)+(k==='b'?22:0),Y(G.rw.wy),k==='b'?60:55,k==='b'?128:146))}
 for(const e of G.en)if(e.ground&&e.rail===undefined&&!e.hid&&!e.gone&&e.y>-30)mv.push(box('u:'+e.k+(e.road?'(road)':''),e.x,e.y,e.r*.85,e.r*.85,{e}));
 if(G.tr)for(const c of G.tr.cars){const wy=G.tr.wy+c.o;if(WL.ridge(wy,bgKind)<.5)mv.push(box('train',X(WL.rail(wy,bgKind)),Y(wy),7,16,{tr:1}))}
 const vis=o=>o.y+o.hh>0&&o.y-o.hh<H&&o.x+o.hw>0&&o.x-o.hw<W;
 for(let i=0;i<mv.length;i++){const a=mv[i];if(!vis(a))continue;
  for(const o of s){if(!vis(o))continue;if(a.e&&(a.e.own===o.id&&o.id||a.e.slot&&o.n==='base'||a.e.dk||o.n==='mark:bridge'&&(a.e.road||a.e.mb||a.e.rail)))continue;if(a.tr&&o.sc&&/bridge|station|portal/.test(o.n))continue;if(o.n==='mark:portal'&&a.e?.road)continue;const v=inter(a,o);if(v>.12&&!(a.e&&o.id&&a.e.wy!==undefined&&!a.e.road&&o.n==='base'))see(L,a.n,o.n,v)}
  for(let j=i+1;j<mv.length;j++){const o=mv[j];if(a.tr&&o.tr||a.e&&o.e&&(a.e.rail||o.e.rail))continue;if(a.e?.mb||o.e?.mb||a.e?.rail&&o.tr||o.e?.rail&&a.tr)continue;const v=inter(a,o);if(v>.25){see(L,...[a.n,o.n].sort(),v);if(a.e)dbg(o.n,a)}}
  // terrain
  const sea=/ship|carrier|TAKEOFF-c|u:(boat|tboat|sub|rig)/.test(a.n);let bad=0,n=0;
  for(let p=-1;p<=1;p+=.5)for(let q=-1;q<=1;q+=.25){const sx=a.x+a.hw*p*.9,sy=a.y+a.hh*q*.9;if(sy<0||sy>H)continue;n++;const g=s2w(sx,sy),i=gridAt(g[0],g[1]);if(i<0)continue;const m=TMPC.Mg[i];if(sea?m!==1&&m!==10:m===1)bad++}
  if(!a.e?.dk&&!a.e?.barge&&!a.tr&&!a.e?.road&&!a.e?.mb&&n&&bad/n>.08){see(L,a.n,sea?'LAND':'WATER',bad/n);if(a.e)dbg('terrain',a)}}
 for(const a of mv)if(a.e?.road&&vis(a)){const wy=H-a.y+BG.dist,g=s2w(a.x,a.y),i=gridAt(g[0],g[1]);if(i>=0&&TMPC.Mg[i]===1&&!s.some(o=>o.n==='mark:bridge'&&Math.abs(o.y-a.y)<o.hh+14)){see(L,a.n,'WATERroad'+(a.e.portal?'*':''),1);dbg('wr',a)}}
 const bg=G.en.filter(e=>/^(heavy|ufo|heli|balloon|gondola)$/.test(e.k)&&!e.tag&&e.y>0&&e.y<H);airN+=bg.length;for(let i=0;i<bg.length;i++)for(let j=i+1;j<bg.length;j++)if(Math.hypot(bg[i].x-bg[j].x,bg[i].y-bg[j].y)<(bg[i].r+bg[j].r)*.95)see(L,'AIR:'+bg[i].k,bg[j].k,1);
}
let airN=0;const stat={u:0,barge:0};const Ls=LV.length?LV:Array.from({length:60},(_,i)=>i+1);
for(const L of Ls){if((L-1)%5===0||LV.length)fresh();S.tut=true;S.auto=false;S.level=L;S.plane='f16';S.planes=['bi','f16'];startLevel({L,md:'replay'});settle();G.count=0;
 let n=0,bt=0;while(mode==='play'&&n<60*140&&bt<60*45){G.inv=9;G.hp=G.maxHp;G.pb=[];G.eb=[];step(1);n++;if(G.bossObj)bt++;if(n%60===0)stat.u+=G.en.length;if(n%15===0)shot(L)}stat.sp=(stat.sp||0)+G.spawned;mode='menu'}sayLog(JSON.stringify(stat),airN);
for(const[k,q]of Object.entries(tot).sort((a,b)=>b[1].n-a[1].n))sayLog(String(q.n).padStart(5),q.max.toFixed(2),k,'['+[...q.L].join(',')+']',ex[k]);

}