const tv=$('.television');const display=document.createElement('section');display.className='tv-display';display.setAttribute('aria-label','电视内容');tv.append(display);tv.removeAttribute('data-open');tv.removeAttribute('aria-label');tv.querySelector('.screen-copy').remove();tv.querySelector('.object-label').remove();
let channel='home',page=0;const titles={home:'夜航 · 个人工作室',about:'关于我',work:'项目',notes:'灵感'};
let unmountFeed,feedPosition;
function channelStatus(key){
 return key==='home'?uiText('点击物件，内容会在电视里播放。'):uiText('正在播放：')+uiText(titles[key]);
}
function render(key,index=0){
 if(unmountFeed){
  feedPosition=unmountFeed();
  unmountFeed=null;
  if(key==='notes')feedPosition=null;
 }
 channel=key;
 page=index;
 if(key==='work'&&index)display.dataset.project=['tablet','console','butler','simulation'][index-1];
 else delete display.dataset.project;
 let body='',previous='',next='';
 if(key==='home'){
  body='<div class="tv-home"><small>你好，世界。</small><h1>'+wordmark+'</h1>'+
   '<p>界面与体验设计师<span>中国 · 北京</span></p><button data-channel="about">开始认识</button></div>';
 }else if(key==='about'){body=bio}else if(key==='notes'){body=feedPage()}
else if(!index)body=projectDirectory();
else{
 const item=stories[index-1];
 body=projectPage(item);
 previous='<button data-entry="0" aria-label="返回项目目录">← 返回</button>';
 next='<button class="next-case" data-entry="'+(index%stories.length+1)+'">下一个</button>';
}
const tabs=Object.entries(titles).map(([k,v])=>'<button data-channel="'+k+'" aria-current="'+(channel===k?'page':'false')+'">'+(k==='home'?'首页':v)+'</button>').join('');
display.innerHTML='<div class="tv-head"><div class="tv-top"><span></span><span>播放中</span></div>'+
 '<nav class="tv-tabs" aria-label="电视频道">'+tabs+'</nav></div>'+
 '<article class="tv-body" tabindex="0">'+body+'</article><div class="tv-bottom">'+(previous||textFor('about')(7))+next+'</div>';

if(isEnglish)localizeTV();
if(key==='notes')unmountFeed=mountFeed(index);
display.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true')));
display.querySelectorAll('[data-section]').forEach(button=>button.onclick=()=>{
 const reader=button.closest('.tv-body');
 const heading=reader.querySelector('[data-copy="'+button.dataset.section+'"]');
 heading.tabIndex=-1;
 heading.focus({preventScroll:true});
 reader.scrollTo({top:reader.scrollTop+heading.getBoundingClientRect().top-reader.getBoundingClientRect().top-8,
  behavior:moving&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'});
});
display.querySelectorAll('.xr-demo').forEach(demo=>{
 const preview=demo.querySelector('.xr-preview'),input=demo.querySelector('input');
 preview.style.backgroundImage='url("'+projectImages[2][2]+'")';
 input.oninput=()=>{
  demo.querySelector('output').value=input.value+'%';
  preview.style.setProperty('--level',input.valueAsNumber/100);
 };
 input.oninput();
});
display.querySelectorAll('[data-channel]').forEach(b=>b.onclick=()=>render(b.dataset.channel));
display.querySelectorAll('[data-entry]').forEach(b=>b.onclick=()=>openEntry(b));
$('#status').textContent=channelStatus(key);tv.classList.remove('tv-switch');void tv.offsetWidth;tv.classList.add('tv-switch')}

// Keep the selected row in view even when the TV size changed in a case.
let directoryPosition;
function openEntry(button){
 const entry=Number(button.dataset.entry),previous=page;
 if(!page && entry){
  const list=display.querySelector('.tv-body').getBoundingClientRect();
  const row=button.getBoundingClientRect();
  directoryPosition={entry,center:(row.top+row.height/2-list.top)/list.height};
 }
 render('work',entry);
 const reader=display.querySelector('.tv-body');
 const current=!entry && reader.querySelector('.tv-item[data-entry="'+previous+'"]');
 if(!current){
  reader.focus({preventScroll:true});
  return;
 }
 current.focus({preventScroll:true});
 const center=directoryPosition?.entry===previous?directoryPosition.center:.5;
 directoryPosition=null;
 const align=()=>{
  if(!reader.isConnected)return;
  const list=reader.getBoundingClientRect(),row=current.getBoundingClientRect();
  const top=Math.max(0,Math.min(list.height-row.height,center*list.height-row.height/2));
  reader.scrollTop+=row.top-list.top-top;
 };
 align();
 for(const img of reader.querySelectorAll('img')){
  if(!img.complete)img.addEventListener('load',align,{once:true});
 }
}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>render(b.dataset.open));$('.control-bar a').remove();$('#view').textContent='放大电视';$('#view').onclick=()=>{const zoom=document.body.classList.toggle('tv-zoom');$('#view').textContent=zoom?'回到书桌':'放大电视';$('#view').setAttribute('aria-pressed',String(zoom))};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('tv-zoom'))$('#view').click()});$('.brand').onclick=e=>{e.preventDefault();render('home')};
$('#lamp').onclick=()=>{const dim=$('.scene').classList.toggle('lights-low');$('#lamp').setAttribute('aria-pressed',String(!dim))};let moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;function motion(){ $('.rain').style.animationPlayState=moving?'running':'paused';$('#motion').textContent=moving?'动态：开':'动态：关';$('#motion').setAttribute('aria-pressed',String(moving))}motion();$('#motion').onclick=()=>{moving=!moving;motion()};
let audio,source;$('#audio').onclick=async()=>{if(source){source.stop();source=null;$('#audio').textContent='雨声：关';$('#audio').setAttribute('aria-pressed','false');return}try{audio??=new(window.AudioContext||window.webkitAudioContext)();await audio.resume();const buffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;source=audio.createBufferSource();source.buffer=buffer;source.loop=true;const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=800;const gain=audio.createGain();gain.gain.value=.07;source.connect(filter).connect(gain).connect(audio.destination);source.start();$('#audio').textContent='雨声：开';$('#audio').setAttribute('aria-pressed','true')}catch{$('#status').textContent='当前浏览器无法播放雨声。'}};
document.addEventListener('visibilitychange',()=>{if(audio)audio[document.hidden?'suspend':'resume']().catch(()=>{})});$('.scene-caption span').textContent='所有故事，都在电视里。阅读时可以放大电视。';dialog.remove();render('home');


function feedPage(){
 const t=textFor('feed');
 const scene=(name,label,hint,model)=>'<div class="model-stage" data-scene="'+name+'" role="group" aria-label="'+label+'，拖动交互，双击复位">'+model+
  '<span class="loading-model" role="status">正在加载模型…</span><button type="button" class="retry-model" hidden>简化预览 · 重新加载原模型</button>'+t(hint)+'</div>';
 const cube=scene('cube','立方体',7,'<div class="cube-stage"><div class="tiles"><i></i><i></i><i></i><i></i><i></i></div><div class="model">'+['rotateY(0deg)','rotateY(90deg)','rotateY(180deg)','rotateY(-90deg)','rotateX(90deg)','rotateX(-90deg)'].map(r=>'<i style="transform:'+r+' translateZ(var(--half))"></i>').join('')+'</div></div>');
 const dart=scene('logo','战略打击 Logo',8,'<div class="dart-stage"><div class="target-model"><i></i><i></i><i></i><em></em></div></div>');
 const movie=(file,id)=>'<div class="movie"><video aria-label="'+escapeText(originals.feed[id])+'" controls playsinline disablepictureinpicture controlslist="nofullscreen nodownload noremoteplayback" preload="none" src="https://framerusercontent.com/assets/'+file+'.mp4"></video><button hidden type="button">视频加载失败，点击重试</button></div>';

 const post=(id,at,media='',style='wide')=>'<figure class="post '+style+'" data-post="'+id+'">'+media+
  '<figcaption>'+t(at,'b')+t(at+1,'time')+'</figcaption></figure>';
 const photo=(src,alt)=>'<img src="'+src+'" draggable="false" alt="'+alt+'">';
 const panels='<div class="views">'+photo('feed0.jpg','展板侧面')+photo('feed1.jpg','展板正面')+'</div>';
 return '<div class="stream">'+
  post(1,9,cube)+
  post(4,11,covers[7],'screen-art')+post(9,13,dart,'sculpture')+
  post(7,15,photo('feed3.gif','中秋月饼动态海报'),'half')+post(5,17,covers[8],'half')+
  post(6,19,panels)+post(8,21,photo('feed2.jpg','海洋环境数据展示'),'half')+
  post(10,23,movie('nCk4AOdr3mtfjC25Vl0tWeRbpKw',23),'half')+
  post(2,25,covers[5],'landscape')+post(3,27,movie('YEuT45oc9f6S58RSLcNJKlzx2XI',27),'portrait')+
  '</div>';
}
function mountFeed(index){
 const area=display.querySelector('.tv-body');
 const media=area.querySelectorAll('video');
 const cleanup=new AbortController();
 const visible=new IntersectionObserver(entries=>{
  if(cleanup.signal.aborted)return;
  for(const {target,isIntersecting} of entries){
   if(target.matches('video')){
    if(isIntersecting)target.preload='metadata';
    else target.pause();
   }else if(isIntersecting){
    visible.unobserve(target);
    loadScene(target,cleanup.signal);
   }
  }
 },{root:area});
 for(const stage of area.querySelectorAll('.model-stage')){
  rotatePreview(stage);
  visible.observe(stage);
 }
 for(const clip of media){
  const retry=clip.nextElementSibling;
  clip.onerror=()=>retry.hidden=false;
  retry.onclick=()=>{
   retry.hidden=true;
   clip.load();
   clip.play().catch(()=>retry.hidden=false);
  };
  clip.onplay=()=>{
   for(const other of media)if(other!==clip)other.pause();
   const frame=area.getBoundingClientRect(),video=clip.getBoundingClientRect();
   if(video.top<frame.top||video.bottom>frame.bottom){
    area.scrollTop+=video.top-frame.top-(frame.height-video.height)/2;
   }
  };
  visible.observe(clip);
 }
 const target=area.querySelector('[data-post="'+(index||feedPosition?.id)+'"]');
 if(target){
  const box=target.getBoundingClientRect();
  area.scrollTop=box.top-area.getBoundingClientRect().top+(index?0:box.height*feedPosition.offset);
 }
 return ()=>{
  visible.disconnect();
  cleanup.abort();
  for(const clip of media)clip.pause();
  if(area.scrollTop<=2)return;
  const top=area.getBoundingClientRect().top;
  const post=visiblePost(area);
  if(!post)return;
  const box=post.getBoundingClientRect();
  return {id:post.dataset.post,offset:(top-box.top)/box.height};
 };
}
// A row may split into two on the desk. Prefer the work the visitor touched.
function visiblePost(area){
 const bounds=area.getBoundingClientRect();
 const playing=[...area.querySelectorAll('video')].find(clip=>!clip.paused);
 const selected=playing?.closest('.post')||area.querySelector('.post:focus-within,.post[data-interacted]');
 if(selected){
  const box=selected.getBoundingClientRect();
  if(Math.min(box.bottom,bounds.bottom)-Math.max(box.top,bounds.top)>.25*Math.min(box.height,bounds.height))return selected;
 }
 return [...area.querySelectorAll('.post')].find(post=>post.getBoundingClientRect().bottom>bounds.top);
}
// Each viewer version registers the same custom element. Use a separate
// document for each so the first module cannot override the other scene.
const viewerEmbeds={
 cube:`<script type="module" src="https://unpkg.com/@splinetool/viewer@1.9.75/build/spline-viewer.js"><\/script>
 <spline-viewer url="https://prod.spline.design/RsYvHgnNKUjx2fmm/scene.splinecode"></spline-viewer>`,
 logo:`<script type="module" src="https://unpkg.com/@splinetool/viewer@1.9.54/build/spline-viewer.js"><\/script>
 <spline-viewer url="https://prod.spline.design/zFCVP7xLax1Llivf/scene.splinecode"></spline-viewer>`
};
function loadScene(stage,signal){
 const retry=stage.querySelector('.retry-model');
 retry.hidden=true;
 stage.removeAttribute('tabindex');
 stage.dataset.state='loading';
 const frame=document.createElement('iframe');
 frame.title=uiText(stage.dataset.scene==='cube'?'立方体':'战略打击 Logo');
 frame.setAttribute('sandbox','allow-scripts');
 frame.srcdoc=`<!doctype html><meta charset="utf-8"><style>
 html,body{margin:0;overflow:hidden;height:100%}
 spline-viewer{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab}
 spline-viewer:active{cursor:grabbing}
 </style>${viewerEmbeds[stage.dataset.scene]}
 <script>
  const viewer=document.querySelector('spline-viewer');
  const notify=message=>parent.postMessage(message,'*');
  viewer.addEventListener('load-complete',()=>requestAnimationFrame(()=>notify('scene-ready')));
  viewer.addEventListener('load-error',()=>notify('scene-unavailable'));
  document.querySelector('script[type=module]').onerror=()=>notify('scene-unavailable');
  // Use the parent's CSS pixels even if browser zoom differs in the isolated frame.
  const fit=({width,height})=>{
   if(!(width>0&&height>0))return;
   const scale=Math.min(width/${stage.dataset.scene==='cube'?1504:360},height/${stage.dataset.scene==='cube'?704:420});
   viewer.style.cssText='transform-origin:0 0;transform:scale('+scale+');width:'+Math.ceil(width/scale)+'px;height:'+Math.ceil(height/scale)+'px';
  };
  fit({width:${stage.clientWidth},height:${stage.clientHeight}});
  addEventListener('message',event=>{
   if(event.source===parent&&event.data?.type==='scene-fit')fit(event.data);
  });
  notify('scene-mounted');
  addEventListener('pointerdown',()=>notify('scene-active'),true);
  addEventListener('wheel',event=>{
   if(event.ctrlKey)return;
   event.preventDefault();
   event.stopImmediatePropagation();
   parent.postMessage({type:'feed-wheel',delta:event.deltaY*(event.deltaMode===1?16:1)},'*');
  },{capture:true,passive:false});
  addEventListener('dblclick',()=>parent.postMessage('scene-reset','*'));
  addEventListener('keydown',event=>{
   if(!event.ctrlKey&&!event.altKey&&!event.metaKey&&!event.repeat&&/^(?:Escape|[1-4zZ])$/.test(event.key)){
    parent.postMessage({type:'shortcut',key:event.key},'*');
   }
  });
 <\/script>`;
 const fit=()=>{
  const {width,height}=stage.getBoundingClientRect();
  frame.contentWindow?.postMessage({type:'scene-fit',width,height},'*');
 };
 const layout=new ResizeObserver(fit);
 const timeout=setTimeout(fallback,45000);
 function discard(){
  layout.disconnect();
  clearTimeout(timeout);
  window.removeEventListener('message',ready);
  signal.removeEventListener('abort',discard);
  frame.remove();
 }
 function fallback(){
  discard();
  stage.dataset.state='offline';
  stage.tabIndex=0;
  retry.hidden=false;
  retry.onclick=()=>loadScene(stage,signal);
 }
 function ready(event){
  if(event.source!==frame.contentWindow)return;
  if(event.data==='scene-mounted')return fit();
  if(event.data==='scene-active'){
   const reader=stage.closest('.tv-body');
   reader.querySelector('[data-interacted]')?.removeAttribute('data-interacted');
   stage.closest('.post').setAttribute('data-interacted','');
   rememberReading(reader);
   return;
  }
  if(event.data==='scene-reset'){
   discard();
   loadScene(stage,signal);
   return;
  }
  if(event.data?.type==='shortcut'){
   const key=event.data.key;
   if(key==='z'||key==='Z'||(key==='Escape'&&zoomed()))$('#view').click();
   else if(['1','2','3','4'].includes(key))render(channelOrder[Number(key)-1]);
   return;
  }
  if(event.data?.type==='feed-wheel'&&Number.isFinite(event.data.delta)){
   stage.closest('.tv-body').scrollTop+=event.data.delta;
   return;
  }
  if(!['scene-ready','scene-unavailable'].includes(event.data))return;
  if(event.data==='scene-unavailable')return fallback();
  clearTimeout(timeout);
  stage.dataset.state='ready';
  frame.classList.add('loaded');
 }
 if(!navigator.onLine)return fallback();
 window.addEventListener('message',ready,{signal});
 signal.addEventListener('abort',discard,{once:true});
 stage.append(frame);
 layout.observe(stage);
}
function rotatePreview(stage){
 const model=stage.querySelector('.model,.target-model');
 let x,y,grab;
 const rotate=()=>model.style.transform='rotateX('+x+'deg) rotateY('+y+'deg)';
 const reset=()=>{x=-18;y=-22;rotate()};
 reset();
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button')||stage.dataset.state!=='offline')return;
  stage.setPointerCapture(e.pointerId);
  grab=[e.clientX,e.clientY,x,y];
 };
 stage.onpointermove=e=>{
  if(!grab||!stage.hasPointerCapture(e.pointerId))return;
  const scale=270/stage.clientWidth;
  y=grab[3]+(e.clientX-grab[0])*scale;
  x=grab[2]-(e.clientY-grab[1])*scale;
  rotate();
 };
 stage.onlostpointercapture=()=>grab=null;
 stage.ondblclick=reset;
 stage.onkeydown=e=>{
  if(e.key==='Home'){e.preventDefault();return reset()}
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();
  y+=e.key==='ArrowRight'?15:e.key==='ArrowLeft'?-15:0;
  x+=e.key==='ArrowUp'?15:e.key==='ArrowDown'?-15:0;
  rotate();
 };
}


