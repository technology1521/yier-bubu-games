(() => {
  'use strict';
  // Each constructor returns a mutable position, immutable clues and a rule
  // checker. Solutions only guide hints. Any valid alternative is accepted.
  const book=[
    ['misudoku','蜂巢数独','宫格排数','填满所有空位，每行、每列和每个粗框内的数字各不相同。','先点空格，再点下方数字填入。'],
    ['mifutoshiki','鳄鱼比大小','不等号','每行每列填入不同的数。鳄鱼嘴的开口始终朝大数，尖角朝小数。','沿着连续的不等号推算最大和最小值。'],
    ['mihigh','高塔望远镜','视线推算','每行每列的楼高不能重复。边缘数字表示从这里往里看，能看见多少座楼。高楼会挡住后面的矮楼。','看到一座楼时，最高楼就贴在这条边上。'],
    ['micage','算术蜂房','分区算式','每行每列的数字不同。按每个粗框左上角的符号运算，结果等于标注的数字。减法用大数减小数。','先从只有一个格子或两个格子的区域入手。'],
    ['micross','十字账本','交叉求和','每段连续的白格都要凑够箭头后的总和。同一段里数字不能重复。深色格把行列分成多段。','分别列出横竖的可能组合，取它们的交集。'],
    ['mipixel','像素窗花','数字绘图','点击格子填色。边上的数字表示这一行或列连续色块的长度，多段之间至少隔一格。切换标记可以排除空位。','先找各段长度之和接近整行的线索。'],
    ['mitents','松林露营','帐篷配对','每棵树要和正上下左右的一顶帐篷单独配对。帐篷互相不能挨着，包括斜角。边上写着每行和列的帐篷数。','树只有一个空邻位时，帐篷一定在那里。'],
    ['miqueen','王冠花园','分区排斥','每个色区、每行和每列各放一顶王冠。两顶王冠不能斜角挨着。','先看最小的区域，再排除同一行列。'],
    ['milamps','夜市路灯','光路覆盖','灯光沿横竖直线传播，遇墙停下。照亮所有空地，灯与灯不能互相照到。墙上的数字是紧贴它的灯数，不算斜角。','标出数字零周围不能放灯的位置。'],
    ['miriver','漂流海岛','连通海域','点格子涂成海水。每座白色岛屿恰有一个数字，表示岛的面积。海水需上下左右连成一片，不能有整块 2×2 的海水。','写着 1 的岛，四周都是海水。'],
    ['mihitori','消除重号','留白连通','涂掉重复的数字，让每行每列留下的数不重复。涂掉的格子不能共边，剩下的格子要上下左右连在一起。','三个相同的数连成一排时，涂掉两端。'],
    ['mifoam','日月棋盘','二元推理','填满太阳和月亮，每行和每列两种图案要各占一半。相同图案不能横竖连成三个，行与行、列与列也不能完全一样。','相邻两个相同的图案，外侧只能填另一种。'],
    ['miship','港湾布船','舰队排布','按船队清单放置横船或竖船。不同船不能接触，包括斜角。边缘数字表示这行或列的船格数。','清单的每个数字代表一艘船的长度。'],
    ['misum','果园称重','位置权重','点格子装水果。从左到右重量是 1、2、3……，从上到下也一样。让右边和下边的总重全部达标。','先看总重很小的行，排除过重的位置。'],
    ['mibloom','花坛放大镜','九格统计','根据线索种花。每个数表示以它为中心的九宫格内的花朵总数，包括数字本身所在的格子。','角落的线索只管四格，边缘的只管六格。'],
    ['midomino','骨牌侦探','无序数对','点两个相邻格铺成一张骨牌。相同数对只能出现一次，正反视为同一对。铺满棋盘就成功。','点已有骨牌能拆除，先找只能拼出一次的数对。'],
    ['mirect','切分蛋糕','矩形分割','点一个角，再点对角切出一块矩形。每块只含一个数字，且面积等于该数字。覆盖全部格子即可。','单格可以连点两下。点切好的蛋糕可以还原。'],
    ['mimap','地图染色师','相邻异色','选择颜料再点省份涂色。共边的省份不能同色，斜角接触不限。有锁的色块不能改。','先看被多个颜色包围的省份。'],
    ['mislash','斜线织布机','顶点约束','每格织一条斜线，交点上的数字是连到这里的线数。所有线都不能形成闭环。','重复点同一格切换斜线方向或清空。'],
    ['mirail','环城车站','围栏回路','点小圆点之间的短线修铁路，数字是这个格子四周有铁轨的边数。最后所有铁轨必须连成一个环，不能分叉。','点亮后再点一次可排除这条边。'],
    ['mibridge','群岛架桥','跨海连桥','依次点同一行列内最近的两座岛建桥，重复可建双桥，再次可拆除。桥不能交叉。所有岛要互通，桥数等于岛上的数字。','从可连接方向最少的岛开始。'],
    ['miocean','彩虹邮路','配对布线','从一个站点开始，沿相邻格连到相同字母的站点。所有格子都要走到，不同路线不能共用格子。','点起点重画线路，点经过的格子可以截短。'],
    ['mitrace','星座一笔画','欧拉路径','从发光的星星开始，逐个点击相连的星星，每条线恰好走一次。星星可以重复经过。','不要太早走断仅剩的连线。'],
    ['misnow','冰川滑行','惯性滑动','点同一行或列选择方向。一二会一直滑到冰墙前或边缘，沿路收集全部水晶后停到旗子上。','预判每次落脚点，可以用方向键。'],
    ['miknight','马踏棋盘','骑士巡游','一二每次走一个日字。先横走两格再竖走一格，或先竖走两格再横走一格。踏遍浅色格，每格只能走一次。起点算第 1 步，数字格必须在对应步数到达。','试试优先走后续选择少的格子。'],
    ['miring','山路驿站','顺序遍历','从 1 号驿站出发，上下左右走遍每一块草地，不能重复。按顺序拜访所有驿站，最后停在终点。','点走过的格子可以回退，别封死角落。'],
    ['mijump','跳跳独子棋','越子消除','点一颗棋子，再点隔着一颗棋子的空位。横竖跳过的棋子会消失。最后只留一颗，并停在金圈内。','从外向内收，避免留下孤立棋子。'],
    ['miroll','骰子翻山','立体滚动','点相邻格滚动骰子。踏上数字格时，朝上的面必须与数字相等。按要求抵达旗子。骰子对面之和是 7。','侧面的小数字表示那一侧的点数，可用方向键。'],
    ['mipour','山泉量水','容量调配','水壶不能刻度取水。先选来源，再点目标壶，倒到空壶或满壶为止。让三壶各自达到标注水量。','保留部分空间，利用水壶的容量差。'],
    ['mitower','松塔搬家','递归搬运','点一根柱子取顶层圆盘，再点另一根放下。大盘不能压在小盘上。按顶部目标图把圆盘搬到对应的柱子。','先给最大的圆盘腾出道路。'],
    ['miflip','彩带翻面','前缀翻转','点一块彩带，把它和左侧全部彩带翻转顺序。后期还会翻面。把数字从小到大排好，图案朝上。','先把最大的数字翻到开头，再送到末尾。'],
    ['miflood','调色湖泊','限步扩张','左上角开始的色块是你的湖。点颜色让整片湖变色，吸收相邻的同色格，在指定步数内淹没全图。','观察多步后的连通范围，必要时撤销。'],
    ['miwheel','齿轮方阵','局部旋转','点四格相交处的齿轮，让周围四格顺时针转动。把数字按从左到右、从上到下的顺序排列。可切换逆转。','先整理角落，留出中间空间调换位置。'],
    ['misort','彩砂分装','分层转移','先点一个瓶子，再点空瓶或顶层同色的瓶子，转移最上面的一层。最后每种颜色都要单独装满一瓶。','空瓶很重要，可以先整理快要装满的瓶子。'],
    ['miprism','光线魔术师','反射路线','点空格装上镜子，再点切换方向或取走。让光线依次穿过所有星星，最后从标记的出口射出，不超过镜子上限。','先看光束从哪里来，再看目标在哪条直线上。']
  ];

  const {floor,ceil,round,min,max,abs,sin,cos,PI,hypot}=Math;
  const ink='#4e3640',red='#bd3f48',blue='#175fb1',jade='#12725e',snow='#fffaf0';
  const light=['#ffe4b1','#aee6fa','#ffbfc2','#a5edc8','#d9c2ff','#fff690','#ffcb95','#c3d1fa'];
  const paint=['#f48e30','#389dd7','#ed6874','#37b98a','#9864d6','#e7b635','#b87452','#576ab6'];
  const list=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
  const zeros=n=>list(n,()=>0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const uniq=a=>[...new Set(a)],sum=a=>a.reduce((s,v)=>s+v,0);
  const col=(i,n)=>i%n,row=(i,n)=>floor(i/n);
  function adj(i,n,m=n,diag=false){
    const a=[],x=i%n,y=floor(i/n);
    for(let v=max(0,y-1);v<=min(m-1,y+1);v++)for(let u=max(0,x-1);u<=min(n-1,x+1);u++)
      if((u!==x||v!==y)&&(diag||u===x||v===y))a.push(v*n+u);
    return a;
  }
  const rows=(n,m=n)=>list(m,y=>list(n,x=>y*n+x));
  const lines=(n,m=n)=>[...rows(n,m),...list(n,x=>list(m,y=>y*n+x))];
  const belongs=(a,f)=>a.reduce((z,i)=>((z[f(i)]??=[]).push(i),z),{});
  function area(i,edges){
    const q=[i],seen=new Set(q);
    for(const j of q)for(const e of edges(j))if(!seen.has(e)){q.push(e);seen.add(e)}
    return q;
  }
  function rect(c,x,y,w,h,color,edge=null,r=10,l=2){
    c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke()}
  }
  function circle(c,x,y,r,color,edge,w=2){
    c.beginPath();c.arc(x,y,r,0,PI*2);
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function line(c,a,b,color=ink,w=3){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
  }
  function text(c,x,y,v,size=20,color=ink,cap=425){
    c.font='750 '+size+'px "Microsoft YaHei","PingFang SC",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(String(v),x,y+1,cap);
  }
  function star(c,x,y,w,color='#ffcf39',edge=ink){
    c.beginPath();
    for(let j=0;j<10;j++){
      const r=w*(j%2?.52:1);
      c.lineTo(x+sin(j*PI/5)*r,y-cos(j*PI/5)*r);
    }
    c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=edge;c.lineWidth=1.7;c.stroke();
  }
  function card(c,x,y,w,h,color,r=15){
    rect(c,x,y+4,w,h,'#622e3e34',null,r);
    rect(c,x,y,w,h,color,ink,r,2.3);
  }
  function grid(g,n,m=n,border=0,top=88,h=401){
    g.n=n;g.m=m;g.ids=list(n*m);g.s=min(440/(n+border*2),h/(m+border*2),109);
    g.at=i=>[240+(i%n-(n-1)/2)*g.s,top+h/2+(floor(i/n)-(m-1)/2)*g.s];
    g.moves=g.ids;
    g.hit=(x,y)=>g.moves.find(i=>{const [a,b]=g.at(i);return max(abs(x-a),abs(y-b))<=g.s/2});
  }
  function blocks(c,g,fill=()=>snow,edge='#74595355',gap=3){
    const s=g.s;
    for(const i of g.ids)rect(c,...g.at(i),s-gap,s-gap,fill(i),edge,min(9,s*.15),1.2);
  }
  function borders(c,g,groups){
    const {s,n}=g;
    for(const i of g.ids){
      const [x,y]=g.at(i);
      for(const [j,a,b] of [[i-1,-1,0],[i+1,1,0],[i-n,0,-1],[i+n,0,1]]){
        if((a<0&&i%n===0)||(a>0&&i%n===n-1)||groups[j]!==groups[i]){
          line(c,[x+(a+b)*s/2,y+(b+a)*s/2],[x+(a-b)*s/2,y+(b-a)*s/2],ink,3);
        }
      }
    }
  }
  function edgeClues(c,g,values,side=0,done=()=>false){
    const {n,s}=g;
    values.forEach((v,i)=>{
      const x=i<n?side?n-1:0:i-n,y=i<n?i:side?n-1:0;
      const [a,b]=g.at(x+y*n),dx=(side?1:-1)*s*.85;
      const q=a+(i<n?dx:0),r=b+(i<n?0:dx);
      rect(c,q,r,i<n?s*.68:s*.93,i<n?s*.87:s*.68,done(i)?'#8de5ba':'#ffffffae',null,8);
      if(Array.isArray(v))v.forEach((z,j)=>{const delta=(j-(v.length-1)/2)*s*min(.31,.91/v.length);text(c,q+(i<n?delta:0),r+(i<n?0:delta),z,s*min(.33,.90/v.length))});
      else text(c,q,r,v,min(25,s*.42),ink,s*.62);
    });
  }
  function highlight(c,p,r,t){
    circle(c,...p,r+1.6*sin(6*t),null,'#fff',9);
    circle(c,...p,r+1.6*sin(6*t),null,'#ec5f2b',4);
    star(c,p[0]+r*.74,p[1]-r*.74,9);
  }
  function region(g,seeds){
    const labels=g.ids.map(()=>-1);
    seeds.forEach((a,i)=>labels[a]=i);
    for(let i=seeds.length;i<g.ids.length;i++){
      const p=g.pick(g.ids.filter(j=>labels[j]===-1&&adj(j,g.n,g.m).some(k=>labels[k]>=0)));
      labels[p]=labels[g.pick(adj(p,g.n,g.m).filter(j=>labels[j]>=0))];
    }
    return labels;
  }
  function create(k,api){
    const L=api.level,d=floor((L-1)/20),rand=n=>floor(api.random()*n);
    const g={k,L,d,rand,api,t:0,x:-1,mode:0,data:{v:[]},controls:[],status:()=>'',error:'',drag:false,
      pick:a=>a[rand(a.length)],shuffle(a){
        a=a.slice();
        for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
        return a;
      },
      bad(msg){g.error=msg;g.until=g.t+2},
      value(){return g.data.v},
      cmd(i){g.mode=i;g.x=-1},
      trace(){return g.data.path},
      next(path){
        const p=g.trace();
        return p.every((v,i)=>same(v,path[i]))?path[p.length]:-99;
      }
    };
    if(k<5)digits(g);
    else if(k<15)marks(g);
    else if(k<18)tiles(g);
    else if(k<21)fences(g);
    else if(k<28)walk(g);
    else stacks(g);
    return g;
  }
  function run(k,api){
    const g=create(k,api),history=[];
    let steps=0,hints=0,hint=null,win=0,ended=false,held=-1;
    const buttons=()=>typeof g.controls==='function'?g.controls():g.controls;
    const tool=i=>[240+(i-(buttons().length-1)/2)*min(432/buttons().length,205),520];
    function status(){
      api.hud('操作 '+steps,g.status()||book[k][2],'提示 '+hints);
    }
    function undo(){
      if(!history.length){g.x=-1;return}
      g.data=JSON.parse(history.pop());g.x=-1;steps++;api.sound('tap');
    }
    function input(q){
      if(win||ended||q===undefined)return;
      hint=null;g.until=0;
      if(q===-99)undo();
      else if(q===-100){
        const action=g.hint();
        if(action===undefined)return;
        hint=action;hints++;api.sound('tap');
      }else{
        const snap=JSON.stringify(g.data);
        if(q<0)g.cmd(-q-1);else g.play(q);
        if(snap!==JSON.stringify(g.data)){
          if(history.length>=600)history.shift();
          history.push(snap);steps++;
          if(g.solved()){win=g.t+.52;api.sound('good')}
          else api.sound('tap');
        }
      }
      status();
    }
    function click(x,y,moving=false){
      if(win||ended)return;
      if(!moving&&y>=561){if(y<=633)input(x<240?-99:-100);return}
      if(!moving&&y>=493&&y<=551){
        const b=buttons();
        const j=b.findIndex((_,i)=>abs(tool(i)[0]-x)<min(216/b.length,102));
        if(j>=0)input(-j-1);
        return;
      }
      if(!moving||g.drag){
        const i=g.hit(x,y);
        if(i!==undefined&&i!==held){
          held=i;input(i);
        }
      }
    }
    status();
    return {
      down(x,y){held=-1;click(x,y)},
      move(x,y){if(held>=0)click(x,y,true)},
      up(){held=-1},
      key(key){
        if(key==='z'||key==='Backspace')input(-99);
        if(key==='h')input(-100);
        if(g.arrow&&['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].includes(key))input(g.arrow(key));
      },
      update(dt){
        g.t+=dt;
        if(win&&!ended&&g.t>=win){
          ended=true;
          api.end(500+10*g.L+max(0,680-steps*2-hints*65),true,'完成'+book[k][1]+'！共操作 '+steps+' 次，使用 '+hints+' 次提示。');
        }
      },
      draw(c){
        c.save();c.lineCap='round';c.lineJoin='round';
        const top=light[(k+g.d)%8],grad=c.createLinearGradient(0,0,100,640);
        grad.addColorStop(0,top);grad.addColorStop(1,light[(k+3)%8]);
        c.fillStyle=grad;c.fillRect(0,0,480,640);
        for(let i=0;i<24;i++)star(c,(i*137+17)%480,32+(i*157+19)%590,6+2*sin(g.t+i),'#ffffff8c','#ffffff8c');
        card(c,240,42,398,64,snow,22);
        for(let i=0;i<2;i++){
          const x=i?432:48;
          circle(c,x,42,36,i?'#ffd2a7':'#ffd4d5',ink,2);
          api.pet(c,i?'mint':'peach',x,43,74,win?'happy':g.t<g.until?'hurt':'idle',g.t);
        }
        const prompt=win?'解谜成功！':hint===-99?'先撤销一步再试试':hint!==null?'参考走法 · 点击金星':g.t<g.until?g.error:g.message?.()||book[k][2];
        text(c,240,30,prompt,20,g.t<g.until?red:ink,289);
        text(c,240,56,g.note?.()||book[k][4],16,'#875049',288);
        g.draw(c);
        const b=buttons();
        b.forEach((v,i)=>{
          const w=min(432/b.length,205)-5,[x,y]=tool(i),on=g.mode===i;
          rect(c,x,y+3,w,49,'#61333340');
          rect(c,x,y,w,49,g.colors?.[i]||(on?'#ffda5d':snow),on?ink:'#82616a',13,on?3:1.5);
          text(c,x,y,v,w<55?19:21,ink,w-4);
        });
        for(const [x,label,tint] of [[123,'↶  撤销',snow],[357,'★  提示','#ffdb66']]){
          card(c,x,595,208,60,tint,24);text(c,x,595,label,21);
        }
        if(hint!==null)highlight(c,hint===-99?[123,595]:hint<0?tool(-hint-1):g.at(hint),hint<0?26:min(g.s*.47,43),g.t);
        if(win)for(let i=0;i<14;i++){
          const a=PI*i/7,r=(g.t+.52-win)*430;
          star(c,240+r*cos(a),287+r*sin(a),14,'#ffe362','#fff');
        }
        c.restore();
      }
    };
  }
  // Permuted Latin rectangles. Box-preserving permutations give valid 4×4,
  // 6×6 and 9×9 sudoku solutions before clues are removed.
  function digits(g){
    const {k,d,L,pick,rand,shuffle}=g;
    const n=k===0?[4,4,6,6,9][d]:[4,4,5,5,6][d],bw=n===4?2:3,bh=n/bw;
    grid(g,n,n,k===2?.73:0);
    const {ids,at,s}=g,ls=lines(n),numbers=shuffle(list(n,i=>i+1));
    const axis=w=>shuffle(list(n/w)).flatMap(j=>shuffle(list(w,i=>w*j+i)));
    const X=k===0?axis(bw):shuffle(list(n)),Y=k===0?axis(bh):shuffle(list(n));
    const answer=ids.map(i=>{
      const y=Y[row(i,n)];
      return numbers[(X[i%n]+(k===0?y*bw+floor(y/bh):y))%n];
    });
    const groups=[],cages=[],inequalities=[],black=new Set(),totals=[];
    const sums=(a,f=sum)=>f(a.map(i=>answer[i]));
    if(k===0){
      for(const i of ids)groups.push(floor(i%n/bw)+floor(i/n/bh)*bh);
      ls.push(...Object.values(belongs(ids,i=>groups[i])));
    }
    if(k===1){
      for(const i of ids)for(const j of adj(i,n))if(i<j&&rand(10)<7-d)inequalities.push([i,j,answer[i]<answer[j]]);
    }
    const visible=a=>a.filter((v,i)=>v>max(0,...a.slice(0,i))).length;
    if(k===2){
      for(const ln of ls)for(const a of [ln,ln.slice().reverse()])totals.push({a,result:sums(a,visible),op:visible});
    }
    if(k===3){
      for(const i of ids){
        if(groups[i]!=null)continue;
        const a=[i],len=2+rand(1+floor(d/2));
        while(a.length<len){
          const options=uniq(a.flatMap(j=>adj(j,n))).filter(j=>groups[j]==null&&!a.includes(j));
          if(!options.length)break;
          a.push(pick(options));
        }
        const t=pick(a.length===1?['']:['+',...(d>=1&&a.length===2?['−']:[]),...(d>=2&&a.length<4?['×']:[])]);
        const op=t==='−'?a=>abs(a[0]-a[1]):t==='×'?a=>a.reduce((p,v)=>p*v,1):sum;
        const group={a,result:sums(a,op),op,t};
        for(const j of a)groups[j]=cages.length;
        cages.push(group);totals.push(group);
      }
    }
    if(k===4){
      for(const i of ids)if(i%n===0||i<n||d>=1&&rand(12)<min(d,2))black.add(i);
      ls.length=0;
      for(const i of black)for(const step of [1,n]){
        const a=[];
        for(let j=i+step;j<n*n&&!black.has(j);j+=step)a.push(j);
        if(a.length){ls.push(a);totals.push({a,result:sums(a),op:sum,head:i,step})}
      }
    }
    const open=shuffle(ids.filter(i=>!black.has(i)));
    const holes=new Set(open.slice(0,max(3,ceil(open.length*([.26,.41,.34,.5,.66][k]+.003*L)))));
    const v=g.value;
    g.data.v=answer.map((z,i)=>black.has(i)||holes.has(i)?0:z);
    g.x=open[0];g.mode=-1;
    const values=a=>a.map(i=>v()[i]),bad=()=>{
      const err=new Set();
      for(const ln of ls){
        const all=values(ln);
        for(const i of ln)if(v()[i]&&all.indexOf(v()[i])!==all.lastIndexOf(v()[i]))err.add(i);
      }
      for(const [i,j,b] of inequalities)if(v()[i]&&v()[j]&&(v()[i]<v()[j])!==b){err.add(i);err.add(j)}
      for(const t of totals){
        const a=values(t.a);
        if(!a.includes(0)&&t.op(a)!==t.result)for(const i of t.a)err.add(i);
      }
      return err;
    };
    g.controls=[...list(n,i=>i+1),'擦'];
    g.play=i=>{if(holes.has(i))g.x=i;else g.bad('深色数字是固定线索')};
    g.cmd=j=>{
      if(g.x<0)return g.bad('请先选择一个空格');
      v()[g.x]=j===n?0:j+1;
      if(bad().size)g.bad('红色数字不符合线索');
      else if(j!==n)g.x=ids.slice(g.x+1).concat(ids).find(i=>holes.has(i)&&!v()[i])??-1;
    };
    g.hint=()=>{
      const i=g.x>=0&&v()[g.x]!==answer[g.x]?g.x:open.find(j=>v()[j]!==answer[j]);
      return g.x===i?-answer[i]:i;
    };
    g.status=()=>'已填 '+open.filter(i=>v()[i]).length+'/'+open.length;
    g.solved=()=>open.every(i=>v()[i])&&!bad().size;
    g.message=()=>['每行、列和宫不重复','尖角朝小数，开口朝大数','边上的数字是可见楼数','每个小区算到目标值','横竖凑数 · 同段不重复'][k];
    g.note=()=>g.x<0?'先选格子，再点数字':k===1||k===3?'每行列填 1 至 '+n+'，不重复':'选中金色格 · 点下方数字';
    g.draw=c=>{
      const err=bad();
      blocks(c,g,i=>black.has(i)?'#765062':g.x===i?'#ffdc70':!holes.has(i)?'#e4e1de':err.has(i)?'#ffd2d0':snow,null,k===1?12:2);
      if(groups.length)borders(c,g,groups);
      for(const i of ids){
        const [x,y]=at(i);
        if(black.has(i)){
          for(const q of totals.filter(t=>t.head===i))text(c,x,y+s*(q.step===1?-.18:.18),(q.step===1?'→':'↓')+q.result,s*.29,'white');
        }else if(v()[i])text(c,x,y+(k===3?s*.09:0),v()[i],min(38,s*.54),err.has(i)?red:holes.has(i)?blue:ink);
      }
      if(k===2)for(let h=0;h<=1;h++)edgeClues(c,g,ls.map((_,i)=>totals[i*2+h].result),h);
      for(const [i,j,b] of inequalities){
        const [x,y]=at(i),[u,w]=at(j);
        c.save();c.translate((x+u)/2,(y+w)/2);if(y!==w)c.rotate(PI/2);
        text(c,0,0,b?'<':'>',21);c.restore();
      }
      for(const t of cages){
        const [x,y]=at(t.a[0]);
        text(c,x-s*.23,y-s*.32,t.result+t.t,max(12,s*.22),jade,s*.48);
      }
    };
  }


  function marks(g){
    const {k,d,L,pick,rand,shuffle}=g;
    const n=k===11?[4,4,6,6,8][d]:k===7?min(8,5+d):k===9?5+d:4+d;
    const edge=[5,6,12,13].includes(k);
    grid(g,n,n,edge?.74:0);
    const {ids,at,s,value}=g,ls=lines(n);
    const around=i=>adj(i,n),touch=i=>adj(i,n,n,true);
    const count=(a,vs)=>a.filter(i=>vs[i]===1).length;
    const assignment=()=>value().map(z=>z===1?1:0);
    const chosen=()=>ids.filter(i=>value()[i]===1);
    const locked=new Set(),walls=new Set(),show={},trees=[],fleet=[];
    const clear=a=>!a.length||area(a[0],i=>around(i).filter(j=>a.includes(j))).length===a.length;
    const blobs=a=>{
      const left=new Set(a),result=[];
      for(const j of left){
        const z=area(j,i=>around(i).filter(k=>left.has(k)));
        result.push(z);for(const i of z)left.delete(i);
      }
      return result;
    };
    const noSquare=a=>ids.every(i=>i%n===n-1||row(i,n)===n-1||![i,i+1,i+n,i+n+1].every(j=>a[j]));
    const runs=(a,v)=>{const z=a.map(i=>v[i]===1?1:0).join('').split('0').filter(Boolean).map(p=>p.length);return z.length?z:[0]};
    const weight=(a,v)=>sum(a.map((i,j)=>v[i]===1?j+1:0));
    const score=k===5?runs:k===13?weight:count;
    let sol=zeros(ids.length),extra=()=>true,regions=[],state;
    if(k===5||k===13||k===14){
      for(const i of ids)sol[i]=Number(rand(20)<9);
      for(const i of shuffle(ids).slice(0,3))sol[i]=1;
      if(k===14){
        for(const i of shuffle(ids).slice(0,ceil(ids.length*(1-.004*L))))show[i]=count([i,...touch(i)],sol);
        extra=()=>ids.every(i=>show[i]==null||count([i,...touch(i)],value())===show[i]);
      }
    }
    if(k===6){
      for(const i of shuffle(ids)){
        if(walls.has(i)||touch(i).some(j=>sol[j]))continue;
        const options=around(i).filter(j=>!walls.has(j)&&!sol[j]);
        if(!options.length)continue;
        const j=pick(options);walls.add(j);trees.push(j);sol[i]=1;
      }
      // Perfect matching allows an unambiguous arrangement even if one
      // tent touches several possible trees.
      extra=()=>{
        const tents=chosen(),pairs={};
        if(tents.some(i=>count(touch(i),value())))return false;
        function match(tree,visited){
          for(const j of around(tree)){
            if(value()[j]!==1||visited.has(j))continue;
            visited.add(j);
            if(pairs[j]===undefined||match(pairs[j],visited)){pairs[j]=tree;return true}
          }
          return false;
        }
        return trees.every(i=>match(i,new Set()));
      };
    }
    if(k===7){
      const used=[];
      function place(){
        if(used.length===n)return true;
        for(const x of shuffle(list(n))){
          if(used.includes(x)||abs(used.at(-1)-x)===1)continue;
          used.push(x);if(place())return true;used.pop();
        }
        return false;
      }
      place();
      const seeds=used.map((x,y)=>x+n*y);seeds.forEach(i=>sol[i]=1);
      regions=region(g,seeds);
      for(const i of shuffle(seeds).slice(0,d<2?2-d:0))locked.add(i);
      extra=()=>ls.every(a=>count(a,value())===1)&&uniq(chosen().map(i=>regions[i])).length===n&&chosen().every(i=>!count(touch(i),value()));
    }
    if(k===8){
      const rays=i=>{
        const a=[i];
        for(const u of [-1,1,-n,n]){
          let j=i;
          while(adj(j,n).includes(j+u)&&!walls.has(j+u)){j+=u;a.push(j)}
        }
        return a;
      };
      shuffle(ids).slice(0,ceil(n*n*.26)).forEach(i=>walls.add(i));
      for(const i of shuffle(ids))if(!walls.has(i)&&!count(rays(i),sol))sol[i]=1;
      for(const i of shuffle([...walls]).slice(0,ceil(walls.size*(1-.0045*L))))show[i]=count(around(i),sol);
      state=()=>ids.map(i=>walls.has(i)?0:count(rays(i),value()));
      extra=()=>state().every((z,i)=>walls.has(i)?show[i]==null||show[i]===count(around(i),value()):z>0&&(value()[i]!==1||z===1));
    }
    if(k===9){
      sol[pick(ids)]=1;
      for(;;){
        const frontier=uniq(ids.filter(i=>sol[i]).flatMap(around)).filter(i=>!sol[i]);
        const options=frontier.filter(i=>{sol[i]=1;const ok=noSquare(sol);sol[i]=0;return ok});
        if(!options.length)break;
        sol[pick(options)]=1;
      }
      for(const a of blobs(ids.filter(i=>!sol[i]))){
        const i=pick(a);show[i]=a.length;walls.add(i);
      }
      extra=()=>clear(chosen())&&noSquare(assignment())&&blobs(ids.filter(i=>value()[i]!==1)).every(a=>{
        const clues=a.filter(i=>walls.has(i));return clues.length===1&&a.length===show[clues[0]];
      });
    }
    if(k===10){
      const rx=shuffle(list(n)),ry=shuffle(list(n));
      for(const i of ids)show[i]=1+(rx[i%n]+ry[row(i,n)])%n;
      for(const i of shuffle(ids)){
        if(count(around(i),sol)||sum(sol)>=ceil(n*n*.24))continue;
        sol[i]=1;
        if(!clear(ids.filter(j=>!sol[j]))){sol[i]=0;continue}
        show[i]=show[pick(around(i))];
      }
      extra=()=>chosen().every(i=>!count(around(i),value()))&&clear(ids.filter(i=>value()[i]!==1))&&ls.every(a=>{
        const b=a.filter(i=>value()[i]!==1).map(i=>show[i]);return b.length===uniq(b).length;
      });
    }
    if(k===11){
      const valid=q=>!/(111|222)/.test(q.join(''))&&q.filter(v=>v===1).length<=n/2&&q.filter(v=>v===2).length<=n/2;
      const choices=list(1<<n,i=>list(n,j=>1+(i>>j&1))).filter(valid);
      const table=[];
      function build(){
        const cols=list(n,i=>table.map(a=>a[i]));
        if(cols.some(b=>!valid(b)))return false;
        if(table.length===n)return uniq(cols.map(a=>a.join(''))).length===n;
        for(const b of shuffle(choices)){
          if(table.includes(b))continue;
          table.push(b);if(build())return true;table.pop();
        }
        return false;
      }
      build();sol=table.flat();
      for(const i of shuffle(ids).slice(0,floor(n*n*(.58-.003*L))))locked.add(i);
      extra=()=>value().every(Boolean)&&ls.every(a=>valid(a.map(i=>value()[i])))&&[0,n].every(start=>uniq(ls.slice(start,start+n).map(a=>a.map(i=>value()[i]).join(''))).length===n);
    }
    if(k===12){
      for(const len of [min(4,d+2),2,...list(d+2,i=>1+i%3)]){
        const choices=ls.flatMap(ln=>list(n-len+1,i=>ln.slice(i,i+len))).filter(a=>a.every(i=>!sol[i]&&!count(touch(i),sol)));
        if(!choices.length)continue;
        const p=pick(choices);
        fleet.push(len);p.forEach(i=>sol[i]=1);
      }
      fleet.sort();
      extra=()=>{
        const boats=blobs(chosen());
        return same(boats.map(a=>a.length).sort(),fleet)&&boats.every(a=>
          (a.every(i=>i%n===a[0]%n)||a.every(i=>row(i,n)===row(a[0],n)))&&
          a.every(i=>touch(i).every(j=>value()[j]!==1||a.includes(j))));
      };
    }
    const totals=ls.map(a=>score(a,sol));
    const done=i=>same(score(ls[i],value()),totals[i]);
    if([6,9,12,13,14].includes(k)&&L<=24){
      const possible=ids.filter(i=>sol[i]);if(possible.length>2)locked.add(pick(possible));
    }
    g.data.v=ids.map(i=>locked.has(i)?sol[i]:0);
    const action=['涂色','搭帐篷','戴王冠','点亮','海水','涂黑','太阳','造船','装水果','种花'][k-5];
    g.controls=[action,k===11?'月亮':'排除 ×','橡皮'];
    g.play=i=>{
      if(locked.has(i)||walls.has(i))return g.bad('这是固定线索');
      const z=g.mode===2?0:g.mode+1;
      value()[i]=value()[i]===z?0:z;
    };
    g.hint=()=>{
      const i=ids.find(i=>value()[i]===1&&sol[i]!==1)??ids.find(i=>sol[i]&&value()[i]!==sol[i]);
      const m=sol[i]?sol[i]-1:2;
      return m===g.mode?i:-m-1;
    };
    g.solved=()=>!same(value(),zeros(ids.length))&&(!edge||ls.every((_,i)=>done(i)))&&extra();
    g.status=()=>edge?'线索 '+ls.filter((_,i)=>done(i)).length+'/'+(2*n):k===11?'已填 '+value().filter(Boolean).length+'/'+ids.length:action+' '+chosen().length;
    g.message=()=>['数字表示连续色块长度','每棵树配一顶帐篷','每行、列、色区各一冠','点亮空地 · 灯不能对照','数字是岛屿面积','涂掉行列中重复的数','日月各半 · 不能有三连','船长 '+fleet.join(' / '),'横向从左数 · 纵向从上数','每个数字数周围九格的花'][k-5];
    g.note=()=>['各段之间至少留一格','帐篷之间不能相邻或斜碰','王冠不能斜角挨在一起','墙上的数字为四邻灯数','海水连通且不能填满 2×2','黑格不共边，白格要连通','任意两行或两列不能完全相同','船只横竖停靠，不能斜碰','每格重量是位置序号，从 1 开始','周围含数字本身所在格'][k-5];
    g.draw=c=>{
      const cast=state?.(),v=value();
      blocks(c,g,i=>k===6&&walls.has(i)?'#8bd494':k===8&&walls.has(i)?ink:k===8&&cast[i]?'#ffed99':k===7?light[regions[i]]:v[i]===1?['#5275c4','#fde49f','','#ffe295','#65c3ea','#584559','#ffdb69','#559cc1','#ffda9e','#ffc2bc'][k-5]:v[i]===2?'#e4e6eb':snow);
      if(edge)edgeClues(c,g,totals,k===13?1:0,done);
      if(k===7)borders(c,g,regions);
      for(const i of ids){
        const [x,y]=at(i),r=s*.33,on=v[i]===1;
        if(k===6&&walls.has(i)){
          rect(c,x,y+r*.62,r*.34,r*.67,'#815839');
          for(const a of [-.53,0,.53])circle(c,x+a*r,y-(a?0:r*.47),r*.56,'#308c63',jade,1.5);
        }
        if(k===6&&on||k===7&&on){
          const points=k===6?[[-1,.75],[0,-.91],[1,.75]]:[[-.8,.73],[-1,-.53],[-.45,-.14],[0,-.94],[.45,-.14],[1,-.53],[.8,.73]];
          c.beginPath();points.forEach(([a,b])=>c.lineTo(x+a*r,y+b*r));c.closePath();c.fillStyle=k===6?'#f88453':'#ffbb19';c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke();
          if(k===6)line(c,[x,y],[x,y+.68*r],ink,3);else circle(c,x,y+r*.24,r*.23,red);
        }
        if(k===7)text(c,x-s*.32,y-s*.31,String.fromCharCode(65+regions[i]),s*.205,'#705060');
        if(k===8&&on)star(c,x,y,r,cast[i]>1?'#ff635e':'#ffb436');
        if(k===8&&walls.has(i)||k===9||k===10||k===14){
          if(show[i]!=null)text(c,x,y,show[i],s*.43,k===8||k===10&&on?'white':ink);
          if(k===14&&on)star(c,x+r*.65,y-r*.63,r*.44,'#ffcb38');
        }
        if(k===11&&v[i]){
          circle(c,x,y,r*.73,on?'#ff9f18':'#7051a8',ink,1.7);
          if(!on)circle(c,x+.37*r,y-.28*r,.57*r,'#e4e6eb');
          else for(let j=0;j<8;j++)line(c,[x+r*.85*cos(j*PI/4),y+r*.85*sin(j*PI/4)],[x+r*1.08*cos(j*PI/4),y+r*1.08*sin(j*PI/4)],ink,1.8);
        }
        if(k===12&&on){
          for(const j of around(i))if(v[j]===1)line(c,[x,y],at(j),'#367aa2',s*.35);
          circle(c,x,y,r*.48,'#ffea9b',ink,1.7);
        }
        if(k===13&&on){circle(c,x,y+r*.09,r*.76,'#ed785f',ink);line(c,[x,y-r*.58],[x+r*.25,y-r],jade,4)}
        if(locked.has(i))circle(c,x+r,y+r,s*.068,jade);
        if(k!==11&&v[i]===2)text(c,x+(k===14||k===10?r*.77:0),y+(k===14||k===10?r*.77:0),'×',s*.4,red);
      }
    };
  }


  function tiles(g){
    const {k,d,L,rand,pick,shuffle}=g;
    const m=k===15?3+d:4+d,n=m+(k===15?1:0);
    grid(g,n,m);
    const {ids,at,s,value}=g;
    g.data.v=zeros(ids.length);
    if(k===17){
      const seeds=shuffle(ids).slice(0,5+3*d),labels=region(g,seeds);
      const contacts=seeds.map((_,j)=>uniq(ids.filter(i=>labels[i]===j).flatMap(i=>adj(i,n).map(z=>labels[z]))).filter(h=>h!==j));
      const goal=[],fixed=new Set(shuffle(list(seeds.length)).slice(0,max(1,3-d)));
      function color(i){
        if(i===seeds.length)return true;
        for(const p of shuffle([1,2,3,4])){
          if(contacts[i].some(j=>goal[j]===p))continue;
          goal[i]=p;
          if(color(i+1))return true;
          goal[i]=0;
        }
        return false;
      }
      color(0);
      g.data.v=goal.map((z,i)=>fixed.has(i)?z:0);
      g.controls=['珊瑚','海蓝','樱花','薄荷','擦除'];g.colors=light.slice(0,4);
      g.play=i=>{const l=labels[i];if(fixed.has(l))return g.bad('带锁的省份不能改');value()[l]=g.mode===4?0:g.mode+1};
      const conflict=l=>value()[l]&&contacts[l].some(j=>value()[j]===value()[l]);
      g.solved=()=>value().every((z,l)=>z&&!conflict(l));
      g.hint=()=>{const l=goal.findIndex((z,i)=>z!==value()[i]);return g.mode===goal[l]-1?seeds[l]:-goal[l]};
      g.message=()=>'相邻省份用不同颜色';
      g.status=()=>'涂色 '+value().filter(Boolean).length+'/'+seeds.length;
      g.draw=c=>{
        blocks(c,g,i=>value()[labels[i]]?light[value()[labels[i]]-1]:snow,null,-.2);borders(c,g,labels);
        seeds.forEach((i,l)=>{
          const [x,y]=at(i);
          if(fixed.has(l)){circle(c,x,y-s*.08,s*.12,null,ink,3);rect(c,x,y+s*.08,s*.38,s*.26,ink)}
          else if(conflict(l))text(c,x,y,'!',s*.47,red);
          else text(c,x,y,value()[l]?['','◆','●','▲','■'][value()[l]]:'·',s*.37);
        });
      };
      return;
    }
    const groups=[],nums=[],clue={};
    if(k===15){
      const pairs=shuffle(list(m,i=>list(i+1,j=>[i,j])).flat());
      for(let j=0;j<m*n;j+=n)for(let x=0;x<n;x+=2){
        if(x===n-1){
          if((j/n)%2===0)groups.push([j+x,j+x+n]);
        }else groups.push([j+x,j+x+1]);
      }
      for(let t=0;t<n*m*4;t++){
        const a=pick(groups),j=a[1]-a[0]===1?n:1;
        const b=groups.find(z=>z[0]===a[0]+j&&z[1]===a[1]+j);
        if(b&&(j!==1||row(a[0],n)===row(b[0],n)))[a[1],b[0]]=[b[0],a[1]];
      }
      groups.forEach(([i,j],z)=>[nums[i],nums[j]]=shuffle(pairs[z]));
    }else{
      const split=(x,y,w,h)=>{
        if(w*h>2&&((w*h>3+d)||rand(9)>5)){
          const vertical=w>1&&(h===1||rand(w+h)<w);
          const cut=1+rand((vertical?w:h)-1);
          if(vertical){split(x,y,cut,h);split(x+cut,y,w-cut,h)}
          else{split(x,y,w,cut);split(x,y+cut,w,h-cut)}
        }else{
          const a=list(h,v=>list(w,u=>(y+v)*n+x+u)).flat();
          groups.push(a);clue[pick(a)]=a.length;
        }
      };
      split(0,0,n,m);
    }
    const goal=ids.map(i=>groups.find(a=>a.includes(i)));
    const selected=()=>Object.values(belongs(ids.filter(i=>value()[i]),i=>value()[i]));
    const pair=a=>a.map(i=>nums[i]).sort().join(',');
    g.play=j=>{
      if(value()[j]){for(const i of ids)if(value()[i]===value()[j]&&i!==j)value()[i]=0;value()[j]=0;g.x=-1;return}
      if(g.x<0){g.x=j;return}
      const i=g.x;g.x=-1;
      let a;
      if(k===15){
        a=[i,j];
        if(!adj(i,n,m).includes(j))return g.bad('请点相邻的两个数字');
        if(selected().some(b=>pair(a)===pair(b)))return g.bad('该数对已经用过了');
      }else{
        a=ids.filter(z=>z%n>=min(j%n,i%n)&&z%n<=max(j%n,i%n)&&row(z,n)>=min(row(j,n),row(i,n))&&row(z,n)<=max(row(j,n),row(i,n)));
        const marks=a.filter(z=>clue[z]);
        if(a.some(p=>value()[p])||marks.length!==1||clue[marks[0]]!==a.length)return g.bad('每块限一个数字，面积要相等');
      }
      for(const p of a)value()[p]=1+min(...a);
    };
    g.solved=()=>value().every(Boolean);
    g.hint=()=>{
      const bad=selected().find(a=>!same(a,goal[a[0]]));
      if(bad)return bad[0];
      if(g.x>=0){
        const a=goal[g.x],z=a.find(i=>i%n+g.x%n===a[0]%n+a.at(-1)%n&&row(i,n)+row(g.x,n)===row(a[0],n)+row(a.at(-1),n));
        if(z!==undefined)return z;
      }
      return ids.find(i=>!value()[i]);
    };
    g.status=()=>'已铺 '+selected().length+'/'+groups.length;
    g.message=()=>k===15?'每种数对只能用一次':'长 × 宽 等于块内数字';
    g.note=()=>g.x<0?'选择起点 · 点完成的区域可拆除':k===15?'再点相邻数字，组成一张骨牌':'再点矩形对角，单格可连点两次';
    g.draw=c=>{
      const v=value();
      blocks(c,g,i=>g.x===i?'#ffda61':v[i]?light[(v[i]*3)%8]:snow,null,2);
      borders(c,g,v);
      for(const i of ids){
        const a=k===15?nums[i]:clue[i];
        if(a!=null)text(c,...at(i),a,s*.46,v[i]?jade:ink);
      }
      if(k===15){
        const used=selected().map(pair);
        const open=groups.map(pair).filter(p=>!used.includes(p)).sort();
        text(c,240,519,'待配 '+open.slice(0,8).map(p=>p.replace(',','·')).join('   ')+(open.length>8?' …':''),17);
      }
    };
  }
  function fences(g){
    const {k,d,L,rand,pick,shuffle}=g;
    const n=k===19?5+d:3+d;
    grid(g,n,n,k===20?0:.55);
    const {ids,s,at,value}=g,b=n+1;
    const corner=i=>[240+(i%b-n/2)*s,288.5+(row(i,b)-n/2)*s];
    const points=list(b*b),ends=i=>i+row(i,n),edges=[],sol=[],clues={},cells=[];
    // Cycle checks and components are derived from the drawn network.
    function graph(m,connections){
      const parent=list(m);
      const root=i=>parent[i]===i?i:parent[i]=root(parent[i]);
      const degree=zeros(m);let loops=0;
      for(const [i,j,v=1] of connections){
        degree[i]+=v;degree[j]+=v;
        if(root(i)===root(j))loops++;else parent[root(i)]=root(j);
      }
      return {degree,loops,parts:uniq(parent.map((_,i)=>degree[i]?root(i):-1).filter(i=>i>=0)).length};
    }
    if(k===18){
      const seg=(i,z)=>z===1?[ends(i),ends(i)+b+1]:[ends(i)+1,ends(i)+b];
      for(const i of ids){
        let t=1+rand(2);
        const prev=sol.map((z,j)=>seg(j,z));
        if(graph(b*b,[...prev,seg(i,t)]).loops)t=3-t;
        sol.push(t);
      }
      const count=z=>graph(b*b,ids.filter(i=>z[i]).map(i=>seg(i,z[i])));
      const {degree}=count(sol);
      for(const i of shuffle(points).slice(0,round(points.length*(1-L*.0037))))clues[i]=degree[i];
      g.data.v=zeros(n*n);
      g.play=i=>value()[i]=(value()[i]+1)%3;
      g.solved=()=>{
        const {degree,loops}=count(value());
        return !loops&&value().every(Boolean)&&points.every(i=>clues[i]==null||degree[i]===clues[i]);
      };
      g.message=()=>count(value()).loops?'有闭环，试着翻转斜线':'让相接线数等于数字';
      g.draw=c=>{
        blocks(c,g);
        const a=count(value()).degree;
        for(const i of ids)if(value()[i])line(c,...seg(i,value()[i]).map(corner),blue,5.5);
        for(const i of points){
          const p=corner(i),q=clues[i];
          circle(c,...p,q==null?4:min(16,s*.28),q==null?ink:a[i]===q?light[3]:a[i]>q?light[2]:snow,ink);
          if(q!=null)text(c,...p,q,min(21,s*.36));
        }
      };
    }
    if(k===19){
      // Grow a polyomino one external edge at a time. Reject self-touches.
      const seen=new Set([pick(ids)]),rim=new Map();
      const key=(a,z)=>min(a,z)*b*b+max(a,z);
      for(const [i,j] of points.flatMap(i=>adj(i,b).filter(j=>j>i).map(j=>[i,j]))){
        rim.set(key(i,j),edges.length);edges.push([i,j]);sol.push(0);
      }
      for(const i of ids){
        const q=ends(i);
        cells[i]=[[q,q+1],[q+1,q+b+1],[q+b,q+b+1],[q,q+b]].map(p=>rim.get(key(...p)));
      }
      const add=i=>cells[i].forEach(e=>sol[e]^=1);
      add([...seen][0]);
      const info=v=>graph(b*b,edges.filter((_,i)=>v[i]===1));
      for(let i=1;i<ceil(n*n*.59);i++){
        const next=shuffle(uniq([...seen].flatMap(u=>adj(u,n))).filter(x=>!seen.has(x))).find(x=>{
          add(x);const t=info(sol);add(x);
          return t.loops===1&&t.parts===1;
        });
        if(next===undefined)break;
        add(next);seen.add(next);
      }
      const number=(i,v)=>cells[i].filter(j=>v[j]===1).length;
      for(const i of shuffle(ids).slice(0,ceil(ids.length*(1-.0032*L))))clues[i]=number(i,sol);
      g.moves=list(edges.length);g.data.v=zeros(edges.length);
      g.at=i=>{const [p,q]=edges[i].map(corner);return [(p[0]+q[0])/2,(p[1]+q[1])/2]};
      g.hit=(x,y)=>g.moves.find(i=>{const [a,b]=g.at(i);return hypot(a-x,b-y)<s*.355});
      g.play=i=>value()[i]=(value()[i]+1)%3;
      g.solved=()=>{
        const {degree,loops,parts}=info(value());
        return loops===1&&parts===1&&degree.every(a=>a===0||a===2)&&ids.every(i=>clues[i]==null||number(i,value())===clues[i]);
      };
      g.message=()=>'围成一个闭环 · 不能分叉';
      g.note=()=>'点两个圆点之间的线，重复点可排除';
      g.draw=c=>{
        for(const i of ids)if(clues[i]!=null){
          const z=number(i,value());text(c,...at(i),clues[i],s*.48,z===clues[i]?jade:z>clues[i]?red:ink);
        }
        for(const i of g.moves){
          const z=value()[i];line(c,...edges[i].map(corner),z===1?blue:'#ffffffaa',z===1?8:5);
          if(z===2)text(c,...g.at(i),'×',21,red);
        }
        for(const i of points)circle(c,...corner(i),6,ink);
      };
    }
    if(k===20){
      const seeds=shuffle(ids).slice(0,4+d*3);
      // Complete the island set with visible links that do not cross.
      const possible=ls=>ls.flatMap(ln=>{const a=ln.filter(i=>seeds.includes(i));return a.slice(1).map((v,j)=>[a[j],v])});
      const crossed=([a,b],[x,y])=>{
        if((a%n===b%n)===(x%n===y%n))return false;
        if(a%n===b%n)return crossed([x,y],[a,b]);
        return a%n<x%n&&x%n<b%n&&row(x,n)<row(a,n)&&row(a,n)<row(y,n);
      };
      // Every column and row contains at least one backbone island.
      for(const i of [0,...seeds.flatMap(i=>[i%n,row(i,n)*n])])if(!seeds.includes(i))seeds.push(i);
      const all=possible(lines(n));
      for(const e of [...all.filter(([a,b])=>a%n===b%n||b<n),...shuffle(all)]){
        if(edges.includes(e)||edges.some(q=>crossed(e,q)))continue;
        edges.push(e);sol.push(rand(8)<d+2?2:1);
      }
      const network=v=>graph(n*n,all.map(([a,b],i)=>[a,b,v[i]]).filter(e=>e[2]));
      const goal=all.map(e=>sol[edges.indexOf(e)]||0),target=network(goal).degree;
      g.data.v=zeros(all.length);
      g.play=j=>{
        if(!seeds.includes(j))return;
        if(g.x<0){g.x=j;return}
        const i=g.x;g.x=-1;
        if(i===j)return;
        const e=all.findIndex(([x,y])=>x===min(i,j)&&y===max(i,j));
        if(e<0)return g.bad('连同一行或列最近的小岛');
        if(all.some((q,t)=>value()[t]&&crossed(q,all[e])))return g.bad('桥梁不能交叉');
        value()[e]=(value()[e]+1)%3;
      };
      g.hint=()=>{
        const p=all.findIndex((_,i)=>value()[i]>goal[i]);
        const e=all[p>=0?p:goal.findIndex((v,i)=>value()[i]!==v)];
        if(!e)return;
        return g.x===e[0]?e[1]:g.x===e[1]?e[0]:g.x>=0?g.x:e[0];
      };
      g.status=()=>'已架 '+sum(value())+'/'+sum(goal);
      g.solved=()=>network(value()).parts===1&&same(network(value()).degree,target);
      g.message=()=>'岛岛相通 · 数字是桥数';
      g.note=()=>g.x<0?'点两岛连桥，再连一次变双桥':'再点相同方向最近的一座岛';
      g.draw=c=>{
        rect(c,240,290,432,402,'#aae2fa','#fff',24,5);
        const net=network(value());
        all.forEach(([i,j],q)=>{
          const v=value()[q];
          for(let h=0;h<v;h++){
            const t=(2*h-v+1)*5;
            const p=[i,j].map(z=>{const [x,y]=at(z);return [x+(i%n===j%n?t:0),y+(i%n===j%n?0:t)]});
            line(c,...p,ink,8);line(c,...p,'#f8bd67',4);
          }
        });
        for(const i of seeds){
          circle(c,...at(i),s*.324,g.x===i?'#ffdd67':net.degree[i]===target[i]?light[3]:net.degree[i]>target[i]?light[2]:snow,ink,2.5);
          text(c,...at(i),target[i],s*.36);
        }
      };
    }else{
      g.hint=()=>sol.findIndex((z,i)=>k===19?(value()[i]===1)!==!!z:value()[i]!==z);
      g.status=()=>'已画 '+value().filter(v=>k===19?v===1:v).length+' 笔';
    }
  }


  // A reversible endpoint swing turns a serpentine route into a random
  // Hamiltonian path without disconnecting or duplicating any squares.
  function snake(g){
    const {n,m,pick}=g;
    let path=rows(n,m).flatMap((v,i)=>i%2?v.reverse():v);
    for(let h=0;h<n*m;h++){
      if(g.rand(2))path.reverse();
      const i=path.indexOf(pick(adj(path[0],n,m).filter(j=>j!==path[1])));
      path=path.slice(0,i).reverse().concat(path.slice(i));
    }
    return path;
  }
  function walk(g){
    const {k,d,L,pick,rand,shuffle}=g;
    const n=k===22?3+d:k===24||k===25?5+d:4+d;
    grid(g,n);
    const {s,ids,at,value,trace}=g;
    const near=i=>adj(i,n),road=snake(g);
    const track=(c,path,color,w)=>path.slice(1).forEach((i,j)=>line(c,at(path[j]),at(i),color,w));
    if(k===21){
      const paths=[],count=3+d;
      for(let j=0;j<count;j++){
        const len=j<count-1?3+rand(max(1,floor(road.length/(count-j))-1)):road.length;
        paths.push(road.splice(0,len));
      }
      const home=paths.map(a=>[a[0],a.at(-1)]);
      g.data.v=paths.map(()=>[]);g.drag=true;
      g.play=i=>{
        const t=home.findIndex(a=>a.includes(i)),a=value()[g.x];
        if(g.x>=0&&t===g.x&&a.length&&a[0]!==i&&near(a.at(-1)).includes(i)){
          a.push(i);g.x=-1;return;
        }
        if(t>=0){g.x=t;value()[t]=[i];return}
        const j=value().findIndex(q=>q.includes(i));
        if(j>=0){g.x=j;value()[j].splice(value()[j].indexOf(i)+1);return}
        if(a?.length&&near(a.at(-1)).includes(i))a.push(i);
      };
      const linked=()=>value().filter((p,i)=>p.length>=2&&home[i].includes(p.at(-1))).length;
      g.status=()=>'连通 '+linked()+'/'+count;
      g.solved=()=>linked()===count&&value().flat().length===n*n;
      g.hint=()=>{
        for(let j=0;j<count;j++){
          const p=value()[j];
          if(!p.every((i,l)=>i===paths[j][l]))return -99;
        }
        const h=paths.findIndex((p,j)=>p.length!==value()[j].length);
        if(h<0)return;
        if(g.x!==h)return paths[h][0];
        return paths[h][value()[h].length];
      };
      g.message=()=>'连同字母 · 铺满所有格子';
      g.note=()=>'点站点开始，逐格滑动或点击';
      g.draw=c=>{
        blocks(c,g,i=>{const h=value().findIndex(a=>a.includes(i));return h<0?snow:light[h]});
        for(let j=0;j<count;j++){
          track(c,value()[j],paint[j],s*.27);
          for(const i of home[j]){
            circle(c,...at(i),s*.34,paint[j],j===g.x?ink:'#fff',3);
            text(c,...at(i),String.fromCharCode(65+j),s*.4,'#fff');
          }
        }
      };
      return;
    }
    if(k===22){
      const path=[pick(ids)],key=(i,j)=>min(i,j)*n*n+max(i,j);
      const used=p=>p.slice(1).map((j,m)=>key(p[m],j));
      const links=i=>near(i).filter(j=>!used(path).includes(key(i,j)));
      const limit=7+floor(L*.58);
      while(path.length<limit){
        let u=links(path.at(-1));
        if(!u.length){path.reverse();u=links(path.at(-1))}
        if(!u.length){
          const j=path.findIndex(i=>links(i).length>=2);
          if(j<0)break;
          const loop=[path[j]];
          for(;;){
            const opt=links(loop.at(-1)).filter(i=>!used(loop).includes(key(i,loop.at(-1))));
            if(!opt.length)break;
            loop.push(pick(opt));if(loop.at(-1)===loop[0])break;
          }
          if(loop.at(-1)!==loop[0])break;
          path.splice(j,1,...loop);
        }else path.push(pick(u));
      }
      const edges=used(path),vertices=uniq(path);
      g.data.path=[path[0]];g.drag=true;
      g.play=i=>{
        const p=trace(),e=key(p.at(-1),i);
        if(!edges.includes(e)||used(p).includes(e))return g.bad('沿着未走过的虚线走');
        trace().push(i);
      };
      g.hint=()=>g.next(path);
      g.solved=()=>trace().length===path.length;
      g.message=()=>'每段虚线只能走一次';
      g.status=()=>'连线 '+(trace().length-1)+'/'+edges.length;
      g.draw=c=>{
        rect(c,240,288,429,407,'#414374','#fff',21,4);
        for(const i of ids)circle(c,...at(i),2,'#ddddff');
        c.setLineDash([6,7]);track(c,path,'#f0f4ff',4);c.setLineDash([]);
        track(c,trace(),'#ffbe48',7);
        for(const i of vertices)star(c,...at(i),s*.23,trace().includes(i)?'#ffd84d':'#c7e6ff','#fff');
        highlight(c,at(trace().at(-1)),s*.31,g.t);
        text(c,240,520,'星星可以重复经过，连线不行',18);
      };
      return;
    }
    if(k===26){
      const moves=ids.flatMap(i=>near(i).flatMap(j=>near(j).includes(2*j-i)?[[i,j,2*j-i]]:[]));
      const finish=road[rand(n*n)],plan=[],v=zeros(n*n);v[finish]=1;
      for(let trial=0;trial<20&&plan.length<4+d*4;trial++){
        const cur=zeros(n*n),a=[];cur[finish]=1;
        for(let j=0;j<4+floor(L*.19);j++){
          const options=moves.filter(([i,h,q])=>!cur[i]&&!cur[h]&&cur[q]);
          if(!options.length)break;
          const t=pick(options),[i,h,q]=t;
          cur[i]=cur[h]=1;cur[q]=0;a.unshift(t);
        }
        if(a.length>plan.length){plan.splice(0,plan.length,...a);v.splice(0,v.length,...cur)}
      }
      g.data.v=v;g.data.path=[];
      g.play=i=>{
        if(value()[i]){g.x=i;return}
        const t=moves.find(([p,h,j])=>g.x===p&&j===i&&value()[h]);
        if(!t)return g.bad('要跳过一颗棋子到空位');
        value()[t[0]]=value()[t[1]]=0;value()[i]=1;g.x=-1;trace().push(t);
      };
      g.hint=()=>{
        const t=g.next(plan);return Array.isArray(t)?g.x===t[0]?t[2]:t[0]:-99;
      };
      g.solved=()=>sum(value())===1&&value()[finish]===1;
      g.message=()=>'跳过棋子 · 最后停在金圈';
      g.note=()=>moves.some(([p,h,q])=>value()[p]&&value()[h]&&!value()[q])?'先点棋子，再选隔一格的空位':'这条路走不通，点撤销';
      g.status=()=>'剩余 '+sum(value())+' 子';
      g.draw=c=>{
        blocks(c,g,i=>g.x===i?'#fcdd58':snow);
        for(const i of ids){
          if(i===finish)circle(c,...at(i),s*.44,null,'#f5a500',6);
          if(value()[i])g.api.face(c,i%2,...at(i),s*.68);
          else circle(c,...at(i),s*.12,moves.some(([p,h,z])=>z===i&&g.x===p&&value()[h])?jade:'#c9abc0');
        }
      };
      return;
    }
    const holes=new Set(),stops={},gems=[],dice=[1,5,3],plan=[];
    const axis=(p,key)=>({ArrowLeft:p-1,ArrowRight:p+1,ArrowUp:p-n,ArrowDown:p+n}[key]);
    const jump=i=>ids.filter(j=>abs(i%n-j%n)*abs(row(i,n)-row(j,n))===2);
    const turn=([u,f,r],x)=>x===1?[7-r,f,u]:x===-1?[r,f,7-u]:x===n?[7-f,u,r]:[f,7-u,r];
    let start,end;
    const slide=(i,direction)=>{
      const a=[];
      while(near(i).includes(i+direction)&&!holes.has(i+direction)){i+=direction;a.push(i)}
      return a;
    };
    if(k===23){
      for(let h=0;h<20;h++){
        holes.clear();
        for(const i of shuffle(ids).slice(0,floor(n*n*.21)))holes.add(i);
        const begin=pick(ids.filter(i=>!holes.has(i))),options=[{p:begin,path:[begin]}],seen=new Set([begin]);
        for(const {p,path} of options)for(const v of [n,-n,1,-1]){
          const j=slide(p,v).at(-1);
          if(j!==undefined&&!seen.has(j)){options.push({p:j,path:[...path,j]});seen.add(j)}
        }
        const last=options.at(-1);
        if(last.path.length<4+d*2&&h<19)continue;
        plan.push(...last.path);if(last.path.length>1)break;
        holes.clear();plan.splice(0,plan.length,0,n-1,n*n-1);
      }
      start=plan[0];end=plan.at(-1);
      gems.push(...shuffle(plan.slice(1,-1)).slice(0,1+d));
    }
    if(k===24){
      const goal=min(n*n-1,7+floor(L*.42));
      for(let h=0;h<15&&plan.length<goal;h++){
        const a=[pick(ids)];
        while(a.length<goal){
          const b=shuffle(jump(a.at(-1)).filter(t=>!a.includes(t)));
          if(!b.length)break;
          b.sort((i,j)=>jump(i).filter(p=>!a.includes(p)).length-jump(j).filter(p=>!a.includes(p)).length);
          a.push(b[0]);
        }
        if(a.length>plan.length)plan.splice(0,plan.length,...a);
      }
      start=plan[0];for(const i of ids)if(!plan.includes(i))holes.add(i);
      for(const i of shuffle(list(plan.length-1,j=>j+1)).slice(0,1+d))stops[plan[i]]=i+1;
    }
    if(k===25||k===27){
      const count=k===25?floor((.7+.0025*L)*n*n):min(n*n,7+floor(L*.43));
      plan.push(...road.slice(0,count));start=plan[0];end=plan.at(-1);
      if(k===25){for(const i of ids)if(!plan.includes(i))holes.add(i)}
      else if(k===27)for(const i of shuffle(ids.filter(i=>!plan.includes(i))).slice(0,3+d))holes.add(i);
      if(k===25){
        for(let i=0,j=1;i<count-1;i+=3+d)stops[plan[i]]=j++;
        stops[end]=Object.keys(stops).length+1;
      }else{
        let current=dice;
        for(let h=1;h<count;h++){
          current=turn(current,plan[h]-plan[h-1]);
          if(rand(10)<4+d||h===count-1)stops[plan[h]]=current[0];
        }
        for(const j of ids)if(!plan.includes(j)&&!holes.has(j))stops[j]=1+rand(6);
      }
    }
    g.data.path=[start];g.data.die=dice;g.data.loot=[];
    const current=()=>trace().at(-1);
    g.play=i=>{
      const p=current(),step=i-p;
      if(i===p||k!==23&&holes.has(i))return;
      if(k===23){
        if(i%n!==p%n&&row(i,n)!==row(p,n))return g.bad('选择正上、下、左、右方向');
        const a=slide(p,Math.sign(step)*(i%n===p%n?n:1));
        if(!a.length)return;
        trace().push(a.at(-1));
        g.data.loot=uniq([...g.data.loot,...a.filter(j=>gems.includes(j))]);return;
      }
      if(k===25&&trace().includes(i)){trace().splice(trace().indexOf(i)+1);return}
      if(!(k===24?jump:near)(p).includes(i))return g.bad(k===24?'骑士只能走日字':'请点上下左右的邻格');
      if(k===27){
        const next=turn(g.data.die,step);
        if(stops[i]&&stops[i]!==next[0])return g.bad('翻过去是 '+next[0]+' 点，换条路');
        g.data.die=next;
      }else{
        if(trace().includes(i))return g.bad('这格已经到过了');
        if(k===24&&((stops[i]&&stops[i]!==trace().length+1)||ids.some(j=>j!==i&&stops[j]===trace().length+1)))return g.bad('数字格必须在对应步数到达');
        if(k===25&&stops[i]&&(stops[i]!==trace().filter(j=>stops[j]).length+1||i===end&&trace().length+1<plan.length))return g.bad('按顺序走，最后才到终点');
      }
      trace().push(i);
    };
    if(k!==24)g.arrow=key=>{const j=axis(current(),key);if(near(current()).includes(j))return j};
    g.drag=k===25;
    g.hint=()=>g.next(plan);
    g.solved=()=>k===24||k===25?trace().length===plan.length:current()===end&&g.data.loot.length===gems.length;
    g.status=()=>k===23?'水晶 '+g.data.loot.length+'/'+gems.length:k===27?'朝上 '+g.data.die[0]+' 点':'走过 '+trace().length+'/'+plan.length;
    g.message=()=>k===23?'收集水晶，滑到终点':k===24?'走日字 · 踏遍浅色格':k===25?'依次经过各站并走满':'滚动骰子到达旗子';
    g.note=()=>k===27?'侧边数字是侧面点数，朝上需匹配':k===24?'数字格按步数到达，下一步是 '+(trace().length+1):k===25?'最后到达 '+stops[end]+' 号，点击旧路回退':'点同行或同列，碰到墙才会停';
    g.draw=c=>{
      const p=current(),seen=trace();
      blocks(c,g,i=>holes.has(i)?'#716177':i===end?'#ffcf70':seen.includes(i)?light[3]:k===23?'#e3faff':snow);
      if(k!==27)track(c,seen,'#329b8f99',6);
      for(const i of ids){
        const [x,y]=at(i);
        if(holes.has(i))continue;
        if(stops[i]&&p!==i)text(c,x,y,stops[i],s*.46);
        if(i===end&&p!==i)text(c,x+s*.26,y-s*.26,'⚑',s*.32,red);
        if(k===24&&jump(p).includes(i)&&!seen.includes(i))circle(c,x,y,s*.35,null,jade,3);
        if(k===23&&gems.includes(i)&&!g.data.loot.includes(i))star(c,x,y,s*.32);
      }
      if(k===27){
        const [x,y]=at(p),[u,f,r]=g.data.die;
        rect(c,x,y,s*.91,s*.91,light[1],ink);
        text(c,x,y,u,s*.43);
        for(const [i,j,z] of [[-1,0,7-r],[1,0,r],[0,-1,7-f],[0,1,f]])text(c,x+i*s*.34,y+j*s*.34,z,s*.21,blue);
        text(c,240,520,'上面 '+u+'　左 '+(7-r)+'　右 '+r+'　前 '+f+'　后 '+(7-f),18);
      }else{circle(c,...at(p),s*.431,light[0],ink,1.5);g.api.face(c,0,...at(p),s*.77)}
    };
  }


  function stacks(g){
    const {d,L,k,pick,rand,shuffle,value,trace}=g;
    const plan=[];
    g.data.path=[];
    if(k===28||k===29||k===33){
      const pour=k===28,tower=k===29,count=4+d,n=pour||tower?3:count+2;
      const capacity=5+floor(L/7),small=2+rand(3+d);
      const cap=pour?[capacity+small,capacity,small]:zeros(n).map(()=>tower?7:4);
      g.s=84;g.moves=list(n);
      const center=i=>{
        const last=n<=4?n:ceil(n/2),nx=i<last?last:n-last;
        return [240+((i%last)-(nx-1)/2)*440/nx,n<=4?330:i<last?181:389];
      };
      g.at=center;g.hit=(x,y)=>g.moves.find(i=>abs(center(i)[0]-x)<(n<=4?69:42)&&abs(center(i)[1]-y)<(n<=4?116:97));
      let target,initial;
      const empty=(v,i)=>pour?!v[i]:!v[i].length;
      function allowed(v,i,j){
        if(i===j||empty(v,i))return false;
        if(pour)return v[j]<cap[j];
        const z=v[i].at(-1),a=v[j].at(-1);
        return v[j].length<cap[j]&&(a==null||(tower?z<a:z===a));
      }
      function transfer(v,i,j){
        if(pour){const z=min(cap[j]-v[j],v[i]);v[i]-=z;v[j]+=z}
        else v[j].push(v[i].pop());
      }
      if(pour||tower){
        const size=min(7,4+d);
        if(pour)initial=[cap[0]-rand(3),rand(cap[1]),rand(cap[2])];
        else{
          initial=[[],[],[]];
          for(let h=size;h>0;h--)initial[rand(3)].push(h);
        }
        const seen=new Set([JSON.stringify(initial)]),queue=[{v:initial,path:[]}];
        for(const prev of queue){
          for(const i of g.moves)for(const j of g.moves){
            if(!allowed(prev.v,i,j))continue;
            const v=prev.v.map(q=>pour?q:q.slice());transfer(v,i,j);
            const code=JSON.stringify(v);if(seen.has(code))continue;
            seen.add(code);queue.push({v,path:[...prev.path,[i,j]]});
          }
        }
        const maxLen=queue.at(-1).path.length;
        const q=pick(queue.filter(t=>t.path.length>=max(2,ceil(maxLen*(.44+.004*L)))))||queue.at(-1);
        target=q.v;plan.push(...q.path);
      }else{
        initial=list(n,i=>i<count?list(4,()=>i):[]);
        for(let j=0;j<9+floor(L*.43);j++){
          // Reverse a legal single-layer transfer. Avoid swapping between
          // two empty workspaces so the scramble contains actual mixtures.
          const choices=g.moves.flatMap(i=>g.moves.filter(h=>{
            const a=initial[i],b=initial[h];
            if(!a.length||i===h||b.length===4)return false;
            if(a.length===1&&!b.length)return false;
            if(a.length>1&&a.at(-1)!==a.at(-2))return false;
            return !same(plan[0],[i,h]);
          }).map(h=>[i,h]));
          const mixed=choices.filter(([i,h])=>initial[h].length&&initial[h].at(-1)!==initial[i].at(-1));
          if(!choices.length)break;
          const [i,h]=pick(mixed.length?mixed:choices);transfer(initial,i,h);plan.unshift([h,i]);
        }
      }
      g.data.v=initial;
      g.play=i=>{
        if(g.x===i){g.x=-1;return}
        if(g.x<0){if(!empty(value(),i))g.x=i;return}
        if(!allowed(value(),g.x,i)){g.x=-1;return g.bad('放不下，请换个位置')}
        transfer(value(),g.x,i);trace().push([g.x,i]);g.x=-1;
      };
      g.hint=()=>{
        const t=g.next(plan);
        if(!Array.isArray(t))return -99;
        return g.x<0?t[0]:g.x===t[0]?t[1]:g.x;
      };
      g.solved=()=>target?same(target,value()):value().every(a=>!a.length||a.length===4&&uniq(a).length===1);
      g.message=()=>pour?'倒到目标水量':tower?'照着目标图搬运圆盘':'每瓶装满一种颜色';
      g.note=()=>g.x<0?'先点来源，再点目标':pour?'倒到来源空或目标满':tower?'只能小盘叠在大盘上':'移到空瓶或同色顶层';
      g.status=()=>'已搬 '+trace().length+' 次';
      function disks(c,i,x,y,size,items){
        rect(c,x,y-size*3,10,size*6+18,'#bd7b53',ink);
        rect(c,x,y+size*.51,size*5.1,size*.58,'#cf8f5a',ink,5);
        for(const [p,t] of items.entries()){
          const w=size*(1.25+t*.49);
          rect(c,x,y-size*p,w,size*.9,light[(t+1)%8],ink,size*.3,1.6);
          if(size>14)text(c,x,y-size*p,t,size*.68);
        }
      }
      g.draw=c=>{
        if(tower){
          card(c,240,155,425,132,snow);
          text(c,240,107,'目标摆法',18);
        }
        for(const i of g.moves){
          const [x,y]=center(i),a=value()[i];
          if(tower){
            disks(c,i,x,194,11,target[i]);disks(c,i,x,439,26,a);
            if(i===g.x)star(c,x,244,16);
            continue;
          }
          if(pour)text(c,x,139,'目标 '+target[i],22);
          const w=pour?105:67,h=pour?222:167;
          rect(c,x,y,w,h,'#ffffffa9',g.x===i?'#e93346':ink,15,g.x===i?5:2);
          if(pour){
            text(c,x,190,'容量 '+cap[i],18);
            const fill=(h-14)*a/cap[i];
            if(a)rect(c,x,y+h/2-7-fill/2,w-12,fill,light[1],blue,8);
            for(let j=1;j<cap[i];j++){
              const q=y+h/2-7-(h-14)*j/cap[i];
              line(c,[x-w/2+5,q],[x-w/2+15,q],blue,1);
            }
            text(c,x,y,a,39,a===target[i]?jade:ink);
          }else{
            for(const [p,j] of a.entries()){
              const Y=y+58-p*39;
              rect(c,x,Y,w-12,36,light[j],ink,8,1.5);text(c,x,Y,String.fromCharCode(65+j),20);
            }
          }
        }
        text(c,240,521,pour?'三壶总量 '+sum(value())+' · 中间数字是现有水量':tower?'每次只取柱子顶端的一个圆盘':'每次只倒一层，字母相同才能堆放',18);
      };
      return;
    }
    if(k===30){
      const n=5+d,sign=L>30,target=list(n,i=>i+1);
      g.s=435/n;g.moves=list(n);g.at=i=>[240+(i-(n-1)/2)*g.s,299];
      g.hit=(x,y)=>abs(y-299)<81?g.moves.find(i=>abs(g.at(i)[0]-x)<=g.s/2):undefined;
      function flip(a,i){a.splice(0,i+1,...a.slice(0,i+1).reverse().map(t=>sign?-t:t))}
      const v=target.slice(),seen=new Set([v.join()]);
      for(let j=0;j<4+floor(L*.22);j++){
        const options=g.moves.filter(i=>{if(!sign&&!i)return false;const a=v.slice();flip(a,i);return !seen.has(a.join())});
        if(!options.length)break;
        const i=pick(options);flip(v,i);plan.unshift(i);seen.add(v.join());
      }
      g.data.v=v;g.play=i=>{if(i||sign){flip(value(),i);trace().push(i)}};
      g.hint=()=>g.next(plan);g.solved=()=>same(value(),target);
      g.status=()=>'翻面 '+trace().length+' 次';
      g.message=()=>'从小到大'+(sign?'，全部朝上':'');
      g.note=()=>'点中一块，连同左边全部一起翻转';
      g.draw=c=>{
        for(const i of g.moves){
          const [x,y]=g.at(i),v=value()[i];
          rect(c,x,147,g.s-7,48,snow,ink);text(c,x,147,i+1,21);
          rect(c,x,y,g.s-5,140,light[abs(v)-1],ink,14,2.5);
          text(c,x,y,abs(v),min(40,g.s*.65));
          if(sign)text(c,x,y+(v>0?-42:42),v>0?'▲':'▼',22,v>0?jade:red);
        }
        text(c,240,453,sign?'翻转也会改变每块彩带的朝向':'点第 3 块，会对调第 1 和第 3 块',20);
      };
      return;
    }
    if(k===31){
      const n=5+d,p=3+floor(d*.75);grid(g,n);
      const {ids,s,at}=g;
      const lake=v=>area(0,i=>adj(i,n).filter(j=>v[j]===v[0]));
      const change=(v,a)=>{const cells=lake(v);for(const i of cells)v[i]=a};
      const v=ids.map(()=>rand(p)),a=v.slice();g.data.v=v;
      while(lake(a).length<ids.length){
        const next=shuffle(list(p)).map(t=>{const b=a.slice();change(b,t);return [t,lake(b).length]}).sort((x,y)=>y[1]-x[1])[0][0];
        change(a,next);plan.push(next);
      }
      const limit=plan.length+(d<2?2:0);
      g.colors=light.slice(0,p);g.mode=-1;g.controls=list(p,i=>String.fromCharCode(65+i));
      g.cmd=i=>{
        if(trace().length>=limit)return g.bad('步数用完，请撤销几步');
        if(i!==value()[0]){change(value(),i);trace().push(i)}
      };
      g.play=i=>g.cmd(value()[i]);
      g.hint=()=>{const z=g.next(plan);return z===-99?z:-z-1};
      g.solved=()=>uniq(value()).length===1;
      g.message=()=>'从左上角扩张 · 剩 '+(limit-trace().length)+' 步';
      g.note=()=>'点色块吸收相邻同色区域';
      g.status=()=>'占领 '+lake(value()).length+'/'+ids.length;
      g.draw=c=>{
        blocks(c,g,i=>light[value()[i]]);
        const region=lake(value());
        for(const i of ids){
          const [x,y]=at(i);
          if(!i)g.api.face(c,0,x,y,s*.74);
          else text(c,x,y,String.fromCharCode(65+value()[i]),s*.39,region.includes(i)?ink:'#926760');
          if(region.includes(i))circle(c,x+s*.27,y+s*.28,3,jade);
        }
      };
      return;
    }
    if(k===32){
      const n=3+floor(d*.75);grid(g,n);
      const {ids,s,at}=g;
      g.moves=ids.filter(i=>i%n<n-1&&i<n*(n-1));
      g.at=i=>at(i).map(z=>z+s/2);
      g.hit=(x,y)=>g.moves.find(i=>{const [a,b]=g.at(i);return hypot(x-a,y-b)<s*.45});
      const spin=(a,i,q)=>{
        const b=[i,i+1,i+1+n,i+n],u=b.map(j=>a[j]);
        b.forEach((v,j)=>a[v]=u[(j+(q?1:3))%4]);
      };
      const v=ids.slice(),seen=new Set([v.join()]);
      for(let j=0;j<3+floor(L*.18);j++){
        const q=rand(2),i=shuffle(g.moves).find(t=>{const a=v.slice();spin(a,t,q);return !seen.has(a.join())});
        if(i===undefined)break;
        spin(v,i,q);plan.unshift([i,1-q]);seen.add(v.join());
      }
      g.data.v=v;g.controls=['顺时针 ↻','逆时针 ↺'];
      g.play=i=>{spin(value(),i,g.mode);trace().push([i,g.mode])};
      g.hint=()=>{const t=g.next(plan);return !Array.isArray(t)?-99:t[1]===g.mode?t[0]:-t[1]-1};
      g.solved=()=>same(value(),ids);g.status=()=>'归位 '+ids.filter(i=>value()[i]===i).length+'/'+ids.length;
      g.message=()=>'从 1 到 '+ids.length+' 依次排好';
      g.note=()=>'点交点转动四格，薄荷色已归位';
      g.draw=c=>{
        blocks(c,{...g,at},i=>value()[i]===i?light[3]:snow);
        for(const i of ids)text(c,...at(i),value()[i]+1,s*.4);
        for(const i of g.moves){circle(c,...g.at(i),s*.2,'#ffcf64',ink);text(c,...g.at(i),g.mode?'↺':'↻',s*.31)}
      };
      return;
    }
    const n=5+d;grid(g,n,n,.55);
    const {ids,s,at}=g,up=rand(2),start=n*(up?n-1-rand(2):rand(2)),gems=[];
    let p=start,dir=1;
    const solution=zeros(ids.length);
    // A non-self-intersecting beam supplies both mirror placements and
    // ordered star clues. Remaining empty cells may support other solutions.
    const way=[p],turn=(u,t)=>t===1?u===1?-n:u===-1?n:u===n?-1:1:u===1?n:u===-1?-n:u===n?1:-1;
    const vertical=up?-n:n;
    const verticalLimit=up?row(start,n):n-1-row(start,n);
    const cuts=2+d;
    for(let j=0;j<cuts;j++){
      const travel=dir===1?n-1-p%n:verticalLimit-abs(row(p,n)-row(start,n));
      const reserve=floor((cuts-j-1)/2);
      const steps=1+rand(max(1,travel-reserve));
      for(let h=0;h<steps;h++){p+=dir;way.push(p)}
      solution[p]=up?1:2;dir=turn(dir,solution[p]);
    }
    while(adj(p,n).includes(p+dir)){p+=dir;way.push(p)}
    const exit=p,final=dir;
    const eligible=way.filter(i=>!solution[i]);
    gems.push(...shuffle(eligible).slice(0,2+d).sort((a,b)=>way.indexOf(a)-way.indexOf(b)));
    const blocksSet=new Set(shuffle(ids.filter(i=>!way.includes(i))).slice(0,n+d));
    const limit=cuts;
    g.data.v=zeros(n*n);
    const offset=(i,d)=>{const [x,y]=at(i);return [x+(abs(d)===1?d*s*.8:0),y+(abs(d)===n?Math.sign(d)*s*.8:0)]};
    function ray(){
      let i=start,d=1,j=0;
      const path=[offset(i,-1)],seen=new Set();
      while(!seen.has(i+','+d)){
        seen.add(i+','+d);path.push(at(i));if(blocksSet.has(i))break;
        if(i===gems[j])j++;
        if(value()[i])d=turn(d,value()[i]);
        if(!adj(i,n).includes(i+d)){path.push(offset(i,d));return {path,j,ok:i===exit&&d===final&&j===gems.length}}
        i+=d;
      }
      return {path,j,ok:false};
    }
    g.play=i=>{if(!blocksSet.has(i))value()[i]=(value()[i]+1)%3};
    g.hint=()=>solution.findIndex((t,j)=>t!==value()[j]);
    g.solved=()=>value().filter(Boolean).length<=limit&&ray().ok;
    g.message=()=>'按顺序照亮星星，再射向出口';
    g.note=()=>value().filter(Boolean).length>limit?'镜子太多了，拆掉几面':'入口在左边 · 点格子切换两种镜子';
    g.status=()=>'镜子 '+value().filter(Boolean).length+'/'+limit;
    g.draw=c=>{
      blocks(c,g,i=>blocksSet.has(i)?'#5d516d':snow);
      const {path,j}=ray();
      for(let t=1;t<path.length;t++)line(c,path[t-1],path[t],'#f26662',5);
      for(const i of ids)if(value()[i]){
        const [x,y]=at(i),r=s*.37,u=value()[i]===1?-r:r;
        line(c,[x-r,y-u],[x+r,y+u],blue,6);
      }
      gems.forEach((i,z)=>{star(c,...at(i),s*.36,z<j?'#ffcf46':'#fff');text(c,...at(i),z+1,s*.33)});
      text(c,...offset(start,-1),'▶',24,red);text(c,...offset(exit,final),'出',20,jade);
    };
  }


  book.forEach(([id,title,genre,help,hint],k)=>{
    window.addParkGame(id,title,'解谜',genre,help,hint,true,[
      [genre+'一二','时光橡皮','点撤销还原上一步，重新尝试。'],
      [genre+'布布','星光指引','提示会标出一条参考解法的下一步，需要时先撤销。']
    ]);
    window.register(id,api=>run(k,api));
  });
})();
