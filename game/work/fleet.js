// Controlled, independent starts against the same campaign boss.
// No wingman, copilot, skills, purchased lives or store products.
for(const seed of [171,815,901])for(const id of ['f16','f117','f22','star','ufo']){
 fresh();S.tut=true;S.level=45;S.cleared=44;S.plane=id;S.planes.push(id);S.up={...plane().caps};
 // In a real play-through the world scrolls between levels. Here each plane starts at the same origin.
 BG.key='';Math.random=(()=>{let n=seed;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})();
 act('fly');settle();
 let n=0,entered=null;
 while(mode==='play'&&n<60*200){step(15);n+=15;if(G.bossObj?.in&&!entered)entered=n/60}
 const clear=G.phase==='clear'&&mode==='over'&&!!LAST&&G.hp>0;
 sayLog(JSON.stringify({seed,id,L:45,clear,seconds:n/60,entered,hpPct:Math.round(100*G.hp/G.maxHp),lostDrones:G.dr.filter(d=>!d.alive).length,dmg:+G.dmg.toFixed(1),kills:G.killed,spawned:G.spawned}));
 if(mode==='play')throw Error('Still running at 200s: '+id);
}
