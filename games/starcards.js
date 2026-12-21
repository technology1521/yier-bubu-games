(() => {
  'use strict';
  const {cards,valid,presets,presetNames,stage,battle,replay,END,move}=window.StarEngine;
  const {names,light,file,cloth,box,dot,path,gradient,text,number,glint,gem,heart,portrait,card,back,button,cream,gold,ink,dark}=StarArt;
  const {cos,sin,max,min,abs,floor,PI}=Math;
  const mint='#a2fada',blue='#99e7ff',storage='yibu.starcards.deck.v1',attempts=new Map();
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const guide='把伙伴拖到下方四个空位，或点牌再点目标。结束回合时从左向右进攻，对面无伙伴就直击星核。先打空对方星核获胜。';
  window.addParkGame('starcards','星光牌阵','谋略','组牌对战',guide,'拖牌上阵 · 点牌看技能 · 结束回合自动进攻',false,
    cards.slice(0,2).map(d=>[d.name,d.skill,d.desc]));
  window.parkRoles.starcards=cards.map(d=>[file(d.id),names[floor(d.id/9)]+' · '+d.name,
    d.skill+' · '+d.cost+' 费'+(d.hp?' · '+d.atk+' 攻 '+d.hp+' 血':' · 法术'),d.desc+'。']);

  const laneX=i=>72+112*i;
  function handPos(i,n,lift=false){
    const u=i-(n-1)/2,w=min(104,460/n),step=min(109,(452-w)/max(1,n-1));
    const v=u*step/90;
    return {x:lift?max(60,min(420,240+step*u)):240+step*u,y:493+v*v*3.7-(lift?23:0),a:lift?0:v*.065,w:lift?108:w};
  }
  function hitCard({x,y,a,w},px,py){
    const dx=px-x,dy=py-y;
    return abs(dx*cos(a)+dy*sin(a))<=w/2&&abs(dy*cos(a)-dx*sin(a))<=w*.7;
  }
  function rowAt(x,y){
    if(x<16||x>=464)return null;
    const lane=floor((x-16)/112);
    if(y>=66&&y<=195)return {own:false,lane};
    if(y>=228&&y<=357)return {own:true,lane};
    return null;
  }
  const school=id=>floor(id/9);
  function deckName(deck){
    const i=presets.findIndex(p=>p.every((id,k)=>id===deck[k]));
    return i<0?'自选牌组':presetNames[i];
  }
  window.register('starcards',api=>{
    const {level,duel:net}=api,stageInfo=stage(level);
    const attempt=attempts.get(level)||0;
    const seed=floor(api.random()*4294967296)^Math.imul(attempt,2654435761);
    if(!net)attempts.set(level,attempt+1);
    let deck=presets[0].slice(),deckUI=null,g,version,round=0,pending=false,sent=0;
    let t=0,selected=-1,drag=null,panel='',inspect=null,done=false,started=false;
    let notice='',until=0,fx=null,delay=0,deal=0,history=[];
    try{
      const saved=JSON.parse(localStorage.getItem(storage));
      if(valid(saved))deck=saved;
    }catch{}
    const me=()=>net?net.color-1:0;
    const us=()=>g.players[me()],enemy=()=>g.players[1-me()];
    const myTurn=()=>g&&g.winner===-1&&g.turn===me()&&!pending;
    const canPlay=()=>myTurn()&&delay<=0;
    const ready=()=>net&&net.moves.length===me()&&!pending;
    const picker=()=>cards[us().hand[selected]];
    const laneY=side=>side===me()?292:130;
    const site=(side,lane)=>lane<0?[69,side===me()?386:37]:[laneX(lane),laneY(side)];
    function tip(msg,duration=1.5){notice=msg;until=t+duration}
    function clearPick(){selected=-1;drag=null;until=0}
    function hud(){
      if(!g){
        api.hud('好友对决',me()?'后手':'先手',pending?'同步中':ready()?'确认牌组':'等待好友');
        return;
      }
      api.hud(net?(me()?'后手':'先手'):stageInfo.title,'第 '+g.round+' 轮',g.winner>=0?'战局结束':
        pending?'同步中':delay>0?'结算中':myTurn()?'轮到你':net?'好友出牌':'对手出牌');
    }
    function solo(){
      g=battle(level,[deck],seed);started=false;history=[];fx=null;deal=t;delay=0;hud();
    }
    function editDeck(){
      clearPick();
      if(g&&(started||net)){panel='list';return}
      if(!g&&(net.moves.length>me()||pending))return;
      deckUI=StarDeck.create({deck,card,sound:api.sound,close:()=>deckUI=null,save:d=>{
        deck=d.slice();deckUI=null;
        let saved=true;
        try{localStorage.setItem(storage,JSON.stringify(deck))}catch{saved=false}
        if(g)solo();
        tip(saved?'已装备 · '+deckName(deck):'存储不可用，牌组仅本次有效');
      }});
    }
    function send(m){
      if(!net.connected||pending||net.result)return;
      pending=true;sent=t;net.play(m);sync();hud();
    }
    function sync(){
      if(!net||version===net.moves&&round===net.round)return;
      const state=replay(net.moves,net.room,net.round);
      if(!state)return;
      const old=g,previousCount=version?.length,changed=round!==net.round;
      const newMove=!changed&&net.moves.length===previousCount+1;
      if(changed){
        history=[];fx=null;delay=0;panel='';deckUI=null;clearPick();
      }
      round=net.round;version=net.moves;pending=false;g=state.board;
      if(g){
        deck=version[me()].slice();deckUI=null;
        if(newMove&&old)animate(old.players,old.round);
        else if(!old||changed){deal=t;panel='';clearPick()}
        else if(version.length!==previousCount){fx=null;delay=0;clearPick()}
        if(g.winner>=0)panel='';
      }
      hud();
    }
    function act(m){
      if(pending||!g.legal(m))return;
      clearPick();
      if(net){if(myTurn())send(m);return}
      const before=g.players.map(p=>({...p,hand:p.hand.slice(),slots:p.slots.map(u=>u&&{...u})}));
      const n=g.round;
      g.apply(m);started=true;animate(before,n);hud();
    }
    // Keep the old board until each lane strikes. Subsequent decisions use the resolved state.
    function animate(before,n){
      clearPick();
      const events=[],play=g.events.find(e=>e.type==='play');
      let at=play ? .18 : 0,attacks=0;
      const actor=play?.side??g.events.find(e=>e.type==='attack'||e.type==='skip')?.side??(g.winner<0?1-g.turn:g.turn);
      for(const e of g.events){
        if(e.type==='attack'||e.type==='skip')at=.16+.3*attacks++;
        events.push({...e,at:e.type==='play'?0:at});
      }
      const who=actor===me()?'我方':'对手',hit=events.filter(e=>e.type==='hit'&&e.lane===-1&&e.side!==actor).reduce((s,e)=>s+e.amount,0);
      const line=play?cards[play.id].name+'  ·  '+(cards[play.id].target==='any'?'全场':'第 '+(play.lane+1)+' 路'):
        attacks?'进攻 '+attacks+' 路':'结束回合';
      history.unshift([n,who,line,hit]);history.length=min(10,history.length);
      fx={events,before,play,actor,age:0,duration:at+.48};
      delay=play?(myTurn() ? .28 : .74):at+.39;
      if(!net&&g.turn===1&&!play)delay+=.26;
      if(g.winner>=0)delay=at+.79;
      if(play)api.sound('tap');
    }
    function update(dt){
      t+=dt;sync();
      if(pending&&t-sent>9){pending=false;net.retry();return}
      if(done||!g||deckUI||(!net&&panel))return;
      if(fx){
        const start=fx.age;fx.age+=dt;
        const hit=fx.events.find(e=>e.type==='hit'&&e.at>start&&e.at<=fx.age);
        if(hit)api.sound(hit.side===me()?'bad':'hit');
        if(fx.age>fx.duration)fx=null;
      }
      if(delay>0){delay=max(0,delay-dt);if(delay===0)hud()}
      if(net||delay>0)return;
      if(g.winner>=0){
        done=true;
        const won=g.winner===0&&us().played>0;
        const score=(18-enemy().hp)*50+us().hp*30+(won?1000+max(0,18-g.round)*75:0);
        api.end(score,won,(g.winner===2?'平局':won?'击破星核':'星核熄灭')+' · '+g.round+'轮 '+us().played+'张牌');
      }else if(g.turn===1)act(g.bot());
    }
    if(net)sync();else solo();

    function available(i){return canPlay()&&[0,1,2,3].some(lane=>g.legal(move(i,lane)))}
    function target(own,lane){
      const d=picker();
      return canPlay()&&d&&g.legal(move(selected,lane))&&(d.target==='any'||own===(d.target!=='enemy'));
    }
    function prompt(){
      const d=picker();
      if(delay>0)return '正在结算';
      if(!myTurn())return pending?'同步中…':'等待对手结束回合';
      if(d.cost>us().mana)return '能量不足 · 还差 '+(d.cost-us().mana)+' 点';
      if(!available(selected))return {empty:'上阵位已满',ally:'先放一名己方伙伴',enemy:'对手场上还没有伙伴'}[d.target];
      return {empty:'选择下方空位上阵',ally:'选择己方伙伴',enemy:'选择上方敌方伙伴',any:'点下方任意一路施放法术'}[d.target];
    }
    function choose(i){
      if(!cards[us().hand[i]])return;
      clearPick();selected=i;api.sound('tap');
    }
    function place(own,lane){
      if(!target(own,lane)){
        const d=picker();
        tip(available(selected)&&own===(d.target!=='enemy')?
          d.hp?'这里已有伙伴，选一个空位':'这里没有伙伴，请选发光的目标':prompt());
        return;
      }
      act(move(selected,lane));
    }
    function handAt(x,y){
      if(selected>=0&&hitCard(handPos(selected,us().hand.length,true),x,y))return selected;
      for(let i=us().hand.length-1;i>=0;i--){
        if(i!==selected&&hitCard(handPos(i,us().hand.length),x,y))return i;
      }
      return -1;
    }
    function down(x,y){
      sync();
      if(deckUI){deckUI.down(x,y);return}
      if(panel){panel='';return}
      if(!g){
        if(y>550&&y<626){
          if(x<180)editDeck();
          else if(ready())send(deck.slice());
        }
        return;
      }
      if(g.winner>=0||done)return;
      drag=null;
      if(y>=586){
        clearPick();
        if(x<119)editDeck();
        else if(x>=362)panel='help';
        else panel='history';
        return;
      }
      if(y>=360&&y<416&&x>312){finishTurn();return}
      const index=handAt(x,y);
      if(index>=0){
        const again=index===selected;
        choose(index);drag={x,y,x0:x,y0:y,again,active:false};
        return;
      }
      const spot=rowAt(x,y);
      if(selected>=0){
        if(spot&&spot.own===(picker().target!=='enemy'))place(spot.own,spot.lane);
        else clearPick();
        return;
      }
      if(spot){
        const u=(spot.own?us():enemy()).slots[spot.lane];
        if(u){inspect={...u};panel='unit'}
        else tip(spot.own?'先选一张手牌，再点这里':'上方是对方的阵地');
      }
    }
    function motion(x,y){
      if(!drag)return;
      drag.x=x;drag.y=y;
      if(Math.hypot(x-drag.x0,y-drag.y0)>9)drag.active=true;
    }
    function up(x,y){
      if(!drag)return;
      motion(x,y);
      const {active,again}=drag;drag=null;
      if(!active){if(again)clearPick();return}
      const spot=rowAt(x,y);
      if(spot)place(spot.own,spot.lane);
      else clearPick();
    }
    function finishTurn(){
      if(!myTurn())return;
      if(delay>0){tip('正在结算',.35);return}
      act(END);
    }
    function key(k){
      sync();
      if(deckUI){deckUI.key(k);return}
      if(panel){panel='';return}
      k=k.toLowerCase();
      if(!g){
        if(k==='b')editDeck();
        if(k==='enter'&&ready())send(deck.slice());
        return;
      }
      if(done||g.winner>=0)return;
      if(k==='x')clearPick();
      else if(k==='h'){clearPick();panel='help'}
      else if(k==='b')editDeck();
      else if(k==='enter')finishTurn();
      else if(/^[1-7]$/.test(k))choose(+k-1);
      else if(selected>=0&&'asdf'.includes(k))place(picker().target!=='enemy','asdf'.indexOf(k));
    }
    function title(c,str,y){
      glint(c,66,y,12);glint(c,414,y,12);
      text(c,str,240,y,27,gold,320);
    }
    function lineup(c,arr){
      arr.forEach((id,i)=>card(c,id,42+108*(i%4),89+107*floor(i/4),73));
    }
    function readyScreen(c){
      const locked=net.moves.length>me();
      const showing=locked?net.moves[me()]:deck;
      title(c,'好友对决 · '+deckName(showing),37);
      text(c,(me()?'你是后手':'你是先手')+'  ·  '+(locked?'牌组已锁定':'确认你的出战牌组'),240,68,17,mint);
      lineup(c,showing);
      text(c,t<until?notice:ready()?'点组牌可切换预设或自由搭配':pending?'正在同步牌组…':locked?'等待好友确认牌组':'等先手确认时，可以先组牌',240,536,17,cream,438);
      button(c,24,553,139,57,'组牌',false,locked||pending);
      button(c,179,553,277,57,ready()?'确认出战':'等待好友',true,!ready(),22);
    }
    function overlay(c){
      box(c,0,0,480,640,0,'#06181eeb');
      if(panel==='unit'){
        card(c,inspect.id,141,54,198,inspect);
        const d=cards[inspect.id];
        title(c,d.name+' · '+d.skill,376);
        text(c,d.desc,240,422,20,cream,433);
        text(c,'攻击 '+inspect.atk+'   生命 '+inspect.hp+'/'+inspect.max+'   护盾 '+inspect.shield,240,470,20,mint);
        if(inspect.frozen)text(c,'冻结中 · 跳过下一次攻击',240,512,18,blue);
      }else if(panel==='list'){
        title(c,deckName(deck),37);
        text(c,'牌库 '+us().deck.length+'    手牌 '+us().hand.length+'    弃牌 '+us().discard.length,240,68,18,mint);
        lineup(c,deck);
        text(c,'下次出战前可以重新组牌',240,536,18,mint);
      }else if(panel==='history'){
        title(c,'最近战报',63);
        if(!history.length)text(c,'出牌后，这里会记录双方行动',240,254,19);
        history.forEach(([round,who,line,hit],i)=>{
          const y=124+i*43;
          box(c,20,y-19,440,38,7,'#18434c');
          text(c,round+' 轮',55,y,16,cream,56);
          text(c,who,115,y,17,who==='我方'?mint:'#ffb49e');
          text(c,line,156,y,17,cream,205,'left');
          if(hit)text(c,'星核 −'+hit,410,y,17,gold);
        });
      }else{
        title(c,'星光牌阵',50);
        const lines=[
          ['击破星核','双方星核各 18 血，先把对手打到 0 获胜。'],
          ['拖动出牌','拖到发光位置，或点手牌看技能再点目标。','蓝钻是费用，金色是攻击，红心是生命。'],
          ['四路进攻','结束回合，从左向右攻击同列敌人。','前方空着就打星核。护盾先挡伤，冻结停攻一次。'],
          ['补牌与能量','首轮 3 费，逐轮加 1 至 8，后手前 3 轮多 1。','随后每轮摸 2 张，满 7 张先换掉最左一张。','牌库空时重洗弃牌。第 11 轮末起双方递增扣血。'],
          ['键盘操作','1–7 选牌，A S D F 选路，X 取消，回车结束回合。']
        ];
        let y=91;
        for(const [label,...parts] of lines){
          text(c,label,29,y,20,mint,420,'left');y+=29;
          for(const s of parts){text(c,s,29,y,17,cream,423,'left',500);y+=27}
          y+=13;
        }
      }
      button(c,132,565,216,49,'返回牌桌',true);
    }
    function cores(c){
      for(const side of [1-me(),me()]){
        const own=side===me(),p=g.players[side],y=own?386:37;
        const id=own?(me()?0:1):net?(me()?1:0):cards.find(d=>d.name===stageInfo.name).id;
        let hp=p.hp;
        if(fx)for(const e of fx.events)if(e.side===side&&e.lane<0&&e.at>fx.age){
          if(e.type==='hit')hp+=e.amount;
          if(e.type==='heal')hp-=e.amount;
        }
        box(c,16,y-23,137,47,22,'#082b32ef','#a59b60',1.2);
        portrait(c,id,40,y,24);heart(c,68,y+6,18);number(c,hp,68,y+7,20);
        text(c,own?'我方':net?'好友':stageInfo.name,115,y-7,15,!own&&!net&&stageInfo.boss?gold:cream,62);
        if(!own&&!net&&stageInfo.boss)path(c,'M22 20L18 6L29 13L37 3L44 13L56 6L52 20Z',gold,'#714020',1.5);
        box(c,88,y+8,54,7,3.5,'#280f21');
        if(hp>0)box(c,88,y+8,hp*3,7,3.5,own?'#77ec8b':'#fc7066');
        if(!own){
          const n=p.hand.length,step=min(22,125/max(n-1,1));
          for(let i=0;i<n;i++){
            const v=i-(n-1)/2;
            c.save();c.translate(250+step*v,23-1.45*v*v);c.rotate(-v*.084);
            back(c,-23,-32,46);c.restore();
          }
          text(c,'牌库 '+p.deck.length,407,23,15,mint,100);
          gem(c,379,48,12);text(c,p.mana+' / '+p.cap,423,48,19,blue,53);
        }else{
          gem(c,184,385,21);number(c,p.mana,184,386,26);
          text(c,'能量 '+p.mana+' / '+p.cap,257,375,17,blue,95);
          const w=min(19,92/p.cap);
          for(let i=0;i<p.cap;i++)box(c,257+(i-p.cap/2)*w+1,392,w-2,8,2,
            i<p.mana?gradient(c,392,8,'#b6fcff','#13a6ff'):'#072a3e','#7ddaff',.8);
          const off=!myTurn()||delay>0;
          if(!off&&!g.options().length)box(c,315,358,151,56,16,'#ffc94b40','#ffee9f',2);
          button(c,320,363,141,45,g.winner>=0?'对局结束':pending?'同步中':delay>0?'结算中':myTurn()?'结束回合':'对手回合',true,off,20);
        }
      }
    }
    function slots(c){
      const hover=drag?.active&&rowAt(drag.x,drag.y);
      for(const side of [1-me(),me()]){
        const own=side===me(),y=laneY(side);
        for(let i=0;i<4;i++){
          const x=laneX(i),valid=target(own,i),over=valid&&hover&&hover.own===own&&hover.lane===i;
          let unit=g.players[side].slots[i],lunge=0;
          if(fx){
            for(const e of fx.events){
              if(e.lane!==i||e.side!==side)continue;
              const age=fx.age-e.at;
              if(age<0&&e.type!=='attack')unit=fx.before[side].slots[i];
              if(e.type==='attack'&&abs(age)<.15&&!reduce)lunge=(own?-1:1)*24*cos(age*PI/.3);
            }
            if(fx.play?.side===side&&fx.play.lane===i&&cards[fx.play.id].hp&&fx.age<.18)unit=null;
          }
          c.save();
          if(valid){
            c.shadowColor=over?cream:mint;c.shadowBlur=over?30:16;
            box(c,x-48,y-63,96,126,11,over?'#eed466ab':'#6dffbe46',over?cream:mint,over?4:2.5);
          }else{
            box(c,x-47,y-61,94,122,11,own?'#052e3580':'#10293786',own?'#a1dbb872':'#ffc5a66b',1.4);
            c.setLineDash([4,5]);box(c,x-42,y-56,84,112,8,null,own?'#b2ffdf50':'#f6ceae42');c.setLineDash([]);
          }
          if(unit){
            card(c,unit.id,x-43,y-60+lunge,86,unit);
            if(valid)glint(c,x+33,y-44,12,cream);
          }else{
            c.translate(x,y);
            const tint=valid?cream:own?'#b4ead1a6':'#dcb8918c';
            path(c,'M0 -36L25 0L0 36L-25 0Z',null,valid?mint:tint,1.2);
            if(own||valid){
              path(c,'M-11 0H11M0 -11V11',null,tint,3.4);
            }else{
              path(c,'M-12 -10L0 -14L12 -10L11 3Q10 10 0 17Q-10 10 -11 3Z',null,tint,2);
              glint(c,0,0,8,tint);
            }
            glint(c,0,-37,5,tint);glint(c,0,37,5,tint);
          }
          c.restore();
        }
      }
    }
    function divider(c){
      const play=fx?.play;
      const line=g.winner>=0?(g.winner===2?'平局':g.winner===me()?'对方星核已击破':'我方星核已熄灭'):
        t<until?notice:selected>=0?prompt():play?(play.side===me()?'我方':'对手')+'打出 · '+cards[play.id].name:
        fx&&fx.events.some(e=>e.type==='attack')?(fx.actor===me()?'我方':'对手')+'进攻':
        !myTurn()?pending?'同步中…':'对手正在出牌':!g.options().length?'结束回合，伙伴自动进攻':
        !us().played?'把手牌拖到下方空位':'点牌看技能 · 拖牌上阵';
      path(c,'M17 211H463',null,'#edc881',1.4);
      for(const x of [30,58,422,450])glint(c,x,211,x===30||x===450?5:9);
      path(c,'M71 211L92 195H388L409 211L388 227H92Z',dark,'#d6b46b',1.6);
      glint(c,95,211,7);glint(c,385,211,7);
      text(c,line,240,212,18,selected>=0?mint:gold,272);
    }
    function hand(c){
      const n=us().hand.length;
      const drawOne=(i,raised)=>{
        if(raised&&drag?.active)return;
        const {x,y,w,a}=handPos(i,n,raised);
        const drawn=fx?.events.find(e=>e.type==='draw'&&e.side===me()&&e.slot===i);
        const clock=drawn?fx.age-drawn.at:t-deal-i*.055;
        if(clock<0&&!reduce&&selected<0)return;
        const fly=reduce||selected>=0?0:1-min(1,max(0,clock/.28));
        c.save();c.translate(x+(444-x)*fly*fly,y+224*fly*fly);c.rotate(a+fly*.6);
        if(raised||available(i)){
          c.shadowBlur=raised?22:12;c.shadowColor=raised?gold:mint;
          box(c,-w/2-1,-w*.7-1,w+2,w*1.4+2,10,dark,raised?gold:mint,raised?3.6:2);
          c.shadowBlur=0;
        }
        card(c,us().hand[i],-w/2,-w*.7,w);
        if(myTurn()&&!raised&&cards[us().hand[i]].cost>us().mana)box(c,-w/2,-w*.7,w,w*1.4,9,'#14223263');
        c.restore();
      };
      for(let i=0;i<n;i++)if(i!==selected)drawOne(i,false);
      if(selected>=0)drawOne(selected,true);
      if(!n)text(c,'手牌已用完，下轮补牌',240,500,19,mint);
      button(c,21,588,97,35,net||started?'牌组':'组牌',false,false,17);
      button(c,362,588,97,35,'玩法',false,false,17);
      text(c,'牌库 '+us().deck.length+'   ·   战报  ›',240,608,17,cream,218);
    }
    function preview(c){
      const d=picker();
      if(drag?.active){
        const {x,y}=drag;
        const legal=rowAt(x,y);
        const held=legal&&target(legal.own,legal.lane);
        c.save();c.globalAlpha=.91;c.translate(max(48,min(432,x)),y-29);c.rotate(held?0:-.09);
        c.shadowColor=held?gold:ink;c.shadowBlur=16;
        card(c,d.id,-46,-64.4,92);c.restore();return;
      }
      const y=d.target==='enemy'?230:9,tint=light[school(d.id)],w=d.target==='enemy'?84:122;
      const x=w+40,h=w*1.4+12;
      box(c,14,y,452,h,14,'#091f2cfb',tint,1.9);
      card(c,d.id,22,y+6,w);
      text(c,d.name+'  ·  '+d.skill,x,y+h*.2,23,tint,411-x,'left');
      text(c,'×',439,y+24,26,cream);
      const lines=d.desc.match(/.{1,14}/g);
      lines.forEach((s,i)=>text(c,s,x,y+h*.46+i*24,19,cream,453-x,'left',500));
      text(c,names[school(d.id)]+'   '+d.cost+' 费   '+(d.hp?'伙伴  ·  '+d.atk+' 攻  '+d.hp+' 血':'法术'),x,y+h*.84,17,mint,453-x,'left');
    }
    function effects(c){
      if(!fx)return;
      const floating=new Map();
      for(const e of fx.events){
        const age=fx.age-e.at,[x,y]=site(e.side,e.lane);
        if(e.type==='attack'&&abs(age)<.15){
          const [tx,ty]=site(1-e.side,e.to);
          const p=min(1,1+age/.15);
          c.save();
          c.globalAlpha=age>0?1-age/.15:1;
          c.strokeStyle='#ffe585';c.lineWidth=4;c.lineCap='round';
          c.beginPath();c.moveTo(x,y);c.lineTo(x+(tx-x)*p,y+(ty-y)*p);c.stroke();
          glint(c,x+(tx-x)*p,y+(ty-y)*p,18,cream);c.restore();
        }
        if(age<0||age>.46)continue;
        if(e.type==='play'){
          const d=cards[e.id],own=e.side===me(),p=reduce?1:min(1,age/.18);
          if(!reduce&&age>.13){
            const hue=light[school(e.id)],r=(age-.13)/.33;
            c.save();c.globalAlpha=sin(r*PI);
            c.translate(x,d.target==='enemy'?laneY(1-e.side):y);
            dot(c,0,0,30+32*r,null,hue,3*(1-r));
            for(let j=0;j<8;j++){
              c.rotate(PI/4);
              glint(c,(36+29*r)*cos(r), (36+29*r)*sin(r),7,hue);
            }
            c.restore();
          }
          if(d.hp&&p>=1)continue;
          const origin=own?handPos(e.slot,fx.before[e.side].hand.length):{x:240,y:17};
          const ty=d.target==='enemy'?laneY(1-e.side):y;
          const w=d.hp?98-12*p:92+17*sin(p*PI);
          c.save();c.translate(origin.x+(x-origin.x)*p,origin.y+(ty-origin.y)*p);
          c.globalAlpha=age>.2?max(0,1-(age-.2)*4):1;
          card(c,e.id,-w/2,-w*.7,w);c.restore();
          continue;
        }
        const n=e.amount;
        const label={hit:n?'−'+n:'格挡',shield:'盾 +'+n,heal:'+'+n,grow:'血 +'+n,buff:'攻 '+(n>0?'+':'')+n,
          freeze:'冻结',skip:'停攻',shatter:'破盾',return:'回手'}[e.type];
        if(!label)continue;
        const key=e.side+'-'+e.lane,row=floating.get(key)||0;
        floating.set(key,row+1);
        const color=e.type==='hit'&&n?'#ffaf98':e.type==='shield'||e.type==='freeze'?blue:mint;
        c.save();c.translate(x,y);c.globalAlpha=min(1,(.46-age)*6);
        if(!reduce)for(let i=0;i<8;i++){
          glint(c,(13+age*111)*sin(i*PI/4),(13+age*111)*cos(i*PI/4),6,color);
        }
        c.translate(e.lane<0?-13+row*66:0,(y<60?10:-7)+(e.lane<0?0:row*28)-(reduce?0:age*50));
        box(c,-39,-15,78,30,10,'#081f32ef',color,1.6);
        text(c,label,0,1,21,color,71);c.restore();
      }
    }
    function draw(c){
      if(deckUI){deckUI.draw(c,t);return}
      cloth(c,reduce?0:t);
      if(!g){readyScreen(c);return}
      cores(c);slots(c);divider(c);hand(c);effects(c);
      if(selected>=0)preview(c);
      if(panel)overlay(c);
    }
    return {update,draw,down,move:motion,up,key};
  });
})();
