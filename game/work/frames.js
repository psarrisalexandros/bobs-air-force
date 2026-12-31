// Frame samples use the same Canvas renderer as the offline fallback.
for(const [l,id,t] of [[5,'bi',9],[43,'f22',13],[54,'sr',21],[60,'ufo',12]]){
 fresh();fill();S.level=l;S.cleared=l-1;S.plane=id;S.co.own=S.wm.own=0;
 act('fly');settle();
 step(60*t);if(mode!=='play')throw Error('interrupted flight '+l);
 snap('../frames/flight-'+l);sayLog('frame',l,plane().id,G.t,G.phase,cv.width,cv.height);
 if(l===60){
  let j=0;while(!G.bossObj?.in&&mode==='play'&&j<180){step(30);j++}
  if(!G.bossObj?.in)throw Error('boss never entered');
  step(420);snap('../frames/moon');sayLog('boss',G.bossObj.kind,G.bossObj.age);
 }
}
