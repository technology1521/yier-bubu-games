(() => {
  'use strict';
  const {abs, min, max, round, floor, ceil, cos, sin, PI, hypot, atan2}=Math;
  const TAU=2*PI, ground=465, span=480;
  const clamp=(n,a,b)=>max(a,min(b,n));
  const tones=['#67ffed','#8cdfff','#ff9548','#b7fcff','#89ffaf','#e5adff'];
  const names=['破云斩','回风阵','坠星火','霜花印','春息','引雷诀'];
  const costs=[16,24,30,22,36,32], recharge=[2,4,5,5,10,6];
  const controls=[
    ['left',47,571,37,'A'],['right',130,571,37,'D'],['dash',201,591,28,'L'],
    ['jump',293,588,33,'K'],['attack',407,569,51,'J'],
    ['u',241,517,30,'U'],['i',319,511,30,'I']
  ];
  const labelFont='px "Microsoft YaHei",system-ui,sans-serif';
  const binds={a:'left',d:'right',arrowleft:'left',arrowright:'right',w:'jump',k:'jump',arrowup:'jump',' ':'jump',
    l:'dash',shift:'dash',j:'attack',u:'u',i:'i',s:'drop',arrowdown:'drop'};
  window.addParkGame('cloud','云海寻铃记','动作','横版动作 RPG',
    '选一二或布布，清敌后向右走。按住普攻三连击，跳起取铃，闪避穿过红色预警。过关收集材料，回营锻造武器、搭配技能。',
    'A D 移动 · J 连击 · K 二段跳 · L 闪避 · U I 技能',false,[
      ['一二 · 听风剑客','灵犀','灵力恢复更快，适合用技能追击远处的敌人。'],
      ['布布 · 铸铃力士','磐石','受伤减少，擅长贴身作战。两人都可以使用四种武器。']
    ]);
  window.register('cloud',api=>{
    const art=window.CloudArt, stage=window.CloudTrail.stage(api.level), camp=window.CloudCamp.create(api,stage);
    const {theme,waves,level,tier,packs,par}=stage;
    const holds=new Map();
    let build,h,weapon,world=0,clock=0,t=0,wave=0,base=0,score=0,kills=0,chain=0,peak=0,streak=0;
    let mobs=[],reinforcements=[],bolts=[],traps=[],fx=[],floors=[],bells=[],spells=[];
    let running=false,gate=false,final=0,finished=false,weather=0,shake=0,slow=0;
    let banner='',notice=0,help='',hint=0,boost=0;
    const power=level/120, foeHit=10+level*.151, step=1/90;
    const downKey=id=>[...holds.values()].includes(id)||[...api.keys].some(k=>binds[k.toLowerCase()]===id);
    const valid=e=>e.hp>0;
    function advertise(msg,life=1.5){banner=msg;notice=life}
    function tell(msg,life=1.4){help=msg;hint=life}
    function effect(type,x,y,life,color,options={}){
      fx.push({type,x,y,life,left:life,color,...options});
    }
    function text(msg,x,y,color='#fff8d2',big=false){
      effect('text',x,y,.73,color,{msg,big});
    }
    function burst(x,y,color,n=9){
      for(let i=0;i<n;i++){
        const a=TAU*i/n+t,s=50+(i*73)%154;
        effect('spark',x,y,.22+.14*(i%3),color,{vx:s*cos(a),vy:s*sin(a)-45});
      }
    }
    function barHud(){
      if(!running)api.hud(stage.region,stage.name,stage.boss?'首领关':'第 '+(theme+1)+' 章');
      else api.hud('第 '+(wave+1)+'/'+waves+' 波','击败 '+kills,'得分 '+score);
    }
    barHud();
    function arena(i){
      wave=i;base=i*span;gate=false;weather=stage.hazard?3.6:Infinity;
      const variant=(level*3+i*7)%5, lastBoss=stage.boss&&i===waves-1;
      const placements=[
        [[86,82],[317,145]],[[164,98],[337,75]],[[53,125],[277,89]],
        [[109,82],[247,162]],[[72,108],[308,108]]
      ][variant];
      floors=placements.map(([x,rise],j)=>({x:base+x,y:ground-rise,w:j?97:107}));
      const ledge=floors[(i+level)%2];
      bells=[{x:ledge.x+ledge.w/2,y:ledge.y-29}];
      function spawn(kind,j,group,late=false){
        const boss=kind===4, flank=j===group.length-1&&group.length>=4&&i>0;
        const x=base+(late?(j%2?425:52):flank?33:boss?344:group[0]===4?215:225+j*208/max(1,group.length-1));
        const strength=1+level*.039+power*power*1.65;
        const hp=round((boss?392+tier*105+theme*50:[64,49,47,102][kind])*strength);
        return {kind,boss,x,y:ground-(kind===2?72:0),hp,max:hp,dir:-1,vx:0,
          timer:late?.84:.55+j*.24,stun:0,freeze:0,flash:0,wind:0,turn:0,anger:false,attack:0,run:0,
          id:j,guard:kind===3?2:0,action:'',aim:0};
      }
      const group=packs[i];
      mobs=group.map((kind,j)=>spawn(kind,j,group));
      reinforcements=stage.reserves[i].map((kind,j)=>spawn(kind,j+group.length,group,true));
      advertise(lastBoss?'首领现身  ·  '+stage.boss:!i?stage.region+'  ·  '+stage.name:'第 '+(i+1)+' 波  ·  '+mobs.length+' 只妖灵');
      if(!i)tell(api.duel?'好友比拼 · 统一品阶 · 先过关再比分':stage.tip,4.2);
      else if(lastBoss)tell('躲开红色预警，半血后小心变招',3);
      barHud();
    }
    function start(){
      running=true;build=camp.getBuild();weapon=build.weapon;
      h={x:82,y:ground,vx:0,vy:0,dir:1,hp:build.hp,mp:100,jumps:0,inv:0,hurt:0,drop:0,
        dash:0,dodge:0,swing:0,period:1,combo:0,comboTime:0,cast:0,cd:[0,0]};
      arena(0);api.sound('good');
    }
    function nearest(x=h.x){
      let best=null;
      for(const e of mobs)if(valid(e)&&(!best||abs(e.x-x)<abs(best.x-x)))best=e;
      return best;
    }
    function heal(ratio){
      const before=h.hp;h.hp=min(build.hp,h.hp+round(ratio*build.hp));
      text('+'+(h.hp-before),h.x,h.y-76,'#9dffbb',true);
      effect('ring',h.x,h.y-34,.55,tones[4],{r:69});
    }
    function hurt(damage,dir){
      if(h.inv>0||h.hp<=0||gate||final)return;
      const n=round(damage*(build.side?.82:1));
      h.hp=max(0,h.hp-n);h.hurt=.19;h.inv=.79;h.vx=dir*166;h.swing=0;
      streak=chain=0;shake=.13;
      text('−'+n,h.x,h.y-70,'#ffada3',true);burst(h.x,h.y-26,'#ff876e');
      api.sound('bad');
    }
    function hit(e,amount,dir,heavy=false,skill=false){
      if(!valid(e))return;
      const block=e.guard>0&&e.dir===-dir&&!skill;
      if(e.guard){
        if(heavy||skill||!block)e.guard=0;
        else e.guard--;
        if(!e.guard){e.stun=.55;e.wind=0;text('破防',e.x,e.y-90,'#ffe694',true)}
      }
      const n=round(amount*(block&&!heavy?.32:1)*(boost>0?1.3:1));
      e.hp=max(0,e.hp-n);e.flash=.115;
      if(!e.boss){
        e.vx=dir*(heavy?209:67);
        if(heavy&&!e.guard){e.stun=max(e.stun,weapon===3?.49:.25);e.wind=0}
      }
      chain++;peak=max(peak,chain);streak=1.85;
      if(!skill)h.mp=min(100,h.mp+3);
      const y=e.y-(e.boss?100:59);
      text(block&&!heavy?'挡 '+n:String(n),e.x+sin(chain*2)*14,y-chain%3*11,heavy?'#ffde69':'#fff',heavy);
      burst(e.x-dir*13,e.y-25,heavy?'#ffdd80':'#f9ffe9',heavy?10:5);
      if(heavy){shake=.09;slow=.043}
      api.sound('hit');
      if(!e.hp){
        kills++;score+=(e.boss?750:100+e.kind*20)+min(20,chain)*3;
        h.mp=min(100,h.mp+7);
        burst(e.x,e.y-34,'#f9da5c',18);
        effect('ring',e.x,e.y-29,.36,'#ffeca2',{r:e.boss?103:44});
        effect('gem',e.x,e.y-32,.54,'#fff');
      }
    }
    function missile(ally,x,y,vx,vy,dmg,color,r=9,pierce=false,style='orb'){
      bolts.push({ally,x,y,vx,vy,dmg,color,r,pierce,style,seen:new Set(),life:2.8});
    }
    function attack(){
      if(h.swing>0||h.dash>0||h.hurt>0||h.cast>0)return;
      const e=nearest(),w=weapon;
      if(e&&(abs(e.x-h.x)<90||!downKey('left')&&!downKey('right')))h.dir=Math.sign(e.x-h.x)||1;
      h.combo=h.comboTime>0?h.combo%3+1:1;
      const fin=h.combo===3,heavy=fin||w===3;
      h.period=[.235,.32,.37,.53][w]*(fin?1.33:1);
      h.swing=h.period;h.comboTime=h.period+.53;
      const damage=build.atk*[.93,1.24,1.05,2.12][w]*(fin?1.78:h.combo===2?1.13:1);
      const reach=[79,123,0,93][w]+(fin?19:0),color=['#72ffe1','#91e7ff','#ffd17c','#ff9861'][w];
      const x=h.x,y=h.y-34,d=h.dir;
      if(w===2){
        const angle=e?atan2(e.y-30-y,abs(e.x-x)):0;
        for(const a of fin?[angle-.23,angle,angle+.23]:[angle])
          missile(true,x,y,d*cos(a)*380,sin(a)*380,damage*(fin?.62:1),color,13,fin,'fan');
      }else{
        effect(w===1?'thrust':'slash',x,y,min(.29,h.period),color,{dir:d,r:reach,flip:h.combo===2});
        if(w===3)effect('ring',x+d*44,h.y-18,.31,color,{r:54});
        for(const m of mobs){
          const dx=(m.x-x)*d,dy=m.y-h.y;
          if(dx>=-(fin?43:21)&&dx<=reach+(m.boss?23:0)&&dy>=-(w===1?55:82)&&dy<=(m.boss?132:78))
            hit(m,damage,d,heavy);
        }
      }
    }
    function cast(slot){
      if(h.cd[slot]>0||h.cast>0||h.hurt>0||h.dash>0||gate)return;
      const id=build.skills[slot],color=tones[id],cost=costs[id];
      if(h.mp<cost){tell('灵力不足，普攻击中可以回灵',.85);return}
      const target=nearest(),rank=build.ranks[id],dmg=build.atk*(1+.13*(rank-1));
      if(target)h.dir=Math.sign(target.x-h.x)||h.dir;
      h.cd[slot]=recharge[id];h.mp-=cost;h.cast=.32;h.inv=max(h.inv,.23);
      const x=target?.x??h.x,y=target?.y??h.y;
      text(names[id],h.x,h.y-84,color,true);burst(h.x,h.y-36,color);api.sound('good');
      switch(id){
        case 0:
          missile(true,h.x,h.y-45,h.dir*520,clamp((y-h.y)*2,-128,128),dmg*2.45,color,36,true,'wave');break;
        case 1:
          spells.push({id,left:5,tick:0,dmg:dmg*.79,color});break;
        case 2:
          spells.push({id,x,tick:.46,dmg:dmg*5,color});
          effect('meteor',x,ground,.47,color);break;
        case 3:
          spells.push({id,x,tick:0,left:7,dmg:dmg*.42,color});break;
        case 4:
          heal(.24+rank*.028);break;
        case 5:{
          let ox=h.x,oy=h.y-38;
          const sorted=mobs.filter(valid).sort((a,b)=>abs(a.x-h.x)-abs(b.x-h.x));
          for(const m of sorted.slice(0,5)){
            effect('lightning',ox,oy,.39,color,{tx:m.x,ty:m.y-32});
            hit(m,dmg*(m===target?3.9:2.65),h.dir,true,true);
            ox=m.x;oy=m.y-32;
          }
          break;
        }
      }
    }
    function magic(dt){
      for(const s of spells){
        s.tick-=dt;
        if(s.tick>0)continue;
        const x=s.id===1?h.x:s.x,r=s.id===2?123:s.id===1?108:88;
        if(s.id===2){burst(x,ground-50,s.color,20);shake=.22;s.left=1}
        effect('ring',x,s.id===1?h.y-37:ground-35,.35,s.color,{r});
        if(s.id===1)effect('slash',x,h.y-37,.22,s.color,{r,dir:s.left%2?1:-1});
        for(const e of mobs){
          if(abs(e.x-x)>r||!valid(e))continue;
          if(s.id===3)e.freeze=e.boss?.1:.56;
          hit(e,s.dmg,Math.sign(e.x-x)||1,s.id===2,true);
        }
        s.left--;s.tick=s.id===1?.16:.38;
      }
      spells=spells.filter(s=>s.left!==0);
    }
    function action(key){
      if(!h||final)return;
      if(key==='jump'&&h.jumps<2&&h.hurt<=0){
        h.vy=h.jumps?-469:-526;h.jumps++;h.dash=0;
        effect('ring',h.x,h.y,.24,'#fffae3',{r:32});api.sound('tap');
      }
      if(key==='drop'&&h.y<ground&&h.vy===0){h.drop=.19;h.vy=90}
      if(key==='dash'&&h.dodge<=0){
        h.dir=downKey('left')?-1:downKey('right')?1:h.dir;
        h.dodge=1.45;h.dash=.17;h.inv=.32;h.hurt=0;h.vy=0;h.swing=0;api.sound('tap');
      }
      if(key==='u'||key==='i')cast(Number(key==='i'));
      if(key==='attack')attack();
    }
    function player(dt){
      for(const k of ['inv','hurt','drop','dash','dodge','swing','comboTime','cast'])h[k]=max(0,h[k]-dt);
      h.cd=h.cd.map(n=>max(0,n-dt));h.mp=min(100,h.mp+dt*(build.side?4:6));
      const dir=Number(downKey('right'))-Number(downKey('left'));
      if(h.dash>0){
        h.vx=h.dir*635;
        if(floor(t*36)!==floor((t-dt)*36))effect('ghost',h.x,h.y,.21,'#fff',{dir:h.dir});
      }else if(h.hurt<=0){
        const v=dir*(h.cast>0?94:h.swing>0?159:220);
        if(dir&&h.swing<=0&&h.cast<=0)h.dir=dir;
        if(theme===3&&h.y===ground)h.vx+=clamp(v-h.vx,-dt*820,dt*820);
        else h.vx=v;
      }
      if(downKey('attack'))attack();
      const oldY=h.y;
      h.x=clamp(h.x+h.vx*dt,base+24,base+(gate?span+84:span-24));
      if(h.dash<=0)h.vy+=1220*dt;
      h.y+=h.vy*dt;
      let top=ground;
      if(h.drop<=0&&h.vy>=0)for(const f of floors){
        if(h.x>=f.x-5&&h.x<=f.x+f.w+5&&oldY<=f.y&&h.y>=f.y)top=min(top,f.y);
      }
      if(h.y>=top){h.y=top;h.vy=0;h.jumps=0}
      else if(h.jumps===0&&h.vy>110)h.jumps=1;
      for(const b of bells){
        if(!b.got&&abs(h.x-b.x)<31&&abs(h.y-32-b.y)<41){
          b.got=true;score+=150;h.mp=min(100,h.mp+23);heal(.09);
          boost=5;api.sound('good');burst(b.x,b.y,'#ffd15c');
          tell('金铃 · 恢复生命和灵力，5 秒攻击 +30%',1.7);
        }
      }
      if(gate&&h.x>=base+span+81)arena(wave+1);
      world=gate?base+clamp((h.x-base-192)/(span+81-192),0,1)*span:base;
    }
    // Wind-ups lock an aim point. Dodging past it or jumping can avoid the strike.
    const patterns=[
      ['rush','roots','fan','rush'],['tide','fan','rush','tide'],
      ['embers','rush','fan','embers'],['fan','ice','rush','ice'],
      ['stars','fan','stars','rush'],['lava','rush','tide','stars']
    ];
    const warnings={rush:'冲撞',roots:'地刺',fan:'飞弹',tide:'巨浪',embers:'灼烧',ice:'冰锥',stars:'星雨',lava:'熔泉'};
    function hazard(x,r,delay,height=65,life=.29){
      traps.push({x:clamp(x,base+18,base+462),r,delay,max:delay,height,life});
    }
    function terrain(id,x,big){
      const n=big?3:1;
      if(id==='tide'){
        const right=h.x<base+240;
        missile(false,base+(right?469:11),ground-19,right?-217:217,0,foeHit*1.25,'#68eaff',21,true,'tide');
      }else if(id==='stars'){
        for(let j=0;j<n+1;j++)hazard(x+(j%2?1:-1)*ceil(j/2)*91,32,.78+j*.36,310);
      }else if(id==='lava'||id==='ice'){
        hazard(x,40,.89,145,.54);
        if(big||id==='lava')for(const offset of [-156,156])hazard(x+offset,36,1.32,124);
      }else{
        for(let i=0;i<n;i++)hazard(x+(i-floor(n/2))*93,34,.82+.15*i,68,id==='embers'?1.46:.33);
      }
    }
    function launch(e){
      e.attack=.31;
      const x=e.x,y=e.y-(e.boss?54:27),dir=e.dir,damage=foeHit*(e.boss?1.45:e.kind===3?1.2:1);
      switch(e.action){
        case 'rush':
          e.charge=.38;e.vx=dir*605;break;
        case 'shoot':case 'fan':{
          const aim=atan2(e.aimY-y,e.aim-x);
          const count=e.boss?(e.anger?2:1):0;
          for(let i=-count;i<=count;i++){
            const angle=aim+i*.31,v=156+68*power+(e.anger?45:0);
            missile(false,x,y,v*cos(angle),v*sin(angle),damage,'#ff7052',e.boss?12:9);
          }
          break;
        }
        case 'strike':{
          const reach=e.kind===3?86:69;
          if(abs(h.y-e.y)<62&&abs(h.x-x-dir*reach/2)<reach*.65)hurt(damage,dir);
          effect('slash',x,y,.25,'#ff714f',{dir,r:reach});
          break;
        }
        default:terrain(e.action,e.aim,true);
      }
      e.timer=e.boss?(e.anger?.69:1.02)-power*.19:([1.17,2.12,1.89,1.42][e.kind]-.42*power);
    }
    function enemies(dt){
      if(!gate&&(weather-=dt)<=0){
        terrain(['roots','tide','embers','ice','stars','lava'][theme],h.x,false);
        weather=6.4-power*2;
      }
      for(const e of mobs){
        if(!valid(e))continue;
        e.flash=max(0,e.flash-dt);e.attack=max(0,e.attack-dt);e.run=0;
        if(e.kind===2)e.y=ground-69+sin(t*3.3+e.id)*17;
        if(e.freeze>0){e.freeze-=dt;continue}
        if(e.boss&&!e.anger&&e.hp<=e.max/2){
          e.anger=true;e.timer=.28;advertise(stage.boss+'  ·  狂怒',1.25);
          burst(e.x,e.y-43,'#ff804e',20);
          if(tier===1)terrain('tide',e.x,false);
          if(tier===2)terrain('stars',h.x,true);
          if(tier===3)terrain(['roots','tide','embers','ice','stars','lava'][theme],h.x,true);
        }
        const wall=e.boss?41:24;
        e.x=clamp(e.x+e.vx*dt,base+wall,base+span-wall);
        if(e.charge>0){
          e.charge-=dt;
          if(abs(h.x-e.x)<56&&abs(h.y-e.y)<72)hurt(foeHit*1.6,e.dir);
          if(e.charge<=0)e.vx=0;
          continue;
        }
        e.vx*=1-dt*8;
        if(e.stun>0){e.stun-=dt;continue}
        if(e.wind>0){
          e.wind=max(0,e.wind-dt);
          if(!e.wind)launch(e);
          continue;
        }
        const dist=abs(h.x-e.x),ranged=e.kind===1||e.kind===2;
        e.dir=Math.sign(h.x-e.x)||e.dir;
        const desired=e.boss?124:ranged?174:e.kind===3?62:46;
        if(e.kind===1&&dist<80&&e.timer>.36&&level>=11){
          const retreat=clamp(e.x-dt*e.dir*84,base+wall,base+span-wall);
          e.x=retreat;e.run=1;
        }else if(e.attack<=0&&dist>desired){
          e.run=1;
          const v=[77,54,86,47,75][e.kind]*(1+.51*power)*(e.anger?1.45:1);
          e.x+=dt*e.dir*v;
        }
        if((e.timer-=dt)>0||(!e.boss&&dist>desired+23))continue;
        e.aim=h.x;e.aimY=h.y-33;
        if(e.boss){
          const p=patterns[theme];
          e.action=p[(e.turn++ + tier)%p.length];
          if(e.anger&&e.turn%2===0)e.action=['rush','fan','stars','lava'][tier];
          if(e.action==='rush'&&dist<63)e.action='fan';
          e.wind=(e.anger?.65:.85)-.12*power;
        }else{
          e.action=ranged?'shoot':'strike';
          e.wind=(e.kind===3?.74:.51)-.12*power;
        }
      }
      for(const z of traps){
        if((z.delay-=dt)>0)continue;
        z.life-=dt;
        if(abs(h.x-z.x)<z.r+10&&h.y>ground-z.height)hurt(foeHit*1.2,Math.sign(h.x-z.x)||1);
      }
      traps=traps.filter(z=>z.life>0);
      for(const b of bolts){
        b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.life<=0||b.x<base-38||b.x>base+518||b.y>ground+18||b.y<18){b.life=0;continue}
        if(b.ally){
          for(const e of mobs){
            if(!valid(e)||b.seen.has(e)||abs(e.x-b.x)>b.r+(e.boss?37:20)||abs(e.y-(e.boss?47:25)-b.y)>b.r+(e.boss?55:29))continue;
            b.seen.add(e);hit(e,b.dmg,Math.sign(b.vx),b.style==='wave',b.style!=='fan');
            if(!b.pierce){b.life=0;break}
          }
        }else if(abs(h.x-b.x)<b.r+17&&abs(h.y-33-b.y)<b.r+29){
          hurt(b.dmg,Math.sign(b.vx));if(!b.pierce)b.life=0;
        }
      }
      bolts=bolts.filter(b=>b.life>0);
    }
    function finish(){
      finished=true;
      const win=h.hp>0,stars=win?1+Number(h.hp>=build.hp*.5)+Number(clock<=par):0;
      if(win)score+=round(500*h.hp/build.hp+max(0,par-clock)*16+peak*7);
      const loot=camp.reward(win,kills,stars);
      barHud();
      api.end(score,win,(win?'★'.repeat(stars)+'☆'.repeat(3-stars)+' · '+ceil(clock)+' 秒':('击败 '+kills+' 只 · '+(stage.boss?'留意首领的红色预警':'试试跳起取铃回血')))+(loot?'　'+loot:''));
    }
    function tick(dt){
      t+=dt;notice-=dt;hint-=dt;shake-=dt;boost-=dt;
      for(const f of fx)f.left-=dt;
      fx=fx.filter(f=>f.left>0);
      if(final){
        if((final-=dt)<=0)finish();
        return;
      }
      clock+=dt;
      if((streak-=dt)<=0)chain=0;
      if(slow>0){slow-=dt;return}
      player(dt);magic(dt);enemies(dt);
      mobs=mobs.filter(valid);
      if(!h.hp){final=.78;advertise('铃声渐远…');return}
      if(reinforcements.length&&mobs.length<=1){
        for(const e of reinforcements){
          burst(e.x,e.y-26,'#caffee');
          mobs.push(e);
        }
        reinforcements=[];
        tell('援兵抵达 · 留神两侧',1.25);
      }
      if(!gate&&!mobs.length){
        bolts=[];traps=[];spells=[];
        if(wave===waves-1){
          final=1.18;hint=0;
          advertise(level===120?'六境归宁  ·  金铃重鸣':stage.boss?'首领击破  ·  '+stage.boss:'妖灵已清  ·  过关啦');
          for(let j=0;j<5;j++)burst(base+45+j*98,155+(j%3)*71,tones[j],16);
        }else{
          gate=true;h.mp=min(100,h.mp+20);api.sound('good');hint=0;
          advertise('前路已开  ·  继续向右',1.04);
        }
      }
    }
    function update(dt){
      if(finished)return;
      if(!running){t+=dt;return}
      while(dt>0&&!finished){
        tick(min(dt,step));dt-=step;
      }
      if(!finished)barHud();
    }
    function key(k){
      if(!running){if(camp.key(k))start();return}
      const id=binds[k.toLowerCase()];
      if(id)action(id);
    }
    function buttonAt(x,y){
      const a=controls.find(([,cx,cy,r])=>hypot(x-cx,y-cy)<r+7);
      return a?.[0];
    }
    function down(x,y,pointer){
      if(!running){if(camp.down(x,y))start();return}
      const id=buttonAt(x,y);
      if(!id)return;
      holds.set(pointer,id);action(id);
    }
    function move(x,y,pointer){
      if(!['left','right','neutral'].includes(holds.get(pointer)))return;
      holds.set(pointer,x<86?'left':x<180?'right':'neutral');
    }
    function up(x,y,pointer){holds.delete(pointer)}
    function draw(c){
      if(!running){camp.draw(c,t);return}
      const bg='#13333e',ivory='#fff9de',gold='#ffdf88';
      function box(x,y,w,d,r,color,line,width=1.5){
        c.beginPath();c.roundRect(x,y,w,d,r);c.fillStyle=color;c.fill();
        if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
      }
      function circle(x,y,r,color,line,width=1.5){
        c.beginPath();c.arc(x,y,r,0,TAU);
        if(color){c.fillStyle=color;c.fill()}
        if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
      }
      function path(color,width,...points){
        c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
        c.lineWidth=width;c.strokeStyle=color;c.stroke();
      }
      function say(s,x,y,size,color=ivory,outline=false,align='center',limit=455){
        c.textAlign=align;c.textBaseline='middle';c.font='800 '+size+labelFont;
        if(outline){c.lineWidth=3.6;c.strokeStyle='#182736d9';c.strokeText(s,x,y,limit)}
        c.fillStyle=color;c.fillText(s,x,y,limit);
      }
      function meter(x,y,w,height,pct,color){
        box(x,y,w,height,height/2,'#0c222ce3','#ffebbc9e',1);
        if(pct>0)box(x+2,y+2,(w-4)*pct,height-4,(height-4)/2,color);
      }
      function bannerBox(s,y,font,fill,ink=ivory){
        const w=min(450,s.length*font+36);
        box(240-w/2,y-18,w,36,17,fill,'#ffdf96b8');
        say(s,240,y,font,ink,false,'center',w-17);
      }
      function bell(x,y){
        c.save();c.translate(x,y);c.rotate(sin(4*t)*.17);
        circle(0,0,23,'#ffc84c42','#fff4afaf');
        circle(0,-11,5,'#f19631','#794628',2);
        circle(0,10,5,'#e57a27','#794628',2);
        box(-10,-10,20,18,[10,10,2,2],'#ffcc46','#774125',2);
        box(-14,4,28,6,3,'#ffe876','#754126',2);
        circle(-4,-4,2.4,'#fffde9');
        c.restore();
      }
      function effects(f){
        const p=1-f.left/f.life,{x,y,color,r}=f;
        c.save();c.globalAlpha=1-p*p;
        c.translate(x,y);
        if(f.type==='spark'){
          const a=f.vx*p*f.life,b=f.vy*p*f.life+55*p*p;
          path(color,3,a,b,a+f.vx*.036,b+f.vy*.036);
        }else if(f.type==='ring'){
          c.scale(1,.58);circle(0,0,r*(.3+.7*p),color+'21',color,5*(1-p)+.2);
        }else if(f.type==='text'){
          say(f.msg,clamp(x,world+40,world+440)-x, -p*49,f.big?23:18,color,true);
        }else if(f.type==='gem'){
          art.item(c,(h.x-x)*p,(h.y-36-y)*p-68*sin(PI*p),'mat',theme,28-p*13);
        }else if(f.type==='ghost'){
          c.globalAlpha*=.29;art.hero(c,api,0,0,build.side,weapon,f.dir,t,'dash',p,68);
        }else if(f.type==='lightning'){
          let a=0,b=0;
          for(let i=1;i<=7;i++){
            const q=(f.tx-x)*i/7,v=(f.ty-y)*i/7+(i===7?0:sin(i*3.5+p*10)*18);
            path(color,8,a,b,q,v);path('#fff',2,a,b,q,v);a=q;b=v;
          }
        }else if(f.type==='meteor'){
          const a=135*(1-p),b=-315*(1-p);
          path('#ff7c3caa',25,a,b,a+38,b-92);circle(a,b,22,'#ffda5d','#fffad4',5);
        }else{
          c.scale(f.dir,f.flip?-1:1);
          if(f.type==='thrust'){
            path(color,14,14,11,r,0);path('#fff',4,13,10,r+6,0);
          }else{
            c.rotate(-.8+p*1.8);
            c.beginPath();c.arc(0,0,r*.84,-1.35,.62);
            c.quadraticCurveTo(r*1.18,-r*.24,r*.18,-r*.84);
            c.fillStyle=color;c.fill();c.strokeStyle='#fff';c.lineWidth=1.6;c.stroke();
          }
        }
        c.restore();
      }
      c.save();c.lineCap='round';c.lineJoin='round';
      art.scene(c,theme,world,t,ground);
      c.save();c.translate(-world+(shake>0?sin(t*220)*3:0),shake>0?cos(t*172)*2:0);
      for(const {x,y,w} of floors){
        box(x+8,y+3,w-16,14,7,'#235165','#163c46');
        box(x,y-3,w,10,5,'#f1ce8e','#76493a',2);
        path('#fff3c5',2,x+4,y-1,x+w-4,y-1);
        for(let i=0;i<3;i++)circle(x+20+i*28,y+11,2,'#ecba68');
      }
      for(const b of bells)if(!b.got)bell(b.x,b.y+sin(t*4)*3);
      for(const z of traps){
        const {x,r,height}=z;
        if(z.delay>0){
          box(x-r,ground-9,2*r,9,4,'#952135e3','#ffd4a3');
          box(x-r,ground-9,2*r*(1-z.delay/z.max),9,4,'#ff8e3b');
          box(x-r,ground-height,2*r,height,3,'#ff4c401e');
          say('!',x,ground-29,25,'#ffaf8c',true);
        }else{
          const clr=['#73f690','#87f6ff','#ff9b47','#aff3ff','#fbbaff','#ff703e'][theme];
          box(x-r,ground-height,2*r,height,7,clr+'87','#fff5df');
          for(let i=-1;i<=1;i++)path(clr,7,x+i*r*.63,ground,x+i*r*.53,ground-height*(i?.65:.95));
        }
      }
      if(gate){
        const x=world+413+sin(t*7)*6;
        box(x-45,252,86,44,20,'#12534cea',gold,2);
        say('前进',x-10,274,17,gold);
        path(ivory,4,x+15,266,x+24,274,x+15,282);
      }
      for(const e of mobs){
        const {x,y,boss,kind,dir,wind,action}=e;
        const size=boss?107:kind===3?65:57;
        if(wind>0){
          if(action==='rush'||action==='strike'){
            const w=action==='rush'?237:kind===3?86:69;
            box(x+(dir<0?-w:0),y-19,w,19,8,'#ff42487d','#fff2d9',2);
          }else if(action==='shoot'||action==='fan'){
            c.setLineDash([6,6]);path('#ff5b44',3,x,y-(boss?54:27),e.aim,e.aimY);c.setLineDash([]);
          }
          say(boss?warnings[action]:'!',x,y-(boss?149:89),boss?20:24,'#ff9974',true);
        }
        art.enemy(c,x,y,theme,kind,dir,t,e.flash>0?'hurt':e.attack>0||e.charge>0?'attack':e.run?'run':'idle',e.attack>0?1-e.attack/.31:.44,size);
        if(e.freeze>0)circle(x,y-26,36,'#70dfff66','#daffff',2);
        if(!boss)meter(x-22,y-size-5,44,8,e.hp/e.max,e.guard?'#ffe06e':'#ff7660');
      }
      if(h.inv<=0||h.hurt>0||floor(t*16)%2)c.globalAlpha=1;
      else c.globalAlpha=.57;
      const pose=h.hurt>0||!h.hp?'hurt':h.dash>0?'dash':h.cast>0?'cast':h.swing>0?'attack':h.y<ground?'jump':abs(h.vx)>8?'run':'idle';
      art.hero(c,api,h.x,h.y,build.side,weapon,h.dir,t,pose,h.cast>0?1-h.cast/.32:1-h.swing/h.period,69);
      c.globalAlpha=1;
      for(const b of bolts){
        const {x,y,color,r,style}=b;
        if(style==='fan')art.item(c,x,y,'weapon',2,41);
        else if(style==='wave'){
          c.save();c.translate(x,y);c.scale(Math.sign(b.vx),1);
          path(color,14,-10,-35,8,0,-10,35);path('#fff',4,-9,-32,9,0,-9,32);c.restore();
        }else{
          path(color+'8c',r,x,y,x-b.vx*.12,y-b.vy*.12);
          circle(x,y,r,color,'#fff5d9',2);circle(x-2,y-2,r*.44,'#fff8da');
        }
      }
      for(const f of fx)effects(f);
      c.restore();
      box(11,12,458,66,22,'#102f3ce6','#ffe5ab',1.7);
      circle(47,45,25,'#f7d99c','#fff1bf',2);api.face(c,build.side,47,46,45);
      meter(84,24,208,20,h.hp/build.hp,'#ff7967');
      meter(84,49,208,16,h.mp/100,'#47c3ef');
      say('生命 '+h.hp+' / '+build.hp,185,34,14,'#fff',true);
      say('灵力 '+floor(h.mp),185,57,13,'#fff',true);
      say(stage.name,376,33,18,gold,false,'center',143);
      say('★ '+ceil(clock)+' / '+par+' 秒',376,57,15,clock<=par?ivory:'#ffad92');
      const boss=mobs.find(e=>e.boss);
      if(boss){
        meter(63,89,354,24,boss.hp/boss.max,boss.anger?'#ea4d30':'#c0588a');
        say(stage.boss+'  '+boss.hp+' / '+boss.max,240,101,15,ivory,true);
      }
      if(notice>0)bannerBox(banner,boss?145:110,19,'#103947e8',gold);
      if(hint>0)bannerBox(help,boss?191:155,16,'#173747dc');
      if(chain>1)say(chain+' 连击',22,204,24,gold,true,'left');
      if(boost>0)say('攻击 +30%  '+ceil(boost)+'s',459,221,16,gold,true,'right');
      const fade=c.createLinearGradient(0,471,0,640);
      fade.addColorStop(0,'#041f2c00');fade.addColorStop(.38,'#061e2cb0');fade.addColorStop(1,'#071926f5');
      c.fillStyle=fade;c.fillRect(0,471,480,169);
      for(const [id,x,y,r,k] of controls){
        const attack=id==='attack',magic=id==='u'||id==='i',s=Number(id==='i');
        const spell=build.skills[s],cd=magic?h.cd[s]:id==='dash'?h.dodge:0;
        const dim=cd>0||magic&&h.mp<costs[spell],active=downKey(id);
        circle(x,y+4,r,'#091b2c9c');
        circle(x,y,r,active?'#338c83':attack?'#ac4c2d':magic?'#133956':'#163a49d9',attack?gold:'#fce9b8',2.5);
        circle(x,y,r-5,null,active?'#fff':'#ffffff50');
        if(id==='left'||id==='right'){
          const d=id==='left'?-1:1;
          path(ivory,6,x-6*d,y-12,x+7*d,y,x-6*d,y+12);
        }else if(magic)art.item(c,x,y,'skill',spell,40);
        else if(attack){
          art.item(c,x,y-8,'weapon',weapon,53);say('普攻',x,y+24,17);
        }else say(id==='dash'?'闪':'跳',x,y,24);
        if(dim)circle(x,y,r-1,'#081726a9');
        if(cd>0)say(cd.toFixed(1),x,y,18);
        if(magic&&dim&&!cd)say('缺灵',x,y,15);
        const bx=x-r*.7,by=y-r*.7;
        circle(bx,by,11,bg,'#ffdc8b');say(k,bx,by,13,gold);
      }
      say('按住移动',87,624,14,'#ffefd1',true);
      c.restore();
    }
    return {multiTouch:true,draw,update,key,down,move,up};
  });
})();
