// 在项目根目录运行 node tests/starcards-sync.cjs。使用真实房间逻辑，内存线路和虚拟时钟。
'use strict';
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');

const room='a20319bb5e67ee39a20319bb5e67ee39';
const copy=value=>JSON.parse(JSON.stringify(value));
const timers=new Set(),peers=[],queue=[],requests=[];
let now=0;
function timer(fn,ms,repeat=false){
  const task={fn,due:now+ms,repeat:repeat?ms:0};
  timers.add(task);
  return task;
}
function advance(ms){
  const end=now+ms;
  for(;;){
    const due=Math.min(...Array.from(timers,t=>t.due));
    if(due>end)break;
    now=due;
    for(const t of [...timers]){
      if(t.due!==now||!timers.has(t))continue;
      if(t.repeat)t.due+=t.repeat;else timers.delete(t);
      t.fn();
    }
    flush();
  }
  now=end;
}

// 异步传递序列化后的消息，丢包后保持线路和心跳正常。
const links=[new EventEmitter(),new EventEmitter()];
links.forEach((link,i)=>{
  link.open=true;
  link.close=()=>{link.open=false};
  link.send=data=>{
    const packet={to:links[1-i],data:copy(data)};
    if(data.kind==='move')requests.push(packet.data);
    queue.push(packet);
  };
});
class Peer extends EventEmitter {
  constructor(id){super();this.id=id;peers.push(this)}
  connect(id,{metadata}){
    assert.equal(peers[0].id,id);
    links[0].metadata=metadata;
    peers[0].emit('connection',links[0]);
    return links[1];
  }
  destroy(){}
}
function drop(kind){
  const packet=queue.shift();
  assert.equal(packet?.data.kind,kind);
  return packet.data;
}
function deliver(){
  const {to,data}=queue.shift();
  to.emit('data',data);
}
function flush(){
  while(queue.length)deliver();
}

const env=vm.createContext({
  Peer,crypto:require('node:crypto').webcrypto,navigator:{onLine:true},
  Date:{now:()=>now},setTimeout:timer,setInterval:(fn,ms)=>timer(fn,ms,true),
  clearInterval:t=>timers.delete(t),clearTimeout:t=>timers.delete(t)
});
env.window=env;
for(const name of ['../games/starcards-engine.js','../duel.js']){
  const filename=require.resolve(name);
  vm.runInContext(readFileSync(filename,'utf8'),env,{filename});
}
const {cards,replay,move,END}=env.StarEngine;
const [host,guest]=[true,false].map(h=>env.ParkDuel.create(room,h,()=>{},null,'starcards'));
const board=()=>replay(host.moves,room,host.round).board;
function synced(length){
  assert(host.connected&&guest.connected);
  assert.equal(host.moves.length,length);
  assert.equal(guest.round,host.round);
  assert.deepEqual(copy(guest.moves),copy(host.moves));
  assert.equal(guest.result,host.result);
}
function play(player,pos){
  const count=host.moves.length;
  player.play(pos);flush();synced(count+1);
}
function loseRequest(pos){
  const count=host.moves.length;
  const sent=requests.length;
  guest.play(pos);
  const lost=drop('move');
  guest.play(pos); // 按钮连点不能再次发包
  assert.equal(queue.length,0);
  synced(count);
  advance(3000);
  synced(count+1);
  assert.deepEqual(requests.slice(sent),[lost,lost]);
  return lost;
}
async function main(){
  await host.retry();await guest.retry();
  peers.forEach(p=>p.emit('open'));
  links.forEach(l=>l.emit('open'));
  flush();synced(0);
  // 每张伙伴费用都不超过两点，后手首轮的四点能量可以连续出两张。
  const deck=[0,1,9,10,18,19,27,28].flatMap(n=>[n,n]);
  play(host,deck);
  loseRequest(deck);

  // 房主结束回合的快照丢失。访客没有待重发的请求，靠心跳补回。
  host.play(END);drop('state');
  assert.equal(guest.moves.length,2);
  advance(1500);synced(3);
  const old=loseRequest(move(0,0));
  assert.equal(board().players[1].played,1);
  advance(1500);

  // 房主已执行第二张牌，但应答丢失。重发到达时只回传快照。
  const sent=requests.length;
  guest.play(move(0,1));deliver();drop('state');
  assert.equal(guest.moves.length,4);
  assert.equal(host.moves.length,5);
  advance(3000);synced(5);
  assert.equal(requests.length,sent+2);
  assert.deepEqual(requests[sent],requests[sent+1]);
  assert.equal(board().players[1].played,2);
  play(guest,END);
  const stale=requests.at(-1);
  play(host,END);
  links[0].emit('data',copy(stale));flush();synced(7);
  assert.equal(board().turn,1,'迟到的结束回合不能跳过访客下一回合');

  while(!host.result){
    assert(host.moves.length<150);
    const g=board();
    play(g.turn?guest:host,g.bot());
  }
  guest.rematch();flush();
  assert(host.requested&&guest.waiting);
  host.rematch();drop('state');
  assert.equal(guest.round,1);
  advance(5000);synced(0);
  assert.equal(host.round,2);
  assert.equal(host.result,0);
  assert.equal(guest.color,1);
  play(guest,deck);play(host,deck);
  const cheap=board().players[0].hand.findIndex(id=>cards[id].cost===1);
  assert(cheap>=0);
  play(guest,move(cheap,1));
  // 上一局的请求步数与当前相同，且当前出牌合法。必须按局号拒绝。
  assert.equal(old.step,host.moves.length);
  assert(board().legal(old.pos));
  links[0].emit('data',copy(old));flush();synced(3);
  play(guest,END);play(host,END);
  host.close(false);guest.close(false);
  assert.equal(timers.size,0);
  console.log('通过牌组确认和出牌丢包、快照补发、重复操作去重、后续出牌与换先再战。');
}
main().catch(error=>{console.error(error);process.exitCode=1});
