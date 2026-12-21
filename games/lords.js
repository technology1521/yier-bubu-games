(() => {
  'use strict';
  const {battle,soloSeed,stage,replay,jobs,cards,skillMove,cardMove,END,SKILL}=window.LordBattle;
  const heroes=window.LordHeroes,images=[];
  const {min,max,sin,cos,PI,floor}=Math;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const colors=['#8ecaff','#96e0b8','#ffab83','#ddb0ff'];
  const bg=['#214571','#1b594c','#893d39','#653f77'];
  const gold='#ffda86',paper='#fff4d7',muted='#b4c8df',ink='#131e34';
  const roleColors=['#ffcd65','#97e5c7','#ff9e8e','#dcb4ff'];
  const imageName=i=>'lords-'+String(i).padStart(2,'0');
  function photo(c,id,x,y,w){
    if(!images[id]){
      const im=new Image();im.src='art/roles/'+imageName(id)+'.webp';images[id]=im;
    }
    if(images[id].naturalWidth)c.drawImage(images[id],x-w*.5,y-w*.6,w,w*1.2);
  }
  const profileKey='yibu.lords.pick.v1',attempts=new Map();
  const guide='点手牌或主动技，再点发光的武将。点武将可查技能。避锋自动防御，结束回合后留前六张牌。';
  window.addParkGame('lords','萌将风云录','谋略','五人身份卡牌',guide,
    '点牌再点目标 · 点武将查看技能 · 好友局双人对决',false,
    heroes.slice(0,2).map(h=>[h.name,h.skill,h.desc]));
  window.parkRoles.lords=heroes.map((h,i)=>[imageName(i),h.faction+' · '+h.name,
    h.skill+' / '+h.passive,'主动 · '+h.desc+'。被动 · '+h.trait+'。']);
  window.register('lords',api=>{
    const net=api.duel,level=api.level,s=stage(level),me=()=>net?net.color-1:0;
    const base=floor(api.random()*4294967296);
    let t=0,pick,board,waiting=false,version,round=0,selected=null,overlay='',focus=0;
    let delay=0,elapsed=0,notice='',until=0,speed=1,done=false,frame=null;
    let pending=false,stamp=0,initial=0;
    try{
      const n=Number(localStorage.getItem(profileKey));
      if(Number.isInteger(n)&&heroes[n])initial=n;
    }catch{}
    const caption=p=>heroes[p.hero].name;
    const myself=()=>board.players[me()];
    const others=()=>board.players.filter(p=>p.id!==me());
    const mine=()=>board&&board.turn===me()&&board.winner<0&&!pending;
    const human=()=>net?(me()?'后手':'先手'):s.identity;
    function tip(msg,seconds=1.65){notice=msg;until=t+seconds}
    function choose(id){
      if(waiting||board||pending)return;
      initial=id;
      try{localStorage.setItem(profileKey,String(id))}catch{}
      api.sound('good');
      if(net){send(id);return}
      const attempt=attempts.get(level)||0;
      board=battle(level,[id],soloSeed(level,id,attempt,base));
      attempts.set(level,attempt+1);
      tip(level<=5?'先点手牌或技能，再点发光的目标':s.weather,2.6);
      hud();
    }
    function camp(){
      board=null;overlay='';selected=null;pending=false;done=false;frame=null;
      pick=window.LordPick.create({api,duel:!!net,level,role:human(),initial,photo,select:choose,
        quest:net?'轮流出牌，率先击倒对手':s.goal});
    }
    function hud(){
      if(!board){
        api.hud(net?'好友对决':s.title, human(),waiting?'等待好友':'选择武将');
        return;
      }
      api.hud(human()+' · '+caption(myself()),'第 '+board.round+' 轮',
        board.winner>=0?'战局结束':pending?'同步中':mine()?'轮到你':net?'好友出牌':caption(board.players[board.turn])+' 行动');
    }
    function changed(old){
      selected=null;until=0;elapsed=0;
      if(!board)return;
      const prev=old?.players;
      frame=board.last?{...board.last,diff:board.players.map((p,i)=>prev?p.hp-prev[i].hp:0)}:null;
      if(frame?.diff[me()]<0)api.sound('bad');
      else if(frame?.diff.some(n=>n<0))api.sound('hit');
      else if(frame?.skill)api.sound('good');
      else api.sound('tap');
      delay=board.winner>=0?1.5:board.last?.label==='收兵'?.4:.69;
      hud();
    }
    function sync(){
      if(!net||version===net.moves&&round===net.round)return;
      if(round!==net.round){camp();round=net.round}
      const prev=board;
      const record=replay(net.moves,net.room,net.round);
      if(!record)return;
      pending=false;version=net.moves;board=record.board;
      waiting=!board&&record.turn!==net.color;
      changed(prev);hud();
    }
    function send(move){
      if(!net.connected||pending||net.result||waiting)return;
      pending=true;stamp=t;
      net.play(move);sync();hud();
    }
    function act(move){
      if(!board||board.winner>=0)return;
      if(net){if(mine()&&board.legal(move))send(move);return}
      const prev={players:board.players.map(p=>({hp:p.hp}))};
      if(board.apply(move)){
        changed(prev);
        if(move===END&&!board.participated&&board.last.from===0)
          tip('至少出一张牌或发动一次技能，阵营胜利才算过关',2.5);
      }
    }
    function update(dt){
      t+=dt;elapsed+=dt;
      sync();
      if(net&&pending&&t-stamp>4){
        pending=false;net.retry();hud();
      }
      if(!board||net||done||overlay)return;
      if((delay-=dt*speed)>0)return;
      if(board.winner>=0){
        done=true;
        const p=myself(),won=board.won();
        const score=p.dealt*45+p.kills*180+(won?900+max(0,14-board.round)*65+p.hp*25:0);
        const victor=['主帅与近卫胜出','','义军胜出','孤狼独胜','孤狼已退场'][board.winner];
        const report=board.participated?board.round+' 轮 · '+caption(p)+' 造成 '+p.dealt+' 点伤害':
          '本局未参战，至少出一张牌或发动一次技能才能过关';
        api.end(score,won,victor+' · '+report);
      }else if(!mine())act(board.bot());
    }
    function item(){
      if(selected===null)return null;
      return selected===SKILL?heroes[myself().hero]:cards[myself().hand[selected]];
    }
    function command(id){return selected===SKILL?skillMove(id):cardMove(selected,id)}
    function allowed(p){return mine()&&selected!==null&&board.legal(command(p.id))}
    function select(n){
      if(!mine()){tip('轮到自己时才可出牌');return}
      const a=myself(),skill=n===SKILL;
      if(!skill&&!cards[a.hand[n]])return;
      if(selected===n){selected=null;until=0;return}
      if(skill){
        if(a.locked){tip('主动技已被封锁，可用驰援解除');return}
        if(a.cast){tip('本回合已经使用过主动技');return}
        if(a.energy<heroes[a.hero].cost){tip('士气不足，下回合开始会恢复');return}
      }else{
        if(a.hand[n]===1){tip('避锋 · 保留在手中，受到普通攻击时自动使用');return}
        if(!a.actions){tip('行动已用完，仍可发动主动技或结束回合');return}
      }
      selected=n;until=0;
      if(!board.players.some(allowed)){selected=null;tip('现在没有可用的目标');return}
      api.sound('tap');
    }
    function target(p){
      if(!p)return;
      if(selected===null){overlay='info';focus=p.id;return}
      if(allowed(p))act(command(p.id));
      else tip('请选择金框标出的目标');
    }
    function seat(p){
      if(p===myself())return {x:12,y:324,w:277,h:110};
      if(net)return {x:116,y:49,w:248,h:174};
      return {x:10+116*(p.id-1),y:49,w:111,h:174};
    }
    function hand(){
      const cards=myself().hand;
      const step=min(79,460/max(cards.length,1));
      return cards.map((v,i)=>({x:240+(i-cards.length/2)*step+1,y:493-(selected===i?9:0),w:step-3,h:85,id:v}));
    }
    function down(x,y){
      if(!board){if(!waiting&&!pending)pick.down(x,y);return}
      if(overlay){overlay='';return}
      if(board.winner>=0||pending)return;
      if(y>=585){
        if(x<106)overlay='log';
        else if(x<210)overlay='guide';
        else if(x<312){
          if(selected!==null)selected=null;
          else if(!net)speed=speed===1?2:1;
          else{overlay='info';focus=me()}
        }else if(mine())act(END);
        return;
      }
      if(y>=476){
        const i=hand().findIndex(r=>x>=r.x-1&&x<=r.x+r.w+2);
        if(i>=0)select(i);return;
      }
      if(x>=296&&y>=320&&y<=438){select(SKILL);return}
      for(const p of board.players){
        const r=seat(p);
        if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h){target(p);return}
      }
      selected=null;
    }
    function key(k){
      if(!board){if(!waiting&&!pending)pick.key(k);return}
      if(overlay){overlay='';return}
      const code=k.toLowerCase();
      if(code==='h')overlay='guide';
      if(code==='b')overlay='log';
      if(code==='q')select(SKILL);
      if(code==='x')selected=null;
      if(k==='Enter'&&mine())act(END);
      if(/^[0-9]$/.test(k))select((Number(k)+9)%10);
      if('asdfg'.includes(code)&&code.length===1)target([myself(),...others()]['asdfg'.indexOf(code)]);
    }
    function draw(c){
      if(!board){pick.draw(c,t,waiting||pending);return}
      const g=board,a=myself(),hero=heroes[a.hero],turn=g.players[g.turn];
      c.save();c.lineCap=c.lineJoin='round';c.textBaseline='middle';
      function gradient(y,h,from,to){
        const grad=c.createLinearGradient(0,y,0,y+h);
        grad.addColorStop(0,from);grad.addColorStop(1,to);return grad;
      }
      function fill(shape,col,line,w=1.35){
        if(col){c.fillStyle=col;c.fill(shape)}
        if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(shape)}
      }
      function box(x,y,w,h,r,clr,line,size){
        const p=new Path2D();p.roundRect(x,y,w,h,r);fill(p,clr,line,size);
      }
      function path(d,col,line,size){fill(new Path2D(d),col,line,size)}
      function disc(x,y,r,col,line,size){
        const p=new Path2D();p.arc(x,y,r,0,PI*2);fill(p,col,line,size);
      }
      function label(str,x,y,size,col=paper,align='center',width=458,weight=700){
        c.font=weight+' '+size+'px "Microsoft YaHei",system-ui,sans-serif';
        c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y,width);
      }
      function btn(x,w,msg,primary=false,off=false){
        box(x,588,w,43,11,off?'#243550':primary?gradient(588,43,'#de5740','#a22926'):'#263b5b',off?'#415375':primary?gold:'#6583a8',1.6);
        label(msg,x+w/2,610,18,off?'#8491a6':paper,'center',w-8);
      }
      function identity(p){
        return net?(p.id?'后手':'先手'):g.canSee(a,p)?jobs[p.role]:p.signal<0?'疑攻':p.signal>0?'疑守':'未知';
      }
      function strip(p,x,y,w){
        box(x,y,w,10,5,'#080f1c','#081630');
        if(p.hp)box(x+1,y+1,(w-2)*p.hp/p.max,8,4,p.hp<=2?'#ff755a':'#70ddad');
        for(let j=1;j<p.max;j++)box(x+j*w/p.max,y+1,1.3,8,0,'#14252c88');
      }
      function marks(p){
        return [p.burn?'燃'+p.burn:'',p.silence||p.locked?'封':'',p.power?'攻+'+p.power:''].filter(Boolean).join(' ');
      }
      // Keep the effect inside the portrait so that stats and the battle log stay readable.
      function strike(p,x,y){
        if(!frame||frame.label==='收兵'||reduced?.matches||elapsed>.55)return;
        const casting=p.id===frame.from&&frame.skill;
        if(!casting&&p.id!==frame.to)return;
        const u=elapsed/.55,burst=1-(1-u)**3;
        const hit=frame.diff[p.id]<0;
        const hue=casting?gold:hit?'#ff8354':'#79efdb';
        c.save();c.translate(x,y);
        c.globalAlpha*=1-u;
        disc(0,0,17+burst*28,hue+'29',hue,3-u*2);
        if(casting){
          c.rotate(u*1.2);
          for(let i=0;i<8;i++){
            c.rotate(PI/4);
            const r=18+burst*24;
            path('M-4 '+r+' l4 -9 4 9 -4 8 Z',gold,paper,1);
          }
        }else if(hit){
          path('M-36 26Q-3 12 34 -36Q6 13 -36 26',paper,hue,2);
        }else{
          for(let j=0;j<5;j++){
            const th=j*PI*.4;
            disc(cos(th)*28,sin(th)*28-10*u,3.5,paper,hue,1);
          }
        }
        c.restore();
      }
      function player(p){
        const {x,y,w,h}=seat(p),i=floor(p.hero/8),light=allowed(p);
        const color=light?gold:!p.hp?'#666e81':p===turn?colors[i]:'#7188a3';
        const mid=x+w/2;
        const effect=frame?.diff[p.id]||0;
        c.save();
        if(effect<0&&elapsed<.24&&!reduced?.matches)c.translate(4*sin(elapsed*120),0);
        if(!p.hp)c.globalAlpha=.52;
        box(x,y,w,h,13,gradient(y,h,bg[i],ink),color,light||p===turn?3:1.1);
        if(light)box(x+4,y+4,w-8,h-8,10,null,'#fff5af',1.1+.7*sin(6*t));
        if(p!==a){
          const seen=g.canSee(a,p),badge=seen&&!net?roleColors[p.role]:paper;
          box(x+5,y+5,44,22,7,seen?badge:'#152238',seen?null:'#637892');
          label(identity(p),x+27,y+16,15,seen?ink:muted);
          label('牌 '+p.hand.length,x+w-27,y+16,15,paper);
          photo(c,p.hero,mid,y+73+(p===turn?sin(t*4)*2:0),80);
          strike(p,mid,y+66);
          box(x+4,y+103,w-8,65,[0,0,10,10],'#101c31ef');
          label(caption(p),mid,y+116,19,light?gold:paper);
          strip(p,x+9,y+131,w-18);
          label('体 '+p.hp+'   甲 '+p.shield,mid,y+155,15,muted);
          if(marks(p)){
            box(mid-43,y+81,86,21,7,'#7a322de6');label(marks(p),mid,y+92,14,paper,'center',81);
          }
          if(!p.hp){box(mid-36,y+47,72,35,8,ink,gold);label('退场',mid,y+64,19,gold)}
        }else{
          photo(c,p.hero,x+51,y+55,82);
          strike(p,x+51,y+55);
          label(caption(p),x+104,y+22,21,paper,'left',85);
          label(human(),x+259,y+22,17,gold,'right');
          strip(p,x+104,y+40,155);
          label('体力 '+p.hp+'/'+p.max+'    甲 '+p.shield,x+104,y+67,16,paper,'left',161);
          label('士气 '+p.energy+' / 4',x+104,y+91,16,colors[i],'left',93);
          label(marks(p),x+265,y+91,14,'#ffad87','right',69);
        }
        if(effect&&elapsed<.76){
          const cy=y+66-45*elapsed;
          box(mid-23,cy-17,46,34,11,effect<0?'#ae3528':'#186152',paper);
          label((effect>0?'+':'')+effect,mid,cy,24);
        }
        c.restore();
      }
      function panel(){
        box(0,0,480,640,0,'#050d21ca');
        box(17,34,446,572,23,gradient(34,572,'#253e61','#101a31'),gold,2);
        if(overlay==='info'){
          const p=g.players[focus],u=heroes[p.hero];
          photo(c,p.hero,240,147,150);
          label(u.faction+' · '+u.name+'   '+identity(p),240,255,24,gold);
          label('体力 '+p.hp+'/'+p.max+'    护甲 '+p.shield+'    士气 '+p.energy+'    手牌 '+p.hand.length,240,292,17);
          label('主动 · '+u.skill+'   '+u.cost+' 士气',40,344,20,gold,'left');
          label(u.desc,40,382,18,paper,'left',400);
          label('被动 · '+u.passive,40,436,20,colors[floor(p.hero/8)],'left');
          label(u.trait,40,474,18,paper,'left',400);
          label(marks(p),240,514,17,'#ffb79b');
        }else if(overlay==='log'){
          label('战局记录',240,80,25,gold);
          g.history.slice(-13).forEach((line,i)=>label(line,42,125+31*i,17,i%2?muted:paper,'left',400));
        }else{
          label(human()+' · '+(net?'双人对决':s.title),240,79,25,gold);
          const rows=[net?'击倒对方即可获胜。先手首轮只有 1 行动。':s.goal,
            net?'双方各增 5 点体力，后手额外获得 1 士气。':s.weather,
            '点手牌或主动技，再点金框目标。点头像看技能。',
            '每回合摸 2 张牌，恢复 1 士气。主动技不耗行动。',
            '避锋自动抵消突击或急袭，护甲可抵挡伤害。',
            '回合末保留最左 6 张牌。第 11 轮开始额外掉血。',
            net?'双方轮流行动，等待对手时仍可查看记录。':'疑攻、疑守指可能攻击或保护主帅，侦察可查明。',
            net?'先手与后手会在再战时互换。':'有人退场，存活的孤狼获得 1 甲并摸 1 张牌。',
            '数字键选牌，Q 选技能，X 取消，回车结束回合。',
            'A 选自己，S D F G 依次选上方目标。'];
          if(!net)rows.splice(2,0,'至少出一张牌或发动一次技能，阵营胜出才算过关。');
          rows.forEach((r,j)=>label(r,38,124+37*j,17,j<2?gold:paper,'left',404));
        }
        box(43,539,394,48,11,'#ab392f',gold);
        label('返回战局',240,563,20);
      }
      box(0,0,480,640,0,gradient(0,640,'#33496a','#10192c'));
      disc(240,230,155,'#f1ce810f','#e8c38e2a');
      for(let j=0;j<2;j++){
        c.save();c.translate(-120*j,16*j);
        path('M0 270L123 174L164 198L207 166L320 239L423 164L512 219L603 183L704 272V364H0Z',j?'#12223e59':'#11253c44');
        c.restore();
      }
      box(0,0,480,39,0,'#0c172b');
      label(net?'双人对决':level<=5?'明身份':'暗身份',14,20,16,gold,'left');
      label(net?'击倒对手，夺取胜利':s.goal,282,20,16,paper,'center',340);
      for(const p of others())player(p);
      if(net){
        label('对',63,119,31,gold);label('决',417,119,31,gold);
        label('先锋',63,160,15,muted);label('列阵',417,160,15,muted);
      }
      box(11,233,458,81,13,'#101e35da','#687895');
      if(g.winner>=0)label('战局结束',240,273,24,gold);
      else{
        label(pending?'正在同步…':mine()?'你的回合':caption(turn)+' 的回合',26,254,19,gold,'left',160);
        label('行动 '+turn.actions,452,254,17,colors[floor(turn.hero/8)],'right');
        if(frame&&frame.label!=='收兵'){
          if(frame.skill)box(197,240,122,26,7,'#71352d',gold);
          label((frame.skill?'技 · ':'')+frame.label,258,254,17,frame.skill?gold:'#ffb18e','center',111);
        }
        const latest=g.history.slice(-2);
        latest.forEach((v,i)=>label(v,26,281+i*21,16,i===latest.length-1?paper:muted,'left',429));
      }
      player(a);
      const usable=mine()&&!a.cast&&!a.locked&&a.energy>=hero.cost;
      box(299,324,169,110,13,gradient(324,110,usable?'#a04130':'#38435b',usable?'#662733':'#202b43'),
        selected===SKILL?'#fffbd3':usable?gold:'#687895',selected===SKILL?3:1.5);
      label(hero.skill,384,348,22,usable?gold:paper);
      label(a.cast?'本回合已发动':a.locked?'主动技被封锁':'主动 · '+hero.cost+' 士气',384,377,16,paper);
      label('被动 · '+hero.passive,384,411,16,'#dcdfef');
      const current=item(),help=t<until?notice:current?(selected===SKILL?current.desc:current.name+' · '+current.desc):
        !a.hp?'已退场 · 等待阵营分出胜负':!mine()?'点武将查看技能和状态':a.actions?'点手牌或技能，再点目标武将':usable?'行动用完，还可以发动主动技':'本回合行动结束，点右下角交给下家';
      const self=current?.target==='self'&&t>=until;
      label((self?'点自己 · ':'')+help,240,459,17,selected!==null||t<until?gold:paper,'center',452);
      hand().forEach(({x,y,w,h,id},i)=>{
        const def=cards[id],active=selected===i;
        const color=id===1?'#336197':[2,3,15].includes(id)?'#176257':[0,4,7,12,13,14].includes(id)?'#a33325':'#684578';
        box(x,y+3,w,h,8,'#061021');
        box(x,y,w,h,8,gradient(y,h,active?'#fffddf':'#fff1d0',active?'#ffcf62':'#e2bf88'),active?'#fff6af':'#ad8c5c',active?3:1);
        box(x+3,y+3,w-6,h-6,6,null,color+'69',1);
        const cx=x+w/2;
        disc(cx,y+30,17,color,'#fff3d5',1.1);
        label(def.glyph,cx,y+31,20,paper);
        label(def.name,cx,y+63,17,color,'center',w-6,800);
        if(w>48)label(i===9?0:i+1,x+8,y+11,11,color);
      });
      btn(11,90,'战报');btn(107,90,'规则');
      btn(203,101,selected!==null?'取消':net?'我的武将':speed+' 倍速');
      btn(310,159,mine()?'结束回合':net?'等待好友':'等待行动',true,!mine());
      if(overlay)panel();
      c.restore();
    }
    if(net)sync();else camp();
    hud();
    return {draw,down,key,update};
  });
})();