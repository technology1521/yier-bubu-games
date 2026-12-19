// Turn-based games. Board positions are immutable across turns. Only integer
// moves travel over the wire. Replay reconstructs all derived state locally.
(() => {
  'use strict';
  const {abs,max,min,floor,round,cos,sin,PI}=Math;
  const each=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
  const sum=a=>a.reduce((x,y)=>x+y,0), count=(a,v)=>a.filter(x=>x===v).length;
  const clamp=(x,a,b)=>max(a,min(b,x)), sign=(x,y)=>x>y?1:x<y?2:3;
  const orth=[[1,0],[-1,0],[0,1],[0,-1]], diag=[[1,1],[-1,1],[1,-1],[-1,-1]], around=orth.concat(diag);
  const leaps=[[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]];
  const other=s=>3-s;
  const code=(a,b)=>100*(a+1)+b,src=m=>floor(m/100)-1,dst=m=>m%100;
  function grid(w,h=w){
    const cells=each(w*h),x=i=>i%w,y=i=>floor(i/w);
    const at=(a,b)=>a>=0&&b>=0&&a<w&&b<h?b*w+a:-1;
    const offset=(i,dx,dy)=>at(x(i)+dx,y(i)+dy);
    const near=(i,d=orth)=>d.map(([a,b])=>offset(i,a,b)).filter(v=>v>=0);
    return {w,h,cells,x,y,at,offset,near};
  }
  function random(seed){
    let n=(seed+32491)>>>0;
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
  }
  function shuffle(xs,rng){
    const a=xs.slice();
    for(let i=a.length-1;i>0;i--){let j=floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a;
  }
  const ink='#4c3842',ivory='#fff9ed',gold='#ffdb68',red='#fb867b',blue='#84c6fc',green='#93e6b5';
  const tones=['#f28080','#68c9b9','#ac95ec','#ffba56','#72b0f4','#df87bc'];
  const backdrop=['#ffe2bd','#bce9df','#e0d3f9','#ffdf96','#c4e5ff','#ffd6e8'];
  const side=['',red,blue],dark=['','#a93738','#23549c'];
  function rect(c,x,y,w,h,color,r=12,edge,width=2){
    c.beginPath();c.roundRect(x,y,w,h,min(r,w/2,h/2));c.fillStyle=color;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function dot(c,x,y,r,col,edge,width=2){
    c.beginPath();c.arc(x,y,r,0,2*PI);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function path(c,points,col,w=2,fill){
    c.beginPath();for(let [x,y] of points)c.lineTo(x,y);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function text(c,s,x,y,size=18,col=ink,width=430){
    c.fillStyle=col;c.font='bold '+size+'px "Microsoft YaHei","PingFang SC",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText(String(s),x,y,width);
  }
  function button(c,x,y,w,h,title,color=ivory,note='',edge=ink){
    rect(c,x,y+4,w,h,edge,15);
    rect(c,x,y,w,h,color,15,edge);
    text(c,title,x+w/2,y+h/2-(note?11:0),19,ink,w-12);
    if(note)text(c,note,x+w/2,y+h/2+12,15,'#775345',w-9);
  }
  function pawn(c,api,s,x,y,r,active=false){
    dot(c,x,y+2,r,dark[s]);dot(c,x,y,r,side[s],active?'#fff':dark[s],active?4:2);
    api.face(c,s-1,x,y,r*1.56);
  }
  function header(c,api,t,pal,goal,line){
    rect(c,0,0,480,640,backdrop[pal],0);
    for(let x=6;x<480;x+=38)for(let y=12;y<640;y+=53)dot(c,x+(y%2)*15,y,2.2,'#ffffff80');
    rect(c,10,10,460,70,ivory,20,ink);
    for(const i of [0,1])api.pet(c,i?'mint':'main',i?437:43,46,65,'idle',t);
    text(c,goal,240,33,21,ink,321);text(c,line,240,60,16,'#785251',322);
  }
  // The rules factory is deterministic for a given level. Human matches always
  // use a level-independent board, so two players need only share the move list.
  const boards=new Map();
  const PASS=9900;
  function board(id,title,genre,hint,help,build){
    const pal=boards.size%6;
    const setup=level=>opening(build(level),level);
    boards.set(id,{build:setup,pal});
    window.addParkGame(id,title,'谋略',genre,help,hint,true,[
      [title+' · 一二','棋路提示','单人局点提示，标出建议走法。难度越高，提示次数越少。'],
      [title+' · 布布','时光回退','单人局可悔棋，撤回自己的上一步和布布的应对。']]);
    window.register(id,api=>match(api,setup,pal,hint));
  }
  const byPieces=(b)=>sign(count(b,1),count(b,2));
  function rules(L,w,h,init,more){
    const g=grid(w,h),start={b:g.cells.map(init),p:1,n:0,last:-1,result:0};
    return {...g,start,...more(g,start)};
  }
  function advance(r,a,m){
    const b=a.b.slice(),p=a.p,g={...a,b,p:other(p),n:a.n+1,last:m};
    g.result=r.step(g,m,p,a)||0;
    if(!g.result&&g.n>=(r.cap||140))g.result=r.limit?r.limit(g):3;
    if(!g.result&&!r.moves(g).length)g.result=r.stuck?r.stuck(g):p;
    return g;
  }
  function replay(r,moves){
    if(!Array.isArray(moves)||moves.length>(r.cap||140))return null;
    let a=r.start;
    for(let m of moves){
      if(a.result||!Number.isSafeInteger(m)||m<0||!r.moves(a).includes(m))return null;
      a=advance(r,a,m);
    }
    return a;
  }
  // Human matches start on untouched boards. Solo leagues also include
  // midgame starts, sampled from legal alternating moves. Reject positions
  // where the first move could already end the game.
  function opening(r,L){
    if(!L||L<4||r.sweets||r.colors||L%10===1)return r;
    const rng=random(9949*L+29*r.w+r.h);
    for(let i=0;i<7;i++){
      let g=r.start;
      const n=2*(1+floor(rng()*min(5,1+floor(L/17))));
      for(let k=0;k<n&&!g.result;k++){
        let choices=r.moves(g);
        g=advance(r,g,choices[floor(rng()*choices.length)]);
      }
      if(g.result)continue;
      const moves=r.moves(g);
      if(moves.length<2||moves.some(m=>advance(r,g,m).result===1))continue;
      return {...r,start:{...g,n:0,last:-1}};
    }
    return r;
  }
  window.ParkTactics={
    isBoard:id=>boards.has(id),
    outcome(id,moves){
      if(!boards.has(id))return -1;
      return replay(boards.get(id).build(0),moves)?.result??-1;
    }
  };

  board('tadrop','重力四连','竖落连珠','点一列投棋，横竖斜连四枚。',
    '棋子会落到所点列的最低空位。横、竖或对角线连成四枚获胜。后期棋盘增大，岩石会改变每列能用的深度。',L=>{
    let w=L&&L<24?5:L&&L<51?6:7,h=L&&L<43?5:6;
    return rules(L,w,h,i=>L>=51&&i>=w*(h-1)&&(i+L)%4===0?3:0,({cells,x,y,at})=>{
      let lines=[];
      for(let i of cells)for(let [dx,dy] of [[1,1],[0,1],[1,0],[-1,1]]){
        let row=each(4,k=>at(x(i)+dx*k,y(i)+dy*k));
        if(!row.includes(-1))lines.push(row);
      }
      return {
        drop:true,goal:'先把四颗棋子连成线',
        moves:({b})=>cells.filter(i=>!b[i]&&(i+w>=b.length||b[i+w])),
        step(g,m,p){g.b[m]=p;return lines.some(row=>row.includes(m)&&row.every(i=>g.b[i]===p))?p:0},
        stuck:()=>3,
        score:({b},p)=>sum(lines.map(row=>{
          let a=row.map(i=>b[i]);if(a.includes(3))return 0;
          let n=count(a,p),m=count(a,3-p);
          return n&&m?0:n?[0,1,6,80][n]:-[0,1,6,80][m];
        }))
      }
    });
  });
  board('taflip','翻面棋','夹子变色','夹住对手的一排棋子才能落子。',
    '横竖斜方向上，新子和原有己方棋子之间的连续对手棋子会全部翻面。无处落子需点跳过，双方都无处下时多者胜。',L=>{
    const w=L&&L<15?4:L&&L<72?6:8;
    return rules(L,w,w,i=>0,({cells,x,y,offset},s)=>{
      let m=w/2-1,u=m*w+m;
      s.b[u]=s.b[u+w+1]=2;s.b[u+1]=s.b[u+w]=1;
      const flips=(b,p,i)=>{
        if(b[i])return [];
        let out=[];
        for(let [dx,dy] of around){
          let j=offset(i,dx,dy),row=[];
          while(b[j]===3-p){row.push(j);j=offset(j,dx,dy)}
          if(b[j]===p)out.push(...row);
        }
        return out;
      };
      const legal=(b,p)=>cells.filter(i=>flips(b,p,i).length);
      return {goal:'终局时保有更多棋子',
        moves({b,p}){let a=legal(b,p);return a.length?a:legal(b,3-p).length?[PASS]:[]},
        step(g,m,p){if(m!==PASS){for(let i of flips(g.b,p,m))g.b[i]=p;g.b[m]=p}},
        stuck:g=>byPieces(g.b),
        score:({b},p)=>sum(cells.map(i=>(!b[i]?0:b[i]===p?1:-1)*(x(i)%(w-1)===0&&y(i)%(w-1)===0?21:1)))+2*(legal(b,p).length-legal(b,3-p).length)
      }
    });
  });
  board('tahex','彩虹六角桥','六边连通','一二连上下红边，布布连左右蓝边。',
    '轮流占一块六角地，先用共边相邻的己方地块接通自己的两条边即胜。先手接通上边和下边，后手接通左边和右边。',L=>{
    let w=L?4+floor((L-1)/25):6;
    return rules(L,w,w,()=>0,({cells,x,y,near})=>{
      let link=cells.map(i=>near(i,orth.concat([[1,-1],[-1,1]])));
      function distance(b,p){
        let axis=p===1?y:x,d=cells.map(i=>axis(i)===0&&b[i]!==3-p?Number(!b[i]):99);
        let active=cells.filter(i=>d[i]<99);
        while(active.length){
          let i=active.pop();
          for(let j of link[i])if(b[j]!==3-p&&d[i]+Number(!b[j])<d[j]){
            d[j]=d[i]+Number(!b[j]);active.push(j);
          }
        }
        return min(...cells.filter(i=>axis(i)===w-1).map(i=>d[i]));
      }
      return {hex:true,goal:'红连上下，蓝连左右',
        moves:({b})=>cells.filter(i=>!b[i]),
        step(g,m,p){g.b[m]=p;return !distance(g.b,p)?p:0},
        score:({b},p)=>10*(distance(b,3-p)-distance(b,p))};
    });
  });
  board('tavirus','分身领地','复制同化','走一格复制，跳两格搬家。',
    '先选己方棋子，再选空位。相邻一格会复制一枚，跳两格会离开原位。落点周围八格的对手全部变成己方。无处走或达到步数上限时多者胜。',L=>{
    let w=L?4+floor((L-1)/25):6;
    return rules(L,w,w,i=>i===0||i===w*w-1?1:i===w-1||i===w*(w-1)?2:
      L>=45&&i%w>0&&i%w<w-1&&(i+L)%11===0?3:0,({cells,x,y,near})=>{
      const dist=(i,j)=>max(abs(x(i)-x(j)),abs(y(i)-y(j)));
      return {cap:3*w*w,goal:'靠近对手，将它变成你的棋',
        moves:({b,p})=>cells.filter(i=>b[i]===p).flatMap(i=>cells.filter(j=>!b[j]&&dist(i,j)<=2).map(j=>code(i,j))),
        step(g,m,p){let i=src(m),j=dst(m);if(dist(i,j)===2)g.b[i]=0;
          g.b[j]=p;for(let v of near(j,around))if(g.b[v]===3-p)g.b[v]=p},
        stuck:g=>byPieces(g.b),limit:g=>byPieces(g.b),
        score:({b},p)=>count(b,p)-count(b,3-p)
      }
    });
  });
  board('tapawns','小兵过河','推线攻防','红向上蓝向下，斜走可吃子。',
    '点击己方棋子后直走一格，或斜向前走一格。直走要求前方为空，斜走还能吃掉对方棋子。闯到对方底线或困住对方获胜。',L=>{
    const w=L?4+floor((L-1)/25):6,h=w+1,n=L&&L<31?1:2;
    return rules(L,w,h,i=>i<n*w?2:i>=w*(h-n)?1:0,({cells,y,offset})=>{
      const progress=(i,p)=>p===1?h-1-y(i):y(i);
      return {goal:'让任意小兵率先冲到底线',
        moves:({b,p})=>cells.filter(i=>b[i]===p).flatMap(i=>[-1,0,1].map(dx=>offset(i,dx,p===1?-1:1))
          .filter((j,d)=>j>=0&&(!b[j]||d!==1&&b[j]===3-p)).map(j=>code(i,j))),
        step(g,m,p){g.b[src(m)]=0;g.b[dst(m)]=p;return progress(dst(m),p)===h-1?p:0},
        score:({b},p)=>sum(cells.map(i=>!b[i]?0:(b[i]===p?1:-1)*(8+progress(i,b[i])**2)))
      }
    });
  });
  board('taknight','独木跳马','跳跃封路','马走日字，离开的格子会塌陷。',
    '选择亮起的格子跳过去，每次横走两格再竖走一格或相反。离开的地块永久塌陷，轮到对手无路可走时获胜。',L=>{
    let w=L?4+floor((L-1)/25):6;
    return rules(L,w,w,i=>i===w*w-1?1:i===0?2:L>=31&&i%w>0&&(i+L)%13===0?3:0,({near},s)=>{
      const reach=(b,p)=>near(b.indexOf(p),leaps).filter(i=>!b[i]);
      if(!reach(s.b,1).length||!reach(s.b,2).length)s.b=s.b.map(v=>v===3?0:v);
      return {goal:'走日字，困住对方的马',
        moves:({b,p})=>reach(b,p),
        step(g,m,p){g.b[g.b.indexOf(p)]=3;g.b[m]=p},
        score:({b},p)=>reach(b,p).length-reach(b,3-p).length
      }
    });
  });
  board('tachomp','芥末饼干','矩形切分','吃掉选中格和它右下方整片。',
    '点一块饼干，同时取走它右边、下边和右下方的所有饼干。谁被迫取走左上角的芥末饼干谁就输了。',L=>{
    const w=L?4+floor((L-1)/20):6;
    return rules(L,w,w-1,()=>0,({x,y,cells})=>({
      candy:true,goal:'把芥末那一块留给对方',
      moves:({b})=>cells.filter(i=>!b[i]),
      step(g,m,p){if(!m)return 3-p;for(let j of cells)if(x(j)>=x(m)&&y(j)>=y(m))g.b[j]=3;return count(g.b,0)===1?p:0},
      score:({b,p:q},p)=>{
        let d=abs(count(b.slice(0,w),0)-cells.filter(i=>!x(i)&&!b[i]).length);
        return (q===p?-1:1)*(d===0?5:0);
      }
    }));
  });
  board('tadomino','长砖争地','方向铺砖','红竖蓝横，两格连放。',
    '一二只能竖放砖，布布只能横放砖。点击高亮的起点，向下或向右占用相邻两格。轮到对方时没有空位就赢。',L=>{
    let w=L?4+floor((L-1)/24):6;
    return rules(L,w,w,i=>L>20&&(i+L)%17===0?3:0,({cells,offset})=>{
      const second=(i,p)=>offset(i,p===2?1:0,p===1?1:0);
      const legal=(b,p)=>cells.filter(i=>!b[i]&&b[second(i,p)]===0);
      return {second,goal:'红向下，蓝向右，封住空位',
        moves:({b,p})=>legal(b,p),
        step(g,m,p){g.b[m]=p;g.b[second(m,p)]=p},
        score:({b},p)=>legal(b,p).length-legal(b,3-p).length
      }
    });
  });
  board('tanine','三子移位','移动成线','先放三枚，再移动一枚连成线。',
    '轮流放下各自三枚棋子，随后选择己方棋子，移至相邻空格。横竖斜连成三枚或让对方无法移动获胜，满 40 手平局。进阶关只能横竖走。',L=>{
    const w=L&&L>=42?4:3;
    return rules(L,w,w,()=>0,({cells,near,offset})=>{
      const lines=[];
      for(let i of cells)for(let [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]])
        if(offset(i,dx*2,dy*2)>=0)lines.push([i,offset(i,dx,dy),offset(i,dx*2,dy*2)]);
      return {cap:40,goal:'横竖斜三连 · 40 手内取胜',
        moves:({b,p})=>count(b,p)<3?cells.filter(i=>!b[i]):
          cells.filter(i=>b[i]===p).flatMap(i=>near(i,L>=42?orth:around).filter(j=>!b[j]).map(j=>code(i,j))),
        step(g,m,p){if(src(m)>=0)g.b[src(m)]=0;g.b[dst(m)]=p;return lines.some(a=>a.every(i=>g.b[i]===p))?p:0},
        score:({b},p)=>sum(lines.map(row=>{let a=row.map(i=>b[i]);return a.includes(p)&&a.includes(3-p)?0:
          a.includes(p)?count(a,p)**2:-(count(a,3-p)**2)}))
      }
    });
  });
  board('tanim','糖果分堆','取子博弈','每次取一排中的一颗或多颗。',
    '点选一颗糖果，将它和它右边同排的糖果全部拿走。只能选一排。拿到最后一颗糖果的人获胜。',L=>{
    const h=L?3+floor((L-1)/25):4,w=h+2;
    const piles=each(h,i=>1+(i*3+floor(L/(i+1))+L)%w);
    if(!piles.reduce((a,b)=>a^b))piles[0]=piles[0]===w?1:piles[0]+1;
    return rules(L,w,h,i=>i%w<piles[floor(i/w)]?0:3,({cells,x,y})=>({
      sweets:true,goal:'抢到最后一颗糖果',
      moves:({b})=>cells.filter(i=>!b[i]),
      step(g,m,p){for(let j of cells)if(y(j)===y(m)&&x(j)>=x(m))g.b[j]=3},
      score:({b,p:q},p)=>(q===p?-1:1)*(each(h,i=>count(b.slice(i*w,(i+1)*w),0)).reduce((a,b)=>a^b)?0:12)
    }));
  });
  board('tajump','跳吃森林','隔子跳吃','越过一枚对手，落到它身后的空位。',
    '选一枚自己的棋子，横竖跳过紧邻的对手棋子并吃掉它，落点须为空。每次只能跳一次。让对方无法跳跃即获胜。',L=>{
    const w=L?4+floor((L-1)/34)*2:6;
    return rules(L,w,w,i=>(i===0||i===1||i===w*w-1||i===w*w-2)?0:(i+floor(i/w))%2+1,({cells,offset})=>{
      const move=(b,p)=>cells.filter(i=>b[i]===p).flatMap(i=>orth.filter(([dx,dy])=>b[offset(i,dx,dy)]===3-p&&b[offset(i,2*dx,2*dy)]===0)
        .map(([dx,dy])=>code(i,offset(i,dx*2,dy*2))));
      return {goal:'隔一枚对方的棋，跳进空格',
        moves:({b,p})=>move(b,p),
        step(g,m,p){g.b[src(m)]=g.b[(src(m)+dst(m))/2]=0;g.b[dst(m)]=p},
        score:({b},p)=>move(b,p).length-move(b,3-p).length+count(b,p)-count(b,3-p)
      }
    });
  });
  board('tahoney','蜂巢染色','色块扩张','点击领地旁的色块，吞并同色邻居。',
    '红从左下、蓝从右上出发。每次点领地紧邻的一种颜色，所有和领地连通的同色方格都归你。一方被困或占满时，格数多的获胜。',L=>{
    const w=L?5+floor((L-1)/25):7,rng=random(7563+L);
    const colors=each(w*w,()=>floor(rng()*(L<42&&L?4:6)));
    return rules(L,w,w,i=>i===w*(w-1)?1:i===w-1?2:0,({cells,near})=>({
      colors,goal:'选相邻的色块，抢更多地盘',
      moves:({b,p})=>cells.filter(i=>!b[i]&&near(i).some(j=>b[j]===p)),
      step(g,m,p){
        let q=cells.filter(i=>g.b[i]===p);
        while(q.length){for(let v of near(q.pop()))if(!g.b[v]&&colors[v]===colors[m]){g.b[v]=p;q.push(v)}}
      },
      stuck:g=>byPieces(g.b),score:({b},p)=>count(b,p)-count(b,3-p)
    }));
  });
  board('taboxes','围格争星','连边得分','点两点间的短线，封闭方格得分。',
    '轮流描一条边。补上一个方格的最后一条边，就得到这个方格。即使得分也轮换。棋盘铺满后占格多的一方胜。',L=>{
    const w=L&&L<=30?5:L&&L>74?9:7;
    return rules(L,w,w,()=>0,({cells,x,y,near})=>{
      const edges=cells.filter(i=>(x(i)+y(i))%2),boxes=cells.filter(i=>x(i)%2&&y(i)%2);
      const points=(b,p)=>boxes.filter(i=>b[i]===p).length;
      return {boxes:true,goal:'描最后一笔，围成你的方格',
        moves:({b})=>edges.filter(i=>!b[i]),
        step(g,m,p){g.b[m]=p;for(let i of near(m))if(boxes.includes(i)&&near(i).every(j=>g.b[j]))g.b[i]=p},
        stuck:g=>sign(points(g.b,1),points(g.b,2)),
        score:({b,p:q},p)=>4*(points(b,p)-points(b,3-p))+(q===p?1:-1)*boxes.filter(i=>near(i).filter(j=>b[j]).length===3).length
      }
    });
  });
  board('tapeak','山巅筑塔','升层占峰','走到相邻格，脚下旧地会升高。',
    '选亮起的邻格移动，可以下坡或爬高一级，每次离开的格子升高一层。踏上三层高台或让对方无路可走获胜。',L=>{
    const w=L?4+floor((L-1)/31):5;
    return rules(L,w,w,i=>i===0?2:i===w*w-1?1:0,({cells,near},s)=>{
      s.z=cells.map(i=>!s.b[i]&&L>15&&(L+i)%7===3?1:0);
      const valid=(b,z,p)=>{let i=b.indexOf(p);return near(i,around).filter(j=>!b[j]&&z[j]-z[i]<=1)};
      return {peak:true,goal:'升高旧地，抢先攀上第三层',
        moves:({b,z,p})=>valid(b,z,p),step(g,m,p){
          const i=g.b.indexOf(p);g.z=g.z.slice();g.z[i]++;g.b[i]=0;g.b[m]=p;
          if(g.z[m]===3)return p;
        },
        score:({b,z},p)=>4*(z[b.indexOf(p)]-z[b.indexOf(3-p)])+valid(b,z,p).length-valid(b,z,3-p).length
      }
    });
  });
  board('taqueen','流星冰湖','直线滑行','沿直线或斜线滑行，冰面会碎。',
    '点击绿点，可沿横竖斜方向滑过任意距离。经过的冰格和起点全部碎裂，不能穿过冰洞或对方。先让对方无路可滑即获胜。',L=>{
    const w=L?4+floor((L-1)/25):6;
    return rules(L,w,w,i=>i===0?2:i===w*w-1?1:L>=40&&i%w>0&&(i+L)%13===0?3:0,({offset})=>{
      const slide=(b,p)=>around.flatMap(([dx,dy])=>{
        let m=b.indexOf(p),out=[];while(b[m=offset(m,dx,dy)]===0)out.push(m);return out;
      });
      return {goal:'滑过的冰面都会消失',
        moves:({b,p})=>slide(b,p),
        step(g,m,p){
          const i=g.b.indexOf(p);
          const dx=Math.sign(m%w-i%w),dy=Math.sign(floor(m/w)-floor(i/w));
          for(let j=i;j!==m;j=offset(j,dx,dy))g.b[j]=3;
          g.b[m]=p;
        },
        score:({b},p)=>slide(b,p).length-slide(b,3-p).length
      }
    });
  });

  // Search one to four plies depending on the branching factor. The soft
  // cap bounds CPU time for wide boards on phones. Ties are seeded by level.
  function think(r,g,L,advice=false,attempt=0){
    const p=g.p,options=r.moves(g),rng=random(101*L+727*g.n+(advice?8:7919*attempt));
    if(!advice&&rng()<max(.04,.78-L*.009))return options[floor(rng()*options.length)];
    let depth=advice||L>=74?options.length<9?4:options.length<=22?3:2:L>=35?2:1;
    let nodes=0,cap=options.length>40?500:980;
    const evaluate=(v,h,alpha,beta)=>{
      nodes++;
      if(v.result)return v.result===3?0:(v.result===p?1:-1)*(99999+h);
      if(h<=0||nodes>=cap)return r.score(v,p);
      const high=v.p===p;
      let best=high?-1e6:1e6;
      for(const m of r.moves(v)){
        let score=evaluate(advance(r,v,m),h-1,alpha,beta);
        if(high){best=max(best,score);alpha=max(alpha,best)}
        else{best=min(best,score);beta=min(beta,best)}
        if(alpha>=beta)break;
      }
      return best;
    };
    const all=shuffle(options,rng).map(m=>{
      const next=advance(r,g,m);
      return {m,next,value:evaluate(next,0,-1e6,1e6)};
    }).sort((a,b)=>b.value-a.value);
    for(let d=2;d<=depth&&nodes<cap;d++){
      let best=-1e6;
      const values=[];
      for(let a of all){
        const n=evaluate(a.next,d-1,best,1e6);
        values.push(n);best=max(n,best);
        if(nodes>=cap)break;
      }
      if(nodes>=cap)break;
      all.forEach((a,i)=>a.value=values[i]);
      all.sort((a,b)=>b.value-a.value);
    }
    const pool=advice||L>=65?1:min(all.length,1+floor((70-L)/23));
    return all[floor(rng()*pool)].m;
  }
  // After three solo losses or draws, offer an assisted start. A retry
  // always opens at full strength until the player explicitly opts in.
  const streaks=new WeakMap();
  function match(api,build,pal,hint){
    const duel=api.duel,L=duel?0:api.level,previous=streaks.get(build);
    const attempt=!duel&&previous?.level===L?previous.losses:0;
    let training=false,r,rank,w,h,x,y,cells,D;
    function prepare(){
      r=build(training?0:L);
      rank=training?max(1,L-18*(attempt-2)):L;
      ({w,h,x,y,cells}=r);
      D=min(111,428/(w+(r.hex?(h-1)*.5:0)),422/h);
    }
    prepare();
    const pos=i=>[240+(x(i)-(w-1)/2+(r.hex?(y(i)-(h-1)/2)*.5:0))*D,
      320+(y(i)-(h-1)/2)*D*(r.hex?.865:1)];
    const me=()=>duel?.color||1;
    let g=r.start,moves=[],opts=r.moves(g),selected=-1,recommend=-1;
    let wait=0,now=0,done=false,notice='',until=0,hints=6-floor(L/23),undos=5-floor(L/22),hud='';
    const updateHud=()=>{
      const labels=[duel?'好友对战':training?'陪练 '+rank+' 级':'电脑 '+L+' 级','第 '+(floor(g.n/2)+1)+' 回合',g.result?
        g.result===3?'平局':g.result===me()?'获胜':'惜败':me()===g.p?'轮到你':duel?'好友回合':'布布思考'];
      if(hud!==labels.join('')){api.hud(...labels);hud=labels.join('')}
    };
    function reset(a,ms){
      g=a;moves=ms;opts=g.result?[]:r.moves(g);
      selected=recommend=-1;until=0;
      if(!duel)wait=g.result?.85:g.p===2?.46:0;
      updateHud();
    }
    function sync(){
      if(!duel||duel.moves===moves)return;
      const a=replay(r,duel.moves);
      if(a){if(duel.moves.length===moves.length+1)api.sound('tap');reset(a,duel.moves)}
    }
    const say=s=>{notice=s;until=now+1.6};
    function send(m){
      if(duel){duel.play(m);sync()}
      else{reset(advance(r,g,m),[...moves,m]);api.sound('tap')}
    }
    const target=i=>opts.includes(i)||selected>=0&&opts.includes(code(selected,i));
    function down(px,py){
      sync();
      if(done||g.result||duel&&!duel.connected)return;
      if(attempt>=3&&!moves.length&&py>=566&&py<=622&&px>=180&&px<=300){
        training=!training;prepare();reset(r.start,[]);
        say(training?'标准棋盘 · 陪练获胜可过关，得分减半':'已恢复本关棋盘和难度');
        api.sound('tap');return;
      }
      if(!duel&&py>=569&&px>=305){
        if(!moves.length||!undos){say(!moves.length?'还没落子':'悔棋机会已用完');return}
        let ms=moves.slice(0,g.p===1?-2:-1);
        reset(replay(r,ms),ms);undos--;api.sound('tap');return;
      }
      if(me()!==g.p)return;
      if(py>=569){
        if(opts.includes(PASS)){send(PASS);return}
        if(!duel&&px<=179){
          if(recommend<0){
            if(!hints){say('提示已用完');return}
            recommend=think(r,g,L,true);hints--;
          }
          selected=src(recommend);say('点击金色圆环中的位置');api.sound('good');
        }
        return;
      }
      let i=-1,best=D*.72;
      for(let j of cells){
        let [m,n]=pos(j),dist=Math.hypot(m-px,n-py);
        if(dist<best){i=j;best=dist}
      }
      if(i<0||opts.includes(PASS))return;
      if(r.drop)i=opts.find(a=>x(a)===x(i))??-1;
      if(i<0){say('这一列已经满了');return}
      if(target(i)){send(opts.includes(i)?i:code(selected,i));return}
      if(opts.some(m=>src(m)===i)){
        selected=i===selected?-1:i;until=0;api.sound('tap');return;
      }
      say(selected<0&&opts.some(m=>src(m)>=0)?'先选带亮圈的己方棋子':'试试绿色标记的位置');
    }
    function update(dt){
      if(done)return;
      now+=dt;sync();
      if(!duel&&wait>0&&(wait-=dt)<=0){
        if(g.result){
          let won=g.result===1;
          done=true;
          streaks.set(build,{level:L,losses:won?0:attempt+1});
          const score=1400+L*14-g.n*3+hints*29+undos*34;
          api.end(won?(training?floor(score/2):score):g.n*3,won,
            won?(training?'陪练过关，得分减半。':'一二赢了！')+'共走 '+g.n+' 手。':attempt>=2?'下局落子前可点「陪练」，用标准棋盘过关，得分减半。':
              g.result===3?'平分秋色，再试一种打法吧。':'布布赢了。'+hint);
        }else send(think(r,g,rank,false,attempt));
      }
    }
    function draw(c){
      sync();c.save();c.lineJoin=c.lineCap='round';
      const pass=opts.includes(PASS);
      const desc=pass?'没有合适的落点，点下方跳过':now<until?notice:
        r.cap?'还可走 '+(r.cap-g.n)+' 手 · '+hint:hint;
      header(c,api,now,pal,r.goal,desc);
      rect(c,12,95,456,450,'#ffffff75',21,'#ffffffbf');
      if(r.hex){
        for(let i=0;i<w;i++){
          const [a,b]=pos(i),[d,e]=pos(w*(h-1)+i),[f,j]=pos(i*w),[k,l]=pos(i*w+w-1);
          dot(c,a,b-.67*D,5,red);dot(c,d,e+.67*D,5,red);
          dot(c,f-.65*D,j,5,blue);dot(c,k+.65*D,l,5,blue);
        }
      }
      for(let i of cells){
        const [u,v]=pos(i),b=g.b[i],legal=target(i),from=opts.some(m=>src(m)===i),can=g.p===me();
        const d=D*.46,F=r.colors?tones[r.colors[i]]:r.peak?['#fff6d9','#ffd478','#fda67d','#d77d91'][g.z[i]]:ivory;
        if(r.boxes){
          if(x(i)%2+y(i)%2===0)dot(c,u,v,7,ink);
          else if(x(i)%2&&y(i)%2){
            rect(c,u-d*1.7,v-d*1.7,d*3.4,d*3.4,b?side[b]:'#ffffff66',8);
            if(b)pawn(c,api,b,u,v,d);
          }else {
            const a=x(i)%2?.84*D:8,l=x(i)%2?8:.84*D;
            rect(c,u-a,v-l,2*a,2*l,b?dark[b]:'#ffffff',7,b?dark[b]:'#78b6aa');
          }
        }else if((r.sweets||r.candy)&&b===3){
          dot(c,u,v,3,'#ffffff');
        }else if(r.candy||r.sweets){
          let col=!i&&r.candy?'#a2cc5c':r.sweets?tones[y(i)%6]:'#eeb463';
          rect(c,u-d,v-d,d*2,d*2,col,r.candy?d*.28:d,ink);
          if(!i&&r.candy)text(c,'芥末',u,v,D*.31);
          else for(let j=0;j<3;j++)dot(c,u+cos(j*2)*d*.43,v+sin(j*2)*d*.46,d*.14,r.sweets?'#fff5d3':'#a05c36');
        }else{
          if(r.hex){
            path(c,each(6,k=>[u+sin(k*PI/3)*D*.55,v+cos(k*PI/3)*D*.55]),'#81605c',1.4,b?side[b]:F);
          }else{
            rect(c,u-d,v-d,d*2,d*2,b===3?'#847988':b?side[b]:F,D*.15,'#966f6752');
          }
          if(b===1||b===2)pawn(c,api,b,u,v,D*.36,selected===i);
          if(r.colors&&!b)text(c,'●▲◆★♥✚'[r.colors[i]],u,v,D*.49,'#583753');
          if(r.peak)text(c,g.z[i],u+d*.65,v-d*.65,min(23,D*.31),ink);
          if(b===3)text(c,'×',u,v,D*.5,'#c4b4be');
        }
        if(can&&legal&&!r.sweets&&!r.candy&&!r.colors)dot(c,u,v,D*.113,'#15886f','#fff',1.6);
        if(can&&(r.colors&&legal||from))dot(c,u,v,D*.41,null,selected===i?'#fef82e':'#248975',3);
        if(g.last!==PASS&&dst(g.last)===i&&g.last>=0)dot(c,u-D*.26,v-D*.26,5,'#eb4056','#fff',2);
        if(recommend>=0&&i===dst(recommend))dot(c,u,v,D*(.45+.03*sin(now*8)),null,'#ec9c00',5);
      }
      if(duel&&!pass){
        for(let s of [1,2])button(c,16+(s-1)*231,566,217,56,(s===me()?'你':'好友')+' · '+(s===1?'红方一二':'蓝方布布'),side[s]);
      }else if(pass)button(c,16,566,448,56,g.p===me()?'跳过本手':'等待对方跳过',green);
      else {
        button(c,16,566,153,56,'提示 × '+hints,gold);
        button(c,311,566,153,56,'悔棋 × '+undos,ivory);
        if(attempt>=3&&!moves.length)button(c,180,566,120,56,training?'原难度':'陪练',green);
        else text(c,'你执红 · 先手',240,593,16,dark[1]);
      }
      c.restore();
    }
    updateHud();
    return {down,update,draw};
  }

  // Strategy scenarios. Actions are pure descriptions and transitions; a
  // bounded planning pass finds a playable route before setting the target.
  // The same seeded forecast is visible to both challengers. Rewind restores
  // stocks, cards and score, not just the current day.
  const plans=new Map();
  const cloneState=g=>({...g,a:g.a.slice(),b:g.b.slice(),k:g.k.slice(),n:g.n+1});
  function choices(r,g){
    return r.options(g).map((v,i)=>{
      if(!v||v[3]===false)return null;
      const n=cloneState(g);r.apply(g,n,i);
      return {i,v,n};
    }).filter(Boolean);
  }
  function route(r,g,width=7){
    let pool=[{g,first:-1}],limit=r.total-g.n;
    for(let k=0;k<limit;k++){
      let next=[],seen=new Set();
      for(let cur of pool)for(let {n,i} of choices(r,cur.g)){
        const key=[...n.a,...n.b,...n.k,n.v].join(',');
        if(seen.has(key))continue;
        seen.add(key);
        const value=n.v+(n.n===r.total?0:r.potential?.(n)||0);
        next.push({g:n,first:k?cur.first:i,value});
      }
      pool=next.sort((x,y)=>y.value-x.value).slice(0,width);
    }
    return {score:pool[0].g.v,move:pool[0].first};
  }
  function session(L,id,make){
    const tier=floor((L-1)/20),rng=random(L*2593+id.charCodeAt(2)*73+id.length);
    const roll=n=>floor(rng()*n),span=10+tier*2;
    const r=make({L,tier,span,roll,rng,order:n=>shuffle(each(n),rng)});
    r.start={a:[],b:[],k:[],v:0,n:0,...r.start};
    const best=route(r,r.start);
    r.target=max(1,floor(best.score*(.52+.0037*L)));
    r.initial=best.move;
    return r;
  }
  function plan(id,title,genre,hint,help,make){
    let pal=plans.size%6;
    plans.set(id,make);
    window.addParkGame(id,title,'谋略',genre,help+' 在规定回合内达到本关目标。',hint,true,[
      [title+' · 一二','行动建议','点建议查看接下来值得考虑的一步，金圈标记推荐行动。'],
      [title+' · 布布','回到上轮','回退一步，恢复当时的物资和局面，试试另一套策略。']]);
    window.register(id,api=>adventure(api,id,title,hint,pal,make));
  }
  // Small vector illustrations double as markers on selectable maps.
  function marker(c,key,x,y,z,col){
    c.save();c.translate(x,y);c.scale(z/42,z/42);c.lineWidth=2;
    if(key==='tree'){
      rect(c,-4,6,8,15,'#936448',2);
      for(let [a,b] of [[-7,2],[8,1],[1,-9]])dot(c,a,b,11,col,'#317050',1.4);
      dot(c,-4,-13,3,'#ffffffac');
    }else if(key==='house'){
      rect(c,-15,-4,30,22,'#fff2c5',3,ink,2);rect(c,-5,4,10,14,'#ac7657',2);
      path(c,[[-20,-4],[0,-20],[20,-4]],ink,2,col);
    }else if(key==='gem'){
      path(c,[[-18,-4],[-9,-16],[10,-16],[19,-4],[0,19]],ink,2,col);
      path(c,[[-17,-4],[17,-4]],'#fff',2);path(c,[[-7,-14],[-3,-5],[0,14]],'#fff',2);
    }else if(key==='shield'){
      path(c,[[-15,-14],[0,-20],[15,-14],[14,5],[0,20],[-14,5]],ink,2,col);
      path(c,[[-8,-1],[-2,6],[9,-7]],'white',3);
    }else if(key==='ship'){
      path(c,[[-20,5],[20,5],[12,16],[-11,16]],ink,2,col);
      path(c,[[-4,-18],[-4,1],[15,1]],ink,2,'#fffefa');
    }else if(key==='chest'){
      rect(c,-18,-12,36,28,col,5,ink,2);path(c,[[-18,-1],[18,-1]],ink,2);rect(c,-4,-5,8,10,gold,2,ink);
    }else if(key==='fire'){
      path(c,[[-1,-20],[8,-6],[15,-9],[18,7],[8,16],[-8,16],[-17,6],[-13,-12],[-7,-4]],ink,1.8,col);
      dot(c,0,7,8,'#ffe469');
    }else{
      dot(c,0,0,19,col,ink,2);
      text(c,key,0,1,21,ink,32);
    }
    c.restore();
  }
  function adventure(api,id,title,hint,pal,make){
    const L=api.level,r=session(L,id,make),history=[];
    let g=r.start,hints=6-floor(L/24),undos=5-floor(L/24),rec=-1,done=0,now=0,active=-1,flash=-5;
    let opts=r.options(g),msg=hint,delta=0,boxes=[];
    function cells(){
      const n=opts.length,cols=r.cols||(n===3?3:2),rows=Math.ceil(n/cols);
      const top=r.top||(r.map?204:310),height=(535-top)/rows,w=448/cols;
      return opts.map((v,i)=>[20+(i%cols)*w,top+floor(i/cols)*height,w-8,height-10]);
    }
    function sync(){
      opts=done?[]:r.options(g);boxes=done?[]:cells();
      api.hud('第 '+min(r.total,g.n+1)+' / '+r.total+' 轮',r.unit+' '+g.v,'目标 '+r.target);
    }
    function down(x,y){
      if(done)return;
      if(y>=565){
        if(x<167){
          if(rec<0){
            if(!hints){msg='本关建议次数已用完';return}
            rec=!g.n?r.initial:route(r,g).move;hints--;
          }
          msg='建议尝试「'+opts[rec][0]+'」';api.sound('good');
        }else if(x>311){
          if(!history.length||!undos){msg=!history.length?'第一轮还不能回退':'本关回退次数已用完';return}
          g=history.pop();undos--;active=rec=-1;flash=-5;msg='已回到第 '+(g.n+1)+' 轮';api.sound('tap');sync();
        }else msg=hint;
        return;
      }
      const i=boxes.findIndex(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h);
      if(i<0||!opts[i])return;
      const v=opts[i];
      if(v[3]===false){msg=v[4]||'物资不足，试试别的行动';api.sound('bad');return}
      const n=cloneState(g);r.apply(g,n,i);
      delta=n.v-g.v;
      msg=v[0]+' · '+(delta>0?'+'+delta:delta<0?delta+'':'已准备')+(delta?' '+r.unit:'');
      flash=now;active=i;history.push(g);g=n;rec=-1;api.sound(delta>0?'good':'tap');
      if(g.n===r.total)done=1;
      sync();
    }
    function update(dt){
      now+=dt;
      if(done===1&&now-flash>.72){
        done=2;
        const won=g.v>=r.target;
        api.end(max(0,g.v)*20+(won?L*12+hints*13+undos*17:0),won,
          won?'完成 '+g.v+' '+r.unit+'，超过目标 '+(g.v-r.target)+'。':'还差 '+(r.target-g.v)+' '+r.unit+'。'+hint);
      }
    }
    function draw(c){
      c.save();c.lineJoin=c.lineCap='round';
      header(c,api,now,pal,g.v+' / '+r.target+' '+r.unit,done?'行动结束':r.event(g));
      rect(c,19,93,442,14,'#ffffffbf',8);
      if(g.v>0)rect(c,19,93,min(442,442*g.v/r.target),14,g.v>=r.target?'#36aa80':tones[pal],8);
      const last=done?history.at(-1):g,stats=r.stats(g),w=448/stats.length;
      for(let j=0;j<stats.length;j++){
        let [a,b,key,col]=stats[j],x=16+w*j;
        rect(c,x+4,120,w-8,64,ivory,13,'#76543c60');
        if(key)marker(c,key,x+w*.26,151,min(38,w*.32),col||tones[(j+pal)%6]);
        let off=key?w*.64:w/2;
        text(c,a,x+off,139,15,'#855255',w*(key?.58:.88));
        text(c,b,x+off,164,21,ink,w*(key?.58:.88));
      }
      if(done){
        rect(c,26,218,428,264,ivory,24,ink);
        for(let j=0;j<2;j++)api.pet(c,j?'mint':'main',160+j*160,316,146,g.v>=r.target?'happy':'hurt',now);
        text(c,title+' · '+(g.v>=r.target?'目标达成':'再接再厉'),240,433,24);
      }else{
        if(!r.map){
          const hi=(r.top||310)-197;
          rect(c,20,193,440,hi,ivory,14,'#aa825b66');
          const tips=r.info(last);
          for(let i=0;i<tips.length;i++)text(c,tips[i],240,193+hi*(i+.5)/tips.length,i?16:20,i?'#715146':ink,414);
        }
        for(let i=0;i<boxes.length;i++){
          const [x,y,w,h]=boxes[i],o=opts[i];
          if(!o)continue;
          const [label,note,col,valid,,symbol]=o,marked=rec===i,enabled=valid!==false;
          const fill=enabled?col||ivory:r.map?col||'#e6e4e0':'#eee6db';
          const edge=marked?'#e09117':enabled?ink:'#a19992';
          if(symbol){
            rect(c,x,y+3,w,h,edge,14);rect(c,x,y,w,h,fill,14,edge,marked?5:1.8);
            let z=min(42,w*.45,h*.43);
            marker(c,symbol,x+w/2,y+h*.28,z,tones[(i+pal)%6]);
            text(c,label,x+w/2,y+h*.62,17,ink,w-7);
            text(c,note||'',x+w/2,y+h*.84,14,'#704c45',w-6);
          }else button(c,x,y,w,h,label,fill,note,edge);
          if(marked)rect(c,x+4,y+4,w-8,h-8,'#ffee5030',12,'#f69f23',3);
          if(active===i&&now-flash<.36){
            c.globalAlpha=1-(now-flash)/.36;
            dot(c,x+w*.83,y+8,16+32*(now-flash),null,'#fff',3);c.globalAlpha=1;
          }
        }
      }
      text(c,msg,240,546,17,ink,438);
      button(c,17,567,147,54,'建议 × '+hints,gold);
      text(c,'剩 '+(r.total-g.n)+' 轮',240,596,18);
      button(c,316,567,147,54,'回退 × '+undos);
      c.restore();
    }
    sync();return {draw,down,update};
  }

  plan('tagarden','四季菜圃','轮作采收','熟了就采收，雨天能让全园加速。',
    '每次照料一格，种下作物或直接收获。已播种的菜每天自然生长，点击还能施肥。成熟后尽早采收，拖久了会枯萎。',({roll,span,tier})=>{
    const types=each(6,i=>(i+roll(3))%3),rain=each(span,i=>i%5===1||roll(6)===0),life=4-floor(tier/2);
    return {total:span,unit:'鲜蔬',map:true,cols:3,start:{a:types.map((q,i)=>i<2?q+2:0)},
      event:g=>rain[g.n]?'今天下雨 · 全园多长一级':'晴天 · 作物每天长一级',
      stats:g=>[['成熟',g.a.filter((x,i)=>x>=types[i]+3).length,'tree',green],['保鲜',life+' 天'],['明天',rain[g.n+1]?'雨天':'晴天']],
      options:g=>types.map((q,i)=>{
        let x=g.a[i],ripe=q+3;
        return [['萝卜','玉米','南瓜'][q]+'田',!x?'播种':x>=ripe?'采收 +'+(q+2):'催熟 · 差'+(ripe-x),x>=ripe?gold:x?'#cceabb':ivory,true,'',x?'tree':'田'];
      }),
      apply(g,n,i){
        if(g.a[i]>=types[i]+3){n.v+=types[i]+2;n.a[i]=0}
        else n.a[i]+=1;
        n.a=n.a.map((x,j)=>{let a=x?x+1+Number(rain[g.n]):0;return a>=types[j]+3+life?0:a});
      },
      potential:g=>sum(g.a.map((x,i)=>min(x,types[i]+3)))*.18
    };
  });
  plan('tamarket','云港商队','买卖航运','低价装船，高价出货，留意仓位。',
    '三个港口价格随日子变化，切换港口会消耗一天。装货花费金币，卖出一批获得当前售价。最后只结算手里的金币。',({span,roll,tier})=>{
    const prices=each(span+3,j=>each(3,i=>2+roll(5)+((i+j)%3===0?4:0))),cap=4-floor(tier/2);
    return {total:span,unit:'金币',start:{a:[0,0],v:9},
      event:g=>'货舱 '+g.a[1]+'/'+cap+' · 到港 '+['海盐港','花果港','青石港'][g.a[0]],
      stats:g=>prices[g.n].map((v,i)=>[['海盐','花果','青石'][i]+'港',v+' 金',i===g.a[0]?'ship':null]),
      info:g=>['明日价格   '+prices[g.n+1].join('    /    '),'后日价格   '+prices[g.n+2].join('    /    '),'结算前记得卖掉库存'],
      options:g=>{const [p,n]=g.a,c=prices[g.n][p];
        return [['买入一批','花 '+c+' 金',green,n<cap&&g.v>=c,'货满或金钱不足'],['卖出一批','收 '+c+' 金',gold,n>0,'货舱空了'],
          [p===2?'回海盐港':p===1?'去青石港':'去花果港','顺航一天',blue],['停港','等下一个价格',ivory]]},
      apply(g,n,i){if(i<2){n.a[1]+=i?-1:1;n.v+=(i?1:-1)*prices[g.n][g.a[0]]}else if(i===2)n.a[0]=(g.a[0]+1)%3},
      potential:g=>g.a[1]*6
    };
  });
  plan('tabread','蜂蜜面包房','工序排产','先备料再烘焙，热卖时出炉。',
    '和面、熬蜜各需一天。卖面包消耗两份面，蜜饼各耗一份，出售当日热门款有奖励。后期存货超过保质期会损耗。',({span,roll,tier})=>{
    const orders=each(span+2,()=>roll(2)),f=6-tier;
    return {total:span,unit:'好评',start:{a:[1,1]},
      event:g=>'热卖 '+(orders[g.n]?'蜂蜜饼':'面包')+' · 多得 3 好评',
      stats:g=>[['面团',g.a[0],'面'],['蜂蜜',g.a[1],'蜜'],['损耗倒计时',f-g.n%f+' 天']],
      info:g=>['明天热卖 '+(orders[g.n+1]?'蜂蜜饼':'面包'),'每 '+f+' 天各损失一份余料'],
      options:g=>[['和面','面团 +3',ivory],['熬蜜','蜂蜜 +3',gold],
        ['烤面包','面团 2 · +'+(orders[g.n]?3:6),green,g.a[0]>=2],['烤蜜饼','各 1 份 · +'+(orders[g.n]?7:4),red,g.a[0]>0&&g.a[1]>0]],
      apply(g,n,i){if(i<2)n.a[i]+=3;else{n.a[0]-=4-i;n.a[1]-=i-2;n.v+=i+1+3*Number(orders[g.n]===i-2)}
        if(n.n%f===0)n.a=n.a.map(v=>max(0,v-1))},
      potential:g=>min(5,sum(g.a))*.7
    };
  });
  plan('taforge','蒸汽工坊','流水线升级','先炼钢，升级能提高后续日产。',
    '采矿机每轮自动采矿。炼钢消耗两矿造一钢，扩建消耗两钢。交付机件立即得分，整套机件有批量奖励。',({span,tier,roll})=>{
    const cost=2+floor(tier/2),orders=each(span+2,()=>3+roll(4));
    return {total:span+2,unit:'贡献',start:{a:[4,0,1]},
      event:g=>'订单单价 '+orders[g.n]+' · 批量交付另加 5',
      stats:g=>[['矿石',g.a[0],'gem'],['钢锭',g.a[1],'钢'],['日产',g.a[2],'house']],
      info:g=>['明天单价 '+(orders[g.n+1]||'—')+' · 熔炉最多炼 '+(cost+1)+' 钢','每 2 矿炼 1 钢，每轮末自动进矿'],
      options:g=>[['熔炼','最多 '+(cost+1)+' 钢',red,g.a[0]>=2],['扩建','2 钢换日产 +2',blue,g.a[1]>=2],
        ['小单','消耗 1 钢',ivory,g.a[1]>=1],['批量交货','消耗 '+cost+' 钢',gold,g.a[1]>=cost],['开采','额外 4 矿',green],['回收','获得 1 钢',ivory]],
      apply(g,n,i){
        if(i===0){const q=min(cost+1,floor(g.a[0]/2));n.a[1]+=q;n.a[0]-=2*q}
        if(i===1){n.a[1]-=2;n.a[2]+=2}
        if(i===2||i===3){let a=i===3?cost:1;n.a[1]-=a;n.v+=a*orders[g.n]+(i===3?5:0)}
        if(i===4)n.a[0]+=4;if(i===5)n.a[1]++;n.a[0]+=n.a[2];
      },
      potential:g=>g.a[1]*4+min(g.a[0],9)*.8+g.a[2]*1.4
    };
  });
  plan('tahotel','温泉小馆','客房调度','点空房接客，退房后先打扫。',
    '每日只有一组客人。分配到空房就能收房费，客人按天数退房，脏房需专门清扫。升级客人需要大房，小房无法接待。',({span,roll,tier})=>{
    const q=each(span+1,()=>[2+roll(2+floor(tier/2)),1+roll(3),4+roll(6)]);
    return {total:span,unit:'房费',cols:3,map:true,start:{a:each(6,()=>0)},
      event:g=>'客人 '+q[g.n][1]+' 人 · 住 '+q[g.n][0]+' 晚 · 房费 '+q[g.n][2],
      stats:g=>[['明日人数',q[g.n+1]?.[1]||'—','house'],['明日房费',q[g.n+1]?.[2]||'—'],['需清扫',count(g.a,-1)]],
      options:g=>g.a.map((a,i)=>[(i+1)+'号 · '+(i%3+1)+'人',a<0?'打扫':a?'休息一天':i%3+1>=q[g.n][1]?'入住':'休息一天',a<0?gold:a?'#d6e3ef':i%3+1>=q[g.n][1]?green:ivory,true,'',a<0?'扫':a?a+'晚':'house']),
      apply(g,n,i){const a=g.a[i];n.a=n.a.map(x=>x>1?x-1:x===1?-1:x);
        if(!a&&i%3+1>=q[g.n][1]){n.a[i]=q[g.n][0]-1;n.v+=q[g.n][2]}
        else if(a===-1)n.a[i]=0},
      potential:g=>count(g.a,0)*1.2
    };
  });

  plan('tamonster','软糖讨伐队','攻防预判','看怪物意图，攒能量再反击。',
    '怪物每轮行动。进攻时可格挡，蓄力时重击能破防，休息时补给。每次击中获得战功。体力归零会被迫休整一轮。',({span,tier,roll})=>{
    const intent=each(span+2,()=>roll(3)),power=3+floor(tier/2),names=['扑击','蓄力','休息'];
    return {total:span,unit:'战功',start:{a:[8,2,0]},
      event:g=>g.a[0]<=0?'队伍受伤，先休整':'怪物准备'+names[intent[g.n]],
      stats:g=>[['体力',g.a[0]+'/10','shield'],['能量',g.a[1]+'/6','火'],['剑术',g.a[2]+' 级']],
      info:g=>['下一轮 · '+names[intent[g.n+1]],'扑击损失 '+power+' 体力，格挡时反击得 4','蓄力时施放重击多得 6 战功'],
      options:g=>g.a[0]<=0?[['扎营','体力恢复至 8',green]]:[
        ['轻击','战功 +'+(3+g.a[2])+' · 能量 +1',ivory],['重击','耗 3 能量 · +'+(7+g.a[2]+(intent[g.n]===1?6:0)),gold,g.a[1]>=3],
        ['格挡','能量 +2',blue],['补给','体力 +6',green],['磨剑','耗 2 能量 · 剑术 +1',red,g.a[1]>=2],['闪避','避伤 · 体力 +2',ivory]],
      apply(g,n,i){
        if(g.a[0]<=0){n.a[0]=8;return}
        const e=intent[g.n];
        if(i===0){n.v+=3+n.a[2];n.a[1]++}
        if(i===1){n.v+=7+n.a[2]+(e===1?6:0);n.a[1]-=3}
        if(i===2){n.a[1]+=2;if(!e)n.v+=4}
        if(i===3)n.a[0]+=6;
        if(i===4){n.a[1]-=2;n.a[2]++}
        if(i===5)n.a[0]+=2;
        n.a[1]=min(6,n.a[1]);n.a[0]=clamp(min(10,n.a[0])-(!e&&i!==2&&i!==5?power:0),0,10);
      },
      potential:g=>g.a[0]*.4+g.a[1]+g.a[2]*max(0,span-g.n-4)
    };
  });
  plan('tamages','三色魔法师','属性连携','水克火，火克木，木克水。',
    '打出属性牌克制当轮敌人可得额外星光。连续克制有连击奖励，每张牌用过后进入冷却。冥想可加快其余牌恢复。',({span,roll,tier})=>{
    const deck=each(span+3,()=>roll(3)),name=['水','火','木'],cd=2+floor(tier/2);
    return {total:span,unit:'星光',start:{a:[0,0,0],k:[0]},
      event:g=>'对手 · '+name[deck[g.n]]+'精灵 · '+g.k[0]+' 连击',
      stats:g=>g.a.map((v,i)=>[name[i]+'牌',v?'冷却 '+v:'可用',name[i],[blue,red,green][i]]),
      info:g=>['后续对手   '+deck.slice(g.n+1,g.n+4).map(i=>name[i]).join('  →  '),'克制 +6，平手 +2，逆属性 +1','连续克制再加分，冥想多减 1 轮冷却'],
      options:g=>name.map((v,i)=>[v+'之力','克制'+name[(i+1)%3],[blue,red,green][i],!g.a[i],'牌还在冷却']).concat([['冥想','全牌加速 · 星光 +1',gold]]),
      apply(g,n,i){let enemy=deck[g.n],good=i<3&&(i+1)%3===enemy;
        n.a=g.a.map((v,j)=>j===i?cd-1:max(0,v-(i===3?2:1)));
        n.k[0]=good?g.k[0]+1:0;n.v+=good?6+min(4,g.k[0]):i===enemy?2:1}
    };
  });
  plan('tacrew','深海救援船','水下打捞','下潜寻宝，记得浮出水面上交。',
    '潜得越深，宝物越贵。每次行动消耗氧气，水流会额外消耗。回到水面才能交货和补氧，缺氧会丢掉未交货物。',({span,roll,tier})=>{
    const tide=each(span+3,()=>roll(5)<tier/2),cap=10-floor(tier/2);
    return {total:span+2,unit:'宝藏',start:{a:[0,cap,0]},
      event:g=>tide[g.n]?'急流 · 水下耗氧增加 1':'平静海域 · 水下耗氧 1',
      stats:g=>[['深度',g.a[0]+' 层','ship'],['氧气',g.a[1]+'/'+cap],['未交货',g.a[2],'chest']],
      info:g=>['下一轮 · '+(tide[g.n+1]?'急流':'平静'),'下潜或上浮一层，深度上限 3 层','回到海面自动交货并补氧'],
      options:g=>[['下潜','深度 +1',blue,g.a[0]<3,'已到海床'],['打捞','装船 +'+(1+g.a[0]**2),gold,g.a[0]>0,'先下潜再打捞'],
        ['上浮','深度 -1',ivory,g.a[0]>0,'已在海面'],['紧急返航','交货一半',green]],
      apply(g,n,i){
        if(i===0)n.a[0]++;if(i===2)n.a[0]--;if(i===1)n.a[2]+=1+g.a[0]**2;
        if(i===3)n.a[0]=0;
        if(!n.a[0]){n.v+=floor(g.a[2]/(i===3?2:1));n.a=[0,cap,0]}
        else if((n.a[1]-=1+Number(tide[g.n]))<=0)n.a=[0,cap,0];
      },
      potential:g=>g.a[2]*.7+g.a[0]
    };
  });
  plan('tabeam','轨道维修站','连锁抢修','分配有限电力，避免故障扩散。',
    '每轮维修一个舱段，使它和相邻舱段降温。随后故障源升温，高温舱段会影响旁边的舱段。每个正常舱段每轮获得一点运转分。',({span,roll,tier})=>{
    const source=each(span+2,()=>roll(6)),heat=3+floor(tier/2),G=grid(3,2);
    return {total:span,unit:'运转',map:true,cols:3,start:{a:each(6,()=>roll(5))},
      event:g=>'本轮故障在 '+(source[g.n]+1)+' 号 · 升温 '+heat,
      stats:g=>[['下一轮',((source[g.n+1]||0)+1)+' 号','fire',red],['正常',g.a.filter(x=>x<5).length+'/6'],['过热值','5 级']],
      options:g=>g.a.map((v,i)=>[(i+1)+'号舱',v+' 级 · 修复',v>=5?'#ffaf9a':v>=3?'#ffdf87':'#bbf0d0',true,'',v>=5?'fire':'shield']),
      apply(g,n,i){
        const next=g.a.map((x,j)=>max(0,x-(j===i?5:G.near(i).includes(j)?1:0)));
        next[source[g.n]]+=heat;
        n.a=next.map((x,j)=>min(9,x+G.near(j).filter(k=>next[k]>=5).length));
        n.v+=n.a.filter(x=>x<5).length;
      },
      potential:g=>-sum(g.a)*.25
    };
  });
  plan('tamecha','机甲擂台','蓄能破盾','看护盾变化，选穿甲或齐射。',
    '炮击和齐射消耗弹药，伤害会被敌盾减免。电磁脉冲降低下一轮护盾，过热将自动停机。升级炮台永久增加攻击。',({span,roll,tier})=>{
    const wall=each(span+2,()=>roll(4+tier)),maxHeat=9-floor(tier/2);
    const shield=g=>max(0,wall[g.n]-g.k[0]);
    return {total:span,unit:'伤害',start:{a:[5,0,0],k:[0]},
      event:g=>'护盾 '+shield(g)+' · 下轮基础盾 '+wall[g.n+1],
      stats:g=>[['弹药',g.a[0]+'/7','chest'],['热量',g.a[1]+'/'+maxHeat,'fire',red],['火力',g.a[2]+6]],
      info:g=>['达到热量上限会停机一轮','电磁脉冲无视护盾，下轮减 4 盾'],
      options:g=>g.a[1]>=maxHeat?[['停机散热','热量清零',blue]]:[
        ['炮击','耗 1 弹 · 热量 +2',ivory,g.a[0]>0],['齐射','耗 3 弹 · 热量 +5',red,g.a[0]>=3],
        ['电磁脉冲','伤害 3 · 热量 +1',blue],['装填','补 4 弹 · 热量 -3',gold],
        ['改装','耗 2 弹 · 火力 +2',green,g.a[0]>=2],['冷却','清空热量 · 补 1 弹',ivory]],
      apply(g,n,i){
        n.k[0]=0;
        if(g.a[1]>=maxHeat){n.a[1]=0;return}
        if(i<2){n.a[0]-=i?3:1;n.a[1]+=i?5:2;n.v+=max(0,6+g.a[2]-shield(g))*(i?3:1)}
        if(i===2){n.k[0]=4;n.v+=3;n.a[1]++}
        if(i===3){n.a[0]=min(7,n.a[0]+4);n.a[1]=max(0,n.a[1]-3)}
        if(i===4){n.a[0]-=2;n.a[2]+=2}
        if(i===5){n.a[0]=min(7,n.a[0]+1);n.a[1]=0}
      },potential:g=>g.a[0]*2+g.a[2]*max(1,span-g.n)*.76-g.a[1]
    };
  });

  plan('taruins','遗迹探险队','钥匙探索','只能走相邻格，拿钥匙开宝箱。',
    '从营地出发，上下左右移动。首次进入钥匙格得钥匙，宝箱用一把钥匙换取宝物。水晶直接得分，走回旧路也会花一回合。',({roll,span,tier,order})=>{
    const gridMap=grid(4,3),cells=order(11),field=each(12,()=>1+roll(4));
    for(let i=0;i<3;i++){field[cells[i]+1]=6;field[cells[i+3]+1]=7}
    const key=field.indexOf(6),exit=roll(2)?1:4;
    [field[key],field[exit]]=[field[exit],field[key]];
    field[0]=0;
    return {total:span,unit:'古币',map:true,cols:4,start:{a:field,k:[0,0]},
      event:()=> '首次拾取有效 · 宝箱值 '+(8+tier)+' 古币',
      stats:g=>[['钥匙',g.k[1],'钥'],['宝箱',count(g.a,7),'chest'],['剩余路程',span-g.n]],
      options:g=>g.a.map((v,i)=>{
        let near=gridMap.near(g.k[0]).includes(i),valid=near&&(v!==7||g.k[1]>0);
        return [i===g.k[0]?'在这里':v===6?'钥匙':v===7?'宝箱':v?'水晶':'通道',near?v===7?'耗钥匙':v&&v<5?'+'+v:'可走':'',i===g.k[0]?blue:valid?gold:'#ede9df',valid,near?'先找一把钥匙':'只能走到相邻格',i===g.k[0]?'我':v===6?'钥':v===7?'chest':v?'gem':'·'];
      }),
      apply(g,n,i){
        n.k[0]=i;const v=g.a[i];
        if(v===6)n.k[1]++;else if(v===7){n.k[1]--;n.v+=8+tier}else n.v+=v;
        n.a[i]=0;
      },
      potential:g=>g.k[1]*3
    };
  });
  plan('taforest','森林消防队','火线隔离','清出隔离带，保住茂密的树林。',
    '火苗每轮向四周蔓延。点击树木砍出隔离带，点击火苗消耗水扑灭它，点击池塘取水。每轮仍然存活的树都会得分。',({order,tier,roll})=>{
    const G=grid(4,3),sites=order(12),a=each(12,()=>1);
    a[sites[0]]=2;a[sites[1]]=3;if(tier>=2)a[sites[2]]=2;
    const turns=7+tier,lightning=each(turns,()=>roll(12)),frequency=5-floor(tier/2);
    return {total:turns,unit:'树荫',map:true,cols:4,start:{a,k:[tier?1:2]},
      event:g=>(g.n+1)%frequency===0?'雷击预警 · '+(lightning[g.n]+1)+' 号地':'火向上下左右蔓延',
      stats:g=>[['水量',g.k[0]+'/3','水',blue],['树木',count(g.a,1),'tree',green],['火点',count(g.a,2),'fire',red]],
      options:g=>g.a.map((v,i)=>[(i+1)+' 号',['空地','隔离','灭火','取水'][v],[ivory,'#bcf0bd','#ffb496',blue][v],v!==2||g.k[0]>0,'水不够，去池塘取水',['·','tree','fire','水'][v]]),
      apply(g,n,i){
        let v=g.a[i];if(v===2)n.k[0]--;if(v===3)n.k[0]=min(3,n.k[0]+2);else n.a[i]=0;
        const spread=n.a.map((x,j)=>x===1&&(G.near(j).some(k=>n.a[k]===2)||(g.n+1)%frequency===0&&j===lightning[g.n])?2:x);
        n.a=spread;n.v+=count(spread,1);
      },potential:g=>g.k[0]-2*count(g.a,2)
    };
  });
  plan('tacity','邻里造城','建筑规划','相邻建筑决定收益，注意下一张图纸。',
    '点击空地按图纸建设。住宅靠花园得分，商铺靠住宅得分。公园靠商铺也会提高人气，重复相邻类型降低收益。',({order,tier,roll})=>{
    const gridMap=grid(4,3),n=12-min(3,tier),tiles=order(12),a=each(12,i=>tiles[i]>=n?4:0),deck=each(n+2,i=>i<3?i+1:1+roll(3));
    const names=['空地','住宅','商铺','花园','湖泊'];
    function gain(g,i){
      const q=deck[g.n];
      return max(0,2+sum(gridMap.near(i).map(j=>g.a[j]===q?-1:g.a[j]===((q+1)%3)+1?4:g.a[j]===4?1:0)));
    }
    return {total:n,unit:'人气',map:true,cols:4,start:{a},
      event:g=>'建造'+names[deck[g.n]]+' · 靠'+names[(deck[g.n]+1)%3+1]+'多 4 分',
      stats:g=>[['下张图纸',names[deck[g.n+1]]||'结束'],['再下张',names[deck[g.n+2]]||'结束'],['空地',count(g.a,0)]],
      options:g=>g.a.map((v,i)=>[names[v],v?'':'+'+gain(g,i),[ivory,'#ffcbb9',gold,green,blue][v],!v,'这里已经有建筑或湖泊',['+','house','店','tree','水'][v]]),
      apply(g,n,i){n.a[i]=deck[g.n];n.v+=gain(g,i)}
    };
  });
  plan('tacargo','彩带货运线','路线调度','按次序到站装卸，留好燃料返航。',
    '环形航线有六站。空船到起点接货，送到指定终点记分。油不够可原地补给。顺风时朝指定方向移动花费更少。',({span,roll,tier})=>{
    const orders=each(span+8,()=>{let x=roll(6),d=1+roll(5);return [x,(x+d)%6,4+min(d,6-d)+roll(4)]}),wind=each(span+1,()=>roll(2));
    const cap=8-tier;
    return {total:span+5,unit:'配送费',start:{a:[orders[0][0],cap,1,0]},
      event:g=>g.a[2]?'已装船 · 送往 '+(orders[g.a[3]][1]+1)+' 号站':'去 '+(orders[g.a[3]][0]+1)+' 号站接货',
      stats:g=>[['所在站',g.a[0]+1,'ship'],['燃料',g.a[1]+'/'+cap,'火'],['本单',orders[g.a[3]][2]+' 金']],
      info:g=>['环线 1 → 2 → 3 → 4 → 5 → 6 → 1','下一单 '+orders[g.a[3]+1].slice(0,2).map(x=>x+1).join(' → ')+' 号站','顺风方向 · '+(wind[g.n%span]?'逆时针':'顺时针')],
      options:g=>each(4,i=>{
        let d=i<2?1:2,c=d+Number(wind[g.n%span]!==i%2);
        return [(i%2?'逆':'顺')+'时针 '+d+' 站','燃料 -'+c,i%2?blue:green,g.a[1]>=c,'先加油再走']
      }).concat([['加油','补满油箱',gold],['换订单','放弃当前货物',ivory]]),
      apply(g,n,i){
        if(i<4){
          let d=i<2?1:2;n.a[0]=(n.a[0]+(i%2?-d:d)+6)%6;n.a[1]-=d+Number(wind[g.n%span]!==i%2);
        }else if(i===4)n.a[1]=cap;
        if(i===5){n.a[3]++;n.a[2]=0}
        if(n.a[2]&&n.a[0]===orders[n.a[3]][1]){n.v+=orders[n.a[3]][2];n.a[3]++;n.a[2]=0}
        if(!n.a[2]&&n.a[0]===orders[n.a[3]][0])n.a[2]=1;
      },potential:g=>2*g.a[2]+g.a[1]*.16
    };
  });
  plan('taorchid','温室育种家','花粉配种','混合两种花粉，培育当日需要的花。',
    '每轮选择两种花粉，调制对应花色。如果颜色正好符合订单就有额外奖励。停下来施肥能补充所有花粉。',({span,tier,roll})=>{
    const names=['橙','紫','绿'],flavor=each(span+2,()=>roll(3)),cost=1+Number(tier>=3),stock=3+cost;
    const types=['红＋黄','蓝＋红','黄＋蓝'];
    return {total:span,unit:'花束',start:{a:[stock,stock,stock],k:[0]},
      event:g=>'求购 '+names[flavor[g.n]]+' 色花 · 加 4 花束',
      stats:g=>g.a.map((v,i)=>[['红粉','黄粉','蓝粉'][i],v,'花',[red,gold,blue][i]]),
      info:g=>['明天 '+names[flavor[g.n+1]]+' 色 · 后天 '+names[flavor[g.n+2]]+' 色','每种花粉各耗 '+cost+' 份，连续交单另加 2'],
      options:g=>types.map((name,i)=>[name,names[i]+'色花', [gold,'#d4bdff',green][i],g.a.every((x,j)=>j===2-i||x>=cost)]).concat([['施肥','每种花粉 +'+stock,ivory]]),
      apply(g,n,i){
        if(i===3){n.a=n.a.map(x=>min(x+stock,stock*2));n.k[0]=0;return}
        n.a=n.a.map((x,j)=>j===2-i?x:x-cost);const bonus=Number(flavor[g.n]===i);
        n.v+=2+bonus*(4+2*g.k[0]);n.k[0]=bonus;
      }
    };
  });
  plan('tabid','奇珍拍卖行','竞价收藏','高于对手才能成交，凑齐套装有奖。',
    '选择一个出价，严格高于对手才需付款并获得藏品。三种各收集一件能合成一套，额外加十分。查看下一件拍品来安排预算。',({span,tier,roll})=>{
    const items=each(span+2,()=>[roll(3),1+roll(4+tier),3+roll(6)]),label=['古钟','银瓶','玉珠'];
    return {total:span,unit:'藏品值',start:{a:[0,0,0],k:[span*3]},
      event:g=>label[items[g.n][0]]+' · 价值 '+items[g.n][2]+' · 对手出 '+items[g.n][1],
      stats:g=>[['预算',g.k[0],'chest'],['钟 / 瓶 / 珠',g.a.join(' / ')],['全套奖','+10']],
      info:g=>['下一件 '+label[items[g.n+1][0]]+' · 价值 '+items[g.n+1][2],'出价相同归对方 · 预算不计分'],
      options:g=>[2,3,4,6,9,0].map((x,i)=>[x?'出 '+x+' 金':'放弃',x>items[g.n][1]?'成交':x?'未超过对方':'保存预算',i===5?ivory:x>items[g.n][1]?gold:blue,g.k[0]>=x]),
      apply(g,n,i){const x=[2,3,4,6,9,0][i],[type,bid,value]=items[g.n];if(x>bid){n.k[0]-=x;n.a[type]++;n.v+=value;if(min(...n.a)>0){n.v+=10;n.a=n.a.map(u=>u-1)}}},
      potential:g=>g.k[0]*.8+g.a.filter(Boolean).length*2
    };
  });
  plan('tacards','扑克牌花园','留牌组套','挑一张收进手牌，三张后自动结算。',
    '从两张候选牌中选一张留在手里，三张自动结算。三个数字相同、连续数字、同花色、对子按最高一项计分，次序不限。',({tier,roll})=>{
    const total=9+3*tier,deal=each(total+1,()=>each(2,()=>10*roll(3)+1+roll(4+tier)));
    const card=x=>'♥♣♦'[floor(x/10)]+(x%10);
    const points=a=>{
      let [x,y,z]=a.map(v=>v%10).sort((a,b)=>a-b);
      return x===z?12:x+1===y&&y+1===z?8:a.every(v=>floor(v/10)===floor(a[0]/10))?6:x===y||y===z?4:1;
    };
    return {total,unit:'牌分',start:{a:[],k:[2]},
      event:g=>'三张结算 · 当前 '+g.a.length+' / 3 张',
      stats:g=>[['手牌一',card(g.a[0]||0).replace('♥0','—')],['手牌二',card(g.a[1]||0).replace('♥0','—')],['下一轮',deal[g.n+1]?.map(card).join(' ')||'结束']],
      info:g=>['三同 12 · 顺子 8 · 同花 6 · 对子 4','杂牌 1 分 · 数字和花色可重复'],
      options:g=>deal[g.n].map((v,i)=>[card(v),g.a.length===2?'收下 +'+points(g.a.concat(v)):'收下',i?blue:red]),
      apply(g,n,i){n.a.push(deal[g.n][i]);if(n.a.length===3){n.v+=points(n.a);n.a=[]}}
    };
  });
  plan('tacamp','风雪营地','生存远征','囤积粮食和柴火，利用好天气赶路。',
    '每天需要一份粮食，雪天还需要两份柴。收集或赶路后结算消耗，缺任何资源都会后退。搭建雪橇可永久提高速度。',({span,tier,roll})=>{
    const snow=each(span+3,()=>roll(8)<tier+2);
    return {total:span,unit:'里程',start:{a:[3,3,0]},
      event:g=>snow[g.n]?'雪天 · 耗 1 粮 2 柴':'晴天 · 耗 1 粮',
      stats:g=>[['粮食',g.a[0],'粮'],['木柴',g.a[1],'tree'],['雪橇',g.a[2]+' 级','车']],
      info:g=>['未来三天  '+snow.slice(g.n+1,g.n+4).map(x=>x?'雪':'晴').join('   '),'缺粮或缺柴会后退 5 里'],
      options:g=>[['采集','粮食 +5',gold],['伐木','木柴 +5',green],['赶路','前进 '+(g.a[2]+(snow[g.n]?2:4))+' 里',blue],['升级雪橇','耗 2 柴 · 速度 +2',ivory,g.a[1]>=2]],
      apply(g,n,i){
        if(i<2)n.a[i]+=5;if(i===2)n.v+=g.a[2]+(snow[g.n]?2:4);if(i===3){n.a[1]-=2;n.a[2]+=2}
        n.a[0]--;if(snow[g.n])n.a[1]-=2;
        if(min(...n.a)<0)n.v=max(0,n.v-5);n.a=n.a.map(x=>max(0,x));
      },potential:g=>min(g.a[0],4)+min(g.a[1],5)+g.a[2]*max(0,(span-g.n-2)*.6)
    };
  });
  plan('taparade','花车巡游','队列搭配','轮流安排乐手，穿插舞步赢取欢呼。',
    '安排不同乐手依次表演。相邻乐器不重复加分，连续三种乐器各不相同会额外奖励。加演过的乐手需要休息。',({span,tier,roll})=>{
    const keys=['手鼓','木琴','长笛','沙锤'],theme=each(span+2,()=>roll(4)),delay=2+floor(tier/3);
    const gain=(g,i)=>2+Number(i===theme[g.n])*5+Number(i!==g.k[0])*2+Number(g.n>=2&&new Set([i,...g.k]).size===3)*3;
    return {total:span,unit:'欢呼',start:{a:[0,0,0,0],k:[-1,-1]},
      event:g=>'观众点播 · '+keys[theme[g.n]],
      stats:g=>[['前奏',keys[g.k[1]]||'—'],['上轮',keys[g.k[0]]||'—'],['下首点播',keys[theme[g.n+1]]||'—']],
      info:g=>['普通演奏后休息 1 轮，加演休息 '+delay+' 轮','加演多 2 分，注意留出下首主奏'],
      options:g=>each(4,i=>[keys[i],g.a[i]?'休息 '+g.a[i]+' 轮':'欢呼 +'+gain(g,i),[red,gold,green,blue][i],!g.a[i],'乐手还在休息'])
        .concat([['当场加演',keys[theme[g.n]]+' · +'+(gain(g,theme[g.n])+2),ivory,!g.a[theme[g.n]],'点播乐手还在休息'],['集体谢幕','欢呼 +3 · 清除冷却',ivory]]),
      apply(g,n,i){
        if(i===5){n.a.fill(0);n.k=[-1,-1];n.v+=3;return}
        let j=i===4?theme[g.n]:i;
        n.v+=gain(g,j)+Number(i===4)*2;
        n.k=[j,g.k[0]];n.a=g.a.map((x,t)=>t===j?(i===4?delay:1):max(0,x-1));
      }
    };
  });
  plan('tadragon','龙蛋孵化所','温度控制','把温度保持在理想区间，连击更高。',
    '先调温，再叠加当日天气。温度在目标区间内就能积累孵化进度，连续稳定有额外奖励。蓄热炉会持续影响随后两轮。',({span,tier,roll})=>{
    const temp=each(span+4,()=>roll(7+tier)-3-floor(tier/2)),truth=each(span+4,i=>9+(floor(i/4)%2)*3),delta=2-floor(tier/3);
    const show=x=>x>0?'+'+x:String(x);
    return {total:span,unit:'孵化',start:{a:[10,0,0]},
      event:g=>'天气 '+show(temp[g.n])+' · 目标 '+(truth[g.n]-delta)+' 至 '+(truth[g.n]+delta)+' 度',
      stats:g=>[['温度',g.a[0]+'°','fire',red],['蓄热剩余',g.a[1]+' 轮'],['连续稳定',g.a[2]]],
      info:g=>['明后天 '+show(temp[g.n+1])+'° 和 '+show(temp[g.n+2])+'°','明日目标 '+truth[g.n+1]+'° 左右 · 蓄热每轮 +2'],
      options:g=>[-5,-2,0,2,5,0].map((v,i)=>[i===5?'蓄热炉':v?show(v)+' 度':'维持','今日结温 '+(g.a[0]+temp[g.n]+v+Number(g.a[1]>0)*2)+'°',i<2?blue:i===2?green:i===5?gold:red]),
      apply(g,n,i){
        n.a[0]+=temp[g.n]+[-5,-2,0,2,5,0][i]+Number(g.a[1]>0)*2;
        n.a[1]=i===5?2:max(0,g.a[1]-1);
        const e=abs(n.a[0]-truth[g.n]);
        n.a[2]=e<=delta?g.a[2]+1:0;
        if(e<=delta)n.v+=3+min(4,g.a[2])+Number(e===0)*2;
      },potential:g=>-abs(g.a[0]-truth[g.n])*.35
    };
  });
})();
