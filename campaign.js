(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const memory = new Map();
  const limits = {sling:10,love:4};
  const limit = id => limits[id] || (['picnic','orchard'].includes(id) ? 300 : 100);
  const speed = new Set(['tiles','push','pipes','slide','lights','link','mine','pair','bubble','snake','sushi','stack','blend']);
  function progress(id) {
    const key='yibu.levels.v1.'+id;
    let value=memory.get(id)||0;
    try {
      const n=Number(localStorage.getItem(key));
      if(Number.isInteger(n) && n>=0 && n<=limit(id))value=Math.max(value,n);
    } catch {}
    return value;
  }
  const unlocked = id => Math.min(progress(id)+1, limit(id));
  function clear(id,n) {
    if(n!==progress(id)+1 || n>limit(id))return false;
    memory.set(id,n);
    try { localStorage.setItem('yibu.levels.v1.'+id,String(n)); } catch {}
    return true;
  }
  function random(id,level) {
    let seed=level;
    for(const ch of id)seed=Math.imul(seed ^ ch.charCodeAt(0),16777619);
    return () => {
      let t=seed=(seed+0x6d2b79f5)|0;
      t=Math.imul(t ^ t>>>15, t|1);
      t^=t+Math.imul(t ^ t>>>7,t|61);
      return ((t ^ t>>>14)>>>0)/4294967296;
    };
  }
  function select(game, current, enter) {
    const dialog=$('#levels'), grid=$('#levelGrid');
    const max=limit(game.id), done=progress(game.id), next=unlocked(game.id);
    let page=Math.floor((current-1)/20);
    $('#levelName').textContent=game.title;
    $('#levelTotal').textContent='已过 '+done+' / '+max+' 关';
    $('#levelMascot').src='art/roles/'+window.parkRoles[game.id][0][0]+'.webp';
    $('#levelTrack').value=done;$('#levelTrack').max=max;
    function choose(n) {
      if(n>next)return;
      dialog.close();
      enter(n);
    }
    function paint(){
      const start=page*20+1;
      const end=Math.min(start+19,max);
      $('#levelSection').textContent='第 '+start+' – '+end+' 关';
      $('#prevSection').disabled=page===0;
      $('#nextSection').disabled=start+19>=max;
      grid.replaceChildren();
      for(let n=start; n<=end; n++){
        const el=document.createElement('button');
        const status=n<=done?'已过关':n<=next?'可挑战':'未解锁';
        el.disabled=n>next;
        el.setAttribute('aria-label','第 '+n+' 关，'+status);
        el.setAttribute('aria-current',String(n===current));
        el.className=n<=done?'passed':n===next?'nextLevel':'';
        el.innerHTML='<b>'+n+'</b>'+(n<=done?'<small>✓</small>':n>next?'<svg><use href="#ico-lock"/></svg>':'');
        el.onclick=()=>choose(n);
        grid.append(el);
      }
    }
    $('#prevSection').onclick=()=>{page--;paint()};
    $('#nextSection').onclick=()=>{page++;paint()};
    $('#jumpNext').textContent=done===max?'再玩第 '+max+' 关':'挑战第 '+next+' 关';
    $('#jumpNext').onclick=()=>choose(next);
    $('#closeLevels').onclick=()=>dialog.close();
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    paint();
    dialog.showModal();
  }
  window.ParkCampaign={limit,progress,unlocked,clear,random,select,speed:id=>speed.has(id)};
})();
