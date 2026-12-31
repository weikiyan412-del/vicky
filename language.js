// Store each label's source on the original node. Updating a text node keeps
// video playback, Spline scenes, focus and interactive demos intact.
const labelsEN = {
 '菜单':'Menu','关闭菜单':'Close menu','打开菜单':'Open menu','回到桌面':'Back to desk',
 '主导航':'Main navigation','网站语言':'Language','跳到内容':'Skip to content',
 '可探索的星际书房':'Interactive space studio',
 '星云前的透明绿色电视、录像带、电话和台灯':'A translucent green TV, videotapes, phone and lamp in front of a nebula',
 '首页':'Home','关于我':'About','项目':'Projects','灵感':'Inspiration','联系':'Contact',
 '你好，世界。':'Hello, world.','开始认识':'Meet me','界面与体验设计师':'UI/UX Designer',
 '中国 · 北京':'Beijing, China','频道':'CH','播放中':'On air','电视频道':'TV channels',
 '电视内容，首页按回车播放介绍':'TV screen. Press Enter on the home screen for an introduction.',
 '点击物件，内容会在电视里播放。':'Select an object to play it on the TV.',
 '正在播放：':'Now playing · ','关于我 · 联系方式':'About · Contact',
 '平板端地理信息系统':originals.program[9],'数据控制台':originals.program[12],'管家':originals.program[14],
 '系统界面':'System interface','侧视图':'Side view','项目章节':'Project sections',
 '概述':'Overview','调研':'Research','设计原则':'Principles','功能与架构':'Architecture',
 '视觉定义':'Visual identity','界面设计':'Interface','交互':'Interaction','视觉规范':'Style guide',
 '布局':'Layout','小组件':'Widgets','地图设计':'Maps','产品架构':'Architecture',
 '网页交互示意':'Interactive preview','XR 等级':'XR level','返回项目目录':'Back to projects','下一个':'Next',
 '正在加载模型…':'Loading model…','简化预览 · 重新加载原模型':'Preview · Retry 3D model',
 '视频加载失败，点击重试':'Video unavailable. Tap to retry.',
 '新冠肺炎数据可视化大屏':englishCopy.feed[25],'电子信息数据可视化大屏':englishCopy.feed[11],
 '瑞幸咖啡MG动画':englishCopy.feed[23],'ue场景动画练习':englishCopy.feed[27],
 '庚图地图 标志':originals.feed[17],'中秋月饼动态海报':'Animated mooncake poster',
 '展板侧面':'Display panel, side view','展板正面':'Display panel, front view','海洋环境数据展示':'Marine environmental data',
 '立方体，拖动交互，双击复位':'Cube. Drag to interact, double-click to reset.',
 '战略打击 Logo，拖动交互，双击复位':'Strategic Strike logo. Drag to interact, double-click to reset.',
 '立方体':'Cube','战略打击 Logo':'Strategic Strike logo','联系方式':'Contact details',
 '打开笔记本灵感':'Open the inspiration notebook','手记':'Notes',
 '向左查看桌面':'Explore the desk to the left','向右查看桌面':'Explore the desk to the right',
 '夜色中走过西三旗斑马线的行人':'Pedestrians at a crosswalk in Xisanqi at night',
 '阳光下的荷叶与粉色荷花':'Sunlit lotus leaves and pink blossoms',
 '笔记本 · 灵感':'Notebook · Inspiration','遥控器 · 切换频道':'Remote · Change channels',
 '旋钮 · 切换频道':'Dial · Change channels','台灯 · 调整灯光':'Lamp · Adjust lighting',
 '录像机':'VCR','从头播放':'Play from the start','播放录像带':'Play tape','下一盘':'Next tape','停止播放':'Stop playback','退带':'Eject',
 '录像机 · 播放或拖入录像带':'VCR · Play or drop a tape here',
 '遥控器 · 点击或滚轮换台':'Remote · Click or scroll to change channels',
 '旋钮 · 点击、上下拖动或滚轮换台':'Dial · Click, drag vertically or scroll to change channels',
 '电话 · 联系方式':'Phone · Contact','眼镜 · 放大阅读':'Glasses · Zoom in to read',
 '音效：开':'Sound on','音效：关':'Sound off','音效不可用':'Sound unavailable',
 '关闭物件音效':'Turn sound effects off','开启物件音效':'Turn sound effects on',
 '关闭台灯':'Turn the lamp off','打开台灯':'Turn the lamp on','灯已打开。':'Lamp on.',
 '灯已关闭，电视继续播放。':'Lamp off. The TV is still on.',
 '切换频道':'Channels','缩放电视':'Zoom TV','放大电视':'Zoom in','← 返回':'← Back',
 '返回':'Back','放大':'Zoom','阅读':'Read','调台':'Tune','换台':'Channel',
 '播放':'Play','重播':'Replay','停止':'Stop','开灯':'Light on','关灯':'Light off',
 '切换动态效果':'Toggle motion','切换雨声':'Toggle rain sounds','动态：开':'Motion on','动态：关':'Motion off','雨声：关':'Rain off'
};
let isEnglish=false;
function uiText(text){return isEnglish ? labelsEN[text] ?? text : text}
const sourceLabels=new WeakMap();
function localizeLabels(root){
 for(const el of [root,...root.querySelectorAll('*')]){
  if(el.hasAttribute('data-copy')){
   const key=el.dataset.copy;
   const [section,id]=key.split('.');
   const value=isEnglish?translatedCopy(key):originals[section][id];
   if(el.textContent!==value)el.textContent=value;
   continue;
  }
  for(const node of el.childNodes){
   if(node.nodeType!==3)continue;
   const source=sourceLabels.get(node)??node.data;
   const key=source.trim();
   if(!Object.hasOwn(labelsEN,key))continue;
   sourceLabels.set(node,source);
   node.data=source.replace(key,uiText(key));
  }
  for(const attr of ['aria-label','alt','title']){
   const node=el.getAttributeNode(attr);
   if(!node)continue;
   const source=sourceLabels.get(node)??node.value;
   sourceLabels.set(node,source);
   node.value=isEnglish?uiText(source).replace(/ · 第(\d+)张$/,' · Image $1'):source;
  }
 }
}
function localizeTV(){
 localizeLabels(display);
 for(const frame of display.querySelectorAll('.model-stage iframe')){
  frame.title=uiText(frame.closest('.model-stage').dataset.scene==='cube'?'立方体':'战略打击 Logo');
 }
}

function initLanguage(){
 const buttons=language.querySelectorAll('button');
 const desc=document.querySelector('meta[name="description"]'),zhDescription=desc.content;
 const enTapes=['Geo Tablet',originals.program[12],originals.program[14],'Wargame','Cube','Data Viz','UE Scene','VICKY'];
 const preference='vicky.language';
 function applyLanguage(en){
  const reader=display.querySelector('.tv-body');
  rememberReading(reader);
  const atStart=reader.scrollTop<=2;
  isEnglish=en;
  document.documentElement.lang=en?'en':'zh-CN';
  document.title='VICKY · '+uiText('界面与体验设计师');
  desc.content=en?'Explore VICKY’s projects, experiments and ideas in an interactive space studio.':zhDescription;
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.lang===document.documentElement.lang));
  language.setAttribute('aria-label',uiText('网站语言'));
  for(const key of panKeys)localizeLabels(key);
  for(const el of document.querySelectorAll('.skip,header [data-open],.notebook,.vcr-controls,.physical-control,.shortcuts,.room-plane>img,#lamp .object-label,#audio,#motion')){
   localizeLabels(el);
  }
  $('header nav').setAttribute('aria-label',uiText('主导航'));
  $('.hero').setAttribute('aria-label',uiText('可探索的星际书房'));
  online.textContent=uiText('联系');
  slot.setAttribute('aria-label',uiText('录像机 · 播放或拖入录像带'));
  tapes.forEach((tape,i)=>{
   const label=en?enTapes[i]:tapeChoices[i][2];
   tape.querySelector('span').textContent=label;
   tape.setAttribute('aria-label',(en?'Play ':'播放：')+label);
  });
  selectTape(activeTape);
  hideTag();
  delete tag.dataset.action;
  effectsState(enabled);
  syncView();
  updateLampLabels();
  localizeTV();
  display.querySelector('.tv-top span').textContent=uiText('频道')+' '+String(channelOrder.indexOf(channel)+1).padStart(2,'0');
  $('#status').textContent=contactActive?uiText('关于我 · 联系方式'):channelStatus(channel);
  if(atStart&&!contactActive)reader.scrollTop=0;
  else restoreReading();
  updateProgress(reader);
 }
 for(const button of buttons)button.addEventListener('click',()=>{
  if(button.lang===document.documentElement.lang)return;
  applyLanguage(button.lang==='en');
  try{localStorage.setItem(preference,document.documentElement.lang)}catch{}
 });
 let saved;
 try{saved=localStorage.getItem(preference)}catch{}
 if(saved==='en')applyLanguage(true);
}
