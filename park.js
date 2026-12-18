(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const catalog=[
    ['picnic','野餐保卫战','策略','路线塔防','选择伙伴，点空位布阵。守住野餐篮，击退 5 波小虫！','点伙伴可升级或回收，右下角开战或加速'],
    ['orchard','果园守卫队','策略','分路防守','守住四条果道，搭配连发、减速和产蜜蜂巢。阵雨蓄满后可冰冻全场。','拖动卡片布阵，别让小虫冲过果园底线'],
    ['meadow','星星大作战','动作','生存割草','拖动或用方向键走位，一二会自动出击。收集星星升级，生存 60 秒！','拖动走位，升级时点选技能或按 1、2、3'],
    ['blend','水果碰碰乐','益智','水果合成','拖动瞄准，松手投放。同种水果碰撞会合成，试试合出大西瓜！','别堆过虚线，可用左右键调整、空格投放'],
    ['candy','糖果消消乐','益智','连锁三消','滑动或依次点选相邻糖果，连成三个就能消除。24 步内拿到 1450 分！','交换相邻糖果，试试连续消除'],
    ['dash','云朵跑酷','动作','跳跃闯关','点击或按空格跳过障碍，空中还能再跳一次。跑满 600 米过关！','点击跳跃，空中再点可以二段跳'],
    ['bubble','泡泡射手','休闲','瞄准消除','拖动瞄准，松手发射。三个同色泡泡相连就会消失，清空全场过关。','点右下角换色，也可以用左右键、空格和 X'],
    ['pair','甜点翻翻乐','益智','记忆配对','记住甜点的位置，翻出相同的一对。每对加 2 秒，连闯三关！','点两张牌找相同的甜点，点击可跳过预览'],
    ['snake','贪吃小队','动作','经典贪吃蛇','滑动或按方向键，带着布布吃满 18 份点心。避开墙壁和自己的尾巴！','滑动转弯，也可以点屏幕下方的方向键'],
    ['stack','松饼叠叠高','休闲','节奏堆叠','看准时机点击落下松饼，叠到 20 层！连续三次完美对齐可以加宽松饼。','点击或按空格放下松饼']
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
  const names=['yier','bubu'];
  const strips={happy:[16,16],hurt:[5,8],attack:[4,14]};
  function pet(c,role,x,y,size,pose='idle',t=0){
    const i=Number(role==='mint'), who=names[i];
    const blink=(t+.57*i)%3.4>3.25;
    const frames=strips[pose]?.[i];
    const asset=frames?who+'-'+pose:who+'-standing'+(blink?'-blink':'-open');
    let im=getPic(asset);
    const ready=im.complete&&im.naturalWidth;
    if(!ready) im=getPic(who+'-standing-open');
    if(!im.complete||!im.naturalWidth)return;
    const bob=Math.sin(t*4.5+i)*size*.023;
    if(frames&&ready){
      const frame=Math.floor(t*(pose==='attack'?16:11))%frames;
      c.drawImage(im,frame*136,0,136,136,x-size/2,y-size/2+bob,size,size);
    }else{
      const w=size*im.width/im.height;
      c.drawImage(im,x-w/2,y-size/2+bob,w,size);
    }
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
    ['picnic','和一二布布一起，守住美味野餐篮！'],
    ['meadow','躲开小怪，收集星星，坚持 60 秒！'],
    ['blend','碰一碰小水果，合成一颗大西瓜！']
  ];
  let slide=0,filter='全部',startX=null;
  const phone=matchMedia('(max-width:620px)');
  function feature(n){
    slide=(n+picks.length)%picks.length;
    const [id,msg]=picks[slide];
    $('#feature').textContent=$('#feature').dataset.word=byId.get(id).title;
    $('#pitch').textContent=msg;
    $('#scene').innerHTML=window.parkScene(id,phone.matches);
    [...$('#dots').children].forEach((el,i)=>el.setAttribute('aria-pressed',i===slide));
  }
  function renderList(){
    const list=catalog.filter(g=>filter==='全部'||g.group===filter||(filter==='收藏'&&likes.has(g.id)));
    $('#cards').replaceChildren();
    for(const game of list){
      const {id,title,genre}=game;
      const card=document.createElement('article');
      card.className='card';
      card.innerHTML='<button class="launch" aria-label="玩'+title+'" data-id="'+id+'"><span aria-hidden="true" class="cover">'+
        window.coverArt(id)+'</span><span class="label"><b>'+title+'</b><small>'+
        (Object.hasOwn(best,id)?'最高 '+best[id]+' 分':genre)+'</small><i>'+icon('play')+'</i></span></button>'+
        '<button class="like">'+icon('heart')+'</button>';
      card.querySelector('.launch').onclick=()=>launch(id);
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
    if(!list.length)$('#cards').innerHTML='<div class="empty"><img alt="" src="art/love.webp">点游戏封面上的爱心，就能收藏啦</div>';
  }
  const canvas=$('canvas'), ctx=canvas.getContext('2d'), veil=$('.veil'), keys=new Set();
  let game=null,current=null,mode='lobby',last=0,pointer=null,scroll=0,raf=0;
  function hud(...cells){
    [...$('#hud').children].forEach((el,i)=>{if(el.textContent!==cells[i])el.textContent=cells[i]||''});
  }
  function overlay(kind,title,help,label,image,score){
    mode=kind;
    keys.clear();pointer=null;
    $('#state').textContent=title;
    $('#how').textContent=help;
    $('#emote').src='art/'+image+'.webp';
    $('#record').textContent=score||'';
    $('#record').hidden=!score;
    $('#go').innerHTML=icon('play')+label;
    $('#pause').innerHTML=icon(kind==='pause'?'play':'pause');
    $('#pause').setAttribute('aria-label',kind==='pause'?'继续游戏':'暂停游戏');
    veil.hidden=false;
    $('#go').focus({preventScroll:true});
  }
  function end(n,won,msg){
    if(mode!=='play')return;
    const id=current.id,score=Math.floor(n),record=score>(best[id]||0);
    best[id]=Math.max(score,best[id]||0);save();
    sound(won?'win':'bad');
    overlay('result',won?'挑战成功！':'本局结束',msg,'再玩一次',won?'win':'loss','得分 '+score+'　'+(record?'新纪录！':'最高 '+best[id]));
  }
  function draw(){
    ctx.save();ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,480,640);game.draw(ctx);ctx.restore();
  }
  function frame(now){
    if(mode!=='play')return;
    game.update(Math.max(0,Math.min((now-last)/1000,.04)));last=now;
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
    keys.clear();pointer=null;cancelAnimationFrame(raf);
    game=games.get(current.id)({keys,hud,sound,pet,end});
    draw();
    if(intro)overlay('intro',current.title,current.help,'开始挑战',current.id==='dash'?'ride':'bounce',Object.hasOwn(best,current.id)?'最高 '+best[current.id]+' 分':'');
    else resume();
  }
  function pause(){
    if(mode==='pause'){resume();return}
    if(mode==='play'){
      cancelAnimationFrame(raf);
      overlay('pause','休息一下',current.help,'继续游戏','rest');
    }
  }
  function show(id){
    if(!byId.has(id)){hide();return}
    if(!current)scroll=window.scrollY;
    current=byId.get(id);
    $('#title').textContent=current.title;
    document.title=current.title+' · 一二布布游乐园';
    $('#hint').textContent=current.hint;
    canvas.setAttribute('aria-label',current.title+'。'+current.help);
    $('#lobby').hidden=true;$('#room').hidden=false;
    document.body.classList.add('playing');
    for(const name of names)for(const suffix of ['standing-open','standing-blink',...Object.keys(strips)])getPic(name+'-'+suffix);
    fresh(['meadow','dash','pair','snake'].includes(id));
  }
  function launch(id){
    unlock();sound('tap');
    history.pushState({fromPark:true},'','#'+id);
    show(id);
  }
  function hide(){
    if(!current)return;
    mode='lobby';keys.clear();pointer=null;cancelAnimationFrame(raf);
    game=null;current=null;
    document.title='一二布布游乐园';
    document.body.classList.remove('playing');
    $('#lobby').hidden=false;$('#room').hidden=true;
    renderList();window.scrollTo(0,scroll);
  }
  function leave(){
    if(history.state?.fromPark) history.back();
    else{history.replaceState(null,'',location.href.split('#')[0]);hide()}
  }
  function go(){unlock();sound('tap');mode==='result'?fresh(false):resume()}
  function input(method,event){
    if(mode!=='play')return;
    const r=canvas.getBoundingClientRect();
    game[method]?.((event.clientX-r.left)*480/r.width,(event.clientY-r.top)*640/r.height);
  }
  canvas.onpointerdown=e=>{
    if(pointer!==null||e.button!==0||mode!=='play')return;
    e.preventDefault();unlock();canvas.focus({preventScroll:true});
    pointer=e.pointerId;canvas.setPointerCapture(pointer);input('down',e);
  };
  canvas.onpointermove=e=>{if(pointer===e.pointerId)input('move',e)};
  canvas.onpointerup=e=>{if(pointer===e.pointerId){pointer=null;input('up',e)}};
  canvas.onpointercancel=e=>{if(pointer===e.pointerId){pointer=null;pause()}};
  canvas.oncontextmenu=e=>e.preventDefault();
  window.addEventListener('keydown',e=>{
    if(!current||e.metaKey||e.altKey||e.ctrlKey)return;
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
  window.openPark=()=>{
    for(const g of catalog)if(!games.has(g.id))throw new Error('缺少游戏 '+g.id);
    paintAudio();
    picks.forEach(([id],i)=>{
      const dot=document.createElement('button');
      dot.setAttribute('aria-label','推荐 '+byId.get(id).title);
      dot.onclick=()=>feature(i);$('#dots').append(dot);
    });
    feature(0);
    phone.addEventListener('change',()=>feature(slide));
    $('#next').onclick=()=>feature(slide+1);$('#prev').onclick=()=>feature(slide-1);
    $('#start').onclick=()=>launch(picks[slide][0]);
    $('.banner').ontouchstart=e=>{startX=e.touches[0].clientX};
    $('.banner').ontouchend=e=>{
      const dx=e.changedTouches[0].clientX-startX;
      if(Math.abs(dx)>45)feature(slide-Math.sign(dx));
    };
    for(const f of ['全部','策略','动作','益智','休闲','收藏']){
      const btn=document.createElement('button');
      btn.innerHTML=(f==='收藏'?icon('heart'):'')+f;
      btn.setAttribute('aria-pressed',filter===f);
      btn.onclick=()=>{
        filter=f;
        for(const el of $('#filters').children)el.setAttribute('aria-pressed',el===btn);
        renderList();
      };
      $('#filters').append(btn);
    }
    $('#random').onclick=()=>launch(catalog[Math.floor(Math.random()*catalog.length)].id);
    $('#go').onclick=go;$('#pause').onclick=pause;
    $('#exit').onclick=$('#home').onclick=leave;
    $('#retry').onclick=()=>{unlock();fresh(false)};
    renderList();
    if(location.hash)show(location.hash.slice(1));
  };
})();
