(() => {
  'use strict';
  const ink='#533b3e', cream='#fff9e9', gold='#ffdd73', mint='#98e1bc', rose='#ff9895', blue='#9fdbff';
  const tau=Math.PI*2, min=Math.min, max=Math.max, sin=Math.sin, cos=Math.cos;
  const clamp=(n,a,b)=>max(a,min(b,n));
  const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
  const shuffle=(list,random)=>{
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  };
  function paint(c,color,stroke,w=2) {
    c.fillStyle=color; c.fill();
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
  }
  function dot(c,x,y,r,col,stroke,w,ry=r,a=0) {
    c.beginPath(); c.ellipse(x,y,r,ry,a,0,tau); paint(c,col,stroke,w);
  }
  function rect(c,x,y,w,h,col,r=12,stroke,width) {
    const d=min(w/2,h/2,r);
    c.beginPath();c.moveTo(x+d,y);
    c.arcTo(x+w,y,x+w,y+h,d);c.arcTo(x+w,y+h,x,y+h,d);
    c.arcTo(x,y+h,x,y,d);c.arcTo(x,y,x+w,y,d);c.closePath();
    paint(c,col,stroke,width);
  }
  function path(c,pts,color,width=3,fill) {
    c.beginPath();
    for(const [x,y] of pts)c.lineTo(x,y);
    if(fill){c.closePath();paint(c,fill,color,width);}
    else{c.lineWidth=width;c.strokeStyle=color;c.stroke();}
  }
  function text(c,str,x,y,size=17,color=ink,limit=470) {
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle=color;c.font='bold '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    c.fillText(String(str),x,y+1,limit);
  }
  function plate(c,x,y,w,h,col=cream,r=16) {
    rect(c,x,y+4,w,h,'#55394244',r);rect(c,x,y,w,h,col,r,ink,2.4);
  }
  function button(c,x,y,w,h,col,str,size=18) {
    plate(c,x-w/2,y-h/2,w,h,col,min(17,h/2));
    text(c,str,x,y,size,ink,w-10);
  }
  function star(c,x,y,r,col=gold) {
    path(c,seq(10,i=>[x+sin(i*tau/10)*r*(i%2?.46:1),y-cos(i*tau/10)*r*(i%2?.46:1)]),ink,1.5,col);
  }
  function sky(c,top,bottom,light='#ffffff66') {
    const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,top);g.addColorStop(1,bottom);
    c.fillStyle=g;c.fillRect(0,0,480,640);
    for(let i=0;i<38;i++)dot(c,(i*157)%483,((i+2)*73)%637,1+i%4,light);
  }
  function pet(c,s,k,x,y,n,pose='idle') {
    c.save();s.api.pet(c,k?'mint':'peach',x,y,n,pose,s.t);c.restore();
  }
  function duo(c,s,title,small,col=cream) {
    plate(c,71,13,338,68,col,23);
    for(let k=0;k<2;k++){
      const x=k?430:50;
      dot(c,x,47,41,k?'#d8f6dc':'#ffdfce',ink,2);
      pet(c,s,k,x,46,78,s.mood[k]>0?'happy':'idle');
    }
    text(c,title,240,34,21,ink,282);text(c,small,240,61,15,'#87514b',280);
  }
  function register(id,title,group,genre,help,hint,autoIntro,skills,setup) {
    window.addParkGame(id,title,group,genre,help,hint,autoIntro,skills);
    window.register(id,api=>{
      let last='',done=false;
      const pops=[];
      const level=clamp(api.level||1,1,100);
      const s={api,t:0,mood:[0,0],level,tier:Math.floor((level-1)/10),
        shuffle:list=>shuffle(list,api.random),
        hud(a,b,d){
          const key=[a,b,d].join('|');
          if(key!==last){last=key;api.hud(a,b,d);}
        },
        end(points,won,msg){
          if(done)return;
          done=true;api.end(max(0,Math.round(points)),won,msg);
        },
        pop(x,y,str,color=cream,who=-1){
          if(who>=0)s.mood[who]=.7;
          const w=clamp(str.length*17+22,56,320);
          pops.push({x:clamp(x,w/2+3,477-w/2),y:clamp(y,49,615),w,str,color,age:0});
          if(pops.length>4)pops.shift();
        }
      };
      const game=setup(s);
      game.stats();
      const input=name=>(...args)=>{
        if(!done&&game[name]){game[name](...args);if(!done)game.stats();}
      };
      return {
        update(dt){
          if(done)return;
          s.t+=dt;for(let i=0;i<2;i++)s.mood[i]-=dt;
          for(let i=pops.length-1;i>=0;i--)if((pops[i].age+=dt)>.88)pops.splice(i,1);
          if(game.update)game.update(dt);
          if(!done)game.stats();
        },
        draw(c){
          c.save();c.lineJoin='round';c.lineCap='round';game.draw(c);
          for(const p of pops){
            const y=p.y-p.age*29;
            c.globalAlpha=clamp((.88-p.age)*4,0,1);
            rect(c,p.x-p.w/2,y-15,p.w,30,p.color,14,ink,1.6);
            text(c,p.str,p.x,y,16,ink,p.w-6);
          }
          c.restore();
        },
        down:input('down'),move:input('move'),up:input('up'),key:input('key')
      };
    });
  }

  register('chess','森林五子棋','策略','连珠对弈',
    '一二执黑，布布执白。接续棋局，横、竖或斜线连成五子就赢了。每局可看三次提示，悔棋两次。',
    '点交叉点落子，先连成五子获胜。',false,
    [['黑棋一二','观棋','点提示，标出一个攻守兼顾的落点。'],['白棋布布','时光倒流','点悔棋，撤销最近一轮黑白棋。']],s=>{
    const n=11, board=Array(n*n).fill(0), history=[], dirs=[[1,0],[0,1],[1,1],[-1,1]];
    const cx=i=>40+40*(i%n),cy=i=>111+40*Math.floor(i/n);
    const duel=s.api.duel,turn=()=>1+history.length%2;
    const strength=Math.floor((s.level-1)/20);
    const style=['初学','防守','进攻','攻守兼备','高手'][strength];
    let hints=3,undos=2,suggest=-1,wait=0,win=0,ray=null;
    function scan(i,color,dx,dy) {
      let length=1,open=0;const ends=[];
      for(const sign of [-1,1]){
        let x=i%n,y=Math.floor(i/n),end=i;
        for(;;){
          x+=dx*sign;y+=dy*sign;
          if(x<0||x>=n||y<0||y>=n)break;
          const j=y*n+x;
          if(board[j]!==color){if(!board[j])open++;break;}
          end=j;length++;
        }
        ends.push(end);
      }
      return {length,open,ends};
    }
    function potential(i,k) {
      let value=0;
      for(const [dx,dy] of dirs) {
        const {length:l,open:o}=scan(i,k,dx,dy);
        value+=l>=5?100000:o===2?[0,2,30,420,6500][l]:o?[0,1,6,48,590][l]:0;
      }
      return value;
    }
    function best(k){
      let high=-1,pick=-1;
      for(let i=0;i<board.length;i++)if(!board[i]){
        const d=Math.hypot(i%n-5,Math.floor(i/n)-5);
        const attack=potential(i,k),defend=potential(i,3-k);
        const focus=k===1 ? .95 : [.36,.93,.62,.87,.96][strength];
        // Beginners occasionally miss a block, but never ignore their own win.
        const miss=k===2&&strength<2&&history.length%(strength?10:6)===1;
        const score=attack+(miss?0:defend*focus)+(8-d)*.5;
        if(score>high){high=score;pick=i;}
      }
      return pick;
    }
    function put(i,color,silent=false) {
      board[i]=color;history.push(i);suggest=-1;
      if(!silent){s.mood[color-1]=.5;s.api.sound(color===1?'tap':'hit');}
      for(const [dx,dy] of dirs){
        const line=scan(i,color,dx,dy);
        if(line.length>=5){win=color;ray=line.ends;break;}
      }
      if(history.length===board.length&&!win)win=3;
      if(!duel)wait=win ? .9 : color===1 ? .48 : 0;
    }
    function syncDuel() {
      const {moves}=duel;
      // A reconnect can replace the entire move list. Replay old stones silently.
      const reset=history.length>moves.length||history.some((v,i)=>v!==moves[i]);
      if(reset){
        board.fill(0);history.length=0;win=0;ray=null;s.mood.fill(0);
      }
      const silent=reset||moves.length!==history.length+1;
      for(let i=history.length;i<moves.length;i++)put(moves[i],turn(),silent);
    }
    // Ten tactical shapes, shifted around the board and played in color pairs.
    // A restored duel always starts with the network snapshot, never a preset.
    if(!duel&&s.level>1){
      const shapes=[
        [0,11], [0,12,1,11], [0,-11,12,2], [0,1,11,-1,-11,2],
        [0,12,1,-10,22,11], [0,11,12,-13,2,10,-10,25],
        [0,-10,-12,1,12,2,-2,-11], [0,10,-1,11,12,-11,22,2],
        [0,11,1,-10,-12,12,20,13,-2,23], [0,12,11,1,-1,-10,22,10,-12,21]
      ];
      const offset=[0,-11,1,11,-1,12,-12,10,-10,2][(s.level-1)%10];
      const shape=shapes[s.tier];
      const fringe=[-32,35,-21,-13,31,19,24,-30,14,36];
      if(s.level%3)shape[shape.length-1]=fringe[(s.level+s.tier)%10];
      for(const d of shape){
        const y=Math.round(d/n),x=d-y*n;
        const pattern=[d,x*n-y,-d,y-x*n,y*n-x,x*n+y,x-y*n,-x*n-y];
        put(60+offset+pattern[s.level%8],turn(),true);
      }
    }
    const opening=history.length;
    return {
      stats(){
        if(!duel){s.hud('落子 '+(history.length-opening),'提示 '+hints,'悔棋 '+undos);return;}
        syncDuel();
        const state=win?'已结束':!duel.connected?'等待连接':turn()===duel.color?'轮到你':'好友回合';
        s.hud('好友对战','落子 '+history.length,state);
      },
      update(dt){
        if(duel)return;
        if(wait>0&&(wait-=dt)<=0){
          if(win)s.end(win===1?max(300,1500-history.length*8+hints*30+undos*50):win===3?300:history.length*3,
            win===1,win===1?'黑棋五子连珠，一二赢了！':win===2?'布布先连成了五子，下次记得封住两头。':'平局！棋盘已经下满。');
          else put(best(2),2);
        }
      },
      down(x,y){
        if(duel)syncDuel();
        if(win)return;
        if(!duel&&y>547&&y<620){
          if(x>247&&undos&&history.length>opening){
            const last=history.pop();
            if(board[last]===2)board[history.pop()]=0;
            board[last]=0;wait=0;undos--;suggest=-1;
            s.api.sound('good');s.pop(350,531,'已退一轮',mint,1);
          }else if(x<232&&!wait&&hints&&suggest<0){
            suggest=best(1);hints--;s.api.sound('tap');s.mood[0]=.7;
          }
          return;
        }
        if(wait>0||(duel&&(!duel.connected||turn()!==duel.color)))return;
        const a=Math.round((x-40)/40),b=Math.round((y-111)/40);
        if(a<0||a>=n||b<0||b>=n||board[b*n+a])return;
        if(duel)duel.play(b*n+a);
        else put(b*n+a,1);
      },
      draw(c){
        if(duel)syncDuel();
        sky(c,'#71b793','#cce89b');
        for(const x of [8,472])for(let y=10;y<640;y+=50)
          dot(c,x,y,18,'#5b9d64','#4c8658',2,34,sin(y)*.8);
        const title=win?['','黑棋连成五子','白棋连成五子','势均力敌'][win]:
          duel?duel.status||'好友对战':wait>0?'布布思考中…':'轮到你下黑棋';
        duo(c,s,title,duel?'黑棋先手 · 横竖斜连成五子获胜':'布布 · '+style+'  /  先连成五子获胜');
        plate(c,15,87,450,449,'#e2a465',18);
        rect(c,21,93,438,436,'#f8cf87',14,'#ffe3ae',2);
        for(let j=0;j<29;j++){
          const y=98+j*15;
          path(c,[[33,y],[196,y+sin(j)*3],[445,y]],'#c48c4d32',2);
        }
        for(let i=0;i<n;i++){
          path(c,[[40,111+i*40],[440,111+i*40]],'#93623c',1.6);
          path(c,[[40+i*40,111],[40+i*40,511]],'#93623c',1.6);
        }
        for(const i of [24,30,60,90,96])dot(c,cx(i),cy(i),4,'#74452b');
        for(const i of history){
          const x=cx(i),y=cy(i),black=board[i]===1;
          dot(c,x,y+3,17,'#70443355');
          dot(c,x,y,18,black?'#272437':'#fffdf4',black?'#19152b':'#966242',1.6);
          s.api.face(c,black?0:1,x,y,27);
        }
        if(history.length){
          const i=history[history.length-1];dot(c,cx(i)+12,cy(i)-12,4.2,'#ff6359','#fff6d6',1.5);
        }
        if(suggest>=0)star(c,cx(suggest),cy(suggest),15+sin(s.t*6)*2,mint);
        if(ray)path(c,ray.map(i=>[cx(i),cy(i)]),'#f95546',5);
        if(duel){
          for(const color of [1,2]){
            const x=color===1?122:358,active=duel.connected&&!win&&turn()===color;
            plate(c,x-105,551,210,61,active?mint:cream,20);
            dot(c,x-71,581,19,color===1?'#272437':'#fffdf4',ink,2);
            s.api.face(c,color-1,x-71,581,29);
            text(c,(duel.color===color?'你':'好友')+' · '+(color===1?'黑棋':'白棋'),x+16,581,20);
          }
          return;
        }
        button(c,122,581,211,61,hints?gold:cream,'一二提示 × '+hints);
        button(c,358,581,211,61,undos?mint:cream,'布布悔棋 × '+undos);
      }
    };
  });

  register('mine','海滩寻贝壳','益智','海滩扫雷',
    '翻开所有安全沙地，避开螃蟹。数字代表周围八格的螃蟹数。第一次挖掘一定安全。标足旗后点数字可展开周围。',
    '先点沙地，切换插旗标记可疑格。',false,
    [['贝壳一二','听海','点听海，自动挖出一处安全格，限两次。'],['螃蟹布布','护钳','第一次挖到螃蟹时自动挡下并插旗。']],s=>{
    const cells=seq(64,i=>({i,open:false,flag:false,mine:false,n:0}));
    const count=7+Math.floor(s.tier*.7)+(s.level%5===0?1:0),goal=64-count;
    let ready=false,flags=false,left=goal,shield=1,sonar=2,ending=0,won=false,elapsed=0;
    const cx=i=>51+54*(i%8),cy=i=>130+54*Math.floor(i/8);
    function around(i) {
      return cells.filter(q=>q.i!==i&&Math.abs(q.i%8-i%8)<=1&&Math.abs(Math.floor(q.i/8)-Math.floor(i/8))<=1);
    }
    const neighbors=cells.map(q=>around(q.i));
    // Prefer beaches completely solvable by local number and flag deductions.
    function deductions(start){
      const seen=new Set([start]),marked=new Set();
      let size;
      do{
        size=seen.size+marked.size;
        for(const q of seen){
          const near=neighbors[q.i],bombs=q.n-near.filter(v=>marked.has(v)).length;
          const unknown=near.filter(v=>!seen.has(v)&&!marked.has(v));
          if(!bombs||bombs===unknown.length)for(const v of unknown)(bombs?marked:seen).add(v);
        }
      }while(size<seen.size+marked.size);
      return seen.size;
    }
    function seed(i) {
      const safe=new Set([...neighbors[i],cells[i]]);
      const possible=cells.filter(p=>!safe.has(p));
      for(let tries=0;tries<64;tries++){
        for(const q of cells)q.mine=false;
        for(const q of s.shuffle(possible).slice(0,count))q.mine=true;
        for(const q of cells)q.n=neighbors[q.i].filter(v=>v.mine).length;
        if(deductions(cells[i])===goal)break;
      }
      ready=true;
    }
    function dig(q){
      if(ending||q.flag||q.open)return;
      if(!ready)seed(q.i);
      if(q.mine){
        if(shield){
          if(flagCount()>=count){
            const wrong=cells.find(p=>p.flag&&!p.mine);
            if(wrong)wrong.flag=false;
          }
          shield=0;q.flag=true;q.saved=true;
          s.api.sound('good');s.pop(cx(q.i),cy(q.i),'布布挡住啦',mint,1);
        }else{
          ending=1;s.api.sound('bad');
          for(const e of cells)if(e.mine)e.open=true;
        }
        return;
      }
      q.open=true;left--;
      if(!left){
        won=true;ending=.8;s.api.sound('good');return;
      }
      if(!q.n)for(const v of around(q.i))dig(v);
    }
    function flagCount(){return cells.filter(q=>q.flag).length;}
    function crab(c,x,y) {
      for(const side of [-1,1]){
        path(c,[[x+side*10,y+4],[x+side*17,y-9]],ink,3);
        dot(c,x+side*16,y-9,6,'#ff7960',ink,1.8);
        path(c,[[x+side*7,y+6],[x+side*16,y+11]],ink,2);
      }
      dot(c,x,y+3,14,'#ff7960',ink,2,10);
      s.api.face(c,1,x,y,23);
    }
    return {
      stats(){s.hud('沙地 '+left,'旗子 '+flagCount()+'/'+count,'护盾 '+shield);},
      update(dt){
        if(ending>0){
          if((ending-=dt)<=0)s.end(won?max(800,1800-elapsed*3+shield*70+sonar*30):(goal-left)*12,won,
            won?'整片海滩都找遍了！':'螃蟹夹住了小铲子，留意周围的数字。');
        }else if(ready)elapsed+=dt;
      },
      down(x,y){
        if(ending)return;
        if(y>548&&y<626) {
          if(x<310){flags=x>=160;s.api.sound('tap');}
          else if(sonar){
            const q=ready?s.shuffle(cells.filter(q=>!q.open&&!q.mine)).sort((a,b)=>Number(a.flag)-Number(b.flag))[0]:cells[27];
            q.flag=false;sonar--;dig(q);s.api.sound('good');s.pop(cx(q.i),cy(q.i),'安全沙地',gold,0);
          }
          return;
        }
        if(x<24||x>=456||y<103||y>=535)return;
        const q=cells[Math.floor((y-103)/54)*8+Math.floor((x-24)/54)];
        if(q.open) {
          const near=around(q.i);
          if(!flags&&q.n&&near.filter(p=>p.flag).length===q.n)for(const p of near)dig(p);
          return;
        }
        if(flags){
          if(!q.saved){
            if(!q.flag&&flagCount()>=count){s.pop(x,y,'先收回一面旗',gold);return;}
            q.flag=!q.flag;
          }
          s.api.sound('tap');
        } else if(!q.flag){s.api.sound('tap');dig(q);}
      },
      draw(c){
        sky(c,'#70d9de','#fff1bf');
        for(let i=0;i<3;i++)for(let x=-10;x<500;x+=36)
          dot(c,x,90+i*7+sin(x*.04+s.t)*5,24,i===0?'#fafbdf':i===1?'#a0e6db':'#ffe6a5');
        rect(c,0,106,480,540,'#ffe6a5',0);
        duo(c,s,flags?'插旗模式':ready?'挖掘模式':'第一铲一定安全',shield?'数字表示邻格螃蟹数 · 护盾在身':'护盾已用完，小心螃蟹');
        plate(c,17,96,446,446,'#b88f69',18);
        for(const q of cells){
          const x=cx(q.i),y=cy(q.i);
          if(q.open){
            rect(c,x-26,y-26,52,52,q.mine?'#ffa78b':'#fff3d2',8);
            if(q.mine)crab(c,x,y);
            else if(q.n)text(c,q.n,x,y,27,['', '#246fbd','#327f5c','#c6453e','#8553b5','#a05028','#307090'][q.n]||ink);
            else if(q.i%3===0){
              s.api.face(c,0,x,y,28);
            }
          }else{
            rect(c,x-26,y-26,52,52,'#c48e55',9);
            rect(c,x-25,y-26,50,47,q.saved?mint:'#f6c675',9,'#ffe391',2);
            if(q.flag){
              dot(c,x,y,19,rose,ink,1.5);
              s.api.face(c,1,x,y,29);
              path(c,[[x+6,y-5],[x+6,y-22],[x+22,y-14],[x+6,y-8]],ink,1.8,'#ff5c62');
            }else{
              dot(c,x-9,y-7,3,'#ffedb8');
              dot(c,x+6,y+6,2,'#d5985c');
            }
          }
        }
        button(c,84,586,138,59,flags?cream:mint,'挖掘');
        button(c,234,586,138,59,flags?rose:cream,'插旗');
        button(c,390,586,146,59,sonar?gold:cream,'听海 × '+sonar);
      }
    };
  });

  function crop(c,k,x,y,r) {
    c.save();c.translate(x,y);c.scale(r/20,r/20);
    path(c,[[0,-4],[0,-20]],'#487247',4);
    for(const a of [-1,1])dot(c,a*6,-16,8,'#87c955','#487247',1.7,4,a*.53);
    if(k===0){
      path(c,[[-12,-8],[12,-8],[2,20],[-2,20]],ink,2,'#ff9137');
      for(let i=0;i<3;i++)path(c,[[-8+2*i,-4+i*6],[-2+2*i,-4+i*6]],'#fff1ab',2);
    }else if(k===1){
      for(const a of [-1,1,0])dot(c,a*9,1,10,'#ffb637',ink,1.8,14);
    }else{
      dot(c,0,2,16,'#ed6559',ink,2,15);
      star(c,0,-10,10,'#9fce64');dot(c,-7,0,3,'#fff6de');
    }
    c.restore();
  }
  register('farm','熊熊农场','策略','种植经营',
    '按订单种植，成熟后点击收获并自动交货。多余作物存入仓库。金色肥田长得更快，浇水能让全部作物提前成熟。',
    '点种子，点空地播种，成熟后点作物收获。',true,
    [['草帽一二','春雨','点浇水，全田生长加快 3 秒，每 8 秒可用。'],['南瓜布布','大丰收','每收获第 4 株，额外获得 1 份同种作物。']],s=>{
    const crops=['胡萝卜','南瓜','番茄'],duration=[4,8,6],prices=[1,3,2];
    const orders=[[2,0,0],[1,1,1],[0,2,2],[3,0,2],[2,3,1],[3,2,3]];
    const season=(s.level-1)%4;
    const fields=s.shuffle(seq(9)),rich=fields.slice(0,2),rocks=fields.slice(2,2+Math.floor(s.tier/3));
    if(s.level>1){
      const market=s.shuffle(seq(3));
      duration[market[0]]--;
      orders.length=0;
      for(let i=0;i<6+Math.floor(s.tier/3);i++){
        const items=[0,0,0],amount=min(7,2+Math.floor((i+s.tier)/2));
        for(let k=0;k<amount;k++)items[market[(i+k+Math.floor(s.api.random()*2))%3]]++;
        orders.push(items);
      }
    }
    const plots=Array(9).fill(null),stock=[0,0,0];
    let choice=0,time=85+Math.floor(s.tier/3)*7,water=0,rain=0,order=0,count=0,coins=14;
    function grow(n){for(const p of plots)if(p)p.left=max(0,p.left-n);}
    function deliver(){
      while(order<orders.length&&orders[order].every((v,i)=>stock[i]>=v)){
        orders[order].forEach((v,i)=>stock[i]-=v);
        const pay=10+3*order;
        order++;coins+=pay;s.pop(240,174,'交货成功  +'+pay+' 金币',gold,1);s.api.sound('good');
      }
      if(order===orders.length)s.end(1200+coins*5+time*10,true,orders.length+' 笔订单全部交付，农场大丰收！');
    }
    return {
      stats(){s.hud('订单 '+order+'/'+orders.length,'金币 '+coins,'剩余 '+Math.ceil(time)+' 秒');},
      update(dt){
        time=max(0,time-dt);water=max(0,water-dt);rain-=dt;grow(dt);
        if(!time)s.end(order*175+count*7,false,'天黑收摊，完成了 '+order+' 笔订单。试试提前种些南瓜。');
      },
      down(x,y){
        if(y>508&&y<620){
          if(x>=0&&x<357){choice=Math.floor(clamp(x/119,0,2));s.api.sound('tap');}
          else if(!water){
            grow(3);rain=.88;water=8;s.api.sound('good');s.pop(384,473,'春雨 +3 秒',blue,0);
          }
          return;
        }
        if(x<18||x>=462||y<190||y>=496)return;
        const i=Math.floor((x-18)/148)+3*Math.floor((y-190)/102),p=plots[i];
        if(rocks.includes(i)){s.pop(x,y,'石地不能种植',cream);return;}
        if(p){
          if(p.left>0)return;
          const bonus=++count%4===0;
          stock[p.k]+=bonus?2:1;plots[i]=null;coins+=prices[p.k]+1;
          s.api.sound('good');s.pop(x,y,bonus?'丰收 ×2':crops[p.k]+' +1',bonus?gold:cream,bonus?1:-1);
          deliver();
        }else if(coins>=prices[choice]){
          coins-=prices[choice];plots[i]={k:choice,left:duration[choice]*(rich.includes(i) ? .65 : 1)};s.api.sound('tap');
        }else s.pop(x,y,'先收获作物换金币',rose);
      },
      draw(c){
        sky(c,'#96dffa','#f4e8a3');
        for(let i=0;i<5;i++)dot(c,i*120,225,137,i%2?'#8dc777':'#b0df84',null,0,121);
        rect(c,0,210,480,430,['#add87a','#89cf9c','#f2c57a','#bfe3ea'][season],0);
        for(let i=0;i<14;i++)rect(c,i*38-12,133,22,62,'#fff1cb',7,'#957054',2);
        rect(c,-2,163,484,16,'#ffe4b2',2,'#957054',2);
        duo(c,s,['春耕','夏日','秋收','暖冬'][season]+' · 第 '+min(order+1,orders.length)+' 笔订单','金色肥田加速 · 双倍收获还差 '+(4-count%4)+' 株');
        plate(c,17,96,446,81,'#ffefcf');
        const need=orders[order]||[0,0,0];
        for(let i=0;i<3;i++){
          const x=94+i*146;
          crop(c,i,x-41,137,22);
          text(c,crops[i],x+15,120,16);
          text(c,stock[i]+' / '+need[i],x+15,149,21,stock[i]>=need[i]?'#34824b':'#ac4f35');
        }
        plots.forEach((p,i)=>{
          const x=92+i%3*148,y=240+Math.floor(i/3)*102;
          rect(c,x-68,y-43,136,91,'#88604c',20);
          rect(c,x-68,y-46,136,87,p&&!p.left?'#d49761':'#a96e4d',19,p&&!p.left?gold:'#79503e',3);
          for(const dy of [-20,0,20])path(c,[[x-49,y+dy],[x+49,y+dy]],'#78493166',6);
          if(rocks.includes(i)){
            for(let j=-1;j<=1;j++)dot(c,x+j*25,y+8,23,'#ad9d94','#766e69',2,21-Math.abs(j)*5);
            return;
          }
          if(!p){
            if(rich.includes(i)){s.api.face(c,0,x-25,y,35);text(c,'肥田',x+20,y,19,gold);}
            else text(c,'＋',x,y,33,'#f8d1a1');
            return;
          }
          const progress=1-p.left/duration[p.k];
          crop(c,p.k,x,y-10,15+16*progress);
          if(p.left)text(c,Math.ceil(p.left)+' 秒',x,y+22,16,cream);
          else{
            s.api.face(c,1,x+40,y-22,27);text(c,'收获',x,y+25,16,'#fff9c1');
          }
        });
        if(rain>0)for(let i=0;i<64;i++){
          const x=i*117%456+10,y=192+(s.t*420+i*43)%294;
          path(c,[[x,y],[x-6,y+11]],'#92f2ff',3);
        }
        for(let i=0;i<4;i++){
          const x=62+i*118;
          plate(c,x-53,510,106,106,i===3?water?cream:blue:i===choice?gold:cream);
          if(i===3){
            for(const j of [-1,0,1])dot(c,x+j*14,539,10,'#fff','#4e8296',2,10+3*(j===0));
            text(c,'一二浇水',x,568,17);text(c,water?Math.ceil(water)+' 秒':'全田加速',x,596,15);
          }else{
            crop(c,i,x,538,20);
            text(c,crops[i],x,568,17);
            text(c,prices[i]+' 金 · '+duration[i]+' 秒',x,596,15);
          }
        }
      }
    };
  });

  function ingredient(c,k,x,y,r) {
    c.save();c.translate(x,y);c.scale(r/20,r/20);c.rotate(-.15);
    if(k===0){
      rect(c,-23,-13,46,26,'#ff856b',8,ink,2);
      for(const i of [-13,0,13])path(c,[[i-5,-10],[i+5,10]],'#ffe8c3',3);
    }else if(k===1){
      rect(c,-22,-13,44,26,gold,6,ink,2);rect(c,-5,-14,10,28,'#355445',1);
    }else if(k===2){
      for(const i of [-8,8]){
        dot(c,i,0,13,'#b9ec8b','#3a8759',3,15);
        for(const j of [-1,1])dot(c,i+3*j,j*4,2,cream);
      }
    }else if(k===3){
      path(c,[[15,6],[26,-1],[28,11],[13,12]],ink,2,'#ff8979');
      for(let i=2;i>=-2;i--)dot(c,i*7,i*i*3-3,7,i%2?cream:'#ffac92',ink,1.6,10,i*.24);
    }else if(k===4){
      rect(c,-21,-13,42,28,'#395a4c',7,ink,2);
      for(let i=0;i<7;i++)dot(c,(i%4)*9-14+(i>=4?4:0),i<4?-6:3,5,'#ff8031','#bd5832',1.3);
    }else{
      dot(c,0,2,21,'#a6d970','#38794e',3,16);
      dot(c,-4,3,10,'#ffe9a2','#698d3c',1.8,8);
    }
    c.restore();
  }
  register('sushi','寿司小铺','休闲','接单料理',
    '照订单从左到右搭配食材，凑齐后自动上菜。在倒计时前完成全部订单。每次点错损失一次耐心，三次就要打烊。',
    '照上方订单依次点选食材，金框标出下一份。',true,
    [['寿司一二','神速备餐','点帮厨，自动放入下一份正确食材，限三次。'],['饭团布布','加钟','连续交付三笔无误订单，奖励 5 秒。']],s=>{
    const names=['三文鱼','玉子','黄瓜','鲜虾','鱼籽','牛油果'];
    const goal=10+Math.floor(s.tier/2)+(s.level%5===0?1:0);
    let trays=seq(6),recipe=[],index=0,orders=0,combo=0,heart=3,time=60+s.tier,assist=3,clean=true;
    function order(){
      if((s.level>1&&!orders)||(s.tier>=3&&orders%4===0))trays=s.shuffle(seq(6));
      const size=min(5,2+Number(orders>=2)+Number(orders>=6)+Number(orders>=9)+Number(s.tier>=4));
      recipe=s.shuffle(seq(6)).slice(0,size);
      if(s.tier>=2&&orders%3===1)recipe[1]=recipe[0];
      index=0;clean=true;
    }
    order();
    function add(k){
      const pos=trays.indexOf(k),x=84+(pos%3)*156,y=394+Math.floor(pos/3)*115;
      if(k!==recipe[index]){
        combo=0;clean=false;heart--;s.api.sound('bad');
        s.pop(x,y-15,'该加'+names[recipe[index]],rose);
        if(!heart)s.end(orders*120+index*8,false,'客人等不及了，记得从左到右配料。');
        return;
      }
      s.api.sound('tap');s.mood[0]=.23;
      if(++index<recipe.length)return;
      orders++;if(clean)combo++;
      const plus=combo===3;
      if(plus){time+=5;combo=0;}
      s.pop(240,280,plus?'布布加钟 +5 秒':'第 '+orders+' 单上桌！',plus?mint:gold,1);
      s.api.sound('good');
      if(orders===goal)s.end(1400+time*9+heart*80+assist*35,true,goal+' 份寿司都上桌啦，客人们很满意！');
      else order();
    }
    return {
      stats(){s.hud('上菜 '+orders+'/'+goal,'耐心 '+heart,'剩余 '+Math.ceil(time)+' 秒');},
      update(dt){
        time=max(0,time-dt);
        if(!time)s.end(orders*120+index*8,false,'打烊啦！今天送出了 '+orders+' 份寿司。');
      },
      down(x,y){
        if(y>568&&x>267&&assist>0){assist--;add(recipe[index]);return;}
        if(y>=338&&y<562&&x>=6&&x<474)add(trays[Math.floor((x-6)/156)+3*Math.floor((y-338)/115)]);
      },
      draw(c){
        sky(c,'#ffd4ad','#fbebc6');
        for(let i=0;i<8;i++)rect(c,i*60-2,-17,64,131,i%2?'#f77961':'#fff1d4',26);
        duo(c,s,'第 '+min(orders+1,goal)+' 位客人',(s.tier>=3?'每四单换盘':'从左到右配料')+' · 连续无误 '+combo+'/3');
        plate(c,18,104,444,119,'#fffaf0');
        recipe.forEach((k,i)=>{
          const x=240+(i-(recipe.length-1)/2)*84;
          rect(c,x-39,115,78,95,i<index?mint:i===index?gold:'#f5e6d7',14,i===index?'#aa611f':null,2);
          ingredient(c,k,x,149,22);
          text(c,i<index?'已加':names[k],x,190,16);
        });
        rect(c,0,269,480,375,'#db9a68',0);
        for(let i=0;i<10;i++)rect(c,0,271+i*41,480,3,'#ab633f80',0);
        dot(c,240,285,161,'#864c3f50',null,0,39);
        dot(c,240,274,167,'#87d5d2',ink,2,44);
        dot(c,240,274,148,'#e3fff3','#508f8a',2,33);
        for(let i=0;i<recipe.length;i++){
          const x=240+(i-(recipe.length-1)/2)*53;
          rect(c,x-22,262,44,30,'#fff7e2',14,ink,1.7);
          if(i<index)ingredient(c,recipe[i],x,260,19);
          else text(c,'＋',x,276,19,'#ad846a');
        }
        s.api.face(c,orders%2,38,274,47);
        s.api.face(c,1-orders%2,442,274,47);
        trays.forEach((k,i)=>{
          const x=84+i%3*156,y=394+Math.floor(i/3)*115;
          plate(c,x-70,y-52,140,102,cream);
          dot(c,x,y-10,46,'#fae5d0',null,0,25);
          ingredient(c,k,x,y-14,29);
          text(c,names[k],x,y+30,17);
        });
        text(c,'连续三单无误加 5 秒',140,598,17);
        button(c,365,597,191,54,assist?mint:cream,'一二帮厨 × '+assist);
      }
    };
  });

  register('beat','节拍音乐会','动作','节奏点击',
    '音符落到金线时，点击对应音轨或按 D、F、J、K。演出结束时达到命中目标即可过关。越接近金线得分越高。',
    '音符碰到金线时点对应列，也可按 D、F、J、K。',true,
    [['耳机一二','返听','每八次连续命中，下一拍判定范围加宽。'],['鼓手布布','补拍','前两次漏拍自动补救，保住连击。']],s=>{
    const track=[0,1,2,3,2,1,0,2,3,1,2,0,1,2,3,2, 0,2,1,3,2,0,3,1,0,1,3,2,3,1,2,0, 2,2,1,3,0,1,0,3,2,1,2,3,1,0,2,1];
    const beats=48+8*Math.floor(s.tier/3),goal=Math.ceil(beats*(2/3+s.tier*.013));
    const lanes=s.level===1?seq(4):s.shuffle(seq(4));
    const swing=s.level%3===0 ? .05 : 0;
    let clock=2;
    const notes=seq(beats,i=>{
      const phrase=Math.floor(i/8);
      const lane=lanes[track[(i+phrase*(s.level-1))%track.length]];
      const at=clock;
      clock+=.53-s.tier*.013-min(.07,phrase*.015)+(i%2?swing:-swing);
      return {lane,at};
    });
    const colors=['#ff959e','#8ce6cf','#ffdc80','#baa5fe'],flash=[0,0,0,0];
    let hit=0,combo=0,miss=0,rescue=2,wide=false,points=0,pulse=0,judge='',judgeTime=0;
    function grade(q,offset,save=false){
      q.done=true;hit++;combo++;flash[q.lane]=.21;
      const perfect=offset<=.077;
      judge=save?'布布补拍':perfect?'完美！':'命中';
      judgeTime=.32;s.mood[save?1:0]=.3;
      points+=(save?30:perfect?100:65)+min(20,combo);
      wide=combo%8===0;
      if(wide){judge='一二返听';s.mood[0]=.6;}
      if(!save&&offset>.08)s.api.sound(['tap','hit','good','tap'][q.lane]);
    }
    function tap(i) {
      if(i<0||i>3||s.t<1.2)return;
      const q=notes.find(q=>!q.done&&q.lane===i);
      const d=q?Math.abs(q.at-s.t):9;
      if(d<=(wide ? .25 : .175))grade(q,d);
      else if(s.t<notes.at(-1).at+.18){
        combo=0;wide=false;judge='跟着金线';judgeTime=.23;points=max(0,points-18);
      }
    }
    return {
      stats(){s.hud('命中 '+hit+'/'+goal,'连击 '+combo,'得分 '+points);},
      down(x,y){if(y>88)tap(Math.floor(x/120));},
      key(key){tap('dfjk'.indexOf(key.toLowerCase()));},
      update(dt){
        judgeTime-=dt;
        for(let i=0;i<4;i++)flash[i]-=dt;
        // Let the shared synthesizer handle mute, unlock and pause for every beat.
        while(pulse<notes.length&&s.t>=notes[pulse].at){
          s.api.sound(pulse%4===0?'good':pulse%2?'hit':'tap');pulse++;
        }
        for(const q of notes){
          if(q.done||s.t-q.at<=(wide ? .25 : .175))continue;
          if(rescue>0){rescue--;grade(q,.2,true);}
          else{q.done=true;wide=false;combo=0;miss++;judge='漏拍';judgeTime=.31;}
        }
        if(s.t>=notes.at(-1).at+.65)s.end(points,hit>=goal,'演出结束，命中 '+hit+' 拍，漏掉 '+miss+' 拍。');
      },
      draw(c){
        sky(c,'#55388b','#251d50','#ffffff40');
        duo(c,s,swing?'摇摆舞台':'星光舞台','布布补拍 × '+rescue+'   ·   剩余 '+(beats-hit-miss)+' 拍','#fff2e1');
        for(let i=0;i<4;i++){
          const x=i*120+60;
          rect(c,x-55,103,110,510,flash[i]>0?colors[i]+'65':'#3b306d',20,colors[i],2);
          for(let j=0;j<8;j++)rect(c,x-41,120+((j*53+s.t*75)%380),82,1,'#fff6ff22',1);
          button(c,x,568,93,68,flash[i]>0?cream:colors[i],'DFJK'[i],26);
        }
        const reach=wide?60:42;
        rect(c,7,484-reach,466,reach*2,wide?'#ffdb653e':'#fff7cb20',12);
        path(c,[[9,484],[471,484]],gold,5);
        for(const q of notes){
          if(q.done)continue;
          const y=484+(s.t-q.at)*240;if(y<120)continue;
          const x=60+120*q.lane;
          rect(c,x-41,y-18,82,36,colors[q.lane],18,cream,2);
          s.api.face(c,q.lane%2,x,y,32);
        }
        if(s.t<1.4)button(c,240,309,194,62,cream,'准备 · '+Math.ceil(2-s.t),23);
        if(judgeTime>0){
          rect(c,151,93,178,41,'#402354e8',18);
          text(c,judge,240,113,23,judge==='漏拍'?rose:gold);
        }
      }
    };
  });

  register('arch','靶心神箭手','动作','风向射箭',
    '从弓的附近向左下拉，松手射箭。拉得越远，箭速越快。注意风力和靶位，射完全部箭时累计达到目标环数即可获胜。',
    '按住弓向左下拉，沿虚线瞄准，松手发射。',true,
    [['羽毛一二','观风','拉弓时显示受风力和重力影响的弹道。'],['靶心布布','必中圈','点扩靶可让本箭的靶面变大，限两次。']],s=>{
    const start={x:156,y:416},targetX=401,gravity=460;
    const arrows=8+Math.floor(s.tier/3),goal=Math.ceil(arrows*(5.52+s.tier*.21));
    const winds=[0,48,-42,70,-78,32,-60,93],ys=[326,258,358,288,367,247,303,269];
    if(s.level>1)for(let i=0;i<arrows;i++){
      winds[i]=Math.round((s.api.random()*2-1)*(72+s.tier*12));
      ys[i]=Math.round(246+142*s.api.random());
    }
    let shot=0,total=0,fly=null,hold=null,rest=0,wide=false,boost=2,last=0;
    function at(v,t){
      return {x:start.x+v.x*t+winds[shot]*t*t/2,y:start.y+v.y*t+gravity*t*t/2};
    }
    function aim(x,y){
      const a=clamp(start.x-x,0,145),b=clamp(y-start.y,-28,137);
      return {x:a*3.9,y:-b*3.9};
    }
    function radius(){return wide?82:60-s.tier;}
    function arrow(c,x,y,a){
      c.save();c.translate(x,y);c.rotate(a);
      path(c,[[-51,0],[0,0]],ink,5);path(c,[[-51,0],[-4,0]],'#ffd783',2.5);
      path(c,[[4,0],[-9,-6],[-6,0],[-9,6]],ink,1.5,'#faf4e3');
      for(const side of [-1,1])path(c,[[-52,0],[-58,side*7],[-45,side*7],[-37,0]],ink,1.5,rose);
      c.restore();
    }
    return {
      stats(){s.hud('环数 '+total+'/'+goal,'箭 '+(shot+1)+'/'+arrows,'扩靶 '+boost);},
      down(x,y){
        if(fly||rest>0)return;
        if(x>290&&y>550){
          if(boost&&!wide){boost--;wide=true;s.api.sound('good');s.mood[1]=.6;}
        }else if(x<258&&y>263){hold=aim(x,y);s.api.sound('tap');}
      },
      move(x,y){if(hold)hold=aim(x,y);},
      up(x,y){
        if(!hold)return;
        const v=aim(x,y);hold=null;
        if(v.x<110){s.pop(147,373,'再向左拉远点',gold);return;}
        fly={v,t:0,...start};s.api.sound('tap');s.mood[0]=.52;
      },
      update(dt){
        if(rest>0){
          if((rest-=dt)<=0){
            if(shot===arrows-1){s.end(total*25+boost*20,total>=goal,arrows+' 箭共得 '+total+' 环，'+(total>=goal?'你就是神箭手！':'下次记得利用扩靶机会。'));return;}
            shot++;wide=false;
          }
          return;
        }
        if(!fly)return;
        const prev=fly.t;fly.t+=dt;Object.assign(fly,at(fly.v,fly.t));
        if(fly.x<targetX&&fly.y<590&&fly.x>0&&fly.t<3)return;
        last=0;
        if(fly.x>=targetX){
          let lo=prev,hi=fly.t;
          for(let i=0;i<12;i++){
            const t=(lo+hi)/2;
            if(at(fly.v,t).x<targetX)lo=t;else hi=t;
          }
          const d=Math.abs(at(fly.v,hi).y-ys[shot]);
          if(d<=radius())last=10-2*min(4,Math.floor(d*5/radius()));
        }
        total+=last;fly=null;rest=.86;
        s.api.sound(last?'good':'bad');s.pop(379,ys[shot]-64,last?last+' 环！':'脱靶',last?gold:rose,last?1:-1);
      },
      draw(c){
        sky(c,'#82cff4','#ffedbe');
        dot(c,90,168,46,'#fff3b5','#ffe584',7);
        for(let j=0;j<3;j++)for(let i=0;i<4;i++)
          dot(c,(95+180*j+sin(s.t*.24+j)*23+i*19)%560-70,137+j*27,22,'#fffbee',null,0,i%2?18:12);
        for(let i=0;i<4;i++)dot(c,i*180,551,170,i%2?'#90c998':'#acd798',null,0,175-i*14);
        rect(c,0,501,480,160,'#91c170',0);
        for(let i=0;i<22;i++)path(c,[[i*23-3,520+i%4*9],[i*23,528+i%4*9],[i*23+6,520+i%4*9]],'#6fa752',3);
        const w=winds[shot];
        duo(c,s,w?(w>0?'顺风 → ':'逆风 ← ')+Math.abs(w):'风平浪静',rest>0?(last?'命中 '+last+' 环':'这箭脱靶了'):arrows+' 箭累计 '+goal+' 环过关');
        const y=ys[shot],r=radius();
        path(c,[[361,516],[401,y],[441,516]],ink,13);
        path(c,[[361,516],[401,y],[441,516]],'#c28a54',8);
        for(let i=5;i>0;i--)dot(c,targetX,y,r*i/5,[null,'#ec5361','#fff2cf','#f77b5c',cream,'#76bed4'][i],ink,1.8,r*i/5,0);
        s.api.face(c,1,targetX,y,r*.34);
        s.api.face(c,0,91,411,48);
        if(hold&&hold.x>=110){
          for(let i=1;i<=19;i++){
            const p=at(hold,i*.045);
            if(p.x>targetX+4||p.y>600)break;
            dot(c,p.x,p.y,4.1,i===19?gold:cream,ink,1.3);
          }
        }
        if(!fly&&!hold&&rest<=0){
          dot(c,start.x,start.y,51+sin(s.t*3)*2,'#fff9d870','#fffbd4',2);
          path(c,[[134,448],[68,506],[91,503]],cream,5);
          path(c,[[68,506],[73,485]],cream,5);
        }
        const a=hold?Math.atan2(hold.y,hold.x||1):-.45,stretch=hold?min(55,Math.hypot(hold.x,hold.y)*.087):9;
        c.save();c.translate(start.x,start.y);c.rotate(a);
        path(c,[[-27,-57],[-stretch,0],[-27,57]],ink,2);
        c.beginPath();c.moveTo(-27,-57);c.quadraticCurveTo(28,0,-27,57);
        c.strokeStyle=ink;c.lineWidth=11;c.stroke();c.strokeStyle='#c98645';c.lineWidth=6;c.stroke();
        if(!fly)arrow(c,51-stretch,0,0);
        c.restore();
        if(fly)arrow(c,fly.x,fly.y,Math.atan2(fly.v.y+gravity*fly.t,fly.v.x+w*fly.t));
        button(c,147,587,261,62,cream,hold?'拉力 '+Math.round(hold.x/565.5*100)+'%':'向左下方拉弓',18);
        button(c,378,587,175,62,wide?gold:boost?mint:cream,wide?'靶面已扩大':'扩靶 × '+boost);
      }
    };
  });
})();
