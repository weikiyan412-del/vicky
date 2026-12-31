// Both the mobile menu and the zoomed TV use the same destinations.
(() => {
 const mobile=matchMedia('(orientation:portrait), (max-height:540px)');
 const header=$('header'),nav=$('header nav'),main=$('main');
 const home=document.createElement('button');
 home.className='menu-home';
 home.dataset.open='home';
 home.onclick=()=>render('home');
 nav.prepend(home);
 nav.id='channel-menu';
 const toggle=document.createElement('button');
 toggle.className='menu-key';
 toggle.setAttribute('aria-controls',nav.id);
 toggle.innerHTML='<span></span><i aria-hidden="true"></i>';
 header.insertBefore(toggle,nav);
 const items=[...nav.querySelectorAll(':scope > button')];
 items.forEach((item,i)=>item.dataset.number='0'+(i+1));
 const heading=toggle.querySelector('span');
 // Follow the same order and destinations as the menu, including the
 // contact anchor inside About. Keep this row within the CRT clip.
 const strip=document.createElement('nav');
 strip.className='tv-channel-strip';
 const selected=()=>items.findIndex(item=>item.getAttribute('aria-current')==='true');
 function pick(index,fromSwipe=false){
  if(!items[index])return;
  const previous=selected();
  if(index===previous){
   if(channel==='work'&&page)display.querySelector('[data-entry="0"]')?.click();
   return;
  }
  travel?.skipTransition?.();
  items[index].click();
  if(fromSwipe&&moving&&!reducedSky.matches){
   const reader=display.querySelector('.tv-body');
   reader.animate([{translate:index>previous?'9% 0':'-9% 0'},{translate:'0 0'}],
    {duration:220,easing:'cubic-bezier(.2,.72,.25,1)'});
  }
 }
 const tabs=items.map((item,index)=>{
  const tab=document.createElement('button');
  tab.type='button';
  tab.onclick=()=>pick(index);
  strip.append(tab);
  return tab;
 });
 function paintStrip(){
  if(!mobile.matches||!zoomed()){strip.remove();return}
  strip.setAttribute('aria-label',uiText('电视频道'));
  const active=selected();
  tabs.forEach((tab,i)=>{
   const key=items[i].dataset.open;
   const label=key==='home'?'首页':key?titles[key]:'联系';
   tab.textContent=isEnglish&&key==='work'?'Work':isEnglish&&key==='notes'?'Feed':uiText(label);
   tab.setAttribute('aria-current',i===active?'page':'false');
  });
  if(strip.parentElement!==display)display.append(strip);
 }
 let open=false;
 function paint(){
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',uiText(open?'关闭菜单':'打开菜单'));
  home.textContent=uiText('首页');
  home.setAttribute('aria-current',String(channel==='home'));
  paintStrip();
  heading.textContent=uiText(open?'返回':contactActive?'联系':channel==='home'?'菜单':titles[channel]);
  viewButton.textContent=uiText(zoomed()?(mobile.matches?'回到桌面':'← 返回'):'放大电视');
 }
 function showMenu(value){
  open=value;
  hideTag();
  document.body.classList.toggle('choosing',value);
  syncSky();
  if(value)display.querySelectorAll('video').forEach(clip=>clip.pause());
  main.inert=value;
  $('.skip').inert=value;
  paint();
  if(value)nav.scrollTop=0;
  if(mobile.matches)toggle.focus({preventScroll:true});
 }

 // Each selection replaces the menu entry. Native Back closes an uncommitted
 // menu, returns from a case, or restores the previous viewing distance.
 const snapshot=()=>({channel,page,zoom:zoomed(),contact:contactActive});
 const same=(a,b)=>a&&b&&a.channel===b.channel&&a.page===b.page&&a.zoom===b.zoom;
 const identical=(a,b)=>same(a,b)&&a.contact===b.contact;
 let current=snapshot(),restoring=false;
 // A DOM node cannot survive a page change. Store the block and the fraction
 // already read so the location also works after rotating or translating.
 function locationInReader(){
  const area=display.querySelector('.tv-body');
  if(contactActive||area.scrollTop<=2)return null;
  rememberReading(area);
  if(!bookmark)return null;
  const index=[...area.querySelectorAll(readingBlocks)].indexOf(bookmark.anchor);
  return index<0?null:{index,offset:bookmark.offset};
 }
 function resume(position){
  if(!position||contactActive)return;
  const area=display.querySelector('.tv-body');
  const anchor=area.querySelectorAll(readingBlocks)[position.index];
  if(!anchor)return;
  bookmark={anchor,offset:position.offset};
  restoreReading();
  updateProgress(area);
 }
 function save(method,menu=false){
  const prior=method==='pushState'?history.state?.studio:history.state?.prior;
  const position=menu?null:locationInReader();
  history[method]({studio:current,prior,menu,position},'',menu?'#menu':location.href.split('#')[0]);
 }
 display.addEventListener('beforechannel',()=>{
  if(mobile.matches&&!open&&!restoring)save('replaceState');
 });
 function record(){
  if(restoring||open||!mobile.matches)return;
  const next=snapshot();
  if(identical(current,next))return;
  const replace=same(current,next)||
   (current.zoom===next.zoom && current.channel==='work' && current.page && next.channel==='work')||
   (current.zoom&&!next.zoom);
  current=next;
  if(replace&&identical(next,history.state?.prior)){
   history.back();
   return;
  }
  save(replace?'replaceState':'pushState');
 }
 function enter(){
  if(open)return;
  current=snapshot();
  save('replaceState');
  save('pushState',true);
  showMenu(true);
 }
 function leave(){
  if(open)history.back();
 }
 toggle.onclick=()=>open?leave():enter();
 nav.addEventListener('click',event=>{
  if(!open||current.page||!event.target.closest('button[aria-current="true"]'))return;
  event.stopPropagation();
  leave();
 },true);
 // Commit after the selected button has run, including the contact scroll.
 // Language selection and reselecting the current page only dismiss the menu.
 header.addEventListener('click',event=>{
  if(!open)return;
  const action=event.target.closest('button,a');
  if(!action||action===toggle)return;
  const next=snapshot();
  if(identical(current,next)){leave();return}
  showMenu(false);
  current=next;
  save('replaceState');
  display.focus({preventScroll:true});
 });
 window.addEventListener('popstate',event=>{
  if(!event.state?.studio)return;
  const target=event.state.studio;
  const wasOpen=open;
  restoring=true;
  try{
   if(open)showMenu(false);
   if(mobile.matches && event.state.menu){showMenu(true);return}
   if(wasOpen)return;
   const projectBack=channel==='work'&&page&&target.channel==='work'&&!target.page;
   if(target.zoom!==zoomed())switchCamera();
   if(projectBack)display.querySelector('[data-entry="0"]').click();
   else if(target.contact&&!contactActive)online.click();
   else if(target.channel!==channel||target.page!==page||target.contact!==contactActive)
    render(target.channel,target.page);
   if(!projectBack)resume(event.state.position);
   current=snapshot();
  }finally{restoring=false}
 });
 window.addEventListener('keydown',event=>{
  if(!open)return;
  if(event.key==='Escape'){event.preventDefault();leave()}
  if(event.key==='Escape'||/^[1-4zZ]$/.test(event.key))event.stopPropagation();
 },true);
 document.addEventListener('viewchange',()=>{
  paint();
  queueMicrotask(record);
 });
 function resize(){
  if(!mobile.matches&&open)leave();
  current=snapshot();
  if(mobile.matches&&!open)save('replaceState');
  paint();
 }
 mobile.addEventListener('change',resize);
 // Swipe across a channel to switch. A detail page reserves right swipe
 // for Back. Avoid the browser edges, interactive scenes and media controls.
 let swipe;
 function release(){
  if(!swipe)return;
  swipe.surface.style.removeProperty('translate');
  swipe.surface.classList.remove('swiping');
  swipe=null;
 }
 document.addEventListener('pointerdown',e=>{
  release();
  if(!mobile.matches||!e.isPrimary||e.pointerType!=='touch'||e.clientX<24||e.clientX>innerWidth-24)return;
  if(e.target.closest('a,input,select,textarea,video,iframe,.model-stage,.xr-demo')||(!open&&e.target.closest('button:not(.tv-item)')))return;
  const surface=e.target.closest('.choosing header nav,.tv-zoom .tv-body');
  if(surface)swipe={surface,id:e.pointerId,x:e.clientX,y:e.clientY,menu:open,detail:display.hasAttribute('data-project')};
 },{passive:true});
 document.addEventListener('pointermove',e=>{
  if(swipe?.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=Math.abs(e.clientY-swipe.y);
  if(Math.max(Math.abs(dx),dy)<10)return;
  if(Math.abs(dx)<dy*1.6||((swipe.menu||swipe.detail)&&dx<0))return release();
  const surface=swipe.surface;
  if(!swipe.active){
   swipe.active=true;
   surface.setPointerCapture(e.pointerId);
   surface.classList.add('swiping');
  }
  if(moving&&!reducedSky.matches)surface.style.translate=Math.max(-42,Math.min(42,dx*.3))+'px 0';
 },{passive:true});
 document.addEventListener('pointerup',e=>{
  if(swipe?.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x;
  const {detail}=swipe;
  const distance=open||detail?dx:Math.abs(dx);
  const commit=swipe.active&&swipe.surface.isConnected&&open===swipe.menu&&
   distance>Math.min(80,innerWidth*.17)&&distance>Math.abs(e.clientY-swipe.y)*1.8;
  release();
  if(!commit)return;
  if(open)leave();
  else if(detail)display.querySelector('[data-entry="0"]')?.click();
  else pick(selected()+(dx<0?1:-1),true);
 },{passive:true});
 document.addEventListener('pointercancel',release);
 window.addEventListener('blur',release);
 window.addEventListener('resize',release);
 const startMenu=location.hash==='#menu';
 resize();
 if(startMenu&&mobile.matches)enter();
})();
