// No visitor ID. Only the last counted day stays on this browser.
(() => {
  if (location.protocol !== 'https:' || navigator.globalPrivacyControl ||
      navigator.doNotTrack === '1' || window.top !== window.self) return;
  const key = 'vicky.lastCountedDay';
  const send = (kind,extra={}) => fetch('/api/view', {
    method:'POST', headers:{'X-Visit':kind,...extra}, cache:'no-store',
    referrerPolicy:'origin', keepalive:true
  });
  function referrer(){
    if (!document.referrer) return 'direct';
    try {
      const host=new URL(document.referrer).hostname;
      if(host===location.hostname)return 'direct';
      if(/(^|\.)(google|bing|baidu|duckduckgo|sogou|yahoo)\./i.test(host))return 'search';
      if(/(^|\.)(instagram|t|x|twitter|weixin|wechat|xiaohongshu|linkedin|weibo|facebook)\./i.test(host))return 'social';
      if(/(^|\.)(zcool|spline|dribbble|behance|awwwards)\./i.test(host))return 'portfolio';
      return 'other';
    } catch {return 'direct'}
  }
  async function count() {
    let last;
    try { last = localStorage.getItem(key) } catch {}
    const day = new Date(Date.now() + 28800000).toISOString().slice(0,10);
    const kind = last === undefined ? 'unknown' : !last ? 'new' : last === day ? 'repeat' : 'return';
    const response = await send(kind,{'X-Source':referrer()});
    if (response.status !== 204) return;
    const counted = response.headers.get('X-Counted-Day');
    if (!counted) return;
    try { localStorage.setItem(key, counted) } catch {}
    observe();
  }
  function observe(){
    const record=(kind,label,seconds)=>send(kind,{'X-Label':label,'X-Seconds':String(seconds||0)}).catch(()=>{});
    document.addEventListener('click',e=>{
      const a=e.target.closest('#contact a');
      if(!a)return;
      const name=a.protocol==='mailto:'?'email':({'www.behance.net':'behance','app.spline.design':'spline','www.zcool.com.cn':'zcool'})[a.hostname];
      if(name)record('click',name);
    },true);
    let project,started,lastMinute=-1;
    function flush(){
      if(!project||started===undefined)return;
      const secs=Math.min(120,Math.round((performance.now()-started)/1000));
      if(secs>0)record('time',project,secs);
      started=undefined;
    }
    function tick(){
      const visible=document.visibilityState==='visible';
      const current=document.querySelector('#screen')?.dataset.project;
      if(!visible||project!==current||performance.now()-started>=30000)flush();
      if(!visible)return;
      if(project!==current){
        project=current;
        if(project)record('project',project);
      }
      if(project&&started===undefined)started=performance.now();
      const minute=Math.floor(Date.now()/60000);
      if(minute!==lastMinute){lastMinute=minute;send('active').catch(()=>{})}
    }
    for(const name of ['viewchange','visibilitychange'])document.addEventListener(name,tick);
    window.addEventListener('pagehide',flush);
    window.addEventListener('pageshow',tick);
    setInterval(tick,30000);
    tick();
  }
  function onVisible() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', onVisible);
    const result = navigator.locks ? navigator.locks.request(key, count) : count();
    result.catch(() => {}); // Analytics must never block the portfolio.
  }
  document.addEventListener('visibilitychange', onVisible);
  onVisible();
})();
