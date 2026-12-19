(() => {
  'use strict';
  const ink='#53373c', paper='#fffbee', gold='#ffd771', mint='#8ee1be', pink='#ff9f98', blue='#87cef7';
  const tau=Math.PI*2, {sin,cos,min,max,floor,abs}=Math;
  const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
  const inside=(x,y,a,b,w,h)=>abs(x-a)<=w/2&&abs(y-b)<=h/2;
  const across=(i,n,w=440)=>240+w*((i+.5)/n-.5);
  function paint(c,col,edge,width){
    if(col){c.fillStyle=col;c.fill();}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke();}
  }
  function oval(c,x,y,rx,col,ry=rx,edge=ink,w=2.5,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);paint(c,col,edge,w);
  }
  function box(c,x,y,w,h,col,r=16,edge=ink,lw=2.5){
    c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);paint(c,col,edge,lw);
  }
  function line(c,pts,col=ink,w=3,fill){
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
    if(fill)c.closePath();paint(c,fill,col,w);
  }
  function label(c,str,x,y,size=22,color=ink,width=460){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
    c.font='bold '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    c.fillText(String(str),x,y+1,width);
  }
  function key(c,x,y,w,h,col,str='',size=23,lit=false){
    if(lit)box(c,x,y,w+9,h+9,'#fff081',21,'#e98b25',3);
    box(c,x,y+5,w,h,'#b2745d',17);box(c,x,y,w,h,col,17);
    box(c,x,y-h/2+6,w-23,3,'#ffffff91',2,null);
    if(str!=='')label(c,str,x,y,size,ink,w-12);
  }
  function star(c,x,y,r,col=gold){
    line(c,seq(10,i=>[x+sin(i*tau/10)*r*(i%2?.51:1),y-cos(i*tau/10)*r*(i%2?.51:1)]),ink,2,col);
  }
  function lawn(c,t){
    for(let j=0;j<3;j++){
      const x=60+j*192+sin(t*.42+j)*9,y=155+j%2*71;
      for(let k=0;k<3;k++)oval(c,x+k*26,y,k===1?34:26,'#ffffffa0',k===1?30:19,null);
    }
    for(let i=0;i<4;i++)oval(c,i*176,490,184,i%2?'#a7dda4':'#8dd6ac',148+i%3*24,null);
    for(let j=0;j<26;j++)oval(c,j*21,408+(j*37)%147,4,'#fff6be',7,null,0,.55);
  }

  // Each picture fits a 64 by 64 tile. Shared silhouettes keep the basket examples legible.
  const groups=['水果','文具','衣物','交通工具'];
  const names=['苹果','橘子','葡萄','梨','铅笔','书本','尺子','剪刀','上衣','袜子','帽子','手套','汽车','小船','飞机','火车'];
  function picture(c,k,x,y,size){
    c.save();c.translate(x,y);c.scale(size/64,size/64);
    switch(k){
      case 0:case 1:case 3:{
        const col=['#ff766b','#ffb345',null,'#b8db65'][k];
        if(k===0){
          c.beginPath();c.moveTo(0,-16);c.bezierCurveTo(-39,-35,-27,34,0,22);
          c.bezierCurveTo(27,34,39,-35,0,-16);paint(c,col,ink,3);
        }else if(k===1)oval(c,0,4,24,col,22);
        else{
          c.beginPath();c.moveTo(0,-20);c.bezierCurveTo(-15,-20,-10,-6,-19,3);
          c.bezierCurveTo(-35,33,35,33,19,3);c.bezierCurveTo(10,-6,15,-20,0,-20);paint(c,col,ink,3);
        }
        line(c,[[0,-15],[-3,-28]],ink,4);oval(c,8,-23,10,'#80ce83',5,ink,2,-.35);
        oval(c,-11,1,3,'#fff7ca',6,null,0,.4);break;
      }
      case 2:
        line(c,[[0,-13],[5,-28]],ink,4);oval(c,-8,-22,12,'#88d87b',6,ink,2,.3);
        for(const [a,b] of [[0,18],[-9,5],[10,5],[-16,-10],[16,-10],[0,-10]]){
          oval(c,a,b,10,'#ae88ec');oval(c,a-3,b-3,2.5,paper,2.5,null);
        }break;
      case 4:
        c.rotate(.7);box(c,0,-7,18,45,gold,4);box(c,0,-23,18,12,pink,3);
        line(c,[[-9,15],[0,31],[9,15]],ink,2,paper);line(c,[[0,22],[0,28]],ink,4);
        line(c,[[-3,-12],[-3,10]],'#dc883a',3);break;
      case 5:
        box(c,0,1,45,53,blue,6);box(c,0,20,45,12,paper,5);
        line(c,[[-13,-23],[-13,12]]);star(c,4,-6,11);break;
      case 6:
        c.rotate(-.7);box(c,0,0,57,22,gold,3);
        for(let i=0;i<7;i++)line(c,[[i*7-21,-10],[i*7-21,i%2?-4:1]],ink,2);break;
      case 7:
        for(const a of [-1,1]){
          line(c,[[a*13,11],[-a*15,-27],[-a*3,-20]],ink,3,'#d7e5f5');
          oval(c,a*12,15,11,pink,12);oval(c,a*12,15,5,paper,6);
        }oval(c,0,-3,4,gold);break;
      case 8:
        line(c,[[-10,-24],[-30,-11],[-22,3],[-15,-2],[-15,25],[15,25],[15,-2],[22,3],[30,-11],[10,-24],[0,-15]],ink,3,pink);
        star(c,0,4,10,paper);break;
      case 9:
        c.rotate(.22);box(c,6,-4,25,45,blue,8);box(c,-3,16,43,22,blue,11);
        box(c,6,-21,30,13,paper,5);line(c,[[-9,6],[-9,25]],ink,2);break;
      case 10:
        oval(c,0,-5,23,gold,19);oval(c,0,-24,5,pink);
        box(c,0,6,47,10,pink,3);oval(c,0,13,30,gold,7);break;
      case 11:
        oval(c,-15,6,13,mint,8,ink,3,.68);box(c,5,-4,32,42,mint,16);
        box(c,5,20,34,14,paper,5);star(c,5,-4,10);break;
      case 12:
        box(c,0,0,39,36,blue,12);line(c,[[0,-18],[0,0]]);
        box(c,0,8,57,22,pink,8);for(const a of [-16,16])oval(c,a,18,7,paper,7,ink,5);break;
      case 13:
        line(c,[[0,8],[0,-28],[23,3],[0,3]],ink,3,gold);
        line(c,[[-28,8],[28,8],[15,23],[-15,23]],ink,3,pink);oval(c,-1,15,4,paper);break;
      case 14:
        c.rotate(-.65);line(c,[[-27,-13],[-17,-4],[-6,-4],[-15,-25],[-6,-25],[11,-5],[26,-5],[31,0],[26,5],[11,5],[-6,25],[-15,25],[-6,4],[-17,4],[-27,13],[-23,0]],ink,2.5,paper);
        oval(c,21,0,4,blue);break;
      case 15:
        box(c,-13,-6,24,36,gold,3);box(c,-13,-13,12,12,paper,2);
        box(c,14,-9,9,19,ink,2);box(c,11,2,29,20,mint,6);box(c,0,12,57,10,pink,3);
        for(const a of [-17,0,17])oval(c,a,19,7,paper,7,ink,4);break;
    }
    c.restore();
  }

  function lesson(id,title,genre,help,hint,skills,sky,make){
    window.addParkGame(id,title,'儿童',genre,help,hint,false,skills);
    window.register(id,api=>{
      const level=max(1,min(100,api.level||1)),tier=floor((level-1)/10);
      const total=id==='sort'?5+tier:3+floor(tier/3);
      let completed=0,stars=0,clean=true,done=false,rest=0,notice='',linger=0,round;
      const state={
        t:0,level,tier,api,
        int:(a,b)=>a+floor(api.random()*(b+1-a)),
        mix(values){
          const list=values.slice();
          for(let i=list.length-1;i>0;i--){const j=state.int(0,i);[list[i],list[j]]=[list[j],list[i]];}
          return list;
        },
        say(msg){notice=msg;linger=1.35;api.sound('tap');},
        retry(msg){clean=false;state.say(msg);},
        pass(msg){
          completed++;if(clean)stars++;
          notice=msg;rest=linger=id==='sort'?.42:.68;
          api.sound('good');hud();
        }
      };
      function hud(){api.hud('完成 '+completed+'/'+total,'星星 '+stars,'第 '+level+' 关');}
      const factory=make(state,total);
      round=factory(0);hud();
      function down(x,y){
        if(done||rest>0)return;
        linger=0;
        const i=x<240?0:1;
        if(inside(x,y,i?352:128,588,208,66))round.assist(i);
        else round.down(x,y);
      }
      return {
        down,
        move(x,y){if(!done&&rest<=0)round.move?.(x,y);},
        up(x,y){if(!done&&rest<=0)round.up?.(x,y);},
        update(dt){
          if(done)return;
          state.t+=dt;linger-=dt;round.update?.(dt);
          if(rest>0&&(rest-=dt)<=0){
            if(completed===total){
              done=true;api.end(100*total+stars*20,true,'完成了 '+total+' 题，'+stars+' 题一次答对！');
            }else{clean=true;round=factory(completed);}
          }
        },
        draw(c){
          c.save();c.lineCap='round';c.lineJoin='round';
          const g=c.createLinearGradient(0,0,0,590);
          g.addColorStop(0,sky);g.addColorStop(1,paper);c.fillStyle=g;c.fillRect(0,0,480,640);
          round.draw(c);
          box(c,240,53,346,79,rest>0?'#d9ffd4':paper,25);
          label(c,round.title(),240,39,27,ink,266);
          label(c,linger>0?notice:round.tip(),240,72,18,rest>0?'#146847':'#864c40',268);
          for(let i=0;i<2;i++){
            const x=i?430:50;
            oval(c,x,53,42,i?'#cff6e5':'#ffe2ca');
            api.pet(c,i?'mint':'peach',x,53,78,rest>0?'happy':'idle',state.t);
            const bx=i?352:128;
            key(c,bx,588,206,64,i?mint:gold);
            api.face(c,i,bx-66,587,45);label(c,skills[i][1],bx+23,588,22,ink,136);
          }
          if(rest>0)for(let i=0;i<10;i++){
            const a=i*2.4,r=175-145*rest;
            star(c,240+sin(a)*r,286+cos(a)*r,8+5*rest,i%2?gold:paper);
          }
          c.restore();
        }
      };
    });
  }

  lesson('count','看图数数','水果点数',
    '数一数牌子上的水果有几个，点下方的数字。可以先逐个点水果做标记，数错了还能重数。',
    '看上方的小图，只数和它一样的水果。',
    [['果农一二','圈一圈','圈出所有要数的水果。'],['果篮布布','一起数','给要数的水果按顺序标上数字。']],
    '#90dcf8',s=>q=>{
      const kind=(s.int(0,3)+q)%4,cap=4+s.tier,extras=s.tier<2?0:s.int(1,min(7,s.tier));
      const n=s.level===1?q+2:s.int(max(1,cap-5),cap);
      const list=s.mix([...seq(n,()=>kind),...seq(extras,()=>(kind+s.int(1,min(3,s.tier-1)))%4)]);
      const cols=min(5,Math.ceil(Math.sqrt(list.length*1.5))),rows=Math.ceil(list.length/cols);
      const d=min(117,400/cols,262/rows);
      const cells=list.map((k,i)=>({
        k,x:240+(i%cols-(min(cols,list.length-floor(i/cols)*cols)-1)/2)*d,
        y:295+(floor(i/cols)-(rows-1)/2)*d
      }));
      const choices=s.tier<4?3:4,start=max(1,min(n-s.int(0,choices-1),cap-choices+1));
      const options=s.mix(seq(choices,i=>start+i));
      let marked=[],ring=false,answer=-1;
      return {
        title:()=>names[kind]+'有几个？',tip:()=>marked.length?'数到了 '+marked.length+' 个':'点水果做标记，再选数字',
        assist(i){
          if(!i){ring=true;s.say('找带金圈的水果');}
          else{marked=cells.filter(a=>a.k===kind);s.say('一共 '+n+' 个');}
        },
        down(x,y){
          const cell=cells.find(a=>inside(x,y,a.x,a.y,d,d));
          if(cell){
            if(cell.k!==kind){s.say('只数'+names[kind]+'哦');return;}
            if(marked.includes(cell))marked.splice(marked.indexOf(cell),1);else marked.push(cell);
            s.api.sound('tap');return;
          }
          const j=options.findIndex((_,i)=>inside(x,y,across(i,choices),490,440/choices-10,86));
          if(j<0)return;
          if(options[j]===n){answer=n;marked=cells.filter(a=>a.k===kind);s.pass('对啦！一共 '+n+' 个');}
          else s.retry(options[j]<n?'还有哦，再找找':'数多啦，再数一遍');
        },
        draw(c){
          lawn(c,s.t);
          box(c,240,288,436,292,'#fffae2',32,'#a26a45',5);
          for(let i=0;i<2;i++)line(c,[[62+i*356,130],[62+i*356,154]],'#a26a45',9);
          box(c,240,132,145,55,'#ffd98a',24);picture(c,kind,202,130,52);label(c,'×  ?',267,132,30);
          for(const a of cells){
            const index=marked.indexOf(a);
            if(ring&&a.k===kind)oval(c,a.x,a.y,d*.47,'#fff1a1',d*.47,'#ec9c22',3);
            picture(c,a.k,a.x,a.y,d*.84);
            if(index>=0){
              const x=a.x+d*.25,y=a.y+d*.23;
              oval(c,x,y,15,mint);label(c,index+1,x,y,17);
            }
          }
          options.forEach((v,j)=>key(c,across(j,choices),490,440/choices-10,84,answer===v?mint:paper,v,40));
        }
      };
    });

  lesson('math','加减小铺','加减运算',
    '照着订单给盒子加水果或取出水果，再点交货。减号表示拿走，盒子空了就是 0。',
    '点 ＋ 或 − 改变数量，装好后点交货。',
    [['店长一二','看订单','亮出要装满的位置，多出的水果会被划掉。'],['店员布布','帮一步','朝答案移动一个水果，最后由你交货。']],
    '#ffcbac',s=>q=>{
      const limit=s.tier<2?5:s.tier<5?10:s.tier<8?15:20;
      const sub=s.level>10&&(s.level<=20||(q+s.level)%2===0);
      const big=s.level===1?3+q:s.int(max(2,limit-6),limit);
      const b=s.level===1?1+q:s.int(1,sub?big:big-1);
      const a=sub?big:big-b,goal=sub?a-b:big,fruit=s.int(0,3);
      let value=a,guide=false,flash=-1;
      function change(delta){
        const next=max(0,min(limit,value+delta));
        if(next===value){s.say(value?'装满啦':'盒子空啦');return;}
        value=next;flash=s.t;s.api.sound('tap');
      }
      return {
        title:()=>a+(sub?' − ':' + ')+b+' = ?',tip:()=>sub?'从盒里拿走 '+b+' 个':'再装进 '+b+' 个',
        assist(i){
          if(!i){guide=true;s.say(goal?'把绿色格子装满':'把水果全部拿走');}
          else if(value===goal)s.say('装好啦，点交货');
          else change(Math.sign(goal-value));
        },
        down(x,y){
          if(inside(x,y,87,479,122,90))change(-1);
          if(inside(x,y,393,479,122,90))change(1);
          if(inside(x,y,240,479,158,90)){
            if(value===goal)s.pass('交货成功！答案是 '+goal);
            else s.retry(value<goal?'还差一点，点 ＋':'多装了，点 −');
          }
        },
        draw(c){
          for(let i=0;i<8;i++)box(c,i*60+30,39,61,195,i%2?'#fff2d4':'#ff8379',25,'#b85e45',2);
          box(c,240,477,500,331,'#df9662',2);
          for(let i=0;i<7;i++)line(c,[[0,334+i*44],[480,334+i*44]],'#bd784b',2);
          box(c,240,282,439,271,'#ffd493',24);
          box(c,240,283,419,249,'#bd784c',17);
          const rows=limit/5,d=min(81,235/rows);
          for(let i=0;i<limit;i++){
            const x=78+81*(i%5),y=282+(floor(i/5)-(rows-1)/2)*d;
            box(c,x,y,74,d-6,guide&&i<goal?'#b1efd0':'#fff1ce',13,'#8a5336',2);
            if(i<value)picture(c,fruit,x,y,d*(i===value-1&&s.t-flash<.2?1:.9));
            if(guide&&i>=goal&&i<value)line(c,[[x-21,y+18],[x+21,y-18]],'#c43333',5);
          }
          box(c,240,143,155,45,paper,18);picture(c,fruit,200,140,42);label(c,'× '+value,261,142,28);
          key(c,87,479,120,86,pink,'−',52);key(c,393,479,120,86,blue,'＋',46);
          key(c,240,479,157,86,mint,'交货',29);
        }
      };
    });

  lesson('clock','认识时钟','拨动指针',
    '把钟拨到上方的时间。选红色短针调小时，选蓝色长针调分钟，点钟面数字或沿着钟面拖动。两根针都对了就过关。',
    '先调红色短针，再调蓝色长针。调好后松手。',
    [['钟表一二','指路灯','点亮当前指针要找的刻度。'],['报时布布','报时','显示现在拨到的时间。']],
    '#bbb7f3',s=>{
      const step=[60,60,30,30,15,15,10,5,5,5][s.tier];
      const hours=s.mix(seq(12)),red='#de4949',navy='#18669b';
      const time=(h,m)=>(h||12)+' : '+String(m).padStart(2,'0');
      return q=>{
        const targetH=s.level===1?[3,6,9][q]:hours[q];
        const targetM=s.tier<2?0:s.int(1,60/step-1)*step;
        let h=s.level===1?[8,3,6][q]:s.int(1,11),m=0;
        if(h===targetH)h=h%11+1;
        let hand=0,drag=false,lit=false,report=false,won=false;
        const pos=(k,r)=>[240+sin(k*tau/12)*r,278-cos(k*tau/12)*r];
        function turn(x,y){
          if(Math.hypot(x-240,y-278)<25)return;
          const n=(Math.round(Math.atan2(x-240,278-y)*6/Math.PI)+12)%12;
          if(hand)m=n*5;else h=n;
        }
        return {
          title:()=> '拨到  '+time(targetH,targetM),
          tip:()=>report?'现在是  '+time(h,m):hand?'蓝色长针指分钟':'红色短针指小时',
          assist(i){
            if(!i){lit=true;s.say('点亮起来的刻度');}
            else{report=true;s.say('现在是  '+time(h,m));}
          },
          down(x,y){
            drag=false;
            if(inside(x,y,240,500,438,70)){
              hand=+(x>=240);s.api.sound('tap');return;
            }
            const r=Math.hypot(x-240,y-278);
            if(r>185||r<25)return;
            drag=true;turn(x,y);s.api.sound('tap');
          },
          move(x,y){if(drag)turn(x,y);},
          up(x,y){
            if(!drag)return;
            drag=false;turn(x,y);
            if(h===targetH&&m===targetM){won=true;s.pass('时间到！ '+time(h,m));}
            else if(!hand&&h===targetH){hand=1;s.say('小时对啦，再拨分钟');}
            else if(hand&&m===targetM){hand=0;s.say('分钟对啦，再拨小时');}
            else s.retry(hand?'看看蓝色的分钟':'看看红色的小时');
          },
          draw(c){
            for(let i=0;i<16;i++)star(c,26+(i*251)%440,122+i*25,5+i%4,'#fff7bd');
            oval(c,240,284,175,'#9175bf');oval(c,240,278,175,'#ffd274');oval(c,240,278,162,paper);
            for(let k=0;k<60;k++)line(c,[pos(k/5,155),pos(k/5,k%5?150:145)],k%5?'#cea894':ink,k%5?2:4);
            for(let k=0;k<12;k++){
              const [x,y]=pos(k,125);
              if(lit&&k===(hand?targetM/5:targetH))oval(c,x,y,21+2*sin(s.t*6),gold);
              label(c,hand?String(k*5).padStart(2,'0'):k||12,x,y,26,hand?navy:red);
            }
            const needle=(k,r,w,col)=>{
              line(c,[pos(k,-13),pos(k,r)],paper,w+5);line(c,[pos(k,-13),pos(k,r)],col,w);
              oval(c,...pos(k,r),w*.72,col,w*.72,paper,2);
            };
            needle(m/5,104,8,navy);needle(h+m/60,73,14,red);
            oval(c,240,278,10,won?mint:gold);
            for(let i=0;i<2;i++){
              const x=i?352:128;
              key(c,x,500,204,66,i?blue:pink,'',22,i===hand);
              line(c,[[x-73,513],[x-73,513-(i?32:21)]],i?navy:red,i?6:10);
              label(c,i?'长针 · 分':'短针 · 时',x+17,500,23);
            }
          }
        };
      };
    });

  lesson('sort','物品分类','整理玩具',
    '把中间的物品送进同一类的篮子。看看篮子上的小图，直接点篮子，或者把物品拖进去。',
    '看篮子上的例子，把同类的物品放在一起。',
    [['收纳一二','找同伴','把同类篮子的例图换成手里的物品。'],['整理布布','亮篮子','点亮应该放入的篮子。']],
    '#a9e5dc',(s,total)=>{
      const n=s.tier<3?2:s.tier<7?3:4;
      const bins=s.mix(seq(4)).slice(0,n);
      const samples=bins.map(k=>k*4+s.int(0,3));
      const order=s.mix(seq(total,i=>i%n));
      if(s.level<=4&&order[0]===order[1]){
        const other=order.findIndex(i=>i!==order[0]);
        [order[1],order[other]]=[order[other],order[1]];
      }
      const deck=samples.map(a=>s.mix(seq(3,i=>floor(a/4)*4+(a+i+1)%4)));
      return q=>{
        const correct=order[q],item=s.level<=4&&q<2?samples[correct]:deck[correct][order.slice(0,q).filter(i=>i===correct).length%3];
        let guide=false,lit=false,drag=null,land=null;
        const bw=440/n-10;
        const bin=(x,y)=>bins.findIndex((_,i)=>inside(x,y,across(i,n),444,bw+6,182));
        function put(i){
          if(i<0)return;
          if(i===correct){land=s.t;s.pass(names[item]+'是'+groups[bins[i]]+'！');}
          else s.retry('再看看篮子上的小图');
        }
        return {
          title:()=>names[item]+'放哪里？',tip:()=> '点篮子，或拖进去',
          assist(i){if(i)lit=true;else guide=true;s.say('找到'+groups[bins[correct]]+'篮');},
          down(x,y){
            drag=null;
            if(inside(x,y,240,212,212,210)){drag=[x,y];s.api.sound('tap');}
            else put(bin(x,y));
          },
          move(x,y){if(drag)drag=[x,y];},
          up(x,y){if(drag){drag=null;put(bin(x,y));}},
          draw(c){
            box(c,240,476,500,360,'#ffddab',4);
            for(let i=0;i<8;i++)line(c,[[i*63-10,296],[i*84-74,640]],'#efb982',3);
            box(c,240,214,222,204,'#c79366',24);box(c,240,208,222,204,paper,24);
            for(const x of [149,331])oval(c,x,123,5,gold);
            line(c,[[230,325],[240,335],[250,325]],ink,5);
            bins.forEach((k,i)=>{
              const x=across(i,n),col=[pink,blue,gold,mint][k];
              const y=drag&&bin(...drag)===i?428:442;
              if(lit&&i===correct)box(c,x,y,bw+5,181,'#fff686',23,'#df8b21',4);
              oval(c,x,y+83,bw*.49,'#be804566',10,null);
              box(c,x,y+10,bw-6,139,col,20);box(c,x,y-58,bw,33,col,11);
              box(c,x,y-58,bw-14,16,'#845649',8,null);
              box(c,x,y+15,bw-14,105,paper,14);
              picture(c,guide&&i===correct?item:samples[i],x,y-4,72);
              label(c,groups[k],x,y+46,21,ink,bw-20);
            });
            const t=land===null?0:min(1,(s.t-land)*3);
            const [x,y]=drag||[240+(across(correct,n)-240)*t,209+sin(s.t*3)*3+176*t];
            if(t<1)picture(c,item,x,y,157-123*t);
          }
        };
      };
    });

  const shapeColors=[pink,blue,mint,gold,'#b39af6','#ffaf60'];
  function shape(c,k,x,y,r){
    const col=shapeColors[k];
    if(k===0)oval(c,x,y,r,col);
    else if(k===2)box(c,x,y,r*1.84,r*1.84,col,5);
    else if(k===3)star(c,x,y,r*1.1,col);
    else{
      const n=k===1?3:k===4?4:6;
      line(c,seq(n,i=>[x+sin(i*tau/n)*r,y-cos(i*tau/n)*r+(n===3?r*.17:0)]),ink,2.8,col);
    }
  }
  lesson('pattern','图形规律','接龙填空',
    '车厢上的图形一组一组重复。顺着小火车看，点下面的图形，把问号补完整。',
    '先找重复的一组，再补金色的空位。',
    [['列车长一二','分一组','用相同颜色标出每组里相同的位置。'],['乘务员布布','往前看','星星会标出上一组里对应的图形。']],
    '#8bd9fa',s=>q=>{
      const motifs=[[0,1],[0,1],[0,0,1],[0,1,1],[0,1,2],[0,1,2],[0,1,0,2],[0,1,1,2],[0,1,2,3],[0,1,2,1,3]];
      const motif=motifs[s.tier],n=motif.length,count=s.tier<2?2:s.tier<6?3:4;
      const options=s.mix(seq(shapeColors.length)).slice(0,count);
      const cycle=motif.map(k=>options[k]);
      const cards=seq(n*2+1,i=>cycle[(i+q)%n]);
      const missing=s.tier<3?[cards.length-1]:s.tier<6?[n+s.int(0,n-1),2*n]:[n,n+s.int(1,n-1),2*n];
      const choices=s.mix(options);
      const perRow=cards.length<=5?cards.length:n+1,step=min(92,432/perRow);
      let index=0,group=false,peek=false;
      return {
        title:()=> '问号里填什么？',tip:()=> '从左到右，找重复的一组',
        assist(i){if(i)peek=true;else group=true;s.say(i?'看星星指的图形':'同色车厢在同一个位置');},
        down(x,y){
          const j=choices.findIndex((_,i)=>inside(x,y,across(i,count),480,440/count-12,102));
          if(j<0)return;
          if(choices[j]!==cards[missing[index]]){s.retry('再看看前面一组');return;}
          index++;
          if(index===missing.length)s.pass('小火车出发啦！');
          else s.say('接着填下一个');
        },
        draw(c){
          lawn(c,s.t);
          const rows=cards.length<=5?1:2;
          for(let j=0;j<rows;j++){
            const y=rows===1?264:182+j*150;
            line(c,[[0,y+52],[480,y+52]],ink,6);
            for(let i=0;i<17;i++)line(c,[[i*30,y+60],[i*30+4,y+57]],'#935d40',5);
            line(c,[[0,y+39],[480,y+39]],'#99674a',6);
            if(rows>1)label(c,(j+1)+'  →',39,y-59,18);
          }
          cards.forEach((k,i)=>{
            const j=floor(i/perRow),len=min(perRow,cards.length-j*perRow);
            const x=240+(i%perRow-(len-1)/2)*step,y=rows===1?264:182+j*150;
            const active=missing[index]===i,empty=missing.indexOf(i)>=index;
            const col=group?['#ffa79c','#a6d9ff','#ffdf77','#aceda8','#e2b8f3'][i%n]:paper;
            for(const a of [-.23,.23])oval(c,x+step*a,y+40,10,paper,10,ink,5);
            box(c,x,y,step-6,78,active?gold:col,13,active?'#b45c21':ink,active?4:2.5);
            if(empty)label(c,'?',x,y,36);
            else shape(c,k,x,y,min(28,step*.33));
            if(peek&&missing[index]-n===i)star(c,x,y-53+sin(s.t*5)*3,13);
          });
          choices.forEach((k,i)=>{
            const x=across(i,count);
            key(c,x,480,440/count-12,100,paper);shape(c,k,x,480,32);
          });
        }
      };
    });

  function weight(c,x,y,n,col,scale=1){
    c.save();c.translate(x,y);c.scale(scale,scale);
    oval(c,0,-22,10,null,10,ink,7);oval(c,0,-22,10,null,10,col,3);
    line(c,[[-23,-16],[23,-16],[31,24],[-31,24]],ink,3,col);
    label(c,n,0,6,25);c.restore();
  }
  lesson('balance','天平比轻重','砝码平衡',
    '让天平两边一样重。点下面的砝码放到右盘，再点一次就能拿回来。右盘翘起来就要加，沉下去就要减。',
    '点砝码放上或取下，天平平了就成功。',
    [['秤盘一二','比一比','告诉你右边差多少，或是多了多少。'],['砝码布布','指一步','圈出一个可以放上或取下的砝码。']],
    '#aee4f0',s=>q=>{
      const n=min(5,3+floor(s.tier/3)),size=1+floor(s.tier/3);
      const choices=s.mix(seq(3+s.tier,i=>i+1)).slice(0,n);
      const answer=s.mix(seq(n)).slice(0,size);
      const sum=list=>list.reduce((v,i)=>v+choices[i],0);
      const goal=sum(answer),a=s.tier<5?goal:s.int(1,goal-1),left=a===goal?[goal]:[a,goal-a];
      const selected=[];
      let tilt=1,suggest=-1,compare=false;
      const gap=()=>goal-sum(selected);
      function feedback(){return gap()>0?'右边还差 '+gap():gap()<0?'右边多了 '+(-gap()):'一样重！';}
      function toggle(i){
        suggest=-1;
        if(selected.includes(i))selected.splice(selected.indexOf(i),1);else selected.push(i);
        if(!gap())s.pass('两边都是 '+goal+'，平衡啦！');
        else if(gap()<0)s.retry(feedback());
        else s.api.sound('tap');
      }
      return {
        title:()=> '让天平一样重',tip:()=>compare?feedback():'点砝码放上，再点取回',
        assist(i){
          if(!i){compare=true;s.say(feedback());return;}
          suggest=selected.find(j=>!answer.includes(j))??answer.find(j=>!selected.includes(j));
          s.say(selected.includes(suggest)?'取回金圈里的砝码':'放上金圈里的砝码');
        },
        down(x,y){
          const i=choices.findIndex((_,j)=>inside(x,y,across(j,n),482,440/n-6,104));
          if(i>=0)toggle(i);
          else if(selected.length&&inside(x,y,368,264-tilt*39,182,162))toggle(selected[selected.length-1]);
        },
        update(dt){tilt+=(Math.sign(gap())-tilt)*min(1,dt*12);},
        draw(c){
          box(c,240,508,492,263,'#f6cea0',0);
          for(let i=0;i<7;i++)line(c,[[0,397+i*39],[480,397+i*39]],'#dfb989',2);
          line(c,[[197,385],[240,138],[283,385]],ink,4,'#ffcd63');
          box(c,240,390,156,29,'#ef9672',12);
          const dy=tilt*39;
          line(c,[[112,166+dy],[368,166-dy]],ink,20);line(c,[[112,166+dy],[368,166-dy]],'#e99d5b',13);
          oval(c,240,166,27,gold);label(c,gap()>0?'>':gap()<0?'<':'=',240,165,32);
          for(let j=0;j<2;j++){
            const x=j?368:112,y=300+(j?-dy:dy),col=j?mint:pink;
            line(c,[[x-87,y],[x,y-134],[x+87,y]],ink,3);oval(c,x,y-134,8,gold);
            box(c,x,y+5,186,22,col,11);
            const list=j?selected.map(i=>choices[i]):left;
            const scale=min(1.2,172/(max(1,list.length)*65));
            list.forEach((v,i)=>weight(c,x+(i-(list.length-1)/2)*65*scale,y-6-25*scale,v,col,scale));
            box(c,x,y+39,84,41,paper,15);label(c,j?sum(selected):goal,x,y+39,25);
          }
          choices.forEach((v,i)=>{
            const x=across(i,n),placed=selected.includes(i);
            key(c,x,482,440/n-10,99,placed?'#b8f2cf':paper,'',22,i===suggest);
            weight(c,x,475,v,placed?mint:gold,.95);label(c,placed?'取回':'放上',x,516,16);
          });
        }
      };
    });
})();
