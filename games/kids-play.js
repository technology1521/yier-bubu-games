(() => {
  'use strict';
  const {PI,sin,cos,hypot,min,max,floor,abs}=Math;
  const ink='#513845',paper='#fff9e9',yellow='#ffdc62',green='#99edbe',pink='#ffaaa9',white='#fff';
  const colors=['#ff817f','#59c7fb','#ffcf48','#6ada99','#ae93f9','#ff9e45'];
  const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
  const dist=(x,y,p)=>hypot(x-p[0],y-p[1]);
  const center=(i,n,gap)=>240+(i-(n-1)/2)*gap;
  function paint(c,fill,line,w=2){
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
  }
  function oval(c,x,y,r,col,line,w,ry=r,turn=0){
    c.beginPath();c.ellipse(x,y,r,ry,turn,0,2*PI);paint(c,col,line,w);
  }
  function box(c,x,y,w,h,r,col,line,size=2){
    c.beginPath();c.roundRect(x,y,w,h,r);paint(c,col,line,size);
  }
  function path(c,points,color,width,fill){
    c.beginPath();for(const p of points)c.lineTo(...p);
    if(fill)c.closePath();
    paint(c,fill,color,width);
  }
  function card(c,x,y,w,h,r,col=paper){
    box(c,x,y+5,w,h,r,'#51284236');
    box(c,x,y,w,h,r,col,ink,2.6);
  }
  function text(c,x,y,str,size=22,color=ink,limit=270){
    c.font='bold '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y+1,limit);
  }
  function sky(c,top,bottom){
    const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,top);g.addColorStop(1,bottom);
    c.fillStyle=g;c.fillRect(0,0,480,640);
  }
  function sparkle(c,x,y,r,col=white){
    path(c,seq(8,i=>[x+cos(i*PI/4)*r*(i%2?.27:1),y+sin(i*PI/4)*r*(i%2?.27:1)]),null,0,col);
  }
  function halo(c,s,x,y,r,color=yellow){
    const radius=r+2*sin(s.t*6);
    oval(c,x,y,radius,null,white,8);oval(c,x,y,radius,null,color,4);
    sparkle(c,x+radius*.76,y-radius*.76,9+sin(s.t*6)*3,color);
  }
  function tick(c,x,y,r=13){
    oval(c,x,y,r,'#168768',white,2);
    path(c,[[x-r*.5,y],[x-r*.12,y+r*.36],[x+r*.52,y-r*.36]],white,r*.23);
  }
  function top(c,s,title,sub){
    card(c,40,13,400,64,23);
    for(let i=0;i<2;i++){
      const x=i?431:49;
      oval(c,x,45,39,i?'#ffdfb5':'#ffdee7',ink,2.5);
      s.api.pet(c,i?'mint':'peach',x,47,79,s.won||s.t<s.cheer?'happy':'idle',s.t);
    }
    text(c,240,33,s.won?'太棒啦！':title,23);
    text(c,240,60,sub,16,'#935555');
  }
  function button(c,x,title,col=yellow,icon='bulb',y=592,w=182){
    card(c,x-w/2,y-30,w,60,24,col);
    const a=x-12-title.length*10;
    if(icon==='bulb'){
      oval(c,a,y-3,12,white,ink,2.5);
      path(c,[[a-5,y+8],[a-4,y+13],[a+4,y+13],[a+5,y+8]],ink,3);
      path(c,[[a-3,y-3],[a,y+1],[a+3,y-3]],'#ffab28',3);
    }else{
      c.beginPath();c.arc(a,y,11,-PI*.95,PI*.78);paint(c,null,ink,3);
      path(c,[[a-12,y-10],[a-12,y],[a-3,y-4]],ink,2,ink);
    }
    text(c,x+17,y,title,20);
  }

  // A shape is always paired with its colour. The shadow theatre uses the
  // same outline as the painted toy, including ears, tails and leaves.
  const toys=[
    'M0 26C-4 22-28 7-28-9C-28-25-9-29 0-16C10-30 28-24 28-9C28 7 4 22 0 26Z',
    'M0-29L9-10 29-7 14 7 18 27 0 17-18 27-14 7-29-7-9-10Z',
    'M-26 20Q-31 20-28 14L-4-25Q0-31 4-25L28 14Q31 20 26 20Z',
    'M-10-14C-10-33 10-33 10-14C27-24 37-4 18 0C37 8 26 25 10 14C10 33-10 33-10 14C-27 24-36 5-18 0C-37-6-27-24-10-14Z',
    'M0-29L26 0 0 29-26 0Z',
    'M-27 0A27 27 0 1 1 27 0A27 27 0 1 1-27 0Z',
    'M-23-7L-21-26Q-19-30-7-17Q0-19 7-17Q19-30 21-26L23-7C40 34-39 34-23-7Z',
    'M-14-11C-28-39-4-39-3-13H3C4-39 28-39 14-11C35 1 27 26 0 26S-35 1-14-11Z',
    'M-21-9C-36-22-15-34-10-17Q0-20 10-17C15-34 36-22 21-9C40 34-40 34-21-9Z',
    'M-25 2C-14-25 9-18 16-6L30-17 27 0 30 17 16 6C5 24-18 17-25 2Z',
    'M-27 3Q-26-24 0-24Q26-24 27 3Q28 9 11 9Q18 27 0 27Q-18 27-11 9Q-28 9-27 3Z',
    'M-16 23Q-20 23-20 14L-20 6C-33 2-28-12-18-11Q-15-20-7-19Q-3-21 0-30Q17-26 18-11C28-12 33 2 20 6L20 14Q20 23 16 23Z',
    'M0-15C-37-29-28 36 0 23C28 36 37-29 0-15Q16-12 17-27Q4-28 0-18L-3-28-7-26Z',
    'M-1-13C-35-44-35 5-17 4C-36 22-11 35 0 9C12 35 36 22 17 4C35 5 35-44 1-13Z',
    'M-18 19C-36 18-34-7-20-8C-17-31 14-31 18-9C37-9 37 19 18 19Z',
    'M-16-6L0-29 16-6 15 3 27 22 10 18 0 29-10 18-27 22-15 3Z'
  ];
  const outlines=[];
  const shades=[0,2,4,0,1,5,5,0,5,1,0,4,0,4,1,5];
  function toy(c,k,x,y,r,col=colors[shades[k]],mode='toy'){
    c.save();c.translate(x,y);c.scale(r/30,r/30);
    const p=outlines[k] ||= new Path2D(toys[k]);
    c.fillStyle=col;c.fill(p);
    if(mode!=='shadow'){
      c.strokeStyle=ink;c.lineWidth=2.1;c.stroke(p);
      c.save();c.clip(p);
      oval(c,1,28,33,'#73322e24',null,0,13,-.2);
      if(mode==='toy'){
        if(k===3)oval(c,0,0,13,yellow,ink,1.4);
        if(k===10||k===11)box(c,-27,k===10?7:5,54,24,2,k===10?paper:pink,ink,1.5);
        if(k===10||k===13)for(const a of [-1,1])oval(c,14*a,-8,5,paper);
        if(k===12)oval(c,11,-23,12,green,null,0,6,-.55);
        if(k===15)oval(c,0,-1,12,paper,ink,1.6);
        if(k===9)path(c,[[15,-9],[13,0],[15,9]],ink,1.6);
        const y0=k===10?15:k===11?12:k===13?-6:1;
        for(const sign of [-1,1]){
          oval(c,sign*6,y0,1.75,ink,null,0,2.6);
          oval(c,sign*10,y0+3,2.7,'#f8777e',null,0,1.8);
        }
        c.beginPath();c.arc(0,y0+1,2.5,0,PI);paint(c,null,ink,1.5);
      }
      oval(c,-9,-12,5,'#ffffffb5',null,0,2.5,-.56);
      c.restore();
    }
    c.restore();
  }
  function game(id,title,genre,help,hint,skills,setup){
    window.addParkGame(id,title,'儿童',genre,help,hint,false,skills);
    window.register(id,api=>{
      let ended=false,finish=0,last='',tries=0,hints=0;
      const effects=[];
      const s={
        api,level:api.level,t:0,cheer:0,won:'',
        shuffle(list){
          for(let i=list.length-1;i>0;i--){
            const j=floor(api.random()*(i+1));
            [list[i],list[j]]=[list[j],list[i]];
          }
          return list;
        },
        help(){hints++;api.sound('tap')},
        hit(x,y,ok=true,sound=ok?'good':'hit'){
          if(ok)s.cheer=s.t+.55;
          else tries++;
          if(sound)api.sound(sound);
          effects.push({x,y,ok,t:s.t});
          if(effects.length>8)effects.shift();
        },
        win(message){s.won=message;finish=s.t+.78}
      };
      const play=setup(s);
      function stats(){
        const cells=play.stats(),key=cells.join('|');
        if(key!==last){api.hud(...cells);last=key}
      }
      stats();
      const input=name=>(...args)=>{
        if(!s.won&&play[name]){play[name](...args);stats()}
      };
      return {
        down:input('down'),move:input('move'),up:input('up'),key:input('key'),
        update(dt){
          if(ended)return;
          s.t+=dt;
          while(effects.length&&s.t-effects[0].t>.58)effects.shift();
          if(s.won){
            if(s.t>=finish){
              ended=true;
              api.end(500+s.level*10+max(0,250-tries*10-hints*5),true,s.won);
            }
          }else if(play.update){play.update(dt);stats()}
        },
        draw(c){
          c.save();c.lineCap='round';c.lineJoin='round';play.draw(c);
          for(const {x,y,t,ok} of effects){
            const a=(s.t-t)/.58;
            c.globalAlpha=1-a*a;
            if(ok){
              const r=14+a*53;
              for(let i=0;i<7;i++)sparkle(c,x+cos(i*2*PI/7)*r,y+sin(i*2*PI/7)*r-a*15,(1-a)*12+3,i%2?white:yellow);
            }else{
              const b=x+sin(a*21)*6;
              oval(c,b,y,16,'#ff785f',white,3);
              path(c,[[b-6,y-6],[b+6,y+6]],white,4);path(c,[[b-6,y+6],[b+6,y-6]],white,4);
            }
          }
          c.restore();
        }
      };
    });
  }

  game('maze','迷宫寻宝','方向探索',
    '帮一二沿小路走到宝箱。点相邻的路口，或按住沿路滑动。点小灯泡，布布会点亮下一步。',
    '点相邻格或沿路拖动，也可以用方向键。',
    [['探险家一二','面包屑','沿途留下脚印，方便原路返回。'],['向导布布','萤火虫','点亮通向宝箱的下一格。']],s=>{
    const n=3+floor((s.level+15)/20),step=422/n;
    const at=i=>[29+(i%n+.5)*step,106+(floor(i/n)+.5)*step];
    const roads=seq(n*n,()=>[]),visited=new Set();
    const start=[0,n-1,n*(n-1),n*n-1][(s.level-1)%4];
    let goal=0,longest=0;
    function grow(i,d){
      visited.add(i);
      if(d>longest){longest=d;goal=i}
      const near=[i-n,i+n];
      if(i%n)near.push(i-1);
      if(i%n<n-1)near.push(i+1);
      for(const j of s.shuffle(near)){
        if(j<0||j>=n*n||visited.has(j))continue;
        roads[i].push(j);roads[j].push(i);grow(j,d+1);
      }
    }
    if(s.level===1){
      for(const [i,j] of [[0,1],[1,4],[1,2],[4,3],[4,7],[3,6],[7,8],[8,5]]){
        roads[i].push(j);roads[j].push(i);
      }
      goal=8;
    }else grow(start,0);
    // Reverse the path tree once so that hints also work in dead ends.
    const toward=[],queue=[goal];
    toward[goal]=goal;
    for(const i of queue)for(const j of roads[i])if(toward[j]===undefined){toward[j]=i;queue.push(j)}
    let pos=start,moves=0,guide=s.level===1,drag=false,moved=-1;
    const trail=[start];
    function go(i){
      if(!roads[pos].includes(i))return;
      pos=i;moves++;moved=s.t;guide=s.level===1;
      if(trail[trail.length-2]===i)trail.pop();else trail.push(i);
      if(i===goal){
        s.hit(...at(i));s.win('用 '+moves+' 步找到了宝箱！');
      }else s.api.sound('tap');
    }
    function walk(x,y,tap){
      const a=floor((x-29)/step),b=floor((y-106)/step);
      if(a<0||a>=n||b<0||b>=n)return;
      const i=b*n+a;
      if(i===pos)return;
      const delta=a===pos%n?Math.sign(i-pos)*n:b===floor(pos/n)?Math.sign(i-pos):0;
      const first=pos;
      if(delta)while(pos!==i&&roads[pos].includes(pos+delta)&&!s.won)go(pos+delta);
      if(tap&&pos===first){s.hit(x,y,false);guide=true}
    }
    return {
      stats:()=>['脚步 '+moves,n+' × '+n,'找宝箱'],
      down(x,y){
        if(y>=550){
          if(x>=255){s.help();guide=true}
          else if(x<225&&trail.length>1)go(trail[trail.length-2]);
          return;
        }
        drag=true;walk(x,y,true);
      },
      move(x,y){if(drag)walk(x,y,false)},
      up(){drag=false},
      key(k){go(pos+({ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}[k]||0))},
      draw(c){
        sky(c,'#b2edeb','#91d575');
        for(let i=0;i<28;i++)toy(c,3,(i*97)%480,(i*49)%640,7+i%9,i%2?white:yellow,'badge');
        top(c,s,'带一二去找宝箱','顺着小路走，别碰到树篱');
        card(c,13,90,454,454,25,'#39896b');
        box(c,22,99,436,436,19,'#73c979');
        const width=step*.76;
        for(const [color,offset] of [['#317b56',6],['#ffd497',2],['#fff0c7',0]]){
          roads.forEach((near,i)=>{
            const [x,y]=at(i);
            box(c,x-width/2,y-width/2+offset,width,width,step*.14,color);
            for(const j of near)if(j>i){
              const [u,v]=at(j);
              box(c,x-width/2,y-width/2+offset,u-x+width,v-y+width,step*.14,color);
            }
          });
        }
        for(let a=1;a<n;a++)for(let b=1;b<n;b++){
          const x=29+step*a,y=106+step*b;
          oval(c,x,y,step*.099,'#48a161');
          oval(c,x-step*.03,y-step*.04,step*.05,'#9fe96c');
          if((a+b)%3===1)toy(c,3,x,y,step*.11,white,'badge');
        }
        for(const i of trail)oval(c,...at(i),step*.067,'#c79865');
        for(const i of roads[pos]){
          const [x,y]=at(i),[u,v]=at(pos);
          const lit=guide&&i===toward[pos],r=min(21,step*.2);
          if(i===goal){if(lit)halo(c,s,x,y,min(42,step*.39),'#ef9538');continue}
          if(lit)halo(c,s,x,y,r+4,'#ef9538');
          c.save();c.translate(x,y);c.rotate(Math.atan2(y-v,x-u));c.scale(r/20,r/20);
          oval(c,0,0,20,lit?yellow:'#b4eeca',ink,2);
          path(c,[[-6,-9],[6,0],[-6,9]],ink,5);c.restore();
        }
        const [u,v]=at(goal);
        c.save();c.translate(u,v);c.scale(min(1.35,step/80),min(1.35,step/80));
        box(c,-25,-17,50,38,7,'#f6864b',ink,3);
        box(c,-26,-20,52,19,7,'#ffb259',ink,3);
        box(c,-26,-5,52,7,2,yellow,ink,2);box(c,-7,-7,14,16,4,yellow,ink);
        oval(c,0,0,3,ink);sparkle(c,20,-21,9+sin(s.t*4)*4);c.restore();
        const [x,y]=at(pos),r=min(47,step*.31);
        if(!s.won){
          oval(c,x,y+r*.52,r,'#c6906a70',null,0,r*.35);
          s.api.face(c,0,x,y-abs(sin(min(.24,s.t-moved)*PI/.24))*r*.31,r*2.12);
        }else toy(c,1,u,v-25,29);
        button(c,126,'退一步',paper,'undo');button(c,354,'指路');
      }
    };
  });

  game('echo','记忆鼓点','节奏记忆',
    '先看亮起的小鼓，再照顺序敲一遍。忘记就点重播，点灯泡可以看下一拍。',
    '看完示范，按同样顺序敲鼓。',
    [['鼓手一二','节拍示范','敲响小鼓，亮起对应图案。'],['指挥布布','领拍','点下一拍，帮你找到要敲的小鼓。']],s=>{
    const n=s.level<=2?2:s.level<=8?3:s.level<=31?4:s.level<=60?5:6;
    const count=2+floor((s.level+5)/16);
    const beat=.95-s.level*.0035,cols=n<4?n:n===4?2:3;
    const pads=seq(n,i=>{
      const row=floor(i/cols),m=min(cols,n-row*cols);
      return [center(i%cols,m,cols===2?211:148),n<=3?342:259+row*176];
    });
    const notes=seq(count,()=>floor(s.api.random()*n));
    const stamps=s.level===1?seq(6):s.shuffle(seq(6));
    if(s.level<=2){notes[0]=s.level-1;notes[1]=2-s.level}
    if(notes[0]===notes[1]&&s.level<25)notes[1]=(notes[0]+1)%n;
    let index=0,show=0,start=.45,lit=-1,until=0,guide=false;
    function play(i){
      lit=i;until=s.t+beat*.7;
      s.api.sound(['hit','tap','good','hit','tap','good'][i]);
    }
    function press(i){
      if(show<=count||i<0||i>=n)return;
      if(notes[index]!==i){s.hit(...pads[i],false);guide=true;return}
      play(i);s.hit(...pads[i],true,null);index++;guide=false;
      if(index===count)s.win('一口气敲对了 '+count+' 拍！');
    }
    return {
      stats:()=>['鼓点 '+index+'/'+count,show<=count?'看示范':'轮到你',n+' 面鼓'],
      update(){
        if(show<=count&&s.t>=start+show*beat){
          if(show<count)play(notes[show]);
          show++;
        }
      },
      down(x,y){
        if(y>550){
          if(x<225){show=0;lit=-1;index=0;guide=false;start=s.t+.3;s.api.sound('tap')}
          if(x>255&&show>count){s.help();guide=true}
          return;
        }
        press(pads.findIndex(p=>dist(x,y,p)<(cols===2?95:73)));
      },
      key(k){if(/^[1-6]$/.test(k))press(+k-1)},
      draw(c){
        const demo=show<=count;
        sky(c,'#412b68','#e16682');
        for(let i=0;i<3;i++)path(c,[[i*240-20,0],[i*240+20,0],[370+i*54,540],[0+i*55,540]],null,0,'#fff2be17');
        for(let i=0;i<42;i++)sparkle(c,i*67%480,i*179%640,3+sin(s.t*3+i)*2,'#ffe7a5');
        for(let i=0;i<8;i++){
          oval(c,30+i*60,21,39,'#a33761',ink,2,42);
          oval(c,30+i*60,11,35,'#ee6681',null,0,43);
        }
        top(c,s,demo?'看一二敲鼓':'轮到你啦',demo?'记住发光的顺序':'按顺序敲一遍');
        const gap=min(62,427/count);
        notes.forEach((k,i)=>{
          const x=center(i,count,gap);
          oval(c,x,125,24,'#fff5e3',ink,2);
          if(demo?show===i+1:i<index||s.level<5||(i===index&&guide))toy(c,stamps[k],x,125,20,colors[stamps[k]],'badge');
          else text(c,x,125,i+1,18,'#95667c');
          if(!demo&&i<index)tick(c,x+16,141,10);
          if(demo?show===i+1:i===index)halo(c,s,x,125,26);
        });
        pads.forEach(([x,y],i)=>{
          const active=i===lit&&s.t<until,k=stamps[i];
          c.save();c.translate(x,y+(active?6:0));const scale=cols===2?1.1:.88;c.scale(scale,scale);
          oval(c,0,49,75,'#34144055',null,0,28);
          box(c,-70,-10,140,73,33,colors[k],ink,4);
          path(c,[[-63,26],[-44,55],[-24,34],[0,59],[24,34],[44,55],[63,26]],paper,4);
          oval(c,0,2,73,'#fff2ca',ink,3,54);
          oval(c,0,-9,73,active?yellow:paper,ink,3,54);
          oval(c,0,-9,63,active?white:colors[k]+'4a',colors[k],4,45);
          toy(c,k,0,-10,active?42:35,colors[k],'badge');
          if(active){halo(c,s,0,0,77);sparkle(c,-57,-57,17);sparkle(c,54,-50,21)}
          else if(!demo&&(guide||s.level===1)&&notes[index]===i)halo(c,s,0,0,75);
          c.restore();
        });
        button(c,126,'重播',paper,'undo');button(c,354,'下一拍',demo?'#d9c6dd':yellow);
      }
    };
  });

  game('odd','找不同','观察比较',
    '上下两张游园照有几处不同。看到不一样的图案，点上图或下图都可以。',
    '对照上下两张图，点不同的地方。',
    [['摄影师一二','双圈标记','同时圈出两张图里找到的差别。'],['侦探布布','放大线索','点提示，照亮一处还没找到的差别。']],s=>{
    const cols=2+min(3,floor((s.level+9)/23)),rows=s.level>45?3:2,n=cols*rows;
    const count=1+floor((s.level-1)/18),found=new Set();
    const first=s.level===1?[7,1,9,10]:s.shuffle(seq(toys.length)).slice(0,n);
    const other=first.slice();
    const changes=s.level===1?[1]:s.shuffle(seq(n)).slice(0,count);
    const twins=[4,3,5,1,0,2,8,6,7,14,11,10,0,3,9,2];
    for(const i of changes)other[i]=s.level===1?0:s.level>40?twins[first[i]]:(first[i]+1+floor(s.api.random()*15))%16;
    const at=(i,k)=>[center(i%cols,cols,412/cols),103+k*230+(floor(i/cols)+.5)*(206/rows)];
    const r=min(43,177/cols,82/rows);
    let guide=-1;
    return {
      stats:()=>['找到 '+found.size+'/'+count,'还剩 '+(count-found.size),'两张照片'],
      down(x,y){
        if(y>552&&abs(x-240)<106){guide=changes.find(i=>!found.has(i));s.help();return}
        const k=+(y>320),i=first.findIndex((_,j)=>dist(x,y,at(j,k))<r*1.28);
        if(i<0||found.has(i))return;
        if(first[i]===other[i]){s.hit(...at(i,k),false);return}
        found.add(i);guide=-1;
        s.hit(...at(i,k));s.hit(...at(i,1-k),true,null);
        if(found.size===count)s.win(count+' 处不同都被你发现啦！');
      },
      draw(c){
        sky(c,'#ffa697','#ffda8a');
        for(let y=0;y<650;y+=32)for(let x=0;x<490;x+=32)oval(c,x,y,3,'#fff6cf80');
        top(c,s,'找出 '+count+' 处不同','上图、下图都能点');
        [first,other].forEach((list,k)=>{
          const y=97+k*230;
          card(c,16,y-6,448,222,18);
          c.save();box(c,23,y,434,210,13,'#c0eaff');c.clip();
          oval(c,398,y+27,29,'#fff5a1');
          for(const x of [54,184,326])toy(c,14,x,y+26,32,white,'shadow');
          oval(c,128,y+216,250,'#a0e1a2',null,0,119);
          oval(c,374,y+215,260,'#7aceac',null,0,94);
          for(let a=0;a<12;a++)toy(c,3,36+a*38,y+198+(a%3)*3,8,a%2?white:pink,'badge');
          list.forEach((value,i)=>{
            const [u,v]=at(i,k);
            oval(c,u,v+r*.76,r*.85,'#4e476021',null,0,r*.22);
            const col=s.level>40?colors[shades[first[i]]]:colors[shades[value]];
            toy(c,value,u,v,r,col);
            if(found.has(i)){
              oval(c,u,v,r*1.14,null,white,7);oval(c,u,v,r*1.14,null,'#087953',4);
              tick(c,u+r*.76,v-r*.72,11);
            }else if(guide===i)halo(c,s,u,v,r*1.1,'#f38829');
          });
          c.restore();
        });
        button(c,240,'找一找');
      }
    };
  });

  game('paint','看样图涂色','图形涂色',
    '照着小画框里的样图，先点颜料，再点大画板的空格。每种颜料还有自己的印章，可以按图案来涂。',
    '选颜料，点空格。同色格子可以滑着涂。',
    [['画家一二','彩色印章','颜料和样图上印着一样的图案。'],['助手布布','找颜色','提示会标出空格和对应的颜料。']],s=>{
    const sheets=[
      ['小花','.1.','121','.1.'],['小鱼','..1.','2111','2111','..1.'],
      ['蝴蝶','1..1','1221','1221','1..1'],['小屋','.11.','1111','2332','2332'],
      ['小船','.12.','1122','3333','.33.'],['小树','.11.','1111','3113','.22.'],
      ['小熊','1...1','11111','12121','13331','.333.'],['爱心','.1.1.','11211','13231','.131.','..1..'],
      ['蘑菇','.111.','12121','11111','.333.','.343.'],['苹果','..42.','.111.','13111','11111','.1.1.'],
      ['郁金香','1.1.1','11211','.111.','3.3.4','.333.'],['蝴蝶结','1...1','13231','11211','.4.4.','4...4'],
      ['小猫','1....1','11..11','122221','131131','114411','.1111.'],['企鹅','..11..','.1221.','.1331.','123321','.1111.','44..44'],
      ['蛋糕','..42..','.1111.','133331','122221','133331','444444'],['小螃蟹','11..11','1.22.1','.1331.','411114','4.11.4','4....4'],
      ['太空船','..11..','.1221.','.1331.','.1221.','441144','..55..'],['冰淇淋','..11..','.1311.','222222','.5445.','..45..','..44..'],
      ['彩虹','..11..','.1221.','123321','234432','345543','45..54'],['小城堡','1.22.1','11..11','313313','333333','324423','554455']
    ];
    const group=s.level<10?0:s.level<24?3:s.level<36?6:s.level<56?8:s.level<76?12:16;
    const len=group===6?2:group<6?3:4;
    const [name,...rows]=sheets[group+(s.level-1)%len];
    const n=rows.length,side=324/n,small=134/n;
    const pattern=rows.join('').split('').map(Number),count=max(...pattern.filter(Boolean));
    const primary=floor((s.level-1)/len)%colors.length;
    const palette=s.level===1?[0,2]:[primary,...s.shuffle(seq(colors.length).filter(i=>i!==primary)).slice(0,count-1)];
    const squares=pattern.flatMap((v,i)=>v?[i]:[]),filled=new Set();
    const at=(i,gap=side,y=362)=>[center(i%n,n,gap),y+(floor(i/n)-(n-1)/2)*gap];
    const pot=i=>[center(i,count,min(92,430/count)),589];
    let choice=0,guide=s.level===1?squares[0]:-1,drag=false;
    function fill(x,y,tap){
      const i=squares.find(j=>abs(x-at(j)[0])<side/2&&abs(y-at(j)[1])<side/2);
      if(i===undefined||filled.has(i))return;
      if(pattern[i]!==choice+1){
        if(tap){s.hit(...at(i),false);guide=i}
        return;
      }
      filled.add(i);s.hit(...at(i),true,'tap');
      if(guide===i||s.level===1)guide=s.level===1?squares.find(j=>!filled.has(j))??-1:-1;
      if(filled.size===squares.length)s.win('完成啦！把这幅《'+name+'》送给布布吧。');
    }
    return {
      stats:()=>['涂色 '+filled.size+'/'+squares.length,name,count+' 种颜色'],
      down(x,y){
        if(y>=542){
          const i=palette.findIndex((_,j)=>dist(x,y,pot(j))<45);
          if(i>=0){choice=i;s.api.sound('tap')}
        }else if(y<187&&x>333){
          guide=squares.find(i=>!filled.has(i)&&(pattern[i]===choice+1))??squares.find(i=>!filled.has(i));
          s.help();
        }else if(y>193&&y<533){drag=true;fill(x,y,true)}
      },
      move(x,y){if(drag)fill(x,y,false)},
      up(){drag=false},
      draw(c){
        sky(c,'#fcd7a0','#ffae81');
        for(let i=0;i<18;i++)path(c,[[0,i*39],[480,i*39]],'#a05d3526',2);
        for(let i=0;i<2;i++)s.api.pet(c,i?'mint':'peach',i?405:76,i?58:77,i?91:119,s.won||s.t<s.cheer?'happy':'idle',s.t);
        text(c,76,158,'照样图涂',20);
        button(c,405,'提示',yellow,'bulb',143,112);
        card(c,158,12,164,164,15);
        box(c,170,24,140,140,6,'#f4e7cd');
        card(c,59,181,362,362,23);
        for(let i=0;i<6;i++){
          const x=i<3?29:451,y=230+i%3*126;
          oval(c,x,y,12,colors[i]+'99',null,0,17,.52);
          oval(c,x-10,y+20,5,colors[i]);
        }
        for(const i of squares){
          const [x,y]=at(i),[u,v]=at(i,small,94),k=palette[pattern[i]-1],color=colors[k];
          const done=filled.has(i),lit=i===guide;
          box(c,u-small/2+1,v-small/2+1,small-2,small-2,4,color,ink,1.2);
          toy(c,k,u,v,small*.32,white,'badge');
          box(c,x-side/2+2,y-side/2+2,side-4,side-4,side*.17,done?color:white,lit?'#fd8b26':ink,lit?5:2);
          if(done||lit||s.level<=3)toy(c,k,x,y,side*.26,done?white:color,'badge');
          else oval(c,x,y,3,'#d9c7b4');
          if(lit)sparkle(c,x+side*.29,y-side*.29,9+sin(s.t*5)*4,'#ef8833');
        }
        palette.forEach((k,i)=>{
          const [x,y]=pot(i),selected=choice===i;
          oval(c,x,y+4,35,'#893f494a');oval(c,x,y,35,white,ink,3);
          oval(c,x,y,29,colors[k],ink,1.5);toy(c,k,x,y,19,white,'badge');
          if(guide>=0&&pattern[guide]===i+1)halo(c,s,x,y,37);
          if(selected)tick(c,x+24,y-23,15);
        });
      }
    };
  });

  game('dots','连点成画','数字连线',
    '从 1 开始，按数字顺序点亮小星星，也可以一笔连过去。最后一颗亮起时，星座会变成一幅画。',
    '从 1 开始，按顺序点亮星星。',
    [['星星画家一二','星光笔','数到最后一颗星，点亮整幅画。'],['领航员布布','星光指引','帮你找到下一颗要点的星星。']],s=>{
    const pictures=[
      ['小屋',5,6,[5,0],[10,4],[10,10],[0,10],[0,4]],
      ['小船',5,7,[0,6],[2,6],[2,0],[7,4],[5,6],[10,6],[8,9],[2,9]],
      ['钻石',5,4,[2,1],[8,1],[10,4],[5,10],[0,4]],
      ['皇冠',5,7,[0,2],[3,5],[5,1],[7,5],[10,2],[9,9],[1,9]],
      ['小鱼',4,5,[0,5],[3,2],[6,2],[8,4],[10,2],[10,8],[8,6],[6,8],[3,8]],
      ['爱心',5,5,[5,2],[7,0],[10,2],[10,5],[5,10],[0,5],[0,2],[3,0]],
      ['星星',5,5,[5,0],[6.5,3.5],[10,4],[7.5,6.5],[8,10],[5,8],[2,10],[2.5,6.5],[0,4],[3.5,3.5]],
      ['猫咪',5,6,[0,0],[3,3],[7,3],[10,0],[10,7],[8,9],[2,9],[0,7]],
      ['松树',5,6,[5,0],[9,4],[7,4],[10,8],[6,8],[6,10],[4,10],[4,8],[0,8],[3,4],[1,4]],
      ['火箭',5,5,[5,0],[8,3],[8,6],[10,9],[7,8],[5,10],[3,8],[0,9],[2,6],[2,3]],
      ['小兔',5,7,[1,0],[3,0],[5,4],[7,0],[9,0],[8,4],[10,6],[9,9],[5,10],[1,9],[0,6],[2,4]],
      ['蝴蝶',5,5,[5,3],[1,0],[0,3],[2,5],[0,7],[2,10],[5,7],[8,10],[10,7],[8,5],[10,3],[9,0]],
      ['蘑菇',5,8,[0,5],[1,2],[3,0],[7,0],[9,2],[10,5],[7,5],[8,9],[5,10],[2,9],[3,5]],
      ['小鸭',6,7,[0,3],[2,2],[3,0],[5,0],[6,2],[6,5],[9,5],[10,3],[10,7],[7,9],[4,9],[2,7],[2,4]],
      ['枫叶',5,6,[5,0],[7,3],[9,2],[8,5],[10,5],[8,8],[6,8],[6,10],[4,10],[4,8],[2,8],[0,5],[2,5],[1,2],[3,3]]
    ];
    const first=min(10,floor((s.level-1)/8)),range=min(5,3+floor(s.level/12));
    const [name,fx,fy,...vertices]=pictures[first+(s.level-1)%range];
    const flip=s.level>1&&s.api.random()<.5;
    const width=34-(s.level-1)%5;
    const point=([x,y])=>[240+width*(flip?5-x:x-5),141+34*y];
    const points=vertices.map(point);
    // Split longer edges first. Keep enough room between the numbered stars
    // for a finger, even on pictures with narrow ears or a tail.
    const target=5+floor(s.level/8);
    while(points.length<target){
      let best=-1,tall=0;
      for(let j=0;j<points.length;j++){
        const [x,y]=points[j],[a,b]=points[(j+1)%points.length],d=hypot(a-x,b-y);
        if(d>tall&&points.every(p=>dist((x+a)/2,(y+b)/2,p)>55)){tall=d;best=j}
      }
      if(best<0)break;
      const [x,y]=points[best],[a,b]=points[(best+1)%points.length];
      points.splice(best+1,0,[(a+x)/2,(b+y)/2]);
    }
    if(s.level>1){
      if(s.api.random()<.5)points.reverse();
      points.push(...points.splice(0,floor(s.api.random()*points.length)));
    }
    const n=points.length,tint=colors[floor((s.level-1)/range)%colors.length];
    let index=0,guide=false,drag=false;
    function join(x,y,tap){
      if(dist(x,y,points[index])<31){
        s.hit(...points[index],true,'tap');index++;guide=false;
        if(index===n)s.win('星星连成了'+name+'！');
      }else if(tap&&points.slice(index+1).some(p=>dist(x,y,p)<26)){
        s.hit(x,y,false);guide=true;
      }
    }
    return {
      stats:()=>['星星 '+index+'/'+n,s.won?name:'下一颗 '+(index+1),'连点成画'],
      down(x,y){
        if(y>550){
          if(x>255){guide=true;s.help()}
          else if(index&&x<225){index--;s.api.sound('tap')}
        }else{drag=true;join(x,y,true)}
      },
      move(x,y){if(drag)join(x,y,false)},
      up(){drag=false},
      draw(c){
        sky(c,'#202b66','#744fa0');
        for(let i=0;i<85;i++)sparkle(c,i*83%480,i*131%540,2+1.5*sin(i+s.t*2),'#fffbeaba');
        for(let i=0;i<2;i++)for(let j=0;j<8;j++)oval(c,j*74,588-18*i,63,i?'#c1d4ff72':'#919cf9',null,0,35+sin(s.t+j)*6);
        top(c,s,index?'按顺序点星星':'先点数字 1',s.won?name:'下一颗  '+(index+1)+'  /  '+n);
        if(index>1){
          const line=points.slice(0,index);
          path(c,line,'#ffb34675',16,s.won?tint:null);path(c,line,yellow,7,s.won?tint:null);
          path(c,line,white,2);
        }
        if(s.won){
          s.api.face(c,1,...point([fx,fy]),71);
          points.forEach(([x,y])=>sparkle(c,x,y,16+4*sin(s.t*7)));
        }else{
          points.forEach(([x,y],i)=>{
            if(i<index){toy(c,1,x,y,16,yellow,'badge');return}
            const lit=i===index&&(guide||!index||s.level<=8);
            if(lit)halo(c,s,x,y,28);
            oval(c,x,y,22,lit?yellow:paper,'#563f78',3);
            text(c,x,y,i+1,25,'#393564');
          });
        }
        button(c,126,'退一笔',paper,'undo');button(c,354,'下一颗');
      }
    };
  });

  game('shadow','影子配对','轮廓识别',
    '帮彩色玩具找到它的影子。可以先后点选玩具和影子，也可以把它们拖到一起。',
    '把彩色玩具和相同形状的影子配成一对。',
    [['玩偶师一二','牵线','点选玩具，拖出一条彩色丝带。'],['灯光师布布','聚光灯','点灯泡，照亮一对玩具和影子。']],s=>{
    const n=2+min(4,floor((s.level+9)/21)),cols=n<=3?n:n===4?2:3;
    const objects=s.level===1?[7,1]:s.shuffle(seq(toys.length)).slice(0,n);
    if(s.level>60)objects.splice(0,3,...s.shuffle([6,7,8]));
    for(let i=3;i<n;i++)if(objects.indexOf(objects[i])<i)objects[i]=seq(toys.length).find(k=>!objects.includes(k));
    const shade=s.shuffle(objects.slice());
    if(shade.every((k,i)=>objects[i]===k))shade.push(shade.shift());
    const tiles=[...objects,...shade].map((k,i)=>{
      const row=floor(i%n/cols),side=+(i>=n),j=i%n;
      const x=center(j%cols,min(cols,n-row*cols),420/cols);
      const y=(n<=3?200:143+row*108)+side*232;
      const turn=s.level<37?0:(s.api.random()-.5)*min(1.55,s.level/60);
      return {k,x,y,side,turn};
    });
    const done=new Set(),size=n<=3?(n===2?76:56):44;
    let chosen=null,ghost=null,guide=-1;
    const tile=(x,y)=>tiles.find(p=>!done.has(p.k)&&abs(x-p.x)<min(210/cols-1,size+22)&&abs(y-p.y)<size+10);
    function choose(p){
      if(!p)return;
      if(!chosen||p.side===chosen.side){
        chosen=p;guide=-1;s.api.sound('tap');
      }else if(p.k!==chosen.k){
        s.hit(p.x,p.y,false);guide=chosen.k;
      }else{
        done.add(p.k);s.hit(p.x,p.y);s.hit(chosen.x,chosen.y,true,null);
        chosen=null;guide=-1;
        if(done.size===n)s.win(n+' 个玩具都找到影子啦！');
      }
    }
    return {
      stats:()=>['配对 '+done.size+'/'+n,'还剩 '+(n-done.size),chosen?chosen.side?'找玩具':'找影子':'选一对'],
      down(x,y){
        if(y>551&&abs(x-240)<110){guide=chosen?.k??objects.find(k=>!done.has(k));s.help();return}
        choose(tile(x,y));
      },
      move(x,y){if(chosen)ghost=[x,y]},
      up(x,y){
        const p=tile(x,y);
        if(ghost&&p&&p.side!==chosen?.side)choose(p);
        ghost=null;
      },
      draw(c){
        sky(c,'#72c9d3','#324467');
        for(let i=0;i<9;i++)path(c,[[240,320],[-180+120*i,0],[-140+120*i,0]],null,0,'#fff7c029');
        top(c,s,'帮玩具找影子',chosen?chosen.side?'点相同的玩具':'点相同的影子':'点一对，或拖到一起');
        for(let i=0;i<2;i++){
          const y=90+i*232;
          box(c,14,y,452,218,25,i?'#223257':'#fff3d3',ink,3);
          for(const x of [27,453])for(let j=0;j<9;j++)oval(c,x,y+18+j*23,4,j%2?pink:yellow);
        }
        for(const p of tiles){
          const {k,x,y,side,turn}=p;
          const paired=done.has(k),dark=side&&!paired;
          const color=dark?'#232540':colors[shades[k]];
          oval(c,x,y+4,size+5,'#32234442');
          oval(c,x,y,size+5,side?'#e5e6ff':white,paired?'#40c49e':side?'#a3a4f5':'#f2b87f',3);
          if(chosen===p||guide===k)halo(c,s,x,y,size+5,'#ffb62f');
          c.save();c.translate(x,y);c.rotate(turn);toy(c,k,0,0,size*.87,color,dark?'shadow':'toy');c.restore();
          if(paired)tick(c,x+size*.71,y+size*.61);
        }
        if(ghost&&chosen){
          path(c,[[chosen.x,chosen.y],ghost],white,10);
          path(c,[[chosen.x,chosen.y],ghost],yellow,6);
          toy(c,chosen.k,...ghost,32);
        }
        button(c,240,'照一照');
      }
    };
  });
})();
