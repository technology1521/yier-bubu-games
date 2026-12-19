(() => {
  'use strict';
  const PI = Math.PI, full = 2 * PI;
  const clamp = (v,a,b) => Math.max(a, Math.min(v,b));
  const ink = '#64463c';
  function shuffle(a,pick) {
    for (let i=a.length-1;i>0;i--) {
      const j=pick(i+1);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function drawPath(c,fill,line,width=2) {
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (line) { c.strokeStyle=line; c.lineWidth=width; c.stroke(); }
  }
  function box(c,x,y,w,h,r,fill,line,width) {
    r=Math.min(w/2,h/2,r);
    c.beginPath();
    c.moveTo(x+r,y);
    c.arcTo(x+w,y,x+w,y+h,r);
    c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);
    c.arcTo(x,y,x+w,y,r);
    c.closePath();
    drawPath(c,fill,line,width);
  }
  function oval(c,x,y,r,fill,line,width,ry=r,angle=0) {
    c.beginPath();
    c.ellipse(x,y,r,ry,angle,0,full);
    drawPath(c,fill,line,width);
  }
  function poly(c,points,fill,line,width) {
    c.beginPath();
    c.moveTo(points[0],points[1]);
    for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.closePath();
    drawPath(c,fill,line,width);
  }
  function stroke(c,x,y,X,Y,color,width) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y);
    drawPath(c,null,color,width);
  }
  function label(c,value,x,y,size,color=ink,weight=700) {
    c.textAlign='center';
    c.textBaseline='middle';
    c.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    c.fillStyle=color;
    c.fillText(value,x,y);
  }
  function fade(c,y,h,a,b) {
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,a); g.addColorStop(1,b);
    return g;
  }
  function sparkle(c,x,y,r,color) {
    poly(c,[x,y-r,x+.25*r,y-.26*r,x+.83*r,y,x+.25*r,y+.26*r,x,y+r,x-.25*r,y+.26*r,x-.83*r,y,x-.25*r,y-.26*r],color);
  }
  function backdrop(c,a,b,t) {
    c.lineCap=c.lineJoin='round';
    c.fillStyle=fade(c,0,640,a,b);
    c.fillRect(0,0,480,640);
    for (let i=0;i<10;i++) {
      for(let j=0;j<14;j++) {
        const x=7+52*i+26*(j%2), y=14+49*j;
        if ((i+2*j)%5) oval(c,x,y,2.4,'#ffffff80');
        else sparkle(c,x,y,6+Math.sin(t*2+i+j),'#fffdf4c0');
      }
    }
  }
  function top(c,api,time,heading,ratio,accent,pose) {
    box(c,72,18,336,66,24,'#ac705326');
    box(c,72,13,336,66,24,'#fffdf4','#fff',3);
    label(c,heading,240,35,21);
    box(c,120,54,240,11,6,'#ebdfd9');
    if (ratio>0) box(c,120,54,240*Math.min(1,ratio),11,6,accent);
    api.pet(c,'peach',55,49+Math.sin(time*3)*2,80,pose,time);
    api.pet(c,'mint',425,49+Math.cos(time*3)*2,80,pose,time);
  }
  function skillStrip(c,y,time,left,right) {
    [left,right].forEach(([caption,until,active],i)=>{
      const lit=until>time,x=i?244:12;
      const color=i?'#895023':'#ad3658';
      box(c,x,y,224,28,14,lit?(i?'#ffd666':'#ffafc7'):(i?'#fff1d4':'#fff0f6'),lit?color:'#fff',1.6);
      if(lit) {
        const r=6+Math.sin(time*11)*2;
        sparkle(c,x+15,y+14,r,'#fff');
        sparkle(c,x+209,y+14,r,'#fff');
      }
      label(c,lit?active:caption,x+112,y+14,16,color);
    });
  }
  function burstPool() {
    let motes=[];
    return {
      emit(x,y,col,points,count=7) {
        for (let i=0;i<count;i++) {
          const a=i*full/count;
          motes.push({x,y,vx:Math.cos(a)*(45+(i*31)%70),vy:Math.sin(a)*95-70,
            life:.52, color:[col,'#fff','#ffbb41'][i%3]});
        }
        if (points) motes.push({x:clamp(x,45,435),y,vx:0,vy:-74,life:.86,points});
      },
      update(dt) {
        for(const p of motes) {
          p.life-=dt;
          p.x+=dt*p.vx; p.y+=dt*p.vy;
          if (!p.points) p.vy+=dt*290;
        }
        motes=motes.filter(p=>p.life>0);
      },
      draw(c) {
        c.save();
        for (const p of motes) {
          c.globalAlpha=clamp(p.life*4,0,1);
          if (p.points) {
            label(c,p.points,p.x,p.y,22,'#fff');
            c.lineWidth=5;
            c.strokeStyle='#fff';
            c.strokeText(p.points,p.x,p.y);
            c.fillStyle='#b55034'; c.fillText(p.points,p.x,p.y);
          } else sparkle(c,p.x,p.y,11*p.life,p.color);
        }
        c.restore();
      }
    };
  }

  // The fruit illustrations use a 100-unit disc so the preview and the physics share one silhouette.
  const radii=[15,20,26,32,40,49,60,73,88];
  const fruits=[
    ['樱桃','#ff9794','#f44c64','#bd3954'],['蓝莓','#b8bafa','#737bd6','#5657a0'],
    ['橘子','#ffda74','#ff953e','#ce652c'],['青柠','#e3f48d','#94d559','#609735'],
    ['水蜜桃','#fff4ca','#ff9b96','#d97670'],['葡萄','#e6bbff','#a974de','#8053ac'],
    ['菠萝','#fff39c','#ffc03f','#c58728'],['蜜瓜','#e1fbaa','#77c999','#4c9669'],
    ['西瓜','#ffafa1','#fa5257','#328a56']
  ];
  function fruit(c,api,k,x,y,r,tilt=0) {
    const [,light,base,border]=fruits[k];
    c.save(); c.translate(x,y); c.rotate(tilt); c.scale(r/50,r/50);
    oval(c,0,0,48,fade(c,-44,81,light,base),border,4);
    if (k===1) {
      const p=[];
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5-1.6, d=i%2?8:17;
        p.push(9+Math.cos(a)*d,-27+Math.sin(a)*d);
      }
      poly(c,p,'#5a5db1');
    } else if (k===8) {
      oval(c,0,0,43,null,'#a0e389',7);
      oval(c,0,0,38,null,'#fff5c9',3);
      for(let i=0;i<9;i++) oval(c,Math.sin(i*.7)*30,Math.cos(i*.7)*29,1.8,ink,null,0,3.2,-i*.7);
    } else if(k===6||k===7){
      c.save(); oval(c,0,0,46); c.clip();
      for(let u=-100;u<110;u+=22) {
        stroke(c,u-42,-50,u+42,50,'#ffffff73',2.7);
        stroke(c,u+42,-50,u-42,50,'#ffffff73',2.7);
      }
      c.restore();
    } else if(k===3) {
      oval(c,0,0,40,null,'#fbffd580',4);
      for(let i=0;i<8;i++)
        stroke(c,0,0,Math.cos(i*PI/4)*40,Math.sin(i*PI/4)*40,'#f9ffd46b',2);
    } else if(k===5) {
      for (let j=-1;j<=1;j++) for(let i=-1;i<=1;i++)
        oval(c,24*i,24*j,12,'#a25dda40','#ffffff3a',2);
    } else if(k===4) {
      c.beginPath(); c.moveTo(-5,-41); c.quadraticCurveTo(9,-35,9,-18);
      drawPath(c,null,'#ffaf8b',3);
    }
    if (![1,3,8].includes(k)) {
      stroke(c,0,-36,4,-51,'#795337',4);
      oval(c,13,-45,13,'#84c956','#4c954f',2.5,6.5,-.41);
      if (k===6) {
        oval(c,-10,-46,12,'#82c556','#4c954f',2.5,6,.56);
        oval(c,1,-51,13,'#5eb369','#4c954f',2.5,6,-1.59);
      }
    }
    oval(c,-27,-22,10,'#ffffffb3',null,0,5.2,-.86);
    api.face(c,k%2,0,3,k===8?52:62);
    c.restore();
  }
  window.register('blend',api=>{
    const pick=n=>Math.floor(api.random()*n), chapter=Math.floor((api.level-1)/10);
    const goal=[4,5,5,6,6,6,7,7,7,8][chapter];
    const inset=32*(api.level-1)/99;
    const left=24+inset,right=456-inset,floor=551,line=153,startY=101;
    const fx=burstPool(), balls=[];
    let time=0,score=0,aim=240,current=0,next=1,delay=0,held=false,combo=0;
    let danger=0,lastMerge=-10,best=2,done=false,winDelay=0;
    let merges=0,drops=0,berryUntil=0,lemonUntil=0;
    const hud=()=>api.hud('得分 '+score,'最大 '+fruits[best][0],'目标 '+fruits[goal][0]);
    function add(k,x,y,age=0) {
      const b={k,x,y,vx:0,vy:0,r:radii[k],angle:0,age};
      balls.push(b);
      return b;
    }
    const initial=shuffle([0,1,2,1,0],pick);
    initial.forEach((k,i)=>add(k,left+(i+.5)*(right-left)/5,floor-radii[k],2));
    if(chapter>=2){[current,next]=shuffle([0,1],pick);}
    hud();
    const aimAt=x=>aim=clamp(x,left+radii[current],right-radii[current]);
    function drop(x) {
      if(delay>0||done||winDelay>0)return;
      aimAt(x);
      add(current,aim,startY).vy=44;
      current=next;
      // The preview is a promise. Only change the new preview after the toss.
      const twins=++drops%5===0;
      next=twins?current:pick(best>=4?4:3);
      if(twins)lemonUntil=time+1.4;
      delay=.44;
      aimAt(aim);
      api.sound(twins?'good':'tap');
    }
    function combine(a,b) {
      const k=a.k+1;
      balls.splice(balls.indexOf(a),1);
      balls.splice(balls.indexOf(b),1);
      const child=add(k,(a.x+b.x)/2,(a.y+b.y)/2);
      child.vx=(a.vx+b.vx)*.45; child.vy=-52;
      combo=time-lastMerge<.85 ? combo+1 : 1;
      lastMerge=time;
      const bonus=++merges%4===0;
      if(bonus)berryUntil=time+1.4;
      const gain=5*(1<<k)*Math.min(combo,5)*(bonus?1.5:1);
      score+=gain; best=Math.max(best,k);
      fx.emit(child.x,child.y-14,fruits[k][2],'+'+gain,15);
      api.sound('good'); hud();
      if(k>=goal)winDelay=.95;
    }
    function bounds(b) {
      if(b.x<left+b.r || b.x>right-b.r) {
        b.x=clamp(b.x,left+b.r,right-b.r);
        b.vx*=-.26;
      }
      if(b.y>floor-b.r) {
        b.y=floor-b.r;
        b.vy=b.vy>38?-b.vy*.2:0;
        b.vx*=.94;
      }
    }
    function step(dt) {
      for(const b of balls) {
        b.age+=dt;
        b.vy+=1150*dt;
        b.vx*=1-.52*dt;
        b.x+=b.vx*dt;
        b.y+=b.vy*dt;
        b.angle=clamp(b.angle+b.vx*dt/b.r,-.62,.62)*(1-.72*dt);
        bounds(b);
      }
      // Relax contacts in short substeps. The heavier fruit yields less on contact.
      for(let pass=0;pass<5;pass++) {
        for(let i=0;i<balls.length;i++) {
          const a=balls[i];
          for(let j=i+1;j<balls.length;j++) {
            const b=balls[j], dx=b.x-a.x, dy=b.y-a.y, span=a.r+b.r;
            if(Math.abs(dx)>=span||Math.abs(dy)>=span)continue;
            const d=Math.sqrt(dx*dx+dy*dy);
            if(d>=span)continue;
            if(a.k===b.k&&a.k<8&&Math.min(a.age,b.age)>.09) {
              combine(a,b);
              return;
            }
            const nx=d?dx/d:1, ny=d?dy/d:0;
            const wa=b.r*b.r/(a.r*a.r+b.r*b.r), wb=1-wa;
            const overlap=(span-d)*.88;
            a.x-=nx*overlap*wa; a.y-=ny*overlap*wa;
            b.x+=nx*overlap*wb; b.y+=ny*overlap*wb;
            const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
            if(speed<0) {
              const impulse=(speed< -90?1.18:1)*speed;
              a.vx+=impulse*nx*wa; a.vy+=impulse*ny*wa;
              b.vx-=impulse*nx*wb; b.vy-=impulse*ny*wb;
            }
          }
          bounds(a);
        }
      }
    }
    function update(dt) {
      if(done)return;
      time+=dt; fx.update(dt); delay=Math.max(0,delay-dt);
      const steps=Math.ceil(dt*120);
      for(let i=0;i<steps;i++)step(dt/steps);
      if(winDelay>0) {
        winDelay-=dt;
        if(winDelay<=0) {
          done=true; api.end(score,true,'一二和布布吃到了'+fruits[goal][0]+'！');
        }
        return;
      }
      danger=balls.some(b=>b.age>.75&&b.y-b.r<line)?danger+dt:0;
      if(danger>=1.8) {
        done=true; api.end(score,false,'果篮满啦，最大合成了'+fruits[best][0]);
      }
    }
    function draw(c) {
      c.save();
      backdrop(c,'#c2eef2','#fff4cb',time);
      oval(c,75,542,223,'#cde9ad',null,0,117);
      oval(c,410,540,219,'#b6dea2',null,0,150);
      box(c,left-9,128,right-left+18,434,27,'#fffbefb0','#fffef6',6);
      box(c,left,136,right-left,415,19,'#ffffff3d','#92caca',2);
      for(let i=0;i<5;i++) oval(c,74+i*85,513-i%2*34,26,'#ffffff3d',null,0,11);
      const pose=danger?'hurt':time-lastMerge<.7?'happy':'idle';
      api.pet(c,'peach',44,40+2*Math.sin(time*3),69,time<berryUntil?'happy':pose,time);
      api.pet(c,'mint',437,40+2*Math.cos(time*3),69,time<lemonUntil?'happy':pose,time);
      box(c,82,11,316,54,22,'#fffef5ec','#fff',2);
      label(c,danger?'果篮快满啦':combo>1&&time-lastMerge<.85?combo+' 连碰！':'松手投水果',161,39,20,danger?'#cf4444':ink);
      stroke(c,241,22,241,53,'#e7dcd2',2);
      label(c,'下一颗',286,39,17);
      fruit(c,api,next,353,39,20);
      c.save();
      c.setLineDash([7,8]);
      stroke(c,left,line,right,line,danger?'#ef4c57':'#d58269',danger?4:2.2);
      if(!delay&&!done&&!winDelay) stroke(c,aim,startY,aim,floor,'#55999f96',2.5);
      c.restore();
      if(danger)box(c,left,line+5,(right-left)*Math.min(1,danger/1.8),5,2,'#fe595e');
      for (const b of balls) {
        const scale=b.age<.2?1+Math.sin(b.age*PI/.2)*.07:1;
        fruit(c,api,b.k,b.x,b.y,b.r*scale,b.angle);
      }
      if(!delay&&!done&&!winDelay)fruit(c,api,current,aim,startY,radii[current],Math.sin(time*4)*.08);
      box(c,12,565,456,42,21,'#fffdef','#fff',2);
      for(let k=0;k<9;k++) {
        if(k<8) label(c,'›',65+50*k,587,21,'#ad977b');
        if(k===best)oval(c,40+50*k,586,19,'#ffedb0','#f9bb4a',2);
        if(k===goal)oval(c,40+50*k,586,20,null,'#16a686',3);
        fruit(c,api,k,40+50*k,586,12+.57*k);
      }
      fx.draw(c);
      skillStrip(c,609,time,
        ['一二 · 合成加分 '+merges%4+'/4',berryUntil,'草莓一二 · 得分 ×1.5'],
        ['布布 · 投果成双 '+drops%5+'/5',lemonUntil,'柠檬布布 · 连送同果']);
      c.restore();
    }
    return {update,draw,
      down(x) { held=true; aimAt(x); },
      move(x) { if(held)aimAt(x); },
      up(x) { if(held)drop(x); held=false; },
      key(k) {
        if(k==='ArrowLeft')aimAt(aim-19);
        if(k==='ArrowRight')aimAt(aim+19);
        if(k===' '||k==='Enter')drop(aim);
      }
    };
  });

  const sweets=[
    ['#ffacb0','#f4486e','#bd4058'],['#a3eedb','#2ac598','#209579'],
    ['#ffe796','#ffb439','#ce8228'],['#c9c2ff','#8e72ea','#6b54b7'],
    ['#a2e7ff','#38a6ed','#287fbe'],['#ffc791','#ff8352','#cf5f41']
  ];
  function candy(c,k,x,y,size) {
    const [a,b,d]=sweets[k];
    c.save(); c.translate(x,y); c.scale(size/50,size/50);
    const g=fade(c,-20,40,a,b);
    oval(c,0,19,17,'#ad594727',null,0,4);
    if (k===0) {
      c.beginPath(); c.moveTo(0,21);
      c.bezierCurveTo(-39,-4,-15,-31,0,-14);
      c.bezierCurveTo(15,-31,39,-4,0,21);
      drawPath(c,g,d,2.5);
      oval(c,-11,-10,5,'#ffffffa6',null,0,3,-.7);
    } else if(k===1) {
      c.rotate(-.46);
      box(c,-21,-14,42,28,14,g,d,2.5);
      stroke(c,-1,-12,-1,12,'#fff3df',6);
      stroke(c,-12,-6,-9,-8,'#ffffffb3',4);
    } else if(k===2) {
      const points=[];
      for (let i=0;i<10;i++) {
        const r=i%2?13:22;
        points.push(Math.sin(i*PI/5)*r,-Math.cos(i*PI/5)*r);
      }
      poly(c,points,g,d,2.5);
      oval(c,-3,-6,6,'#fff2c2',null,0,2.5,-.8);
    } else if(k===3) {
      box(c,-17,-18,34,36,10,g,d,2.5);
      box(c,-11,-12,22,24,7,null,'#f4dfffab',2);
      stroke(c,-9,-7,-7,-9,'#ffffffcf',4);
    } else if(k===4) {
      poly(c,[-22,-6,-12,-18,12,-18,22,-6,0,21],g,d,2.5);
      poly(c,[-11,-5,0,-17,11,-5,0,19],'#ffffff5f');
      stroke(c,-19,-5,19,-5,'#d3f5ff',2);
      sparkle(c,-8,-9,6,'#fff');
    } else {
      oval(c,0,0,19,g,d,2.5);
      c.beginPath();
      for(let i=0;i<50;i++) {
        const r=i*.31;
        c.lineTo(r*Math.cos(i*.23),r*Math.sin(i*.23));
      }
      drawPath(c,null,'#fff1cb',3);
    }
    c.restore();
  }

  window.register('candy',api=>{
    const pick=n=>Math.floor(api.random()*n),chapter=Math.floor((api.level-1)/10);
    const n=7,total=n*n,goal=540+(api.level-1)*10,fx=burstPool();
    const kinds=chapter<2?4:chapter<6?5:6;
    const lucky=api.level<=30?pick(kinds):-1;
    const hintDelay=4+chapter, hintTurns=6-Math.floor(chapter/2);
    const names=['爱心','薄荷','星星','紫方糖','钻石','橙子'];
    const pool=Array.from({length:kinds},(_,i)=>i);
    const X=i=>60+i%n*60,Y=i=>136+Math.floor(i/n)*60;
    let cells=[],time=0,idle=0,score=0,moves=22-Math.floor(chapter/3),chain=0,selected=-1,start=null;
    let mode='ready',phase=0,duration=0,tween=[],popping=new Set(),hint,notice='',until=0;
    let turns=0,sugarUntil=0,cocoaUntil=0;
    function hud() { api.hud('得分 '+score,'剩余 '+moves+' 步','目标 '+goal); }
    function swap(i,j) { [cells[i],cells[j]]=[cells[j],cells[i]]; }
    function findMatches(expand=false) {
      const hit=new Set();
      for (const stride of [1,n]) {
        for(let row=0;row<n;row++) {
          const first=stride===1?row*n:row;
          let a=0;
          while(a<n) {
            let b=a+1;
            const type=cells[first+stride*a];
            while(b<n&&cells[first+stride*b]===type)b++;
            const span=b-a;
            if(span>=3) {
              if(expand&&span>=5) {
                cells.forEach((v,i)=>{ if(v===type)hit.add(i); });
              } else if(expand&&span===4) {
                for(let i=0;i<n;i++)hit.add(first+i*stride);
              } else for(let i=a;i<b;i++)hit.add(first+i*stride);
            }
            a=b;
          }
        }
      }
      return hit;
    }
    function possible() {
      for(let i=0;i<total;i++) {
        for(const j of [i+1,i+n]) {
          if(j>=total||(j===i+1&&j%n===0)||cells[i]===cells[j])continue;
          swap(i,j);
          const ok=findMatches().size>0;
          swap(i,j);
          if(ok)return [i,j];
        }
      }
      return null;
    }
    function fill() {
      do {
        cells=[];
        for(let i=0;i<total;i++) {
          const options=pool.filter(v=>
            !(i%n>=2&&cells[i-1]===v&&cells[i-2]===v)&&
            !(i>=n*2&&cells[i-n]===v&&cells[i-2*n]===v));
          cells.push(options[pick(options.length)]);
        }
        hint=possible();
      } while(!hint);
    }
    fill(); hud();
    function begin(state,length) { mode=state; phase=duration=length; }
    function say(text) { notice=text; until=time+1.45; }
    function exchange(i,j) {
      selected=-1; idle=0; chain=0;
      tween=[]; tween[i]=j; tween[j]=i;
      swap(i,j); begin('swap',.15);
      api.sound('tap');
    }
    function checkBoard() {
      popping=findMatches(true);
      if(!popping.size) {
        if(mode==='swap') {
          const i=tween.findIndex(v=>v!==undefined);
          swap(i,tween[i]);
          begin('back',.16);
          say('换个方向试试');
          return;
        }
        if(score>=goal||!moves) {
          mode='done';
          api.end(score,score>=goal,score>=goal?'糖果罐装满啦！':'还差 '+(goal-score)+' 分装满糖果罐');
          return;
        }
        hint=possible();
        if(!hint) { fill(); say('没有可走的步，已重新铺糖'); }
        idle=0;mode='ready';
        return;
      }
      // Cascades and rejected swaps do not charge either skill.
      if(mode==='swap') {
        moves--; turns++;
        if(turns%4===0) {
          sugarUntil=time+1.5;
          const adjacent=new Set();
          for(const i of popping) {
            for(const j of [i-1,i+1,i-n,i+n]) {
              if(j>=0&&j<total&&!popping.has(j)&&Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j))===60)adjacent.add(j);
            }
          }
          for(const j of shuffle([...adjacent],pick).slice(0,2))popping.add(j);
        }
        if(turns%7===0) {
          moves++;
          cocoaUntil=time+1.5;
        }
      }
      chain++;
      const extra=[...popping].filter(i=>cells[i]===lucky).length;
      const gain=(popping.size+extra)*10*Math.min(chain,6);
      score+=gain; hud();
      const first=[...popping][Math.floor(popping.size/2)];
      for(const i of popping)fx.emit(X(i),Y(i),sweets[cells[i]][1],i===first?'+'+gain:null,5);
      say(chain>1?chain+' 连消！  +'+gain:'消掉 '+popping.size+' 颗糖  +'+gain);
      api.sound(chain>1?'good':'hit');
      begin('pop',.25);
    }
    function collapse() {
      tween=[];
      for(let x=0;x<n;x++) {
        let dest=(n-1)*n+x;
        for(let i=dest;i>=0;i-=n) {
          if(popping.has(i))continue;
          cells[dest]=cells[i];
          tween[dest]=i; dest-=n;
        }
        for(let source=x-n;dest>=0;dest-=n,source-=n) {
          cells[dest]=pick(kinds);
          tween[dest]=source;
        }
      }
      popping.clear();
      begin('fall',.28);
    }
    function update(dt) {
      time+=dt; fx.update(dt);
      if(mode==='ready'){ idle+=dt; return; }
      if(mode==='done')return;
      phase=Math.max(0,phase-dt);
      if(phase>0)return;
      if(mode==='pop')collapse();
      else if(mode==='back') { mode='ready'; idle=0; }
      else checkBoard();
    }
    function at(x,y) {
      const col=Math.floor((x-30)/60),row=Math.floor((y-106)/60);
      return col>=0&&col<n&&row>=0&&row<n?row*n+col:-1;
    }
    function down(x,y) {
      if(mode!=='ready')return;
      const i=at(x,y);
      start=i<0?null:{x,y,i}; idle=0;
      if(!start)selected=-1;
    }
    function swipe(x,y) {
      if(!start||mode!=='ready')return;
      const dx=x-start.x,dy=y-start.y,i=start.i;
      if(Math.max(Math.abs(dx),Math.abs(dy))<21)return;
      const step=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*n;
      const j=i+step;
      start=null;
      if(j<0||j>=total||(Math.abs(step)===1&&Math.floor(i/n)!==Math.floor(j/n)))return;
      exchange(i,j);
    }
    function up(x,y) {
      swipe(x,y);
      if(!start||mode!=='ready')return;
      const i=start.i;
      start=null;
      if(selected>=0&&Math.abs(X(i)-X(selected))+Math.abs(Y(i)-Y(selected))===60)exchange(i,selected);
      else { selected=i===selected?-1:i; api.sound('tap'); }
    }
    function draw(c) {
      c.save();
      backdrop(c,'#ffddde','#ffefc4',time);
      top(c,api,time,score+' / '+goal+' 分',score/goal,'#fa7890',mode==='pop'?'happy':'idle');
      box(c,18,98,444,444,26,'#d39183');
      box(c,18,94,444,444,26,'#eca997','#fff9ed',5);
      const suggest=turns<hintTurns&&idle>=hintDelay&&hint;
      for(let i=0;i<total;i++) {
        const showHint=suggest&&hint.includes(i);
        const active=i===selected;
        box(c,X(i)-29,Y(i)-29,58,58,12,active?'#ffeb93':showHint?'#f6ffce':i%2?'#fff7eb':'#fff0e3',
          active?'#ce733d':showHint?'#82b35b':null,3);
      }
      c.save();
      box(c,29,105,422,422,12); c.clip();
      for(let i=0;i<total;i++) {
        let x=X(i),y=Y(i),s=51;
        if(['swap','fall','back'].includes(mode)&&tween[i]!==undefined) {
          const q=phase/duration, from=tween[i];
          if(mode==='fall') y+=(Y(from)-y)*q*q;
          else {x+=(X(from)-x)*q; y+=(Y(from)-y)*q;}
        }
        if(mode==='pop'&&popping.has(i))s*=Math.min(1.2,phase/duration*1.75);
        if(i===selected||(suggest&&hint.includes(i)))s+=4*Math.sin(time*8);
        candy(c,cells[i],x,y,s);
        if(s>2)api.face(c,cells[i]%2,x,y,s*.49);
      }
      c.restore();
      box(c,25,547,430,54,22,'#fffaf0d9');
      label(c,time<until?notice:suggest?'试着交换亮起的两颗糖':'滑动或点选相邻的糖果',240,563,20);
      label(c,lucky<0?'四连清整行或整列，五连清同色':'本关幸运糖 · '+names[lucky]+'得分翻倍',240,586,16,'#9b634e');
      fx.draw(c);
      skillStrip(c,605,time,
        ['一二 · 加消两颗 '+turns%4+'/4',sugarUntil,'糖果一二 · 追加消除'],
        ['布布 · 返还一步 '+turns%7+'/7',cocoaUntil,'巧克力布布 · 步数 +1']);
      c.restore();
    }
    return {draw,update,down,move:swipe,up};
  });

  function dessert(c,id,x,y,size) {
    c.save();
    c.translate(x,y); c.scale(size/72,size/72);
    const brown='#915235', gold='#f8ba63', vanilla='#fff3cc', pink='#ff81a4';
    oval(c,0,24,26,'#a85c4024',null,0,5);
    switch(id) {
      case 0: // strawberry doughnut
        oval(c,0,2,27,gold,brown,2.6);
        oval(c,0,-2,25,pink,'#ce5879',2);
        oval(c,0,-1,10,'#fff8e9',brown,2.5);
        for(let i=0;i<9;i++) {
          const a=i*full/9;
          oval(c,18*Math.sin(a),-2+18*Math.cos(a),3.6,[vanilla,'#a3ffe0','#915235'][i%3],null,0,1.6,a);
        }
        break;
      case 1: // pistachio macaron
        c.rotate(-.28);
        box(c,-26,-21,52,42,20,'#8ed0ac','#467e71',2.6);
        box(c,-28,-6,56,12,6,vanilla,'#467e71',2);
        for(let i=-2;i<=2;i++)oval(c,i*9,10,1.5,'#529878');
        stroke(c,-13,-13,-8,-15,'#cffcdf',4);
        break;
      case 2: // cupcake
        poly(c,[-22,-3,22,-3,16,25,-16,25],'#a6bdf6','#6377b9',2.6);
        for(let i=-1;i<=1;i++)stroke(c,i*10,1,i*8,20,'#eff5ff',3);
        box(c,-25,-14,50,16,8,vanilla,brown,2);
        box(c,-17,-23,34,14,7,vanilla,brown,2);
        oval(c,2,-25,7,'#f95069','#a54342',2);
        break;
      case 3: // biscuit
        oval(c,0,0,27,gold,brown,2.5);
        oval(c,0,0,21,null,'#e7a049',2);
        for(let i=0;i<6;i++)oval(c,16*Math.sin(i*PI/3),16*Math.cos(i*PI/3),3.5,brown);
        oval(c,0,0,5,'#865040');
        break;
      case 4: // lollipop
        c.rotate(.35);
        stroke(c,0,-1,0,29,brown,7); stroke(c,0,-1,0,29,vanilla,3);
        candy(c,5,0,-9,54);
        break;
      case 5: // fruit cake
        box(c,-26,-9,52,33,5,vanilla,brown,2.5);
        stroke(c,-24,9,24,9,pink,5);
        box(c,-28,-13,56,12,5,'#fff',brown,2);
        oval(c,-6,-20,10,'#fa575b','#c83f50',2,9);
        oval(c,3,-26,8,'#7ab95c',null,0,4,-.25);
        break;
      case 6: // chocolate
        c.rotate(.3);
        box(c,-20,-28,40,56,5,'#77423a','#592d2c',2);
        for(let i=0;i<6;i++) {
          const dx=-17+18*(i%2),dy=-25+17*Math.floor(i/2);
          box(c,dx,dy,16,15,3,'#aa6351');
          stroke(c,dx+4,dy+3,dx+10,dy+3,'#d49674',2);
        }
        break;
      case 7: // ice cream
        poly(c,[-17,-4,17,-4,0,30],gold,brown,2.5);
        stroke(c,-8,4,3,17,vanilla,2);
        stroke(c,8,4,-3,17,vanilla,2);
        oval(c,0,-11,19,'#b497ec','#865fb3',2.5);
        for(let i=-1;i<=1;i++)oval(c,i*14,-2,8,'#b497ec');
        oval(c,-8,-18,5,'#ebdafd',null,0,3,-.6);
        break;
      case 8: // jam toast
        box(c,-21,-18,42,44,7,gold,brown,2.5);
        box(c,-26,-26,52,23,11,gold,brown,2.5);
        box(c,-17,-19,34,40,6,vanilla);
        candy(c,0,0,1,33);
        break;
      case 9: // caramel pudding
        oval(c,0,19,30,'#d8f3fc','#609baa',2,8);
        poly(c,[-16,-16,16,-16,23,17,0,21,-23,17],fade(c,-16,36,vanilla,'#ffb542'),brown,2.5);
        oval(c,0,-16,17,'#bf6a39',brown,2,6);
        stroke(c,8,-14,9,-5,'#bf6a39',5);
        oval(c,-4,-23,7,'#ff646b','#bf394a',2);
        break;
    }
    c.restore();
  }

  window.register('pair',api=>{
    const pick=n=>Math.floor(api.random()*n),progress=(api.level-1)/99;
    const pairs=4+2*Math.floor((api.level-1)/25);
    const limit=32-Math.floor(14*progress);
    const previewTime=3.5-1.85*progress;
    const fx=burstPool();
    let score=0,seconds=0,time=0,matched=0,streak=0,deck=[],first=-1,second=-1;
    let phase='',remaining=0,step=0,yStart=0,stamp='';
    let misses=0,cakeUntil=0,puddingUntil=0;
    function hud() {
      const key=[matched,score,Math.ceil(seconds)].join('/');
      if(key===stamp)return;
      stamp=key;
      api.hud('配对 '+matched+'/'+pairs,'得分 '+score,'剩余 '+Math.ceil(seconds)+' 秒');
    }
    function enter(state,t=0) { phase=state; remaining=t; }
    function deal() {
      const types=shuffle(Array.from({length:10},(_,i)=>i),pick).slice(0,pairs);
      seconds=limit; matched=0; first=second=-1; streak=0;
      misses=0; cakeUntil=puddingUntil=0;
      step=Math.min(108,442/(pairs/2));
      yStart=315-step*(pairs/2-1)/2;
      deck=shuffle(types.concat(types),pick).map((id,i)=>({
        id,x:84+104*(i%4),y:yStart+Math.floor(i/4)*step,flip:1,hit:false
      }));
      enter('preview',previewTime); hud();
    }
    deal();
    function down(x,y) {
      if(phase==='preview') {enter('close',.24);return;}
      if(phase!=='play')return;
      const i=deck.findIndex(d=>Math.abs(d.x-x)<50&&Math.abs(d.y-y)<step*.48);
      if(i<0||deck[i].hit||i===first)return;
      api.sound('tap');
      if(first<0)first=i;
      else { second=i; enter('look',.38); }
    }
    function finishMatch() {
      if(deck[first].id!==deck[second].id) {
        streak=0; misses++; enter('miss',.46);
        api.sound('bad');
        return;
      }
      deck[first].hit=deck[second].hit=true;
      streak++; matched++;
      const bonus=streak%2===0;
      if(bonus)cakeUntil=time+1.4;
      const gain=100+25*Math.min(streak-1,4);
      score+=gain; seconds+=bonus?4:2;
      for(const i of [first,second]) {
        const d=deck[i];
        fx.emit(d.x,d.y,'#ff9eb4',i===first?'+'+gain:bonus?'+4 秒':'+2 秒',13);
      }
      api.sound('good');
      first=second=-1;
      if(matched===pairs) {
        score+=Math.ceil(seconds)*5;
        enter('clear',1.25);
      } else enter('play');
      hud();
    }
    function update(dt) {
      if(phase==='done')return;
      time+=dt; fx.update(dt);
      deck.forEach((d,i)=>{
        const show=d.hit||phase==='preview'||i===first||i===second;
        d.flip=clamp(d.flip+(show?1:-1)*dt*5.8,0,1);
      });
      if(phase==='play') {
        seconds=Math.max(0,seconds-dt); hud();
        if(seconds<=0) {
          enter('done');
          api.end(score,false,'第 '+api.level+' 关找到了 '+matched+' 对甜点');
        }
        return;
      }
      remaining-=dt;
      if(remaining>0)return;
      if(phase==='preview')enter('close',.24);
      else if(phase==='close')enter('play');
      else if(phase==='look')finishMatch();
      else if(phase==='miss'&&misses===3) {
        // Reveal one real pair once per round. Players still need to find it themselves.
        second=deck.findIndex((d,i)=>i!==first&&d.id===deck[first].id);
        enter('peek',1.35); puddingUntil=time+1.6;
        api.sound('good');
      }
      else if(phase==='miss'||phase==='peek') { first=second=-1; enter('close',.21); }
      else if(phase==='clear') {
        enter('done'); api.end(score,true,'找齐 '+pairs+' 对甜点，一起开动吧！');
      }
    }
    function draw(c) {
      c.save();
      backdrop(c,'#d6dbff','#ffebf4',time);
      const preview=phase==='preview',clear=phase==='clear';
      const title=preview?'记住甜点的位置  '+Math.ceil(remaining):clear?'全部找到了！':'已配对  '+matched+' / '+pairs;
      top(c,api,time,title,seconds/limit,seconds<=8?'#f26263':'#8d85d9',clear||streak>1?'happy':phase==='miss'?'hurt':'idle');
      const trayHeight=step*(deck.length/4)+18;
      box(c,19,320-trayHeight/2,442,trayHeight,25,'#b1a2d980');
      box(c,19,315-trayHeight/2,442,trayHeight,25,'#fff6fb99','#ffffffcc',3);
      for(const d of deck) {
        c.save(); c.translate(d.x,d.y);
        const h=step-9,w=95;
        if(d.hit)c.globalAlpha=.64;
        c.scale(Math.max(.025,Math.abs(Math.cos(PI*d.flip))),1);
        const front=d.flip>.5;
        box(c,-w/2,4-h/2,w,h,15,front?'#dac1a3':'#8173bd');
        box(c,-w/2,-h/2,w,h,15,front?d.hit?'#deffed':'#fffdf4':fade(c,-h/2,h,'#b5aaf6','#9383dd'),d.hit?'#5ec091':'#fff',3);
        if(front) {
          dessert(c,d.id,-7,-5,Math.min(76,h*.79));
          api.face(c,d.id%2,23,h*.22,34);
          if(d.hit) {
            oval(c,w/2-12,-h/2+12,10,'#299970');
            stroke(c,w/2-17,-h/2+12,w/2-13,-h/2+16,'#fff',2.5);
            stroke(c,w/2-13,-h/2+16,w/2-7,-h/2+8,'#fff',2.5);
          }
        } else {
          c.setLineDash([4,4]);
          box(c,-w/2+7,7-h/2,w-14,h-14,10,null,'#eee6ffb3',1.6);
          c.setLineDash([]);
          for(let s of [-1,1])sparkle(c,s*29,s*10,5,'#fff1b3');
          api.face(c,(api.level-1)%2,0,0,50);
        }
        c.restore();
      }
      box(c,23,552,434,48,22,'#ffffffc9');
      label(c,preview?'轻点跳过预览':clear?'时间奖励  +'+Math.ceil(seconds)*5+' 分':phase==='peek'?'记住布布找出的这一对':phase==='miss'?'再想想，另一块在哪里？':streak>1?streak+' 连对！':'翻开两张相同的甜点牌',240,566,19);
      label(c,'配对成功加 2 秒，每连对两次再加 2 秒',240,587,16,'#82658e');
      fx.draw(c);
      skillStrip(c,605,time,
        ['一二 · 连对加时 '+streak%2+'/2',cakeUntil,'草莓蛋糕一二 · 再加 2 秒'],
        [misses>=3?'布布 · 本关已提示':'布布 · 配错提示 '+misses+'/3',puddingUntil,'布丁布布 · 提示一对']);
      c.restore();
    }
    return {update,draw,down};
  });
})();
