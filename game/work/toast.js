/* Notes sit in the upper third, over the picture, where there is nothing to tap. A page full of buttons gets them at the bottom. */
function placeToast(){
 const el=$('toast');if(el.hidden)return;
 const low=()=>{el.style.top='auto';el.style.bottom=ui.querySelector?.('.launch')?'calc(134px + env(safe-area-inset-bottom,0px))':ui.querySelector?.('.nb')?'calc(78px + env(safe-area-inset-bottom,0px))':'8px'};
 if(mode==='play'||!ui.querySelectorAll)return low();
 const st=$('stage').getBoundingClientRect(),h=el.offsetHeight||60,y=r=>r.top-st.top,seen=r=>r.width&&r.bottom>st.top&&r.top<st.bottom;
 const taps=[...ui.querySelectorAll('button,input,textarea')].map(b=>b.getBoundingClientRect()).filter(seen);
 const pic=[...ui.querySelectorAll('canvas')].map(c=>c.getBoundingClientRect()).find(r=>seen(r)&&r.height>90&&y(r)>50&&y(r)<st.height*.23);
 const want=pic?(pic.height>140?pic.bottom-st.top-h-8:y(pic)+(pic.height-h)/2):st.height*.09, /* the lower edge of a large picture, so a face stays in sight */
  free=t=>t>=8&&t+h<=st.height*.46&&!taps.some(r=>y(r)<t+h+5&&r.bottom-st.top>t-3);
 for(let d=0;d<st.height*.4;d+=4)for(const t of [want+d,want-d])if(free(t)){el.style.top=Math.round(t)+'px';el.style.bottom='auto';return}
 low()
}
