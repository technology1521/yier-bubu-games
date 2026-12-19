/* Five self-contained arcade games. All coordinates are logical canvas pixels. */
(() => {
  'use strict';
  const TAU = 2 * Math.PI, {sin, cos, hypot, abs, floor, min, max, round} = Math;
  const limit = (n,a,b) => max(a,min(b,n));
  const palettes=[
    ['#aedecc','#eef5a7'],['#d0d5ff','#ffe3e9'],['#ffcfaa','#fff0cd'],
    ['#80d1d9','#b4eada'],['#d7ebff','#c6d7ec']
  ];
  function challenge(api){
    const stage=api.level,rank=(stage-1)/99,chapter=floor((stage-1)/10);
    return {rank,chapter,theme:palettes[chapter%5],
      rand:(a,b)=>a+api.random()*(b-a),choice:list=>list[floor(api.random()*list.length)]};
  }
  const ink = '#64413d', paper = '#fffbed', gold = '#ffce4a', coral = '#ed6d72';
  const jumps = [' ','Enter','ArrowUp','w','W'];
  const dirKeys = {ArrowRight:0,ArrowDown:1,ArrowLeft:2,ArrowUp:3,d:0,s:1,a:2,w:3};
  const dx = [1,0,-1,0], dy = [0,1,0,-1];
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
          const a=TAU*i/n, s=42+(i*53%88);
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

  // Two friends and a moving constellation. The countdown freezes during upgrades.
  window.register('meadow',api=>{
    const {rank,theme,rand}=challenge(api);
    const mode=min(3,floor(4*rank)),duration=45+round(20*rank);
    const formation=['散兵','飞行队','重甲队','双翼夹击'][mode];
    let serial=0;
    const fx=effects(), hud=report(api), p={x:240,y:320}, ally={x:192,y:350};
    let t=0, done=false, hp=6, immune=0, spawn=0, cd=0, buddyCd=1, kills=0;
    let level=1, xp=0, need=6, menu=false, pointer=null, mult=1, orbit=0, rate=.39;
    let mobs=[], shots=[], slots=[], stellar=5, ward=0;
    // Mark the landing spot first. Even at the last stage players get a full
    // second to move out, and the existing moon shield can absorb the hit.
    const warning=1.9-.9*rank,radius=40+26*rank;
    let meteor=null,nextFall=rank<.35?Infinity:18-9*rank;
    function damage(){
      if(immune>0)return;
      immune=1.35;
      if(!ward){
        ward=15;fx.burst(p.x,p.y,'#7de4eb',12);api.sound('good');
        fx.say('月盾格挡',p.x,p.y-29,'#317f92');
      }else{hp--;api.sound('bad');fx.say('−1',p.x,p.y-18,coral);}
    }
    function starburst(){
      stellar=5;
      for(let i=0;i<12;i++){
        const a=i*TAU/12+t;
        shots.push({x:p.x,y:p.y,vx:375*cos(a),vy:375*sin(a),nova:true,life:1.22});
      }
      fx.burst(p.x,p.y,'#ffce50',12); api.sound('good');
    }
    const powers=[
      ['流星齐射','多发射一颗星星',()=>mult++],
      ['星环护体','增加一颗环绕星',()=>orbit++],
      ['加速许愿','攻击间隔缩短 22%',()=>rate*=.78],
      ['布布抱抱','恢复 3 点体力',()=>hp=min(6,hp+3)]
    ];
    function addEnemy(){
      const edge=mode===3&&serial%3?(floor(serial/10)+2*(serial%2))%4:floor(rand(0,4));
      serial++;
      const progress=t/duration,elite=rank>=.5&&serial%round(48-26*rank)===0;
      const heavy=elite||progress>.29-.18*rank&&api.random()<.1+.13*rank;
      const fast=!heavy&&progress>.17-.12*rank&&api.random()<.14+.23*rank;
      const m={x:rand(12,468), y:rand(12,628), speed:((fast?94:heavy?37:50)+progress*50)*(1+.28*rank),
        r:elite?30:heavy?24:fast?12:16,hp:elite?7:heavy?4:progress>.7&&!fast?2:1, hue:heavy?'#a282d5':fast?'#fc996e':'#8795da',
        flash:0,phase:rand(0,6), lastOrb:-1};
      if(edge%2) m.y=edge===1?-24:664;
      else m.x=edge===0?-24:504;
      mobs.push(m);
    }
    for(let i=0;i<4;i++) addEnemy();
    function fire(q,n,friend){
      const sorted=mobs.filter(m=>m.hp>0).map(m=>({m,d:hypot(m.x-q.x,m.y-q.y)})).sort((a,b)=>a.d-b.d);
      if(!sorted.length) return;
      for(let i=0;i<n;i++){
        const m=sorted[i%sorted.length].m;
        const ang=Math.atan2(m.y-q.y,m.x-q.x)+floor(i/sorted.length)*.05;
        shots.push({x:q.x,y:q.y,vx:440*cos(ang),vy:440*sin(ang),friend,life:1.5});
      }
    }
    function hit(m){
      if(--m.hp>0){m.flash=.09;return;}
      xp++; kills++; fx.burst(m.x,m.y,m.hue,6);
      if(kills%4===1) api.sound('hit');
    }
    function status(){hud('体力 '+hp+'/6','击退 '+kills,'剩余 '+Math.ceil(max(0,duration-t))+' 秒');}
    function upgrade(i){
      if(!menu||slots[i]===undefined) return;
      const a=powers[slots[i]]; a[2](); menu=false; immune=.9; fx.say(a[0],p.x,p.y-30);
      status(); api.sound('good');
    }
    function ring(i){const a=t*3.2+TAU*i/orbit; return [p.x+71*cos(a),p.y+71*sin(a)];}
    status();
    return {
      down(x,y){
        if(menu){
          const n=floor((y-230)/85);
          if(x>=58&&x<=422&&n>=0&&n<3&&y-230-n*85<=74) upgrade(n);
        } else pointer={x,y};
      },
      move(x,y){if(pointer) pointer={x,y};},up(){pointer=null;},
      key(k){if(menu)upgrade(Number(k)-1);},
      update(dt){
        if(menu||done) return;
        t+=dt; immune-=dt; fx.tick(dt);
        ward=max(0,ward-dt);
        if((stellar-=dt)<=0)starburst();
        let u=0,v=0;
        for(const k of api.keys){
          const d=dirKeys[k]??dirKeys[k.toLowerCase()];
          if(d!=null){u+=dx[d];v+=dy[d];}
        }
        if(!u&&!v&&pointer){u=pointer.x-p.x;v=pointer.y-p.y;}
        const norm=hypot(u,v)||1, step=pointer&&!api.keys.size?min(norm,204*dt):204*dt;
        p.x=limit(p.x+step*u/norm,23,457); p.y=limit(p.y+step*v/norm,28,606);
        if(t>=nextFall){
          meteor={...p,ttl:warning};
          nextFall+=8-4.5*rank;
        }
        if(meteor&&(meteor.ttl-=dt)<=0){
          if(hypot(meteor.x-p.x,meteor.y-p.y)<radius)damage();
          fx.burst(meteor.x,meteor.y,coral,14);
          meteor=null;
        }
        ally.x+=dt*7*(limit(p.x-35+sin(t*2)*13,17,463)-ally.x);
        ally.y+=dt*7*(limit(p.y+33+cos(t*2)*9,17,617)-ally.y);
        if((spawn-=dt)<=0){
          spawn+=(.62-.45*t/duration)*(1-.25*rank);
          addEnemy();
          if(t>duration*(.68-.23*rank)&&api.random()<.19+.32*rank)addEnemy();
        }
        if((cd-=dt)<=0){cd+=rate; fire(p,mult,false);}
        if((buddyCd-=dt)<=0){buddyCd+=.94; fire(ally,1,true);}
        for(const b of shots){
          b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
          for(const m of mobs) if(m.hp>0&&hypot(b.x-m.x,b.y-m.y)<m.r+6){ hit(m);b.life=0;break; }
        }
        shots=shots.filter(b=>b.life>0&&b.x>-12&&b.x<492&&b.y>-12&&b.y<652);
        for(const m of mobs){
          if(m.hp<=0) continue;
          m.flash-=dt;
          const d=hypot(p.x-m.x,p.y-m.y)||1, ux=(p.x-m.x)/d, uy=(p.y-m.y)/d;
          m.x+=ux*m.speed*dt; m.y+=uy*m.speed*dt;
          for(let i=0;i<orbit&&t-m.lastOrb>.18;i++){
            const [x,y]=ring(i);
            if(hypot(m.x-x,m.y-y)<m.r+11){hit(m);m.lastOrb=t;}
          }
          if(m.hp>0&&d<m.r+13){
            damage();
            m.x-=ux*89;m.y-=uy*89;
          }
        }
        mobs=mobs.filter(m=>m.hp>0);status();
        if(hp<=0||t>=duration){
          done=true;api.end(10*kills+floor(t)*2,hp>0,hp>0?'一二和布布守住了星星草地！':'坚持了 '+floor(t)+' 秒，击退 '+kills+' 只小怪。');
        }else if(xp>=need){
          xp-=need;need+=4;level++;menu=true;pointer=null;
          slots=[0,1,hp<=3?3:2];api.sound('good');
        }
      },
      draw(c){
        sky(c,...theme);
        c.beginPath(); c.moveTo(-40,120); c.bezierCurveTo(700,200,-180,460,530,540);
        paint(c,null,'#f3e8b578',90);
        for(let i=0;i<84;i++){
          const x=(i*137+26)%480, y=(i*71+23)%640;
          if(i%5) path(c,[[x-3,y-5],[x,y],[x+3,y-6]],null,'#83bb855e',2);
          else flower(c,x,y,3.5,i%2?'#fffdeb':'#ffa7a3');
        }
        if(pointer){
          dot(c,pointer.x,pointer.y,21,'#fff5','#fffe',2);
          dot(c,pointer.x,pointer.y,7,'#fff');
        }
        if(meteor){
          const {x,y,ttl}=meteor;
          dot(c,x,y,radius,'#ff665b47','#c84048',3);
          dot(c,x,y,radius*ttl/warning,null,'#fff',3);
          star(c,x,y-ttl/warning*100,17,coral,t*5,ink);
          tag(c,'躲开红圈！',limit(x,66,414),y<130?y+radius+23:y-radius-23,120,30);
        }
        for(const m of mobs){
          const x=m.x,y=m.y+2*sin(t*5+m.phase),r=m.r,f=m.flash>0?'#fff':m.hue;
          oval(c,x,y+r*.86,r*.84,4,'#51776935');
          for(let i of [-1,1]) oval(c,x+i*r*.56,y-r*.65,r*.29,r*.58,f,'#534576',1.8,i*.45);
          oval(c,x,y,r,r*.92,f,'#534576',2); api.face(c,r>16?1:0,x,y,r*1.54);
          oval(c,x-r*.37,y-r*.51,r*.24,r*.12,'#fff8',null,1,-.4);
        }
        for(const b of shots){
          path(c,[[b.x-b.vx*.046,b.y-b.vy*.046],[b.x,b.y]],null,'#fff9',6);
          star(c,b.x,b.y,b.nova?14:9,b.friend?'#ff9da5':gold,t*8);
        }
        if(orbit)dot(c,p.x,p.y,71,null,'#fff8',2);
        for(let i=0;i<orbit;i++)star(c,...ring(i),14,gold,t*4);
        oval(c,p.x,p.y+18,25,7,'#41593930');
        if(ward===0||ward>13.65){
          dot(c,p.x,p.y,33,'#befbff32','#fff',3);
          dot(c,p.x,p.y,31,null,'#67bece',2);
          c.beginPath();c.arc(p.x+23,p.y-22,9,.9,5.35);paint(c,null,'#ffcd50',5);
        }else if(immune>0)dot(c,p.x,p.y,31,'#fff6',immune>.96?coral:'#fff',3);
        api.pet(c,'mint',ally.x,ally.y,38,buddyCd>.75?'attack':'idle',t);
        api.pet(c,'peach',p.x,p.y,54,immune>1&&ward<13.65?'hurt':cd>rate-.11?'attack':'idle',t);
        if(!menu)skills(c,p.y>538?19:588,stellar>4.35?'星爆齐射':'星爆 '+Math.ceil(stellar)+' 秒',
          ward>14?'月盾格挡':ward?'月盾 '+Math.ceil(ward)+' 秒':'月盾就绪',stellar>4.35,!ward||ward>14);
        fx.draw(c);
        rect(c,15,611,450,21,'#425c50aa',10);
        if(xp>0)rect(c,18,614,444*min(1,xp/need),15,gold,8);
        text(c,'Lv.'+level+'    '+xp+' / '+need,240,622,14,'#fff');
        if(t<3&&!pointer&&!menu)tag(c,formation+' · 拖动走位，坚持 '+duration+' 秒',240,461,288);
        if(menu){
          rect(c,0,0,480,640,'#1d2d4269'); rect(c,36,134,408,374,paper,29,'#fff',4);
          text(c,'升到 '+level+' 级啦！',240,172,26); text(c,'选择一项能力',240,204,16,'#9b6352');
          slots.forEach((id,i)=>{
            const y=230+85*i, f=['#ffe6a6','#cceddf','#ffd2d6'][i];
            rect(c,58,y,364,74,f,17); star(c,96,y+37,24,'#fff6de',i*.3);
            text(c,i+1,96,y+38,15);text(c,powers[id][0],252,y+23,19); text(c,powers[id][1],252,y+50,16);
          });
        }
      }
    };
  });

  // A double jump, a buffered landing jump and a forgiving inner hitbox.
  window.register('dash',api=>{
    const {rank,chapter,theme,rand}=challenge(api);
    const fx=effects(), hud=report(api), ground=452, px=104;
    const target=450+round(550*rank);
    let obstacleNumber=0;
    let t=0,dist=0,y=ground,v=0,hops=0,hp=3,immune=0,stars=0,done=false;
    let obstacles=[], treats=[], next=485, buffer=0;
    let flight=0, rescue=true, charge=0, saving=0;
    function status(){hud('体力 '+hp+'/3','星星 '+stars,floor(dist/16)+' / '+target+' 米');}
    function jump(){
      if(done)return;
      if(hops<2){
        v=hops?-510:-610;hops++;buffer=0;
        if(hops===2)flight=.65;
        fx.burst(px-10,y,'#fff',6);api.sound('tap');
      } else if(v>0)buffer=.12;
    }
    function populate(){
      obstacleNumber++;
      const pair=obstacleNumber>3&&api.random()<.12+.55*rank;
      const h=round(rand(35,53)+24*rank);
      const lift=rank>.25&&obstacleNumber%3===0;
      obstacles.push({x:next,h,w:40,side:obstacleNumber%2});
      if(pair)obstacles.push({x:next+51,h:38+22*rank,w:40,side:1-obstacleNumber%2});
      for(let i=-1;i<=1;i++) treats.push({x:next+48*i+(pair?24:0), y:ground-(lift?186:125)+23*abs(i)});
      // Allow a full jump (~0.79 s) and a landing before the next set.
      next+=rand(358,462)-26*rank+(pair?64:0);
    }
    status();populate();
    return {
      down:jump,key(k){if(jumps.includes(k))jump();},
      update(dt){
        if(done)return;
        t+=dt;immune-=dt;buffer-=dt;fx.tick(dt);flight-=dt;saving-=dt;
        const step=(222+rank*76+dist/(target*16)*80)*dt;
        dist=min(target*16,dist+step); next-=step;
        v+=1550*dt; y+=v*dt;
        if(y>=ground){
          if(v>250)fx.burst(px,ground,'#fff',4);
          y=ground;v=0;hops=0;if(buffer>0)jump();
        }
        for(const o of obstacles){
          o.x-=step;
          if(immune<=0&&abs(o.x-px)<o.w*.5+13&&y>ground-o.h+8){
            immune=1.45;
            if(rescue){
              rescue=false;charge=0;saving=1.45;api.sound('good');
              fx.say('救援成功',px,y-70,'#387b91');fx.burst(px,y-15,'#86e9dc');
            }else{hp--;api.sound('bad');fx.say('−1',px,y-66,coral);fx.burst(px,y-15,coral);}
          }
        }
        obstacles=obstacles.filter(o=>o.x>-60);
        treats=treats.filter(b=>{
          b.x-=step;
          const range=hypot(b.x-px,b.y-y+24);
          if(flight>0&&range<172){
            b.x+=(px-b.x)*min(1,dt*12); b.y+=(y-24-b.y)*min(1,dt*12);
          }
          if(range<34){
            stars++;if(!rescue&&++charge>=12)rescue=true;
            fx.burst(b.x,b.y,gold,4);api.sound('good');return false;
          }
          return b.x>-40;
        });
        if(next<545)populate();status();
        if(hp<=0||dist===target*16){
          done=true;api.end(floor(dist/16)+stars*10,hp>0,hp>0?'跑完了云朵赛道，收集到 '+stars+' 颗星星！':'跑过了 '+floor(dist/16)+' 米，下次试试空中再跳一次。');
        }
      },
      draw(c){
        sky(c,...theme);
        dot(c,376,105,61,'#fff4');dot(c,376,105,46,'#fff4b1');api.face(c,chapter%2,376,105,65);
        for(let i=0;i<10;i++){
          const x=((i*207+650-dist*.12)%720+720)%720-115;
          cloud(c,x,87+i*29,.52+.21*(i%4),'#ffffff97');
        }
        for(let i=0;i<3;i++){
          for(let j=0;j<8;j++){
            const x=j*100-(dist*(.12+.1*i))%100;
            oval(c,x,480+i*24,82,135+24*cos((x+dist*(.12+.1*i))*.01+i),['#a4d7d9','#92c8cd','#8bbed5'][i]);
          }
        }
        rect(c,0,ground,480,640-ground,'#e4f4fb');
        for(let i=0;i<12;i++){
          const x=i*54-dist%54;
          dot(c,x,ground+29,34,'#c1e0f3');dot(c,x,ground+20,29,'#fff');
          oval(c,x,ground+132+17*sin((x+dist)*.024),28,12,'#fff8');
        }
        rect(c,0,ground-3,480,24,'#fff',5);
        for(const b of treats)star(c,b.x,b.y+3*sin(t*5+b.x/45),14,gold,t*2);
        for(const o of obstacles){
          const y0=ground-o.h;
          oval(c,o.x,ground,23,5,'#53678024');
          rect(c,o.x-20,y0+3,40,o.h-3,'#8d79bd',15,'#574675',2);
          for(let i of [-1,1])path(c,[[o.x+10*i,y0+8],[o.x+17*i,y0-5],[o.x+19*i,y0+11]],'#8d79bd','#574675',2);
          api.face(c,o.side,o.x,y0+o.h*.54,29);
          oval(c,o.x-7,y0+10,5,2,'#fffa');
        }
        oval(c,px,ground,26-(ground-y)*.075,6,'#5486a745');
        const flyY=y-69+sin(t*7)*5;
        path(c,[[px-54,flyY-4],[px-54,flyY-47]],null,'#96735a',1.6);
        oval(c,px-54,flyY-49,16,19,'#ff939c','#b7585c',2);
        oval(c,px-60,flyY-56,4,6,'#fffb');
        if(flight>0){
          for(let i=-1;i<=1;i++)path(c,[[px-60,y-24+i*9],[px,y-24+i*9]],null,'#fff9',5);
          star(c,px-36,y-12,9,gold,t*4);
        }
        if(saving>0)dot(c,px,y-26,37,'#affef45c','#fff',3);
        api.pet(c,'mint',px-54,flyY,42,saving>0?'attack':'happy',t);
        c.save();
        c.translate(px,y-27+(hops?0:3*sin(t*19)));
        c.rotate(hops?limit(v/3300,-.2,.18):.07*sin(t*17));
        if(immune>0&&sin(t*26)>0)c.globalAlpha=.52;
        api.pet(c,'peach',0,0,65,immune>1&&saving<=0?'hurt':hops?'happy':'idle',t);c.restore();
        skills(c,596,flight>0?'飞行吸星中':'二段跳吸星',
          saving>0?'救援成功':rescue?'救援就绪':'救援充能 '+charge+'/12',flight>0,rescue||saving>0);
        fx.draw(c);
        tag(c,'点击跳跃，空中可再跳一次',240,542,253);
        rect(c,52,58,376,12,'#fff9',6);
        if(dist>0)rect(c,52,58,376*dist/(target*16),12,'#f58993',6);
        star(c,52+376*dist/(target*16),64,15);
      }
    };
  });

  // Hexagonal grid. Shot and preview share the same swept path and wall bounces.
  window.register('bubble',api=>{
    const {rank,theme,choice}=challenge(api);
    const fx=effects(),hud=report(api), hues=['#ed6e89','#5dbaec','#f6bb45','#67c49b','#a284dc'];
    const shades=['#b44967','#3476b8','#c48227','#328c72','#7251ad'];
    const R=21, sx=240,sy=554, edge=20, limitY=491, rows=new Map();
    const hash=(r,j)=>r*16+j;
    let t=0,done=false,ox=0,used=0,score=0,pops=0,miss=0,angle=0,shot=null,aiming=false,chain=0;
    let tide=3, saved=0, diving=0;
    const colors=()=>Array.from(new Set(Array.from(rows.values(),a=>a.id)));
    const pos=(r,j)=>({r,j,x:42+22*(r%2)+44*j,y:30+38*r+ox});
    const valid=(r,j)=>r>=0&&j>=0&&j<10-r%2;
    function adjacent(b){
      const k=b.j-1+b.r%2, cells=[];
      for(const [r,j] of [[b.r,b.j-1],[b.r,b.j+1],[b.r-1,k],[b.r-1,k+1],[b.r+1,k],[b.r+1,k+1]])
        if(valid(r,j))cells.push(pos(r,j));
      return cells;
    }
    function group(start,same){
      const seen=new Set(), queue=[...start];
      while(queue.length){
        const b=queue.pop(), key=hash(b.r,b.j);
        if(seen.has(key))continue;
        seen.add(key);
        for(const n of adjacent(b)){
          const e=rows.get(hash(n.r,n.j));
          if(e&&(!same||b.id===e.id))queue.push(e);
        }
      }
      return seen;
    }
    const palette=[0,1,2,3,4].slice(0,3+Number(rank>=.23)+Number(rank>=.58));
    const allowance=6-round(2*rank),sink=28+15*rank;
    // Fill a fixed number of cells. Leave a straight shot at the bottom pair
    // even when the next row would otherwise start with a lone bubble.
    let remaining=34+round(42*rank),depth=0;
    while(remaining){
      const r=depth++,width=10-r%2;
      const count=remaining===width+1?width-1:min(width,remaining);
      const start=max(0,min(width-count,4-floor((count-2)*api.random())));
      let id;
      for(let j=start;j<start+count;j++){
        if(j===start||j%2===0)id=choice(palette);
        rows.set(hash(r,j),{...pos(r,j),id});
      }
      remaining-=count;
    }
    let current=rows.get(hash(depth-1,4)).id, next=choice(colors());
    function status(){hud('剩余 '+rows.size,'得分 '+score,'下压前 '+(allowance-miss)+' 失误');}
    function lose(){
      done=true;api.end(score,false,'泡泡碰到警戒线了，共消除 '+pops+' 个。');
    }
    function settle(b,hit){
      const open=(hit?adjacent(hit):Array.from({length:10},(_,j)=>pos(0,j))).filter(n=>!rows.has(hash(n.r,n.j)));
      const distance=n=>hypot(n.x-b.x,n.y-b.y);
      const spot=open.sort((a,d)=>distance(a)-distance(d))[0];
      shot=null;
      if(!spot||distance(spot)>58){lose();return;}
      // A diving shot matches the first bubble it touches, even after a bank.
      if(b.dive&&hit){b.id=hit.id;diving=1.2;fx.burst(spot.x,spot.y,'#96eaf7',6);}
      const item={...spot,id:b.id}; rows.set(hash(item.r,item.j),item);
      const linked=group([item],true);
      if(linked.size>=3){
        chain++;tide=min(3,tide+1);
        const pop=(k,fall)=>{
          const n=rows.get(k);fx.burst(n.x,n.y,hues[n.id],5);rows.delete(k);pops++;
          score+=(fall?20:10)*min(3,chain);
        };
        for(const k of linked)pop(k,false);
        const held=group([...rows.values()].filter(a=>a.r===0),false);
        let fallen=0;
        for(const k of rows.keys())if(!held.has(k)){pop(k,true);fallen++;}
        api.sound('good');
        fx.say(fallen?'掉落 '+fallen+' 个！':chain>1?chain+' 连消！':'+'+linked.size*10,spot.x,spot.y);
      }else{
        chain=0;api.sound('hit');
        if(tide===3){tide=0;saved=1.2;api.sound('good');}
        else if(++miss===allowance){
          miss=0;ox+=sink;
          for(const a of rows.values())a.y+=sink;
          fx.say('泡泡下降啦',240,467,coral);
        }
      }
      status();
      if(!rows.size){done=true;api.end(score,true,'清空所有泡泡，只用了 '+used+' 发！');return;}
      if([...rows.values()].some(a=>a.y+R>=limitY)){lose();return;}
      const ids=colors();
      current=ids.includes(next)?next:choice(ids); next=choice(ids);
    }
    function ball(c,x,y,id,r=R){
      const k=.53*r/R;
      dot(c,x,y,r,hues[id],shades[id],2);
      oval(c,x,y+r*.67,r*.56,r*.16,'#fff4');
      oval(c,x-r*.38,y-r*.5,r*.28,r*.14,'#fffc',null,1,-.56);
      api.face(c,id%2,x,y-r*.07,r*1.3);
      x+=r*.54;y+=r*.52;
      dot(c,x,y,r*.337,shades[id],paper,1);
      if(id===0){
        dot(c,x-4*k,y-1*k,4.5*k,'#fff');dot(c,x+4*k,y-1*k,4.5*k,'#fff');
        path(c,[[x-8*k,y],[x+8*k,y],[x,y+8*k]],'#fff');
      } else if(id===1)dot(c,x,y,6*k,null,'#fff',3*k);
      else if(id===2)star(c,x,y,10*k,'#fff',0,'#fff');
      else if(id===3)path(c,[[x,y-8*k],[x+7*k,y],[x,y+8*k],[x-7*k,y]],'#fff');
      else {rect(c,x-8*k,y-2*k,16*k,4*k,'#fff',2);rect(c,x-2*k,y-8*k,4*k,16*k,'#fff',2);}
    }
    function launch(){return {x:sx,y:sy,u:sin(angle),v:-cos(angle),id:current,dive:used%4===3};}
    function advance(b,travel){
      const left=edge+R,right=480-left;
      while(travel>0){
        const step=min(5,travel);travel-=step;b.x+=step*b.u; b.y+=step*b.v;
        if(b.x<left){b.u=-b.u;b.x=2*left-b.x;}
        if(b.x>right){b.u=-b.u;b.x=2*right-b.x;}
        for(const a of rows.values()) if((b.x-a.x)**2+(b.y-a.y)**2<=42**2)return a;
        if(b.y<=30+ox)return null;
      }
      return undefined;
    }
    function aim(x,y){
      angle=limit(Math.atan2(x-sx,max(20,sy-y)),-1.17,1.17);
    }
    function shoot(){
      if(done||shot)return;
      shot=launch();used++;aiming=false;api.sound('tap');
    }
    function swap(){if(!shot){[current,next]=[next,current];api.sound('tap');}}
    status();
    return {
      down(x,y){
        if(shot||done)return;
        if(hypot(x-354,y-556)<43){swap();return;}
        aiming=true;aim(x,y);
      },
      move(x,y){if(aiming)aim(x,y);},
      up(x,y){if(aiming){if(Number.isFinite(x)&&Number.isFinite(y))aim(x,y);shoot();}},
      key(k){
        if(k==='ArrowLeft'||k==='ArrowRight')angle=limit(angle+(k==='ArrowRight' ? .045 : -.045),-1.17,1.17);
        else if(k==='x'||k==='X')swap();else if(jumps.includes(k))shoot();
      },
      update(dt){
        if(done)return;t+=dt;fx.tick(dt);saved-=dt;diving-=dt;
        if(shot){const hit=advance(shot,dt*840);if(hit!==undefined)settle(shot,hit);}
      },
      draw(c){
        sky(c,...theme);
        for(let i=0;i<21;i++)dot(c,(i*139+15)%480,((i*89+600-t*8)%640+640)%640,6+i%4*4,'#fff2','#fff6',1.8);
        rect(c,18,0,444,limitY,'#ffffff38',18,'#ffffff90',3);
        rect(c,20,0,440,ox+8,'#9e91ca',5);
        for(let i=24;i<451;i+=22)rect(c,i,limitY,13,3,'#c16a85',2);
        for(const b of rows.values())ball(c,b.x,b.y,b.id);
        if(!shot&&!done){
          const a=launch();
          for(let i=0;i<93;i++){
            const hit=advance(a,16);
            if(hit!==undefined){
              if(a.dive&&hit)ball(c,a.x,a.y,hit.id,15);
              else dot(c,a.x,a.y,20,'#fff5',shades[current],2);
              break;
            }
            dot(c,a.x,a.y,aiming?3.5:2.8,'#fff',shades[current],1);
          }
        }
        if(shot)ball(c,shot.x,shot.y,shot.id);
        const magic=shot?shot.dive:used%4===3;
        if(magic&&shot)dot(c,shot.x,shot.y,24,null,'#fffecc',3);
        oval(c,sx,590,63,10,'#684d8326');
        rect(c,199,559,82,29,'#ad80bd',13,'#72497e',3);
        dot(c,sx,sy,33,'#fff3cd','#a67493',3);
        if(!shot)ball(c,sx,sy,current,24);
        if(magic&&!shot)for(let i=0;i<5;i++)star(c,sx+29*sin(t*3+i*TAU/5),sy+29*cos(t*3+i*TAU/5),6);
        api.pet(c,'peach',134,553,74,shot?'attack':'idle',t);
        api.pet(c,'mint',422,556,62,chain?'happy':'idle',t);
        rect(c,316,516,75,81,paper,22,'#fff',2);
        ball(c,354,543,next,17); text(c,'换色',354,578,15);
        if(!used)text(c,'拖动瞄准，松开发射  ·  三个同色就能消除',240,618,16);
        else skills(c,618,magic?'潜水弹随色':diving>0?'潜水变色成功':'变色弹 '+(used%4)+'/4',
          saved>0?'抵消失误':tide===3?'救生圈就绪':'救生圈 '+tide+'/3',magic||diving>0,saved>0||tide===3);
        fx.draw(c);
      }
    };
  });

  // Fifteen by sixteen picnic mat. Buffered turns prevent accidental reversals.
  window.register('snake',api=>{
    const {rank,choice,theme}=challenge(api);
    const cols=15, height=16, tile=30, boardY=44, fx=effects(),hud=report(api);
    const target=12+round(15*rank);
    // Short separated hedges always leave an open starting lane and space to turn.
    const fences=[];
    const hedge=(x,y,vertical)=>{for(let i=0;i<3;i++)fences.push({x:x+(!vertical?i:0),y:y+(vertical?i:0)});};
    const corners=[[3,2],[9,2],[3,11],[9,11]];
    const hedgeCount=round(6*rank);
    for(let i=0;i<min(4,hedgeCount);i++){
      const [x,y]=corners.splice(floor(api.random()*corners.length),1)[0];
      hedge(x+floor(api.random()*2),y,api.random()>.5);
    }
    if(hedgeCount>=5)hedge(6,5,false);
    if(hedgeCount>=6)hedge(6,10,false);
    const wall=(x,y)=>fences.some(b=>x===b.x&&y===b.y);
    const X=x=>30+tile*x,Y=y=>boardY+15+tile*y;
    let body=[{x:6,y:7},{x:5,y:7},{x:4,y:7},{x:3,y:7}],dir=0,queue=[];
    let snack={x:10,y:7}, bonus=null, count=0,score=0, t=0,acc=0,done=false,started=false,anchor=null;
    let tunnel=true, crossing=0, chill=0;
    function status(){hud('点心 '+count+'/'+target,'得分 '+score,'速度 '+(1+floor(count/3)));}
    function vacant(){
      const cells=[];
      for(let y=0;y<height;y++)for(let x=0;x<cols;x++)
        if(!wall(x,y)&&!body.some(b=>b.x===x&&b.y===y)&&!(bonus&&bonus.x===x&&bonus.y===y)&&!(snack.x===x&&snack.y===y))cells.push({x,y});
      return choice(cells);
    }
    function turn(n){
      if(n==null||done)return;
      const latest=queue.length?queue[queue.length-1]:dir;
      if((latest+2)%4===n)return;
      if(n!==latest&&queue.length<2)queue.push(n);
      started=true;
    }
    function tick(){
      if(queue.length)dir=queue.shift();
      let x=body[0].x+dx[dir],y=body[0].y+dy[dir];
      if(tunnel&&(x<0||x>=cols||y<0||y>=height)){
        tunnel=false;crossing=1;
        fx.burst(X(body[0].x),Y(body[0].y),'#78bc6d',6);
        x=(x+cols)%cols;y=(y+height)%height;
        fx.burst(X(x),Y(y),'#78bc6d',6);api.sound('good');
      }
      const eat=x===snack.x&&y===snack.y;
      if(x<0||x>=cols||y<0||y>=height||wall(x,y)||body.slice(0,eat?body.length:-1).some(b=>b.x===x&&b.y===y)){
        done=true;api.end(score,false,'一共吃到 '+count+' 份点心，记得提前转弯哦。');return;
      }
      body.unshift({x,y});
      if(eat){
        count++; score+=10;fx.burst(X(x),Y(y),'#ed899b');api.sound('good');
        if(count===target){status();done=true;api.end(score,true,'一二和布布收集齐了 '+target+' 份点心！');return;}
        if(count%4===0)tunnel=true;
        snack=vacant();
        if(count%3===0){bonus={...vacant(),ttl:6};chill=4;}
      }else body.pop();
      if(bonus&&bonus.x===x&&bonus.y===y){
        bonus=null;score+=25;fx.burst(X(x),Y(y));fx.say('+25',X(x),Y(y));api.sound('good');
      }
      status();
    }
    function swipe(x,y){
      if(!anchor)return;
      const u=x-anchor.x,v=y-anchor.y;
      if(max(abs(u),abs(v))>=14){
        turn(abs(u)>abs(v)?(u>0?0:2):(v>0?1:3));anchor={x,y,slid:true};
      }
    }
    const controls=[2,3,1,0];
    status();
    return {
      key(k){turn(dirKeys[k]??dirKeys[k.toLowerCase()]);},
      down(x,y){
        if(y>=540&&x>=44&&x<436){turn(controls[floor((x-44)/98)]);return;}
        anchor={x,y,slid:false};
      },
      move:swipe,
      up(x,y){
        if(!anchor)return;
        if(Number.isFinite(x)&&Number.isFinite(y))swipe(x,y);
        if(!anchor.slid){
          const u=anchor.x-X(body[0].x),v=anchor.y-Y(body[0].y);
          turn(abs(u)+abs(v)<12?dir:abs(u)>abs(v)?(u>0?0:2):(v>0?1:3));
        }
        anchor=null;
      },
      update(dt){
        if(done)return;
        t+=dt;fx.tick(dt);
        if(!started)return;
        crossing-=dt;chill-=dt;
        if(bonus&&(bonus.ttl-=dt)<=0)bonus=null;
        acc+=dt*(chill>0 ? .72:1);const pace=.213-.067*rank-.005*floor(count/3);
        if(acc>=pace){acc-=pace;tick();}
      },
      draw(c){
        sky(c,...theme);
        rect(c,10,boardY-5,460,490,'#fffbee',16,'#d5986b',2);
        for(let j=0;j<height;j++)for(let i=0;i<cols;i++){
          rect(c,X(i)-14.6,Y(j)-14.6,29,29,(i+j)%2?'#d8edc6':'#c9e7be',4);
          if((i*83+j*37)%27===1)flower(c,X(i),Y(j),3,'#fff8');
        }
        for(const b of fences){
          rect(c,X(b.x)-14,Y(b.y)-14,28,28,'#926952',8,'#724935',2);
          rect(c,X(b.x)-13,Y(b.y)-14,26,20,'#5c9e71',8,'#396745',1.5);
          flower(c,X(b.x),Y(b.y)-4,4,'#ffedaf');
        }
        for(let i=1;i<body.length;i++){
          const a=body[i-1],b=body[i];
          if(abs(a.x-b.x)+abs(a.y-b.y)>1)continue;
          path(c,[[X(a.x),Y(a.y)],[X(b.x),Y(b.y)]],null,'#b66c4e',21);
          path(c,[[X(a.x),Y(a.y)],[X(b.x),Y(b.y)]],null,'#f8b370',16);
        }
        body.slice(1,-1).forEach((b,i)=>{
          dot(c,X(b.x),Y(b.y),12,i%2?'#ffe5ae':'#ffc888','#af6143',1.6);
          api.face(c,i%2,X(b.x),Y(b.y),20);
        });
        const tail=body[body.length-1],h=body[0];
        api.pet(c,'mint',X(tail.x),Y(tail.y),35,'happy',t);
        api.pet(c,'peach',X(h.x),Y(h.y),38,done?'hurt':'idle',t);
        const x=X(snack.x),y=Y(snack.y)+1.8*sin(t*5);
        oval(c,x,y+9,12,4,'#688a5933');dot(c,x,y,12,'#ef7584','#a74a52',1.8);
        dot(c,x,y,4.5,'#dcf2c9','#ad494f',1.4);
        for(let i=0;i<5;i++)oval(c,x+8*cos(i*1.26),y+8*sin(i*1.26),2.2,1,'#fff5c9',null,1,i);
        if(bonus)star(c,X(bonus.x),Y(bonus.y),14,gold,t*2);
        if(chill>0)rect(c,10,boardY-5,460,490,null,16,'#42bcb6',4);
        skills(c,21,crossing>0?'破土穿墙':tunnel?'穿墙就绪':'穿墙 '+count%4+'/4',
          chill>0?'冰瓜减速 '+Math.ceil(chill)+' 秒':bonus?'星星剩 '+Math.ceil(bonus.ttl)+' 秒':'冰瓜 '+count%3+'/3',
          crossing>0||tunnel,chill>0);
        if(!started)tag(c,fences.length?'轻扫出发，绕开花篱和队尾':'轻扫屏幕或点击方向键出发',240,367,255);
        controls.forEach((d,i)=>{
          const x=93+98*i,y=582,active=started&&dir===d;
          rect(c,x-42,y-32,84,70,'#b67755',18);
          rect(c,x-42,y-34+(active?4:0),84,68,active?'#f8ac80':paper,18,'#b67755',2);
          c.save();c.translate(x,y+(active?4:0));c.rotate(d*Math.PI/2);
          path(c,[[-15,0],[14,0]],null,ink,5);path(c,[[3,-12],[15,0],[3,12]],null,ink,5);c.restore();
        });
        fx.draw(c);
      }
    };
  });

  // Falling pancakes are clipped to the overlap. Perfect placements restore width.
  window.register('stack',api=>{
    const {rank,chapter,theme}=challenge(api);
    const hud=report(api), fx=effects(), base=515,step=24;
    const goal=14+round(12*rank);
    const width=226-round(48*rank),pattern=min(3,floor(4*rank));
    const tower=[{x:240,w:width,y:base,flavor:chapter%4}];
    let t=0,score=0,perfect=0,combo=0,scroll=0,done=false,moving, scraps=[];
    let butter=true, caught=0, plated=0;
    const top=()=>tower[tower.length-1], count=()=>tower.length-1;
    const tolerance=chef=>chef?24-6*rank:12-4*rank;
    const flavors=[['#edab58','#ffdb89'],['#d77978','#ffa7a4'],['#85a960','#c1db81'],['#b87c55','#e2a272']];
    function status(){hud('层数 '+count()+'/'+goal,'得分 '+score,'完美 '+perfect);}
    function reset(){
      const spread=(480-top().w)/2-13;
      const dir=pattern===3?(api.random()>.5?1:-1):count()%2?-1:1;
      moving={x:240-spread*dir,y:top().y-154,dir,w:top().w,
        flavor:(floor((count()+1)/3)+chapter)%4,v:0};
    }
    function drop(){
      if(done||moving.v)return;
      moving.v=315;api.sound('tap');
    }
    function land(){
      const under=top(),a=moving,d=a.x-under.x;
      const chef=(count()+1)%3===0;
      const aligned=abs(d)<=tolerance(chef);
      const savedByButter=!aligned&&under.w-abs(d)<9;
      if(savedByButter){
        if(!butter){done=true;api.end(score,false,'松饼滑下去啦，成功叠了 '+count()+' 层。');return;}
        butter=false;caught=1.3;combo=0;
        // Slide the fallen pancake back, paying a quarter of its width.
        a.x=under.x;a.w=max(9,under.w*.75);
        fx.burst(a.x,a.y+scroll,gold,10);api.sound('good');
      }
      a.y=under.y-step;
      if(savedByButter){
        score+=5;fx.say('黄油接住啦',a.x,a.y+scroll-38);
      }else if(aligned){
        if(chef)plated=1;
        a.x=under.x;perfect++;combo++;
        if(combo%3===0){
          const old=a.w;
          a.w=max(old,min(old+22,width,2*min(a.x-13,467-a.x)));
          fx.say('连中三次，松饼变大！',a.x,a.y+scroll-38);
        }else fx.say('完美对齐！',a.x,a.y+scroll-38);
        fx.burst(a.x,a.y+scroll-8);score+=20+5*min(6,combo);api.sound('good');
      }else{
        combo=0;const sign=Math.sign(d);
        scraps.push({...a,x:under.x+sign*(under.w+abs(d))/2,w:abs(d),v:8,u:sign*88,spin:0});
        a.w-=abs(d);a.x=under.x+d/2;
        score+=10;api.sound('hit');
      }
      tower.push(a);status();
      if(count()>=goal){done=true;api.end(score,true,'叠满 '+goal+' 层，完美对齐 '+perfect+' 次！');return;}
      reset();
    }
    function cake(c,b,y){
      const [side,cap]=flavors[b.flavor],x=b.x,w=b.w;
      rect(c,x-w/2,y-7,w,25,side,10,'#995232',2);
      oval(c,x,y-5,w/2,11,cap,'#995232',2);
      if(w>28){
        oval(c,x,y-6,w*.42,7,'#fff4');
        for(let n=0;n<floor(w/30);n++){
          const x0=x-w*.36+n*23;oval(c,x0,y+10,2.8,1.9,'#8a4a304f');
        }
      }
      if(w>52){
        oval(c,x-w*.28,y-6,w*.09,2,'#fff7dc');
        if(b.flavor===1)oval(c,x+11,y-6,7,4,'#f46c81');
        api.face(c,b.flavor%2,x,y+3,18);
      }
    }
    status();reset();
    return {
      down:drop,key(k){if(jumps.includes(k))drop();},
      update(dt){
        if(done)return;t+=dt;fx.tick(dt);
        caught-=dt;plated-=dt;
        scroll+=(max(0,step*count()-119)-scroll)*min(1,dt*9);
        scraps=scraps.filter(b=>{
          b.v+=dt*1190;b.y+=dt*b.v;b.x+=dt*b.u;b.spin+=dt*b.u*.061;
          return b.y+scroll<700;
        });
        if(!moving.v){
          const bound=moving.w/2+13;
          const pulse=1+.14*rank*sin(t*4)+(pattern>=2&&count()%2?.08:0);
          moving.x+=moving.dir*(135+rank*76+count()*4)*pulse*dt;
          if(moving.x<bound||moving.x>480-bound){
            moving.dir*=-1;moving.x=limit(moving.x,bound,480-bound);
          }
        }else{
          moving.v+=1750*dt;moving.y+=moving.v*dt;
          if(moving.y>=top().y-step)land();
        }
      },
      draw(c){
        sky(c,...theme);
        for(let i=0;i<10;i++)rect(c,i*54,0,26,640,'#fff3');
        rect(c,38,74,404,363,'#fef6e2',30,'#cf8862',5);
        rect(c,52,88,376,335,theme[0],22);
        cloud(c,128+20*sin(t*.3),177,.85,'#fff9');cloud(c,345+18*cos(t*.25),235,.89,'#fff9');
        rect(c,231,85,18,345,'#fff5db');
        rect(c,50,284,380,16,'#fff5db');
        for(let i=0;i<10;i++){
          const f=i%2?'#f1928b':'#fff3d7';
          rect(c,i*48,0,48,33,f);dot(c,24+i*48,31,24,f);
        }
        const table=557+scroll;
        rect(c,0,table,480,110,'#d99a68');
        for(let i=0;i<3;i++)rect(c,0,table+15+i*31,480,4,'#bd704d66');
        oval(c,240,table+4,174,31,'#a7514933');
        oval(c,240,table-9,172,33,'#fffdfa','#af714e',3);
        oval(c,240,table-10,147,22,'#c9ebdf','#96caba',3);
        for(const b of tower)if(b.y+scroll<665)cake(c,b,b.y+scroll);
        if(!done){
          const y=moving.y+scroll;
          if(!moving.v){
            c.save();c.setLineDash([6,7]);
            path(c,[[top().x,top().y+scroll-13],[top().x,y+22]],null,'#783b3177',2);
            c.restore();
            const chef=(count()+1)%3===0;
            const margin=tolerance(chef),near=abs(moving.x-top().x)<=margin;
            if(chef)rect(c,top().x-margin,top().y+scroll-24,2*margin,5,'#38b987',3);
            path(c,[[moving.x-8,y+23],[moving.x+8,y+23],[moving.x,y+33]],near?'#34aa75':'#c96d57');
          }
          cake(c,moving,y);
          if(!moving.v)rect(c,moving.x-10,y-21,20,14,'#fff599',4,'#df9c3e',1.7);
        }
        for(const b of scraps){
          c.save();c.translate(b.x,b.y+scroll);c.rotate(b.spin);cake(c,{...b,x:0},0);c.restore();
        }
        const pose=combo?'happy':'idle';
        for(const [x,id] of [[57,'peach'],[423,'mint']]){
          cloud(c,x,555,.75,'#fffded');
          api.pet(c,id,x,507+4*sin(t*3+x),84,pose,t);
        }
        tag(c,['左右交替','忽快忽慢','交替变速','随机来向'][pattern]+' · 叠满 '+goal+' 层过关',240,602,288);
        const chef=(count()+1)%3===0;
        skills(c,24,chef?'厨师自动对齐':plated>0?'完美装盘':'对齐加成 '+count()%3+'/3',
          caught>0?'黄油接住啦':butter?'黄油救场 ×1':'黄油已用',chef||plated>0,butter||caught>0);
        fx.draw(c);
      }
    };
  });
})();
