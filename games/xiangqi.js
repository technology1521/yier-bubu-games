(() => {
  'use strict';
  // Positive pieces are red. Squares and moves always use the red player's view.
  const KING=1, GUARD=2, ELEPHANT=3, HORSE=4, ROOK=5, CANNON=6, PAWN=7;
  const names=[' 帅仕相马车炮兵',' 将士象马车炮卒'];
  const {floor,abs,min,max,round,sin}=Math;
  const row=i=>floor(i/9), col=i=>i%9, from=m=>floor(m/90), to=m=>m%90;
  const square=(x,y)=>x>=0&&x<9&&y>=0&&y<10?y*9+x:-1;
  const palace=(x,y,side)=>x>=3&&x<=5&&(side>0?y>=7:y<=2);
  const across=(y,side)=>side>0?y<=4:y>=5;
  const axes=[[0,-1],[1,0],[0,1],[-1,0]], diagonals=[[-1,-1],[-1,1],[1,1],[1,-1]];
  const rays=[], leaps=[], attacks=[];
  for(let i=0;i<90;i++){
    rays[i]=axes.map(([dx,dy])=>{
      const ray=[];
      for(let x=col(i)+dx,y=row(i)+dy;square(x,y)>=0;x+=dx,y+=dy)ray.push(square(x,y));
      return ray;
    });
    leaps[i]=[];attacks[i]=[];
  }
  for(let i=0;i<90;i++)for(const [dx,dy] of axes)for(const sign of [-1,1]){
    const target=square(col(i)+2*dx+dy*sign,row(i)+2*dy+dx*sign);
    if(target<0)continue;
    const leg=i+dy*9+dx;
    leaps[i].push([target,leg]);attacks[target].push([i,leg]);
  }

  // Advisors and elephants cannot reach the opposite palace. Check the four
  // files/ranks for soldiers, chariots, the flying general and screened cannons.
  function threatened(board,side,king=board.indexOf(side*KING)){
    for(const [i,leg] of attacks[king])if(board[i]===-side*HORSE&&!board[leg])return true;
    for(let d=0;d<4;d++){
      let screen=false;
      for(const i of rays[king][d]){
        if(!board[i])continue;
        const enemy=-side*board[i];
        if(screen){
          if(enemy===CANNON)return true;
          break;
        }
        if(enemy===ROOK||(enemy===KING&&d%2===0))return true;
        if(enemy===PAWN&&(i===king-9*side||abs(i-king)===1))return true;
        screen=true;
      }
    }
    return false;
  }

  function legal(board,side,firstOnly=false){
    const moves=[],king=board.indexOf(side*KING);
    function add(i,j){
      if(j<0||board[j]*side>0||abs(board[j])===KING)return;
      const taken=board[j];
      board[j]=board[i];board[i]=0;
      if(!threatened(board,side,i===king?j:king))moves.push(i*90+j);
      board[i]=board[j];board[j]=taken;
    }
    for(let i=0;i<90;i++){
      const piece=side*board[i];
      if(piece<=0)continue;
      const x=col(i),y=row(i);
      if(piece===ROOK||piece===CANNON){
        for(const ray of rays[i]){
          let screen=false;
          for(const j of ray){
            if(!board[j]){
              if(!screen)add(i,j);
            }else if(piece===CANNON&&!screen)screen=true;
            else{add(i,j);break;}
          }
        }
      }else if(piece===HORSE){
        for(const [j,leg] of leaps[i])if(!board[leg])add(i,j);
      }else if(piece===ELEPHANT){
        for(const [dx,dy] of diagonals){
          if(!across(y+2*dy,side)&&!board[i+dx+9*dy])add(i,square(x+2*dx,y+2*dy));
        }
      }else if(piece===PAWN){
        add(i,square(x,y-side));
        if(across(y,side)){add(i,square(x-1,y));add(i,square(x+1,y));}
      }else{
        for(const [dx,dy] of piece===KING?axes:diagonals){
          if(palace(x+dx,y+dy,side))add(i,square(x+dx,y+dy));
        }
      }
      if(firstOnly&&moves.length)break;
    }
    return moves;
  }

  function standard(){
    const board=new Int8Array(90);
    const back=[ROOK,HORSE,ELEPHANT,GUARD,KING,GUARD,ELEPHANT,HORSE,ROOK];
    for(let x=0;x<9;x++){
      board[x]=-back[x];board[81+x]=back[x];
      if(x%2===0){board[27+x]=-PAWN;board[54+x]=PAWN;}
      if(x===1||x===7){board[18+x]=-CANNON;board[63+x]=CANNON;}
    }
    return board;
  }
  const positionKey=(board,side)=>String.fromCharCode(side,...board);
  function start(board){
    return {board,side:1,moves:[],keys:[positionKey(board,1)],quiet:0,result:0,
      check:threatened(board,1),options:legal(board,1)};
  }
  function advance(g,m){
    if(g.result||!g.options.includes(m))return false;
    const {board}=g,i=from(m),j=to(m);
    g.quiet=board[j]?0:g.quiet+1;
    board[j]=board[i];board[i]=0;
    g.moves.push(m);g.side=-g.side;
    g.check=threatened(board,g.side);
    g.options=legal(board,g.side);
    const key=positionKey(board,g.side);
    g.keys.push(key);
    if(!g.options.length)g.result=g.side===1?2:1;
    else if(g.quiet>=120||!board.some(p=>abs(p)>=HORSE)||g.keys.filter(k=>k===key).length>=3)g.result=3;
    return true;
  }
  function outcome(moves){
    if(!Array.isArray(moves))return -1;
    const game=start(standard());
    for(const m of moves)if(!advance(game,m))return -1;
    return game.result;
  }
  window.ParkXiangqi={outcome};

  // The first ten diagrams are one-move finishes. Then the player must first
  // take away a flight square or bring the second attacker into play.
  // Entries give the two kings, one red rook and then square/piece pairs.
  const lessons=[
    [4,84,9,52,ROOK],[3,85,17,37,ROOK],
    [4,86,16,29,ROOK,2,-ELEPHANT],[4,84,17,37,CANNON,2,PAWN],
    [3,85,9,27,HORSE],[3,85,9,11,PAWN],
    [4,84,9,51,ROOK,2,-ROOK],[5,85,9,34,HORSE],
    [4,86,9,60,ROOK,7,-HORSE],[4,86,9,43,CANNON,6,PAWN,27,-PAWN],
    [5,84,30,33,ROOK],[4,86,19,54,ROOK],[4,84,35,28,ROOK],
    [4,86,20,52,ROOK,27,-PAWN,35,-PAWN],[3,86,19,23,ROOK,27,-PAWN,35,-PAWN],
    [5,84,27,46,HORSE],[3,86,42,18,HORSE,27,-PAWN,35,-PAWN],
    [5,84,16,13,HORSE],[3,86,34,19,PAWN],[4,86,33,21,PAWN,27,-PAWN,35,-PAWN]
  ];
  function lesson([general,marshal,rook,...pieces]){
    const board=new Int8Array(90);
    board[general]=-KING;board[marshal]=KING;board[rook]=ROOK;
    for(let i=0;i<pieces.length;i+=2)board[pieces[i]]=pieces[i+1];
    return board;
  }

  // Develop one or two pieces on each side. Every pair of moves preserves
  // red to move, and the late levels include fully staffed openings.
  const lines=[[64,67],[70,67],[82,65],[88,69],[56,47],[60,51],[58,49],[83,67],[87,67],[64,65]];
  function opening(level){
    if(level<=20)return lesson(lessons[level-1]);
    const board=standard();
    if(level===100)return board;
    const band=floor((level-21)/10),index=(level-21)%10;
    const missing=[
      [0,1,2,3,5,6,7,8,19,25,27,35],
      [0,1,2,6,7,8,19,25,27,35],
      [0,1,7,8,19,25],
      [0,7,19],
      [0],
      [25],
      [],[]
    ][band];
    if(band<3)for(const i of [0,3,5,27,35].slice(band))board[89-i]=0;
    for(const i of missing)board[i]=0;
    const [i,j]=lines[index], [p,q]=lines[(index*3+band)%10];
    board[j]=board[i];board[i]=0;
    if(board[89-p]){board[89-q]=board[89-p];board[89-p]=0;}
    else{board[40]=board[31];board[31]=0;}
    return board;
  }

  const material=[0,10000,120,124,294,640,328,65];
  function value(piece,i){
    const kind=abs(piece),advance=piece>0?9-row(i):row(i),center=4-abs(col(i)-4);
    let points=material[kind];
    if(kind===PAWN)points+=advance>=5?59+center*8-(advance===9?30:0):advance*4;
    if(kind===HORSE||kind===ROOK||kind===CANNON)points+=min(advance,7)*3+center*4;
    if(kind===KING)points-=advance*12;
    return points;
  }

  // Iterative deepening keeps the last complete search on a slower phone.
  // Search the previous best move first, then high-value captures.
  function choose(g,level,hint=false){
    const {board,side}=g, strength=hint?max(72,level):level;
    const depth=strength<21?1:strength<51?2:strength<81?3:4;
    const budget=800+strength*strength, deadline=performance.now()+50;
    let nodes=0,stop=false,best=g.options[0],candidate=best;
    function search(player,left,alpha,beta,score,ply){
      if((++nodes&127)===0&&(nodes>budget||performance.now()>deadline)){stop=true;return 0;}
      if(!left){
        const check=threatened(board,player);
        if((check||ply===1)&&!legal(board,player,true).length)return -50000+ply+(check?0:1);
        return score-(check?36:0);
      }
      const list=ply?legal(board,player):g.options.slice();
      if(!list.length)return -50000+ply;
      const priority=m=>!ply&&m===best?1e6:material[abs(board[to(m)])]*16-material[abs(board[from(m)])];
      list.sort((a,b)=>priority(b)-priority(a));
      let high=-Infinity;
      for(const m of list){
        const i=from(m),j=to(m),moving=board[i],taken=board[j];
        const gain=value(moving,j)-value(moving,i)+value(taken,j);
        board[j]=moving;board[i]=0;
        let points=-search(-player,left-1,-beta,-alpha,-score-gain,ply+1);
        if(!ply&&!taken&&g.keys.includes(positionKey(board,-player)))points-=60;
        board[i]=moving;board[j]=taken;
        if(stop)return 0;
        if(points>high){high=points;if(!ply)candidate=m;}
        alpha=max(alpha,points);if(alpha>=beta)break;
      }
      return high;
    }
    for(let i=1;i<=depth;i++){
      const score=search(side,i,-Infinity,Infinity,0,0);
      if(stop)break;
      best=candidate;if(score>49000)break;
    }
    return best;
  }

  const ink='#513734', ivory='#fff9e6', red='#b82e2f', black='#303447', green='#157865';
  const X=i=>40+50*col(i),Y=i=>102+48*row(i);
  function disk(c,x,y,r,fill,edge,width=2){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke();}
  }
  function card(c,x,y,w,h,r,fill,edge=ink){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(edge){c.lineWidth=2.4;c.strokeStyle=edge;c.stroke();}
  }
  function line(c,a,b,x,y,color='#996135',width=1.55){
    c.beginPath();c.moveTo(a,b);c.lineTo(x,y);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function label(c,str,x,y,size,color=ink,limit=310){
    c.fillStyle=color;c.font='bold '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y+1,limit);
  }
  function boardArt(c){
    c.fillStyle='#73bea1';c.fillRect(0,0,480,640);
    for(let y=0;y<660;y+=36)for(let x=y%72?0:18;x<500;x+=36)disk(c,x,y,4,'#fff4bd55');
    card(c,8,76,464,490,19,'#996141');
    card(c,8,74,464,487,19,'#e4a268');
    card(c,15,80,450,475,14,'#ffe2a5','#fff3cf');
    for(let i=0;i<24;i++)line(c,20,96+i*19,460,96+i*19+sin(i)*6,'#c87d3e1f',2);
    c.fillStyle='#ffedbe';c.fillRect(40,294,400,48);
    for(let i=0;i<=9;i++)line(c,40,102+48*i,440,102+48*i);
    for(let i=0;i<=8;i++){
      const x=40+50*i;
      line(c,x,102,x,294);line(c,x,342,x,534);
      if(!i||i===8)line(c,x,294,x,342);
    }
    for(const y of [102,438]){
      line(c,190,y,290,y+96);line(c,190,y+96,290,y);
    }
    for(const i of [19,25,27,29,31,33,35,54,56,58,60,62,64,70]){
      for(const [dx,dy] of diagonals){
        if(col(i)+dx<0||col(i)+dx>8)continue;
        const x=X(i)+dx*4,y=Y(i)+dy*4;
        line(c,x,y,x+dx*6,y);line(c,x,y,x,y+dy*6);
      }
    }
    label(c,'楚  河',133,318,22,'#996139');label(c,'汉  界',347,318,22,'#996139');
    for(const x of [225,245,235,255])line(c,x-6,x<240?315:321,x+6,x<240?315:321,'#d7a560',2);
  }
  function stone(c,api,piece,x,y){
    const dark=piece<0,color=dark?black:red;
    disk(c,x,y+2.6,21.4,'#965b39aa');
    disk(c,x,y,21.4,dark?'#3d4456':'#e95846',dark?'#262330':'#9a2928',1.6);
    disk(c,x,y,18.3,dark?'#ffefd4':'#fff8dd','#ffcf88',1.2);
    label(c,names[+dark][abs(piece)],x-.8,y-.6,24,color);
    disk(c,x+14,y+13,8.8,dark?'#ffdcac':'#ffd0c7',color,1.2);
    api.face(c,+dark,x+14,y+13,17);
  }
  const tips=['','将帅在九宫内横走或直走一步','士在九宫内斜走一步','相走田，不能过河或塞象眼',
    '马走日，注意别被蹩住马腿','车走直线，不能越过棋子','炮走直线，隔一个棋子才能吃子','兵向前一步，过河后也能横走'];
  const stages=['一步取胜','两步妙手','优势残局','兵线推进','车马配合','攻守兼备','让车对弈','让炮对弈','布局挑战','全局决胜'];

  window.addParkGame('xiangqi','中国象棋','策略','楚河汉界',
    '一二执红先走，布布执黑。点己方棋子，再点绿点移动或金圈吃子。被将军时必须解围，将帅不能照面。让对手无棋可走就赢了。同一局面出现三次、双方只剩将帅士象或连续 60 回合不吃子为和棋。单人可随时切换标准开局，好友从标准开局轮流走。',
    '点己方棋子，再点绿点走棋或金圈吃子。让对方无棋可走就赢了。',false,
    [['红帅一二','妙手提示','单人对局点提示，一二会选中棋子并标出建议落点。'],
     ['黑将布布','悔棋一轮','单人对局点悔棋，退回上一次走子前。']]);
  window.register('xiangqi',api=>{
    const duel=api.duel,level=min(100,max(1,api.level||1)),tier=floor((level-1)/10);
    const full=()=>duel||standardMode||level===100;
    const create=()=>start(full()?standard():opening(level));
    const localSide=()=>duel&&duel.color===2?-1:1;
    const view=i=>localSide()===1?i:89-i;
    let standardMode=false,game=create(),other=null,roundId=duel?.round;
    let hints=7-floor(tier/2),undos=5-floor(tier/3),usedHint=-1;
    let selected=-1,target=-1,wait=0,t=0,lastHud='',done=false,notice='',until=0;
    function message(str){notice=str;until=t+1.6;}
    function clearSelection(){selected=target=-1;until=0;}
    function play(m,silent=false){
      const capture=game.board[to(m)];
      if(!advance(game,m))return;
      clearSelection();usedHint=-1;
      if(!silent)api.sound(game.check?'good':capture?'hit':'tap');
      if(!duel)wait=game.result?.95:game.side===-1?.5:0;
    }
    function sync(){
      if(!duel)return;
      const {moves,round}=duel;
      const reset=round!==roundId||game.moves.some((m,i)=>m!==moves[i]);
      if(reset){game=create();roundId=round;clearSelection();}
      const silent=reset||moves.length!==game.moves.length+1;
      for(let i=game.moves.length;i<moves.length;i++)play(moves[i],silent);
    }
    function status(){
      if(game.result)return ['','红方胜','黑方胜','和棋'][game.result];
      if(duel&&!duel.connected)return '等待好友';
      if(game.side===localSide())return game.check?'请解将':'轮到你';
      return duel?'好友回合':'布布思考中';
    }
    function stats(){
      const mode=duel?'好友对战':full()?'标准开局':stages[tier];
      const n='第 '+(floor(game.moves.length/2)+1)+' 回合',state=status();
      const key=mode+n+state;
      if(key!==lastHud){api.hud(mode,n,state);lastHud=key;}
    }
    function button(x){
      if(x<158){
        if(game.side!==1)return;
        if(usedHint<0){
          if(!hints){message('这局的提示已用完');return;}
          usedHint=choose(game,level,true);hints--;
        }
        selected=from(usedHint);target=to(usedHint);until=0;
      }else if(x<322){
        if(!game.moves.length||!undos){message(undos?'先走一步棋吧':'这局的悔棋已用完');return;}
        const previous=game.moves.slice(0,game.side===1?-2:-1);
        game=create();for(const m of previous)advance(game,m);
        clearSelection();usedHint=-1;wait=0;undos--;message('已回到你上一步走棋前');
      }else{
        if(level===100)return;
        standardMode=!standardMode;
        [game,other]=[other||create(),game];
        clearSelection();usedHint=-1;wait=game.side===-1?.5:0;
      }
      api.sound('tap');
    }
    function down(x,y){
      sync();
      if(game.result||done)return;
      if(!duel&&y>=572&&y<=633){button(x);stats();return;}
      if(game.side!==localSide()||(duel&&!duel.connected))return;
      const i=square(round((x-40)/50),round((y-102)/48));
      if(i<0)return;
      const j=view(i);
      if(game.board[j]*game.side>0){
        const previous=selected;
        clearSelection();
        if(previous!==j){
          selected=j;api.sound('tap');
          if(!game.options.some(m=>from(m)===j))message(game.check?'这枚棋不能解将':'这枚棋暂时走不了');
        }
      }else if(selected>=0){
        const m=selected*90+j;
        if(!game.options.includes(m)){message(game.check?'这一步不能解将':'请点绿点或金圈里的棋子');return;}
        if(duel){clearSelection();duel.play(m);sync();}
        else play(m);
      }else message('请先点一枚自己的棋子');
      stats();
    }
    function update(dt){
      if(done)return;
      t+=dt;sync();
      if(!duel&&wait>0&&(wait-=dt)<=0){
        if(game.result){
          done=true;
          const won=game.result===1,n=game.moves.length;
          const msg=game.result===3?'本局和棋，再来试试新的走法。':
            (game.check?'将死！':'困毙！')+(won?'一二和你赢下了这盘棋。':'布布赢了，记得给帅留条退路。');
          api.end(won?max(500,1200+level*12-n*4+hints*25+undos*35):game.result===3?300:min(250,n*3),won,msg);
        }else play(choose(game,level));
      }
      stats();
    }
    function draw(c){
      sync();
      c.save();c.lineCap=c.lineJoin='round';
      boardArt(c);
      card(c,55,7,370,60,22,ivory);
      for(const k of [0,1]){
        const x=k?438:42;
        disk(c,x,37,34,k?'#daecdf':'#ffcec4',ink);
        api.pet(c,k?'mint':'peach',x,38,60,game.result===k+1?'happy':'idle',t);
      }
      const title=game.result?status():duel?duel.status:game.side<0?'布布思考中…':'轮到你走红棋';
      const caption=until>t?notice:target>=0?'点闪烁的金星，试试这一步':game.check?'将军！请先保护自己的将帅':
        selected>=0?tips[abs(game.board[selected])]:!full()&&level<=20&&!game.moves.length?
        (level<=10?'一步取胜':'两步妙手')+' · 点红棋，看看能走到哪儿':'点己方棋子，绿点走棋，金圈吃子';
      label(c,title,240,25,20,game.side===1?red:black);
      label(c,caption,240,50,15,ink);
      const last=game.moves.at(-1),pulse=sin(t*6);
      if(last!==undefined){
        const a=view(from(last)),b=view(to(last));
        disk(c,X(a),Y(a),7,'#fff4cd',green);
        disk(c,X(b),Y(b),23.5,'#92edbb',green,2.4);
      }
      for(let i=0;i<90;i++){
        const piece=game.board[i];
        if(!piece)continue;
        const x=X(view(i)),y=Y(view(i));
        if(i===selected||game.check&&piece===game.side*KING)
          disk(c,x,y,23.5,i===selected?'#ffffa4':'#ff978a',i===selected?green:red,3.6+pulse);
        stone(c,api,piece,x,y);
      }
      if(selected>=0)for(const m of game.options){
        if(from(m)!==selected)continue;
        const i=to(m),x=X(view(i)),y=Y(view(i));
        if(game.board[i])disk(c,x,y,23,null,'#ffad12',4);
        else disk(c,x,y,8,green,'#fffee4',2);
        if(i===target){
          const r=15+pulse*2;
          c.beginPath();
          for(let j=0;j<10;j++){
            const a=Math.PI*j/5,s=j%2?r*.5:r;
            c.lineTo(x+Math.sin(a)*s,y-Math.cos(a)*s);
          }
          c.closePath();c.fillStyle='#ffda4f';c.fill();c.lineWidth=2;c.strokeStyle='#a34c18';c.stroke();
        }
      }
      if(duel){
        for(const k of [0,1]){
          const x=k?356:124,active=!game.result&&game.side===(k?-1:1);
          card(c,x-108,575,216,53,18,active?'#ffdc79':ivory);
          api.face(c,k,x-72,601,38);
          label(c,(duel.color===k+1?'你':'好友')+(k?' · 黑方':' · 红方'),x+18,601,20,k?black:red);
        }
      }else{
        const labels=['提示 × '+hints,'悔棋 × '+undos,level===100?'标准对局':standardMode?'返回闯关':other?'继续全局':'标准开局'];
        const colors=[game.side===1&&(hints||usedHint>=0)?'#ffdf74':ivory,game.moves.length&&undos?'#abebc6':ivory,'#ffd0bd'];
        for(let i=0;i<3;i++){
          const x=86+i*154;
          card(c,x-71,578,142,52,18,'#457863',null);
          card(c,x-71,574,142,52,18,colors[i]);
          label(c,labels[i],x,600,18);
        }
      }
      c.restore();
    }
    sync();stats();
    return {update,draw,down};
  });
})();
