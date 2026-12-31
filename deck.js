const tapeShelf=document.createElement('div');
tapeShelf.className='tape-shelf';
$('.tapes').replaceWith(tapeShelf);
const secondStack=document.createElement('div');
secondStack.className='second-tapes';
const tapeChoices=[
 ['work',1,'地理信息'],['work',2,'数据控制台'],['work',3,'管家'],['work',4,'兵棋推演'],
 ['notes',1,'立方体'],['notes',2,'数据大屏'],['notes',3,'场景动画'],['about',0,'VICKY']
];
let playbackTimer,activeTape=null,flight,drag;
const deck=document.createElement('div');
deck.className='vcr-controls';
deck.setAttribute('role','group');
deck.setAttribute('aria-label','录像机');
for(const [id,label] of [['replay','从头播放'],['play','播放录像带'],['next','下一盘'],['halt','停止播放'],['stop','退带']]){
 const key=document.createElement('button');
 key.id='deck-'+id;
 key.setAttribute('aria-label',label);
 key.addEventListener('click',()=>mechanism('remote'));
 deck.append(key);
}
const slot=document.createElement('button');
slot.className='slot';
slot.setAttribute('aria-label','录像机 · 播放或拖入录像带');
$('.scene').append(deck,slot,secondStack);
function selectTape(tape){
 activeTape=tape;
 for(const b of tapes)b.setAttribute('aria-pressed',String(b===tape));
 slot.classList.toggle('loaded',!!tape);
 slot.textContent=tape?'▶ '+tape.textContent:'';
}
function cancelLoad(){
 clearTimeout(playbackTimer);
 flight?.remove();
 flight=null;
 display.classList.remove('changing-channel');
}
function cassette(tape){
 const ghost=document.createElement('div');
 ghost.className='cassette';

 const sceneRect=refImage.getBoundingClientRect();
 const strip=refImage.cloneNode();
 strip.removeAttribute('data-dark');
 strip.alt='';
 const source=tape.getBoundingClientRect();
 Object.assign(strip.style,{position:'absolute',width:sceneRect.width+'px',height:sceneRect.height+'px',left:sceneRect.left-source.left+'px',top:sceneRect.top-source.top+'px'});
 const label=document.createElement('span');
 label.textContent=tape.textContent;
 ghost.append(strip,label);
 ghost.setAttribute('aria-hidden','true');
 const r=tape.getBoundingClientRect();
 Object.assign(ghost.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
 document.body.append(ghost);
 return ghost;
}
function transfer(tape,eject,origin){
 if(!moving||matchMedia('(prefers-reduced-motion: reduce)').matches)return 0;
 const ghost=flight=cassette(tape);
 const a=ghost.getBoundingClientRect(),b=slot.getBoundingClientRect();
 const x=b.left-a.left+(b.width-a.width)/2,y=b.top-a.top+(b.height-a.height)/2;
 const duration=origin?230:440;
 const start=origin||'translateX(-.76cqw)';
 const path=origin?[]:[{transform:'translate('+x*.47+'px,'+(y*.47-a.height*.8)+'px) rotate(-3deg)',offset:.4}];
 ghost.animate([
  {transform:eject?'none':start,opacity:1},...path,
  {transform:'translate('+x+'px,'+y+'px) scale(1.06)',opacity:1,offset:.75},
  {transform:'translate('+x+'px,'+y+'px) scale(.88,.25)',opacity:0}
 ],{duration,easing:'cubic-bezier(.32,.08,.28,1)',direction:eject?'reverse':'normal',fill:'both'}).onfinish=()=>{
  ghost.remove();
  if(flight===ghost)flight=null;
 };
 return duration;
}
function playTape(tape,origin){
 cancelLoad();
 const delay=activeTape===tape&&!origin?0:transfer(tape,false,origin);
 selectTape(tape);
 $('#status').textContent=(isEnglish?'Loading ':'装入 ')+tape.textContent;
 playbackTimer=setTimeout(()=>{
   mechanism('load');
   const [key,index]=tapeChoices[tapes.indexOf(tape)];
   render(key,index);

 },delay);
}
const tapes=tapeChoices.map(([key,index,label],i)=>{
 const b=document.createElement('button');
 b.className='individual-tape';
 b.innerHTML='<span>'+label+'</span>';
 b.setAttribute('aria-label','播放：'+label);
 b.setAttribute('aria-pressed','false');
 (i<4?tapeShelf:secondStack).append(b);
 b.onclick=()=>playTape(b);
 b.onpointerdown=e=>{
  if(e.pointerType==='touch'&&matchMedia('(orientation:portrait)').matches)return;
  if(!e.isPrimary||e.button!==0||drag)return;
  b.setPointerCapture(e.pointerId);
  drag={b,id:e.pointerId,x:e.clientX,y:e.clientY,offset:b.classList.contains('pulled')?-roomPlane.clientWidth*.0076:0};
 };
 b.onpointermove=e=>{
  if(drag?.b!==b||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.ghost && Math.hypot(dx,dy)<7)return;
  if(!drag.ghost){drag.ghost=cassette(b);mechanism('slide')}
  drag.ghost.style.transform='translate('+(dx+drag.offset)+'px,'+dy+'px)';
  const r=slot.getBoundingClientRect();
  drag.over=Math.abs(e.clientX-r.left-r.width/2)<r.width*.85 && Math.abs(e.clientY-r.top-r.height/2)<r.height*2;
  slot.classList.add('waiting');
  slot.classList.toggle('ready',drag.over);
 };
 b.onlostpointercapture=e=>{
  if(drag?.b!==b||drag.id!==e.pointerId)return;
  const {ghost,over}=drag;
  drag=null;
  slot.classList.remove('waiting','ready');
  if(!ghost)return;
  if(over){
   ghost.remove();
   playTape(b,ghost.style.transform);
  }else if(moving&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const back=ghost.animate([{transform:ghost.style.transform},{transform:'none'}],{duration:245,easing:'cubic-bezier(.18,.7,.24,1)',fill:'both'});
   back.onfinish=()=>{ghost.remove();if(!zoomed())mechanism('slide')};
  }else ghost.remove();
 };
 b.onpointerup=e=>{
  if(drag?.ghost){
    const suppress=event=>event.stopImmediatePropagation();
    b.addEventListener('click',suppress,{once:true,capture:true});
    setTimeout(()=>b.removeEventListener('click',suppress,true),350);
  }
 };
 b.onpointercancel=e=>{if(drag?.id===e.pointerId)drag.over=false};
 return b;
});
$('#deck-replay').onclick=()=>playTape(activeTape||tapes[0]);
slot.onclick=$('#deck-play').onclick=()=>{
 const [key,index]=tapeChoices[tapes.indexOf(activeTape)]||[];
 if(activeTape&&channel===key&&page===index&&!contactActive&&!flight)return;
 playTape(activeTape||tapes[0]);
};
$('#deck-next').onclick=()=>playTape(tapes[(tapes.indexOf(activeTape)+1)%tapes.length]);
$('#deck-halt').onclick=()=>{cancelLoad();render('home')};
$('#deck-stop').onclick=()=>{
 cancelLoad();
 const previous=activeTape;
 selectTape(null);
 render('home');if(previous){mechanism('eject');transfer(previous,true)}
};
$('.notebook .pin')?.remove();
$('.notebook').insertAdjacentHTML('beforeend',
 '<span class="notebook-title"><span class="ink-title">灵感'+
 '<svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">'+
 '<path pathLength="1" d="M2 8 Q33 1 91 4 Q95 5 73 9 Q85 7 98 8"/></svg></span>'+
 '<small>手记</small></span>');
const hints=document.createElement('span');hints.className='desk-help';hints.textContent='选录像带播放 · 笔记本看灵感 · 台灯切换灯光';$('.scene').append(hints);
// Remember the point on the desk under the centre of a narrow viewport.
// Camera changes and mobile browser chrome can both resize the scene.
const deskScene=$('.scene');
let deskCentre=805,deskScale=1;
deskScene.addEventListener('scroll',()=>{
 if(!document.body.classList.contains('tv-zoom') && deskScene.scrollWidth>deskScene.clientWidth){
  deskCentre=(deskScene.scrollLeft+deskScene.clientWidth/2)/deskScale;
 }
},{passive:true});
// Preserve a true 16:9 coordinate plane rather than stretching the room.
function fitRoom(){const scene=$('.scene');let plane=scene.querySelector('.room-plane');if(!plane){plane=document.createElement('div');plane.className='room-plane';const objects=[...scene.children].filter(e=>!e.classList.contains('scene-caption')&&!e.classList.contains('desk-help'));objects.forEach(e=>plane.append(e));scene.prepend(plane)}
const w=scene.clientWidth,h=scene.clientHeight;
const zoom=document.body.classList.contains('tv-zoom');
// The desktop screen occupies (646.999,413)–(902,607) in the 1672×941 room.
// Ease from centred glass to centred cabinet without jumping at a breakpoint.
// The 1728px cabinet centre sits 39px to the right of the glass centre.
const landscape=Math.min(1,Math.max(0,(w/h-1.2)/.4));
// Leave the top navigation and the bottom row outside the glass on short phones.
const shortView=zoom && w>h && h<=540;
// The full-screen mobile menu shares the header. Reserve only its collapsed bar.
const topGap=shortView?parseFloat(getComputedStyle($('header')).paddingTop)+42:0;
const bottomGap=shortView?h-$('.control-bar').getBoundingClientRect().top+6:0;
const glassHeight=Math.min(h*.85,Math.max(1,h-topGap-bottomGap));
const frameWidth=Math.min(w*(.92-.15*landscape),glassHeight*1314/760);
const scale=zoom?frameWidth/255:Math.max(w/1672,h/941);
const glassX=w/2-landscape*39*frameWidth/1314;
plane.style.width=1672*scale+'px';
plane.style.height=941*scale+'px';
plane.style.left=zoom?glassX-774.5*scale+'px':'0px';
if(!zoom)deskScale=scale;
scene.scrollLeft=zoom?0:deskCentre*scale-w/2;
plane.style.top=zoom?(h+topGap-bottomGap)/2-510*scale+'px':h/2-Math.min(540,Math.max(470.5,780-h/scale/2))*scale+'px';
}
fitRoom();
window.addEventListener('resize',fitRoom);
const originalZoom=$('#view').onclick;
$('#view').onclick=()=>{originalZoom();fitRoom()};



