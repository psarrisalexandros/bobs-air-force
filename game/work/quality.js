/* ---- graphics ----
   "Auto" starts at the highest level and steps down only while flying, and only if that makes the flight smoother.
   A level chosen by hand in the settings is never changed. */
const QL=['low','med','high','max'],QW={low:'low',med:'medium',high:'high',max:'maximum'};
const QDPR={low:1,med:1.5,high:2,max:3},QTREES={low:500,med:1500,high:2600,max:4000};
function autoGraphics(){return S.qm!=='set'}
/* Before "Auto" existed, medium was the value nobody had chosen. Low and high were choices, and they stay. */
function startGraphics(){
 if(!S.qm)S.qm=S.q==='med'?'auto':'set';
 if(!autoGraphics())return;
 if(!S.qa)S.qa={lv:3,fail:[0,0,0,0],day:''};
 /* One hot afternoon should not count for ever: another day, another try, up to three for each level. */
 const a=S.qa,d=today();
 if(a.day!==d){a.day=d;if(a.lv<3&&a.fail[a.lv+1]<3)a.lv++}
 S.q=QL[a.lv];if(typeof sizeLive==='function')sizeLive()
}
const QM={skip:40,wait:0,long:0,n:0,sum:0,slow:0,was:0};
function qualityReset(){Object.assign(QM,{skip:40,wait:0,long:0,n:0,sum:0,was:0,bad:0})}
function liveQuality(lv){S.qa.lv=lv;S.q=QL[lv];if(typeof sizeLive==='function')sizeLive()} /* the ground ahead follows by itself; nothing restarts */
function fpsWatch(dt){
 if(mode!=='play'||!BG.ready||document.hidden||!autoGraphics()||QM.off)return;
 if(!S.qa){startGraphics();return}
 /* The first frames build models. They say nothing about the phone. */
 if(QM.skip>0&&QM.wait<2){QM.skip--;QM.wait+=dt;return}
 /* One long frame is a hitch. Six in a row are a phone that cannot do this at all. */
 if(dt>=.19){if(++QM.long<6){QM.skip=3;QM.wait=1.4;return}QM.n=16;QM.sum=16*dt}else QM.long=0;
 QM.n++;QM.sum+=dt;if(QM.n<75&&(QM.sum<1.6||QM.n<16))return;
 const avg=QM.sum/QM.n;QM.n=QM.sum=0;
 if(QM.was){
  /* Did the last step help? If not, something else holds the rate (battery saver, for example): go back and leave it. */
  if(avg<=QM.was*.9){QM.bad=0;QM.top=S.qa.lv;QM.fail=S.qa.fail.slice()}
  else if(++QM.bad>=2){liveQuality(QM.top);S.qa.fail=QM.fail;QM.off=true;save();return}
 }
 if(avg>.0205&&S.qa.lv>0){
  if(!QM.was){QM.top=S.qa.lv;QM.fail=S.qa.fail.slice()}
  QM.was=avg;S.qa.fail[S.qa.lv]++;liveQuality(S.qa.lv-1);QM.skip=12;QM.wait=QM.long=0;save()
 }else if(avg<=.0205)QM.was=0
}
function nextQuality(){
 const now=autoGraphics()?-1:QL.indexOf(S.q),n=now+1;
 if(n>3){S.qm='auto';S.qa=null;QM.off=false;qualityReset();startGraphics();setQ(S.q)}
 else{S.qm='set';setQ(QL[n])}
}
function qualityLabel(){return autoGraphics()?'auto ('+QW[S.q]+')':QW[S.q]}
