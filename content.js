const $=s=>document.querySelector(s), dialog=$('#reader');
// A shared vector wordmark stays sharp at both TV sizes.
const wordmark=`<span class="wordmark">VICKY<svg viewBox="0 0 342 70" aria-hidden="true" focusable="false">
 <g fill="currentColor" transform="translate(10 0) skewX(-8)">
  <path d="M0 2H23L36 47 57 2H80L46 68H24Z"/>
  <path d="M84 2H105V68H84Z"/>
  <path d="M188 29H166Q164 18 150 18C139 18 132 24 132 35S138 52 150 52Q163 52 166 41H188C186 62 168 70 149 70C125 70 110 57 110 35S125 0 150 0C172 0 186 10 188 29Z"/>
  <path d="M195 2H216V27L242 2H268L234 33 262 68H235L218 46 216 48V68H195Z"/>
  <path d="M267 2H291L304 25 319 2H343L314 44V68H292V44Z"/>
 </g>
 <path class="orbit" d="M259 51C251 42 278 21 304 12S361 -4 361 8C361 24 300 53 268 55Q261 55 259 51Z" fill="none" stroke="currentColor" stroke-width="2.3"/>
 <path class="spark" d="M350 -16C352 -5 355 -2 366 0C355 2 352 5 350 16C348 5 345 2 334 0C345 -2 348 -5 350 -16Z"/>
</svg></span>`;
const covers=[
 '<div class="tablet-art"><img src="art0.png" alt=""><img src="art2.png" alt=""><img src="art1.png" alt="平板端地理信息系统"></div>',
 '<img src="art3.png" alt="数据控制台">',
 '<img src="art4.png" alt="管家">',
 '<div class="laptops"><img src="art5.png" alt="系统界面"><img src="art6.png" alt="侧视图"></div>',
 '',
 '<img src="art7.png" alt="新冠肺炎数据可视化大屏">',
 '',
 '<img src="art8.jpg" alt="电子信息数据可视化大屏">',
 '<img src="art9.png" alt="庚图地图 标志">'
];
const projectImages=[["case0.png","case1.png","case2.png","case3.png","case4.png","case5.png","case6.png"],["case7.png","case8.png","case9.png","case10.png","case11.png","case12.png","case13.png","case14.png","case15.png","case16.png","case17.png"],["case18.png","case20.png","case21.png","case22.png","case23.png","case24.png","case25.png"],["case26.jpg","case27.png","case28.png","case29.png","case30.png","case31.png","case32.png","case33.png"]];
// Layout references the original text nodes instead of rewriting them.
function escapeText(s){
 return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
const textFor=key=>(i,tag='span')=>
 '<'+tag+' data-copy="'+key+'.'+i+'">'+escapeText(originals[key][i])+'</'+tag+'>';
const sequence=(start,end,fn)=>Array.from({length:end-start+1},(_,n)=>fn(start+n)).join('');
const catalog=textFor('program');
const stories=[9,12,14,7].map((id,i)=>({
 id, key:['tablet','manage','butler','wargame'][i], title:originals.program[id],
 thumb:'<div class="portfolio-art thumb">'+covers[i]+'</div>'
}));
function contactDetails(t){
 const profiles=[
  [31,'https://www.behance.net/weiqiyan'],
  [32,'https://app.spline.design/@weikiyan412'],
  [33,'https://www.zcool.com.cn/u/ZNzE2NTQ4NzY=']
 ];
 const letter=`<svg class="orbit-letter" aria-hidden="true" viewBox="0 0 96 56" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">
  <path opacity=".55" d="M26 28C-6 47 9 54 51 39S97 5 66 14"/>
  <g transform="rotate(-12 47 26)" stroke-width="2">
   <rect x="27" y="12" width="40" height="28" rx="5"/>
   <path d="m29 15 15 12q3 2.5 6 0l15-12"/>
  </g>
  <path d="M72 2q.8 7.2 8 8-7.2.8-8 8-.8-7.2-8-8 7.2-.8 8-8" fill="currentColor" stroke="none"/>
 </svg>`;
 const links=profiles.map(([id,url])=>
  '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+t(id)+'</a>'
 ).join('');
 return '<footer id="contact" aria-label="联系方式">'+
  '<a class="mail" href="mailto:'+escapeText(originals.about[36])+'">'+letter+
  '<span class="contact-label">'+t(28)+'</span>'+t(36,'strong')+'</a>'+
  '<div class="profiles"><div class="contact-label">'+t(30)+'</div>'+
  '<div class="networks">'+links+'</div></div></footer>';
}
function biography(){
 const t=textFor('about');
 const photos='<div class="about-photos">'+
  '<img src="about-street.jpg" width="1440" height="1913" alt="夜色中走过西三旗斑马线的行人">'+
  '<img src="about-lotus.jpg" width="1913" height="1440" alt="阳光下的荷叶与粉色荷花"></div>';
 return '<div class="manuscript">'+photos+sequence(8,27,i=>
  t(i,[12,15,23].includes(i)?'h3':[16,19,21].includes(i)?'h4':'p'))+'</div>'+contactDetails(t);
}
const bio=biography();
function projectDirectory(){
 return stories.map(({id,thumb},i)=>
  '<button class="tv-item" data-entry="'+(i+1)+'">'+thumb+catalog(id+1,'small')+catalog(id,'strong')+'</button>'
 ).join('')+catalog(11,'p');
}
function facts(t,start,end){
 let rows='';
 for(let i=start;i<=end;i+=2)rows+='<div>'+t(i,'dt')+t(i+1,'dd')+'</div>';
 return '<dl class="facts">'+rows+'</dl>';
}
function reading(t,heads,subheads=[]){
 return (first,last=first)=>sequence(first,last,i=>t(i,heads.includes(i)?'h3':subheads.includes(i)?'h4':'p'));
}
function chapters(key,items){
 return '<div class="chapters" role="navigation" aria-label="项目章节">'+items.map(([id,label])=>
  '<button type="button" data-section="'+key+'.'+id+'">'+label+'</button>').join('')+'</div>';
}
function butlerPage(t,gallery){
 const section=reading(t,[10,13,15,41,47,54,59,61,64,71,78,123,134,136,138,140,142,144],
  [48,50,52,56,57,126,128,130]);
 // Group each research quotation with its source on the original board.
 const voices=[[18,17,21],[23,20],[26,19,22],[24,25,27,29,31],[28,30,34,39],[33,32,35],[37,36,38,40]];
 const research=voices.map(([by,...lines])=>'<blockquote>'+t(by,'small')+lines.map(i=>t(i,'p')).join('')+'</blockquote>').join('');
 const palette='<div class="swatches">'+sequence(81,93,i=>'<div style="--chip:'+originals.butler[i]+'">'+t(i)+'</div>')+'</div>';
 const typeScale=t(98,'h4')+'<div class="type-scale">'+[94,99,103,107,111,115,119].map((i,n)=>
  '<div>'+t(i,'small')+'<div style="font-size:'+([1.45,1.3,1.14,1,.94,.86,.8][n])+'em;font-weight:'+(n<3?700:n===4?500:400)+'">'+t(i+1)+'</div>'+t(i+2,'small')+t(i+3,'small')+'</div>').join('')+'</div>';
 const labels=(a,b)=>'<div class="concepts">'+sequence(a,b,i=>t(i))+'</div>';
 const demo='<div class="xr-demo"><div class="demo-label">'+t(146,'b')+'<small>网页交互示意</small></div>'+
  '<div class="xr-preview" aria-hidden="true"></div>'+
  '<label>XR 等级 <input type="range" min="0" max="100" value="65"><output>65%</output></label></div>';
 const principles='<div class="principles">'+[48,50,52].map(i=>'<div>'+section(i,i+1)+'</div>').join('')+'</div>';
 return facts(t,4,9)+chapters('butler',[[10,'概述'],[13,'调研'],[47,'设计原则'],[71,'功能与架构'],[78,'视觉定义'],[123,'界面设计'],[144,'交互']])+
  gallery(0)+section(10,15)+t(16,'small')+research+
  section(41,47)+principles+section(54,64)+labels(65,70)+section(71,74)+labels(75,77)+section(78,80)+palette+typeScale+
  section(123,125)+gallery(1,2)+section(126,133)+
  sequence(0,3,n=>section(134+n*2,135+n*2)+gallery(n+3))+
  section(142,144)+demo;
}
function simulationPage(t,gallery){
 const section=reading(t,[12,16,20,23,25,28,36,40,48,49,53,55]);
 return facts(t,4,11)+chapters('wargame',[[12,'概述'],[16,'GIS'],[28,'视觉规范'],[36,'布局'],[40,'小组件'],[49,'地图设计'],[53,'产品架构']])+
  gallery(0)+section(12,29)+gallery(1,2)+section(30,31)+gallery(3)+
  facts(t,32,35)+section(36,42)+
  '<div class="component-sample">'+t(43,'b')+' '+t(44,'small')+
  '<div role="group" aria-label="小组件">'+sequence(45,47,i=>'<button type="button" aria-pressed="false" data-sample="'+i+'">'+t(i)+'</button>')+'</div>'+
  '<div class="sample-stage" aria-hidden="true"><div class="sample-grid">'+[30,64,40,88,57,75,41].map(h=>'<i style="--bar:'+h+'%"></i>').join('')+'</div></div></div>'+
  section(48)+gallery(4,5)+section(49,54)+gallery(6)+section(55)+gallery(7);
}
function projectPage(item){
 const i=stories.indexOf(item), t=textFor(item.key);
 const images=projectImages[i].map((src,n)=>'<div class="project-frame"><img src="'+src+'" alt="'+escapeText(item.title)+' · 第'+(n+1)+'张" draggable="false"></div>');
 if(i<2)return '<div class="folio-title">'+catalog(item.id,'h2')+catalog(item.id+1,'time')+'</div><section class="folio">'+images.join('')+'</section>'+(i===0?t(3,'p'):'');
 const gallery=(...ids)=>'<div class="case-gallery '+(ids.length===2?'paired':'')+'">'+ids.map(n=>images[n]).join('')+'</div>';
 return '<section class="manuscript case-part">'+t(3,'h2')+(i===2?butlerPage:simulationPage)(t,gallery)+'</section>';
}
