const fs=require('node:fs'), canvas=require('@napi-rs/canvas');
const src=fs.readFileSync(process.env.GAME,'utf8').split('<script>')[1].split('</script>')[0];
let time=0,timers=[],n=0,els={},saved={},listeners={};function rect(){return {width:360,height:780,x:0,y:0,left:0,top:0,right:360,bottom:780}}
function listen(id){return (k,fn)=>(listeners[id+':'+k]??=[]).push(fn)}
function fire(id,k,props={}){for(const fn of (listeners[id+':'+k]||[]))fn({preventDefault(){},pointerType:'touch',pointerId:1,clientX:240,clientY:490,...props})}
function el(id){if(els[id])return els[id];let q=/^(cv|fx|gl|pv.*|gusc|cmc|.*can.*|char.*|bob.*|cpr.*|cgu.*|hero.*|hcv.*|pp.*)$/.test(id)?canvas.createCanvas(360,360):{};return els[id]=Object.assign(q,{classList:{toggle(){},add(){},remove(){}},style:{setProperty(){}},id,innerHTML:'',hidden:id==="toast",getBoundingClientRect:rect,querySelectorAll:()=>[],addEventListener:listen(id),children:Array.from({length:6},()=>({classList:{toggle(){}}})),firstChild:{style:{}}})}
const mocks={document:{createElement:t=>canvas.createCanvas(300,150),getElementById:el,querySelectorAll:()=>[],addEventListener:listen('doc')},localStorage:{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},navigator:{},window:{devicePixelRatio:1,addEventListener:listen('win')},addEventListener:listen('win'),requestAnimationFrame:()=>{},setInterval:()=>{},setTimeout:(fn,ms=0)=>{timers.push({fn,at:time+ms,id:++n});return n},clearTimeout:id=>timers=timers.filter(t=>t.id!==id),performance:{now:()=>time},ImageData:canvas.ImageData,Path2D:canvas.Path2D,Worker:undefined,canvas,fs,els,fire,saved,runTimers(ms){time+=ms;let i;while((i=timers.findIndex(t=>t.at<=time))!==-1)timers.splice(i,1)[0].fn()},sayLog:console.log};
const test=fs.readFileSync(process.argv[2]||'try.js','utf8');
let seed=+process.env.SEED||171;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let code=src+'\n'+fs.readFileSync('helpers.js','utf8')+'\n'+test;
new Function(...Object.keys(mocks),code)(...Object.values(mocks));
