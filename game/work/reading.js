// Flies every mission and lists messages that are on screen for less time than they need. GAME=<html> [LV=5,10] node check.cjs reading.js
{const LV=(globalThis.process.env.LV||'').split(',').filter(Boolean).map(Number),old=typeof readTime==='undefined';
const need=t=>Math.max(1.8,t.length/17),seen={radio:[0,0,[]],strip:[0,0,[]]};
const open=()=>old?!G.tut&&!G.warning&&!G.msg&&!G.bossObj&&!G.tg.length&&!G.count&&!G.ms.exit&&G.py>212&&G.eb.every(e=>e.y>155||e.x>250):cardClear();
for(const L of LV.length?LV:Array.from({length:60},(_,i)=>i+1)){
 if((L-1)%5===0||LV.length)fresh();S.tut=true;S.auto=true;S.level=L;S.plane='f16';S.planes=['bi','f16'];startLevel({L,md:'story'});settle();G.count=0;
 const all={radio:new Map(),strip:new Map()};
 const see=(k,ref,x,vis)=>{if(ref){let c=all[k].get(ref);if(!c)all[k].set(ref,c={x,t:0});if(vis)c.t+=1/60}};
 let n=0,bt=0;while(mode==='play'&&n++<60*150&&bt<60*40){G.inv=9;G.hp=G.maxHp;step(1);if(mode!=='play')break;if(G.bossObj)bt++;
  see('radio',G.rc,G.rc?.txt||'',G.rc&&open());const m=G.warning||(!G.tut&&G.msg)||null;see('strip',m,m?m.text||m[0]:'',true)}
 for(const k in all)for(const c of all[k].values()){const q=seen[k];q[0]++;if(c.t<need(c.x)-.05){q[1]++;q[2].push('L'+L+' '+c.t.toFixed(1)+'/'+need(c.x).toFixed(1)+' '+c.x)}}mode='menu'}
for(const k of ['radio','strip']){const q=seen[k];sayLog(k,q[0],'shown,',q[1],'too short');for(const t of q[2].slice(0,+(globalThis.process.env.N||25)))sayLog('  '+t)}}
