const channelOrder=['home','about','work','notes'];
function nextChannel(){clearTimeout(playbackTimer);display.classList.remove('changing-channel');render(channelOrder[(channelOrder.indexOf(channel)+1)%channelOrder.length])}
function physicalControl(className,label,action){const b=document.createElement('button');b.className='physical-control '+className;b.setAttribute('aria-label',label);b.innerHTML='<span>'+label+'</span>';b.onclick=action;roomPlane.append(b);return b}
physicalControl('remote-control','遥控器 · 切换频道',nextChannel);
physicalControl('channel-dial','旋钮 · 切换频道',nextChannel);
physicalControl('phone-control','电话 · 联系方式',()=>{
  render('about');
  const reader=display.querySelector('.tv-body');
  reader.querySelector('.mail').focus({preventScroll:true});
  contactActive=true;
  syncView();
  reader.scrollTop=contactPosition(reader);
  // Recheck after the first layout when leaving the idle screen.
  requestAnimationFrame(()=>{
    if(reader.isConnected && contactActive)reader.scrollTop=contactPosition(reader);
  });
  $('#status').textContent=uiText('关于我 · 联系方式');
});
// Reuse one clock across channels and update it at the next minute boundary.
const tvClock=document.createElement('time');
tvClock.className='osd-clock';
let minuteTimer;
function refreshClock(){
 clearTimeout(minuteTimer);
 const now=new Date();
 tvClock.textContent=now.toLocaleTimeString('zh-CN',{hour12:false,hour:'2-digit',minute:'2-digit'});
 if(!document.hidden)minuteTimer=setTimeout(refreshClock,60000-now.getTime()%60000);
}
refreshClock();
document.addEventListener('visibilitychange',refreshClock);
const screenHome=render;
render=function(key,index=0){
 screenHome(key,index);
 const top=display.querySelector('.tv-top');
 top.firstElementChild.textContent=uiText('频道')+' '+String(channelOrder.indexOf(key)+1).padStart(2,'0');
 display.querySelector('.tv-bottom').append(tvClock);
};
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select')||e.altKey||e.ctrlKey||e.metaKey)return;if(['1','2','3','4'].includes(e.key)){e.preventDefault();clearTimeout(playbackTimer);display.classList.remove('changing-channel');render(channelOrder[Number(e.key)-1])}if(!e.repeat&&e.key.toLowerCase()==='z'){e.preventDefault();$('#view').click()}});
$('#status').textContent='1–4 切换频道 · Z 放大电视 · 点击台灯开关灯';render(channel,page);
const viewButton = $('#view');
// Give the wide TV a real star field beyond its edges on ultrawide and tall screens.
const closeup=$('.television .detail');
// Only the photographed control faces are slightly oval. Keep the bezel,
// grille and glass at native aspect and align each crop in plate coordinates.
for(const [index,photo] of [...closeup.children].entries()){
  const panel=document.createElement('div');
  panel.className='tv-plate';
  photo.replaceWith(panel);
  panel.append(photo);
  const controls=index===0
    ? [[1613,409,168,1.075],[1612,542,96,1.055],[1613,641,96,1.065],[1613,784,58,1.10]]
    : [[1612,410,168,1.09],[1612,543,96,1.075],[1613,642,96,1.075],[1612,783,58,1.10]];
  for(const [cx,cy,size,ratio] of controls){
    const face=document.createElement('div');
    face.className='control-face';
    face.style.left=(cx-size/2)/1728*100+'%';
    face.style.top=(cy-size/2)/910*100+'%';
    face.style.width=size/1728*100+'%';
    face.style.transform='scaleX('+ratio+')';
    const crop=photo.cloneNode();
    crop.style.width=1728/size*100+'%';
    crop.style.left=(.5-cx/size)*100+'%';
    crop.style.top=(.5-cy/size)*100+'%';
    face.append(crop);
    panel.append(face);
  }
}
const skyPhotos=[refImage,offPreload].map(photo=>{
  const sky=photo.cloneNode();
  sky.className='closeup-sky';
  sky.alt='';
  return sky;
});
closeup.prepend(...skyPhotos);
// Only decode the portrait exposure the visitor needs.
const portraitMode=matchMedia('(orientation:portrait)');
const portraitPlate=document.createElement('div');
portraitPlate.className='portrait-plate';
portraitPlate.setAttribute('aria-hidden','true');
// Two views of a single exposure keep the top and the control deck at
// their native proportions when a short phone needs a wider screen.
portraitPlate.append(new Image(),new Image());
closeup.append(portraitPlate);
function syncPortrait(){
  if(!portraitMode.matches)return;
  const mode=refLampOn?'day':'night';
  if(portraitPlate.dataset.mode===mode)return;
  portraitPlate.dataset.mode=mode;
  const src=refLampOn?'portrait-mint.png':'portrait-night.png';
  for(const part of portraitPlate.children)part.src=src;
}
portraitMode.addEventListener('change',syncPortrait);
$('#lamp').addEventListener('click',syncPortrait);
syncPortrait();
const zoomed = () => document.body.classList.contains('tv-zoom');
const toggleView = viewButton.onclick;
const online = document.createElement('button');
online.textContent = '联系';
online.onclick = () => $('.phone-control').click();
viewButton.before(online);
function syncView(){
  viewButton.textContent = uiText(zoomed() ? '← 返回' : '放大电视');
  document.body.classList.toggle('idle',channel==='home'&&!zoomed());
  for(const link of document.querySelectorAll('header [data-open]')){
    link.setAttribute('aria-current',String(link.dataset.open===channel && !contactActive));
  }
  online.setAttribute('aria-current',String(contactActive));
  document.dispatchEvent(new Event('viewchange'));
}
let contactActive=false;
function contactPosition(reader){
  return reader.querySelector('#contact').offsetTop-parseFloat(getComputedStyle(reader).paddingTop);
}
const contactLayout=new ResizeObserver(()=>{
  if(!contactActive)return;
  const reader=display.querySelector('.tv-body');
  reader.scrollTop=contactPosition(reader);
});
// Keep the first visible item and the fraction already read. Pixel scroll
// offsets no longer identify an item when a two-column feed becomes one.
let bookmark;
const readingBlocks='.folio .project-frame,.manuscript>*,.tv-item,.stream .post';
function rememberReading(reader){
  bookmark=null;
  if(reader.scrollTop<=2)return;
  const top=reader.getBoundingClientRect().top;
  const post=reader.querySelector('.stream')&&visiblePost(reader);
  const anchors=post?[post]:reader.querySelectorAll(readingBlocks);
  for(const anchor of anchors){
    const box=anchor.getBoundingClientRect();
    if(box.height && box.bottom>top){
      bookmark={anchor,offset:(top-box.top)/box.height};
      break;
    }
  }
}
function restoreReading(){
  const reader=display.querySelector('.tv-body');
  if(contactActive){
    reader.scrollTop=contactPosition(reader);
  }else if(bookmark && reader.contains(bookmark.anchor)){
    const box=bookmark.anchor.getBoundingClientRect();
    reader.scrollTop+=box.top-reader.getBoundingClientRect().top+bookmark.offset*box.height;
  }
}
display.addEventListener('scroll',event=>{
  if(event.target.matches('.tv-body')){
    rememberReading(event.target);
    updateProgress(event.target);
  }
},true);
function updateProgress(reader){
 const length=reader.scrollHeight-reader.clientHeight;
 display.style.setProperty('--read',length>0?Math.max(0,Math.min(1,reader.scrollTop/length)):0);
}
const readingLayout=new ResizeObserver(entries=>{
 for(const {target} of entries)if(target.isConnected)updateProgress(target);
});
// fitRoom in deck.js runs first and sets the new screen dimensions.
window.addEventListener('resize',restoreReading);
let travel;
function switchCamera(){
  hideTag();
  rememberReading(display.querySelector('.tv-body'));
  toggleView();
  syncPanKeys();
  syncSky();
  syncView();
  restoreReading();
}
// Match the glass centre and width without distorting either framing.
function cameraTransform(from,to){
  const scale=to.width/from.width;
  const x=to.left-from.left*scale;
  const y=to.top+to.height/2-(from.top+from.height/2)*scale;
  return 'translate('+x+'px,'+y+'px) scale('+scale+')';
}
viewButton.onclick=()=>{
  if(travel?.skipTransition){
    travel.skipTransition();
    travel.finished.then(()=>viewButton.click());
    return;
  }
  travel?.cancel();
  if(!moving||matchMedia('(prefers-reduced-motion:reduce)').matches){
    switchCamera();
    return;
  }
  const entering=!zoomed();
  const duration=matchMedia('(orientation:portrait), (max-height:540px)').matches
    ? (entering?410:320) : (entering?800:660);
  if(!document.startViewTransition){
    const start=roomPlane.getBoundingClientRect();
    switchCamera();
    const end=roomPlane.getBoundingClientRect();
    const transform='translate('+(start.left-end.left)+'px,'+(start.top-end.top)+'px) scale('+start.width/end.width+')';
    travel=roomPlane.animate([{transform},{transform:'none'}],{duration,easing:'cubic-bezier(.42,0,.2,1)'});
    return;
  }
  const root=document.documentElement;
  const direction=entering?'zoom-in':'zoom-out';
  root.classList.add('zooming',direction);
  root.style.setProperty('--camera-time',duration+'ms');
  travel=document.startViewTransition(()=>{
    const before=display.getBoundingClientRect();
    switchCamera();
    const after=display.getBoundingClientRect();
    const [desk,wide]=entering?[before,after]:[after,before];
    root.style.setProperty('--approach',cameraTransform(desk,wide));
    root.style.setProperty('--retreat',cameraTransform(wide,desk));
  });
  travel.ready.catch(()=>{}); // A skipped transition still applies the new view.
  travel.finished.finally(()=>{
    root.classList.remove('zooming',direction);
    for(const key of ['--camera-time','--approach','--retreat'])root.style.removeProperty(key);
    travel=null;
  });
};
const showChannel=render;
// When an object near the edge plays content, pan just the desk back to the TV.
function revealTV(){
  if(zoomed()||deskScene.scrollWidth<=deskScene.clientWidth)return;
  const glass=display.getBoundingClientRect();
  if(glass.left>=0 && glass.right<=deskScene.clientWidth)return;
  deskScene.scrollTo({
    left:805*deskScale-deskScene.clientWidth/2,
    behavior:moving&&!reducedSky.matches?'smooth':'instant'
  });
}
render=function(key,index=0){
  cancelLoad();
  display.dispatchEvent(new Event('beforechannel'));
  bookmark=null;
  display.classList.remove('changing-channel');
  contactLayout.disconnect();
  readingLayout.disconnect();
  contactActive=false;
  showChannel(key,index);
  revealTV();
  const area=display.querySelector('.tv-body');
  updateProgress(area);
  if(area.scrollTop>2)rememberReading(area);
  if(key==='notes'||(key==='work'&&index))readingLayout.observe(area);
  if(key==='about'){
    const reader=display.querySelector('.tv-body');
    contactLayout.observe(reader.querySelector('.manuscript'));
    contactLayout.observe(reader);
    reader.addEventListener('scroll',()=>{
      if(!reader.isConnected)return;
      const active=reader.scrollTop>=contactPosition(reader)-3;
      if(active!==contactActive){
        contactActive=active;
        syncView();
      }
    },{passive:true});
  }
  syncView();
};

function playIntro(){
 if(document.body.classList.contains('idle'))render('about');
}
display.addEventListener('click',e=>{if(!e.target.closest('button'))playIntro()});
display.addEventListener('keydown',e=>{if(e.target===display&&e.key==='Enter')playIntro()});
display.tabIndex=0;
display.setAttribute('aria-label','电视内容，首页按回车播放介绍');
$('#audio').setAttribute('aria-label','切换雨声');
$('#motion').setAttribute('aria-label','切换动态效果');
syncView();

// Use the same 1672 × 941 reference plane for the glasses, their reflection
// and the click target. The source frame is at (1330,766) in both exposures.
const glasses=physicalControl('glasses','眼镜 · 放大阅读',()=>viewButton.click());
glasses.insertAdjacentHTML('beforeend',`
 <svg viewBox="0 0 250 90" aria-hidden="true" focusable="false">
  <defs>
   <g id="room-sprite">
    <image width="1672" height="941" class="lit-desk"/>
    <image width="1672" height="941" class="dark-desk"/>
   </g>
   <clipPath id="eyewear">
    <path d="M10 48 Q8 38 13 28 C6 28 8 15 17 18 C33 -3 91 -2 96 25
      Q115 19 126 31 C146 5 208 18 211 42 L218 43 Q224 39 228 51
      L244 64 Q249 67 245 75 L191 67 L198 79 Q198 84 192 82 L184 78
      C163 87 132 80 120 64 Q116 63 117 53 L97 48 Q84 69 80 57
      C62 69 26 69 13 56 L5 59 Q0 51 10 48Z
      M96 29 Q114 24 123 35 L119 46 L99 43 L94 37Z
      M211 49 L219 50 L238 68 L201 61Z" clip-rule="evenodd"/>
   </clipPath>
   <g id="eyewear-frame" clip-path="url(#eyewear)">
    <use href="#room-sprite" x="-1330" y="-766"/>
   </g>
   <linearGradient id="lens-fade" x2="0" y2="1">
    <stop stop-color="white" stop-opacity=".3"/><stop offset="1" stop-color="white" stop-opacity="0"/>
   </linearGradient>
   <mask id="desk-reflection" maskUnits="userSpaceOnUse" x="0" y="54" width="250" height="58">
    <rect y="54" width="250" height="44" fill="url(#lens-fade)" transform="skewY(5)"/>
   </mask>
  </defs>
  <g mask="url(#desk-reflection)">
   <use href="#eyewear-frame" transform="matrix(1 .15 0 -.56 0 87)" class="lens-reflection"/>
  </g>
  <use href="#eyewear-frame" class="lens-frame"/>
 </svg>`);
glasses.querySelector('.lit-desk').setAttribute('href',day);
glasses.querySelector('.dark-desk').setAttribute('href',refImage.dataset.dark);
// Continue the clear tabletop directly below the old position, keeping the
// vertical reflections aligned with the phone and tapes.
glasses.insertAdjacentHTML('beforebegin',`
 <svg class="clear-desk" viewBox="1302 870 302 32" preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <use href="#room-sprite"/>
 </svg>`);
const dial=$('.channel-dial');
let angle=0;
function tickDial(direction){
 mechanism('dial');
 angle+=45*direction;
 dial.style.setProperty('--angle',angle+'deg');
}
dial.addEventListener('click',()=>tickDial(1));
function tuneWithKeys(event){
 const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[event.key];
 if(!step||event.ctrlKey||event.metaKey||event.altKey)return;
 event.preventDefault();
 tickDial(step);
 const n=channelOrder.length;
 render(channelOrder[(channelOrder.indexOf(channel)+step+n)%n]);
}
dial.addEventListener('keydown',tuneWithKeys);
$('.remote-control').addEventListener('keydown',tuneWithKeys);
$('.remote-control').addEventListener('click',()=>tickDial(1));
let lastTurn=0;
dial.addEventListener('wheel',e=>{
 if(e.ctrlKey)return;
 e.preventDefault();
 if(!e.deltaY||performance.now()-lastTurn<180)return;
 lastTurn=performance.now();
 const step=Math.sign(e.deltaY);
 tickDial(step);
 render(channelOrder[(channelOrder.indexOf(channel)+step+channelOrder.length)%channelOrder.length]);
},{passive:false});
function syncMotion(){document.body.classList.toggle('still',!moving);syncSky()}
$('#motion').addEventListener('click',syncMotion);
syncMotion();

document.addEventListener('pointerdown',()=>document.body.classList.add('pointer-input'),true);
document.addEventListener('keydown',()=>document.body.classList.remove('pointer-input'),true);
// Drag vertically across the tuning knob, one detent per channel.
let tuning=null;
dial.setAttribute('aria-label','旋钮 · 点击、上下拖动或滚轮换台');
dial.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 dial.setPointerCapture(e.pointerId);
 tuning={id:e.pointerId,y:e.clientY,turned:false};
});
dial.addEventListener('pointermove',e=>{
 if(tuning?.id!==e.pointerId)return;
 const distance=e.clientY-tuning.y;
 const interval=Math.max(16,dial.clientHeight*.55);
 const count=Math.trunc(distance/interval);
 if(!count)return;
 tuning.turned=true;
 tuning.y+=count*interval;
 tickDial(count);
 const n=channelOrder.length;
 render(channelOrder[(channelOrder.indexOf(channel)+count%n+n)%n]);
});
dial.addEventListener('click',e=>{
 if(e.detail&&tuning?.turned)e.stopImmediatePropagation();
 tuning=null;
},true);
dial.addEventListener('pointercancel',()=>tuning=null);
// Only animate the physical part under the pointer. Never move its hit target.
const parts=new Map([
 [$('.phone-control'),[1399,593,213,75,'polygon(0 91%,3% 42%,13% 22%,33% 6%,57% 2%,80% 8%,95% 29%,99% 58%,99% 86%,80% 92%,76% 57%,56% 49%,28% 56%,24% 92%,4% 97%)','translateY(-.12cqw) rotate(-.85deg)']],

]);
let part;
function releasePart(immediate=false){
 if(!part)return;
 const {node,button,animation}=part;
 part=null;
 button.classList.remove('pulled');
 if(immediate||!animation.currentTime){animation.cancel();node.remove();return}
 animation.reverse();
 animation.onfinish=()=>node.remove();
}
function liftPart(button){
 if(!moving||zoomed()||drag||travel?.skipTransition||travel?.playState==='running'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 releasePart(true);
 const tape=tapes.includes(button);
 const plane=roomPlane.getBoundingClientRect(),r=button.getBoundingClientRect();
 const unit=1672/plane.width;
 const [x,y,w,h,clip,transform,pivot]=tape?
 [(r.left-plane.left)*unit,(r.top-plane.top)*unit,r.width*unit,r.height*unit,'none','translateX(-.76cqw)']:parts.get(button);
 const node=document.createElement('div');
 node.className='moving-part'+(tape?' tape-edge':'');
 node.setAttribute('aria-hidden','true');
 Object.assign(node.style,{left:x/1672*100+'%',top:y/941*100+'%',width:w/1672*100+'%',height:h/941*100+'%',clipPath:clip,transformOrigin:pivot||'center'});
 const pic=document.createElement('img');
 pic.src=refImage.src;pic.alt='';
 Object.assign(pic.style,{width:1672/w*100+'%',height:941/h*100+'%',left:-x/w*100+'%',top:-y/h*100+'%'});
 node.append(pic);
 roomPlane.append(node);
 if(tape)button.classList.add('pulled');
 const animation=node.animate([{transform:'none'},{transform}],{duration:190,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
 part={node,button,animation};
}
for(const button of [...parts.keys(),...tapes]){
 button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')liftPart(button)});
 button.addEventListener('pointerleave',()=>{if(part?.button===button)releasePart()});
 button.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&!tapes.includes(button))liftPart(button);
  else releasePart(true);
 });
 button.addEventListener('pointercancel',()=>releasePart(true));
}
document.addEventListener('click',()=>releasePart(true),true);
window.addEventListener('resize',()=>releasePart(true));

// Short filtered transients, independent of the ambient rain track.
const fx=document.createElement('button');
fx.id='effects';
$('#audio').after(fx);
let enabled=false,noise;
function effectsState(on){
 enabled=on;
 fx.textContent=uiText(on?'音效：开':'音效：关');
 fx.setAttribute('aria-pressed',String(on));
 fx.setAttribute('aria-label',uiText(on?'关闭物件音效':'开启物件音效'));
}
effectsState(false);
fx.onclick=async()=>{
 if(enabled){effectsState(false);return}
 try{
  audio??=new(window.AudioContext||window.webkitAudioContext)();
  await audio.resume();
  if(!noise){
   noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.2),audio.sampleRate);
   const data=noise.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  effectsState(true);
  mechanism('dial');
 }catch{fx.textContent=uiText('音效不可用')}
};
const timbres={
 dial:[[0,1950,.026,.16],[.014,660,.038,.14]],
 lamp:[[0,2650,.021,.14],[.038,890,.05,.21]],
 slide:[[0,820,.09,.065]],
 load:[[0,620,.09,.17],[.043,1850,.03,.15],[.075,360,.09,.24]],
 eject:[[0,420,.065,.24],[.068,1450,.12,.105]],
 remote:[[0,1320,.022,.095]],
 phone:[[0,640,.062,.22],[.05,1280,.04,.14]]
};
function mechanism(type){
 if(!enabled||audio.state!=='running')return;
 for(const [delay,hz,duration,volume] of timbres[type]){
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain();
  const t=audio.currentTime+delay;
  src.buffer=noise;
  filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1.45;
  level.gain.setValueAtTime(0,t);
  level.gain.linearRampToValueAtTime(volume,t+.002);
  level.gain.exponentialRampToValueAtTime(.0001,t+duration);
  src.connect(filter).connect(level).connect(audio.destination);
  src.start(t);src.stop(t+duration);
 }
}
for(const [selector,sound] of [['#lamp','lamp'],['.remote-control','remote'],['.phone-control','phone']]){
 $(selector).addEventListener('click',()=>mechanism(sound));
}

const baseKey=document.createElement('i');
baseKey.className='lamp-key';
baseKey.setAttribute('aria-hidden','true');
$('#lamp').append(baseKey);
let keyPress;
$('#lamp').addEventListener('click',()=>{
 keyPress?.cancel();
 if(!moving||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 keyPress=baseKey.animate([
  {transform:'translateY(42%) scaleY(.7)'},
  {transform:'translateY(42%) scaleY(.7)',offset:.25},
  {transform:'none'}
 ],{duration:175,easing:'ease-out'});
});
// The remote stays on the desk. Its wheel gesture steps through channels.
const remote=$('.remote-control');
remote.setAttribute('aria-label','遥控器 · 点击或滚轮换台');
remote.addEventListener('wheel',e=>{
 if(e.ctrlKey||!e.deltaY)return;
 e.preventDefault();
 if(performance.now()-lastTurn<210)return;
 lastTurn=performance.now();
 const step=Math.sign(e.deltaY);
 tickDial(step);
 render(channelOrder[(channelOrder.indexOf(channel)+step+channelOrder.length)%channelOrder.length]);
},{passive:false});
const toolbar=$('.control-bar>div');
toolbar.append(viewButton);
// The desk can be panned natively, or one thumb can step across it.
// Native scrolling keeps its inertia. The same object centres also guide the arrows.
const centres=[0,416,805,1180,1672];
for(const x of centres){
 const marker=document.createElement('i');
 marker.className='desk-stop';
 marker.setAttribute('aria-hidden','true');
 marker.style.left=(x/1672*100)+'%';
 roomPlane.append(marker);
}
function panDesk(direction){
 const width=deskScene.clientWidth,limit=deskScene.scrollWidth-width;
 const offsets=centres.map(x=>Math.min(limit,Math.max(0,x*deskScale-width/2)));
 if(direction<0)offsets.reverse();
 const target=offsets.find(x=>(x-deskScene.scrollLeft)*direction>width*.12);
 deskScene.scrollTo({left:target??offsets.at(-1),behavior:moving&&!reducedSky.matches?'smooth':'instant'});
}
const panKeys=[-1,1].map(direction=>{
 const key=document.createElement('button');
 key.className='desk-pan';
 key.setAttribute('aria-label',direction<0?'向左查看桌面':'向右查看桌面');
 key.onclick=()=>panDesk(direction);
 if(direction<0)toolbar.prepend(key);
 else toolbar.append(key);
 return key;
});
function syncPanKeys(){
 const left=deskScene.scrollLeft, end=deskScene.scrollWidth-deskScene.clientWidth;
 panKeys[0].disabled=left<=1;
 panKeys[1].disabled=left>=end-1;
}
deskScene.addEventListener('scroll',syncPanKeys,{passive:true});
window.addEventListener('resize',syncPanKeys);
syncPanKeys();
const help=document.createElement('small');
help.className='shortcuts';
help.innerHTML='<span><kbd>1–4</kbd> 切换频道</span><span><kbd>Z</kbd> 缩放电视</span><span><kbd>ESC</kbd> 返回</span>';
$('.control-bar').prepend(help);
const tag=document.createElement('div');
tag.className='action-tag';
tag.hidden=true;
tag.setAttribute('aria-hidden','true');
document.body.append(tag);
const actions=new Map();
for(const [selector,label] of Object.entries({
 '.glasses':'放大','.notebook':'阅读','.phone-control':'联系',
 '.channel-dial':'调台','.remote-control':'换台','.individual-tape':'播放',
 '.slot':'播放','#deck-replay':'重播','#deck-play':'播放','#deck-next':'下一盘',
 '#deck-halt':'停止','#deck-stop':'退带'
}))for(const item of document.querySelectorAll(selector))actions.set(item,label);
function hideTag(){tag.hidden=true}
function trackAction(e){
 if(e.pointerType!=='mouse'||e.buttons||drag)return hideTag();
 const item=e.target.closest('button,.tv-display');
 let label=actions.get(item);
 if(item?.id==='lamp')label=refLampOn?'关灯':'开灯';
 if(item===viewButton)label=zoomed()?'返回':'放大';
 if(item===display&&document.body.classList.contains('idle'))label='播放';
 if(!label)return hideTag();
 if(tag.dataset.action!==label){
  tag.textContent=uiText(label);
  tag.dataset.action=label;
 }
 tag.hidden=false;
 const x=Math.max(4,e.clientX+tag.offsetWidth+18<innerWidth?e.clientX+14:e.clientX-tag.offsetWidth-12);
 const y=Math.max(4,e.clientY+tag.offsetHeight+22<innerHeight?e.clientY+18:e.clientY-tag.offsetHeight-10);
 tag.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
}
document.addEventListener('pointermove',trackAction);
document.addEventListener('pointerover',trackAction);
document.addEventListener('pointerdown',hideTag,true);
document.addEventListener('pointerup',e=>requestAnimationFrame(()=>trackAction({pointerType:e.pointerType,clientX:e.clientX,clientY:e.clientY,target:document.elementFromPoint(e.clientX,e.clientY)||document.body})));
document.documentElement.addEventListener('pointerleave',hideTag);
window.addEventListener('blur',hideTag);
window.addEventListener('resize',hideTag);
document.addEventListener('keydown',hideTag);


const language=document.createElement('div');
language.className='language';
language.setAttribute('role','group');
language.setAttribute('aria-label','网站语言');
language.innerHTML='<button type="button" lang="zh-CN" aria-label="中文" aria-pressed="true">中</button><span aria-hidden="true">/</span><button type="button" lang="en" aria-label="English" aria-pressed="false">EN</button>';
$('header nav').append(language);
initLanguage();

