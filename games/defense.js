(() => {
  'use strict';
  const ink = '#573f42', paper = '#fff9e5', honey = '#ffc650', tau = Math.PI * 2;
  const clamp = (v, l, h) => Math.min(h, Math.max(l, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const point = ([x,y]) => ({ x, y });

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
  // Projectile silhouettes also distinguish the attacks when playing without sound.
  function projectile(c,s,orchard) {
    c.save();
    c.translate(s.x,s.y);
    if (!orchard) c.rotate(Math.atan2(s.target.y-s.y,s.target.x-s.x));
    if (orchard && s.kind===0) {
      line(c,[[0,3],[0,17]],'#fffaaca0',6);
      line(c,[[0,-5],[1,-11]],ink,2);
      oval(c,4,-9,4,2,'#76c859',ink,1,-.4);
      for (const side of [-1,1]) oval(c,side*3,0,5.7,7.5,'#fc5863',ink,1.5,side*.18);
      oval(c,-3,-3,2,1,paper);
    } else if (orchard) {
      oval(c,3,-7,6,2.8,'#94dc69',ink,1.4,-.4);
      for (const [x,y] of [[-4,-3],[4,-3],[0,4]]) {
        disk(c,x,y,4.8,'#995dca',ink,1.5);
        disk(c,x-1.4,y-1.4,1.4,paper);
      }
    } else if (s.kind===0) {
      for(const a of [-.55,0,.55]) oval(c,-8,4*a,5,1.9,'#72c84d','#498640',1,-a);
      c.beginPath();
      c.moveTo(10,0);
      c.quadraticCurveTo(-8,-11,-7,0);
      c.quadraticCurveTo(-8,11,10,0);
      fill(c,'#ff8c30',ink,1.5);
      line(c,[[-4,-2],[0,-1]],'#ffe7a1',1.8);
    } else if (s.kind===1) {
      oval(c,0,0,10,7,s.stun?'#ffdc64':'#e7b56d',ink,1.7,-.45);
      for(const [x,y] of [[-5,2],[2,-3],[4,2]]) disk(c,x,y,1.2,'#ac6836');
      oval(c,-4,-2,2.6,1.3,paper,null,0,-.45);
    } else {
      line(c,[[-6,-2],[-12,-2],[-13,-5]],'#429158',3);
      c.beginPath();
      c.moveTo(-7,-5);
      c.bezierCurveTo(1,-9,4,2,12,2);
      c.bezierCurveTo(6,9,-11,8,-7,-5);
      fill(c,'#ff4b3c',ink,1.6);
      line(c,[[-4,-2],[0,-1]],paper,1.6);
    }
    c.restore();
  }
  function ailment(c,e,t,orchard) {
    const {x,y}=e, r=[16,13,21,28][e.form];
    if (e.slow>0 && orchard) {
      for (const side of [-1,1]) {
        oval(c,x,y+4,r+4,r*.29,'#0000','#45885a',3,side*.23);
        oval(c,x+side*r,y+7,6,3.3,'#b0e971','#45885a',1.4,-side*.58);
      }
    }
    if (e.stun>0) {
      for (let i=0;i<3;i++) {
        const a=t*8+i*tau/3;
        disk(c,x+Math.sin(a)*16,y-r-15+Math.cos(a)*4,3.6,'#ffed65',ink,1.3);
      }
    }
    if (e.burn>0) {
      for(const dx of [-9,0,9]) {
        const h=11+3*Math.sin(t*17+dx);
        oval(c,x+dx,y+r-3,5,h*.65,'#fa582a','#d2581c',1,-.23);
        oval(c,x+dx,y+r,3,h*.38,'#ffe567');
      }
    }
  }
  function bug(c, e, t, api) {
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
    api.face(c,e.form%2,0,r*.06,1.45*r);
    c.restore();
    if (e.hp < e.max || e.form === 3) health(c,e.x,y-r-10,r*1.8,e.hp/e.max,'#ff7373');
  }
  function health(c,x,y,w,f,color) {
    box(c,x-w/2,y,w,5,3,'#664d46');
    if (f > 0) box(c,x-w/2+1,y+1,(w-2)*f,3,2,color);
  }

  // These control points produce the road, tower sites, entrance and basket together.
  // Turns stay outside the buildable strips even in the narrow valley layouts.
  function layout(level,random) {
    const flip=level%2===0,vertical=(level-1)%4>=2;
    const shape=Math.floor((level-1)/4)%5;
    function project(x,y) {
      if(flip)x=480-x;
      return vertical?[525-y,285+(x-240)*.86]:[x,y];
    }
    const rows=[99+random()*10,224+random()*15,350+random()*12,468+random()*8];
    const turn=[425,57,425].map((x,i)=>{
      const pinch=shape===i+1||shape===4;
      return x+(i===1?1:-1)*((pinch?42:0)+random()*20);
    });
    const road=[],paths=[];
    const add=(x,y)=>road.push(project(x,y));
    add(-24,rows[0]);
    for(let i=0;i<3;i++){
      const y=rows[i],bottom=rows[i+1],mid=(y+bottom)/2,sign=i===1?-1:1;
      const corner=turn[i],start=corner-sign*60;
      add(start,y);
      for(let n=1;n<=24;n++){
        const a=Math.PI*n/24;
        add(start+sign*60*Math.sin(a),mid-(mid-y)*Math.cos(a));
      }
      const first=i===1?corner+66:90,last=i===1?375:corner-66;
      for(let k=0;k<3;k++)paths.push(project(first+(last-first)*k/2+random()*10-5,mid));
    }
    add(82,rows[3]);
    const roadD=[0];
    for(let i=1;i<road.length;i++)roadD.push(roadD[i-1]+dist(point(road[i]),point(road[i-1])));
    function roadAt(d) {
      let i=1;
      while(i<road.length-1&&d>roadD[i])i++;
      const [x,y]=road[i-1],[x2,y2]=road[i];
      const f=clamp((d-roadD[i-1])/(roadD[i]-roadD[i-1]),0,1);
      return {x:x+f*(x2-x),y:y+f*(y2-y),angle:Math.atan2(y2-y,x2-x)};
    }
    return {road,paths,roadAt,roadEnd:roadD[roadD.length-1],basket:project(76,rows[3]),guard:project(44,rows[3]-34)};
  }
  const lanes = [84,188,292,396];
  const rows = [264,330,396,462];
  const regions=[
    ['春风坡','#c2eaa4','#a9dc89'],['蜜橘园','#ffe59c','#f4c485'],
    ['海盐湾','#bbf0f0','#8bdbc9'],['樱花坂','#ffe0e2','#e9b3cd'],
    ['星光谷','#d0c7fb','#aaa3e7'],['薄荷岛','#ceefd7','#80d5b8'],
    ['枫糖林','#ffe1a7','#e8ab79'],['蓝莓湖','#c9e6ff','#95bddd'],
    ['月桂山','#e5ecbb','#aaca8b'],['雪绒镇','#e5f6ff','#c4def4'],
    ['桃子岭','#ffe0bf','#ffb3a2'],['彩虹桥','#ffe4ad','#a7dce6']
  ];
  function campaign(api,orchard){
    const stage=api.level, chapter=Math.floor((stage-1)/25), local=(stage-1)%25;
    const rank=(stage-1)/299, hard=local%5===4, finale=local===24;
    const formation=local%5;
    const total=4+Math.floor(chapter/3)+(chapter===11?1:0);
    const fronts=[0,1,2,3];
    for(let k=3;k>0;k--){
      const i=Math.floor(api.random()*(k+1));
      [fronts[k],fronts[i]]=[fronts[i],fronts[k]];
    }
    const waves=Array.from({length:total},(_,wave)=>{
      const depth=wave/(total-1), boss=wave===total-1;
      const size=(orchard?7:6)+Math.round(depth*8+rank*4);
      const army=Array.from({length:size},(_,j)=>{
        // Fronts shift between waves. A regular opening gives time to cover four lanes.
        const group=Math.floor(j/4),packed=formation===2&&wave>0;
        const lane=fronts[(wave+(packed?Math.floor(j/2):j+group))%4];
        const roll=api.random();
        let form=0;
        if (wave>0 || (chapter>=2&&j>3)) {
          const armor=(formation===3?.30:.09)+depth*.08+rank*.10;
          const sprint=formation===1?.46:.18+rank*.10;
          form=roll<armor?2:roll<armor+sprint?1:0;
        }
        if (boss && (j===Math.floor(size/2)||(finale&&j===size-3)))form=3;
        else if (hard && wave===total-2 && j===4)form=3;
        return {form,lane,weight:[1,.77,1.7,4.1][form]};
      });
      // Keep the wave budget independent of the random mix. Bosses concentrate
      // it on fewer targets, while fast formations distribute it across lanes.
      // Each extra wave also funds upgrades, so its later waves need a matching lift.
      const base=orchard ? 30+77*depth+rank*(80+470*depth) : 32+105*depth+rank*(65+300*depth);
      const budget=Math.round(base*(1+.04*(total-4)*depth)*(size*(1+.14*depth)+(boss?3:0)));
      const weight=army.reduce((sum,e)=>sum+e.weight,0);
      let assigned=0, cumulative=0;
      for(const e of army){
        cumulative+=e.weight;
        e.hp=Math.round(budget*cumulative/weight)-assigned;
        assigned+=e.hp;
      }
      return army;
    });
    const titles=['巡游','疾飞','集群','重甲','首领'];
    const theme=regions[(chapter+(orchard?1:0))%regions.length];
    return {waves,theme,title:theme[0]+' · '+(finale?'双首领':titles[formation]),rank,formation,chapter};
  }

  function terrain(c, orchard, map, theme) {
    const {road,roadAt,roadEnd,basket}=map;
    const sky = c.createLinearGradient(0,0,0,535);
    sky.addColorStop(0,theme[1]);
    sky.addColorStop(1,theme[2]);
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
      c.translate(basket[0]-76,basket[1]-465);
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
      c.restore();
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
      {name:orchard?'苹果一二':'萝卜一二',skill:orchard?'双重穿透':'速射连发',
        tip:orchard?'穿透同路两只虫':'每四次攻击连射三发',
        cost:35,range:127,delay:.46,damage:10,bg:'#ffe5df',edge:'#d96f63'},
      {name:orchard?'葡萄布布':'土豆布布',skill:orchard?'藤蔓缠绕':'减速震晕',
        tip:orchard?'藤蔓缠绕并减速':'范围减速，第三击震晕',
        cost:45,range:119,delay:.98,damage:12,bg:orchard?'#eadcf9':'#f9ead0',edge:orchard?'#9964ac':'#b5763c'},
      orchard
        ? {name:'蜜蜂布布',skill:'产蜜治疗',tip:'产蜜并治疗伙伴',cost:40,delay:6,bg:'#fff0b7',edge:'#bb843c'}
        : {name:'辣椒一二',skill:'爆破灼烧',tip:'范围爆破并灼烧',cost:60,range:133,delay:1.33,damage:25,bg:'#ffdece',edge:'#bd5244'}
    ];
    const {waves,theme,title,rank,formation,chapter}=campaign(api,orchard);
    const map=orchard?{}:layout(api.level,api.random);
    const {roadAt,roadEnd}=map;
    const pads=orchard?rows.flatMap(y=>lanes.map((x,lane)=>({x,y,lane}))):map.paths.map(point);
    const initial=orchard?12+waves[0][0].lane:0;
    // The back row always stays available. Bloom sites attack and produce honey faster.
    if(api.level>1){
      const sites=pads.filter((p,i)=>i!==initial&&(!orchard||p.y!==462));
      for(let i=0;i<2;i++)sites.splice(Math.floor(api.random()*sites.length),1)[0].bloom=true;
      const rocks=(chapter>=3?1:0)+(chapter>=8?1:0);
      for(let i=0;i<rocks;i++){
        const choices=sites.filter(p=>!p.rock && (!orchard||!sites.some(q=>q.rock&&q.lane===p.lane)));
        choices[Math.floor(api.random()*choices.length)].rock=true;
      }
    }
    const enemies=[], shots=[], effects=[];
    let cash=orchard?110:90, hearts=5, points=0, wave=0, next=0, countdown=0;
    let speed=1, ticks=0, playing=false, finished=false, rest=0, t=0, charge=0, income=0;
    let card=0, selected=null, dragging=null, hint='', hintTime=0, lastHUD='', backdrop=null;
    let soundAfter=0, storm=0;
    function place(pad,kind) {
      return pad.unit={
        kind, level:1, volleys:0, paid:cards[kind].cost, hp:kind===2?220:125,
        max:kind===2?220:125, wait:kind===2 && orchard ? 5 : 0, fire:0, flash:0
      };
    }
    place(pads[initial],0);
    function hud() {
      const row = ['爱心 '+hearts,'蜂蜜 '+cash,'波次 '+(wave+1)+'/'+waves.length];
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
    function spawn({form,lane,hp}) {
      const depth=wave/(waves.length-1);
      const velocity=(orchard?29+depth*9:73+depth*20)*(1+rank*.18)*[1,1.45,.8,.72][form];
      const pos = orchard ? {x:lanes[lane],y:74} : roadAt(0);
      enemies.push({...pos,lane,form,hp,max:hp,velocity,d:0,flash:0,slow:0,stun:0,burn:0,phase:next*8,bite:.3});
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
      if (e.burn>0) {
        e.burn=Math.max(0,e.burn-dt);
        e.burnWait-=dt;
        if (e.burnWait<=.00001) {
          hit(e,e.burnPower);
          e.burnWait+=.5;
        }
      }
      e.stun=Math.max(0,e.stun-dt);
      if (e.hp<=0 || storm>0 || e.stun>0) return;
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
        u.wait=config.delay*(p.bloom?.8:1);
        u.fire=.25;
        burst(p,honey,'蜜 +'+n);
        for (const ally of pads) {
          const a=ally.unit;
          if (!a || a===u || a.hp>=a.max) continue;
          const healed=Math.min(a.max-a.hp,12+6*u.level);
          a.hp+=healed;
          effects.push({x:ally.x,y:ally.y,ring:32,life:.62,color:'#41be7b',heal:true,word:'+'+healed});
        }
        return;
      }
      let target=null;
      for (const e of enemies) {
        if (e.hp<=0 || (target && e.d<=target.d)) continue;
        if (orchard ? e.lane===p.lane && e.y<p.y : dist(p,e)<reach(u)) target=e;
      }
      if (!target) return;
      const mult=[1,1.85,3.15][u.level-1];
      u.volleys++;
      const rapid=!orchard && u.kind===0 && u.volleys%4===0;
      const stun=!orchard && u.kind===1 && u.volleys%3===0;
      if (rapid) burst(p,'#ffb643','三连发');
      for (let i=0;i<(rapid?3:1);i++) {
        shots.push({x:p.x,y:p.y-10,kind:u.kind,target,damage:Math.round(config.damage*mult),
          level:u.level,delay:i*.10,stun,source:p,range:orchard?0:reach(u),hits:0});
      }
      u.fire=rapid?.34:.19;
      u.wait=config.delay*(p.bloom?.8:1);
    }
    function shoot(s,dt) {
      const {kind,damage,level}=s;
      if (s.delay>0 && (s.delay-=dt)>0) return true;
      if (orchard && kind===0) {
        // Sweeping each travelled segment catches even two overlapping targets.
        const y0=s.y;
        s.y-=dt*562;
        for (const e of enemies) {
          if (e.hp<=0 || e.lane!==s.source.lane || e===s.first || e.y>y0+12 || e.y<s.y-12) continue;
          hit(e,s.hits===0?damage:Math.round(damage*.7));
          if (++s.hits===2) {
            burst(e,'#ff8382','穿透');
            return false;
          }
          s.first=e;
        }
        return s.y>59;
      }
      if (s.target.hp<=0) {
        if (orchard || kind!==0) return false;
        const next=enemies.find(e=>e.hp>0 && dist(e,s.source)<s.range);
        if (!next) return false;
        s.target=next;
      }
      const e=s.target, d=dist(s,e);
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
          if (other.hp<=0 || dist(other,e)>r) continue;
          if (kind===1) {
            other.slow=1.35+.35*level;
            if (s.stun) other.stun=.8;
          } else {
            if (!other.burn) other.burnWait=.5;
            other.burn=2;
            other.burnPower=Math.max(other.burnPower||0,3+level);
          }
          hit(other,damage);
        }
        const color=kind===2?'#ff672f':orchard?'#529957':s.stun?'#ffdb4d':'#cb9958';
        effects.push({x:e.x,y:e.y,ring:r,life:.62,color,word:s.stun?'震晕':''});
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
        const interval=(orchard?1.47:1.19)-wave/(waves.length-1)*.43;
        countdown+=interval*(formation===2&&wave>0?(next%2?.55:1.45):1)*(1-rank*.13);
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
      // Use the same attack and spawn timing across different display rates.
      ticks+=dt*speed*60;
      while (ticks>=1 && !finished) {
        step(1/60);
        ticks--;
      }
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
        tell(cards[i].name+' · '+cards[i].tip,2.4);
        api.sound('tap');
      }
    }
    function at(x,y) {
      return pads.find(p=>orchard ? Math.abs(p.x-x)<47 && Math.abs(p.y-y)<33 : Math.hypot(p.x-x,p.y-y)<34);
    }
    function choose(p) {
      if (p?.rock) return tell('岩石占位，试试金色花位');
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
      c.save();
      api.pet(c,['peach','mint','extra'][kind],x,y,size,pose,t);
      c.restore();
    }
    function drawUnit(c,p) {
      const u=p.unit;
      if(p.rock){
        oval(c,p.x,p.y+5,24,17,'#9b9ca6',ink,2);
        oval(c,p.x-4,p.y-3,13,7,'#ccced5');
        return;
      }
      if(p.bloom)flower(c,p.x,p.y,18,'#ffe570');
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
      icon(c,u.kind,p.x,p.y-5-(u.fire>0?2:0),u.fire>0?62:58,
        u.flash>0?'hurt':u.fire>0?'attack':rest>0?'happy':'idle');
      if (u.level>1) {
        disk(c,p.x+19,p.y+9,10,honey,ink,2);
        label(c,u.level,p.x+19,p.y+9,14);
      }
      if (orchard && u.hp<u.max) health(c,p.x,p.y+24,39,u.hp/u.max,'#66e69a');
    }
    function drawEffects(c) {
      for (const s of shots) if (s.delay<=0) projectile(c,s,orchard);
      for (const fx of effects) {
        const f=1-fx.life/.62;
        c.save();
        c.globalAlpha=1-f*f;
        if (fx.ring) {
          disk(c,fx.x,fx.y,fx.ring*Math.sqrt(f),'#ffffff44',fx.color,3);
          if (fx.heal) {
            for (const dx of [-23,23]) {
              const x=fx.x+dx,y=fx.y+7-32*f;
              line(c,[[x-5,y],[x+5,y]],'#168952',4);
              line(c,[[x,y-5],[x,y+5]],'#168952',4);
            }
          }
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
      else if (selected) msg=cards[selected.unit.kind].name+' '+selected.unit.level+' 级'+(orchard?'  耐久 '+selected.unit.hp:' · '+cards[selected.unit.kind].skill);
      else if (rest>0) msg='第 '+(wave+1)+' 波将在 '+Math.ceil(rest)+' 秒后到来';
      else if (!playing) msg=api.level===1?(orchard?'点 ＋ 布阵，守住下方栅栏':'点 ＋ 建塔，守住野餐篮'):title+'　金花位加速';
      else msg='第 '+(wave+1)+' 波   ·   剩余 '+(waves[wave].length-next+enemies.length)+' 只小虫';
      label(c,msg,25,28,17,ink,'left');
      if (orchard) {
        const ready=charge>=100;
        box(c,330,10,136,35,14,ready?'#4dbaae':'#d4eef0','#5a9493',1.8);
        label(c,ready?'释放阵雨':'阵雨 '+Math.floor(charge)+'%',398,27,16,ready?'white':'#356a72');
      } else {
        for (let i=0;i<waves.length;i++) {
          const x=455-(waves.length-1-i)*21;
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
          icon(c,i,x+35,y+26,50,active?'happy':'idle');
          disk(c,x+66,y+24,5.8,honey,'#bc763c',1.4);
          label(c,a.cost,x+87,y+24,17,cash<a.cost?'#b43e35':ink);
          label(c,a.name,cx,y+57,15);
          label(c,a.skill,cx,y+76,15,'#6b4d41');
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
        terrain(b,orchard,map,theme);
      }
      if (backdrop) c.drawImage(backdrop,0,0,480,640);
      else terrain(c,orchard,map,theme);
      if (orchard && next<waves[wave].length) {
        const x=lanes[waves[wave][next].lane], y=77+Math.sin(t*5)*3;
        disk(c,x,y,16,'#ff966c',ink,2);
        line(c,[[x-7,y-2],[x,y+5],[x+7,y-2]],paper,4);
        if (!playing) {
          for (const [lane,cx] of lanes.entries()) {
            const bosses=waves[wave].filter(e=>e.form===3 && e.lane===lane).length;
            if (!bosses) continue;
            box(c,cx-36,102,72,26,12,'#ffdd81',ink,2);
            label(c,bosses===2?'双首领':'首领',cx,115,15);
          }
        }
      } else if (!orchard) {
        c.save();
        api.pet(c,'mint',...map.guard,46,rest>0?'happy':'idle',t);
        c.restore();
        for (let i=0;i<3;i++) {
          const p=roadAt(23+(t*28+i*18)%54);
          c.save(); c.translate(p.x,p.y); c.rotate(p.angle);
          line(c,[[-3,-6],[3,0],[-3,6]],'#b7754c',3);
          c.restore();
        }
      }
      if (selected && !orchard) {
        disk(c,selected.x,selected.y,reach(selected.unit),'#fff7c148',paper,2);
      }
      for (const p of pads) drawUnit(c,p);
      for (const e of enemies) if (e.hp>0) {
        bug(c,e,t,api);
        ailment(c,e,t,orchard);
      }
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
