(() => {
  'use strict';
  const size=11, count=size*size, WIN=1e7, MATE=1e6;
  // Each axis is a base-3 number for the eight neighbours within four steps.
  // The centre is always the proposed stone. Off-board cells count as blockers.
  const rays=Array.from({length:count},()=>[]);
  const border=new Int32Array(count*4), centre=new Int16Array(count);
  const dirs=[[1,0],[0,1],[1,1],[1,-1]];
  for(let i=0;i<count;i++){
    const x=i%size,y=Math.floor(i/size);
    centre[i]=50-(x-5)**2-(y-5)**2;
    dirs.forEach(([dx,dy],axis)=>{
      let weight=1;
      for(let d=-4;d<=4;d++)if(d){
        const a=x+dx*d,b=y+dy*d,slot=i*4+axis;
        if(a<0||a>=size||b<0||b>=size)border[slot]+=2*weight;
        else rays[a+size*b].push([slot,weight]);
        weight*=3;
      }
    });
  }
  // Look at every five containing the move, including broken lines. Two
  // windows sharing the same winning cell are a single threat.
  function classify(code){
    const a=[];
    for(let j=0;j<9;j++){
      if(j===4)a.push(1);
      else {a.push(code%3);code=Math.floor(code/3);}
    }
    let wins=0,three=false,live=false,two=0;
    for(let j=0;j<=4;j++){
      let stones=0,spaces=0;
      for(let k=j;k<j+5;k++){
        if(a[k]===2){stones=-1;break;}
        if(a[k])stones++;else spaces|=1<<k;
      }
      if(stones===5)return 7;
      if(stones===4)wins|=spaces;
      if(stones===3)three=true;
      if(stones===2)two++;
      // A free three can make a straight four with both endpoints open.
      if(j<4&&stones===3&&!a[j]&&!a[j+5])live=true;
    }
    if(wins)return wins&(wins-1)?6:5;
    return live?4:three?3:two>1?2:two?1:0;
  }
  const patterns=Uint8Array.from({length:6561},(_,code)=>classify(code));
  const weights=[0,9,45,195,1750,8500,90000,WIN];
  function position(board){
    const lines=[null,border.slice(),border.slice()];
    function change(i,side,delta){
      const own=lines[side],other=lines[3-side],adj=rays[i];
      for(let k=0;k<adj.length;k++){
        const [slot,w]=adj[k];
        own[slot]+=delta*w;
        other[slot]+=delta*2*w;
      }
    }
    for(let i=0;i<count;i++)if(board[i])change(i,board[i],1);
    function rate(i,side){
      const v=lines[side];
      let score=0,fours=0,threes=0;
      for(let j=i*4;j<i*4+4;j++){
        const rank=patterns[v[j]];
        score+=weights[rank];
        if(rank===5)fours++;
        if(rank===4)threes++;
      }
      if(fours>1)return Math.max(score,90000);
      if(fours&&threes)score+=32000;
      if(threes>1)score+=15000;
      return score;
    }
    return {change,rate};
  }
  function settings(level){
    const stage=Math.floor((level-1)/20);
    return {
      title:['入门','进阶','挑战','高手','专家','大师'][stage],
      hints:[3,3,2,1,1,0][stage],undos:[2,2,2,1,0,0][stage],
      depth:[1,2,3,4,5,6][stage],
      width:[3,5,6,7,8,9][stage]+Number(level%20>10||level%20===0),
      stage
    };
  }

  // Legal opening pairs in move order (black first). Each position has a
  // tested winning continuation against its own level, with no help used.
  const starts=[
    // 1–20
    [], [38,26], [72,62], [70,50],
    [59,83], [70,83], [50,49], [49,29],
    [60,47], [38,25], [72,71], [82,80],
    [58,56], [48,47], [58,38], [59,71],
    [38,62], [50,73], [70,46,79,59], [49,48,26,69],
    // 21–40
    [49,36,56,47], [70,72,58,80], [38,49,71,95], [60,70,94,69],
    [82,83,71,104], [62,41,52,42], [49,28,39,71], [59,83,80,71],
    [49,48,71,36], [59,57,34,81], [70,90,72,73], [61,85,40,28],
    [60,62,59,64], [38,58,36,40], [70,93,84,103], [70,58,60,46],
    [48,46,60,80,102,70], [59,68,70,57,67,71], [38,18,61,62,52,58], [38,60,83,92,40,52],
    // 41–60
    [62,49,36,58,52,29], [62,73,93,84,75,91], [62,61,41,64,74,51], [59,37,69,83,26,73],
    [49,71,95,29,59,80], [58,67,45,90,69,102], [82,61,94,92,48,104], [50,27,70,58,67,90],
    [82,70,93,59,105,104], [60,81,80,69,56,83], [70,71,73,63,84,51], [72,71,48,52,26,42],
    [71,94,70,72,104,90], [59,35,60,73,96,40], [62,73,84,85,82,80,94,50], [38,40,60,49,37,51,62,71],
    [59,38,39,61,52,85,30,64], [49,29,30,62,17,71,26,69], [48,72,36,27,57,68,82,63], [50,71,91,48,49,73,59,27],
    // 61–80
    [71,94,84,58,67,78,103,60], [71,50,59,41,80,52,103,73], [62,83,96,103,94,74,50,42], [48,71,28,92,61,26,81,15],
    [70,59,92,104,47,35,67,71], [70,94,92,106,93,91,95,60], [50,61,52,37,71,29,91,60], [49,25,50,62,63,45,16,39],
    [70,69,93,91,106,82,80,58], [60,59,39,37,18,14,70,16], [58,71,93,68,91,48,39,40], [58,56,69,78,68,79,35,25],
    [50,51,39,18,62,17,75,30,49,61], [82,70,83,59,63,102,37,52,75,64], [82,62,106,102,86,71,51,30,91,38], [58,71,57,94,70,103,106,48,39,105],
    [49,37,40,16,27,36,29,47,24,18], [62,42,75,85,106,52,64,28,16,83], [70,81,102,57,91,59,47,72,27,92], [61,40,17,70,48,35,47,84,56,28],
    // 81–100
    [38,36,35,40,37,60,73,51,57,15], [70,72,62,84,61,74,39,49,86,30], [38,28,48,68,78,24,47,37,70,17], [60,70,62,72,50,42,41,95,84,36],
    [71,48,73,47,35,91,62,95,45,24], [62,61,74,52,64,50,59,86,106,70], [70,50,83,103,49,68,27,84,14,106], [58,49,47,73,51,80,56,57,27,35],
    [50,30,52,29,26,74,86,15,39,16], [71,93,82,84,102,72,59,91,52,63], [72,92,62,39,74,26,36,16,91,84,56,85], [62,39,52,75,48,42,69,96,18,83,30,16],
    [60,61,50,73,96,58,47,38,37,53,62,42], [72,52,48,29,41,73,69,36,92,85,24,103], [61,41,48,51,81,104,63,85,25,69,90,47], [38,17,27,49,70,81,47,79,40,56,91,53],
    [50,29,37,73,14,83,104,64,28,102,57,82], [49,59,79,69,62,50,71,29,40,47,86,94], [82,70,69,50,57,84,96,64,41,51,37,83], [62,53,71,29,64,83,42,70,104,51,38,59],
    // 101–120
    [59,69,93,90,35,95,96,84,14,70,103,83], [72,62,85,52,41,29,105,17,40,38,25,18], [62,75,71,58,48,94,68,27,52,95,78,81], [48,61,74,68,27,35,62,73,91,64,71,53],
    [48,25,46,61,36,57,40,52,35,39,68,16], [50,28,49,48,40,41,18,36,45,61,15,34], [71,81,60,94,85,49,26,50,39,28,46,62], [58,38,61,34,84,94,93,96,40,69,95,16],
    [61,51,72,30,81,48,41,26,46,16,70,93,57,42], [62,49,60,82,52,80,36,47,53,30,16,61,70,102], [58,59,36,38,60,15,28,56,61,49,81,93,35,52], [49,29,26,70,90,15,68,60,103,82,37,52,62,92],
    [70,81,58,48,24,72,80,105,79,106,45,39,49,67], [58,56,80,103,59,50,51,39,38,48,64,16,74,62], [50,52,72,92,74,71,42,48,82,29,102,18,78,91], [49,60,25,45,26,73,47,84,85,81,93,79,92,91],
    [82,92,104,102,72,81,80,49,47,27,17,56,29,68], [48,25,49,59,70,81,102,14,92,38,79,80,40,73], [71,92,50,81,74,69,80,78,95,104,103,60,58,86], [62,71,61,75,93,41,72,86,30,38,80,36,27,18]
  ];
  const opening=level=>starts[level-1].slice();

  function choose(board,side,level){
    const {change,rate}=position(board);
    const {stage,depth,width}=settings(level);
    const defense=[.40,.75,.88,.94,.98,1][stage];
    const initiative=1.08;
    // Rank immediate wins and forced replies before trimming quiet branches.
    function candidates(color,limit){
      const top=[];
      let forced=-1,losses=0,attack=0,threat=0,finisher=-1;
      for(let i=0;i<count;i++)if(!board[i]){
        const a=rate(i,color);
        if(a>=WIN)return {win:i};
        const b=rate(i,3-color);
        if(b>=WIN){forced=i;losses++;continue;}
        if(a>=90000)finisher=i;
        if(a>attack)attack=a;
        if(b>threat)threat=b;
        const v=a+defense*b+centre[i]*.8;
        if(top.length===limit&&v<=top[limit-1].value)continue;
        let j=top.length;
        while(j&&v>top[j-1].value)j--;
        top.splice(j,0,{i,value:v});
        if(top.length>limit)top.pop();
      }
      if(forced>=0)return {forced,losses};
      if(finisher>=0)return {finisher};
      return {top,score:attack*initiative-threat*.83};
    }
    function play(i,color){
      board[i]=color;change(i,color,1);
    }
    function undo(i,color){
      board[i]=0;change(i,color,-1);
    }
    const root=candidates(side,width);
    if(root.win!==undefined)return root.win;
    if(root.forced!==undefined)return root.forced;
    if(root.finisher!==undefined)return root.finisher;
    if(!root.top.length)return -1;
    if(!stage){
      // A novice follows its own lines, gradually considering more defence.
      let best=-Infinity,pick;
      for(const {i} of root.top){
        const a=rate(i,side),b=rate(i,3-side);
        const jitter=((i*31+level*13)%23)*(21-level)*1.6;
        const value=Math.min(a,8500)+Math.min(b,9000)*(.15+level*.027)+centre[i]+jitter;
        if(value>best){best=value;pick=i;}
      }
      return pick;
    }
    // Negamax with alpha-beta pruning. Follow forced blocks past the horizon.
    // Cap work by visited positions so the same game replays on slow devices.
    let nodes=0;
    const budget=[0,100,310,770,1550,2900][stage]+((level-1)%20)*stage*8;
    function search(color,ply,alpha,beta){
      nodes++;
      const p=candidates(color,Math.max(3,width-ply));
      if(p.win!==undefined)return MATE-ply;
      if(p.losses>1)return -MATE+ply+1;
      if(p.finisher!==undefined)return MATE-ply-2;
      if(p.forced!==undefined){
        if(ply>=depth+stage+1||nodes>=budget)return -6000;
        play(p.forced,color);
        const value=-search(3-color,ply+1,-beta,-alpha);
        undo(p.forced,color);
        return value;
      }
      if(!p.top.length)return 0;
      if(ply>=depth||nodes>=budget)return p.score;
      let value=-Infinity;
      for(const {i} of p.top){
        play(i,color);
        const score=-search(3-color,ply+1,-beta,-alpha);
        undo(i,color);
        value=Math.max(value,score);
        alpha=Math.max(alpha,value);
        if(alpha>=beta||nodes>=budget)break;
      }
      return value;
    }
    let pick=root.top[0].i,high=-Infinity;
    for(const {i} of root.top){
      play(i,side);
      const score=-search(3-side,1,-Infinity,-high);
      undo(i,side);
      if(score>high){high=score;pick=i;}
      if(nodes>=budget||high>=MATE-3)break;
    }
    return pick;
  }
  window.ParkGomoku={choose,opening,settings};
})();
