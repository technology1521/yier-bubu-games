// 萌将风云录。身份局与双人对局使用同一套出牌规则。
// 联机双方从选将和出牌记录重建战局，消息中不接收生命值、伤害或胜负声明。
(() => {
  'use strict';
  const {min,max,floor}=Math, heroes=window.LordHeroes;
  const titles=['桃园初阵','渡口疑云','赤壁风起','群雄角力','问鼎九州'];
  const jobs=['主帅','近卫','义军','孤狼'];
  const goals=['与近卫消灭两名义军和孤狼','保护主帅，消灭义军与孤狼','与同伴合力击倒主帅','先除其余三人，再击倒主帅'];
  const conditions=['常规战局','军粮充足 · 开局多摸一张','坚城 · 全员开局护甲加一','烽烟 · 火攻多一层灼烧',
    '疾行 · 偶数轮行动点加一','风雷 · 每轮首张攻击加强','旌旗 · 每回合多获一点士气','夜袭 · 侦察额外偷一张牌'];
  function stage(level){
    const chapter=floor((level-1)/20);
    const role=level<6?[0,2,1,0,2][level-1]:[0,1,2,0,2,1,3,0,2,1][(level-6)%10];
    const rule=level<=5?0:1+((level*5+chapter)%7);
    return {level,chapter,role,rule,title:titles[chapter],goal:goals[role],identity:jobs[role],weather:conditions[rule]};
  }
  const defs=[
    ['突击','other','造成 2 点伤害，可被闪避',13,'攻'],
    ['避锋','auto','受普通攻击时自动消耗，抵消伤害',8,'闪'],
    ['军医','any','恢复 2 点体力',5,'医'],
    ['筑垒','any','增加 2 点护甲，最多 4 点',5,'盾'],
    ['火矢','other','造成 1 点伤害，附加 1 层灼烧',5,'火'],
    ['断粮','other','弃掉目标 2 张手牌，自己摸 1 张',4,'断'],
    ['借势','self','摸 2 张牌，士气加 1',4,'谋'],
    ['伏兵','other','造成 1 点伤害，若目标无甲再加 1',5,'伏'],
    ['侦察','other','查明目标身份，摸 1 张，返还行动点',5,'探'],
    ['鸣鼓','any','士气加 1，下次普通攻击伤害加 1',4,'鼓'],
    ['夺旗','other','偷取 1 张手牌和 1 点士气',4,'夺'],
    ['缚令','other','封锁下回合主动技，移除 1 点护甲',3,'封'],
    ['破阵','other','清除护甲，再造成 1 点伤害',4,'破'],
    ['齐射','self','对其他所有武将各造成 1 点伤害',3,'弓'],
    ['急袭','other','造成 1 点普通伤害，返还行动点',4,'袭'],
    ['驰援','any','清除灼烧与封锁，恢复 1 点体力，摸 1 张',3,'援']
  ];
  const cards=defs.map(([name,target,desc,copies,glyph],id)=>({id,name,target,desc,copies,glyph}));
  const END=999,SKILL=80;
  const name=p=>heroes[p.hero].name;
  const alive=p=>p.hp>0;
  const team=p=>p.role<2?0:p.role;
  const skillMove=target=>SKILL+target,cardMove=(slot,target)=>slot*8+target;
  // 前五关保留固定教学牌序。暗身份局按出战武将和重试次数洗牌。
  function soloSeed(level,hero,attempt,base){
    return level<=5?base:base^Math.imul(attempt*heroes.length+hero,2654435761);
  }
  function battle(level,choices,seed){
    const duel=choices.length===2, s=stage(level);
    const g={s,duel,players:[],turn:0,round:1,history:[],winner:-1,deck:[],last:null,participated:false};
    function rand(){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    }
    let thought=seed;
    function think(){
      thought=(Math.imul(22695477,thought)+1)>>>0;
      return thought/4294967296;
    }
    function mix(list){
      for(let j=list.length-1;j>0;j--){
        const k=floor(rand()*(j+1));
        [list[k],list[j]]=[list[j],list[k]];
      }
      return list;
    }
    const positions=[0,1,2,2,3];
    positions.splice(positions.indexOf(s.role),1);
    const roles=duel?[0,1]:[s.role,...mix(positions)];
    const available=mix(heroes.map((_,id)=>id).filter(id=>!choices.includes(id)));
    const seats=g.players;
    function log(msg){
      g.history.push(msg);
      if(g.history.length>60)g.history.shift();
    }
    function draw(p,n=1){
      while(n-->0&&p.hand.length<10&&alive(p)){
        if(!g.deck.length)g.deck=mix(cards.flatMap(c=>Array(duel&&c.id===8?0:c.copies).fill(c.id)));
        p.hand.push(g.deck.pop());
      }
    }
    function discard(p,n=1){
      while(p.hand.length&&n-->0)p.hand.splice(floor(rand()*p.hand.length),1);
    }
    function steal(a,b,n=1){
      while(n-->0&&b.hand.length&&a.hand.length<10)a.hand.push(...b.hand.splice(floor(rand()*b.hand.length),1));
    }
    function heal(p,n=1){
      if(!alive(p))return;
      const value=min(p.max-p.hp,n);
      if(value>0){p.hp+=value;log(name(p)+' 恢复 '+value+' 点体力')}
    }
    function armor(p,n=1){p.shield=min(4,max(0,p.shield+n))}
    function charge(p,n=1){p.energy=min(4,max(0,p.energy+n))}
    const others=p=>seats.filter(o=>o!==p&&alive(o));
    let resolving=false;
    function trigger(event,a,b=a){
      if(resolving||!alive(a))return;
      resolving=true;
      const hero=heroes[a.hero];
      if(hero.on(event,ctx,a,b))log(name(a)+' 触发「'+hero.passive+'」');
      resolving=false;
    }
    function damage(a,b,n){
      if(!alive(b)||n<=0)return;
      const block=min(n,b.shield);
      b.shield-=block;
      const actual=min(n-block,b.hp);
      if(!actual){log(name(b)+' 用护甲抵挡了伤害');return}
      b.hp-=actual;
      a.dealt+=actual;
      log(name(b)+' 体力 −'+actual+(block?'，护甲 −'+block:''));
      if(!alive(b)){
        log(name(b)+' 退场 · '+(duel?b.id?'后手':'先手':jobs[b.role]));
        if(a!==b){a.kills++;draw(a,1);trigger('kill',a,b)}
        if(!duel){
          const wolf=seats.find(p=>p.role===3&&alive(p));
          if(wolf){armor(wolf,1);draw(wolf,1)}
        }
      }else trigger('hurt',b,a);
      if(a!==b)trigger('hit',a,b);
    }
    const ctx={draw,discard,steal,heal,armor,charge,others,damage,log};
    for(const [id,role] of roles.entries()){
      const hero=choices[id]??available.pop();
      const bonus=duel?5:role===0?3:0;
      const hp=heroes[hero].hp+bonus+(duel?0:id===0?(level<=5?3:role===3?4:1):0);
      const p={id,role,hero,hp,max:hp,actions:0,shield:0,energy:2,hand:[0],power:0,burn:0,
        silence:false,locked:false,cast:false,scouted:[],kills:0,dealt:0,signal:0,source:id};
      seats.push(p);
      if(duel){
        if(id)charge(p,1);
      }else{
        if(s.rule===2||id===0&&level<=5)armor(p,1);
        if(id&&s.chapter>=3)armor(p,1);
        if(!id&&level>5)p.hand.push(8);
        if(!id&&role===3){armor(p,2);p.hand.push(1)}
      }
      draw(p,4-p.hand.length+Number(!duel&&s.rule===1));
    }
    function settle(){
      const living=seats.filter(alive);
      if(duel){
        if(living.length<=1)g.winner=living.length?living[0].id:2;
      }else if(!living.some(p=>p.role===0)){
        g.winner=living.length===1&&living[0].role===3?3:2;
      }else if(living.every(p=>p.role<2))g.winner=0;
      else if(!alive(seats[0])&&s.role===3)g.winner=4;
      return g.winner>=0;
    }
    function next(){
      do{
        g.turn=(g.turn+1)%seats.length;
        if(!g.turn)g.round++;
      }while(!alive(seats[g.turn]));
      begin();
    }
    function begin(){
      const p=seats[g.turn];
      p.cast=false;p.locked=p.silence;p.silence=false;
      p.actions=duel&&g.round===1&&!p.id?1:2+Number(!duel&&s.rule===4&&g.round%2===0);
      if(!duel&&s.rule===5)p.power=max(p.power,1);
      charge(p,1+Number(!duel&&s.rule===6));
      if(p.burn){
        const n=p.burn;p.burn=0;
        log(name(p)+' 身上燃起战火');
        damage(seats[p.source],p,n);
      }
      // A finite endgame stops two healing specialists from stalling forever.
      if(alive(p)&&g.round>10){
        p.hp=max(0,p.hp-(g.round-10));
        log('决战耗损 · '+name(p)+' 体力 −'+(g.round-10));
      }
      if(settle())return;
      if(!alive(p)){next();return}
      draw(p,2);trigger('start',p);
      if(!settle()&&!alive(p))next();
    }
    function attack(a,b,n){
      const value=n+a.power;
      a.power=0;
      const dodge=b.hand.indexOf(1);
      if(dodge>=0){
        b.hand.splice(dodge,1);
        log(name(b)+' 以「避锋」闪过攻击');
        trigger('dodge',b,a);
      }else damage(a,b,value);
    }
    function useCard(id,a,b){
      switch(id){
        case 0: attack(a,b,2);break;
        case 2: heal(b,2);break;
        case 3: armor(b,2);break;
        case 4: b.source=a.id;b.burn=min(3,b.burn+(!duel&&s.rule===3?2:1));damage(a,b,1);break;
        case 5: discard(b,2);draw(a);break;
        case 6: draw(a,2);charge(a);break;
        case 7: damage(a,b,b.shield?1:2);break;
        case 8: a.scouted.push(b.id);draw(a);a.actions++;if(s.rule===7)steal(a,b);break;
        case 9: charge(b);b.power=min(3,b.power+1);break;
        case 10: steal(a,b);if(b.energy){charge(a);charge(b,-1)}break;
        case 11: b.silence=true;armor(b,-1);break;
        case 12: b.shield=0;damage(a,b,1);break;
        case 13: for(const e of others(a))damage(a,e,1);break;
        case 14: attack(a,b,1);a.actions++;break;
        case 15: b.silence=b.locked=false;b.burn=0;heal(b);draw(b);break;
      }
    }
    function legal(move){
      if(!Number.isInteger(move)||g.winner>=0||move<0)return false;
      if(move===END)return true;
      const a=seats[g.turn],b=seats[move%8],skill=move>=SKILL;
      if(!b||!alive(b)||!alive(a))return false;
      const id=a.hand[floor(move/8)],item=skill?heroes[a.hero]:cards[id];
      if(!item||item.target==='auto')return false;
      if(skill?(move>=SKILL+seats.length||a.locked||a.cast||a.energy<item.cost):a.actions<1)return false;
      if(item.target==='self'&&a!==b||item.target==='other'&&a===b)return false;
      if(!skill&&id===8&&(duel||a.scouted.includes(b.id)))return false;
      return true;
    }
    function apply(move){
      if(!legal(move))return false;
      const a=seats[g.turn],b=seats[move%8];
      if(move===END){
        trigger('end',a);
        a.hand.length=min(6,a.hand.length);
        log(name(a)+' 收兵');
        g.last={from:a.id,to:a.id,label:'收兵'};
        if(!settle())next();
        return true;
      }
      const skill=move>=SKILL,id=skill?-1:a.hand[floor(move/8)];
      const hero=heroes[a.hero],label=skill?hero.skill:cards[id].name;
      if(!a.id)g.participated=true;
      g.last={from:a.id,to:b.id,label,skill};
      log(name(a)+' 发动「'+label+'」'+(a===b?'':' → '+name(b)));
      if(!duel&&a!==b){
        const aid=skill?hero.aid:[2,3,9,15].includes(id);
        if(id!==8){
          if(b.role===0)a.signal+=aid?2:-2;
          else if(b.signal)a.signal+=(aid?1:-1)*Math.sign(b.signal);
        }
      }
      if(skill){
        a.cast=true;charge(a,-hero.cost);
        hero.use(ctx,a,b);
        trigger('cast',a,b);
      }else{
        a.hand.splice(floor(move/8),1);a.actions--;
        useCard(id,a,b);trigger('card',a,b);
      }
      if(!settle()&&!alive(a))next();
      return true;
    }
    function options(){
      const p=seats[g.turn],list=[];
      for(const b of seats){
        list.push(skillMove(b.id));
        for(let i=0;i<p.hand.length;i++)list.push(cardMove(i,b.id));
      }
      return list.filter(legal);
    }
    function bot(){
      const a=seats[g.turn],rank=duel?1:level/100;
      let top=0,choice=END;
      const rivals=others(a);
      // Hidden identities are never consulted by the policy. Public actions
      // against the commander and privately scouted seats supply evidence.
      const read=b=>g.canSee(a,b)?b.role:-1;
      function foe(b){
        if(a===b)return false;
        if(duel)return true;
        const role=read(b);
        if(a.role===3)return role!==0||rivals.length===1;
        if(role>=0)return (a.role<2?0:a.role)!==(role<2?0:role);
        return a.role===2?b.signal>0:b.signal<=0;
      }
      for(const m of options()){
        const b=seats[m%8],skill=m>=SKILL,id=skill?-1:a.hand[floor(m/8)];
        const aid=skill?heroes[a.hero].aid:[2,3,6,9,15].includes(id);
        if(id===8){
          if(read(b)<0&&top<15){top=15;choice=m}
          continue;
        }
        if(aid===foe(b)&&id!==13||id===13&&rivals.some(p=>!foe(p)&&p.hp<=2))continue;
        let value=skill?5.7:[5,0,b.hp<b.max?4.8:0,b.shield<3?3:0,5,b.hand.length?2.8:0,3.7,5,0,2.8,
          b.hand.length?3.7:0,b.silence?0:3,b.shield?6.5:3,2.8,6,b.hp<b.max||b.burn||b.silence?4.7:1.2][id];
        if(!value)continue;
        if(!aid&&id!==13){
          value+=min(4,5/(b.hp+b.shield))*(.55+rank);
          if(read(b)===0&&a.role===2)value+=.35+rank*.85;
          if(b.id===0&&level<=5)value-=1.6;
          if(!duel&&rivals.length>1&&read(b)===3)value-=1.5;
          if(!duel&&a.role===3&&(read(b)===2||b.signal<0))value+=1.3;
          if(!duel&&a.role<=1&&b.signal<0)value+=rank;
          if(!duel&&a.role===2&&rank>.4&&read(b)===0)value+=rank;
          if(!duel&&a.role===0&&b.signal===0&&level>5)value-=.5;
          if(!duel&&a.role===0&&b.signal<0)value+=.85;
        }else if([2,3,15].includes(id))value+=(b.hp<3?2.5:0)+(read(b)===0?1:0);
        const noise=(1-rank)*3.5*think();
        if(value+noise>top){top=value+noise;choice=m}
      }
      // Beginners get time to learn the hands and distinguish friend from foe.
      if(!duel&&a.id){
        if(level<=5&&a.actions<2&&foe(seats[0]))return END;
        if(a.actions<2&&think()<.29*(1-rank))return END;
      }
      return choice;
    }
    g.legal=legal;g.apply=apply;g.options=options;g.bot=bot;
    g.canSee=(a,b)=>duel||level<=5||a===b||b.role===0||!alive(b)||a.scouted.includes(b.id)||g.winner>=0;
    g.won=()=>duel?g.winner===0:g.participated&&g.winner===team(seats[0]);
    log(duel?'先锋对决 · 先手首轮基础 1 行动':s.weather);
    begin();
    return g;
  }
  // Selected heroes occupy the first two entries. After that one seat may
  // submit several actions until its player explicitly ends the turn.
  function replay(moves,room,round){
    if(!Array.isArray(moves)||moves.length>640)return null;
    for(let i=0;i<min(2,moves.length);i++){
      if(!Number.isInteger(moves[i])||!heroes[moves[i]]||moves[i]<0)return null;
    }
    if(moves.length<2)return {board:null,turn:moves.length+1,result:0};
    const seed=parseInt(room.slice(0,8),16)^Math.imul(round,2654435761);
    const board=battle(1,moves.slice(0,2),seed);
    for(let j=2;j<moves.length;j++)if(!board.apply(moves[j]))return null;
    return {board,turn:board.turn+1,result:board.winner+1};
  }
  window.LordBattle={battle,soloSeed,stage,cards,jobs,goals,titles,replay,cardMove,skillMove,SKILL,END};
})();