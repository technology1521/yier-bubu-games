// 在项目根目录运行 node tests/lords.cjs，无需安装依赖。
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../campaign.js');
require('../games/lords-heroes.js');
require('../games/lords-battle.js');
const {battle,soloSeed,replay,cards,skillMove,cardMove,END}=LordBattle;
const heroes=LordHeroes;
assert.equal(cards.length,16);
assert.equal(heroes.length,32);
assert.equal(new Set(heroes.map(h=>h.name)).size,32);
assert.equal(new Set(heroes.flatMap(h=>[h.skill,h.passive])).size,64);
const triggered=new Set();
for(const [i,h] of heroes.entries()){
  const receive=h.on;
  h.on=(...args)=>{
    const fired=receive(...args);
    if(fired)triggered.add(i);
    return fired;
  };
  const g=battle(1,[i,(i+1)%heroes.length],33);
  const move=skillMove(h.target==='self'?0:1);
  assert(g.apply(move),h.skill);
  assert(!g.legal(move),h.skill+' 每回合限用一次');
}

function play(g,pass=false){
  const moves=[];
  while(g.winner<0){
    const m=pass&&g.turn===0?END:g.bot();
    assert(g.apply(m));
    moves.push(m);
    assert(moves.length<638);
    for(const p of g.players){
      assert(p.hp>=0&&p.hp<=p.max&&p.energy>=0&&p.energy<=4);
      assert(p.shield>=0&&p.shield<=4&&p.hand.length<=10);
    }
  }
  assert(!g.legal(END));
  return moves;
}
for(let n=1;n<=100;n++){
  const base=Math.floor(ParkCampaign.random('lords',n)()*4294967296);
  let wins=0;
  for(let i=0;i<heroes.length;i++){
    const seed=soloSeed(n,i,0,base);
    const g=battle(n,[i],seed);
    play(g);
    if(g.won())wins++;
    const idle=battle(n,[i],seed);
    play(idle,true);
    assert(!idle.won(),'只结束回合不能过关');
  }
  assert(wins>0,'第 '+n+' 关所有武将试打都失败');
}
assert.equal(triggered.size,32);

const scout=battle(6,[0],71);
const [self,target,other]=scout.players;
assert(!scout.canSee(self,target));
assert(scout.apply(cardMove(1,target.id)));
assert(scout.canSee(self,target)&&!scout.canSee(self,other));
assert.equal(self.actions,2);

const room='a20319bb5e67ee39a20319bb5e67ee39';
for(let a=0;a<heroes.length;a++)for(let b=0;b<heroes.length;b++){
  const round=1+a*heroes.length+b;
  const g=replay([a,b],room,round).board;
  const moves=[a,b,...play(g)];
  const copy=replay(moves,room,round);
  assert.equal(copy.result,g.winner+1);
  assert.deepEqual(copy.board.players,g.players);
  assert.deepEqual(copy.board.history,g.history);
  assert.equal(replay([...moves,END],room,round),null);
}
for(const bad of [null,[32],[1,-1],[0,1,88],[1,2,-8],[2,2,512],[3,2,1000],Array(641).fill(1)]){
  assert.equal(replay(bad,room,1),null);
}
console.log('通过 32 位武将、64 个技能、100 关试打与空过、侦察及 1024 组双人对局回放。');
