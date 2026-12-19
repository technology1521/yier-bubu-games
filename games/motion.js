/* Seven original action games. Positions use the common 480 × 640 stage. */
(() => {
  'use strict';
  const TAU = 2 * Math.PI, {sin, cos, hypot, abs, floor, min, max, round} = Math;
  const limit = (n,a,b) => max(a,min(b,n));
  const ink = '#64413d', paper = '#fffbed', gold = '#ffce4a', coral = '#ed6d72';
  const jumps = [' ','Enter','ArrowUp','w','W'];
  function paint(c,fill,stroke,b=2){
    if(fill){ c.fillStyle=fill; c.fill(); }
    if(stroke){ c.lineWidth=b; c.strokeStyle=stroke; c.stroke(); }
  }
  function oval(c,x,y,w,h,fill,border,b,rot=0){
    c.beginPath(); c.ellipse(x,y,max(.01,w),max(.01,h),rot,0,TAU); paint(c,fill,border,b);
  }
  const dot = (c,x,y,r,f,s,b) => oval(c,x,y,r,r,f,s,b);
  function rect(c,x,y,w,h,f,r=0,s,b){
    c.beginPath();
    if (r && c.roundRect) c.roundRect(x,y,w,h,min(r,w/2,h/2));
    else c.rect(x,y,w,h);
    paint(c,f,s,b);
  }
  function path(c,points,f,s,b=2){
    c.beginPath();
    points.forEach(([x,y],i)=>i ? c.lineTo(x,y) : c.moveTo(x,y));
    if(f) c.closePath();
    paint(c,f,s,b);
  }
  function star(c,x,y,r,f=gold,a=0,border='#dc8d38'){
    const points=[];
    for(let i=0;i<10;i++){
      const rad=r*(i%2 ? .55:1), ang=a+i*Math.PI/5;
      points.push([x+rad*sin(ang),y-rad*cos(ang)]);
    }
    path(c,points,f,border,max(1,r*.11));
  }
  function text(c,t,x,y,n=17,color=ink){
    c.fillStyle=color; c.textAlign='center'; c.textBaseline='middle';
    c.font='bold '+n+'px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
    c.fillText(t,x,y);
  }
  function tag(c,t,x,y,w,h=36,fill=paper){
    rect(c,x-w/2,y-h/2+3,w,h,'#80543422',h/2);
    rect(c,x-w/2,y-h/2,w,h,fill,h/2,'#ffffffbe',2);
    text(c,t,x,y,16);
  }
  function sky(c,top,btm){
    c.lineJoin=c.lineCap='round';
    const g=c.createLinearGradient(0,0,0,640);
    g.addColorStop(0,top); g.addColorStop(1,btm);
    rect(c,0,0,480,640,g);
  }
  function cloud(c,x,y,k,f){
    oval(c,x,y,60*k,14*k,f);
    dot(c,x-24*k,y-8*k,17*k,f); dot(c,x,y-16*k,26*k,f); dot(c,x+25*k,y-6*k,18*k,f);
  }
  function flower(c,x,y,r,f){
    for(let i=0;i<5;i++) dot(c,x+r*cos(i*TAU/5),y+r*sin(i*TAU/5),r*.78,f);
    dot(c,x,y,r*.8,gold);
  }
  function effects(){
    let bits=[], labels=[];
    return {
      burst(x,y,color=gold,n=9){
        for(let i=0;i<n;i++){
          const a=TAU*i/n, s=42+(i*53+n*7)%88;
          bits.push({x,y,vx:s*cos(a),vy:s*sin(a)-52,ttl:.52, color});
        }
      },
      say(t,x,y,color=ink){labels.push({t,x:limit(x,68,412),y:max(52,y),color,ttl:.86});},
      tick(dt){
        bits=bits.filter(p=>(p.ttl-=dt)>0);
        labels=labels.filter(p=>(p.ttl-=dt)>0);
        for(const p of bits){ p.x+=dt*p.vx; p.y+=dt*p.vy; p.vy+=dt*280; }
        for(const l of labels) l.y-=dt*38;
      },
      draw(c){
        c.save();
        for(const p of bits){c.globalAlpha=min(1,p.ttl*4); dot(c,p.x,p.y,p.ttl*9,p.color,'#fff8',1);}
        for(const l of labels){
          c.globalAlpha=min(1,l.ttl*5);
          text(c,l.t,l.x,l.y,21,l.color); c.strokeStyle='#fff'; c.lineWidth=4;
          c.strokeText(l.t,l.x,l.y); c.fillText(l.t,l.x,l.y);
        }
        c.restore();
      }
    };
  }
  // Skill indicators share a single strip outside the active play area.
  function skills(c,y,a,b,one=false,two=false){
    for(const [left,label,lit,f] of [[10,'一二 · '+a,one,'#ffe59b'],[244,'布布 · '+b,two,'#bdf4e1']]){
      rect(c,left,y-14,226,28,lit?f:'#fffbeded',14,lit?'#fff':'#98664429',1.5);
      text(c,label,left+113,y,15,lit?'#61392e':'#76564c');
    }
  }
  function report(api){
    let prev='';
    return (...parts)=>{
      const v=parts.join('|');
      if(v!==prev){ prev=v; api.hud(...parts); }
    };
  }


  const {PI,ceil}=Math;
  const okKey=k=>jumps.includes(k);
  function game(id,title,group,genre,help,hint,intro,skillsList,play){
    window.addParkGame(id,title,group,genre,help,hint,intro,skillsList);
    window.register(id,api=>{
      const fx=effects(),hud=report(api);
      let finished=false;
      const finish=(pts,won,line)=>{
        if(finished)return;
        finished=true;api.end(max(0,round(pts)),won,line);
      };
      const level=limit(api.level||1,1,100);
      const g=play(api,fx,hud,finish,level,(level-1)/99);
      const result={};
      for(const name of ['down','up','move','key','update'])if(g[name])result[name]=(...args)=>{
        if(finished)return;
        if(name==='update')fx.tick(args[0]);
        g[name](...args);
      };
      result.draw=c=>{g.draw(c);fx.draw(c);};
      return result;
    });
  }
  function meter(c,x,y,w,n,fill){
    rect(c,x,y,w,11,'#3c335042',6);
    if(n>0)rect(c,x,y,w*limit(n,0,1),11,fill,6);
  }
  function fields(c,t){
    sky(c,'#91d7fa','#fff1be');
    dot(c,380,85,48,'#fff9d5aa');dot(c,380,85,37,'#ffed93');
    for(let i=0;i<6;i++)cloud(c,((i*206+830-t*12)%700+700)%700-110,119+35*(i%4),.65+.09*i,'#fff9');
    for(let i=0;i<4;i++)oval(c,110*i,644,340,175+85*sin(i*3+1),'#8dceb1');
    oval(c,335,673,540,175,'#bbe691');
    for(let i=0;i<18;i++)flower(c,(i*91+16)%480,536+(i*67)%100,2+i%3,i%2?'#fff':'#ff9da2');
  }
  function stars(c,t){
    sky(c,'#25234f','#6e548e');
    for(let i=0;i<95;i++){
      const x=(61*i+25)%480,y=(i*73+24)%640;
      dot(c,x,y,1.2+.6*cos(t*3+i),'#fff9');
      if(!(i%11))star(c,x,y,5+sin(t+i),'#ffe8af',t*.24,'#fff5cb');
    }
  }
  function gem(c,x,y,r){
    path(c,[[x-r,y-3],[x-r*.55,y-r*.64],[x+r*.55,y-r*.64],[x+r,y-3],[x,y+r]],'#4adeee','#137eaa',2);
    path(c,[[x-r,y-3],[x+r,y-3]],null,'#c4ffff',2);
    path(c,[[x-r*.47,y-4],[x,y+r*.8],[x+r*.47,y-4]],'#c4ffff');
    star(c,x-r*.4,y-r*.42,r*.3,'#fff',0,'#fff');
  }

  game('brick','蜂蜜打砖块','动作','反弹破砖',
    '击碎这一关的全部蜂蜜砖。挡板边缘能改变弹球方向，漏接三球就会结束。',
    '轻点发球，左右拖动挡板接球',false,
    [['蜂巢一二','蜂蜜连爆','每击中 4 次，额外炸掉最近的砖'],['熊爪布布','熊爪救球','第一次漏接时自动把球拍回去']],
    (api,fx,hud,end,level,rank)=>{
      const total=21+round(14*rank),halfPad=62-22*rank,shape=(level-1)%5;
      // Vary the silhouette without letting gaps reduce the number of bricks.
      const bricks=[];
      for(let j=0;j<5;j++)for(let i=0;i<7;i++){
        const d=abs(i-3),gap=[false,d>j+1,d<2&&j>0&&j<4,(i+j)%3===0,d>5-j][shape];
        bricks.push({x:51+63*i,y:113+44*j,row:(j+level-1)%3,side:(i+j+level)%2,
          order:j+(gap?5:0)+api.random()});
      }
      bricks.sort((a,b)=>a.order-b.order).length=total;
      let t=0,lives=3,save=true,hits=0,rally=0,pad=240,target=240,held=true,claw=0;
      let x=240,y=510,u=0,v=0;
      function status(){hud('余球 '+lives,'已破 '+(total-bricks.length)+'/'+total,'连击 '+rally);}
      function serve(){
        if(!held)return;
        x=pad;u=(pad>240?-1:1)*(121+54*rank);v=-305-112*rank;held=false;api.sound('tap');
      }
      function shift(a){target=limit(a,halfPad+4,476-halfPad);}
      function smash(b){
        bricks.splice(bricks.indexOf(b),1);rally++;
        fx.burst(b.x,b.y,['#ff927a',gold,'#ffb238'][b.row],10);
      }
      function step(dt){
        const prev=y;
        x+=u*dt;y+=v*dt;
        if(x<=17||x>=463){u=x<=17?abs(u):-abs(u);x=limit(x,17,463);}
        if(y<55){v=abs(v);y=55;}
        for(const b of bricks){
          if(abs(x-b.x)>38||abs(y-b.y)>27)continue;
          if(abs(prev-b.y)>=27)v*=-1;
          else u*=-1;
          hits++;smash(b);api.sound('hit');
          if(bricks.length&&hits%4===0){
            const d=a=>hypot(a.x-b.x,a.y-b.y);
            const near=bricks.reduce((a,n)=>d(a)<d(n)?a:n);
            smash(near);fx.say('蜂蜜连爆',near.x,near.y+12);api.sound('good');
          }
          status();
          if(!bricks.length){
            end(total*10+lives*35+rally*4,true,'蜂蜜全部装罐啦！');return;
          }
          break;
        }
        if(v>0&&prev<=516&&y>=516&&abs(x-pad)<=halfPad+10){
          const angle=limit((x-pad)/halfPad,-1.03,1.03),speed=342+120*rank+min(78,hits*4);
          u=speed*sin(angle);v=-speed*cos(angle);
          if(abs(u)<48)u=x>240?-48:48;
          y=516;api.sound('tap');fx.burst(x,y,paper,4);
        }
        if(y>563){
          if(save){save=false;v=-abs(v);claw=1;fx.say('熊爪救球',x,490);api.sound('good');}
          else{
            lives--;rally=0;held=true;x=pad;y=510;api.sound('bad');status();
            if(!lives)end((total-bricks.length)*10,false,'还剩 '+bricks.length+' 块蜂蜜砖。');
          }
        }
      }
      status();
      return {
        down(a){shift(a);serve();},move:shift,
        key(k){if(okKey(k))serve();},
        update(dt){
          t+=dt;claw-=dt;
          const lr=Number(api.keys.has('ArrowRight'))-Number(api.keys.has('ArrowLeft'));
          if(lr)shift(target+dt*lr*470);
          pad+=limit(target-pad,-880*dt,880*dt);
          if(held)x=pad;
          else for(let i=0;i<3&&!held&&bricks.length;i++)step(dt/3);
        },
        draw(c){
          sky(c,'#ffda90','#fff1cf');
          for(let j=0;j<10;j++)for(let i=0;i<7;i++){
            const a=78*i+39*(j%2),b=58*j+14;
            path(c,Array.from({length:6},(_,k)=>[a+43*sin(k*PI/3),b+43*cos(k*PI/3)]),'#fff5ab26','#fffcdb70',3);
          }
          for(const b of bricks){
            const {x:a,y:bY,row}=b;
            rect(c,a-29,bY-14,58,36,'#c68142',10);
            rect(c,a-29,bY-18,58,35,['#ff9e87','#ffca4e','#ffa342'][row],10,'#b76e3c',2);
            rect(c,a-22,bY-13,34,4,'#fff8',2);
            api.face(c,b.side,a,bY,29);
          }
          if(held)tag(c,'轻点发球，拖动蜂蜜棒接球',240,349,270);
          rect(c,pad-halfPad,526,halfPad*2,21,'#c57842',11,'#8b4d24',3);
          rect(c,pad-halfPad+1,525,halfPad*2-2,10,'#ffdd71',6);
          for(let i=-2;i<=2;i++)rect(c,pad+i*halfPad*.31-3,533,7,12,'#ea9e4f',4);
          dot(c,x,y,11,'#fff8db','#b96541',2);dot(c,x-3,y-4,4,'#fff');
          if(save||claw>0)rect(c,14,563,452,4,claw>0?'#e47e7b':'#ffffffa6',2);
          api.pet(c,'peach',73,599,70,hits&&hits%4===0?'happy':'idle',t);
          api.pet(c,'mint',407,599,70,claw>0?'attack':'idle',t);
          text(c,'蜂蜜罐  '+(total-bricks.length)+' / '+total,240,598,18);
          skills(c,24,'连爆 '+hits%4+'/4',save?'熊爪就绪':claw>0?'救球成功':'熊爪已用',hits%4===3,save);
        }
      };
    });

  game('hoop','篮球投投乐','动作','定点投篮',
    '瞄准点左右移动，进入绿色区时出手。达到命中目标即可获胜，留意后续关卡的移动篮筐。',
    '等圆点进入绿区，轻点投篮',true,
    [['球员一二','精准手感','每第 3 球扩大命中区'],['教练布布','战术暂停','投丢后下一球瞄准速度减半']],
    (api,fx,hud,end,level,rank)=>{
      const goal=6+round(5*rank),balls=goal+4-round(3*rank);
      const baskets=Array.from({length:balls},()=>161+api.random()*158);
      const drift=max(0,rank-.18)*46;
      let t=0,n=0,scored=0,aim=82,dir=1,rim=baskets[0],ready=true,slow=false,elapsed=0,landing=0,hit=false;
      const range=()=>n%3===2?64-25*rank:43-19*rank;
      function status(){hud('命中 '+scored+'/'+goal,'剩余 '+(balls-n)+' 球','得分 '+scored*20);}
      function launch(){
        if(!ready)return;
        ready=false;elapsed=0;hit=abs(aim-rim)<=range();landing=hit?rim+(aim-rim)*.32:aim;
        api.sound('tap');
      }
      function ball(c,x,y,r){
        c.save();c.translate(x,y);c.rotate(t*(ready ? .6 : 8));
        dot(c,0,0,r,'#f39248',ink,2.5);oval(c,0,0,r*.44,r,null,ink,1.6);
        path(c,[[-r,0],[r,0]],null,ink,1.8);oval(c,-r*.48,-r*.5,r*.18,r*.1,'#fff8');
        c.restore();
      }
      status();
      return {
        down:launch,key(k){if(okKey(k))launch();},
        update(dt){
          t+=dt;
          if(ready){
            rim=baskets[n]+drift*sin(t*(1.5+.6*rank)+level);
            aim+=dir*(217+n*9+106*rank)*(slow ? .5 : 1)*dt;
            if(aim>422||aim<58){aim=limit(aim,58,422);dir*=-1;}
          }else{
            const last=elapsed;elapsed+=dt;
            if(last<.72&&elapsed>=.72){
              if(hit){scored++;fx.burst(rim,215,gold,14);fx.say('空心入网！',rim,169);api.sound('good');}
              else {fx.say('再试一次',rim,169,coral);api.sound('bad');}
              status();
            }
            if(elapsed>=1.06){
              n++;status();ready=true;slow=!hit;
              if(scored>=goal||n>=balls){
                end(scored*20+(balls-n)*10,scored>=goal,'投了 '+n+' 球，命中 '+scored+' 球。');return;
              }
              rim=baskets[n];aim=dir===1?58:422;
            }
          }
        },
        draw(c){
          sky(c,'#839ed4','#ffd3a7');
          for(let j=0;j<3;j++)for(let i=0;i<12;i++){
            const y=284+j*37,x=43*i+(j%2?20:0);
            api.face(c,(i+j)%2,x,y+5*sin(i+t*4),34);
          }
          rect(c,0,369,480,271,'#edb176');
          for(let i=0;i<10;i++)rect(c,0,370+28*i,480,13,'#f9d79b75');
          oval(c,240,434,160,53,null,'#fff3d6',4);
          rect(c,rim-8,179,16,209,'#617aa5',6);
          rect(c,rim-97,79,194,125,'#eaf5fd',10,'#485781',5);
          rect(c,rim-48,136,96,61,'#fff',2,'#ed7568',5);
          for(let i=-2;i<=2;i++){
            path(c,[[rim+21*i,202],[rim+12*i,269]],null,'#fff',3);
          }
          for(let i=0;i<4;i++)oval(c,rim,214+17*i,40-i*5,6,null,'#fff',2);
          const a=min(1,elapsed/.72);
          if(!ready){
            const fall=max(0,elapsed-.72);
            const bx=240+(landing-240)*a+(hit?0:(landing<rim?-55:55))*fall;
            const by=431-229*a-780*a*(1-a)+fall*455;
            ball(c,bx,by,22-5*a);
          }
          oval(c,rim,202,46,8,null,'#bf473b',6);
          api.pet(c,'peach',166,439,119,ready?'idle':hit&&a===1?'happy':'attack',t);
          api.pet(c,'mint',355,442,108,slow?'attack':'happy',t);
          if(ready)ball(c,240,431,26);
          rect(c,35,512,410,70,'#fff8e9',26);
          rect(c,54,540,372,16,'#c3b6b2',8);
          rect(c,rim-range(),536,range()*2,24,'#62c899',10);
          dot(c,aim,548,13,'#ff914d','#8c5335',3);
          text(c,'圆点进入绿色区时点击投篮',240,608,18);
          skills(c,26,n%3===2?'精准手感':'精准 '+n%3+'/3',slow?'慢速瞄准':'场边指导',n%3===2,slow);
        }
      };
    });

  game('glide','飞越风车谷','动作','点按飞行',
    '从风车之间穿过，完成整条航线。碰到障碍或地面会掉体力，靠近顶部会自动回落。',
    '连续轻点上升，松开让风筝下降',true,
    [['风筝一二','乘风滑行','下降时限制最大速度'],['风车布布','顺风护盾','免受一次伤害，每过 4 道风车恢复']],
    (api,fx,hud,end,level,rank)=>{
      const px=115,goal=10+round(10*rank),spacing=294-50*rank;
      const sway=max(0,rank-.3)*21;
      let t=0,y=302,v=0,hp=3,shield=true,passed=0,immune=0,flap=0,last=302;
      const gates=[];
      function add(x){
        // Reflect turns near the edges to avoid long flat stretches or blind drops.
        const step=35+48*rank+api.random()*28;
        const up=last+step>416||last-step>=184&&api.random()<.5;
        last+=up?-step:step;
        gates.push({x,mid:last,base:last,gap:119-33*rank-min(12,passed*1.5),paid:false});
      }
      add(415);add(415+spacing);
      function status(){hud('体力 '+hp+'/3','风车 '+passed+'/'+goal,'得分 '+passed*15);}
      function jump(){v=-247;flap=.25;api.sound('tap');}
      function crash(){
        if(immune>0)return;
        immune=1.55-.6*rank;
        if(shield){shield=false;fx.say('顺风护盾',px,y-25);api.sound('good');}
        else{hp--;fx.say('−1',px,y-25,coral);api.sound('bad');}
        fx.burst(px,y,paper);status();
        if(hp<=0)end(15*passed,false,'穿过了 '+passed+' 道风车。');
      }
      function mill(c,x,y,flip){
        c.save();c.translate(x,y);if(flip)c.scale(1,-1);
        rect(c,-22,24,44,540,'#fff1d5',11,'#b26a4d',3);
        for(let j=0;j<5;j++)rect(c,-19,77+j*58,38,17,'#eca782',3);
        c.translate(0,36);c.rotate(t*2.7);
        for(let i=0;i<4;i++){
          path(c,[[0,0],[-5,-33],[10,-30],[4,-6]],i%2?'#ffe5ae':'#f07d74','#a15847',2);
          c.rotate(PI/2);
        }
        dot(c,0,0,9,gold,ink,2);c.restore();
      }
      status();
      return {
        down:jump,key(k){if(okKey(k))jump();},
        update(dt){
          t+=dt;immune-=dt;flap-=dt;
          if(t<.75&&v===0)return;
          v=min(247,v+731*dt);y+=v*dt;
          if(y<61){y=61;v=36;}
          if(y>557){y=557;v=-255;crash();if(!hp)return;}
          for(const a of gates){
            a.x-=dt*(137+passed*2+43*rank);
            a.mid=a.base+sin(t*1.6+a.base)*sway;
            if(abs(a.x-px)<45&&abs(y-a.mid)>a.gap-17){crash();if(!hp)return;}
            if(a.x<px-45&&!a.paid){
              a.paid=true;passed++;status();fx.burst(px,y,gold,5);api.sound('good');
              if(passed%4===0)shield=true;
              if(passed===goal){end(goal*15+hp*15,true,'一二和布布飞出风车谷啦！');return;}
            }
          }
          if(gates[0].x<-50){gates.shift();add(gates[gates.length-1].x+spacing);}
        },
        draw(c){
          fields(c,t);
          for(const a of gates){
            mill(c,a.x,a.mid-a.gap,true);mill(c,a.x,a.mid+a.gap,false);
            if(!a.paid)star(c,a.x,a.mid,12,gold,t);
          }
          for(let i=1;i<5;i++)oval(c,px-i*15,y+4*sin(t*6+i),9,3,'#fffc');
          if(shield||immune>0)dot(c,px,y,36,'#e0ffff42',shield?'#fff':'#f79881',3);
          api.pet(c,'mint',px-62,y+15+7*sin(t*5),43,immune>0?'attack':'idle',t);
          api.pet(c,'peach',px,y,65,flap>0?'happy':'idle',t);
          if(t<2.1)tag(c,'轻点振翅，穿过风车中间',240,478,254);
          skills(c,24,v>=244?'乘风滑行':'风筝待风',shield?'顺风护盾':'护盾 '+passed%4+'/4',v>=244,shield);
          rect(c,0,587,480,53,'#d3edac');meter(c,56,607,368,passed/goal,'#57ad82');
          api.face(c,0,53+369*passed/goal,611,30);
        }
      };
    });

  game('rail','矿车寻宝','动作','三轨变道',
    '乘矿车穿过全程，避开岩石并完成钻石目标。撞石三次就会翻车。',
    '点击目标轨道或左右滑动变道',true,
    [['矿工一二','矿镐开路','每收集 4 颗钻石获得一次碎石保护'],['钻石布布','宝石磁力','每第 3 排自动吸取相邻轨道的钻石']],
    (api,fx,hud,end,level,rank)=>{
      const length=18+round(12*rank),goal=ceil(length*(.47+.39*rank));
      let t=0,chosen=1,x=240,life=3,diamonds=0,dist=0,passed=0,pick=false,glow=0,anchor=0;
      const lane=i=>98+142*i;
      // Distribute a fixed quota of turns and narrow passages along this route.
      const turns=round((length-1)*(.48+.49*rank)),narrow=round(length*(.16+.68*rank));
      const offset=api.random();
      let best=0;
      const rows=Array.from({length},(_,i)=>{
        if(i&&floor(i*turns/(length-1)+offset)>floor((i-1)*turns/(length-1)+offset)){
          if(best===1)best=api.random()<.5?0:2;
          else best=api.random()<rank*.6?2-best:1;
        }
        const other=(best+1+(i%2))%3;
        const tight=floor((i+1)*narrow/length)>floor(i*narrow/length);
        return {best,blocked:tight?[other,3-other-best]:[other],pos:100-(244-52*rank)*i,magnet:i%3===2};
      });
      function status(){hud('耐久 '+life+'/3','钻石 '+diamonds+'/'+goal,'路程 '+passed+'/'+length);}
      function steer(n){
        const next=limit(n,0,2);if(chosen!==next)api.sound('tap');chosen=next;
      }
      status();
      return {
        down(a){anchor=a;steer(floor(a/160));},
        move(a){if(abs(a-anchor)>45){steer(chosen+Math.sign(a-anchor));anchor=a;}},
        key(k){if(k==='ArrowLeft'||k==='ArrowRight')steer(chosen+(k==='ArrowLeft'?-1:1));},
        update(dt){
          t+=dt;glow-=dt;
          dist+=(183+3*passed+87*rank)*dt;
          x+=limit(lane(chosen)-x,-1040*dt,1040*dt);
          const row=rows[passed];
          if(dist+row.pos<490)return;
          const at=limit(round((x-98)/142),0,2);
          passed++;
          if(row.blocked.includes(at)){
            if(pick){pick=false;fx.say('矿镐开路',x,416);}
            else{life--;glow=.6;fx.say('−1',x,416,coral);api.sound('bad');}
            fx.burst(x,486,'#ac8e89',10);
          }
          if(row.best===at||row.magnet&&abs(row.best-at)===1){
            diamonds++;
            if(diamonds%4===0)pick=true;
            fx.burst(x,476,'#5fe5f5');api.sound('good');
            fx.say(row.best===at?'+1':'磁力 +1',x,451,'#157daf');
          }
          status();
          if(!life||passed>=length){
            const won=life>0&&diamonds>=goal;
            end(diamonds*20+passed*3,won,!life?'矿车翻啦，带回 '+diamonds+' 颗钻石。':won?'宝石装满车，平安出矿！':'到站啦，还差 '+(goal-diamonds)+' 颗钻石。');
          }
        },
        draw(c){
          sky(c,'#50385c','#9e625a');
          for(let i=0;i<32;i++){
            const side=i%2?479:0,y=(i*59+dist*.6)%700-20;
            oval(c,side,y,31+13*sin(i),40,i%3?'#78546e':'#916976','#543248',3);
            if(i%5===0)gem(c,side===0?14:465,y,11);
          }
          for(let j=0;j<3;j++){
            const a=lane(j);
            rect(c,a-55,40,110,533,chosen===j?'#ffffda2e':'#53344755',11);
            for(let i=0;i<12;i++)rect(c,a-49,i*47+dist%47,98,13,'#b37d5c',3,'#563c35',2);
            for(const sign of [-1,1]){
              rect(c,a+sign*30-4,0,8,584,'#c8bec9',3,'#635465',2);
              rect(c,a+sign*30-3,0,3,584,'#fff7',1);
            }
          }
          for(let i=passed;i<rows.length;i++){
            const row=rows[i],y=row.pos+dist;if(y<-60)break;
            if(row.magnet)dot(c,lane(row.best),y,36+3*sin(t*6),'#9ff6fd59','#d0fdff',2);
            gem(c,lane(row.best),y,28);
            api.face(c,i%2,lane(row.best),y,26);
            for(const j of row.blocked){
              const a=lane(j);
              path(c,[[a-36,y+22],[a-31,y-14],[a-12,y-34],[a+22,y-27],[a+37,y+9],[a+23,y+24]],'#817688','#3a3547',4);
              path(c,[[a-31,y-12],[a-13,y-31],[a+21,y-24],[a+4,y-6]],'#a79cad');
              path(c,[[a-10,y-6],[a+9,y+13]],null,'#ffd8ba',5);path(c,[[a+9,y-6],[a-10,y+13]],null,'#ffd8ba',5);
            }
          }
          if(pick)dot(c,x,494,63,'#fafa9944',gold,3);
          for(const sign of [-1,1])dot(c,x+sign*32,546,14,'#45324d','#998393',4);
          api.pet(c,'peach',x-26,479,68,glow>0?'hurt':'idle',t);
          api.pet(c,'mint',x+26,479,62,'happy',t);
          path(c,[[x-57,495],[x+57,495],[x+42,539],[x-42,539]],glow>0?coral:'#edb875',ink,3);
          rect(c,x-58,495,116,10,'#ffc785',4,ink,2);gem(c,x,519,13);
          rect(c,0,572,480,68,'#483145');
          for(let i=0;i<3;i++){
            rect(c,lane(i)-56,583,112,44,chosen===i?'#fae6ad':'#806579',16);
            text(c,['左轨','中轨','右轨'][i],lane(i),605,17,chosen===i?ink:paper);
          }
          skills(c,23,pick?'矿镐就绪':'矿镐 '+diamonds%4+'/4',rows[passed]?.magnet?'磁力启动':'磁力 '+passed%3+'/3',pick,!!rows[passed]?.magnet);
        }
      };
    });

  game('orbit','星球跳跳跳','动作','星际跳跃',
    '沿着虚线跳向带光环的星球，抵达最后一站。失足三次会结束旅程。',
    '等虚线末端对准星球，点击起跳',true,
    [['火箭一二','推进修正','每第 3 跳将允许误差扩大到 65 像素'],['行星布布','引力回收','第一次失足时回收火箭，不扣体力']],
    (api,fx,hud,end,level,rank)=>{
      const goal=8+round(9*rank),drift=max(0,rank-.2)*46;
      const route=Array.from({length:goal+1},(_,i)=>level%2?127+api.random()*226:240+sin(i*2+level)*113);
      let t=0,life=3,guard=true,stage=0,attempts=0,dir=1,aim=78,x=240,target=route[0];
      let fly=0,travel=0,good=false,land=0;
      const fix=()=>attempts%3===2,range=()=>fix()?65:47-22*rank;
      function status(){hud('体力 '+life+'/3','抵达 '+stage+'/'+goal,'得分 '+stage*25);}
      function jump(){
        if(fly||travel)return;
        fly=.001;good=abs(aim-target)<=range();land=good?target:aim;
        api.sound('tap');
      }
      function planet(c,a,b,n,k=1){
        const f=['#7dd9dd','#fbb279','#ad94e1','#fc8daa'][n%4];
        c.save();c.translate(a,b);c.scale(k,k);
        oval(c,0,0,82,23,null,'#f9d6b788',6,-.19);
        dot(c,0,0,50,f,'#fff5dc',2);
        dot(c,18,13,14,'#76465f36');dot(c,-14,-8,10,'#fff3');dot(c,-29,17,6,'#7849692a');
        c.beginPath();c.ellipse(0,0,82,23,-.19,0,PI);paint(c,null,'#ffe6bd',6);
        api.face(c,n%2,0,-12,43);
        text(c,n===0?'起点':n+' 号',0,26,16,'#493451');c.restore();
      }
      const Y=a=>419-230*a-339*a*(1-a);
      status();
      return {
        down:jump,key(k){if(okKey(k))jump();},
        update(dt){
          t+=dt;
          if(travel){
            travel=max(0,travel-dt);
            if(!travel){
              x=target;target=route[stage];
              aim=dir>0?50:430;
            }
          }else if(fly){
            fly+=dt;
            if(fly>=.79){
              attempts++;fly=0;
              if(good){
                stage++;travel=.44;api.sound('good');fx.burst(target,174);fx.say('着陆成功',target,159);
              }else{
                if(guard){guard=false;fx.say('引力回收',land,201);}
                else{life--;fx.say('−1',land,201,coral);}
                api.sound('bad');aim=dir>0?50:430;
              }
              status();
              if(!life||stage===goal)end(stage*25+life*10,stage===goal,stage===goal?'成功抵达第 '+goal+' 颗星球！':'旅行了 '+stage+' 站。');
            }
          }else{
            target=route[stage]+sin(t*(1.5+.55*rank)+stage)*drift;
            aim+=dt*dir*(189+stage*8+112*rank);
            if(aim<50||aim>430){aim=limit(aim,50,430);dir*=-1;}
          }
        },
        draw(c){
          stars(c,t);
          const d=travel?230*(1-travel/.44):0;
          planet(c,x,494+d,stage-(travel?1:0));
          if(travel&&stage<goal)planet(c,route[stage],34+d,stage+1);
          planet(c,target,264+d,stage+(travel?0:1));
          let ax=x,ay=419;
          if(!fly&&!travel){
            rect(c,target-range(),179,range()*2,19,'#b8fa9a77',10,'#bdffab',2);
            for(let i=1;i<18;i++){
              const a=i/18;
              dot(c,x+(aim-x)*a,Y(a),3,'#fff9');
            }
            star(c,aim,189,13,abs(aim-target)<=range()?'#bffba5':gold,t*2);
          }else if(fly){
            const a=min(1,fly/.75);ax=x+(land-x)*a;ay=Y(a);
            star(c,ax,ay+36,13,gold,t*7);
          }else{ax=target;ay=189+d;}
          api.pet(c,'peach',ax,ay,74,fly?'attack':'idle',t);
          const mx=limit(ax+(ax<240?66:-66),35,445);
          api.pet(c,'mint',mx,ay+15+sin(t*5)*6,57,guard?'happy':'idle',t);
          skills(c,24,fix()?'推进修正':'推进 '+attempts%3+'/3',guard?'引力就绪':'引力已用',fix(),guard);
          tag(c,'星星变绿时点击起跳',240,595,220);
        }
      };
    });

  game('fish','深海钓鱼记','休闲','海湾垂钓',
    '在倒计时内钓够目标数量。选好位置放钩，钩到鱼后连续点击或按住收线，错过鱼可提前收回。',
    '点水面下钩，鱼上钩后按住收线',true,
    [['渔夫一二','快收线','连续钓到 2 条后，下一次收线提速一半'],['金鱼布布','鱼群呼唤','每 8 秒扩大鱼钩吸引范围 3 秒']],
    (api,fx,hud,end,level,rank)=>{
      const goal=6+round(6*rank),seconds=45-round(8*rank);
      let t=0,n=0,score=0,gx=239,gy=180,mode='ready',caught=null,pulling=false,chain=0,fast=false,rest=0;
      const school=Array.from({length:8},(_,i)=>({x:44+api.random()*390,y:287+i*38,
        v:((i+level)%2?-1:1)*(46+i*6+46*rank+api.random()*17),gold:(i+level)%3===2}));
      const magnet=()=>t%8<3;
      const hook=()=>magnet()?57-17*rank:31-12*rank;
      function status(){hud('收获 '+n+'/'+goal,'时间 '+ceil(max(0,seconds-t))+' 秒','得分 '+score);}
      function cast(a){
        if(mode==='ready'){
          gx=limit(a,27,453);gy=180;mode='cast';api.sound('tap');
        }else if(mode==='pull'){gy=max(179,gy-21);api.sound('tap');}
        else if(mode==='cast'){mode='return';chain=0;}
        pulling=true;
      }
      function fish(c,b,x,y){
        c.save();c.translate(x,y);if(b.v<0)c.scale(-1,1);
        const f=b.gold?'#ffb749':'#89e4c8';
        path(c,[[-14,0],[-34,-13],[-30,2],[-34,12]],f,'#275978',2);
        oval(c,0,0,24,14,f,'#275978',2);oval(c,-5,3,8,5,'#fff9',null,1,-.5);
        api.face(c,b.gold?1:0,8,0,25);
        if(b.gold)star(c,-11,-5,5,'#fff6cc',0,'#fff');
        c.restore();
      }
      status();
      return {
        down:cast,up(){pulling=false;},key(k){if(okKey(k)){cast(240);pulling=false;}},
        update(dt){
          t+=dt;
          for(const b of school){
            if(b===caught)continue;
            b.x+=b.v*dt*(1+.28*rank*sin(t*2+b.y));
            if(b.x<27||b.x>453){b.v*=-1;b.x=limit(b.x,27,453);}
          }
          if(mode==='landed'){
            rest-=dt;
            if(rest<=0)mode='ready';
          }else if(mode==='cast'){
            gy+=dt*197;
            for(const b of school){
              if(hypot(gx-b.x,gy-b.y)<hook()){
                caught=b;mode='pull';fast=chain>=2;api.sound('hit');
                fx.say('上钩！',gx,gy-21,'#25648a');break;
              }
            }
            if(gy>580&&mode==='cast'){mode='return';chain=0;}
          }else if(mode==='return'){
            gy-=dt*350;
            if(gy<=180){gy=180;mode='ready';}
          }else if(mode==='pull'){
            gy-=dt*(pulling||api.keys.has(' ')?226:25)*(fast?1.5:1);
            if(gy<=180){
              const bonus=caught.gold?30:15;
              score+=bonus;n++;chain=fast?0:chain+1;fast=false;
              fx.say('+'+bonus,gx,176);fx.burst(gx,180,gold);api.sound('good');
              const depth=caught.y;
              for(const b of school)if(b.y>depth)b.y-=38;
              caught.x=caught.v>0?28:452;caught.y=553;caught=null;gy=180;mode='landed';rest=.8;
            }
          }
          status();
          if(n===goal||t>=seconds)end(score,n===goal,n===goal?goal+' 条小鱼都上船啦！':'收获了 '+n+' 条鱼。');
        },
        draw(c){
          sky(c,'#8ad5ec','#ffe0a1');cloud(c,160,95,.87,'#fff9');dot(c,351,82,30,'#fff1ac');
          const g=c.createLinearGradient(0,173,0,640);
          g.addColorStop(0,'#60d3d4');g.addColorStop(1,'#164c83');
          rect(c,0,173,480,467,g);
          for(let i=0;i<16;i++){
            oval(c,i*33,177+3*sin(i+t*4),22,8,'#66d0d2');
            dot(c,(i*151+25)%480,570-(i*93+t*33)%365,3+i%6,null,'#fff6',1.5);
          }
          for(let i=0;i<16;i++){
            const a=i*33;
            path(c,[[a,650],[a+9*sin(t+i),604],[a-7*cos(t+i),564+i%4*11]],null,'#389c99',9);
          }
          const by=sin(t*2)*4;
          api.pet(c,'peach',193,111+by,87,caught?'attack':'idle',t);
          api.pet(c,'mint',286,114+by,82,magnet()?'happy':'idle',t);
          path(c,[[121,139+by],[359,139+by],[316,178+by],[161,178+by]],'#ffbf76','#965138',3);
          rect(c,123,138+by,234,10,'#ffdea6',5,'#965138',2);
          for(const b of school)if(b!==caught)fish(c,b,b.x,b.y);
          path(c,[[195,130+by],[gx,91]],null,'#75422d',5);
          path(c,[[gx,91],[gx,gy]],null,'#fff9',2);
          if(mode==='cast'&&magnet())dot(c,gx,gy,hook(),'#f9fbff15','#fff9',2);
          if(caught)fish(c,caught,gx,gy);
          else{c.beginPath();c.arc(gx-8,gy,8,0,PI);paint(c,null,'#fff',3);dot(c,gx,gy-4,6,coral,'#fff',2);}
          skills(c,22,fast?'快收线':chain===2?'加速就绪':'快收线 '+chain+'/2',magnet()?'鱼群呼唤':'呼唤 '+ceil(8-t%8)+' 秒',fast||chain===2,magnet());
          tag(c,{ready:'点击鱼前方的水面下钩',cast:'鱼钩下沉中，点击可收回',pull:'上钩啦！按住收线',return:'鱼钩返回中',landed:'收竿装鱼中…'}[mode],240,606,271);
        }
      };
    });

  game('whack','蘑菇敲敲乐','休闲','反应挑战',
    '在倒计时内敲够目标数量的好蘑菇。敲到紫色刺菇会扣掉 2 秒，金蘑菇算两朵。',
    '点击红蘑菇和金蘑菇，避开紫色刺菇',true,
    [['蘑菇一二','金菇培育','每第 5 朵好蘑菇变成双倍金菇'],['木槌布布','双重敲击','每连中 4 次，多敲一朵或奖励 1 朵']],
    (api,fx,hud,end,level,rank)=>{
      const goal=21+round(40*rank),seconds=30;
      const holes=Array.from({length:9},(_,i)=>({x:93+147*(i%3),y:240+132*floor(i/3),ttl:0}));
      let t=0,left=seconds,seq=0,score=0,combo=0,next=.44,swing=0,last=null;
      function status(){hud('采集 '+score+'/'+goal,'剩余 '+ceil(max(0,left))+' 秒','连中 '+combo);}
      function pop(h){
        h.ttl=0;score+=h.kind==='gold'?2:1;
        fx.burst(h.x,h.y-17,h.kind==='gold'?gold:coral,7);api.sound('good');
      }
      function whack(h){
        if(!h||h.ttl<=0){combo=0;status();return;}
        last=h;swing=.21;
        if(h.kind==='bad'){
          left-=2;combo=0;h.ttl=0;api.sound('bad');fx.say('−2 秒',h.x,h.y,coral);
        }else{
          const bonus=h.kind==='gold';pop(h);combo++;
          if(combo%4===0){
            const other=holes.find(a=>a.ttl>0&&a.kind!=='bad');
            if(other){pop(other);fx.say('双重敲击',other.x,other.y);}
            else{score++;fx.say('双重敲击 +1',h.x,h.y);}
          }else if(bonus)fx.say('金菇 +2',h.x,h.y);
        }
        status();check();
      }
      function check(){
        if(left<=0||score>=goal)end(score*10+max(0,left)*2,score>=goal,score>=goal?'蘑菇装满小篮子啦！':'收集到 '+score+' 朵蘑菇。');
      }
      function spawn(h,bad){
        h.ttl=bad?1.1:1.5-.52*rank-t*.011;h.max=h.ttl;
        h.kind=bad?'bad':++seq%5===0?'gold':'red';
      }
      spawn(holes[4],false);status();
      return {
        down(x,y){whack(holes.find(h=>abs(h.x-x)<63&&abs(h.y-12-y)<60));},
        key(k){if(/^[1-9]$/.test(k))whack(holes[+k-1]);},
        update(dt){
          t+=dt;left-=dt;swing-=dt;next-=dt;
          for(const h of holes)if(h.ttl>0){
            h.ttl-=dt;
            if(h.ttl<=0&&h.kind!=='bad')combo=0;
          }
          if(next<=0){
            next+=.74-.17*rank-t*.006;
            const start=floor(api.random()*9);
            const empty=holes.slice(start).concat(holes.slice(0,start)).filter(h=>h.ttl<=0);
            if(empty.length)spawn(empty[0],false);
            if(empty.length>1&&api.random()<.27+.53*rank)spawn(empty.at(-1),true);
          }
          status();check();
        },
        draw(c){
          fields(c,t);
          oval(c,240,504,651,359,'#c4e9a0');
          for(let i=0;i<21;i++)flower(c,14+(i*113)%461,193+(i*61)%421,4,i%2?'#fff':'#ffd8af');
          api.pet(c,'peach',81,99,89,seq%5===0?'happy':'idle',t);
          api.pet(c,'mint',399,99,87,swing>0?'attack':'idle',t);
          tag(c,'红菇 +1   金菇 +2',240,86,206);
          text(c,'小心紫菇扣 2 秒',240,129,17);
          for(const [i,h] of holes.entries()){
            const a=h.x,b=h.y;
            oval(c,a,b+24,59,22,'#97bc73');
            oval(c,a,b+19,54,18,'#724a3d','#e9c593',5);
            text(c,String(i+1),a,b+21,16,'#e4bb97');
            if(h.ttl<=0)continue;
            const bad=h.kind==='bad',cap=bad?'#9876c3':h.kind==='gold'?gold:'#fb7768';
            const k=min(1,.54+(h.max-h.ttl)*5,.54+h.ttl*5);
            c.save();c.translate(a,b+20);c.scale(k,k);
            rect(c,-25,-57,50,60,'#ffeac2',18,'#8c573b',2);
            api.face(c,h.kind==='gold'?1:0,0,-14,31);
            if(bad)for(let j=-1;j<=1;j++)path(c,[[j*21-10,-59],[j*26,-89+9*abs(j)],[j*21+9,-59]],'#673d83','#562e65',2);
            oval(c,0,-52,46,25,cap,ink,2);
            if(bad)text(c,'×',0,-51,35,paper);
            else if(h.kind==='gold')star(c,0,-52,17,paper);
            else for(let j=-1;j<=1;j++)dot(c,j*24,-57+8*abs(j),8,paper);
            c.restore();
            meter(c,a-37,b+47,74,h.ttl/h.max,bad?'#ac83ca':'#fb9274');
          }
          if(swing>0&&last){
            c.save();c.translate(last.x+10,last.y-22);c.rotate(-swing*3);
            rect(c,-6,-8,12,64,'#f3be75',5,ink,2);rect(c,-31,-21,62,33,'#ae7549',7,ink,3);c.restore();
          }
          skills(c,23,'金菇 '+seq%5+'/5','双击 '+combo%4+'/4',seq%5===4,combo%4===3);
          meter(c,48,600,384,left/seconds,'#f28d7c');
        }
      };
    });
})();
