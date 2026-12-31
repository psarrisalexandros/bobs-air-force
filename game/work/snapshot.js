fresh();let flight=0,stuck=0,furthest=0;
const ads=process.argv[3]==='ad';
const enough=k=>S.coins>=price(k,S.up[k])&&S.up[k]<plane().caps[k];
function buy(k){if(enough(k)){act({c:UP[k].cat});act({u:k});let n=S.up[k];if(curShow===n)act({vl:'1'});act('buyu');return S.up[k]>n}}
function buyPlane(id){let p=PLANES.find(p=>p.id===id);if(!S.planes.includes(id)&&S.coins>=p.price){act({p:id});act('buyp');return true}}
function gear(){
 if(!S.planes.includes('ww')){buy('gun');buyPlane('ww');if(!S.planes.includes('ww')){if(S.level>=4)buy('armor');return}}
 if(!S.planes.includes('f16')){
 if(S.up.gun<5)for(let i=0;i<4;i++)buy('gun');
 if(!S.up.armor)buy('armor');if(!S.up.drone)buy('drone');if(S.up.bomb<2)buy('bomb');
 if(S.up.gun>=5)buyPlane('f16');return}
 if(!S.planes.includes('f22')){
 for(const k of ['laser','gun','armor','missile','drone','bomb'])if(S.up[k]<({laser:1,gun:6,armor:2,missile:2,drone:2,bomb:3}[k]))buy(k);
 if(!S.sk.coin&&S.coins>=300)act({sk:'coin'});
 buyPlane('f22');return}
 for(const k of ['laser','gun','armor','drone','elec','missile','bomb'])buy(k);
 if(S.up.gun===8&&S.up.drone===4&&S.up.laser===3&&S.up.bomb===5)buyPlane('ufo')
}
while(!S.won&&flight<100&&stuck<13){
 let L=S.level;flight++;gear();act('fly');settle();
 let seconds=0,rev=0,photoTime=null,peak=0,tail=[],bossAt=null,p2=null;
 while(mode==='play'&&seconds<420){
  step(30);seconds+=.5;
 if(G.ms.k==='recon'&&G.ms.pts.every(x=>x.ok||x.miss)&&!photoTime)photoTime=seconds;
 if(G.bossObj?.in&&!bossAt)bossAt=seconds;
 if(G.bossObj?.ph===2&&!p2)p2=seconds;
 if(seconds>=55&&G.ms.k==='recon'&&seconds%5===0)tail.push([seconds,G.en.length,...[...new Set(G.en.map(z=>z.k))]]);
 peak=Math.max(peak,G.en.length);
  if(mode==='over'&&ui.innerHTML.includes('data-a="revive"')){if(ads){act('revive');rev++}else act('nodeath')}
 }
 let clear=G.phase==='clear'&&mode==='over'&&LAST?.L===L&&G.hp>0;
 if(clear&&ads)act('dbl');
 sayLog(JSON.stringify({flight,L,clear,photoTime,tail,peak,bossAt,p2,lostDrones:G.dr.filter(d=>!d.alive).length,dmg:G.dmg,maxHp:G.maxHp,seconds,rev,plane:S.plane,gun:S.up.gun,drone:S.up.drone,armor:S.up.armor,missile:S.up.missile,laser:S.up.laser,bomb:S.up.bomb,coins:S.coins,health:Math.round(G.hp),k:G.killed,s:G.spawned,obj:G.ms.done,tries:S.tries,next:S.level,boss:G.bossObj?.act}));
 if(mode==='play')break;
 if(S.level>furthest){furthest=S.level;stuck=0}else stuck++;
}
sayLog('Final',ads,S.won,furthest,totalStars(),S.coins,S.st)
