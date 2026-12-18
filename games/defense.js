(() => {
  'use strict';
  const ink = '#573f42', paper = '#fff9e5', honey = '#ffc650', tau = Math.PI * 2;
  const clamp = (v, l, h) => Math.min(h, Math.max(l, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const point = ([x,y]) => ({ x, y });
  const lawn = '#a9dc89', grove = '#f4c485';

  function fill(c, color, border, width = 2) {
    c.fillStyle = color;
    c.fill();
    if (border) {
      c.lineWidth = width;
      c.strokeStyle = border;
      c.stroke();
    }
  }
  function oval(c, x, y, rx, ry, color, border, w, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, tau);
    fill(c, color, border, w);
  }
  function disk(c, x, y, r, color, border, w) {
    oval(c, x, y, r, r, color, border, w);
  }
  function box(c, x, y, w, h, r, color, outline, width) {
    const k = Math.min(w/2, h/2, r);
    c.beginPath();
    c.moveTo(x+k, y);
    c.arcTo(x+w,y,x+w,y+h,k);
    c.arcTo(x+w,y+h,x,y+h,k);
    c.arcTo(x,y+h,x,y,k);
    c.arcTo(x,y,x+w,y,k);
    c.closePath();
    fill(c,color,outline,width);
  }
  function line(c, coords, color, w = 2) {
    c.beginPath();
    for (const [x,y] of coords) c.lineTo(x,y);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function label(c, text, x, y, size, color = ink, align = 'center') {
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = 'bold ' + size + 'px "PingFang SC","Microsoft YaHei",sans-serif';
    c.fillText(text, x, y + 1);
  }
  function flower(c, x, y, r, color) {
    for (let i = 0; i < 5; i++) {
      disk(c, x+r*Math.sin(i*tau/5), y+r*Math.cos(i*tau/5), r*.78, color);
    }
    disk(c,x,y,r*.78,honey);
  }
  function fruit(c,x,y,r) {
    disk(c,x,y,r,'#ff973b','#9b5334',r*.17);
    oval(c,x+r*.42,y-r,r*.62,r*.32,'#71c76a','#477d59',r*.14,-.45);
    oval(c,x-r*.42,y-r*.36,r*.25,r*.14,paper,null,0,-.51);
    disk(c,x+r*.35,y+r*.44,r*.1,'#d87539');
  }
  function hive(c,x,y,s) {
    c.save();
    c.translate(x,y);
    c.scale(s/48,s/48);
    for (let i = 0; i < 4; i++) {
      const w = [25,36,42,40][i];
      box(c,-w/2,-19+9*i,w,13,7,i%2 ? honey : '#ffe58b',ink,2.5);
    }
    disk(c,0,10,6,ink);
    flower(c,12,-13,4,paper);
    c.restore();
  }
  function bug(c, e, t) {
    const r = [16,13,21,28][e.form], slow = e.slow > 0;
    const color = slow ? '#75cfe8' : ['#8969b6','#ee729b','#6274ae','#9357a1'][e.form];
    const y = e.y - 3 + Math.sin(t*11+e.phase) * 2;
    oval(c,e.x,e.y+r*.75,r*.98,r*.31,'#543f4b38');
    c.save();
    c.translate(e.x,y);
    c.rotate(.11*Math.sin(t*10+e.phase));
    if (e.form === 1) {
      for (const side of [-1,1]) {
        oval(c,side*r,-5,r*.65,r*.38,'#fff7d4',ink,2,side*(-.78+Math.sin(t*30)*.5));
      }
    } else {
      for (const s of [-1,1]) {
        line(c,[[r*s*.35,-r*.7],[r*s*.7,-r*1.28]],ink,2.4);
        disk(c,r*s*.7,-r*1.28,r*.17,honey,ink,1.8);
      }
    }
    for (const s of [-1,1]) {
      oval(c,r*s*.52,r*.68,r*.29,r*.23,ink,null,0,Math.sin(t*22)*s);
    }
    oval(c,0,0,r,r*.88,e.flash > 0 ? '#ffdcc5' : color,ink,2.5);
    if (e.form >= 2) {
      box(c,-r,-r*.76,r*2,r*.52,6,'#ffca66',ink,2);
      disk(c,0,-r*.5,r*.15,paper);
    } else {
      oval(c,-r*.28,-r*.55,r*.25,r*.1,'#ffffff88',null,0,-.25);
    }
    for (const side of [-1,1]) {
      disk(c,side*r*.34,1,r*.23,paper);
      disk(c,side*r*.31,2,r*.115,ink);
    }
    line(c,[[-3,r*.4],[0,r*.27],[3,r*.4]],ink,2);
    c.restore();
    if (e.hp < e.max || e.form === 3) health(c,e.x,y-r-10,r*1.8,e.hp/e.max,'#ff7373');
  }
  function health(c,x,y,w,f,color) {
    box(c,x-w/2,y,w,5,3,'#664d46');
    if (f > 0) box(c,x-w/2+1,y+1,(w-2)*f,3,2,color);
  }

  // The same sampled curve drives both distance-based movement and road artwork.
  const road = [[-24,105]];
  function bend(cx,cy,x,y) {
    const [x0,y0] = road[road.length-1];
    for (let i = 1; i <= 16; i++) {
      const a = i/16, b = 1-a;
      road.push([b*b*x0+2*a*b*cx+a*a*x,b*b*y0+2*a*b*cy+a*a*y]);
    }
  }
  road.push([335,105]);
  bend(420,105,420,170);
  bend(420,234,335,234);
  road.push([142,234]);
  bend(58,234,58,297);
  bend(58,360,142,360);
  road.push([305,360]);
  bend(380,360,380,412);
  bend(380,465,305,465);
  road.push([84,465]);
  const roadD = [0];
  for (let i = 1; i < road.length; i++) {
    roadD.push(roadD[i-1]+dist(point(road[i]),point(road[i-1])));
  }
  const roadEnd = roadD[roadD.length-1];
  function roadAt(d) {
    let i = 1;
    while (i < road.length-1 && d > roadD[i]) i++;
    const [x,y] = road[i-1], [x2,y2] = road[i];
    const f = clamp((d-roadD[i-1]) / (roadD[i]-roadD[i-1]),0,1);
    return { x:x+f*(x2-x), y:y+f*(y2-y), angle:Math.atan2(y2-y,x2-x) };
  }
  const paths = [[83,170],[190,170],[299,170],[148,297],[254,297],[361,297],[146,412],[251,412],[438,410]];
  const lanes = [84,188,292,396];
  const rows = [264,330,396,462];

  function terrain(c, orchard) {
    const sky = c.createLinearGradient(0,0,0,535);
    sky.addColorStop(0,orchard ? '#ffe59c' : '#c2eaa4');
    sky.addColorStop(1,orchard ? grove : lawn);
    c.fillStyle = sky;
    c.fillRect(0,0,480,640);
    for (let i=0;i<75;i++) {
      const x=(i*153+19*i*i)%478, y=63+(i*67)%448;
      if (i%4===0) flower(c,x,y,3+(i%5)*.35,i%3 ? '#fffbe8' : '#ffacc1');
      else {
        const tint = orchard ? '#ce985758' : '#649d645e';
        line(c,[[x-3,y-3],[x,y],[x+3,y-5]],tint,2);
        disk(c,x+7,y-2,1.8,tint);
      }
    }
    if (orchard) {
      for (let i=0; i<4; i++) {
        const x=lanes[i];
        box(c,x-47,60,94,442,36,'#bf8954');
        box(c,x-47,57,94,440,36,i%2 ? '#deeb99' : '#cde38d','#ffedb5',3);
        for (let j=0;j<17;j++) {
          const u = (j*53)%78;
          oval(c,x+u-39,95+8*j,3,1.8,'#84b96f80',null,0,u*.1);
        }
        for (const y of rows) {
          box(c,x-43,y-30,86,60,18,i%2 ? '#c7df84' : '#b6d982','#f3f3b4',2);
        }
      }
      box(c,0,504,480,10,4,'#e4a667','#9e6b48');
      for (let x=-4; x<490; x+=34) {
        box(c,x,498,18,31,7,'#fff2c9','#b17f58',2);
        disk(c,x+9,508,2,'#dca96c');
      }
    } else {
      line(c,road,'#7fad68',57);
      line(c,road,'#fae6ab',50);
      line(c,road,'#f4cc90',41);
      for (let i=6;i<roadEnd;i+=15) {
        const p=roadAt(i), s=Math.sin(i)*16;
        oval(c,p.x+s*Math.sin(p.angle),p.y-s*Math.cos(p.angle),3,1.9,'#c68b5959');
      }
      for (let i=65;i<roadEnd-32;i+=113) {
        const p=roadAt(i);
        c.save();
        c.translate(p.x,p.y);
        c.rotate(p.angle);
        line(c,[[-4,-6],[2,0],[-4,6]],'#fff0c4',4);
        c.restore();
      }
      // Gingham picnic blanket and a fruit basket.
      c.save();
      c.translate(65,465);
      c.rotate(-.15);
      box(c,-42,-26,84,54,10,'#ff9097',paper,3);
      for (let i=-30;i<40;i+=18) line(c,[[i,-23],[i,23]],'#fff2d882',8);
      for (let i=-16;i<26;i+=18) line(c,[[-39,i],[39,i]],'#fff2d882',8);
      c.restore();
      oval(c,78,448,18,20,'#0000',ink,5);
      for (let i=0;i<3;i++) fruit(c,61+17*i,452-Math.sin(i*1.6)*6,11);
      box(c,51,454,55,27,9,'#da8944',ink,3);
      box(c,48,453,61,9,4,honey,ink,2);
      for (let i=0;i<4;i++) line(c,[[60+12*i,466],[63+12*i,476]],'#f3b265',4);
    }
    for (const s of [-1,1]) {
      const x = s<0 ? 1 : 479;
      const ys = orchard ? [54,158,306,466] : s<0 ? [176,368,517] : [76,253,485];
      for (const y of ys) {
        oval(c,x,y+12,33,29,'#627d464d');
        for (const [dx,dy,r,color] of [[0,7,31,'#5eac78'],[-10,-10,22,'#86cb75'],[12,-5,17,'#94d574']]) {
          disk(c,x+dx*s,y+dy,r,color,'#548e62',2);
        }
        if (orchard) fruit(c,x-12*s,y-1,10);
        else flower(c,x-12*s,y-1,5,'#fff6e2');
      }
    }
  }
  function makeGame(api, orchard) {
    const cards = [
      {name:'连发',title:'一二 · 连发',cost:35,range:127,delay:.46,damage:10,bg:'#ffe5df',edge:'#d96f63'},
      {name:'减速',title:'布布 · 减速',cost:45,range:119,delay:.98,damage:12,bg:'#d2f5ea',edge:'#359e91'},
      orchard
        ? {name:'产蜜',title:'蜂巢 · 产蜜',cost:40,delay:6,bg:'#fff0b7',edge:'#bb843c'}
        : {name:'爆破',title:'橘子 · 爆破',cost:60,range:133,delay:1.33,damage:25,bg:'#fff0b7',edge:'#bb843c'}
    ];
    const pads = orchard ? rows.flatMap(y=>lanes.map((x,lane)=>({ x,y,lane }))) : paths.map(point);
    const levels = orchard
      ? ['00000000','0102001000','001021001210','11020120120210','0121210311202102']
      : ['000000','000110020','00112012001','0211002112201','0122110213211022'];
    const waves = levels.map((set,i)=>Array.from(set,(n,j)=>({
      form:Number(n), lane:(i+j*3+Math.floor(j/4)*2+1)%4
    })));
    const enemies=[], shots=[], effects=[];
    let cash=orchard?110:90, hearts=5, points=0, wave=0, next=0, countdown=0;
    let speed=1, playing=false, finished=false, rest=0, t=0, charge=0, income=0;
    let card=0, selected=null, dragging=null, hint='', hintTime=0, lastHUD='', backdrop=null;
    let soundAfter=0, storm=0;
    function place(pad,kind) {
      return pad.unit={
        kind, level:1, paid:cards[kind].cost, hp:kind===2?220:125,
        max:kind===2?220:125, wait:kind===2 && orchard ? 5 : 0, fire:0, flash:0
      };
    }
    place(pads[orchard?13:0],0);
    function hud() {
      const row = ['爱心 '+hearts,'蜂蜜 '+cash,'波次 '+(wave+1)+'/5'];
      const key=row.join('/');
      if (lastHUD!==key) {
        api.hud(...row);
        lastHUD=key;
      }
    }
    hud();
    function tell(s,secs=1.6) {
      hint=s;
      hintTime=secs;
    }
    function burst(p,color,word='') {
      effects.push({x:p.x,y:p.y,color,word,life:.62});
    }
    function start() {
      next=0;
      countdown=.28;
      rest=0;
      playing=true;
      hintTime=0;
      selected=null;
      dragging=null;
      api.sound('tap');
    }
    function finish(won) {
      if (finished) return;
      finished=true;
      hud();
      api.end(points+(won?hearts*100:0),won,won
        ? orchard ? '一二和布布守住了果园，一起摘橘子吧！' : '野餐篮守住啦，和一二布布一起开饭吧！'
        : '守到了第 '+(wave+1)+' 波，下次试试搭配减速。');
    }
    function spawn({form,lane}) {
      const base = (orchard ? [30,45,64,83,107] : [32,52,76,104,137])[wave];
      const hp = Math.round(base * [1,.77,1.7,4.1][form]);
      const velocity = (orchard?29+wave*2.3:73+wave*5) * [1,1.45,.8,.72][form];
      const pos = orchard ? {x:lanes[lane],y:74} : roadAt(0);
      enemies.push({...pos,lane,form,hp,max:hp,velocity,d:0,flash:0,slow:0,phase:next*8,bite:.3});
    }
    function hit(e,amount) {
      if (e.hp<=0) return;
      e.hp-=amount;
      e.flash=.085;
      if (t>soundAfter) {
        api.sound('hit');
        soundAfter=t+.16;
      }
      if (e.hp<=0) {
        const payout=[5,5,8,20][e.form];
        cash+=payout;
        points+=payout*5;
        burst(e,'#ffe869','+'+payout);
      }
    }
    function walk(e,dt) {
      e.slow=Math.max(0,e.slow-dt);
      e.flash-=dt;
      if (e.hp<=0 || storm>0) return;
      if (orchard) {
        const block=pads.find(p=>p.unit && p.lane===e.lane && p.y-e.y<=34 && p.y-e.y>0);
        if (block) {
          e.bite-=dt;
          if (e.bite<=0) {
            block.unit.hp-=[23,14,32,53][e.form];
            block.unit.flash=.16;
            e.bite=.86;
            if (block.unit.hp<=0) {
              burst(block,'#ff8979');
              block.unit=null;
              if (selected===block) selected=null;
            }
          }
          return;
        }
      }
      e.d+=dt*e.velocity*(e.slow>0?.49:1);
      if (orchard) e.y=74+e.d;
      else Object.assign(e,roadAt(e.d));
      if (e.d>=(orchard?426:roadEnd)) {
        e.hp=0;
        hearts=Math.max(0,hearts-(e.form===3?3:1));
        burst(e,'#f56d73',e.form===3?'−3':'−1');
        api.sound('bad');
      }
    }
    function reach(u) {
      return cards[u.kind].range+(u.level-1)*12;
    }
    function defend(p,dt) {
      const u=p.unit;
      if (!u) return;
      const config=cards[u.kind];
      u.wait-=dt;
      u.flash-=dt;
      u.fire-=dt;
      if (u.wait>0) return;
      if (orchard && u.kind===2) {
        const n=10+4*(u.level-1);
        cash+=n;
        u.wait=config.delay;
        u.fire=.25;
        burst(p,honey,'+'+n);
        return;
      }
      let target=null;
      for (const e of enemies) {
        if (e.hp<=0 || (target && e.d<=target.d)) continue;
        if (orchard ? e.lane===p.lane && e.y<p.y : dist(p,e)<reach(u)) target=e;
      }
      if (!target) return;
      const mult=[1,1.85,3.15][u.level-1];
      shots.push({x:p.x,y:p.y-10,kind:u.kind,target,damage:Math.round(config.damage*mult),level:u.level});
      u.fire=.19;
      u.wait=config.delay;
    }
    function shoot(s,dt) {
      const {target:e,kind,damage,level}=s;
      if (e.hp<=0) return false;
      const d=dist(s,e);
      const step=dt*(kind===2?322:562);
      if (d>step+5) {
        s.x+=(e.x-s.x)*step/d;
        s.y+=(e.y-s.y)*step/d;
        return true;
      }
      if (kind===0) hit(e,damage);
      else {
        const r=kind===1 ? 53 : 61;
        for (const other of enemies) {
          if (dist(other,e)<=r) {
            if (kind===1) other.slow=1.35+.35*level;
            hit(other,damage);
          }
        }
        effects.push({x:e.x,y:e.y,ring:r,life:.62,color:kind===1?'#90ecff':'#ff9b34'});
      }
      return false;
    }
    function step(dt) {
      t+=dt;
      hintTime-=dt;
      storm-=dt;
      for (let i=effects.length-1;i>=0;i--) {
        if ((effects[i].life-=dt)<=0) effects.splice(i,1);
      }
      if (!playing) {
        if (rest>0 && (rest-=dt)<=0) start();
        return;
      }
      if (orchard) {
        charge=Math.min(100,charge+dt*5.5);
        income+=dt*1.45;
        if (income>=1) {
          cash+=Math.floor(income);
          income%=1;
        }
      }
      countdown-=dt;
      if (next<waves[wave].length && countdown<=0) {
        spawn(waves[wave][next++]);
        countdown=(orchard?1.47:1.19)-wave*.108;
      }
      for (const e of enemies) walk(e,dt);
      if (hearts===0) return finish(false);
      for (const p of pads) defend(p,dt);
      for (let i=shots.length-1;i>=0;i--) {
        if (!shoot(shots[i],dt)) shots.splice(i,1);
      }
      for (let i=enemies.length-1;i>=0;i--) {
        if (enemies[i].hp<=0) enemies.splice(i,1);
      }
      if (!enemies.length && next===waves[wave].length) {
        points+=100;
        if (wave===waves.length-1) return finish(true);
        playing=false;
        next=0;
        wave++;
        cash+=25;
        rest=5;
        api.sound('good');
        tell('守住啦！奖励 25 蜂蜜',2.1);
      }
    }
    function update(dt) {
      const n=speed;
      for (let i=0; i<n && !finished; i++) step(dt);
      hud();
    }
    function upgradeCost(u) {
      return Math.floor(cards[u.kind].cost*(u.level===1?.85:1.2));
    }
    function spend(n) {
      if (cash<n) {
        tell('还差 '+(n-cash)+' 蜂蜜');
        api.sound('bad');
        return false;
      }
      cash-=n;
      return true;
    }
    function action(i) {
      if (i===3) {
        if (!playing) start();
        else {
          speed=speed===1?2:1;
          api.sound('tap');
        }
      } else if (selected) {
        const u=selected.unit;
        if (i===0) {
          if (u.level===3) return tell('已升至最高级');
          const cost=upgradeCost(u);
          if (!spend(cost)) return;
          u.level++;
          u.paid+=cost;
          u.max+=55;
          u.hp=u.max;
          burst(selected,honey,'升到 '+u.level+' 级');
          api.sound('good');
        } else if (i===1) {
          const refund=Math.floor(u.paid*.75);
          cash+=refund;
          selected.unit=null;
          burst(selected,paper,'+'+refund);
          api.sound('tap');
        } else api.sound('tap');
        selected=null;
        hintTime=0;
      } else {
        card=i;
        tell(cards[i].title+'，点 ＋ 放置',2.4);
        api.sound('tap');
      }
    }
    function at(x,y) {
      return pads.find(p=>orchard ? Math.abs(p.x-x)<47 && Math.abs(p.y-y)<33 : Math.hypot(p.x-x,p.y-y)<34);
    }
    function choose(p) {
      if (!p || p.unit) {
        selected=p && p!==selected?p:null;
        api.sound('tap');
        hintTime=0;
        return;
      }
      if (selected) {
        selected=null;
        return;
      }
      if (orchard && enemies.some(e=>e.lane===p.lane && Math.abs(e.y-p.y)<31)) {
        tell('这里有小虫，换个位置吧');
        return;
      }
      if (!spend(cards[card].cost)) return;
      place(p,card);
      burst(p,paper);
      api.sound('good');
      tell(!playing && !wave?'布置好了？点右下角开战！':'点已放置的伙伴可升级',1.55);
    }
    function down(x,y) {
      if (finished) return;
      dragging=null;
      if (y>=532 && x>=0 && x<480) {
        const i=Math.floor(x/120);
        const canDrag=i<3 && !selected;
        action(i);
        if (canDrag) dragging={x,y};
      } else if (orchard && y<58 && x>=330) {
        if (charge<100 || !playing || !enemies.length) tell('阵雨蓄满后可冰冻全场');
        else {
          charge=0;
          storm=2.3;
          for (const e of enemies) hit(e,47+wave*9);
          api.sound('good');
        }
      } else choose(at(x,y));
      hud();
    }
    function move(x,y) {
      if (dragging) dragging={x,y};
    }
    function up(x,y) {
      if (finished || !dragging) return;
      dragging=null;
      const p=at(x,y);
      if (p && !p.unit) choose(p);
      hud();
    }
    function icon(c,kind,x,y,size,pose='idle') {
      if (kind===2) {
        if (orchard) hive(c,x,y,size);
        else fruit(c,x,y+2,size*.38);
      } else {
        c.save();
        api.pet(c,kind===0?'peach':'mint',x,y,size,pose,t);
        c.restore();
      }
    }
    function drawUnit(c,p) {
      const u=p.unit;
      const focus=p===selected || (dragging && at(dragging.x,dragging.y)===p);
      if (focus) disk(c,p.x,p.y,30,'#ffdf5599','#fffceb',4);
      if (!u) {
        const r=orchard?17:23;
        disk(c,p.x,p.y+3,r,'#759f5e');
        disk(c,p.x,p.y,r,orchard?'#eaf6c3':'#e3f3b7','#fffbd8',2.5);
        const f=6+Math.sin(t*2.6)*.8;
        line(c,[[p.x-f,p.y],[p.x+f,p.y]],'#719859',4);
        line(c,[[p.x,p.y-f],[p.x,p.y+f]],'#719859',4);
        return;
      }
      oval(c,p.x,p.y+16,26,11,'#755a3c4d');
      oval(c,p.x,p.y+11,25,11,cards[u.kind].edge,ink,2.5);
      oval(c,p.x,p.y+7,25,10,cards[u.kind].bg,ink,2);
      icon(c,u.kind,p.x,p.y-6-(u.fire>0?4:0),u.fire>0?54:50,
        u.flash>0?'hurt':u.fire>0?'attack':rest>0?'happy':'idle');
      if (u.level>1) {
        disk(c,p.x+19,p.y+9,10,honey,ink,2);
        label(c,u.level,p.x+19,p.y+9,14);
      }
      if (orchard && u.hp<u.max) health(c,p.x,p.y+24,39,u.hp/u.max,'#66e69a');
    }
    function drawEffects(c) {
      for (const s of shots) {
        if (s.kind===2) fruit(c,s.x,s.y,9);
        else {
          disk(c,s.x,s.y,s.kind===1?7:5,s.kind===1?'#70ddea':'#ff7581',paper,2);
          disk(c,s.x-1,s.y-1,1.5,paper);
        }
      }
      for (const fx of effects) {
        const f=1-fx.life/.62;
        c.save();
        c.globalAlpha=1-f*f;
        if (fx.ring) {
          disk(c,fx.x,fx.y,fx.ring*Math.sqrt(f),'#ffffff44',fx.color,3);
        } else {
          for (let i=0;i<7;i++) {
            const a=i*tau/7;
            disk(c,fx.x+Math.sin(a)*f*31,fx.y+Math.cos(a)*f*31,3*(1-f),fx.color);
          }
        }
        if (fx.word) {
          const w=fx.word.length*15+10;
          box(c,fx.x-w/2,fx.y-25-32*f,w,23,10,paper);
          label(c,fx.word,fx.x,fx.y-14-32*f,16);
        }
        c.restore();
      }
      if (storm>0) {
        c.fillStyle='#95efff40';
        c.fillRect(0,54,480,470);
        for (let i=0;i<55;i++) {
          const x=i*157%480, y=60+(i*29+t*380)%450;
          line(c,[[x,y],[x-4,y+11]],paper,2.5);
        }
      }
    }
    function ribbon(c) {
      box(c,10,9,460,43,18,'#70544436');
      box(c,10,6,460,43,18,paper,ink,2.4);
      let msg;
      if (hintTime>0) msg=hint;
      else if (selected) msg=cards[selected.unit.kind].title+' '+selected.unit.level+' 级'+(orchard?'  耐久 '+selected.unit.hp:'  圈内自动攻击');
      else if (rest>0) msg='第 '+(wave+1)+' 波将在 '+Math.ceil(rest)+' 秒后到来';
      else if (!playing) msg=orchard?'点 ＋ 布阵，守住下方栅栏':'点 ＋ 建塔，守住野餐篮';
      else msg='第 '+(wave+1)+' 波   ·   剩余 '+(waves[wave].length-next+enemies.length)+' 只小虫';
      label(c,msg,25,28,17,ink,'left');
      if (orchard) {
        const ready=charge>=100;
        box(c,330,10,136,35,14,ready?'#4dbaae':'#d4eef0','#5a9493',1.8);
        label(c,ready?'释放阵雨':'阵雨 '+Math.floor(charge)+'%',398,27,16,ready?'white':'#356a72');
      } else {
        for (let i=0;i<5;i++) {
          const x=342+i*25;
          disk(c,x,27,9,i<wave?'#7ec998':i===wave?honey:'#e6dac5',i===wave?ink:'#b3a07c',1.5);
          if (i<wave) line(c,[[x-4,27],[x-1,30],[x+4,24]],paper,2);
        }
      }
    }
    function toolbar(c) {
      box(c,-6,525,492,145,24,'#fff2d8',ink,3);
      for (let i=0;i<4;i++) {
        const a=cards[i], x=9+i*117, cx=x+55, primary=i===3;
        const active=!primary && !selected && card===i;
        const y=active?532:538;
        const edge=primary?'#9c4d34':active?a.edge:'#b28b6a';
        const bg=primary?'#ffb363':selected?['#d4f4df','#ffe7ce',paper][i]:a.bg;
        box(c,x,y+4,110,89,16,edge,ink,2.1);
        box(c,x,y,110,89,16,bg,active?edge:ink,active?4:2.1);
        if (primary) {
          if (playing) {
            label(c,speed+'×',cx,y+29,28);
            label(c,'切换速度',cx,y+64,16);
          } else {
            line(c,[[cx-6,y+17],[cx+9,y+28],[cx-6,y+39],[cx-6,y+17]],ink,3);
            fill(c,ink);
            label(c,wave?'下一波':'开战',cx,y+63,20);
          }
        } else if (selected) {
          const u=selected.unit;
          const cost=upgradeCost(u);
          label(c,['升级','回收','返回'][i],cx,y+28,19);
          label(c,[u.level===3?'已满级':'−'+cost,'+'+Math.floor(u.paid*.75),'取消选择'][i],
            cx,y+62,17,i===0 && cash<cost?'#b85149':ink);
        } else {
          icon(c,i,cx,y+28,45,active?'happy':'idle');
          label(c,a.name,cx-23,y+67,16);
          disk(c,cx+5,y+67,6,honey,'#c47b39',1.5);
          label(c,a.cost,cx+26,y+67,17,cash<a.cost?'#bd5256':ink);
        }
      }
    }
    function draw(c) {
      c.save();
      c.lineCap='round';
      c.lineJoin='round';
      if (!backdrop && typeof document!=='undefined') {
        backdrop=document.createElement('canvas');
        backdrop.width=960;
        backdrop.height=1280;
        const b=backdrop.getContext('2d');
        b.scale(2,2);
        b.lineCap=b.lineJoin='round';
        terrain(b,orchard);
      }
      if (backdrop) c.drawImage(backdrop,0,0,480,640);
      else terrain(c,orchard);
      if (orchard && next<waves[wave].length) {
        const x=lanes[waves[wave][next].lane], y=77+Math.sin(t*5)*3;
        disk(c,x,y,16,'#ff966c',ink,2);
        line(c,[[x-7,y-2],[x,y+5],[x+7,y-2]],paper,4);
      } else if (!orchard) {
        c.save();
        api.pet(c,'mint',44,431,46,rest>0?'happy':'idle',t);
        c.restore();
        for (let i=0;i<3;i++) {
          const x=(t*28+i*18)%54;
          line(c,[[x-3,99],[x+3,105],[x-3,111]],'#b7754c',3);
        }
      }
      if (selected && !orchard) {
        disk(c,selected.x,selected.y,reach(selected.unit),'#fff7c148',paper,2);
      }
      for (const p of pads) drawUnit(c,p);
      for (const e of enemies) if (e.hp>0) bug(c,e,t);
      drawEffects(c);
      ribbon(c);
      toolbar(c);
      if (dragging && dragging.y<520) {
        c.globalAlpha=.7;
        icon(c,card,dragging.x,dragging.y,54);
      }
      c.restore();
    }
    return { update, draw, down, move, up };
  }
  window.register('picnic', api => makeGame(api,false));
  window.register('orchard', api => makeGame(api,true));
})();
