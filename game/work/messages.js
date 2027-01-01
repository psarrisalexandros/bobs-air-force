/* ---- messages: everything stays long enough to be read ----
   The clock of a message runs only while it can be seen. */
const readTime=(text,min=2.4)=>Math.max(min,1.4+String(text).length*.07);
function cardClear(){
 return !G.tut&&!G.count&&!G.dead&&!G.ms.exit&&!(G.bossObj&&(G.warning||G.msg))&&!(G.px<290&&G.py<200)
}
function warnFlight(text,seconds=1.6){
 const w={text,time:Math.max(seconds,readTime(text)),age:0,keep:readTime(text)*.7},now=G.warning;G.warnings++;
 if(now&&now.text===text){now.time=w.time;return}
 /* Two at once: the first is read, then the second. In a boss fight the newest always wins. */
 if(now&&!G.bossObj&&now.age<now.keep){G.warnNext=w;return}
 showWarning(w)
}
function showWarning(w){G.warning=w;G.warnNext=null;audioCue('warn')}
function readStep(dt){
 const w=G.warning,m=G.msg;
 if(w)w.age+=dt;
 if(G.warnNext&&(!w||w.age>=w.keep))showWarning(G.warnNext);
 if(m){
  if(!m.read){m.read=1;m.big=m[1]>=2;m[1]=Math.max(m[1],readTime(m[0],2))}
  if(G.warning&&m.big)m[1]+=dt
 }
 if(G.pickup&&(G.pickup[1]-=dt)<=0)G.pickup=null;
 for(const q of G.rq)q.wait=(q.wait||0)+dt;
 G.rq=G.rq.filter(q=>q.wait<16);
 const clear=cardClear();
 if(G.rc){
  if(clear)G.rc.t-=dt;else if((G.rc.hid=(G.rc.hid||0)+dt)>8)G.rc.t=0;
  if(G.rc.t<=0)G.rc=null
 }else if(G.rq.length&&clear){G.rc=G.rq.shift();G.rc.t=readTime(G.rc.txt,3.6);sfx('radio');if(G.rc.v)voice(G.rc.v)}
 /* The Baron gets to finish his sentence. */
 if(G.phase==='clear'&&G.rc&&G.rc.who==='ACE'&&clear&&G.done<dt*2&&(G.lastWord=(G.lastWord||0)+dt)<4)G.done=dt*2
}
/* Drawn under the hostile rounds, so it never hides one. */
function drawRadioCard(){
 const rc=G.rc;if(!rc||!cardClear())return;
 const x=8,y=G.bossObj?78:110,w=276,tint={BOB:'#ffc23c',PRU:'#9fc4ff',DORIS:'#ffb0d8',BASE:'#74c97c'}[rc.who]||'#ff7a5c';
 cx.font='600 12.5px Chakra Petch,sans-serif';
 if(!rc.lines){rc.lines=[''];for(const q of rc.txt.split(' ')){const i=rc.lines.length-1,l=rc.lines[i]?rc.lines[i]+' '+q:q;if(rc.lines[i]&&cx.measureText(l).width>w-62)rc.lines.push(q);else rc.lines[i]=l}}
 const h=Math.max(44,27+rc.lines.length*14);
 cx.save();cx.globalAlpha=Math.min(1,rc.t*3);cx.fillStyle='rgba(8,16,24,.8)';cx.beginPath();cx.roundRect(x,y,w,h,9);cx.fill();cx.strokeStyle=tint;cx.lineWidth=1.5;cx.stroke();
 face(cx,rc.who,x+23,y+h/2,15);cx.textAlign='left';cx.font='700 10px Chakra Petch,sans-serif';cx.fillStyle=tint;cx.fillText(rc.name||{PRU:'PRUDENCE'}[rc.who]||rc.who,x+47,y+15);
 cx.font='600 12.5px Chakra Petch,sans-serif';cx.fillStyle='#f4ead4';rc.lines.forEach((l,i)=>cx.fillText(l,x+47,y+30+i*14));cx.restore()
}
