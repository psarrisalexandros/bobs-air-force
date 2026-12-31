const qInfo=document.getElementById('report');let qCount=0,qAt=performance.now(),qRate=0;
function qRefresh(now){
 qCount++;
 if(now-qAt>1000){
 qRate=Math.round(qCount*1000/(now-qAt));qAt=now;qCount=0;
 if(!qInfo.textContent.includes('ERROR'))qInfo.textContent=[(LIVE3?'WebGL 3D':'2D')+' '+qRate+'fps '+(BG.ready?'ready':'loading'),mode+' · '+SCR+' · '+(AU.ctx?.state||'silent'),G?['L'+G.L,G.md,G.phase,'HP'+Math.ceil(G.hp),G.auto?'AUTO':'manual','t'+Math.floor(G.t),G.killed+'/'+G.spawned].join(' '):''].join('\n')
 }
 requestAnimationFrame(qRefresh)
}
requestAnimationFrame(qRefresh)
const qAudio=document.createElement('span');qAudio.style='position:fixed;left:0;top:50px;pointer-events:none;z-index:500;background:#000b;color:#fff;font:11px monospace;white-space:pre';document.body.appendChild(qAudio);
let qAnalysers;
setInterval(()=>{
 if(!AU.ctx)return;
 if(!qAnalysers)qAnalysers=[AU.sg,AU.mg].map(n=>{const a=AU.ctx.createAnalyser();a.fftSize=4096;n.connect(a);return a});
 const a=qAnalysers.map(n=>{let samples=new Float32Array(n.fftSize);n.getFloatTimeDomainData(samples);let high=0;for(let s of samples)high=Math.max(high,Math.abs(s));return high.toFixed(3)});
 qAudio.textContent='SFX '+a[0]+' Music '+a[1]+'\n'+innerWidth+' × '+innerHeight;
},300)
