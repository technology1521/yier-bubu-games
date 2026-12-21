// 在项目根目录运行 node tests/starcards.cjs，无需安装依赖。
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../campaign.js');
require('../games/starcards-engine.js');
const {cards,presets,valid,stage,battle,replay,END,move}=StarEngine;
const [a,b]=presets;
assert.equal(cards.length,36);
assert.equal(cards.filter(c=>c.hp).length,24);
assert.equal(new Set(cards.map(c=>c.name)).size,36);
assert.equal(new Set(cards.map(c=>c.skill)).size,36);
assert.equal(presets.length,4);
assert(presets.every(valid));
const spells=cards.filter(c=>!c.hp).map(c=>c.id);
assert(valid([...b.slice(0,8),...spells.slice(0,8)]));
for(const bad of [null,[],Array(16),a.slice(1),[...a,4],[1,1,...a.slice(0,14)],
    [...spells,...a.slice(0,4)],...[-1,36,0.1,'0',null].map(v=>[v,...a.slice(1)])]){
  assert(!valid(bad));
  assert.equal(battle(1,[a,bad],123),null);
}

const lesson=battle(1,[a],41);
assert.deepEqual(lesson.players[0].hand,[1,9,18,7,29]);
assert(!lesson.apply(move(3,0)),'没有敌方目标');
assert(lesson.apply(move(0,0)));
assert(!lesson.apply(move(0,0)),'阵位已占用');
assert(!lesson.apply(move(3,1)),'能量不足');
assert(lesson.apply(move(0,1)));
assert(lesson.apply(END));
assert.equal(lesson.players[1].hp,15);
assert.equal(lesson.players[0].slots[1].hp,3);

// 固定局面逐张验证 36 张卡的效果。己方相邻两格有残血伙伴，敌方四格都有伙伴。
function cast(id,lane=1,full=false){
  const g=battle(1,[a,b],7);
  const [p,e]=g.players;
  const unit=()=>({id:10,hp:4,max:7,atk:1,shield:0,frozen:false});
  p.hp=9;p.mana=8;p.hand=[id,6];
  p.slots=Array.from({length:4},unit);
  e.slots=Array.from({length:4},unit);
  if(cards[id].hp)p.slots[lane]=null;
  if(full)e.hand.push(...e.deck.splice(-2));
  assert(g.apply(move(0,lane)),cards[id].name);
  assert.equal(p.mana,8-cards[id].cost);
  assert.equal(g.events[0].id,id);
  return {g,p,e,u:p.slots[lane],v:e.slots[lane]};
}
const atk=p=>p.slots.map(u=>u.atk),hp=p=>p.slots.map(u=>u.hp),shield=p=>p.slots.map(u=>u.shield);
assert.equal(cast(0).e.hp,17);
assert.equal(cast(1).u.shield,1);
assert.deepEqual(atk(cast(2).p),[2,2,2,1]);
assert.equal(cast(3).v.hp,2);
assert.deepEqual(shield(cast(4).p),[1,1,1,0]);
assert.deepEqual(atk(cast(5).p),[2,4,2,2]);
assert.equal(cast(5).e.hp,16);
assert.equal(cast(6).u.atk,3);
assert.equal(cast(7).v,null);
assert.deepEqual(atk(cast(8).p),[2,2,2,2]);
assert.equal(cast(10).p.hp,12);
assert.deepEqual(hp(cast(12).p),[6,3,6,4]);
assert.deepEqual(hp(cast(14).p),[6,6,6,6]);
assert.deepEqual(atk(cast(14).p),[2,4,2,2]);
assert.equal(cast(15).u.hp,7);
assert.equal(cast(16).v.hp,1);
assert.equal(cast(16).p.hp,11);
assert.deepEqual(hp(cast(17).p),[7,7,7,7]);
assert.equal(cast(17).p.hp,13);
assert.equal(cast(18).u.shield,2);
assert.deepEqual(shield(cast(20).p),[2,0,2,0]);
assert.deepEqual(hp(cast(23).e),[2,2,2,2]);
assert.equal(cast(24).u.shield,3);
assert.equal(cast(25).v.hp,2);
assert.equal(cast(26).v,null);
assert.equal(cast(26).e.hand[5],10);
assert.deepEqual(cast(26,1,true).e.discard,[10]);
assert.equal(cast(32).e.hp,16);
assert.equal(cast(32).p.hp,11);
assert.equal(cast(33).v.atk,0);
assert.equal(cast(34).e.hp,17);
assert.deepEqual(hp(cast(35).e),[2,1,2,4]);
assert.equal(cast(35,0).e.hp,18,'边缘溅射不能命中星核');
for(const id of [8,15,24,29,34])assert.equal(cast(id).p.hand.length,id>=29?3:2);
for(const id of [22,30]){
  const {g,p,e}=cast(id);
  assert(g.apply(move(0,0)));
  if(id===22)assert.deepEqual(shield(p),[1,1,1,1]);
  else assert.equal(e.hp,17);
}
for(const id of [9,11,13,19,21,25,27,28,31]){
  const {g,p,e,u,v}=cast(id);
  if(id===28)v.shield=4;
  assert(g.apply(END));
  if(id===9)assert.equal(u.hp,3);
  if(id===11)assert.equal(u.atk,3);
  if(id===13)assert.equal(p.hp,11);
  if(id===19)assert.equal(u.shield,1);
  if(id===27)assert.equal(p.hp,10);
  if(id===28)assert.equal(v.hp,2);
  if(id===31)assert.equal(e.hp,16);
  if(id===21||id===25){
    assert(v.frozen);
    assert(g.apply(END));
    assert(g.events.some(x=>x.type==='skip'&&x.lane===1));
    assert(!v.frozen);
  }
}

// 双方连续空过时检查补牌、先后手能量、疲劳与平局。
const pass=battle(1,[a,b],13);
for(let n=1;n<=16;n++)for(let i=0;i<2;i++){
  const p=pass.players[i];
  assert.equal(pass.round,n);
  assert.equal(pass.turn,i);
  assert.equal(p.hand.length,n===1?5:7);
  assert.equal(p.mana,Math.min(8,n+2+(n<=3?i:0)));
  const left=pass.players[1-i].hand[0];
  assert(pass.apply(END));
  if(n>=3&&pass.winner<0){
    const discarded=pass.events.find(x=>x.type==='discard');
    assert.equal(discarded.id,left);
    assert.equal(discarded.side,1-i);
  }
}
assert.equal(pass.winner,2);

const sorted=arr=>arr.slice().sort((x,y)=>x-y);
const pile=p=>sorted([...p.hand,...p.deck,...p.discard,...p.slots.filter(Boolean).map(u=>u.id)]);
const played=new Set();
function play(g,idle=false){
  const moves=[],start=g.players.map(pile);
  assert(start.every(valid));
  while(g.winner<0){
    const m=idle&&!g.turn?END:g.bot();
    assert(g.apply(m));
    moves.push(m);
    assert(moves.length<398);
    for(const event of g.events)if(event.type==='play')played.add(event.id);
    for(const [i,p] of g.players.entries()){
      assert(p.hp>=0&&p.hp<=p.max&&p.mana>=0&&p.mana<=p.cap&&p.hand.length<=7);
      assert.deepEqual(pile(p),start[i]);
    }
  }
  assert(!g.apply(END));
  assert.deepEqual(g.options(),[]);
  return moves;
}
const titles=new Set();
for(let n=1;n<=100;n++){
  const info=stage(n);
  titles.add(info.title);
  assert.equal(info.boss,n%5===0);
  const base=Math.floor(ParkCampaign.random('starcards',n)()*4294967296);
  let wins=0;
  for(let attempt=0;attempt<3;attempt++)for(const deck of presets){
    const g=battle(n,[deck],base^Math.imul(attempt,2654435761));
    play(g);
    if(g.winner===0)wins++;
  }
  assert(wins>0,'第 '+n+' 关三次尝试都失败');
  const idle=battle(n,[a],base);
  play(idle,true);
  assert.notEqual(idle.winner,0,'仅靠空过不能通关');
}
assert.equal(titles.size,5);
assert.equal(played.size,cards.length);

const room='a20319bb5e67ee39a20319bb5e67ee39';
assert.deepEqual(replay([],room,1),{turn:1,board:null,result:0});
assert.deepEqual(replay([a],room,1),{turn:2,board:null,result:0});
assert.equal(replay([a,b],null,1),null);
assert.equal(replay([a,b],room,0),null);
for(const bad of [null,[[]],[a,1],[a,b,5.5],[a,b,-1],[a,b,'0'],[a,b,28],[a,b,[]],Array(401).fill(a)]){
  assert.equal(replay(bad,room,1),null);
}
let round=0;
for(const first of presets)for(const second of presets)for(let i=0;i<4;i++){
  const g=replay([first,second],room,++round).board;
  const hidden=battle(1,[first,second],parseInt(room.slice(0,8),16)^Math.imul(round,2654435761));
  hidden.players[1].hand.fill(-1);
  assert.equal(g.bot(),hidden.bot(),'电脑策略不依赖对手手牌内容');
  const moves=[first,second,...play(g)];
  const copy=replay(JSON.parse(JSON.stringify(moves)),room,round);
  assert.equal(copy.result,g.winner+1);
  assert.deepEqual(copy.board.players,g.players);
  assert.deepEqual(copy.board.events,g.events);
  assert.equal(replay([...moves,END],room,round),null);
}
console.log('通过 36 张卡牌效果、4 套牌组、100 关 1200 次试打与空过、64 场双人回放。');
