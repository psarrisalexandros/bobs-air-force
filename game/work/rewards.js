const reasons=['Objective complete','Bob crashed','Cargo escaped','Bomber lost','Missed photo','Train crossed','Not enough targets'];
const kinds=['story','replay','daily','weekly','endless'];
function medalName(m,L=G.L){
 return ({convoy:L===32?'Two in 2 s':L===2?'90% destroyed':'Stop all before last third',escort:L===43?'Hold formation':L===13?'No lightning hit':'Bomber at 60%+',bridge:L===49?'Escorts first':'Derail moving train',recon:'Take 3 · lose <30% HP',boss:L===25?'Dodge wreckage':'Win without revive',sweep:aceDue(L)?'Beat the Baron':'90% destroyed'})[m.k]||'Keep flying'
}
function secondMedal(m,kf){
 const L=G.L;
 switch(m.k){
 case 'convoy':return L===2?kf>=.9:m.done&&(L===32?m.double:!m.late);
 case 'bridge':return m.done&&(L===49?m.both:m.derail&&!m.stopped);
 case 'recon':return m.done&&G.dmg<G.maxHp*.3;
 case 'escort':return m.done&&G.fr&&(L===43?m.help:L===13?!m.struck:G.fr.hp>=G.fr.max*.60);
 case 'boss':return m.done&&(L===25?!G.debrisHit:!G.rev);
 default:return aceDue(L)?!!G.gotBaron:kf>=.9
 }
}
function recordRun(ok,score=0,stars=0){
 if(G.logged)return;G.logged=true;
 const m=G.ms,p=plane().id;
 const why=!ok?1:m.done||m.k==='endless'?0:({convoy:2,escort:3,recon:4,bridge:5})[m.k]||6;
 S.log.push({p,l:G.L,t:Math.round(G.runClock),manual:Math.round(G.manual),prompt:Math.round(G.prompt||0),ok,goal:!!m.done,why,stars,score,via:kinds.indexOf(G.md),kit:Object.keys(UP).map(lvl).join('.'),choice:''});
 S.log=S.log.slice(-180);S.flown[p]=(S.flown[p]||0)+1;
 if(campaign()&&m.k==='recon')S.captures[G.L]=(S.captures[G.L]||0)|m.pts.reduce((a,t,i)=>a|(t.ok?1<<i:0),0);
 if(ok&&G.L<=5&&G.md==='replay'&&S.won&&p==='bi')S.betsy=(S.betsy||0)|(1<<(G.L-1))
}
function comboRows(){return (G.cb>G.baronPay?`<tr><td>Combo · peak ${G.cmax}</td><td>+ ${G.cb-G.baronPay}</td></tr>`:'')+(G.baronPay?`<tr><td>Baron bounty</td><td>+ ${G.baronPay}</td></tr>`:'')}
function videoNote(){return S.noads?'Included with Remove ads.':window.BobBridge?.rewarded?'Watch a short video to claim.':'Free in the offline edition.'}
function doubleButton(){return S.dbl||!LAST.coins?'':`<button data-a="dbl">Double flight pay · +${LAST.coins}</button><small>${videoNote()}</small>`}
function pay(base,bonus){
 const n=(base+bonus)*(S.dbl?2:1);S.coins+=n;bump('earned',n);return n
}
function finishFlight({L,m,hpF,dth,coins,bonus,rows,st,lab,ts0}){
 const md=G.md,story=md==='story',won=story&&L===60;
 const paid=pay(coins,bonus);
 if(S.dbl)rows+=`<tr><td>Flight + bonuses · ${coins+bonus}</td><td>× 2</td></tr>`;
 let subsidy=0;
 if(story&&L===1&&!S.cleared&&!S.grant1){
  S.grant1=true;if(S.up.gun===1)subsidy=Math.max(0,210-S.coins);
  if(subsidy){S.coins+=subsidy;rows+=`<tr><td>One-time workshop grant</td><td>+ ${subsidy}</td></tr>`}
 }
 const logStars=st.filter(Boolean).length;
 recordRun(true,paid,logStars);
 if(story){mapFocus=L<60?L+1:60;expanded=new Set([regionOf(mapFocus)]);S.tries=3;delete S.loss[L];S.cleared=Math.max(S.cleared,L);if(won)S.won=true;else S.level=L+1}
 const info={convoy:'Line up on the warning flare before each wave.',escort:'Intercept the raiders before they reach the blue wing.',bridge:'Target the marked bridge before the engine arrives.',recon:'Steer through the brackets. Taking photos is automatic.',sweep:'Stay in line with more targets to reach 70%.'};
 const note=(!m.done&&info[m.k]||gusLine(hpF,dth))+(story?gusDeal():'');
 const before=S.coins;achCheck();const awards=S.coins-before;
 const prizes=[...PAINTS,['Photo album',120],['Ace tail emblem',150],['Full honours',180]].filter(q=>q[1]>ts0&&q[1]<=totalStars()).map(q=>q[0]);
 LAST={coins:paid,L,boss:G.boss,md,dbl:S.dbl};carryDeaths=0;OV=null;hud.hidden=true;mode='over';save();
 const missing=lab.filter((x,i)=>!((S.stars[L]||0)&1<<i));
 const ribbon=st.map((x,i)=>`<div class="star ${x?'on':''}"><b>★</b><span>${lab[i]}</span></div>`).join('');
 const title=won?'The sky is yours':story||md==='replay'?'Flight '+fmt(L)+' complete':(md==='daily'?'Daily':'Weekly')+(m.done?' complete':' · landed');
 const audit=G.ratings?`<p class="note">Region · ${G.ratings.map(x=>Math.round(x*100)+'%').join(' / ')}</p>`:'';
 const extra=[G.cp&&G.warnings?'Prudence · '+G.warnings+' warnings':'',G.repaired?'Prudence repaired '+Math.floor(G.repaired)+' HP':'',G.clearedShots?'Doris cleared '+G.clearedShots+' rounds':''].filter(Boolean).join(' · ');
 panel(`<div class="card report"><small>DEBRIEF · ${Math.round(G.runClock)} S · ${Math.round(G.manual)} S MANUAL</small>
 <h2>${title}</h2>${campaign()?'<div class="stars">'+ribbon+'</div>':'<p>'+BRIEF[L-1]+'</p>'}
 <details><summary>Flight pay <b class="coins" id="earned">+${paid}</b></summary><table>${rows}</table>${audit}<p class="note">${extra}</p></details>
 ${subsidy||awards?'<p class="note">Extra · '+[subsidy?'grant +'+subsidy:'',awards?'trophies +'+awards:''].filter(Boolean).join(' · ')+'</p>':''}
 ${prizes.length?'<p class="gold">Unlocked · '+prizes.join(' · ')+'</p>':''}
 <button class="go" data-a="${story?'next':md==='daily'&&!m.done?'retry':'missions'}">${won?'Epilogue':story?'Continue · '+fmt(S.level):md==='daily'&&!m.done?'Try Daily again':'Mission map'} ›</button>
 ${campaign()&&missing.length?`<button data-replay="${L}">Replay · ${missing[0]}</button>`:''}
 ${photoStrip(m)}${doubleButton()}${gusHtml(note)}${bestBtn()}<button data-a="hangar">Hangar</button></div>`,1);gusDraw()
}
function endlessOver(){
 if(G.paid)return;G.paid=1;mode='over';hud.hidden=true;setMusic('menu');
 const km=distanceKm(),best=km>S.best;S.best=Math.max(S.best,km);
 const coins=pay(Math.round((km*4+G.cb)*(1+.06*S.sk.coin)),0);
 recordRun(G.hp>0,coins);LAST={coins,L:G.L,md:'endless',dbl:S.dbl};achCheck();save();OV=null;
 panel(`<div class="card"><small>SECTOR ${G.leg} · BEST ${S.best} KM</small><h2>${best?'New record!':'Patrol over'}</h2><p>${km} km · Best combo ${G.cmax}</p><p class="coins" id="earned">+${coins}</p><button class="go" data-a="endless">Fly again</button>${doubleButton()}<button data-a="menu">Home</button></div>`,1)
}
function bestBuy(){
 const pin=PLANES.find(q=>q.id===S.pin&&!S.planes.includes(q.id));
 if(pin)return [pin.price,pin.name,'p',pin.id,'Savings goal'];
 const options=[],m=S.log.at(-1)?.why===3?'escort':pickMission(S.level);
 const needs=({escort:['doris','missile','drone','aim'],recon:['dodge','armor','pru'],convoy:['gun','elec','cluster','aim'],boss:['gun','armor','missile'],bridge:['bomb','laser','aim']})[m]||['gun','armor','aim'];
 for(const k of needs){
  if(UP[k]&&S.up[k]<plane().caps[k]&&UP[k].lv[S.up[k]])options.push([price(k,S.up[k]),UP[k].lv[S.up[k]][0],'u',k]);
  if(SKL[k]&&S.sk[k]<5)options.push([skPrice(S.sk[k]),SKL[k][0],'s',k]);
  if(k==='doris'&&S.wm.lv<4)options.push([WMP[S.wm.lv],'Doris','w','']);
  if(k==='pru'&&S.co.lv<5)options.push([CPP[S.co.lv],'Prudence','c',''])
 }
 const b=options.sort((a,b)=>a[0]-b[0])[0];
 if(b)b.push(({escort:'Cover the bomber',recon:'Reach photo targets',convoy:'Stop the convoy',boss:'Last longer against the boss',bridge:'Break the bridge'})[m]||'Clear the next wave');
 return b
}
function bestBtn(){
 const a=bestBuy();if(!a)return '';
 const [cost,name,type,id,why]=a;
 return `<button class="advice" data-bb="${type}:${id}"><small>${why}</small>${cost>S.coins?'Save '+(cost-S.coins)+' more for '+name:name+' · '+cost+' ›'}</button>`
}
