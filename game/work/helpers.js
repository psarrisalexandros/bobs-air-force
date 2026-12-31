function step(n=1,draw=false,dt=1/60){for(let i=0;i<n;i++){runTimers(1000*dt);T+=dt;if(mode==='play'&&BG.ready)update(dt);if(draw)render(dt)}}
function settle(){for(let i=0;i<100&&!BG.ready;i++)runTimers(15);if(!BG.ready)throw Error('World not ready');}
function act(a){uiAct({dataset:typeof a==='string'?{a}:a})}
function snap(n){render(1/60);fs.writeFileSync(n+'.png',cv.toBuffer('image/png'))}
function fill(){S.planes=PLANES.map(z=>z.id);S.plane='ufo';S.up={...plane().caps};S.sk=Object.fromEntries(Object.keys(S.sk).map(k=>[k,5]));S.wm={own:1,lv:4};S.co={own:1,lv:5};S.tut=true;}
function fresh(){S=JSON.parse(JSON.stringify(DEF));OV=null;carryDeaths=0;G=null;mode='menu';}
