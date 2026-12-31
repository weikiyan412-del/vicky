$('.brand').innerHTML=wordmark;document.querySelectorAll('header [data-open]').forEach(b=>{b.textContent=({about:'关于我',work:'项目',notes:'灵感'})[b.dataset.open]});$('#view').textContent='放大电视';const priorZoom=$('#view').onclick;$('#view').onclick=()=>{priorZoom();$('#view').textContent=document.body.classList.contains('tv-zoom')?'返回':'放大电视'};const roomPlane=$('.room-plane');const refImage=roomPlane.querySelector('img');const day=refImage.src;refImage.dataset.dark='reference-room-off.png';const offPreload=new Image();offPreload.src=refImage.dataset.dark;let refLampOn=true;
function updateLampLabels(){
 $('#lamp').setAttribute('aria-label',uiText(refLampOn?'关闭台灯':'打开台灯'));
 $('#light-toggle').textContent=uiText(refLampOn?'关灯':'开灯');
}
$('#lamp').onclick=()=>{
 refLampOn=!refLampOn;
 refImage.src=refLampOn?day:refImage.dataset.dark;
 $('.scene').classList.toggle('lamp-off',!refLampOn);
 $('#lamp').setAttribute('aria-pressed',String(refLampOn));
 updateLampLabels();
 $('#status').textContent=uiText(refLampOn?'灯已打开。':'灯已关闭，电视继续播放。');
};

$('#light-toggle').onclick=()=>$('#lamp').click();
display.id='screen';display.tabIndex=-1;
// One continuous sky across all six panes. Coordinates are in the same
// 1672 × 941 space as the two photographs and the interactive objects.
const sky=$('.rain');
const glassMask=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="340 0 896 552" preserveAspectRatio="none">
 <defs>
  <mask id="glass" maskUnits="userSpaceOnUse" x="340" y="0" width="896" height="552">
   <g fill="white">
    <rect x="343" y="-24" width="397" height="130" rx="13"/>
    <rect x="803" y="-24" width="431" height="130" rx="13"/>
    <rect x="343" y="128" width="397" height="213" rx="16"/>
    <rect x="803" y="128" width="431" height="213" rx="16"/>
    <rect x="343" y="360" width="397" height="191" rx="15"/>
    <rect x="803" y="360" width="431" height="191" rx="15"/>
   </g>
   <g fill="black" stroke="black" stroke-width="4" stroke-linejoin="round">
    <rect x="606" y="374" width="402" height="274" rx="29"/>
    <path d="M361 335 Q366 330 369 336 L376 351 L380 346 L389 344 L396 354 Q402 350 407 366 L421 390 L435 408 Q474 421 503 454 Q525 468 507 482 Q465 516 389 530 Q367 534 369 518 Q362 469 378 429 L372 417 L362 415 L338 458 L331 440 L349 406 Q349 393 363 392 L356 369 L367 357Z"/>
    <path d="M310 468 L327 465 L357 556 L341 564Z"/>
   </g>
  </mask>
 </defs>
 <rect x="340" width="896" height="552" fill="white" mask="url(#glass)"/>
</svg>`;
const maskImage='url("data:image/svg+xml,'+encodeURIComponent(glassMask)+'")';
sky.style.webkitMaskImage=maskImage;
sky.style.maskImage=maskImage;
const starFilm=document.createElement('video');
starFilm.muted=starFilm.defaultMuted=starFilm.loop=starFilm.playsInline=true;
starFilm.disablePictureInPicture=true;
starFilm.disableRemotePlayback=true;
starFilm.tabIndex=-1;
sky.append(starFilm);
const reducedSky=matchMedia('(prefers-reduced-motion: reduce)');
function syncSky(){
 if(!moving||reducedSky.matches||document.hidden||document.body.matches('.tv-zoom,.choosing')){
  starFilm.pause();
  return;
 }
 if(!starFilm.hasAttribute('src'))starFilm.src='starlight.mp4';
 if(starFilm.paused)starFilm.play().catch(()=>{
  // Browsers in power-saving mode may require the first user gesture.
  if(starFilm.error)return;
  window.addEventListener('pointerdown',syncSky,{once:true,passive:true});
 });
}
document.addEventListener('visibilitychange',syncSky);
reducedSky.addEventListener('change',syncSky);
window.addEventListener('pageshow',syncSky);
