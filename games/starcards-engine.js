// 星光牌阵。单人与好友局使用相同的出牌、战斗和洗牌规则。
(() => {
  'use strict';
  const {min,max,floor,imul}=Math;
  const END=999, move=(slot,lane)=>slot*4+lane;
  const cards=[];
  function card(name,cost,atk,hp,skill,desc,target='empty'){
    cards.push({id:cards.length,name,cost,atk,hp,skill,desc,target});
  }
  // 每个阵营前 6 张是伙伴，后 3 张是法术。编号同时用于美术、存档及联机。
  card('烛光兵',1,2,1,'引燃','登场时对敌方星核造成1伤害');
  card('朝阳骑士',2,2,3,'晨甲','登场时获得1点护盾');
  card('战鼓手',3,2,4,'助阵','登场时左右相邻伙伴各加1攻击');
  card('焰尾狐',3,3,2,'狐火','登场时对同列敌人造成2伤害');
  card('圣盾卫',4,3,5,'护阵','登场时自己和相邻伙伴各得1盾');
  card('日冕狮王',6,4,6,'王威','登场时其他己方伙伴加1攻，敌方星核扣2血');
  card('锻刃',1,0,0,'磨砺','己方一名伙伴加2攻击','ally');
  card('流火箭',2,0,0,'燃星','对一个敌方伙伴造成4伤害','enemy');
  card('破晓号角',3,0,0,'号令','己方全体伙伴加1攻，摸1张牌','ally');

  card('芽芽精',1,1,2,'萌发','每次攻击后生命和上限各加1');
  card('蘑菇医师',2,1,4,'食疗','登场时己方星核恢复3血');
  card('花冠鹿',3,2,4,'绽放','每次攻击后自身加1攻击');
  card('蜜蜂队长',3,2,3,'授粉','登场时相邻伙伴生命和上限各加2');
  card('老树翁',4,2,6,'年轮','每次攻击后己方星核恢复2血');
  card('森灵女王',6,4,6,'春晖','登场时其他己方伙伴加1攻，生命和上限各加2');
  card('甘露',1,0,0,'滋养','己方一名伙伴恢复3血，摸1张牌','ally');
  card('荆棘刺',2,0,0,'缠枝','对敌方伙伴造成3伤害，己方星核恢复2血','enemy');
  card('繁花季',3,0,0,'花海','己方全体伙伴恢复3血，星核恢复4血','any');

  card('泡泡鱼',1,1,1,'泡壁','登场时获得2点护盾');
  card('贝壳卫',2,1,3,'吐珠','每次攻击后自身获得1点护盾');
  card('海星使',3,2,3,'潮衣','登场时左右相邻伙伴各得2盾');
  card('冰鳍鲸',4,3,4,'冰鳍','登场时冻结同列敌人，跳过一次攻击');
  card('潮汐巫师',4,3,4,'波涌','每次施放法术后己方全体伙伴各得1盾');
  card('巨浪龙',5,3,6,'怒涛','登场时对全体敌方伙伴造成2伤害');
  card('水镜',2,0,0,'镜盾','己方一名伙伴获得3盾，摸1张牌','ally');
  card('霜浪',2,0,0,'冰封','对敌方伙伴造成2伤害，冻结令其跳过一次攻击','enemy');
  card('回潮',3,0,0,'逐浪','敌方伙伴退回手牌，手满则弃掉','enemy');

  card('小夜蝠',1,2,1,'汲取','攻击扣血后己方星核恢复1血');
  card('月牙猫',2,2,3,'破盾','攻击前清除同列敌人全部护盾');
  card('占星师',3,2,3,'占卜','登场时摸2张牌');
  card('星轨客',3,2,5,'星痕','每次施放法术后敌方星核扣1血');
  card('暗月狼',5,4,5,'追猎','攻击消灭敌方伙伴时敌方星核扣2血');
  card('长夜王',6,5,5,'吞月','登场时敌方星核扣2血，己方星核恢复2血');
  card('月蚀',1,0,0,'黯淡','一名敌方伙伴减2攻击，最低为0','enemy');
  card('星尘',2,0,0,'观星','摸2张牌，对敌方星核造成1伤害','any');
  card('陨星雨',4,0,0,'坠星','目标敌人受到3伤害，其相邻伙伴受到2伤害','enemy');

  const presetNames=['星光小队','晨曦突击','森海守望','暮潮法阵'];
  const presetTips=['四系混搭，稳步铺场','群体增攻，快速破阵','冰冻护盾，治疗成长','灼伤汲取，法术连击'];
  const presets=[
    [1,9,18,7,29,0,2,3,5,11,13,21,28,6,24,35],
    [0,0,1,1,2,3,3,4,5,6,7,8,11,18,29,30],
    [9,10,11,12,13,14,18,19,20,21,22,23,15,17,24,25],
    [18,21,22,27,27,28,28,29,30,31,32,25,26,33,34,35]
  ];
  function valid(deck){
    if(!Array.isArray(deck)||deck.length!==16)return false;
    let count=0;
    const seen=new Uint8Array(cards.length);
    for(const id of deck){
      if(!Number.isInteger(id)||!cards[id]||++seen[id]>2)return false;
      if(cards[id].hp)count++;
    }
    return count>=8;
  }
  function random(seed){
    return ()=>{
      let x=seed=(seed+0x6d2b79f5)|0;
      x=imul(x^x>>>15,x|1);
      x^=x+imul(x^x>>>7,x|61);
      return ((x^x>>>14)>>>0)/4294967296;
    };
  }
  function shuffle(arr,rng){
    for(let i=arr.length-1;i>0;i--){
      const j=floor(rng()*(i+1));
      [arr[i],arr[j]]=[arr[j],arr[i]];
    }
    return arr;
  }
  const chapters=['晨曦平原','森语庭院','潮汐港口','暮星高塔','四象王座'];
  const tactics=['铺场增攻，速击星核','治疗成长，持续压阵','护盾冰冻，控制前线','法术连击，汲取生命'];
  function stage(level){
    const chapter=floor((level-1)/20);
    const faction=chapter<4?chapter:(level-81)%4;
    const boss=level%5===0;
    const name=cards[9*faction+(boss?5:(level-1+floor((level-1)/5))%5)].name;
    return {title:chapters[chapter],name,desc:tactics[faction],faction,boss};
  }
  function rival(level){
    const {faction,boss}=stage(level);
    const rng=random(imul(level,2654435761));
    const deck=[],mix=floor((level-1)/20)+1;
    // 保留每一章的主力伙伴，同时逐章引入其他阵营的组合。
    for(const n of [0,0,1,1,2,3,4,5,6,7,8])deck.push(n+faction*9);
    const families=shuffle([0,1,2,3].filter(f=>f!==faction),rng);
    const secondary=families[0];
    for(let i=0;i<5;i++){
      const choices=cards.filter(c=>{
        if(deck.indexOf(c.id)!==deck.lastIndexOf(c.id))return false;
        const camp=floor(c.id/9);
        if(i===0&&camp!==secondary)return false;
        if(i>0&&camp!==faction&&camp!==secondary&&i>=mix)return false;
        if(i===0)return c.hp&&c.cost<3;
        if(i===1)return c.hp&&c.cost===3;
        if(i===2)return c.hp&&c.cost>=(boss?4:2);
        return i===3?!c.hp:true;
      });
      deck.push(choices[floor(rng()*choices.length)].id);
    }
    return deck;
  }

  function setup(list,side,rng,lesson){
    const deck=shuffle(list.slice().sort((a,b)=>a-b),rng);
    // 教学局固定五张起手。其他牌组若有低费伙伴，就保证至少拿到一张。
    const hand=[];
    if(lesson){
      for(const id of presets[0].slice(0,5)){
        deck.splice(deck.indexOf(id),1);
        hand.push(id);
      }
    }else{
      hand.push(...deck.splice(-5));
      const cheap=id=>cards[id].hp>0&&cards[id].cost<=3;
      if(!hand.some(cheap)){
        const i=deck.findIndex(cheap);
        if(i>=0)[deck[i],hand[0]]=[hand[0],deck[i]];
      }
    }
    // 后手前三轮各多一点能量，抵消先手伙伴登场即攻的优势。
    const cap=side?4:3;
    return {hp:18,max:18,mana:cap,cap,hand,deck,discard:[],slots:[null,null,null,null],played:0};
  }
  function legal(g,m){
    if(g.winner>=0||!Number.isInteger(m)||m<0)return false;
    if(m===END)return true;
    const p=g.players[g.turn],lane=m%4;
    const c=cards[p.hand[floor(m/4)]];
    if(!c||p.mana<c.cost)return false;
    if(c.target==='empty')return !p.slots[lane];
    if(c.target==='ally')return !!p.slots[lane];
    if(c.target==='enemy')return !!g.players[1-g.turn].slots[lane];
    return true;
  }
  function options(g){
    const list=[];
    for(let m=0;m<4*g.players[g.turn].hand.length;m++){
      if(legal(g,m))list.push(m);
    }
    return list;
  }
  // 同一个结算函数也用于电脑试算。试算时不摸真实卡牌，不改变牌序，不写表现事件。
  function resolve(g,m,rng){
    const side=g.turn,foe=1-side,players=g.players;
    const p=players[side],e=players[foe];
    const events=g.events=[];
    function emit(type,owner,lane,extra){
      if(rng)events.push({type,side:owner,lane,id:players[owner].slots[lane]?.id??-1,...extra});
    }
    function draw(owner,count){
      const actor=players[owner];
      for(let j=0;j<count&&actor.hand.length<7;j++){
        if(!rng){actor.hand.push(-1);continue}
        if(!actor.deck.length)actor.deck=shuffle(actor.discard.splice(0),rng);
        if(!actor.deck.length)break;
        const id=actor.deck.pop();
        emit('draw',owner,-1,{id,slot:actor.hand.length});
        actor.hand.push(id);
      }
    }
    function hit(owner,lane,n){
      const actor=players[owner],target=lane<0?actor:actor.slots[lane];
      if(!target||!n)return 0;
      const block=min(target.shield||0,n);
      const amount=min(n-block,target.hp);
      target.hp-=amount;
      if(block)target.shield-=block;
      emit('hit',owner,lane,{amount,block});
      if(lane>=0&&!target.hp){
        emit('death',owner,lane);
        actor.discard.push(target.id);
        actor.slots[lane]=null;
      }
      return amount;
    }
    function heal(i,n){
      const target=i<0?p:p.slots[i];
      if(!target)return;
      const amount=min(target.max-target.hp,n);
      target.hp+=amount;
      if(amount)emit('heal',side,i,{amount});
    }
    function grow(i,amount){
      const u=p.slots[i];
      if(!u)return;
      u.max+=amount;
      u.hp+=amount;
      emit('grow',side,i,{amount});
    }
    function shield(i,amount){
      const u=p.slots[i];
      if(!u)return;
      u.shield+=amount;
      emit('shield',side,i,{amount});
    }
    function buff(i,n,owner=side){
      const u=players[owner].slots[i];
      if(!u)return;
      const amount=max(-u.atk,n);
      u.atk+=amount;
      if(amount)emit('buff',owner,i,{amount});
    }
    function freeze(i){
      const u=e.slots[i];
      if(!u||u.frozen)return;
      u.frozen=true;
      emit('freeze',foe,i,{amount:1});
    }
    function settle(){
      if(!p.hp||!e.hp)g.winner=!p.hp&&!e.hp?2:p.hp?side:foe;
      return g.winner>=0;
    }
    function play(){
      const slot=floor(m/4),i=m%4;
      const id=p.hand.splice(slot,1)[0],c=cards[id];
      p.mana-=c.cost;
      p.played++;
      emit('play',side,i,{id,slot});
      if(c.hp)p.slots[i]={id,hp:c.hp,max:c.hp,atk:c.atk,shield:0,frozen:false};
      switch(id){
        case 0:hit(foe,-1,1);break;
        case 1:shield(i,1);break;
        case 2:buff(i-1,1);buff(i+1,1);break;
        case 3:hit(foe,i,2);break;
        case 4:shield(i-1,1);shield(i,1);shield(i+1,1);break;
        case 5:
          for(let j=0;j<4;j++)if(j!==i)buff(j,1);
          hit(foe,-1,2);break;
        case 6:buff(i,2);break;
        case 7:hit(foe,i,4);break;
        case 8:
          for(let j=0;j<4;j++)buff(j,1);
          draw(side,1);break;
        case 10:heal(-1,3);break;
        case 12:grow(i-1,2);grow(i+1,2);break;
        case 14:
          for(let j=0;j<4;j++)if(j!==i){buff(j,1);grow(j,2)}
          break;
        case 15:heal(i,3);draw(side,1);break;
        case 16:hit(foe,i,3);heal(-1,2);break;
        case 17:
          for(let j=0;j<4;j++)heal(j,3);
          heal(-1,4);break;
        case 18:shield(i,2);break;
        case 20:shield(i-1,2);shield(i+1,2);break;
        case 21:freeze(i);break;
        case 23:for(let j=0;j<4;j++)hit(foe,j,2);break;
        case 24:shield(i,3);draw(side,1);break;
        case 25:hit(foe,i,2);freeze(i);break;
        case 26:{
          const unit=e.slots[i];
          if(e.hand.length<7){
            emit('return',foe,i,{slot:e.hand.length});
            e.hand.push(unit.id);
          }else{
            emit('death',foe,i);
            e.discard.push(unit.id);
          }
          e.slots[i]=null;
          break;
        }
        case 29:draw(side,2);break;
        case 32:hit(foe,-1,2);heal(-1,2);break;
        case 33:buff(i,-2,foe);break;
        case 34:draw(side,2);hit(foe,-1,1);break;
        case 35:
          hit(foe,i,3);
          if(i>0)hit(foe,i-1,2);
          if(i<3)hit(foe,i+1,2);
          break;
      }
      if(!c.hp){
        p.discard.push(id);
        for(const u of p.slots){
          if(!e.hp)break;
          if(u?.id===22)for(let j=0;j<4;j++)shield(j,1);
          if(u?.id===30)hit(foe,-1,1);
        }
      }
      settle();
    }
    function attack(i){
      const u=p.slots[i];
      if(!u)return;
      if(u.frozen){
        u.frozen=false;emit('skip',side,i);return;
      }
      if(!u.atk)return;
      const target=e.slots[i];
      const to=target?i:-1;
      emit('attack',side,i,{to,amount:u.atk});
      if(u.id===28&&target?.shield){
        emit('shatter',foe,i,{amount:target.shield});
        target.shield=0;
      }
      const damage=hit(foe,to,u.atk);
      switch(u.id){
        case 9:grow(i,1);break;
        case 11:buff(i,1);break;
        case 13:heal(-1,2);break;
        case 19:shield(i,1);break;
        case 27:if(damage)heal(-1,1);break;
        case 31:if(target&&!target.hp)hit(foe,-1,2);break;
      }
    }
    if(m!==END){play();return}
    for(let i=0;i<4;i++){
      attack(i);
      if(settle())return;
    }
    if(side===1){
      // 后手行动完才同时扣血，平局不偏向先后手。
      if(g.round>10){
        hit(0,-1,g.round-10);
        hit(1,-1,g.round-10);
        if(settle())return;
      }
      g.round++;
    }
    g.turn=foe;
    if(g.round===1)return;
    e.cap=e.mana=min(8,g.round+2+Number(foe===1&&g.round<=3));
    // 手牌满则先换掉最左牌，防止两家全是需要目标的法术而无牌可打。
    if(e.hand.length===7){
      emit('discard',foe,-1,{id:e.hand[0],slot:0});
      e.discard.push(e.hand.shift());
    }
    draw(foe,2);
  }

  function strength(p){
    let value=0;
    for(const u of p.slots){
      if(!u)continue;
      const armor=u.hp+u.shield;
      const potential=[11,13,19,22,30].includes(u.id)?1:0;
      value+=u.atk*1.9+min(armor,8)*.75+potential-(u.frozen?u.atk*.9:0);
      if(!u.atk)value-=5;
    }
    return value;
  }
  function preview(g){
    return {turn:g.turn,round:g.round,winner:-1,
      players:g.players.map((p,i)=>({
        ...p,slots:p.slots.map(u=>u&&{...u}),discard:[],deck:[],
        hand:g.turn===i?p.hand.slice():Array(p.hand.length).fill(-1)
      }))};
  }
  function evaluate(g,side){
    if(g.winner>=0)return g.winner===side?500:g.winner===2?0:-500;
    const p=g.players[side],e=g.players[1-side];
    const hp=h=>h*1.28+min(h,6)*.9;
    return strength(p)-strength(e)+hp(p.hp)-hp(e.hp)+p.hand.length*.73;
  }
  function best(g,rank,think){
    // 试算使用明牌和手牌张数。未知的摸牌以 -1 占位，不能继续打出。
    const score=m=>{
      const trial=preview(g);
      if(m!==END)resolve(trial,m);
      const mana=trial.players[g.turn].mana;
      if(trial.winner<0)resolve(trial,END);
      return evaluate(trial,g.turn)+mana*.55;
    };
    const list=options(g);
    if(!list.length)return END;
    const novice=rank<.4;
    if(novice&&g.players[g.turn].mana<g.players[g.turn].cap&&think()<(1-rank)**2*.7)return END;
    let top=score(END),choice=END;
    const scatter=(1-rank)*10;
    for(const m of list){
      const val=score(m)+(think()-.42)*scatter;
      if(val>top){top=val;choice=m}
    }
    return choice;
  }
  function battle(level,decks,seed){
    if(!Number.isInteger(level)||level<1||level>100)return null;
    if(!Array.isArray(decks)||![1,2].includes(decks.length)||!valid(decks[0])||
        decks.length===2&&!valid(decks[1]))return null;
    const duel=decks.length===2;
    const rng=random(seed),think=random(seed^0x7f4a7c15);
    const lesson=!duel&&level===1&&presets[0].slice(0,5).every(id=>decks[0].includes(id));
    const players=[setup(decks[0],0,rng,lesson),setup(duel?decks[1]:rival(level),1,rng,false)];
    const g={players,round:1,turn:0,winner:-1,events:[],duel,level};
    g.legal=m=>legal(g,m);
    g.options=()=>options(g);
    g.apply=m=>{
      if(!legal(g,m))return false;
      resolve(g,m,rng);
      return true;
    };
    g.bot=()=>best(g,duel||!g.turn?1:level/100,think);
    return g;
  }
  // 两份牌组确认后才接受操作。验证整局，拒绝无效出牌和胜负已分后的命令。
  function replay(moves,room,round){
    if(!Array.isArray(moves)||moves.length>400)return null;
    for(let i=0;i<min(2,moves.length);i++)if(!valid(moves[i]))return null;
    if(moves.length<2)return {turn:moves.length+1,board:null,result:0};
    if(typeof room!=='string'||!room||!Number.isSafeInteger(round)||round<1)return null;
    const seed=parseInt(room.slice(0,8),16)^imul(round,2654435761);
    const board=battle(1,moves.slice(0,2),seed);
    for(let i=2;i<moves.length;i++)if(!board.apply(moves[i]))return null;
    return {board,turn:board.turn+1,result:board.winner+1};
  }
  window.StarEngine={cards,presets,presetNames,presetTips,valid,stage,battle,replay,END,move};
})();
