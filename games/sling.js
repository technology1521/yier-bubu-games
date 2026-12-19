(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const {abs, cos, floor, hypot, max, min, round, sin, sqrt} = Math;
  const GROUND = 538, ANCHOR = {x:86, y:420};
  const MAX_PULL = 82, POWER = 5.6, GRAVITY = 510;
  const INK = '#66453c', PAPER = '#fff9e9', GOLD = '#ffd34e';
  const MATERIAL = {
    wood:{name:'木箱', hp:72, per:3, score:120, color:'#d79553', edge:'#8d5635'},
    stone:{name:'石块', hp:155, per:4, score:190, color:'#a9b6bd', edge:'#687a82'},
    glass:{name:'玻璃', hp:43, per:1, score:90, color:'#a8eced', edge:'#5b9da6'},
    toy:{name:'积木', hp:64, per:3, score:110, color:'#ffd363', edge:'#b77e3f'},
    train:{name:'小火车', hp:112, per:4, score:180, color:'#ef8068', edge:'#984c44'},
    strawberry:{name:'草莓', hp:52, per:2, score:100, color:'#ff8c9b', edge:'#b85167'},
    cake:{name:'蛋糕', hp:86, per:3, score:150, color:'#ffd4cf', edge:'#b77f7c'},
    cookie:{name:'饼干', hp:58, per:2, score:110, color:'#dfb476', edge:'#987047'}
  };
  const LEVEL_NAMES = ['独木小塔','双塔哨所','玻璃栈桥','四塔多米诺','三层堡垒','双塔吊桥','石门迷阵','高空连锁','环形城堡','终极总部'];
  const BUILDING_COUNTS = [3,6,10,13,16,20,23,27,30,36];
  const clamp = (n,a,b) => max(a,min(b,n));

  function paint(c,fill,stroke,width=2){
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.fillStyle=fill||c.fillStyle;c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function rect(c,x,y,w,h,fill,r=0,stroke=null,width=2){
    c.beginPath();
    if(r&&c.roundRect)c.roundRect(x,y,w,h,min(r,abs(w)/2,abs(h)/2));
    else c.rect(x,y,w,h);
    paint(c,fill,stroke,width);
  }
  function oval(c,x,y,rx,ry,fill,stroke=null,width=2,rotation=0){
    c.beginPath();c.ellipse(x,y,max(.01,rx),max(.01,ry),rotation,0,TAU);paint(c,fill,stroke,width);
  }
  function dot(c,x,y,r,fill,stroke=null,width=2){oval(c,x,y,r,r,fill,stroke,width);}
  function line(c,points,color,width=2,dash=[]){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  function polygon(c,points,fill,stroke=null,width=2){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();paint(c,fill,stroke,width);
  }
  function text(c,value,x,y,size=16,color=INK,align='center'){
    c.font='bold '+size+'px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(value,x,y);
  }
  function tag(c,value,x,y,w,fill=PAPER,color=INK,size=15){
    rect(c,x-w/2,y-14+3,w,28,'#80543422',14);
    rect(c,x-w/2,y-14,w,28,fill,14,'#ffffffb8',1.5);
    text(c,value,x,y,size,color);
  }
  function star(c,x,y,r,fill=GOLD,rotation=0){
    const points=[];
    for(let i=0;i<10;i++){
      const a=rotation+i*Math.PI/5-Math.PI/2, d=r*(i%2?.46:1);
      points.push([x+cos(a)*d,y+sin(a)*d]);
    }
    polygon(c,points,fill,'#fff2b6',1.4);
  }
  function cloud(c,x,y,s,alpha=.72){
    c.save();c.globalAlpha=alpha;
    oval(c,x,y,43*s,12*s,'#fffdf2');
    dot(c,x-22*s,y-7*s,14*s,'#fffdf2');dot(c,x,y-14*s,22*s,'#fffdf2');dot(c,x+24*s,y-5*s,15*s,'#fffdf2');
    c.restore();
  }

  window.addParkGame(
    'sling','弹弓大作战','动作','物理弹射',
    '拖拽弹弓发射主角，撞碎八种材料搭建的建筑，撞飞全部对手。每只主角飞行中都能疾风冲刺一次；金色机关可引爆连线上的建筑。',
    '按住主角向左下拖拽，松开发射；飞行中点击或按空格冲刺',true,
    [['弹弓一二','疾风冲刺','每只主角一次，飞行中点击或按空格提速，撞击伤害提升至 1.8 倍。'],
     ['工匠布布','震荡连锁','撞飞对手会震伤附近建筑并推开其它对手；金色机关按顺序爆破接力点。']]
  );

  window.register('sling', api => {
    const level = clamp(api.level||1,1,10), tier = floor((level-1)/3);
    const levelName = LEVEL_NAMES[level-1];
    let blocks=[], foes=[], particles=[], labels=[], trails=[], chainEvents=[];
    const ammo=4+tier;
    let blockId=0, foeId=0, t=0, score=0, shotsLeft=ammo;
    let phase='ready', hero=null, dragging=false, keyboardAim=false, reload=0;
    let pull={x:ANCHOR.x,y:ANCHOR.y}, notice='', noticeTime=0, shake=0, flash=0;
    let chainUsed=false, chainOrigin={x:0,y:0}, finished=false, hudPrevious='';

    function livingFoes(){return foes.reduce((n,f)=>n+Number(!f.dead),0);}
    function status(){
      const cells=['对手 '+livingFoes()+'/'+level,'弹丸 '+shotsLeft,'得分 '+score];
      const value=cells.join('|');
      if(value!==hudPrevious){hudPrevious=value;api.hud(...cells);}
    }
    function say(value,x,y,color=INK,size=20){labels.push({value,x:clamp(x,65,415),y:max(80,y),color,size,ttl:.9,max:.9});}
    function burst(x,y,color,n=10,power=1){
      for(let i=0;i<n;i++){
        const a=TAU*i/n+(i%3)*.13, speed=(50+(i*47)%105)*power;
        particles.push({x,y,vx:cos(a)*speed,vy:sin(a)*speed-55*power,color,size:2.5+i%4,ttl:.55+(i%3)*.08,max:.7,gold:color===GOLD});
      }
    }
    function setNotice(value,seconds=1.35){notice=value;noticeTime=seconds;}
    function addScore(points,x,y,label=true){
      score+=points;if(label)say('+'+points,x,y,'#a15b2d',19);
    }
    function addBlock(x,y,w,h,type,kind='box',relay=false){
      const m=MATERIAL[type], hp=m?m.hp+m.per*tier:70;
      const b={id:++blockId,x,y,w,h,type,kind,relay,hp,maxHp:hp,vx:0,vy:0,angle:0,av:0,
        dynamic:false,grounded:false,dead:false,shake:0,lastHeroHit:-10,px:x,py:y};
      blocks.push(b);return b;
    }
    function addPost(x,bottom,height,type){return addBlock(x,bottom-height/2,12,height,type,'post');}
    function addPlatform(x,top,w,h,type,relay=false,kind='platform'){return addBlock(x,top+h/2,w,h,type,kind,relay);}
    function addFoe(x,y){
      const f={id:++foeId,x,y,r:18,vx:0,vy:0,dead:false,grounded:false,launched:false,scored:false,shade:foeId%3};
      foes.push(f);return f;
    }
    function tower(x,layers,options={}){
      const width=options.width||64, heights=options.heights||options.height||70;
      const posts=options.posts||['wood'], platforms=options.platforms||['wood'];
      let bottom=GROUND;
      for(let i=0;i<layers;i++){
        const layerHeight=Array.isArray(heights)?heights[i]:heights;
        const top=bottom-layerHeight, ph=options.platformHeight||28;
        const postHeight=layerHeight-ph, offset=width/2-6;
        addPost(x-offset,bottom,postHeight,posts[i%posts.length]);
        addPost(x+offset,bottom,postHeight,posts[i%posts.length]);
        const relay=options.relay===true||(options.relay==='first'&&i===0);
        addPlatform(x,top,width,ph,platforms[i%platforms.length],relay);
        addFoe(x,top-18);
        bottom=top;
      }
    }
    function bridge(x1,x2,bottom,shift=0){
      const width=clamp(abs(x2-x1)-40,56,76);
      return addPlatform((x1+x2)/2+shift,bottom-28,width,28,'train',true,'bridge');
    }
    function groundBox(x,type,relay=false,w=34,h=34){return addBlock(x,GROUND-h/2,w,h,type,'box',relay);}
    function goldPillar(x){return addBlock(x,GROUND-75,28,150,'trigger','trigger');}

    function buildLevel(){
      if(level===1){
        tower(350,1,{width:64,height:70,posts:['wood'],platforms:['wood']});
      }else if(level===2){
        tower(280,1,{width:64,height:70,posts:['wood'],platforms:['cookie']});
        tower(415,1,{width:64,height:80,posts:['stone'],platforms:['glass']});
      }else if(level===3){
        tower(275,2,{width:76,height:70,posts:['wood'],platforms:['toy','strawberry']});
        tower(420,1,{width:76,height:70,posts:['wood'],platforms:['cake']});
        bridge(275,420,GROUND-70);
      }else if(level===4){
        [205,285,365,445].forEach((x,i)=>tower(x,1,{width:56,height:58,posts:['wood'],platforms:[['cookie','cake','toy','strawberry'][i]],relay:i<2}));
        goldPillar(150);
      }else if(level===5){
        tower(210,2,{width:68,height:70,posts:['wood','stone'],platforms:['wood','cake']});
        tower(335,2,{width:68,height:72,posts:['stone','wood'],platforms:['toy','strawberry']});
        tower(440,1,{width:68,height:76,posts:['stone'],platforms:['glass']});
        groundBox(155,'stone');
      }else if(level===6){
        tower(270,3,{width:72,height:70,posts:['wood','stone','glass'],platforms:['cookie','toy','cake'],relay:'first'});
        tower(420,3,{width:72,height:70,posts:['wood','stone','glass'],platforms:['strawberry','wood','glass'],relay:'first'});
        bridge(270,420,GROUND-70,-4.2);
        goldPillar(185);
      }else if(level===7){
        tower(210,3,{width:68,height:69,posts:['stone'],platforms:['stone','glass','cake']});
        tower(335,2,{width:68,height:72,posts:['stone','wood'],platforms:['toy','cookie']});
        tower(440,2,{width:68,height:72,posts:['stone'],platforms:['stone','strawberry']});
        groundBox(145,'stone');groundBox(100,'toy',false,32,32);
      }else if(level===8){
        tower(210,3,{width:76,height:70,posts:['wood','stone'],platforms:['glass','cake','toy'],relay:'first'});
        tower(335,3,{width:76,height:70,posts:['stone','wood'],platforms:['strawberry','cookie','glass'],relay:'first'});
        tower(440,2,{width:76,height:70,posts:['stone','wood'],platforms:['stone','toy']});
        bridge(210,335,GROUND-70);bridge(335,440,GROUND-70);
        goldPillar(150);
      }else if(level===9){
        const opts={width:76,heights:[70,66,70],posts:['stone','wood'],platforms:['stone','cake','glass']};
        tower(210,3,opts);tower(335,3,{...opts,platforms:['toy','strawberry','cake'],relay:'first'});tower(440,3,{...opts,platforms:['stone','cookie','toy']});
        bridge(210,335,GROUND-136);bridge(335,440,GROUND-136);
        goldPillar(150);
      }else{
        tower(210,4,{width:72,height:68,posts:['wood','stone'],platforms:['stone','cake','glass','strawberry']});
        tower(335,3,{width:72,height:70,posts:['stone','wood'],platforms:['toy','cookie','cake'],relay:'first'});
        tower(440,3,{width:72,height:70,posts:['wood','stone'],platforms:['stone','strawberry','toy']});
        bridge(210,335,GROUND-68);bridge(335,440,GROUND-140);
        groundBox(120,'stone',true,30,34);groundBox(274,'toy',true,32,32);groundBox(395,'cookie',false,32,30);
        goldPillar(150);
      }
      // Keep the level table explicit: the golden pillar is included in these totals.
      if(blocks.length!==BUILDING_COUNTS[level-1])throw new Error('弹弓关卡建筑数量错误');
    }

    function setPull(x,y){
      let dx=clamp(x-ANCHOR.x,-MAX_PULL,28),dy=clamp(y-ANCHOR.y,-62,MAX_PULL);
      const length=hypot(dx,dy);
      if(length>MAX_PULL){dx*=MAX_PULL/length;dy*=MAX_PULL/length;}
      pull.x=ANCHOR.x+dx;pull.y=ANCHOR.y+dy;
    }
    function launch(){
      if(phase!=='ready')return;
      const vx=(ANCHOR.x-pull.x)*POWER,vy=(ANCHOR.y-pull.y)*POWER,speed=hypot(vx,vy);
      dragging=false;keyboardAim=false;
      if(vx<95||speed<145){
        pull={x:ANCHOR.x,y:ANCHOR.y};setNotice('向左下拉，再松手');api.sound('tap');return;
      }
      hero={x:ANCHOR.x,y:ANCHOR.y,px:ANCHOR.x,py:ANCHOR.y,r:15,vx,vy,age:0,grounded:false,
        dashed:false,dashing:false,trailClock:0};
      shotsLeft--;phase='flight';pull={x:ANCHOR.x,y:ANCHOR.y};
      api.sound('tap');status();
    }
    function dash(){
      if(phase!=='flight'||!hero||hero.dashed)return;
      const speed=hypot(hero.vx,hero.vy),next=min(660,speed*1.42+55);
      const nx=speed>1?hero.vx/speed:1,ny=speed>1?hero.vy/speed:-.15;
      hero.vx=nx*next;hero.vy=ny*next;hero.dashed=true;hero.dashing=true;
      shake=max(shake,3);burst(hero.x,hero.y,GOLD,12,.75);say('疾风冲刺 ×1.8',hero.x,hero.y-27,'#a96820',18);api.sound('good');
    }
    function finishHero(){
      if(!hero)return;
      hero=null;phase='reload';reload=.55;trails=[];
    }
    function setDynamic(b,vx=0,vy=0){
      if(b.dead)return;
      if(!b.dynamic){b.dynamic=true;b.grounded=false;}
      b.vx+=vx;b.vy+=vy;
    }
    function destroyBlock(b,award=true,gold=false){
      if(b.dead)return true;
      b.dead=true;
      const color=b.type==='trigger'?GOLD:MATERIAL[b.type].color;
      burst(b.x,b.y,gold?GOLD:color,b.kind==='post'?10:16,b.kind==='trigger'?1.35:1);
      if(b.type!=='trigger'&&award){
        const points=MATERIAL[b.type].score;addScore(points,b.x,b.y-8);api.sound('hit');
      }
      return true;
    }
    function triggerChain(b){
      if(chainUsed)return;
      chainUsed=true;chainOrigin={x:b.x,y:b.y};destroyBlock(b,false,true);
      shake=9;flash=.32;burst(b.x,b.y,GOLD,28,1.45);say('金色连锁！',b.x,b.y-84,'#a96820',25);api.sound('good');
      const relays=blocks.filter(a=>!a.dead&&a.relay).sort((a,c)=>a.x-c.x||a.id-c.id);
      relays.forEach((a,i)=>chainEvents.push({time:t+.08+i*.07,kind:'block',target:a}));
      // The suspension bridge carries the shock through both full towers.
      // Elsewhere the marked platforms launch their riders, leaving other towers to aim at.
      const targets=foes.filter(f=>!f.dead&&(level===6||relays.some(a=>
        abs(f.x-a.x)<=a.w/2 && abs(f.y+f.r-(a.y-a.h/2))<8
      ))).sort((a,c)=>hypot(a.x-b.x,a.y-b.y)-hypot(c.x-b.x,c.y-b.y)||a.id-c.id);
      targets.forEach((f,i)=>chainEvents.push({time:t+.22+i*.11,kind:'foe',target:f}));
    }
    function damageBlock(b,amount,award=true){
      if(b.dead||amount<=0)return false;
      b.hp-=amount;b.shake=max(b.shake,.26);
      if(b.type==='trigger'&&amount>8){triggerChain(b);return true;}
      if(b.hp<=0)return destroyBlock(b,award);
      return false;
    }
    function supported(b){
      const bottom=b.y+b.h/2;
      if(abs(bottom-GROUND)<7)return true;
      for(const s of blocks){
        if(s===b||s.dead)continue;
        const overlap=min(b.x+b.w/2,s.x+s.w/2)-max(b.x-b.w/2,s.x-s.w/2);
        if(overlap>2&&abs((s.y-s.h/2)-bottom)<7)return true;
      }
      return false;
    }
    function circleRect(body,b,r){
      const left=b.x-b.w/2,right=b.x+b.w/2,top=b.y-b.h/2,bottom=b.y+b.h/2;
      const qx=clamp(body.x,left,right),qy=clamp(body.y,top,bottom);
      let dx=body.x-qx,dy=body.y-qy,d2=dx*dx+dy*dy;
      if(d2>=r*r)return null;
      if(d2>.0001){const d=sqrt(d2);return {nx:dx/d,ny:dy/d,depth:r-d};}
      const distances=[body.x-left,right-body.x,body.y-top,bottom-body.y];
      let side=0;for(let i=1;i<4;i++)if(distances[i]<distances[side])side=i;
      if(side===0)return {nx:-1,ny:0,depth:r+distances[0]};
      if(side===1)return {nx:1,ny:0,depth:r+distances[1]};
      if(side===2)return {nx:0,ny:-1,depth:r+distances[2]};
      return {nx:0,ny:1,depth:r+distances[3]};
    }
    function overlaps(a,b){
      return abs(a.x-b.x)<(a.w+b.w)/2&&abs(a.y-b.y)<(a.h+b.h)/2;
    }

    function updateBlocks(dt){
      for(const b of blocks){
        if(b.dead)continue;
        b.shake=max(0,b.shake-dt);b.px=b.x;b.py=b.y;b.grounded=false;
        if(!b.dynamic){
          if(b.type!=='trigger'&&!supported(b))setDynamic(b);
          else continue;
        }
        b.vy+=GRAVITY*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=b.av*dt;b.av*=Math.pow(.35,dt);
        if(b.y+b.h/2>=GROUND){
          const impact=max(0,b.vy);b.y=GROUND-b.h/2;b.grounded=true;
          if(impact>48){
            damageBlock(b,(impact-42)*.32);
            if(impact>85){shake=max(shake,min(5,impact/85));api.sound('hit');}
          }
          if(b.dead)continue;
          b.vy=impact>88?-impact*.17:0;b.vx*=Math.pow(.055,dt);b.av*=.65;
          if(abs(b.vy)<20)b.vy=0;
        }
        for(const other of blocks){
          if(b.dead||other===b||other.dead||!overlaps(b,other))continue;
          const previousBottom=b.py+b.h/2,otherTop=other.y-other.h/2;
          if(b.vy>=other.vy&&previousBottom<=otherTop+9){
            const impact=max(0,b.vy-other.vy);b.y=otherTop-b.h/2;b.grounded=true;
            if(impact>45){
              damageBlock(other,(impact-32)*.3);
              damageBlock(b,(impact-48)*.13);
              if(!other.dead&&impact>72)setDynamic(other,b.vx*.16,max(0,b.vy*.18));
              if(impact>95){shake=max(shake,min(4,impact/100));api.sound('hit');}
            }
            if(b.dead)continue;
            b.vy=impact>85?other.vy-impact*.14:other.vy;b.vx*=.82;
          }else{
            const dx=b.x-other.x,dy=b.y-other.y;
            const px=(b.w+other.w)/2-abs(dx),py=(b.h+other.h)/2-abs(dy);
            if(px<py){
              const dir=dx<0?-1:1;b.x+=dir*px;
              const relative=abs(b.vx-other.vx);
              if(relative>80){damageBlock(other,(relative-65)*.1);if(!other.dead)setDynamic(other,-dir*relative*.08,0);}
              const velocity=b.vx;b.vx=other.vx*.25;b.vx+=-velocity*.12;
            }else{
              const dir=dy<0?-1:1;b.y+=dir*py;b.vy*=-.12;
            }
          }
        }
        if(!b.dead&&b.grounded&&abs(b.vx)<3&&abs(b.vy)<3){b.vx=0;b.vy=0;b.av=0;}
        if(b.x+b.w/2<-60||b.x-b.w/2>540||b.y-b.h/2>690||b.y+b.h/2<-220)b.dead=true;
      }
    }

    function eliminateFoe(f){
      if(f.dead)return;
      if(!f.scored){f.scored=true;addScore(1000+tier*30,f.x,f.y-20);}
      f.dead=true;burst(f.x,f.y,f.shade===1?'#d6a3dc':'#ff9c88',16,1.15);say('淘汰！',f.x,f.y-35,'#a65248',18);api.sound('good');
    }
    function knockFoe(f,source='hero'){
      if(f.dead)return;
      if(!f.launched){
        f.launched=true;
        if(!f.scored){f.scored=true;addScore(1000+tier*30,f.x,f.y-22);}
        burst(f.x,f.y,GOLD,13,1.05);shake=max(shake,4);
        for(const b of blocks){
          if(b.dead)continue;
          const qx=clamp(f.x,b.x-b.w/2,b.x+b.w/2),qy=clamp(f.y,b.y-b.h/2,b.y+b.h/2);
          if(hypot(f.x-qx,f.y-qy)<=94){b.shake=.42;damageBlock(b,58);}
        }
        for(const other of foes){
          if(other===f||other.dead)continue;
          const dx=other.x-f.x,dy=other.y-f.y,d=hypot(dx,dy);
          if(d<=72){const n=d||1;other.vx+=dx/n*80;other.vy+=dy/n*80-18;}
        }
      }
      if(source==='gold'){
        const dir=f.x<chainOrigin.x?-1:1;f.vx=dir*(370+level*4);f.vy=-330;
      }else if(hero){
        const dir=hero.vx<0?-1:1;f.vx=hero.vx*.72+dir*150;f.vy=min(-220,hero.vy*.35-150);
      }
    }
    function updateFoes(dt){
      for(const f of foes){
        if(f.dead)continue;
        f.grounded=false;f.vy+=GRAVITY*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
        if(f.y+f.r>=GROUND){
          const impact=f.vy;f.y=GROUND-f.r;f.grounded=true;
          if(impact>245){eliminateFoe(f);continue;}
          f.vy=impact>90?-impact*.18:0;f.vx*=Math.pow(.09,dt);if(abs(f.vy)<22)f.vy=0;
        }
        for(const b of blocks){
          if(f.dead||b.dead)continue;
          const hit=circleRect(f,b,f.r);if(!hit)continue;
          if(b.dynamic&&b.vy>60&&b.y<f.y){eliminateFoe(f);break;}
          f.x+=hit.nx*hit.depth;f.y+=hit.ny*hit.depth;
          if(hit.ny<-.55){
            const impact=f.vy-b.vy;f.grounded=true;
            if(impact>245){eliminateFoe(f);break;}
            f.vy=b.vy;f.vx+=b.vx*.12;f.vx*=Math.pow(.18,dt);
          }else if(hit.ny>.55){f.vy=max(f.vy,b.vy);}
          else{const relative=f.vx-b.vx;f.vx=b.vx-relative*.22;}
        }
        if(f.dead)continue;
        if(f.grounded&&abs(f.vx)<2&&abs(f.vy)<2){f.vx=0;f.vy=0;f.launched=false;}
        if(f.x<-55||f.x>535||f.y>680||f.y<-230)eliminateFoe(f);
      }
    }

    function updateHero(dt){
      const h=hero;if(!h)return;
      h.age+=dt;h.px=h.x;h.py=h.y;h.grounded=false;
      h.vy+=GRAVITY*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;
      h.trailClock+=dt;
      if(h.trailClock>=.025){
        h.trailClock=0;trails.push({x:h.x,y:h.y,ttl:h.dashing?.42:.24,max:h.dashing?.42:.24,gold:h.dashing});
        if(trails.length>34)trails.shift();
      }
      for(const f of foes){
        if(f.dead)continue;
        const dx=h.x-f.x,dy=h.y-f.y,d=hypot(dx,dy),minD=h.r+f.r;
        if(d>=minD)continue;
        const n=d||1,nx=dx/n,ny=dy/n,relative=hypot(h.vx-f.vx,h.vy-f.vy);
        if(!f.launched&&(relative>108||h.dashing))knockFoe(f);
        else if(!f.launched){f.vx+=h.vx*.14;f.vy+=h.vy*.1;}
        h.x+=nx*(minD-d)*.45;h.vx*=.91;h.vy*=.94;
      }
      for(const b of blocks){
        if(b.dead)continue;
        const hit=circleRect(h,b,h.r);if(!hit)continue;
        const rvx=h.vx-b.vx,rvy=h.vy-b.vy,relative=hypot(rvx,rvy);
        let broken=false;
        if(t-b.lastHeroHit>.085){
          b.lastHeroHit=t;
          const damage=max(3,(relative-26)*.34)*(h.dashing?1.8:1);
          broken=damageBlock(b,damage);
          if(!broken){setDynamic(b,h.vx*.11,h.vy*.065);b.av+=h.vx*.0009;}
          if(relative>55){api.sound('hit');shake=max(shake,min(6,relative/85));}
        }
        if(broken||b.dead){h.vx*=.91;h.vy*=.91;continue;}
        h.x+=hit.nx*(hit.depth+.25);h.y+=hit.ny*(hit.depth+.25);
        const normal=rvx*hit.nx+rvy*hit.ny;
        if(normal<0){h.vx-=1.42*normal*hit.nx;h.vy-=1.42*normal*hit.ny;}
        h.vx*=.79;h.vy*=.79;
      }
      if(h.y+h.r>=GROUND){
        const impact=h.vy;h.y=GROUND-h.r;h.grounded=true;
        h.vy=impact>82?-impact*.32:0;h.vx*=Math.pow(.12,dt);if(abs(h.vy)<30)h.vy=0;
      }
      if(h.x<-60||h.x>540||h.y>690||h.y<-260||h.age>6.5||(h.grounded&&hypot(h.vx,h.vy)<32))finishHero();
    }

    function processChain(){
      if(!chainEvents.length)return;
      chainEvents.sort((a,b)=>a.time-b.time);
      while(chainEvents.length&&chainEvents[0].time<=t){
        const event=chainEvents.shift(),target=event.target;
        if(target.dead)continue;
        if(event.kind==='block'){
          destroyBlock(target,true,true);shake=max(shake,5);burst(target.x,target.y,GOLD,10,.85);api.sound('hit');
        }else{
          knockFoe(target,'gold');burst(target.x,target.y,GOLD,10,.8);
        }
      }
    }
    function updateEffects(dt){
      noticeTime=max(0,noticeTime-dt);flash=max(0,flash-dt);shake=max(0,shake-dt*18);
      for(const p of particles){p.ttl-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=280*dt;p.vx*=Math.pow(.5,dt);}
      for(const l of labels){l.ttl-=dt;l.y-=35*dt;}
      for(const p of trails)p.ttl-=dt;
      particles=particles.filter(p=>p.ttl>0);labels=labels.filter(l=>l.ttl>0);trails=trails.filter(p=>p.ttl>0);
    }
    function allSettled(){
      if(hero||chainEvents.length)return false;
      for(const b of blocks)if(!b.dead&&b.dynamic&&(!b.grounded||hypot(b.vx,b.vy)>20||abs(b.av)>.3))return false;
      for(const f of foes)if(!f.dead&&(!f.grounded||hypot(f.vx,f.vy)>22))return false;
      return true;
    }
    function finish(won){
      if(finished)return;
      finished=true;
      const bonus=shotsLeft*400,total=score+bonus;
      api.end(total,won,won?'第 '+level+' 关完成！剩余 '+shotsLeft+' 只弹丸，奖励 '+bonus+' 分。':'还剩 '+livingFoes()+' 只…试试冲刺或先撞支撑木箱！');
    }
    function step(dt){
      t+=dt;updateEffects(dt);processChain();
      for(const b of blocks)if(!b.dead&&!b.dynamic&&b.type!=='trigger'&&!supported(b))setDynamic(b);
      updateBlocks(dt);updateHero(dt);updateFoes(dt);
      blocks=blocks.filter(b=>!b.dead);foes=foes.filter(f=>!f.dead);
      if(phase==='reload'){
        reload-=dt;
        if(reload<=0){
          if(shotsLeft>0){phase='ready';pull={x:ANCHOR.x,y:ANCHOR.y};setNotice('新主角已装填',.7);}
          else phase='empty';
        }
      }
      status();
      if(!livingFoes())finish(true);
      else if(phase==='empty'&&shotsLeft===0&&allSettled())finish(false);
    }
    function update(dt){
      if(finished)return;
      dt=clamp(dt,0,.05);
      if(phase==='ready'){
        const dx=(Number(api.keys.has('ArrowRight'))-Number(api.keys.has('ArrowLeft')))*58*dt;
        const dy=(Number(api.keys.has('ArrowDown'))-Number(api.keys.has('ArrowUp')))*58*dt;
        if(dx||dy){keyboardAim=true;setPull(pull.x+dx,pull.y+dy);}
      }
      const steps=max(1,Math.ceil(dt/(1/120))),slice=dt/steps;
      for(let i=0;i<steps&&!finished;i++)step(slice);
    }

    function drawBackground(c){
      const g=c.createLinearGradient(0,0,0,GROUND);
      g.addColorStop(0,'#ffc38f');g.addColorStop(.56,'#ffe4b0');g.addColorStop(1,'#fff3d1');
      rect(c,0,0,480,640,g);
      dot(c,394,88,43,'#fff2ad88');dot(c,394,88,31,'#ffe994');
      cloud(c,((t*7+35)%590)-55,119,.85,.68);cloud(c,((t*4+270)%650)-70,174,.62,.52);cloud(c,320,54,.58,.58);
      oval(c,52,553,240,105,'#bfd68a');oval(c,390,556,300,118,'#a9ce82');
      rect(c,0,GROUND,480,102,'#82bf72');
      rect(c,0,GROUND,480,8,'#d5e698');
      for(let i=0;i<35;i++){
        const x=(i*47+13)%480,y=GROUND+12+(i*29)%69;
        line(c,[[x,y+5],[x+sin(i)*3,y-3]],i%2?'#5ca565':'#a2d17c',1.5);
        if(i%6===0){dot(c,x+7,y,3,'#fff4ce');dot(c,x+11,y+2,2.5,'#ffc782');}
      }
      text(c,'第 '+level+' 关 · '+levelName,24,25,20,INK,'left');
      text(c,[4,6,8,9,10].includes(level)?'金色机关已就位 · 找到连锁节奏':'撞碎支撑，让建筑自己倒下',24,51,13,'#89644f','left');
    }
    function drawChain(c){
      const trigger=blocks.find(b=>b.type==='trigger'&&!b.dead);if(!trigger)return;
      c.save();c.globalAlpha=.65+.18*sin(t*5);
      for(const b of blocks){
        if(b.dead||!b.relay)continue;
        line(c,[[trigger.x,trigger.y],[b.x,b.y]],'#d99a2b',1.7,[5,7]);
        dot(c,b.x,b.y,4,'#fff0a1','#c2872f',1);
      }
      c.restore();
    }
    function materialFace(c,b){
      const m=MATERIAL[b.type],w=b.w,h=b.h,x=-w/2,y=-h/2;
      rect(c,x,y,w,h,m.color,b.kind==='post'?3:5,m.edge,2);
      if(b.type==='wood'){
        line(c,[[x+3,y+h*.32],[x+w-3,y+h*.32]],'#b87342',1);
        line(c,[[x+3,y+h*.7],[x+w-3,y+h*.7]],'#edba79',1);
        if(w>24)oval(c,0,0,min(7,w*.12),min(4,h*.12),null,'#a6673f',1);
      }else if(b.type==='stone'){
        line(c,[[x+w*.18,y+h*.2],[x+w*.46,y+h*.43],[x+w*.34,y+h*.66]],'#82949b',1.4);
        line(c,[[x+w*.46,y+h*.43],[x+w*.72,y+h*.3]],'#dce4e3',1.2);
      }else if(b.type==='glass'){
        rect(c,x+3,y+3,w-6,h-6,'#dfffff44',2,'#efffff',1);
        line(c,[[x+w*.18,y+h*.78],[x+w*.72,y+h*.16]],'#ffffffc9',max(1,w*.09));
      }else if(b.type==='toy'){
        const count=w>45?3:1;for(let i=0;i<count;i++)dot(c,x+w*(i+1)/(count+1),0,min(4,h*.15),'#ffe89a','#c99445',1);
        rect(c,x+2,y+2,w-4,min(5,h*.16),'#fff0a5',2);
      }else if(b.type==='train'){
        if(w>35){
          rect(c,x+w*.16,y+h*.2,w*.25,h*.36,'#fff2c4',2);
          rect(c,x+w*.57,y+h*.2,w*.25,h*.36,'#b8ecdf',2);
          dot(c,x+w*.28,y+h*.82,min(5,h*.16),'#654b47');dot(c,x+w*.74,y+h*.82,min(5,h*.16),'#654b47');
        }else line(c,[[x+2,0],[x+w-2,0]],'#ffd7a0',2);
      }else if(b.type==='strawberry'){
        for(let i=0;i<5;i++)oval(c,x+w*(.2+(i%3)*.3),y+h*(.3+floor(i/3)*.36),1.2,2,'#fff2b5',null,1,-.3);
        polygon(c,[[-6,y+3],[0,y+9],[6,y+3],[0,y+5]],'#77aa68');
      }else if(b.type==='cake'){
        rect(c,x+2,y+2,w-4,min(8,h*.3),'#fff9e9',3);
        line(c,[[x+2,y+h*.68],[x+w-2,y+h*.68]],'#e99b9c',2);
        if(w>30){dot(c,0,y+2,3,'#e86470');line(c,[[0,y],[2,y-5]],'#73945c',1.2);}
      }else if(b.type==='cookie'){
        for(let i=0;i<6;i++)dot(c,x+w*(.18+(i*37%65)/100),y+h*(.2+(i*41%62)/100),min(2.3,w*.06),'#855b43');
      }
      if(b.hp<b.maxHp*.62){
        line(c,[[0,y+h*.15],[-3,-2],[2,3],[-2,y+h*.85]],'#73564fbb',1.3);
      }
      if(b.relay){
        polygon(c,[[w/2-7,y+3],[w/2-3,y+7],[w/2-7,y+11],[w/2-11,y+7]],GOLD,'#a76d2b',1);
      }
    }
    function drawBlock(c,b){
      const wobble=b.shake>0?sin(t*71+b.id)*2.2*b.shake/.42:0;
      c.save();c.translate(b.x+wobble,b.y);c.rotate(b.angle);
      if(b.type==='trigger'){
        c.save();c.globalAlpha=.18+.08*sin(t*6);rect(c,-20,-b.h/2-5,40,b.h+10,GOLD,9);c.restore();
        const g=c.createLinearGradient(-14,0,14,0);g.addColorStop(0,'#e5a92d');g.addColorStop(.45,'#fff19a');g.addColorStop(1,'#d89424');
        rect(c,-14,-75,28,150,g,6,'#9f692d',2.5);
        for(let y=-62;y<70;y+=22)dot(c,0,y,2.4,'#fff4b0','#b57b2c',1);
        polygon(c,[[-3,-30],[-9,-5],[-1,-5],[-6,19],[10,-12],[2,-12],[7,-30]],'#fff8c9','#c28227',1);
        text(c,'连锁',0,48,11,'#805126');
      }else materialFace(c,b);
      c.restore();
      if(b.type!=='trigger'&&b.hp<b.maxHp){
        const w=min(46,b.w),x=b.x-w/2,y=b.y-b.h/2-8;
        rect(c,x,y,w,4,'#64453c44',2);rect(c,x,y,w*clamp(b.hp/b.maxHp,0,1),4,b.hp/b.maxHp<.3?'#ed756b':'#fff0a0',2);
      }
    }
    function drawFoe(c,f){
      c.save();c.translate(f.x,f.y);
      if(f.launched){
        const speed=hypot(f.vx,f.vy);if(speed>30)line(c,[[-f.vx/speed*24,-f.vy/speed*24],[-f.vx/speed*43,-f.vy/speed*43]],'#fff6d4aa',4);
      }
      const fills=['#f39a88','#c99acb','#e7a86d'],fill=fills[f.shade];
      dot(c,-11,-13,7,fill,INK,2);dot(c,11,-13,7,fill,INK,2);dot(c,0,0,18,fill,INK,2.2);
      oval(c,0,7,10,7,'#ffe5ca');
      dot(c,-6,-3,2.2,INK);dot(c,6,-3,2.2,INK);
      line(c,[[-11,-9],[-3,-7]],INK,1.8);line(c,[[11,-9],[3,-7]],INK,1.8);
      if(f.launched){line(c,[[-4,7],[0,4],[4,7]],INK,1.5);star(c,17,-18,5,GOLD,t*4);}
      else oval(c,0,7,3,2,null,INK,1.3);
      c.restore();
    }
    function drawSling(c,front){
      if(!front){
        line(c,[[78,532],[84,447],[62,394]],'#77482f',15);
        line(c,[[84,447],[108,394]],'#77482f',14);
        line(c,[[78,532],[84,447],[62,394]],'#c67e43',9);
        line(c,[[84,447],[108,394]],'#d99a59',8);
        line(c,[[64,398],[pull.x,pull.y]],'#5f4438',5);
        oval(c,79,535,33,8,'#507d4d44');
      }else{
        line(c,[[108,397],[pull.x,pull.y]],'#765044',4);
        line(c,[[81,448],[76,526]],'#f0b36a',2.2);
        dot(c,62,394,5,'#e0a160','#77482f',1.5);dot(c,108,394,5,'#e0a160','#77482f',1.5);
      }
    }
    function drawPlayer(c,x,y,inFlight=false){
      c.save();c.translate(x,y);
      if(inFlight)c.rotate(clamp(hero?hero.vx/900:0,-.5,.5));
      dot(c,0,1,16,inFlight&&hero&&hero.dashing?'#ffe480':'#fff6d9',INK,1.8);
      api.pet(c,'peach',0,-3,38,inFlight?'attack':'idle',t);
      c.restore();
    }
    function drawPreview(c){
      if(phase!=='ready'||(!dragging&&!keyboardAim&&hypot(pull.x-ANCHOR.x,pull.y-ANCHOR.y)<1))return;
      const vx=(ANCHOR.x-pull.x)*POWER,vy=(ANCHOR.y-pull.y)*POWER,points=[];
      for(let i=1;i<=24;i++){
        const time=i*.065,x=ANCHOR.x+vx*time,y=ANCHOR.y+vy*time+GRAVITY*time*time/2;
        if(x>490||x<-10||y>GROUND)break;points.push([x,y]);
      }
      if(points.length){
        line(c,[[ANCHOR.x,ANCHOR.y],...points],'#fff7d6',3,[3,9]);
        for(let i=2;i<points.length;i+=4)dot(c,points[i][0],points[i][1],2.2,'#fff9e8');
      }
      const power=round(hypot(pull.x-ANCHOR.x,pull.y-ANCHOR.y)/MAX_PULL*100);
      tag(c,'弹力 '+power+'%',157,356,112,'#fff4ce','#8a5838',15);
    }
    function drawEffects(c){
      for(const p of trails){c.save();c.globalAlpha=clamp(p.ttl/p.max,0,1)*.65;dot(c,p.x,p.y,(p.gold?9:6)*p.ttl/p.max,p.gold?GOLD:'#fff8df');c.restore();}
      for(const p of particles){
        c.save();c.globalAlpha=clamp(p.ttl/p.max,0,1);
        if(p.gold)star(c,p.x,p.y,p.size*p.ttl/p.max,GOLD,t*4+p.x);
        else dot(c,p.x,p.y,p.size*p.ttl/p.max,p.color,'#fff7',.7);
        c.restore();
      }
      for(const l of labels){
        c.save();c.globalAlpha=clamp(l.ttl/l.max*1.8,0,1);c.font='bold '+l.size+'px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
        c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#fff9e9';c.strokeText(l.value,l.x,l.y);c.fillStyle=l.color;c.fillText(l.value,l.x,l.y);c.restore();
      }
    }
    function drawBottom(c){
      const canDash=phase==='flight'&&hero&&!hero.dashed,dashing=phase==='flight'&&hero&&hero.dashing;
      rect(c,8,545,224,27,canDash||dashing?'#ffe496dd':'#fff9e9dc',13,'#ffffffa8',1.3);
      rect(c,248,545,224,27,chainEvents.length?'#ffe496dd':'#fff9e9dc',13,'#ffffffa8',1.3);
      text(c,'一二 · '+(dashing?'冲刺增伤 ×1.8':canDash?'点击 / 空格冲刺':'疾风冲刺'),120,559,13,'#765043');
      text(c,'布布 · '+(chainEvents.length?'连锁进行中':'震荡连锁'),360,559,13,'#765043');
      const keys=Object.keys(MATERIAL);
      keys.forEach((key,i)=>{
        const x=30+i*60,m=MATERIAL[key];
        rect(c,x-25,585,15,15,m.color,3,m.edge,1);
        text(c,m.name,x+4,593,10,'#5f493f');
      });
      text(c,'弹丸',24,622,12,'#fff9e9','left');
      for(let i=0;i<ammo;i++)dot(c,76+i*22,622,6,i<shotsLeft?'#fff0a5':'#527f5744',i<shotsLeft?'#85583b':'#d4e4b3',1.4);
      text(c,String(shotsLeft),459,622,13,'#fff9e9','right');
    }
    function draw(c){
      c.save();c.lineJoin='round';c.lineCap='round';drawBackground(c);
      const sx=shake?sin(t*83)*shake:0,sy=shake?cos(t*71)*shake*.55:0;
      c.save();c.translate(sx,sy);
      drawChain(c);drawPreview(c);drawSling(c,false);
      for(const b of blocks)drawBlock(c,b);
      for(const f of foes)drawFoe(c,f);
      api.pet(c,'mint',37,504,55,chainEvents.length?'attack':'idle',t);
      if(phase==='ready')drawPlayer(c,pull.x,pull.y);
      if(hero)drawPlayer(c,hero.x,hero.y,true);
      drawSling(c,true);drawEffects(c);c.restore();
      if(phase==='ready'&&!dragging&&!keyboardAim&&hypot(pull.x-ANCHOR.x,pull.y-ANCHOR.y)<1)tag(c,level>=8&&!chainUsed?'金柱引爆连线处 · 冲刺破石墙':'按住主角 · 向左下拖拽',240,101,264);
      else if(phase==='flight'&&hero&&!hero.dashed)tag(c,'点击画面 / 空格 · 疾风冲刺',274,101,254,'#fff0ba');
      else if(phase==='reload')tag(c,'装填中…',240,101,118);
      else if(phase==='empty')tag(c,'等待建筑静止…',240,101,172);
      if(noticeTime>0)tag(c,notice,240,140,min(300,70+notice.length*17),'#fff2cf','#a55d42',16);
      drawBottom(c);
      if(flash>0){c.save();c.globalAlpha=flash*.45;rect(c,0,0,480,640,'#fff4a8');c.restore();}
      c.restore();
    }

    function down(x,y){
      if(finished)return;
      if(phase==='flight'){dash();return;}
      if(phase!=='ready')return;
      if(hypot(x-ANCHOR.x,y-ANCHOR.y)<=105||(x<240&&y>300)){
        dragging=true;keyboardAim=false;setPull(x,y);
      }
    }
    function move(x,y){if(phase==='ready'&&dragging)setPull(x,y);}
    function up(){if(phase==='ready'&&dragging)launch();}
    function key(k){
      if(finished)return;
      if(phase==='flight'&&(k===' '||k==='Enter')){dash();return;}
      if(phase!=='ready')return;
      if(k===' '||k==='Enter'){launch();return;}
      const delta={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[k];
      if(delta){keyboardAim=true;dragging=false;setPull(pull.x+delta[0],pull.y+delta[1]);}
    }

    buildLevel();status();
    return {update,draw,down,move,up,key};
  });
})();
