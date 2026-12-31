function seeded(seed){Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
for(let i=0;i<24;i++){
 fresh();seeded(i+1941);S.level=5;S.tut=true;S.up.gun=2;S.up.armor=1;
 act("fly");settle();let seconds=0,seen=false,fingerprint=[],count=0;
 while(mode==='play'&&seconds<420){
  step(6);seconds+=.1;
  if(G.bossObj&&!seen){seen=true;fingerprint=[G.bossObj.act,G.hp,G.killed,G.tmp.beam,G.tmp.thick,G.tmp.rapid];}
  if(G.bossObj?.ph===2)count++;
 }
 sayLog(JSON.stringify({variant:"Betsy",run:i,seconds:+seconds.toFixed(1),clear:G.phase==='clear'&&mode==='over'&&LAST?.L===5&&G.hp>0,hp:G.hp,phase:+(count/10).toFixed(1),fingerprint,auto:S.auto}));
}
