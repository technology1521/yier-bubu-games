(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const catalog=[
    ['picnic','野餐保卫战','策略','路线塔防','选择伙伴，点空位布阵。击退所有波次，守住野餐篮！','点伙伴可升级或回收，右下角开战或加速'],
    ['orchard','果园守卫队','策略','分路防守','守住四条果道，搭配穿透、缠绕和产蜜治疗。阵雨蓄满后可冰冻全场。','拖动卡片布阵，别让小虫冲过果园底线'],
    ['meadow','星星大作战','动作','生存割草','拖动或用方向键走位，一二会自动出击。收集星星升级，坚持到倒计时结束！','拖动走位，升级时点选技能或按 1、2、3'],
    ['blend','水果碰碰乐','益智','水果合成','拖动瞄准，松手投放。让相同水果相碰，合成右上方的目标水果！','别堆过虚线，可用左右键调整、空格投放'],
    ['candy','糖果消消乐','益智','连锁三消','滑动或依次点选相邻糖果，连成三个就能消除。在限定步数内达到目标分数！','交换相邻糖果，试试连续消除'],
    ['dash','云朵跑酷','动作','跳跃闯关','点击或按空格跳过障碍，空中还能再跳一次。跑到本关终点就过关！','点击跳跃，空中再点可以二段跳'],
    ['bubble','泡泡射手','休闲','瞄准消除','拖动瞄准，松手发射。三个同色泡泡相连就会消失，清空全场过关。','点右下角换色，也可以用左右键、空格和 X'],
    ['pair','甜点翻翻乐','益智','记忆配对','记住甜点的位置，在时间用完前翻出所有相同的甜点。','点两张牌找相同的甜点，点击可跳过预览'],
    ['snake','贪吃小队','动作','经典贪吃蛇','滑动或按方向键，带着布布吃够本关的点心。避开墙壁和自己的尾巴！','滑动转弯，也可以点屏幕下方的方向键'],
    ['stack','松饼叠叠高','休闲','节奏堆叠','看准时机点击落下松饼，叠到目标层数！连续三次完美对齐可以加宽松饼。','点击或按空格放下松饼']
  ].map(([id,title,group,genre,help,hint])=>({id,title,group,genre,help,hint}));
  const byId=new Map(catalog.map(g=>[g.id,g]));
  const games=new Map();
  window.register=(id,factory)=>games.set(id,factory);
  const icon=name=>'<svg aria-hidden="true"><use href="#ico-'+name+'"/></svg>';
  const pics=new Map();
  const getPic=name=>{
    if(!pics.has(name)){
      const im=new Image();
      im.src='art/'+name+'.webp';
      pics.set(name,im);
    }
    return pics.get(name);
  };
  const roles=window.parkRoles;
  const campaign=window.ParkCampaign;
  const heads=['yier-standing-open','bubu-standing-open'].map(getPic);
  function face(c,side,x,y,size){
    const im=heads[side?1:0];
    if(!im.naturalWidth||!(size>0))return;
    const h=side?149:151;
    c.drawImage(im,0,0,im.naturalWidth,h,x-size/2,y-size*.43,size,size*.86);
  }
  const freshGroups=['解谜','街机','谋略'];
  const isFresh=g=>g.id==='cloud'||freshGroups.includes(g.group);
  const isCards=id=>id==='lords'||id==='starcards';
  const isBoard=id=>isCards(id)||id==='chess'||id==='xiangqi'||window.ParkTactics?.isBoard(id);
  const formatOf=id=>isBoard(id)?'对弈':campaign.speed(id)?'竞速':'比拼';
  window.addParkGame=(id,title,group,genre,help,hint,autoIntro,skills)=>{
    if(byId.has(id)||skills.length!==2)throw new Error('游戏资料不完整 '+id);
    const game={id,title,group,genre,help,hint,autoIntro};
    catalog.push(game);
    byId.set(id,game);
    roles[id]=skills.map((skill,i)=>[id+(i?'-b':'-a'),...skill]);
  };
  function pet(c,role,x,y,size,pose='idle',t=0){
    const slot=role==='extra'?2:Number(role==='mint');
    const name=roles[current.id][slot][0]+(current.id==='cloud'?'-play':'');
    const closed=(t+.62*slot)%3.5>3.34 || pose==='hurt';
    let im=getPic('roles/'+name+(closed?'-blink':''));
    if(!im.naturalWidth)im=getPic('roles/'+name);
    if(!im.naturalWidth)return;
    const attack=pose==='attack',happy=pose==='happy',hurt=pose==='hurt';
    const pulse=Math.sin(t*5+slot);
    const hop=happy?Math.abs(Math.sin(t*7))*.11:0;
    const h=size*(1.05+.012*pulse);
    const w=h*5/6;
    c.save();
    c.translate(x+(hurt?Math.sin(t*51)*size*.055:0),y+size*(.015*pulse-hop-.02));
    c.rotate(attack?-.13:happy?pulse*.095:hurt?.14:0);
    c.drawImage(im,-w/2,-h/2,w,h);
    if(attack||happy){
      c.fillStyle=attack?'#ffaf29':'#fff055';
      c.strokeStyle='#fff';c.lineWidth=Math.max(1,size*.022);
      c.translate(size*.36,-size*.19);c.beginPath();
      for(let j=0;j<8;j++){
        const r=size*(j%2?.048:.14);
        c.lineTo(r*Math.cos(j*Math.PI/4),r*Math.sin(j*Math.PI/4));
      }
      c.closePath();c.fill();c.stroke();
    }
    c.restore();
  }
  function showRoles(id){
    const g=byId.get(id);
    $('#bookTitle').textContent=g.title;
    $('#jumpGame').value=id;
    $('#book').scrollTop=0;
    $('#roster').scrollTop=0;
    $('#roster').innerHTML=roles[id].map(([file,name,skill,desc])=>
      '<article><img loading="lazy" src="art/roles/'+file+'.webp" alt=""><div><h3>'+name+'</h3><strong>'+skill+'</strong><p>'+desc+'</p></div></article>'
    ).join('');
    $('#chapter').textContent=(catalog.indexOf(g)+1)+' / '+catalog.length;
    $('#bookPlay').onclick=()=>{$('#book').close();launch(id)};
    for(const [sel,dir] of [['#backGame',-1],['#nextGame',1]]){
      $(sel).onclick=()=>showRoles(catalog[(catalog.indexOf(g)+dir+catalog.length)%catalog.length].id);
    }
  }
  function openBook(){
    if(current&&mode==='play')pause();
    $('#jumpGame').hidden=!!current;
    showRoles(current?.id||$('#cards .launch')?.dataset.id||picks[slide][0]);
    $('#bookPlay').hidden=!!current;
    $('#chapters').hidden=!!current;
    $('#book').showModal();
  }
  let profile={};
  try{profile=JSON.parse(localStorage.getItem('yibu.park.v1'))||{}}catch{}
  const best=profile.scores||{},likes=new Set(profile.likes||[]);
  let audioOn=profile.sound!==false, mixer, lastHit=0;
  function save(){
    try{localStorage.setItem('yibu.park.v1',JSON.stringify({likes:[...likes],scores:best,sound:audioOn}))}catch{}
  }
  function unlock(){
    if(!audioOn)return;
    try{
      mixer ||= new (window.AudioContext||window.webkitAudioContext)();
      if(mixer.state==='suspended')mixer.resume().catch(()=>{});
    }catch{}
  }
  function sound(id){
    if(!mixer||!audioOn||mixer.state!=='running')return;
    const now=mixer.currentTime;
    if(id==='hit'){if(now-lastHit<.075)return;lastHit=now}
    const notes=({tap:[625],good:[660,880],hit:[330],bad:[294,196],win:[523,659,784,1047]})[id]||[520];
    notes.forEach((freq,i)=>{
      const oscillator=mixer.createOscillator(), volume=mixer.createGain();
      const at=now+i*(id==='win'?.115:.07),duration=id==='hit'?.05:id==='win'?.25:.12;
      oscillator.type=id==='hit'?'triangle':'sine';
      oscillator.frequency.setValueAtTime(freq,at);
      oscillator.frequency.exponentialRampToValueAtTime(freq*(id==='bad'||id==='hit'?.52:1.04),at+duration);
      volume.gain.setValueAtTime(0,at);
      volume.gain.linearRampToValueAtTime(.055,at+.008);
      volume.gain.exponentialRampToValueAtTime(.0001,at+duration);
      oscillator.connect(volume).connect(mixer.destination);
      oscillator.start(at);oscillator.stop(at+duration+.01);
    });
  }
  function paintAudio(){
    document.querySelectorAll('.audio').forEach(el=>{
      el.innerHTML=icon(audioOn?'sound':'mute');
      el.title=audioOn?'关闭音效':'开启音效';
      el.setAttribute('aria-label',el.title);
      el.onclick=()=>{audioOn=!audioOn;save();paintAudio();unlock();sound('good')};
    });
  }
  const picks=[
    ['starcards','拖牌上阵，四路交锋，守住星核！'],
    ['lords','32 位武将，识破身份，智取天下！'],
    ['cloud','锻造趁手的兵器，闯过六境寻回金铃！'],
    ['xiangqi','执红先行，和布布下一盘！'],
    ['maze','走过弯弯小路，找出藏起来的宝藏！'],
    ['picnic','和一二布布一起，守住美味野餐篮！'],
    ['meadow','躲开小怪，收集星星，坚持到最后！'],
    ['blend','碰一碰小水果，合成一颗大西瓜！']
  ];
  const tabs={'全部':'','上新':'new','儿童':'kids','解谜':'mind','街机':'sports','谋略':'tactics','策略':'strategy','动作':'action','益智':'puzzle','休闲':'casual','已过关':'passed','收藏':'likes'};
  const params=new URLSearchParams(location.search);
  let slide=0,filter=Object.keys(tabs).find(k=>tabs[k]===params.get('tab'))||'全部',startX=null;
  const query=$('#query'),format=$('#format');
  query.value=(params.get('q')||'').slice(0,40);
  format.value=params.get('mode')||'';
  if(format.selectedIndex<0)format.selectedIndex=0;
  const phone=matchMedia('(max-width:620px)');
  function feature(n){
    slide=(n+picks.length)%picks.length;
    const [id,msg]=picks[slide];
    $('#feature').textContent=$('#feature').dataset.word=byId.get(id).title;
    $('#pitch').textContent=msg;
    $('#scene').innerHTML=window.parkScene(id,phone.matches);
    [...$('#dots').children].forEach((el,i)=>el.setAttribute('aria-pressed',i===slide));
  }
  const clears=window.ParkClears;
  function updateClears(){
    const total=catalog.filter(g=>clears.has(g.id)).length;
    $('#clearProgress').textContent=total+'/'+catalog.length;
    if(mode==='result'&&current&&!$('#clearResult').hidden){
      const count=clears.count(current.id);
      $('#clearResult').textContent=(duel?'已首胜 '+total+' 款':'本作已过 '+campaign.progress(current.id)+' / '+campaign.limit(current.id)+' 关')+(count>0?'　共 '+count.toLocaleString('zh-CN')+' 人过关':'');
    }
    if(current)return;
    const cards=document.querySelectorAll('#cards .launch');
    if(filter==='已过关'&&cards.length!==visibleGames().length){renderList();return}
    for(const card of cards){
      const id=card.dataset.id,cleared=clears.has(id),count=clears.count(id);
      const known=count!==null&&(!cleared||count>0);
      const text=known?count.toLocaleString('zh-CN')+' 人过关':'过关人数 —';
      const badge=card.querySelector('.cleared');
      const done=campaign.progress(id),max=campaign.limit(id);
      badge.hidden=!cleared&&!done;
      badge.lastChild.textContent=done===max?'全通关':done?'已过 '+done+' 关':'已首胜';
      const players=card.querySelector('.players');
      players.title=known?'同一浏览器重复过关只计一次':'暂时无法获取过关人数';
      players.querySelector('span').textContent=text;
      card.setAttribute('aria-label','玩'+byId.get(id).title+(badge.hidden?'':'，'+badge.lastChild.textContent)+(known?'，'+text:''));
    }
  }
  // Keep all game titles available for browser Find, but only load art near the viewport.
  const covers='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    for(const {isIntersecting,target} of entries){
      if(!isIntersecting||!target.isConnected)continue;
      paintCover(target);
      covers.unobserve(target);
    }
  },{rootMargin:'460px 0px'}):null;
  function paintCover(card){
    const game=byId.get(card.dataset.id);
    card.querySelector('.cover').insertAdjacentHTML('afterbegin',isFresh(game)
      ? '<img class="liveCover" src="art/covers/'+game.id+'.webp" alt="" decoding="async">'
      : window.coverArt(game.id));
  }
  let ordered=[];
  function visibleGames(){
    const terms=query.value.trim().toLowerCase().split(/\s+/);
    return ordered.filter(g=>{
      if(filter==='上新'?!isFresh(g):filter==='已过关'?!clears.has(g.id):
        filter==='收藏'?!likes.has(g.id):filter!=='全部'&&g.group!==filter)return false;
      if(format.value&&format.value!==formatOf(g.id))return false;
      return terms.every(word=>g.keywords.includes(word));
    });
  }
  function renderList(){
    const list=visibleGames();
    $('#amount').textContent=list.length+' 款';
    $('#resetSearch').hidden=!!list.length;
    covers?.disconnect();
    $('#cards').replaceChildren();
    for(const game of list){
      const {id,title,genre}=game;
      const card=document.createElement('article');
      card.className='card';
      card.innerHTML='<button class="launch" aria-label="玩'+title+'" data-id="'+id+'"><span aria-hidden="true" class="cover">'+
        '<span class="cleared" hidden>'+icon('check')+'已过关</span></span><span class="label"><b>'+title+'</b><small>'+
        (Object.hasOwn(best,id)?'最高 '+best[id]+' 分':genre)+'</small><small class="levelMeta">'+icon('players')+
        formatOf(id)+' · '+campaign.progress(id)+'/'+campaign.limit(id)+' 关</small>'+
        '<small class="players">'+icon('players')+'<span></span></small><i>'+icon('play')+'</i></span></button>'+
        '<button class="like">'+icon('heart')+'</button>';
      if(title.length>6)card.querySelector('.label b').classList.add('long');
      const play=card.querySelector('.launch');
      play.onclick=()=>launch(id);
      if(covers)covers.observe(play);else paintCover(play);
      const heart=card.querySelector('.like');
      function updateLike(){
        heart.setAttribute('aria-pressed',likes.has(id));
        heart.setAttribute('aria-label',(likes.has(id)?'取消收藏':'收藏')+title);
      }
      updateLike();
      heart.onclick=()=>{
        likes.has(id)?likes.delete(id):likes.add(id);
        save();unlock();sound('tap');updateLike();
        if(filter==='收藏')renderList();
      };
      $('#cards').append(card);
    }
    if(!list.length)$('#cards').innerHTML='<div class="empty"><img alt="" src="art/love.webp">'+
      (query.value||format.value?'没找到匹配的游戏，换个关键词试试吧':filter==='已过关'?'还没过关，点「随机玩」试试吧！':'点游戏封面上的爱心，就能收藏啦')+'</div>';
    clears.watch(document.querySelectorAll('#cards .launch'));
    updateClears();
  }
  const canvas=$('canvas'), ctx=canvas.getContext('2d'), veil=$('.veil'), keys=new Set(), touchPointers=new Set();
  let game=null,current=null,mode='lobby',last=0,pointer=null,scroll=0,raf=0;
  let duel=null, settled=0, finishTimer=0, solo=null;
  let level=1, nextLevel=0, raceRound=0, raceStart=0, raceTimer=0;
  function setLevel(n){
    level=n;nextLevel=0;
    $('#levelLabel').textContent='第 '+n+' / '+campaign.limit(current.id)+' 关';
    $('#difficulty').textContent=campaign.band(current.id,n);
  }
  function advance(){
    if(mode!=='play'||duel||level>campaign.progress(current.id))return;
    setLevel(Math.min(level+1,campaign.limit(current.id)));
    fresh(false);
  }
  function build(n,match=null){
    const random=campaign.random(current.id,n);
    return games.get(current.id)({keys,hud,sound,pet,end,face,next:advance,level:n,random,duel:match});
  }
  const duelPanel=$('#duelPanel');
  function duelControls(active){
    const chess=isBoard(current.id);
    $('#gameMenu').hidden=active;
    $('#raceBar').hidden=!active||chess;
    $('#cancelDuel').textContent=chess?'返回人机对战':'返回单人闯关';
    for(const id of ['#pause','#retry','#inGameBook'])$(id).hidden=active;
    $('#hint').textContent=active?'好友对战 · 双方同意后可再来一局':current.hint;
    canvas.setAttribute('aria-label',active&&chess?current.title+(isCards(current.id)?'好友对战，轮流出牌':'好友对战，轮流走棋'):current.title+'。'+current.help);
  }
  let roomCode='', stopOffering=null, codeOnline=false, codeWait=0, codeSlow=false;
  function stopCode(){
    stopOffering?.();
    clearTimeout(codeWait);
    codeSlow=false;
    stopOffering=null;
    codeOnline=false;
  }
  function closeDuel(leaving=true){
    stopCode();
    roomCode='';
    clearTimeout(finishTimer);
    clearTimeout(raceTimer);
    raceRound=0;
    duel?.close(leaving);
    duel=null;settled=0;
    duelPanel.hidden=true;
    $('#go').disabled=false;
    $('#readyRace').hidden=true;
  }
  function renderRace(match){
    const race=match.challenge;
    $('#raceLabel').textContent='第 '+race.level+' 关 · '+(race.speed?'竞速':'比拼');
    $('#forfeit').hidden=!match.running||!!match.result||!!match.mine;
    $('#rivalStatus').textContent=match.theirs?'好友已完成':match.rival?'好友 · '+match.rival:'好友已连接';
    if(!match.running){
      mode='waiting';veil.hidden=true;duelPanel.hidden=false;
      $('#duelTitle').textContent=current.title+' · 第 '+race.level+' 关';
      $('#duelMessage').textContent=(race.speed?'先过关获胜，都失败则比分数。':'过关优先，再比分数，同分过关比用时。')+
        (match.requested?'好友已准备好！':'双方准备后倒计时开局。');
      $('#retryDuel').hidden=$('#inviteTools').hidden=true;
      $('#readyRace').hidden=false;
      $('#readyRace').disabled=match.waiting;
      $('#readyRace').textContent=match.waiting?'等待好友准备…':'准备好了';
      return;
    }
    $('#readyRace').hidden=true;
    if(match.result){
      clearTimeout(raceTimer);
      if(mode!=='result'||settled!==match.round){
        cancelAnimationFrame(raf);
        settled=match.round;
        const describe=row=>!row?'未完成':row.giveUp?'认输':(row.clear?'过关 ':'')+row.score+' 分 · '+(row.ms/1000).toFixed(1)+' 秒';
        sound(match.won?'win':'bad');
        overlay('result',match.result===3?'平局！':match.won?'你赢了！':'好友赢了！',
          '你　'+describe(match.mine),'再来一局',match.won?'win':match.result===3?'rest':'loss','好友　'+describe(match.theirs));
        if(match.mine?.clear){$('#clearResult').hidden=false;updateClears()}
      }
      $('#go').disabled=match.waiting;
      $('#go').textContent=match.waiting?'等待好友同意…':match.requested?'接受再来一局':'再来一局';
      return;
    }
    if(match.mine){
      if(mode!=='submitted'){
        overlay('submitted',match.mine.clear?'过关啦！':'本局结束','已提交 '+match.mine.score+' 分，等好友完成。','等待好友…',match.mine.clear?'win':'rest');
        $('#go').disabled=true;
      }
      return;
    }
    if(raceRound===match.round)return;
    raceRound=match.round;
    $('#go').disabled=false;
    keys.clear();pointer=null;touchPointers.clear();mode='countdown';veil.hidden=true;
    game=build(race.level,current.id==='cloud'?match:null);draw();
    duelPanel.hidden=false;
    $('#duelMessage').textContent=current.hint;
    $('#cancelDuel').hidden=true;
    let seconds=3;
    function tick(){
      if(match!==duel||!match.connected||match.result)return;
      if(seconds){
        $('#duelTitle').textContent=seconds--+' 秒后开始';
        raceTimer=setTimeout(tick,1000);
      }else{
        $('#cancelDuel').hidden=false;
        duelPanel.hidden=true;raceStart=performance.now();resume();
      }
    }
    tick();
  }
  function renderDuel(match){
    if(duel!==match)return;
    duelPanel.hidden=match.connected&&mode!=='countdown';
    if (match.available && roomCode && !stopOffering) {
      codeWait=setTimeout(()=>{
        if (duel===match && match.available) {codeSlow=true;renderDuel(match)}
      },7000);
      stopOffering=ParkInvite.lookup(roomCode, $('#inviteLink').value.split('#')[1], null, routes=>{
        if (duel!==match || !match.available) return;
        codeOnline=routes.some(r=>r!=='local');
        renderDuel(match);
      });
    }
    if (!match.available) stopCode();
    if (match.connected && $('#joinDialog').open) closeJoin();
    $('#joinOther').hidden=match.connected || (match.host && !match.stopped);
    const net=$('#netStatus');
    net.hidden=match.connected || (!match.available&&!match.stopped&&!match.slow);
    net.textContent=match.available&&roomCode ?
      (codeOnline?'邀请码已就绪':codeSlow?'公网邀请码还没连上，可先试邀请链接或同浏览器另开一页。':'正在连接邀请码服务，可先试邀请链接') : match.network;
    if(!match.connected){
      clearTimeout(finishTimer);
      clearTimeout(raceTimer);raceRound=0;
      $('#cancelDuel').hidden=false;
      $('#readyRace').hidden=true;
      veil.hidden=true;
      if(mode!=='waiting'){
        cancelAnimationFrame(raf);mode='waiting';pointer=null;touchPointers.clear();veil.hidden=true;
      }
      $('#duelTitle').textContent=match.stopped?'连接已结束':match.available?(match.challenge?'邀请好友挑战第 '+match.challenge.level+' 关':isCards(current.id)?'邀请好友出牌':'邀请好友下棋'):match.host?'双人房间':'好友对战';
      $('#duelMessage').textContent=match.message;
      $('#retryDuel').hidden=!(match.stopped||match.slow||(codeSlow&&!codeOnline));
      $('#inviteTools').hidden=!match.available;
      $('#copyInvite').disabled=!match.available;
      return;
    }
    const routeName={local:'同浏览器',main:'备用线路一',second:'备用线路二'}[match.route];
    $('#hint').textContent='好友对战'+(routeName?' · '+routeName:'')+' · 双方同意后可再来一局';
    if(match.challenge){renderRace(match);return}
    if(mode==='waiting'||(mode==='result'&&!match.result)){
      $('#go').disabled=false;
      resume();
    }
    if(!match.result)return;
    const first=settled!==match.round;
    settled=match.round;
    if(first&&match.result===match.color)clears.win(current.id);
    if(mode!=='result'){
      clearTimeout(finishTimer);
      finishTimer=setTimeout(()=>{
        if(match!==duel||!match.connected||!match.result)return;
        const won=match.result===match.color,drawn=match.result===3;
        const xiangqi=current.id==='xiangqi';
        const color=xiangqi?(match.result===1?'红方':'黑方'):(match.result===1?'黑棋':'白棋');
        const detail=current.id==='starcards'?
          ('星核对决 · 第 '+window.StarEngine.replay(match.moves,match.room,match.round).board.round+' 轮'):
          current.id==='lords'?
          ((match.result===1?'先手':'后手')+'获胜 · '+window.LordBattle.replay(match.moves,match.room,match.round).board.round+' 轮'):
          window.ParkTactics?.isBoard(current.id)?
          (match.result===1?'先手一二':'后手布布')+'获胜，共 '+match.moves.length+' 手。':
          xiangqi?color+'获胜，双方共走了 '+match.moves.length+' 手。':
          color+'连成五子，双方共下了 '+match.moves.length+' 手。';
        if(first)sound(won?'win':'bad');
        overlay('result',drawn?'平局！':won?'你赢了！':'好友赢了！',
          drawn?'双方平分秋色。':detail,'再来一局',won?'win':drawn?'rest':'loss');
        if(won){$('#clearResult').hidden=false;updateClears()}
        renderDuel(match);
      },current.id==='starcards'?2050:850);
      return;
    }
    $('#go').disabled=match.waiting;
    $('#go').textContent=match.waiting?'等待好友同意…':match.requested?'接受再来一局':'再来一局';
  }
  function clearPointers(){
    pointer=null;
    for(const id of touchPointers)game?.up?.(0,0,id);
    touchPointers.clear();
  }
  function startDuel(id,host,n=level){
    const chess=isBoard(current.id);
    const path='#'+current.id+'/'+(chess?'':n+'/')+id;
    // Preserve the original PeerJS address for invitations shared before v2.
    const v2=!!window.crypto?.subtle && ((host&&history.state?.hostRoom!==id) || new URLSearchParams(location.search).get('net')==='2');
    const invitePath=(v2?'?net=2':'')+path;
    const challenge=chess?null:{id:current.id,level:n,speed:campaign.speed(current.id)};
    if(host){
      if(game&&mode!=='result')solo={game,mode,cells:[...$('#hud').children].map(el=>el.textContent)};
      const url=new URL(location.href);
      if(v2)url.searchParams.set('net','2');else url.searchParams.delete('net');
      url.hash=path;
      history.replaceState({...history.state,hostRoom:id},'',url);
    }
    const base=location.protocol==='file:'?'https://technology1521.github.io/yier-bubu-games/':location.origin+location.pathname;
    $('#inviteLink').value=base+invitePath;
    roomCode=host&&v2&&window.ParkInvite&&window.parkRoutes ? ParkInvite.issue(id) : '';
    $('#codeTools').hidden=!roomCode;
    $('#inviteCode').textContent=roomCode?ParkInvite.format(roomCode):'';
    $('#copyNotice').textContent=current.id==='starcards'?'双方各选 16 张牌，房主先确认牌组':current.id==='lords'?'双人对决 · 房主先选将，双方轮流出牌':window.ParkTactics?.isBoard(current.id)?'首局你是一二，先手。请保持房间打开':chess?'首局你执'+(current.id==='xiangqi'?'红':'黑')+'先手，请保持房间打开':(challenge.speed?'同关竞速':'同关比分')+' · 请保持房间打开';
    [...document.querySelectorAll('.seats img')].forEach((el,i)=>{el.src='art/roles/'+roles[current.id][i][0]+'.webp'});
    $('#shareInvite').hidden=!navigator.share;
    duelControls(true);
    cancelAnimationFrame(raf);keys.clear();clearPointers();
    mode='waiting';veil.hidden=true;
    duel=window.ParkDuel.create(id,host,renderDuel,challenge,current.id,v2);
    game=build(chess?1:n,chess?duel:null);
    draw();
    duel.retry();
  }
  function cancelDuel(){
    const restore=solo;
    solo=null;
    closeDuel();
    const url=new URL(location.href);
    url.searchParams.delete('net');url.hash=current.id;
    history.replaceState({fromPark:!!history.state?.fromPark},'',url);
    duelControls(false);
    if(restore?.game){
      game=restore.game;
      hud(...restore.cells);
      resume();
      if(restore.mode==='pause')pause();
      if(restore.mode==='intro')fresh(true);
    }else fresh(true);
  }
  let cancelLookup=null, lookupDeadline=0, pausedForJoin=false;
  function resetLookup(){
    cancelLookup?.();cancelLookup=null;
    clearTimeout(lookupDeadline);
    $('#joinSubmit').disabled=false;
    $('#joinSubmit').textContent='加入房间';
    $('#joinError').textContent='';
  }
  function closeJoin(){
    resetLookup();
    $('#joinDialog').close();
    if(pausedForJoin && mode==='pause' && !duel)resume();
    pausedForJoin=false;
  }
  function openJoin(){
    resetLookup();
    pausedForJoin=!!current && !duel && mode==='play';
    if(pausedForJoin)pause();
    $('#roomInput').value='';
    $('#joinDialog').showModal();
    $('#roomInput').focus();
  }
  function joinPath(path,v2){
    const m=/^([a-z]+)\/(?:(\d{1,3})\/)?([a-f0-9]{32})$/.exec(path);
    const error=$('#joinError');
    if(!m||!byId.has(m[1])||(isBoard(m[1])?m[2]!==undefined:
        !(Number(m[2])>=1&&Number(m[2])<=campaign.limit(m[1])))){
      error.textContent='邀请链接不完整，请复制完整链接。';return;
    }
    if(v2&&!window.crypto?.subtle){
      error.textContent='请在浏览器里打开 HTTPS 版游乐园再加入。';return;
    }
    if(duel?.host && duel.room===m[3]){
      error.textContent='你是房主，请让好友输入这个邀请码。';return;
    }
    pausedForJoin=false;
    closeJoin();
    if(duel?.room===m[3]&&location.hash==='#'+path){duel.retry();return}
    const url=new URL(location.href);
    if(v2)url.searchParams.set('net','2');else url.searchParams.delete('net');
    url.hash=path;
    const push=!current;
    history[push?'pushState':'replaceState']({fromPark:push||!!history.state?.fromPark},'',url);
    show(path);
  }
  function submitJoin(e){
    e.preventDefault();
    if(cancelLookup)return;
    const input=$('#roomInput'), error=$('#joinError'), raw=input.value.trim();
    resetLookup();
    if(!raw){error.textContent='请先输入邀请码。';input.focus();return}
    if(raw.includes('#')){
      try{
        const url=new URL(raw,location.href);
        if(!['http:','https:','file:'].includes(url.protocol))throw Error();
        joinPath(url.hash.slice(1),url.searchParams.get('net')==='2');
      }catch{error.textContent='请粘贴完整的游戏邀请链接。'}
      return;
    }
    if(!window.crypto?.subtle || !window.ParkInvite || !window.parkRoutes){
      error.textContent='请在新版浏览器中打开 HTTPS 版游乐园，或粘贴邀请链接。';return;
    }
    const code=ParkInvite.normalize(raw);
    if(!code){error.textContent='请核对 12 位邀请码，可以省略横线。';input.select();return}
    if(roomCode===code){error.textContent='你是房主，请把邀请码发给好友。';return}
    input.value=ParkInvite.format(code);
    $('#joinSubmit').disabled=true;
    $('#joinSubmit').textContent='正在查找房间…';
    let online=false;
    cancelLookup=ParkInvite.lookup(code,null,path=>joinPath(path,true),routes=>{
      online=routes.some(r=>r!=='local');
      error.textContent=online?'已连上服务，等待房主回应。':'正在连接邀请码服务…';
    });
    lookupDeadline=setTimeout(()=>{
      resetLookup();
      error.textContent=online?'房主未回应。请核对邀请码，并让房主回到邀请页面。':'邀请码服务暂时连不上，请试试粘贴邀请链接。';
    },15000);
  }
  async function copyCode(){
    if(!roomCode)return;
    const code=$('#inviteCode');
    try{
      await navigator.clipboard.writeText(code.textContent);
      $('#copyNotice').textContent='邀请码已复制。请保持这个页面打开。';
    }catch{
      const selection=getSelection(),range=document.createRange();
      range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);
      $('#copyNotice').textContent='已选中邀请码，请长按或按 Ctrl+C 复制。';
    }
  }
  async function copyInvite(){
    const input=$('#inviteLink');
    try{
      await navigator.clipboard.writeText(input.value);
      $('#copyNotice').textContent='已复制。发给好友后，请回到这个页面等候。';
    }catch{
      input.focus();input.select();input.setSelectionRange(0,input.value.length);
      $('#copyNotice').textContent='已选中链接，请长按或按 Ctrl+C 复制';
    }
  }
  function hud(...cells){
    [...$('#hud').children].forEach((el,i)=>{if(el.textContent!==cells[i])el.textContent=cells[i]||''});
  }
  function overlay(kind,title,help,label,image,score){
    mode=kind;
    keys.clear();clearPointers();
    $('#state').textContent=title;
    $('#how').textContent=help;
    $('#emote').src='art/'+image+'.webp';
    $('#record').textContent=score||'';
    $('#record').hidden=!score;
    $('#clearResult').hidden=true;
    $('#go').innerHTML=icon('play')+label;
    $('#pause').innerHTML=icon(kind==='pause'?'play':'pause');
    $('#pause').setAttribute('aria-label',kind==='pause'?'继续游戏':'暂停游戏');
    veil.hidden=false;
    $('#go').focus({preventScroll:true});
  }
  function end(n,won,msg,silent=false){
    if(mode!=='play')return;
    const id=current.id,score=Math.max(0,Math.floor(n)),record=score>(best[id]||0);
    best[id]=Math.max(score,best[id]||0);save();
    if(won===true)clears.win(id);
    if(duel?.challenge){
      mode='sending';keys.clear();pointer=null;touchPointers.clear();
      duel.submit({clear:won===true,score,ms:Math.max(0,Math.round(performance.now()-raceStart)),giveUp:false});
      return;
    }
    const old=campaign.personal(id,level);
    const improved=won&&campaign.record(id,level,score);
    if(won)campaign.clear(id,level);
    nextLevel=won&&level<campaign.limit(id)?level+1:0;
    sound(won?'win':'bad');
    if(silent&&won){
      $('#clearResult').hidden=true;updateClears();
      return;
    }
    overlay('result',won?(!nextLevel?'全部通关！':'第 '+level+' 关过关！'):'本局结束',msg,
      nextLevel?'下一关 · 第 '+nextLevel+' 关':'再玩一次',won?'win':'loss','得分 '+score+'　'+(improved&&old!==null?'本关提高 '+(score-old)+' 分':old!==null?'本关最佳 '+Math.max(old,won?score:0):record?'新纪录！':'最高 '+best[id]));
    if(won){$('#clearResult').hidden=false;updateClears()}
  }
  function draw(){
    ctx.save();ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,480,640);game.draw(ctx);ctx.restore();
  }
  function frame(now){
    if(mode!=='play')return;
    game.update(Math.max(0,Math.min((now-last)/1000,.04)));last=now;
    if(duel?.challenge&&mode==='play'){
      const cells=$('#hud').children;
      const index=['picnic','orchard','dash','meadow'].includes(current.id)?2:1;
      duel.progress(cells[0].textContent+' · '+cells[index].textContent);
    }
    draw();
    if(mode==='play')raf=requestAnimationFrame(frame);
  }
  function resume(){
    mode='play';veil.hidden=true;
    $('#pause').innerHTML=icon('pause');
    $('#pause').setAttribute('aria-label','暂停游戏');
    canvas.focus({preventScroll:true});
    last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  }
  function fresh(intro){
    keys.clear();pointer=null;touchPointers.clear();cancelAnimationFrame(raf);
    nextLevel=0;
    game=build(level);
    draw();
    const personal=campaign.personal(current.id,level);
    if(intro)overlay('intro',current.title+' · 第 '+level+' 关',current.help,'开始挑战','roles/'+roles[current.id][0][0],personal!==null?'本关最佳 '+personal+' 分':Object.hasOwn(best,current.id)?'全游戏最高 '+best[current.id]+' 分':'');
    else resume();
  }
  function pause(){
    if(duel)return;
    if(mode==='pause'){resume();return}
    if(mode==='play'){
      cancelAnimationFrame(raf);
      overlay('pause','休息一下',current.help,'继续游戏','rest');
    }
  }
  function show(id){
    const invite=/^([a-z]+)\/(?:(\d{1,3})\/)?([a-f0-9]{32})$/.exec(id);
    if(invite){
      id=invite[1];
      if(isBoard(id)?invite[2]!==undefined:!(Number(invite[2])>=1&&Number(invite[2])<=campaign.limit(id))){hide();return}
    }
    if(!byId.has(id)){hide();return}
    closeDuel();solo=null;
    cancelAnimationFrame(raf);
    game=null;
    if(!current)scroll=window.scrollY;
    $('#topList').hidden=true;
    current=byId.get(id);
    setLevel(campaign.unlocked(id));
    $('#title').textContent=current.title;
    $('#inGameBook img').src='art/roles/'+roles[id][0][0]+'.webp';
    document.title=current.title+' · 一二布布游乐园';
    duelControls(false);
    $('#lobby').hidden=true;$('#room').hidden=false;
    document.body.classList.add('playing');
    for(const [file] of (isCards(id)?roles[id].slice(0,2):roles[id])){getPic('roles/'+file);getPic('roles/'+file+'-blink')}
    if(invite){startDuel(invite[3],history.state?.hostRoom===invite[3],Number(invite[2])||1);return}
    fresh(current.autoIntro??['meadow','dash','pair','snake'].includes(id));
  }
  function launch(id){
    unlock();sound('tap');
    history.pushState({fromPark:true},'','#'+id);
    show(id);
  }
  function hide(){
    if(!current)return;
    closeDuel();solo=null;
    mode='lobby';keys.clear();pointer=null;touchPointers.clear();cancelAnimationFrame(raf);
    game=null;current=null;
    document.title='一二布布游乐园';
    document.body.classList.remove('playing');
    $('#lobby').hidden=false;$('#room').hidden=true;
    renderList();window.scrollTo(0,scroll);
    $('#topList').hidden=window.scrollY<innerHeight*1.2;
  }
  function leave(){
    if(history.state?.fromPark) history.back();
    else{history.replaceState(null,'',location.href.split('#')[0]);hide()}
  }
  function go(){
    unlock();sound('tap');
    if(duel){duel.rematch();return}
    if(mode==='result'&&nextLevel){setLevel(nextLevel);fresh(false);return}
    mode==='result'?fresh(false):resume();
  }
  function input(method,event,pointerId){
    if(mode!=='play')return;
    const r=canvas.getBoundingClientRect();
    game[method]?.((event.clientX-r.left)*480/r.width,(event.clientY-r.top)*640/r.height,pointerId);
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||mode!=='play')return;
    const multi=game?.multiTouch || current?.id==='love';
    if(multi?touchPointers.has(e.pointerId):pointer!==null)return;
    e.preventDefault();unlock();canvas.focus({preventScroll:true});
    if(multi)touchPointers.add(e.pointerId);else pointer=e.pointerId;
    canvas.setPointerCapture(e.pointerId);input('down',e,e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(game?.multiTouch || current?.id==='love'){
      if(touchPointers.has(e.pointerId))input('move',e,e.pointerId);
      return;
    }
    if(pointer===e.pointerId)input('move',e,e.pointerId);
  };
  canvas.onpointerup=e=>{
    if(game?.multiTouch || current?.id==='love'){
      if(touchPointers.delete(e.pointerId))input('up',e,e.pointerId);
      return;
    }
    if(pointer===e.pointerId){pointer=null;input('up',e,e.pointerId)}
  };
  canvas.onpointercancel=e=>{
    if(game?.multiTouch || current?.id==='love'){
      if(touchPointers.delete(e.pointerId))input('up',e,e.pointerId);
      return;
    }
    if(pointer===e.pointerId){pointer=null;pause()}
  };
  // Keep touch drags inside the board and suppress browser fling gestures.
  canvas.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  canvas.oncontextmenu=e=>e.preventDefault();
  window.addEventListener('keydown',e=>{
    if($('#joinDialog').open||$('#book').open||$('#levels').open||!current||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.key==='Escape'||e.key.toLowerCase()==='p'){
      e.preventDefault();if(!e.repeat)pause();return;
    }
    if(e.target.closest('button')&&['Enter',' '].includes(e.key))return;
    if(mode!=='play')return;
    if(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown',' '].includes(e.key))e.preventDefault();
    if(!e.repeat){unlock();keys.add(e.key);game.key?.(e.key)}
  });
  window.addEventListener('keyup',e=>keys.delete(e.key));
  window.addEventListener('blur',()=>{keys.clear();if(mode==='play')pause()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
  window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
  window.addEventListener('pagehide',()=>{if($('#joinDialog').open)closeJoin();if(duel)closeDuel(false)});
  window.addEventListener('pageshow',e=>{if(e.persisted&&location.hash.includes('/'))show(location.hash.slice(1))});
  window.openPark=()=>{
    for(const g of catalog)if(!games.has(g.id))throw new Error('缺少游戏 '+g.id);
    paintAudio();
    $('#openBook').onclick=$('#inGameBook').onclick=openBook;
    $('#closeBook').onclick=()=>$('#book').close();
    $('#book').onclick=e=>{if(e.target===$('#book'))$('#book').close()};
    picks.forEach(([id],i)=>{
      const dot=document.createElement('button');
      dot.setAttribute('aria-label','推荐 '+byId.get(id).title);
      dot.onclick=()=>feature(i);$('#dots').append(dot);
    });
    const featureFor={'上新':'starcards','谋略':'starcards','儿童':'maze','策略':'xiangqi','动作':'cloud'};
    const featureTab=f=>feature(picks.findIndex(p=>p[0]===(featureFor[f]||'starcards')));
    featureTab(filter);
    phone.addEventListener('change',()=>feature(slide));
    $('#next').onclick=()=>feature(slide+1);$('#prev').onclick=()=>feature(slide-1);
    $('#start').onclick=()=>launch(picks[slide][0]);
    $('.banner').ontouchstart=e=>{startX=e.touches[0].clientX};
    $('.banner').ontouchend=e=>{
      const dx=e.changedTouches[0].clientX-startX;
      if(Math.abs(dx)>45)feature(slide-Math.sign(dx));
    };
    ordered.push(byId.get('starcards'),byId.get('lords'),byId.get('cloud'));
    const byGroup=freshGroups.map(name=>catalog.filter(g=>g.group===name));
    const featured=['xiangqi','picnic','chess','maze','meadow','blend'].map(id=>byId.get(id));
    // Mix the three new collections in the main shelf so the first screen has variety.
    for(let i=0;i<Math.max(...byGroup.map(row=>row.length));i++){
      for(const row of byGroup)if(row[i]&&!ordered.includes(row[i]))ordered.push(row[i]);
      if(featured[i])ordered.push(featured[i]);
    }
    ordered.push(...catalog.filter(g=>!ordered.includes(g)));
    for(const game of catalog){
      game.keywords=[game.id,game.title,game.genre,game.group,game.hint,formatOf(game.id),game.id==='starcards'?'组牌 卡牌 牌组 伙伴 法术 '+window.StarEngine.cards.map(c=>c.name+' '+c.skill).join(' '):game.id==='lords'?'三国 武将 身份 卡牌 '+window.LordHeroes.map(h=>h.name+' '+h.skill+' '+h.passive).join(' '):''].join(' ').toLowerCase();
      $('#jumpGame').add(new Option(game.title+' · '+game.genre,game.id));
    }
    $('#jumpGame').onchange=e=>showRoles(e.target.value);
    function applySearch(){
      const url=new URL(location.href);
      for(const [key,v] of [['tab',tabs[filter]],['q',query.value.trim()],['mode',format.value]]){
        if(v)url.searchParams.set(key,v);else url.searchParams.delete(key);
      }
      history.replaceState(history.state,'',url);
      for(const el of $('#filters').children)el.setAttribute('aria-pressed',el.dataset.filter===filter);
      renderList();
    }
    for(const f of Object.keys(tabs)){
      const btn=document.createElement('button');
      btn.dataset.filter=f;
      btn.innerHTML=(f==='收藏'?icon('heart'):'')+f;
      if(f==='已过关')btn.innerHTML+='<span id="clearProgress"></span>';
      btn.setAttribute('aria-pressed',filter===f);
      btn.onclick=()=>{
        filter=f;
        if(featureFor[f])featureTab(f);
        applySearch();
      };
      $('#filters').append(btn);
    }
    query.oninput=e=>{if(!e.isComposing)applySearch()};
    query.oncompositionend=applySearch;
    format.onchange=applySearch;
    $('#resetSearch').onclick=()=>{filter='全部';query.value=format.value='';applySearch()};
    const topList=$('#topList');
    window.addEventListener('scroll',()=>{topList.hidden=!!current||window.scrollY<innerHeight*1.2},{passive:true});
    topList.onclick=()=>$('.shelf').scrollIntoView({block:'start'});
    $('#random').onclick=()=>{
      const choices=[...document.querySelectorAll('.launch')];
      if(choices.length)launch(choices[Math.floor(Math.random()*choices.length)].dataset.id);
      else launch(catalog[Math.floor(Math.random()*catalog.length)].id);
    };
    $('#go').onclick=go;$('#pause').onclick=pause;
    $('#exit').onclick=$('#home').onclick=leave;
    $('#retry').onclick=()=>{unlock();fresh(false)};
    $('#chooseLevel').onclick=()=>{
      if(!current||duel)return;
      if(mode==='play')pause();
      campaign.select(current,level,n=>{setLevel(n);fresh(true)});
    };
    $('#readyRace').onclick=()=>duel?.rematch();
    $('#forfeit').onclick=()=>{
      if(mode==='play'&&duel?.challenge&&confirm('确定认输，结束这场对战？')){
        duel?.submit({score:0,ms:0,clear:false,giveUp:true});
      }
    };
    $('#inviteFriend').onclick=()=>{
      if(duel||!current)return;
      unlock();sound('tap');
      startDuel(window.ParkDuel.token(),true);
    };
    $('#joinLobby').onclick=$('#joinGame').onclick=$('#joinOther').onclick=openJoin;
    $('#joinForm').onsubmit=submitJoin;
    $('#joinClose').onclick=closeJoin;
    $('#joinDialog').oncancel=e=>{e.preventDefault();closeJoin()};
    $('#roomInput').oninput=resetLookup;
    $('#copyCode').onclick=copyCode;
    $('#copyInvite').onclick=copyInvite;
    $('#inviteLink').onclick=e=>e.target.select();
    $('#shareInvite').onclick=async()=>{
      try{await navigator.share({title:current.title,text:'一起玩「'+current.title+'」吧！',url:$('#inviteLink').value})}
      catch(error){if(error.name!=='AbortError')copyInvite()}
    };
    $('#cancelDuel').onclick=cancelDuel;
    $('#retryDuel').onclick=()=>duel?.retry();
    clears.init(catalog.map(g=>g.id),updateClears);
    renderList();
    if(location.hash)show(location.hash.slice(1));
  };
})();
