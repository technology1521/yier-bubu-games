(() => {
  'use strict';
  const range=n=>Array.from({length:n},(_,i)=>i);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function shuffle(a,rnd) {
    for(let i=a.length-1;i>0;i--) {
      const j=rnd(i+1);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const berry='#f97590', aqua='#25bdae', honey='#ffb83c', navy='#443e60';
  const tones=['#47c9b3','#ff9a68','#9582ed','#f6709c','#51b5f7','#fcc456','#a6d856'];
  function gradient(c,y,h,a,b) {
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,a); g.addColorStop(1,b); return g;
  }
  function rect(c,x,y,w,h,r,color,border,weight=2) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    if(color){c.fillStyle=color;c.fill();}
    if(border){c.strokeStyle=border;c.lineWidth=weight;c.stroke();}
  }
  function dot(c,x,y,r,color,ry=r,a=0) {
    c.beginPath(); c.ellipse(x,y,r,ry,a,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function line(c,x,y,a,b,color,w) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(a,b);
    c.strokeStyle=color; c.lineWidth=w;c.stroke();
  }
  function text(c,s,x,y,size,color=navy,w=440) {
    c.font='bold '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    c.textAlign='center'; c.textBaseline='middle'; c.fillStyle=color;c.fillText(s,x,y,w);
  }
  function star(c,x,y,r,color='#fff') {
    c.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,d=i%2?r*.52:r;
      c.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d);
    }
    c.closePath();c.fillStyle=color;c.fill();
  }
  function flower(c,x,y,r,color) {
    for(let j=0;j<5;j++) dot(c,x+Math.sin(j*1.257)*r*.6,y-Math.cos(j*1.257)*r*.6,r*.46,color);
    dot(c,x,y,r*.42,'#ffad22');dot(c,x-r*.11,y-r*.15,r*.16,'#fff1a2');
  }
  function tile(c,x,y,s,color,edge='#ffffffaa',r=10) {
    rect(c,x-s/2,y-s/2+3,s,s,r,'#39245241');
    rect(c,x-s/2,y-s/2,s,s,r,color,edge,1.7);
    line(c,x-s*.26,y-s*.38,x+s*.21,y-s*.38,'#ffffff52',2.6);
  }
  function grid(n,span=420,cy=309,rows=n) {
    const d=span/n,l=(480-span)/2,t=cy-rows*d/2;
    const x=i=>l+(i%n+.5)*d, y=i=>t+(Math.floor(i/n)+.5)*d;
    const at=(u,v)=>u>=l&&u<l+span&&v>=t&&v<t+d*rows?Math.floor((u-l)/d)+n*Math.floor((v-t)/d):-1;
    return {x,y,d,at,l,t,n,rows,all:range(n*rows)};
  }
  function tray(c,b,color) {
    rect(c,b.l-9,b.t-4,b.d*b.n+18,b.d*b.rows+18,21,'#512e6035');
    rect(c,b.l-9,b.t-9,b.d*b.n+18,b.d*b.rows+18,21,color,'#fff7ed',3);
  }
  const directions=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
  function neighbor(i,dir,n) {
    if(dir<0||dir>3)return -1;
    const j=i+[-n,1,n,-1][dir];
    return j<0||j>=n*n||Math.abs(i%n-j%n)>1?-1:j;
  }
  function gesture(action,tap) {
    let finger=null;
    return {
      down(x,y){finger={x,y};},
      up(x,y){
        if(!finger)return;
        const dx=x-finger.x,dy=y-finger.y;
        finger=null;
        if(Math.max(Math.abs(dx),Math.abs(dy))<19)tap?.(x,y);
        else action(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0);
      },
      key(k){if(directions.includes(k))action(directions.indexOf(k));}
    };
  }
  // Every board uses the same physical button area, so a drag can never fire a skill on release.
  function game(id,title,genre,help,hint,skills,colors,make) {
    window.addParkGame(id,title,'益智',genre,help,hint,false,skills);
    window.register(id,api=>{
      let time=0,until=0,note='',lock=0,resume=null,held=false,done=false;
      const sparks=[],active=[0,0];
      const rnd=n=>Math.floor(api.random()*n);
      const stage=api.level, chapter=Math.floor((stage-1)/10), progress=(stage-1)/99;
      let hints=4-Math.floor((stage-1)/25);
      const ui={
        api, stage, chapter, progress, rnd, shuffle:a=>shuffle(a,rnd), get time(){return time;},
        get hintCount(){return ' ×'+hints;},
        hint(msg,visible){
          if(!visible&&!hints){this.notify('本关提示已用完','tap');return false;}
          if(!visible)hints--;
          this.notify(msg,'good');return true;
        },
        notify(msg,sound='tap',duration=1.3) {
          note=msg;until=time+duration;if(sound)api.sound(sound);
        },
        burst(x,y,color=honey) {
          for(let i=0;i<10;i++){
            const a=i*.6283;
            sparks.push({x,y,vx:Math.cos(a)*(52+(i*37)%75),vy:Math.sin(a)*88-45,color:i%2?'#fff':color,t:.56});
          }
        },
        after(delay,fn) {
          held=false;lock=delay;resume=fn;
        },
        finish(score,won,msg) {
          if(done)return;
          this.notify(won?'挑战成功！':msg,won?'good':'bad');
          this.after(.72,()=>{done=true;api.end(Math.max(0,Math.round(score)),won,msg);});
        },
      };
      const board=make(ui);
      return {
        down(x,y){
          if(done||lock>0)return;
          held=false;
          if(y>=570&&y<=632&&x>=12&&x<=468) {
            const i=x<240?0:1;
            if(board.skill(i)!==false)active[i]=time+.7;
          } else {held=true;board.down?.(x,y);}
        },
        move(x,y){if(held&&lock<=0&&!done)board.move?.(x,y);},
        up(x,y){if(held&&lock<=0&&!done)board.up?.(x,y);held=false;},
        key(k){if(!done&&lock<=0)board.key?.(k);},
        update(dt){
          if(done)return;
          time+=dt;
          for(let i=sparks.length-1;i>=0;i--){
            const p=sparks[i];p.x+=dt*p.vx;p.vy+=dt*p.vy;p.vy+=dt*205;
            if((p.t-=dt)<=0)sparks.splice(i,1);
          }
          if(lock>0&&(lock-=dt)<=0){lock=0;const fn=resume;resume=null;fn();}
        },
        draw(c){
          c.save();c.lineCap=c.lineJoin='round';
          rect(c,0,0,480,640,0,gradient(c,0,640,...colors));
          for(let j=0;j<46;j++){
            const x=(j*79+21)%480,y=(j*163+19)%640;
            if(j%4)dot(c,x,y,2+j%3,'#ffffff54');
            else star(c,x,y,6+2*Math.sin(time*2+j),'#fff5c693');
          }
          rect(c,58,13,364,64,25,'#fffdf2ec','#fff',2);
          const [head,sub,a,b]=board.labels();
          text(c,head,240,34,21,navy,267);
          text(c,sub,240,59,16,'#8c6061',265);
          for(let i=0;i<2;i++) {
            const x=i?424:56;
            dot(c,x,80,33,'#6a455422',6);
            api.pet(c,i?'mint':'peach',x,48,77,active[i]>time?'happy':'idle',time);
          }
          board.paint(c);
          for(const p of sparks)star(c,p.x,p.y,p.t*15,p.color);
          rect(c,14,536,452,30,14,time<until?'#fff1b3':'#ffffffce');
          text(c,time<until?note:hint,240,551,17,time<until?'#93551d':navy,435);
          for(let i=0;i<2;i++){
            const x=i?245:14;
            rect(c,x,578,221,52,17,i?'#198a80':'#c95674');
            rect(c,x,573,221,52,17,active[i]>time?'#fff2a8':i?'#d3fff2':'#ffe1ec','#fff');
            text(c,(i?'布布 · ':'一二 · ')+skills[i][1]+(i?b:a),x+110,599,19,i?'#186f69':'#a3325e',208);
          }
          c.restore();
        }
      };
    });
  }

  game('tiles','数字叠叠乐','滑动合成','滑动让全部数字靠边，相同数字相碰合并。达到本关目标数字即可过关，棋盘满时可用技能解围。','滑动棋盘或按方向键，把相同数字合在一起',
    [['数字一二','悔一步','点击撤销上次滑动和新数字，每关 1 至 3 次。'],['皇冠布布','清小数','点击移除一个最小数字，每关 1 至 3 次。']],
    ['#b7dfed','#fff0c3'],ui=>{
      const goal=[32,64,64,128,128,256,256,256,512,512][ui.chapter];
      let cells=Array(16).fill(0),points=0,steps=0,undos=3-Math.floor(ui.chapter/4),clears=3-Math.floor((ui.chapter+2)/5);
      const b=grid(4),past=[];
      const start=ui.shuffle(b.all.slice());
      [2,2,4].forEach((v,i)=>cells[start[i]]=v);
      if(ui.stage===1)cells=[2,2,0,0,0,0,0,0,0,0,4,0,0,0,0,0];
      const bonus=ui.stage<=5;
      let pop=[],motions=[],since=-1,stuck=false;
      function check(){
        const max=Math.max(...cells);
        ui.api.hud('得分 '+points,'最大 '+max,'滑动 '+steps);
        stuck=!cells.includes(0)&&b.all.every(i=>[1,2].every(d=>cells[neighbor(i,d,4)]!==cells[i]));
        if(max>=goal)ui.finish(points+goal,true,'皇冠到手，合出了 '+goal+'！');
        else if(stuck) {
          if(clears||(undos&&past.length))ui.notify('棋盘满了，点下方技能解围','bad');
          else ui.finish(points,false,'这次合到了 '+max);
        }
      }
      function slide(dir){
        const out=Array(16).fill(0),moving=[],hit=[];
        let gain=0;
        for(let r=0;r<4;r++){
          const rows=range(4).map(i=>dir%2?r*4+i:i*4+r);
          if(dir===1||dir===2)rows.reverse();
          const src=rows.filter(i=>cells[i]);
          let dest=0;
          while(src.length){
            const i=src.shift(),to=rows[dest++];
            out[to]=cells[i];moving.push([i,to,cells[i]]);
            if(src.length&&cells[src[0]]===cells[i]){
              moving.push([src.shift(),to,cells[i]]);
              out[to]*=2;gain+=out[to];hit.push(to);
            }
          }
        }
        if(out.every((x,i)=>x===cells[i])){ui.notify('试试另一个方向','hit');return;}
        past.push({cells,points,steps});if(past.length>3)past.shift();
        const free=b.all.filter(i=>!out[i]),i=free[ui.rnd(free.length)];
        out[i]=bonus&&(steps+1)%5===0?8:ui.api.random()<.32-.22*ui.progress?4:2;
        cells=out;points+=gain;steps++;pop=[i,...hit];motions=moving;since=ui.time;
        for(const j of hit)ui.burst(b.x(j),b.y(j),berry);
        ui.api.sound(gain?'good':'tap');check();
      }
      check();
      function number(c,x,y,v,r){
        const k=Math.log2(v)-1;
        tile(c,x,y,r,['#fff3d4','#ffe39a','#ffc369','#ff9561','#fa6876','#d55da6','#9f74df','#617ee5','#27bfa7'][k]);
        ui.api.face(c,k%2,x,y-19,36);
        text(c,v,x,y+20,v<100?32:29,k<3?'#795042':'#fff');
      }
      return {
        ...gesture(slide),labels:()=>['合成 '+goal,stuck?'使用下方技能解围':bonus?'每滑动五次，送一个 8':'相同数字相碰就翻倍',' ×'+undos,' ×'+clears],
        skill(i){
          if(!i&&undos&&past.length){
            ({cells,points,steps}=past.pop());undos--;ui.notify('回到上次滑动之前','good');
          }else if(i&&clears&&cells.filter(Boolean).length>1){
            const j=cells.indexOf(Math.min(...cells.filter(Boolean)));
            cells=[...cells];cells[j]=0;past.length=0;clears--;
            ui.burst(b.x(j),b.y(j));ui.notify('移除了最小数字','good');
          }else {ui.notify(i?'暂时无法移除':'暂时无法撤销','hit');return false;}
          since=-1;check();
        },
        paint(c){
          tray(c,b,'#af918c');
          for(const i of b.all)rect(c,b.x(i)-48,b.y(i)-48,96,96,13,'#d8c3b8');
          const t=(ui.time-since)/.11;
          if(t<1){
            for(const [a,z,v] of motions)number(c,b.x(a)+(b.x(z)-b.x(a))*t,b.y(a)+(b.y(z)-b.y(a))*t,v,95);
          }else for(const i of b.all)if(cells[i])number(c,b.x(i),b.y(i),cells[i],95+(t<2&&pop.includes(i)?6*Math.sin((t-1)*Math.PI):0));
        }
      };
    });

  // Five rows of five cells per room. Sorted by BFS distance (1 to 53 moves),
  // then by crate count and pushes along a shortest route.
  const warehouses=[
    '-------.----$----@-------','--#-@--#-$------#--.-#--#',
    '-@-#--$#------------#.---','----#---#--#.#-#-$-#-.-$@',
    '---#----@-##-$---.-----#-','--.----#-#-$#---@----#---',
    '---#-@$---#----##.--#----','--#------------#-$.-@$-.-',
    '-----#--.##-#-#--#$--.-$@','-#-.-------#--#-.$$#-#-@-',
    '--.--#-$.#--------$@-----','-#---@$-.--#----$.---#---',
    '---@--#$$---.----#-----.-','----.---#---.$--##-$--.$@',
    '-.-$@---#--#--#-$.---#---','----------.-$-#.$@#------',
    '---.-#--$@-#-$--.-----##-','-----#.-----------$$--#@.',
    '------$@-#-#$---#.--.--#-','#.--#-----#------#$----@-',
    '-@#--#$--#.--$#----.-----','.#@#-$-$----------.#-----',
    '.-###-------.--$#$-#@--#-','@$.#-$-----$#-#-.-#-.-##-',
    '-----@$---------##----.--','--.$--------.--#--$#-##@#',
    '---#---$.-.---#---$@--#--','----#.#-$.---$@----------',
    '.------$--#-$.--$.##-@#-#','--#--@$-.--#-.--$---#----',
    '#-#@#---$--$-----.----#.#','--#--#--$------#--.-@$--.',
    '----.-@$----.-----$-##---','-@--#-$-##----.-##$--.---',
    '@$--.##-.----$--$----.-#-','.--------$-$.-.$-#--@#---',
    '.--$@-###$--#---.$-.-----','--------.$-#--.#--$-@$--.',
    '---------..-$#-#$@$.-----','------------.-#---$@--#--',
    '-@#--#$-#---.---$.-------','-##-#-@#---$#-$--.-.----#',
    '#--.---.----$----$@-#---#','-------@#--$$---.---#---.',
    '--.#-----#---$-.@$-------','----.--#.--$------$--#-@-',
    '.-----.-$@---$##---------','#-@-#.#$$-$--.----.------',
    '---#@.$--$--#--##--..-$--','--#.-@$---#--$--..$------',
    '---.--@$-$.$---#--#--#-#.','@#--#$------$-----$-.-.-.',
    '-----.----@$---###-------','------#.#-.---#-$@$------',
    '--.#----$@--#$----.---#--','#.--#-@$---.------$------',
    '#-------$@-#-$-#-#.----.-','-@----$$..---#---#--#----',
    '.-------$@-----$.-#----#-','-@----$-----#----#.-.--$-',
    '.#-@#-.$$-$##-----.------','-@##-#$-.---$--.--$----.-',
    '---..---$@--$--#-.$---#--','#------.-#-$-$--@#--.----',
    '-..--#-$---#-$##-#@--#.$-','@$.--$$-----#-#.-#.------',
    '----##$-$@.-.-----##--#-#','-#--.@$-$--.-----#-------',
    '.#@##-$$#--.----.$-#-----','--.$-#.#.--$---@$----##--',
    '-#..#----#-$-$--@.$--#---','------#-..--$$#---$@--.#-',
    '#----@$-$$---.--.----#--.','----#--.$----$@---$-.-#-.',
    '------$#.----.-@$--#-----','.-#--@$-----$---#----.---',
    '.---.--$@#-----##-$------','-#--.-.$-#--$@#---#--#-#-',
    '.#-@#$-#$---------$-##..#','@$--.###-----$.-$--.#-#--',
    '#@$-.#$--#----.------.-$-','#--@-#-$$--$---...-------',
    '-@###-$$-----.-..$-------','------.-$@-.--##-#$------',
    '#--@#-#-$#--------$--..--','-.##--@$---.$---$-#----.-',
    '#--@---#$.------#-$--#.-#','----.-.$.--$@$---##------',
    '--#-.-##-.-#--$@$----$--.','#.#---$#$---.--##-$@.----',
    '#@-#.-$.-----$-.-$-#-----','-----#$#$.--.-----$@--.--',
    '-#---@$----$--.-$-..#----','---#--$-$@--.---#--.--#--',
    '------$-$-##-.-.--$@-##.-','-$..--@#-.#$-#----$-#----',
    '-.----#-$---$#--.@$----.-','------$#-#----.##$.-.$@##',
    '-#-#.--#-----#.-$$-$#--.@','--.$@---$.#-#.--$-#------',
  ];
  game('push','小熊搬箱子','仓库推箱','把所有箱子推上金色星标。箱子只能向前推，一次只能推一只。','滑动或点一二旁边的格子，也可用方向键',
    [['快递一二','退一步','点击撤销上一步，走进死角也能退回。'],['纸箱布布','探路','每关可提示 1 至 4 步。死局提醒不消耗次数。']],
    ['#ffdcaf','#ffe9c9'],ui=>{
      const b=grid(7),history=[];
      const rows=warehouses[ui.stage-1].match(/.{5}/g);
      const board='#######'+rows.map(row=>'#'+row+'#').join('')+'#######';
      const goals=b.all.filter(i=>board[i]==='.');
      let person=board.indexOf('@'),crates=b.all.filter(i=>board[i]==='$'),steps=0,mark=-1;
      function hud(){ui.api.hud('纸箱 '+goals.length,'就位 '+crates.filter(i=>goals.includes(i)).length+'/'+goals.length,'步数 '+steps);}
      function next(p,boxes,d){
        const a=neighbor(p,d,7);
        if(a<0||board[a]==='#')return;
        if(!boxes.includes(a))return [a,boxes];
        const q=neighbor(a,d,7);
        if(q<0||board[q]==='#'||boxes.includes(q))return;
        return [a,boxes.map(i=>i===a?q:i)];
      }
      const won=boxes=>boxes.every(i=>goals.includes(i));
      // Exclude squares from which even a lone box cannot reach a goal.
      const safe=new Set(goals);
      for(const target of safe)for(let d=0;d<4;d++){
        const a=neighbor(target,d,7),p=neighbor(a,d,7);
        if(board[a]!=='#'&&board[p]!=='#')safe.add(a);
      }
      function solve(){
        if(crates.some(i=>!safe.has(i)))return -1;
        const todo=[[person,crates,-1]],seen=new Set();
        for(let j=0;j<todo.length;j++){
          const [p,boxes,first]=todo[j];
          if(won(boxes))return first;
          const key=boxes.reduce((set,i)=>set+2**i,0)*64+p;
          if(seen.has(key))continue;
          seen.add(key);
          for(let d=0;d<4;d++){
            const move=next(p,boxes,d);
            if(move&&(move[1]===boxes||move[1].every(i=>safe.has(i))))todo.push([...move,first<0?d:first]);
          }
        }
        return -1;
      }
      function walk(d){
        const move=next(person,crates,d);
        if(!move){ui.notify('这边推不动，换个位置试试','hit');return;}
        history.push([person,crates]);
        const pushed=move[1]!==crates;
        [person,crates]=move;mark=-1;steps++;hud();
        if(pushed&&goals.includes(neighbor(person,d,7))) {
          const j=neighbor(person,d,7);ui.burst(b.x(j),b.y(j));ui.api.sound('good');
        }else ui.api.sound(pushed?'hit':'tap');
        if(won(crates)){
          ui.finish(Math.max(120,650+goals.length*100-steps*8),true,'用了 '+steps+' 步把纸箱全部送到星标！');
        }
      }
      hud();
      return {
        ...gesture(walk,(x,y)=>{
          const i=b.at(x,y),d=range(4).find(d=>neighbor(person,d,7)===i);
          if(i>=0&&d!==undefined)walk(d);else ui.notify('点一二上下左右相邻的一格','tap');
        }),
        labels:()=>['星标仓库 '+ui.stage,'把所有纸箱推上星标','',ui.hintCount],
        skill(i){
          if(!i){
            if(!history.length){ui.notify('已经在起点啦','tap');return false;}
            [person,crates]=history.pop();steps--;mark=-1;hud();ui.notify('退回上一步','tap');
          }else {
            const d=solve();
            if(d<0){ui.notify('走进死角啦，先退一步','bad');return false;}
            if(!ui.hint('下一步向'+['上','右','下','左'][d]+'走',mark>=0))return false;
            mark=neighbor(person,d,7);
          }
        },
        paint(c){
          tray(c,b,'#be7652');
          for(const i of b.all){
            const x=b.x(i),y=b.y(i);
            if(board[i]==='#'){
              tile(c,x,y,56,gradient(c,y-28,56,'#e8a075','#bf643e'),'#ffcc8d',8);
              line(c,x-25,y+4,x+25,y+4,'#ac543e',3);
              line(c,x-8,y+5,x-8,y+25,'#ac543e',3);
              line(c,x+10,y+1,x+10,y-25,'#ac543e',3);
              if(i%8===0)flower(c,x+3,y,12,'#fff4cc');
            }else{
              rect(c,x-29,y-29,58,58,5,i%2?'#ffe4b6':'#ffedcd');
              if(goals.includes(i)){dot(c,x,y,24,'#ffd36b');star(c,x,y,19,'#f49317');}
              if(crates.includes(i)){
                const ok=goals.includes(i);
                tile(c,x,y,48,ok?'#55c994':'#e99c50','#934b32',6);
                line(c,x,y-21,x,y+21,'#ffe5a7',9);
                line(c,x-22,y,x+22,y,'#ffe5a7',7);
                ui.api.face(c,1,x,y,34);
                if(ok)star(c,x+16,y-16,9,'#fff');
              }
              if(i===person)ui.api.pet(c,'peach',x,y,52,'idle',ui.time);
              if(i===mark)rect(c,x-26,y-26,52,52,8,null,'#2d77e1',4+Math.sin(ui.time*8));
            }
          }
        }
      };
    });

  game('pipes','花园接水管','旋转接水','从一二所在的蓝色水源出发，旋转管道让每一格都通水。','点管道顺时针旋转，蓝色表示已经通水',
    [['水滴一二','接一节','点击自动转正一格管道，每关 1 至 2 次。'],['花朵布布','找漏点','标出一格需要旋转的管道，每关 1 至 4 次。']],
    ['#9fe6db','#daf4b1'],ui=>{
      const rotate=m=>(m<<1&15)|(m>>3);
      const wrong=3+Math.round(ui.progress*29);
      const n=wrong<=6?3:wrong<=11?4:wrong<=17?5:wrong<=24?6:7,b=grid(n);
      const source=[0,n-1,n*n-1,n*n-n,Math.floor(n*n/2)][(ui.stage-1)%5];
      let solved,cells,wet,turns,aid,mark;
      function flood(){
        wet=new Set([source]);
        for(const i of wet)for(let d=0;d<4;d++){
          const j=neighbor(i,d,n);
          if(j>=0&&(cells[i]&(1<<d))&&(cells[j]&(1<<((d+2)%4))))wet.add(j);
        }
      }
      function hud(){ui.api.hud('花园 '+n+'×'+n,'通水 '+wet.size+'/'+n*n,'旋转 '+turns);}
      function setup(){
        aid=ui.stage<=50?2:1;mark=-1;turns=0;
        // Grow a connected tree from the source before scrambling each rotatable pipe.
        solved=Array(n*n).fill(0);
        const connected=new Set(),edges=[];
        function grow(i){
          connected.add(i);
          for(let d=0;d<4;d++){
            const j=neighbor(i,d,n);
            if(j>=0&&!connected.has(j))edges.push([i,d,j]);
          }
        }
        grow(source);
        while(connected.size<n*n){
          const [[i,d,j]]=edges.splice(ui.rnd(edges.length),1);
          if(connected.has(j))continue;
          solved[i]|=1<<d;solved[j]|=1<<((d+2)%4);grow(j);
        }
        // A tree has at most floor((n²-2)/3) four-way junctions. Exclude them
        // and the source, and never scramble a straight pipe by half a turn.
        cells=solved.slice();
        const candidates=ui.shuffle(b.all.filter(i=>i!==source&&solved[i]!==15));
        for(const i of candidates.slice(0,wrong)){
          const straight=solved[i]===5||solved[i]===10;
          for(let k=straight?1:1+ui.rnd(3);k>0;k--)cells[i]=rotate(cells[i]);
        }
        flood();
        hud();
      }
      function turn(i,fix=false){
        const last=wet.size;
        cells[i]=fix?solved[i]:rotate(cells[i]);mark=-1;turns++;
        flood();hud();
        if(wet.size>last)ui.burst(b.x(i),b.y(i),'#57daff');
        ui.api.sound(wet.size>last?'good':'tap');
        if(wet.size===n*n){
          ui.finish(Math.max(150,500+n*n*24-turns*6),true,'花园里的每一朵花都喝到水了！');
        }
      }
      setup();
      return {
        down(x,y){const i=b.at(x,y);if(i>=0)turn(i);},
        labels:()=>['浇灌第 '+ui.stage+' 座花园','从一二的水源接通所有管道',' ×'+aid,ui.hintCount],
        skill(i){
          const bad=b.all.filter(j=>cells[j]!==solved[j]);
          const j=bad.find(j=>wet.has(j)||range(4).some(d=>wet.has(neighbor(j,d,n))))??bad[0];
          if(i){if(!ui.hint('试试转动金色边框的水管',mark===j))return false;mark=j;}
          else if(aid){aid--;turn(j,true);}
          else {ui.notify('这关的接管次数用完了','tap');return false;}
        },
        paint(c){
          tray(c,b,'#55ab87');
          const s=b.d/2;
          for(const i of b.all){
            const x=b.x(i),y=b.y(i),on=wet.has(i);
            rect(c,x-s+2,y-s+2,s*2-4,s*2-4,10,on?'#d9fce5':'#acf0aa');
            if(i%3===0)flower(c,x+s*.66,y-s*.67,4,'#ffffffbe');
            for(const [width,color] of [[.56,'#549493'],[.42,on?'#2ba5ec':'#f7ffef'],[.17,on?'#8feeff':'#cce4cb']]){
              for(let d=0;d<4;d++)if(cells[i]&(1<<d))
                line(c,x,y,x+[0,1,0,-1][d]*s*.9,y+[-1,0,1,0][d]*s*.9,color,s*width);
            }
            if(i===source) {
              dot(c,x,y,s*.64,'#1689e0');ui.api.face(c,0,x,y,s*1.05);
            }else if(!(cells[i]&(cells[i]-1))){
              flower(c,x,y,s*.55,on?berry:'#fff');
              ui.api.face(c,1,x,y,s*.72);
            }
            else if(on)dot(c,x,y,s*(.09+.05*Math.sin(i+ui.time*5)),'#fff');
            if(i===mark)rect(c,x-s+3,y-s+3,s*2-6,s*2-6,10,null,'#ee9513',5);
          }
        }
      };
    });

  game('blocks','方块拼拼乐','积木消行','将积木放进空格，填满整行或整列即可清除。达到本关消除目标获胜。积木放不下时可使用技能。','选积木后点左上落点，也可直接拖到棋盘',
    [['积木一二','转一转','选中一块后点击，顺时针旋转积木。'],['木匠布布','锯小块','点击将选中的积木改成单格，每关 1 至 3 次。']],
    ['#b9d8ff','#ffe6bd'],ui=>{
      const b=grid(8,376,281),cells=Array(64).fill(-1);
      const goal=3+Math.floor((ui.stage-1)/6);
      // Leave the center open. Pre-filled outer rows differ in orientation and gaps.
      const across=ui.stage%2===1, bars=ui.shuffle([0,7,1,6]);
      for(const r of bars.slice(0,ui.stage<=20?2:1)){
        const gap=ui.rnd(6);
        for(let i=0;i<8;i++)if(i<gap||i>gap+2)cells[across?8*r+i:8*i+r]=ui.rnd(tones.length);
      }
      const shapes=['00 10','00 01 10','00 10 20','00 10 01 11','00 10 20 11','00 01 02 12','00 10 20 30','00 10 11 21','00'];
      let selected=0,bag=[],lines=0,points=0,saws=3-Math.floor((ui.stage-1)/34),drag=null,preview=-1,blocked=false;
      const width=shape=>Math.max(...shape.map(p=>p[0]))+1;
      const height=shape=>Math.max(...shape.map(p=>p[1]))+1;
      const rotate=shape=>shape.map(([x,y])=>[height(shape)-1-y,x]);
      function fresh(k=ui.api.random()<ui.progress*.45?3+ui.rnd(5):ui.rnd(shapes.length)){
        return {shape:shapes[k].split(' ').map(pair=>pair.split('').map(Number)),color:ui.rnd(tones.length)};
      }
      function valid(shape,i){
        if(i<0)return false;
        return shape.every(([x,y])=>i%8+x<8&&Math.floor(i/8)+y<8&&cells[i+x+8*y]<0);
      }
      function fits(piece){
        if(!piece)return false;
        let shape=piece.shape;
        for(let k=0;k<4;k++){
          if(b.all.some(i=>valid(shape,i)))return true;
          shape=rotate(shape);
        }
        return false;
      }
      function hud(){
        ui.api.hud('消除 '+lines+'/'+goal,'得分 '+points,'空格 '+cells.filter(v=>v<0).length);
      }
      function place(i){
        const piece=bag[selected];
        if(!piece||!valid(piece.shape,i)){ui.notify('这里放不下，换个空位试试','hit');return;}
        for(const [x,y] of piece.shape)cells[i+x+8*y]=piece.color;
        points+=piece.shape.length*5;bag[selected]=null;
        const clear=new Set();let count=0;
        for(const k of range(8))for(const row of [range(8).map(j=>k*8+j),range(8).map(j=>k+j*8)]){
          if(row.every(j=>cells[j]>=0)){count++;for(const j of row)clear.add(j);}
        }
        for(const j of clear){cells[j]=-1;ui.burst(b.x(j),b.y(j),aqua);}
        lines+=count;points+=count*count*90;
        if(count)ui.notify('消除 '+count+' 行列，奖励 '+count*count*90+' 分','good');
        else ui.api.sound('tap');
        if(!bag.some(Boolean))bag=[fresh(),fresh(),fresh()];
        selected=bag.findIndex(Boolean);blocked=!bag.some(fits);
        hud();
        if(lines>=goal)ui.finish(points,true,'拼出了 '+lines+' 条完整的积木线！');
        else if(blocked&&!saws)ui.finish(points,false,'没有空位啦，共消除了 '+lines+' 行列');
        else if(blocked)ui.notify('积木太大了，点布布锯成单格','bad');
      }
      bag=[fresh(2),fresh(ui.rnd(6)),fresh()];if(!across)bag[0].shape=rotate(bag[0].shape);hud();
      function target(x,y){
        const shape=bag[selected].shape;
        const col=clamp(Math.floor((x-b.l)/b.d)-Math.floor(width(shape)/2),0,8-width(shape));
        const row=clamp(Math.floor((y-b.t)/b.d)-Math.floor(height(shape)/2),0,8-height(shape));
        return b.at(x,y)<0?-1:col+8*row;
      }
      return {
        labels:()=>['清除 '+goal+' 行或列',blocked?'请布布锯小积木':'同时消除多行可得额外分数','',' ×'+saws],
        down(x,y){
          if(y>=478&&y<536){
            const k=clamp(Math.floor(x/160),0,2);
            if(bag[k]){selected=k;drag={x,y};ui.api.sound('tap');}
          }else if(b.at(x,y)>=0)place(b.at(x,y));
        },
        move(x,y){if(drag){drag={x,y};preview=target(x,y);}},
        up(x,y){if(drag){drag=null;preview=-1;const i=target(x,y);if(i>=0)place(i);}},
        skill(i){
          const piece=bag[selected];
          if(!i){piece.shape=rotate(piece.shape);ui.notify('积木旋转了 90°','tap');}
          else if(saws&&piece.shape.length>1){piece.shape=[[0,0]];saws--;blocked=false;ui.notify('变成一格小积木啦','good');}
          else {ui.notify(!saws?'锯小次数用完啦':'已经是最小的积木了','hit');return false;}
        },
        paint(c){
          tray(c,b,'#786b9e');
          for(const i of b.all){
            const x=b.x(i),y=b.y(i);
            if(cells[i]>=0){
              tile(c,x,y,42,tones[cells[i]],'#ffffffab',8);
              ui.api.face(c,cells[i]%2,x,y,29);
            }
            else rect(c,x-21,y-21,42,42,8,'#a49acc');
          }
          for(let j=0;j<3;j++){
            const x=80+160*j, y=506,piece=bag[j];
            rect(c,x-69,484,138,45,14,selected===j?'#fff2ad':'#fff8ea',selected===j?'#e4892e':'#ffffff',2.5);
            if(!piece){text(c,'已放置',x,y,15,'#bf9e89');continue;}
            const size=Math.min(22,38/height(piece.shape));
            for(const [dx,dy] of piece.shape){
              const px=x+(dx-(width(piece.shape)-1)/2)*size,py=y+(dy-(height(piece.shape)-1)/2)*size;
              tile(c,px,py,size-1,tones[piece.color],'#ffffffab',3);
              ui.api.face(c,piece.color%2,px,py,size*.75);
            }
          }
          if(drag){
            const piece=bag[selected],ok=valid(piece.shape,preview);
            for(const [x,y] of piece.shape){
              const X=preview<0?drag.x+26*x:b.x(preview+x+8*y),Y=preview<0?drag.y-48+26*y:b.y(preview+x+8*y);
              rect(c,X-20,Y-20,40,40,9,ok?'#87ffc6c9':'#ff8998bd','#fff');
            }
          }
        }
      };
    });

  // An admissible Manhattan bound keeps the hint search small on these 3 × 3 boards.
  function puzzleHint(board){
    const cost=a=>a.reduce((sum,t,i)=>t===8?sum:sum+Math.abs(i%3-t%3)+Math.abs(Math.floor(i/3)-Math.floor(t/3)),0);
    const queue=[{a:board,path:[],rank:cost(board)}],best=new Map();
    while(queue.length){
      let k=0;
      for(let j=1;j<queue.length;j++)if(queue[j].rank<=queue[k].rank)k=j;
      const {a,path}=queue.splice(k,1)[0],key=a.join('');
      if(best.get(key)<=path.length)continue;
      best.set(key,path.length);
      if(!cost(a))return path[0];
      const i=a.indexOf(8);
      for(let d=0;d<4;d++){
        const j=neighbor(i,d,3);
        if(j<0||j===path[path.length-2])continue;
        const next=a.slice();[next[i],next[j]]=[next[j],next[i]];
        if(best.get(next.join(''))<=path.length+1)continue;
        queue.push({a:next,path:[...path,j],rank:path.length+1+cost(next)});
      }
    }
  }
  // Reverse breadth-first search from 012345678. Each row is one distance
  // layer (4 to 23 moves), with 8 representing the empty cell.
  const pictures=[
    '812045367','018352647','028315647','802314675','801342675',
    '082415367','012635487','025318647','024318675','041832675',
    '028415367','012635478','025381647','024381675','041632875',
    '012468375','301852647','085321647','302174685','381402675',
    '012486375','028615437','025631847','302174658','301472865',
    '025841367','081652437','025348671','284031675','381602745',
    '805421367','051682437','025384671','234081675','831602745',
    '025478316','082617453','305621487','302645781','301457682',
    '025476318','802617453','825034671','302645871','370481652',
    '025476381','182057643','305248671','630842715','370451682',
    '802465371','012467538','308625471','630482715','370451862',
    '405826371','081572643','351820647','180362754','370412685',
    '251086437','803671452','235604871','632701548','438710652',
    '451820367','601358427','217058634','780352164','317508462',
    '258061374','231065478','560327418','352614807','738421605',
    '402867531','401628753','285067341','240358617','301256784',
    '402763851','368172504','857324160','841620735','732480615',
    '542807613','563802147','065832147','652104783','641358720',
    '150287346','150687324','621083547','361524807','870235416',
    '486270315','715208643','307248156','183076524','523801764',
  ];
  game('slide','拼图小画家','滑块拼画','点击空格旁的画片即可移动。数字按从左到右、从上到下排列，空格在右下角。','点空格旁的画片，按 1 到 8 的顺序排列',
    [['画家一二','看原画','点击查看完整原画 3 秒，轻点画面可提前返回。'],['调色盘布布','指一格','高亮通往答案的下一块拼图，每关 1 至 4 次。']],
    ['#ffd8ed','#d5d2ff'],ui=>{
      const b=grid(3,405),level=(ui.stage-1)%2;
      const [sky,cloud,title]=[
        ['#8bddff','#fff5bc','春日花田'],['#6870c7','#f8b5d4','星空下的约定'],
        ['#ffa380','#fff6b4','蜜桃日落'],['#3e5192','#6bdcda','海边月光'],
        ['#e3a4e4','#ffe1ab','紫藤花园'],['#4d497c','#ffb46f','黄昏漫步']
      ][(ui.stage-1)%6];
      const cells=pictures[ui.stage-1].split('').map(Number);
      let steps=0,mark=-1,preview=0,last=-1,from=-1,since=-1;
      function hud(){ui.api.hud('最短 '+(4+Math.floor((ui.stage-1)/5))+' 步','归位 '+cells.filter((v,i)=>i===v&&v!==8).length+'/8','移动 '+steps);}
      function swap(i){
        if(ui.time<preview){preview=0;return;}
        const j=cells.indexOf(8);
        if(i<0||!range(4).some(d=>neighbor(j,d,3)===i)){ui.notify('只能移动紧邻空格的画片','hit');return;}
        [cells[i],cells[j]]=[cells[j],cells[i]];
        from=i;last=j;since=ui.time;steps++;mark=-1;hud();ui.api.sound('tap');
        if(cells.every((v,i)=>v===i)){
          ui.burst(240,301);preview=ui.time+2;
          ui.finish(Math.max(150,860-steps*12),true,'用了 '+steps+' 步还原《'+title+'》！');
        }
      }
      function picture(c){
        rect(c,0,0,405,405,0,gradient(c,0,405,sky,cloud));
        dot(c,327,63,43,level?'#fffbd6':'#ffdf69');
        if(level)dot(c,309,44,37,'#7479c9');
        for(let i=0;i<19;i++)star(c,(21+84*i)%403,(36+43*i)%220,3+i%5,'#fff9cf');
        for(const [x,y] of [[50,75],[211,106],[375,180]]){
          dot(c,x,y,54,'#fff5ffce',15);dot(c,x-12,y-15,22,'#fff5ffce');
        }
        dot(c,68,374,290,level?'#9893da':'#a0da77',165);
        dot(c,306,382,280,level?'#7668c4':'#6bce9e',129);
        for(let i=0;i<19;i++)flower(c,i*25,355+29*Math.sin(i+ui.stage),12+i%4,tones[(i+ui.chapter)%7]);
        ui.api.pet(c,level?'mint':'peach',130,212,220,'idle',0);
        ui.api.pet(c,level?'peach':'mint',281,244,191,'idle',0);
        flower(c,204,325,32,'#fff8a9');
      }
      hud();
      return {
        down(x,y){swap(b.at(x,y));},
        key(k){const d=directions.indexOf(k);if(d>=0)swap(neighbor(cells.indexOf(8),(d+2)%4,3));},
        labels:()=>[title,ui.time<preview?'正在欣赏完整画作':'把右下角留空','',ui.hintCount],
        skill(i){
          if(!i){preview=ui.time+3;ui.notify('轻点画面即可返回','good');}
          else {
            if(!ui.hint('移动金色边框里的画片',mark>=0))return false;
            preview=0;if(mark<0)mark=puzzleHint(cells);
          }
        },
        paint(c){
          tray(c,b,'#ab88bc');
          if(ui.time<preview){
            c.save();c.translate(b.l,b.t);picture(c);c.restore();return;
          }
          const blank=cells.indexOf(8);star(c,b.x(blank),b.y(blank),25,'#ffedd86e');
          for(const i of b.all){
            const v=cells[i];if(v===8)continue;
            const t=i===last?clamp((ui.time-since)/.14,0,1):1;
            const x=b.x(i)*t+(1-t)*b.x(from),y=b.y(i)*t+(1-t)*b.y(from);
            c.save();rect(c,x-65,y-65,130,130,11,null);c.clip();
            c.translate(x-b.x(v)+b.l,y-b.y(v)+b.t);picture(c);c.restore();
            rect(c,x-65,y-65,130,130,11,null,i===mark?'#ffbb27':'#fff',i===mark?6:2);
            dot(c,x-44,y-44,16,i===v?'#128966':'#453f63ce');text(c,v+1,x-44,y-44,19,'#fff');
          }
        }
      };
    });

  game('lights','萤火点灯节','十字点灯','轻触一盏灯，同时切换自己和上下左右的灯。把所有灯点亮即可过关。','点灯会切换十字范围，重复点一次可以还原',
    [['灯笼一二','帮点灯','点击自动完成解法中的一步，每关 1 次。'],['萤火虫布布','萤光指路','标出解法里的一盏灯，每关 1 至 4 次。']],
    ['#363b81','#774e9c'],ui=>{
      let n,b,cells,solution,mark,aid,turns,lit=[],since=-1;
      function toggle(i){
        lit=[i,...range(4).map(d=>neighbor(i,d,n)).filter(j=>j>=0)];
        for(const j of lit)cells[j]=!cells[j];
        if(solution.has(i))solution.delete(i);else solution.add(i);
      }
      function hud(){ui.api.hud('灯阵 '+n+'×'+n,'亮灯 '+cells.filter(Boolean).length+'/'+cells.length,'点按 '+turns);}
      function setup(){
        const presses=2+Math.round(ui.progress*14);
        n=presses<=4?3:presses<=5?4:presses<=10?5:6;
        b=grid(n,402);cells=b.all.map(()=>true);solution=new Set();
        // Enumerate press patterns that change nothing. Given the first row,
        // each following row is forced by the lights directly above it.
        const cycles=[],mask=(1<<n)-1;
        for(let first=1;first<=mask;first++){
          let above=0,row=first;
          const cycle=[];
          for(let y=0;y<n;y++){
            for(let x=0;x<n;x++)if(row&(1<<x))cycle.push(y*n+x);
            [above,row]=[row,(above^row^(row<<1)^(row>>1))&mask];
          }
          if(!row)cycles.push(cycle);
        }
        // A solution is shortest exactly when no cycle cancels more than half its presses.
        for(const i of ui.shuffle(b.all.slice())){
          if(cycles.some(c=>c.includes(i)&&c.filter(j=>solution.has(j)).length*2>=c.length))continue;
          toggle(i);
          if(solution.size===presses)break;
        }
        turns=0;aid=1;mark=-1;lit=[];hud();
      }
      function press(i){
        toggle(i);since=ui.time;turns++;mark=-1;hud();ui.api.sound('tap');
        if(cells[i])ui.burst(b.x(i),b.y(i));
        if(cells.every(Boolean)){
          ui.finish(Math.max(90,650-12*turns),true,'所有萤火灯都亮了！');
        }
      }
      setup();
      return {
        down(x,y){const i=b.at(x,y);if(i>=0)press(i);},
        labels:()=>['点亮每一盏灯',n+' × '+n+'  萤火方阵',' ×'+aid,ui.hintCount],
        skill(i){
          const j=solution.values().next().value;
          if(i){if(!ui.hint('试试轻点萤火虫停留的灯',mark===j))return false;mark=j;}
          else if(aid){aid--;press(j);}
          else {ui.notify('这关已经帮忙点过灯了','tap');return false;}
        },
        paint(c){
          tray(c,b,'#32366d');
          for(let i=0;i<n;i++)line(c,b.x(i),b.t,b.x(i),b.t+402,'#d69a64',3);
          for(const i of b.all){
            const x=b.x(i),y=b.y(i),on=cells[i],r=b.d*.3*(1+(lit.includes(i)?.14*Math.max(0,1-(ui.time-since)*4):0));
            if(on)dot(c,x,y,r*1.5,'#ffe0772a');
            rect(c,x-r*.36,y-r*1.12,r*.72,r*2.24,4,on?'#ffc854':'#938db5');
            dot(c,x,y,r*1.07,on?'#d97a46':'#8784b9');
            dot(c,x,y,r,on?gradient(c,y-r,2*r,'#fffa90','#ff8e3e'):'#55528b');
            dot(c,x,y,r*.63,on?'#fff4a0':'#6763a2',r*.94);
            c.save();if(!on)c.globalAlpha=.53;
            ui.api.face(c,on?0:1,x,y,r*1.36);
            c.restore();
            if(mark===i){
              rect(c,x-b.d*.44,y-b.d*.44,b.d*.88,b.d*.88,13,null,'#65ffcf',4);
              const u=x+r*.76,v=y-r*.79+3*Math.sin(ui.time*6);
              dot(c,u-6,v-5,8,'#d8fffe',5,.5);dot(c,u+6,v-5,8,'#d8fffe',5,-.5);dot(c,u,v,7,'#aaff52');
            }
          }
        }
      };
    });

  function snack(c,x,y,s,id) {
    c.save();c.translate(x,y);c.scale(s/60,s/60);
    const color=tones[id%7];
    dot(c,0,16,20,'#9e603a26',5);
    if(id===0){
      dot(c,0,0,21,'#b76436');dot(c,0,-2,20,'#ffbf64');
      for(let j=0;j<6;j++)dot(c,13*Math.sin(j*1.047),13*Math.cos(j*1.047)-1,3,'#955039');
      dot(c,-1,-2,4,'#925134');
    }else if(id===1){
      dot(c,0,0,21,'#cd7747');dot(c,0,-3,20,'#ff78ab');
      dot(c,0,-2,8,'#ac6037');dot(c,0,0,6,'#fff5e6');
      for(let k=0;k<7;k++)dot(c,14*Math.sin(k*.9),14*Math.cos(k*.9)-2,3,'#fff4ae',1.4,k);
    }else if(id===2){
      c.rotate(-.36);rect(c,-20,-15,40,30,13,'#5cc89b','#228763');rect(c,-22,-4,44,8,4,'#fff5e5');
      line(c,-10,-9,-5,-11,'#d4f8d6',3);
    }else if(id===3){
      rect(c,-13,-2,26,22,4,'#fe8866');rect(c,-20,-14,40,16,8,'#a89af9');
      dot(c,0,-14,10,'#bda8ff');dot(c,0,-19,5,'#f04b70');
      line(c,-5,5,-5,15,'#fff5e9',3);line(c,5,5,5,15,'#fff5e9',3);
    }else if(id===4){
      c.rotate(.37);line(c,0,-6,0,22,'#b86733',6);dot(c,0,-6,17,color);
      dot(c,0,-6,12,'#fff3d7');dot(c,0,-6,8,color);dot(c,0,-6,3,'#fff3d7');
    }else if(id===5){
      star(c,0,2,25,'#cc7026');star(c,0,0,24,honey);star(c,0,0,11,'#fff2b9');
    }else if(id===6){
      c.rotate(.24);rect(c,-16,-22,32,44,4,'#713720');
      for(let j=0;j<6;j++)rect(c,-14+j%2*14,-20+Math.floor(j/2)*14,12,12,3,'#ac6657');
    }else{
      rect(c,-19,-10,38,27,4,'#f9b253');rect(c,-19,1,38,6,1,'#fff');
      rect(c,-20,-14,40,10,4,'#ffb5c8');dot(c,-5,-17,7,'#ed5460');
    }
    c.restore();
  }
  game('link','点心连连看','点心配对','依次点两个相同点心。连线只能水平或竖直，最多拐两次，可以经过棋盘外圈。清空全部点心获胜。','依次点相同点心，连线最多拐两次，可以绕外圈',
    [['饼干一二','找一对','标出可以连通的一对点心，每关 1 至 4 次。'],['甜甜圈布布','换座位','每关可重排 1 至 3 次，无可用组合会自动重排。']],
    ['#ffc8c7','#fff2be'],ui=>{
      let cells,b,first=-1,marks=[],route=[],uses,score=0,mistakes=0;
      const shifts=ui.stage<=15?[0]:ui.stage<=40?[1]:ui.stage<=70?[2,3]:[1,2,4,3];
      let round=0;
      function settle(){
        const shift=shifts[round++%shifts.length];
        if(!shift)return;
        const vertical=shift===1||shift===4,reverse=shift===3||shift===4;
        for(let row=0;row<(vertical?b.n:b.rows);row++){
          const indices=range(vertical?b.rows:b.n).map(i=>vertical?i*b.n+row:row*b.n+i);
          if(reverse)indices.reverse();
          const vals=indices.map(i=>cells[i]).filter(v=>v>=0);
          const gap=indices.length-vals.length;
          indices.forEach((i,j)=>cells[i]=j<gap?-1:vals[j-gap]);
        }
      }
      // Coordinates include a one-cell moat. Each route has either one shared column or one shared row.
      function path(a,z){
        if(a===z||cells[a]<0||cells[a]!==cells[z])return;
        const A=[a%b.n,Math.floor(a/b.n)],Z=[z%b.n,Math.floor(z/b.n)];
        function clear([x,y],[u,v]){
          const dx=Math.sign(u-x),dy=Math.sign(v-y);
          while(x!==u||y!==v){
            x+=dx;y+=dy;
            if(x<0||x>=b.n||y<0||y>=b.rows)continue;
            const j=y*b.n+x;
            if(j!==a&&j!==z&&cells[j]>=0)return false;
          }
          return true;
        }
        const options=[];
        for(let x=-1;x<=b.n;x++)options.push([A,[x,A[1]],[x,Z[1]],Z]);
        for(let y=-1;y<=b.rows;y++)options.push([A,[A[0],y],[Z[0],y],Z]);
        const length=p=>p.slice(1).reduce((s,[x,y],j)=>s+Math.abs(x-p[j][0])+Math.abs(y-p[j][1]),0);
        return options.sort((a,z)=>length(a)-length(z)).find(r=>r.slice(1).every((v,j)=>clear(r[j],v)));
      }
      function pair(){
        for(let i=0;i<cells.length;i++)if(cells[i]>=0)
          for(let j=i+1;j<cells.length;j++)if(path(i,j))return [i,j];
      }
      function mix(){
        const alive=b.all.filter(j=>cells[j]>=0);
        const vals=ui.shuffle(alive.map(j=>cells[j]));
        alive.forEach((j,i)=>cells[j]=vals[i]);
        if(!pair()){
          // The first two occupied cells in row-major order always connect via the clear upper rim.
          const [i,j]=alive,k=alive.find(k=>k!==i&&cells[k]===cells[i]);
          [cells[j],cells[k]]=[cells[k],cells[j]];
        }
        first=-1;marks=[];
      }
      function hud(){
        ui.api.hud('餐盘 '+b.n+'×'+b.rows,'剩余 '+cells.filter(v=>v>=0).length/2+' 对','得分 '+score);
      }
      function setup(){
        const [cols,rows]=[[4,4],[5,4],[6,4],[6,5],[6,6],[7,6],[7,6],[8,6],[8,7],[8,8]][ui.chapter];
        b=grid(cols,372,310,rows);
        cells=b.all.map(i=>Math.floor(i/2)%Math.min(8,5+ui.chapter));
        uses=3-Math.floor((ui.stage-1)/34);mix();hud();
      }
      function down(x,y){
        const i=b.at(x,y);
        marks=[];
        if(i<0||cells[i]<0||i===first){first=-1;return;}
        if(first<0){first=i;ui.api.sound('tap');return;}
        const a=first,p=path(a,i);
        if(!p){
          mistakes++;first=i;
          ui.notify(cells[a]===cells[i]?'连线被挡住啦':'换一块相同的点心','hit');return;
        }
        route=p;first=-1;ui.api.sound('good');
        for(const j of [i,a])ui.burst(b.x(j),b.y(j),berry);
        ui.after(.28,()=>{
          route=[];cells[i]=cells[a]=-1;settle();
          score+=Math.max(20,80-mistakes*5);mistakes=0;hud();
          if(cells.every(v=>v<0)){
            ui.finish(score,true,'这一盘点心都分完啦！');
          }else if(!pair()){mix();ui.notify('没有可连的点心，已自动换座','tap');}
        });
      }
      setup();
      return {
        down,labels:()=>['第 '+ui.stage+' 盘点心',['绕开其他点心，连线配对','配对后向下掉落','配对后靠右排列','配对后靠左排列','配对后向上排列'][shifts[round%shifts.length]],ui.hintCount,' ×'+uses],
        skill(i){
          if(!i){
            if(!ui.hint('看看金色边框的两块点心',marks.length))return false;
            marks=pair();first=-1;
          }
          else if(uses){mix();uses--;ui.notify('剩余点心重新排好啦','good');}
          else {ui.notify('这盘换座次数用完啦','tap');return false;}
        },
        paint(c){
          const w=b.d*b.n,h=b.d*b.rows;
          rect(c,b.l-47,b.t-36,w+94,h+72,35,'#e08d8d');
          rect(c,b.l-47,b.t-41,w+94,h+72,35,'#ffefdc','#fff',3);
          for(let j=0;j<8;j++)flower(c,30+j*60,b.t-25,6,j%2?berry:'#ffbe47');
          tray(c,b,'#ecad90');
          for(const i of b.all){
            const x=b.x(i),y=b.y(i);
            if(cells[i]<0){dot(c,x,y,5,'#fff5db8c');continue;}
            const active=i===first||marks.includes(i);
            tile(c,x,y,b.d-7,active?'#fff0a5':'#fff9ed',active?'#fb8725':'#fff');
            snack(c,x-b.d*.07,y-b.d*.04,b.d*.79,cells[i]);
            ui.api.face(c,cells[i]%2,x+b.d*.19,y+b.d*.19,b.d*.37);
          }
          for(let j=1;j<route.length;j++){
            const pos=([x,y])=>[clamp(b.l+(x+.5)*b.d,21,459),clamp(b.t+(y+.5)*b.d,b.t-22,b.t+h+20)];
            const [x,y]=pos(route[j-1]),[u,v]=pos(route[j]);
            line(c,x,y,u,v,'#fff',9);line(c,x,y,u,v,'#14b89f',5);
          }
        }
      };
    });
})();
