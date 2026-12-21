(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const memory = new Map();
  const limits = {cloud:120,sling:10,love:4,chess:120};
  const limit = id => limits[id] || (['picnic','orchard'].includes(id) ? 300 : 100);
  const speed = new Set(['tiles','push','pipes','slide','lights','link','mine','pair','bubble','snake','sushi','stack','blend',
    'maze','echo','odd','paint','dots','shadow','count','math','clock','sort','pattern','balance']);
  const stages=['入门','进阶','挑战','高手','专家'];
  function band(id,n){
    if(id==='starcards')return window.StarEngine.stage(n).title;
    if(id==='lords')return window.LordBattle.stage(n).title;
    if(id==='cloud')return window.CloudTrail.stage(n).region;
    if(id==='chess')return window.ParkGomoku.settings(n).title;
    const max=limit(id);
    return stages[max<5?Math.round((n-1)*4/(max-1)):Math.floor((n-1)*5/max)];
  }
  const tips={
    xiangqi:'点己方棋子看落点，先看将帅是否安全。',
    maze:'先找到终点，遇到岔路时试着往回走。',echo:'跟着亮起的顺序，一拍一拍敲出来。',
    odd:'从左到右逐行找，比较颜色、形状和方向。',paint:'先选颜色，再按样图给画面上色。',
    dots:'先找最小的数字，按顺序把点连起来。',shadow:'看外轮廓，留意角和弧线的方向。',
    count:'从左到右数，数过的别再数一次。',math:'加法把两组放一起，减法拿走一部分。',
    clock:'短针指小时，长针指分钟。',sort:'看看物品有什么共同点，再给它们分组。',
    pattern:'先找到重复的一小段，再猜下一个。',balance:'天平哪边低，哪边就更重。',
    picnic:'观察路线和波次，提前留钱升级火力。',orchard:'留意各路来敌，给后排留出产蜜位。',
    meadow:'先留好退路，怪物聚集时再穿过空隙。',dash:'留一次空中跳跃应付连续障碍。',bubble:'先清支撑点，让下方泡泡一起掉落。',
    snake:'沿场地边缘绕行，给回头留出空间。',stack:'尽量连续对齐，补回松饼宽度。',
    blend:'把大水果靠边放，中间留给小水果合成。',candy:'优先交换下方糖果，争取连锁消除。',pair:'先记住每种甜点第一次出现的位置。',
    brick:'让球从侧面绕到砖墙背后。',hoop:'观察绿区，预判出手时机。',glide:'用几次轻点微调高度。',
    rail:'提前看下一排，先保住换道空间。',orbit:'看准下一颗星球，再把握起跳时机。',
    fish:'先观察鱼的游动方向，再提前下钩。',whack:'观察多个洞口，尽量保持连中。',
    tiles:'尽量把最大的数字固定在角落。',push:'先看目标旁的空间，避免把箱子推入死角。',
    pipes:'从角落和边缘开始，排除朝外的接头。',blocks:'留出大片空位，方便后面摆放积木。',
    slide:'先拼好顶行，再处理下方画片。',lights:'从上往下，用下一排修正上一排。',link:'先找靠近边缘的配对。',
    mine:'从数字和相邻旗子推算安全格。',farm:'优先把生长最慢的作物种在金色肥田。',
    sushi:'留意食材换位，连续交付三单可以加时。',beat:'注意音符间隔和金线附近的判定区。',
    arch:'根据风力调整角度，扩靶留给难瞄的箭。',
    sling:'先瞄准承重位置，再利用机关连锁击破。',love:'留意地面机关，按住方向键时也能起跳。'
  };
  function brief(id,start,end){
    if(id==='starcards'){
      const s=window.StarEngine.stage(start);
      return [s.title,s.desc+'。每五关迎战首领，开战前可调整牌组。'];
    }
    if(id==='lords'){
      const s=window.LordBattle.stage(start);
      return [s.title,'身份与战局规则逐关变化。前五关明身份，之后用侦察查验。'];
    }
    if(id==='cloud'){
      const s=window.CloudTrail.stage(end);
      return [s.region,'每五关迎战首领，章末挑战'+s.boss+'。本章掉落'+s.material+'。'];
    }
    if(id==='chess'){
      const {title,hints,undos,stage}=window.ParkGomoku.settings(start);
      const focus=['练习连五','学会封堵','提防双三','预判反击','连续攻防','独立对弈'][stage];
      return [title,focus+' · '+(hints?hints+' 次提示，'+undos+' 次悔棋':'无提示和悔棋')];
    }
    const a=band(id,start),b=band(id,end);
    return [a===b?a:a+' → '+b,tips[id]];
  }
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
  // Scores are level-specific. A best score from an earlier release has no reliable level.
  const attempts=new Map();
  function personal(id,n){
    const key='yibu.best.v1.'+id+'.'+n;
    let best=attempts.get(key)??null;
    try{
      const raw=localStorage.getItem(key);
      if(raw!==null&&Number.isSafeInteger(+raw)&&+raw>=0)best=Math.max(best||0,+raw);
    }catch{}
    return best;
  }
  function record(id,n,score){
    const old=personal(id,n);
    if(!Number.isSafeInteger(score)||score<0||n<1||n>limit(id)||old!==null&&score<=old)return false;
    const key='yibu.best.v1.'+id+'.'+n;
    attempts.set(key,score);
    try{localStorage.setItem(key,String(score))}catch{}
    return true;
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
      const [name,tip]=brief(game.id,start,end);
      $('#levelBand').textContent=name;
      $('#levelTip').textContent=tip||game.hint;
      $('#prevSection').disabled=page===0;
      $('#nextSection').disabled=start+19>=max;
      grid.replaceChildren();
      for(let n=start; n<=end; n++){
        const el=document.createElement('button');
        const status=n<=done?'已过关':n<=next?'可挑战':'未解锁';
        el.disabled=n>next;
        el.setAttribute('aria-label','第 '+n+' 关，'+band(game.id,n)+'，'+status);
        el.setAttribute('aria-current',String(n===current));
        el.className=n<=done?'passed':n===next?'nextLevel':'';
        el.innerHTML='<b>'+n+'</b>'+(n<=done?'<small>✓</small>':n>next?'<svg><use href="#ico-lock"/></svg>':'');
        el.onclick=()=>choose(n);
        const best=n<=done?personal(game.id,n):null;
        if(best!==null){
          const label=document.createElement('span');
          label.className='stageBest';
          label.textContent=best+' 分';
          el.setAttribute('aria-label',el.getAttribute('aria-label')+'，本关最高 '+best+' 分');
          el.classList.add('withBest');el.append(label);
        }
        if(game.id==='starcards'){
          const s=window.StarEngine.stage(n);
          el.title=(s.boss?'首领 · ':'')+s.name+' · '+s.desc;
          el.setAttribute('aria-label',el.getAttribute('aria-label')+'，'+el.title);
          if(s.boss)el.querySelector('b').textContent+=' ★';
        }
        if(game.id==='cloud'){
          const s=window.CloudTrail.stage(n);
          el.title=s.name+(s.boss?' · '+s.boss:'');
          el.setAttribute('aria-label',el.getAttribute('aria-label')+'，'+el.title);
          if(s.boss){
            el.querySelector('b').textContent+=' ⚔';
            if(n>next)el.querySelector('svg')?.remove();
          }
        }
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
  window.ParkCampaign={limit,band,personal,record,progress,unlocked,clear,random,select,speed:id=>speed.has(id)||id.startsWith('mi')};
})();
