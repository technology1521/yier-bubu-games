(() => {
  'use strict';
  const weapons = ['照溪剑', '逐浪枪', '流萤扇', '撼岳锤'];
  const moves = ['快速连斩', '长距离突刺', '远程飞扇', '重击震晕'];
  const materials = ['青玉', '潮珠', '枫火', '雪晶', '星砂', '金髓'];
  const skills = ['破云斩', '回风阵', '坠星火', '霜花印', '春息', '引雷诀'];
  const effects = ['剑气穿透', '周身连击', '落星轰击', '冰封地面', '恢复生命', '连锁雷击'];
  const mp = [16, 24, 30, 22, 36, 32], cd = [2, 4, 5, 5, 10, 6];
  const keyName = 'yibu.cloud.camp.v1';
  const {min, max, floor, round} = Math;
  const integer = (n, lo, hi) => Number.isInteger(n) ? min(hi, max(lo, n)) : lo;
  let memory, volatile = false;

  function profile() {
    let data = memory;
    if (!volatile) {
      try { data = JSON.parse(localStorage.getItem(keyName)); } catch {}
    }
    const read = (key, base, cap) => base.map((n,i) => integer(data?.[key]?.[i], n, cap));
    const arms = read('arms',[1,0,0,0],12);
    const ranks = read('ranks',[1,1,0,0,0,0],6);
    const slots = read('slots',[0,0],5);
    if (slots[0] === slots[1] || slots.some(i => !ranks[i])) slots.splice(0,2,0,1);
    return {
      side: integer(data?.side,0,1), weapon: arms[data?.weapon] ? integer(data.weapon,0,3) : 0,
      arms, ranks, slots, bag: read('bag',materials.map(() => 0),99999),
      stars: read('stars',Array(120).fill(0),3)
    };
  }

  // A chapter supplies two weapon ranks and one skill rank. The last region caps both.
  function recipe(isSkill, i, rank) {
    if (isSkill) return rank === 6 ? null :
      [max(rank, [0,0,0,1,0,2][i]), rank ? 8 + rank * 2 : [0,0,7,9,10,12][i]];
    if (rank === 12) return null;
    if (rank === 0) return [0,[0,6,9,12][i]];
    return [floor((rank-1)/2), 8 + floor((rank-1)/2)*4 + (rank%2 ? 0 : 10)];
  }

  function create(api, stage) {
    const {level, theme, region, name, waves, tip, boss} = stage;
    const duel = !!api.duel, art = window.CloudArt;
    let p = duel ? {
      side:0, weapon:0, slots:[0,1], arms:weapons.map(() => min(12,1 + floor((level-1)/10))),
      ranks:skills.map(() => theme+1)
    } : profile();
    let tab = 0, arm = p.weapon, spell = p.slots[0], settled = false;
    let time = 0, message = '', until = 0, targets = [];
    const progress = duel ? level-1 : max(p.stars.filter(Boolean).length, window.ParkCampaign?.progress('cloud') || 0);
    const attack = rank => 20 + floor(progress/4) + 3*(rank-1);
    function getBuild() {
      const {side,weapon,arms,ranks,slots} = p;
      return {side,weapon,rank:arms[weapon],skills:slots.slice(),ranks:ranks.slice(),
        hp:150 + round(progress*1.25), atk:attack(arms[weapon])};
    }
    function note(s) { message = s; until = time + 1.7; }
    function save() {
      if (duel) return;
      memory = p;
      try { localStorage.setItem(keyName,JSON.stringify(p)); }
      catch { volatile = true; note('存储不可用，本次进度仅在当前页面保留'); }
    }
    function reward(won, kills, stars) {
      if (duel || settled) return '';
      settled = true;
      p = profile();
      const first = !p.stars[level-1], rating = integer(stars,1,3);
      const amount = won ? 4 + rating + (first ? 3 : 0) + (boss ? 4 : 0) : min(3,Math.ceil(kills/3));
      if (!amount) return '';
      if (won) p.stars[level-1] = max(p.stars[level-1],rating);
      p.bag[theme] = min(99999,p.bag[theme]+amount);
      let text = (won && first ? '首通 ' : '') + materials[theme]+' +'+amount;
      if (won && theme > 0) {
        p.bag[theme-1] = min(99999,p.bag[theme-1]+2);
        text += ' · '+materials[theme-1]+' +2';
      }
      save();
      return text;
    }
    function improve(isSkill, i) {
      if (duel) return;
      const list = isSkill ? p.ranks : p.arms, cost = recipe(isSkill,i,list[i]);
      if (!cost) return;
      const [mat,amount] = cost;
      if (p.bag[mat] < amount) {
        note('还缺 '+(amount-p.bag[mat])+' 枚'+materials[mat]+'，去第 '+(mat+1)+' 章收集');
        return;
      }
      p.bag[mat] -= amount;
      list[i]++;
      if (!isSkill) p.weapon = i;
      note(isSkill && !p.slots.includes(i) ? '修习成功，点下方 U 或 I 装备' :
        (isSkill ? skills : weapons)[i]+' · '+list[i]+' 阶'+(isSkill?'':' 已装备'));
      save();
      api.sound('good');
    }
    function assign(slot) {
      if (!p.ranks[spell]) { note('先修习技能再装备'); return; }
      if (p.slots[1-slot] === spell) p.slots.reverse();
      else p.slots[slot] = spell;
      save();
    }
    function down(x,y) {
      const hit = targets.find(b => x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h);
      if (!hit) return false;
      api.sound('tap');
      targets = [];
      until = 0;
      return hit.run() === true;
    }
    function key(k) { return k === 'Enter'; }
    function draw(c,t) {
      time = t;
      targets = [];
      const ink = '#263e46', jade = '#116962', brown = '#815337', ivory = '#fff8e3';
      const zone = (x,y,w,h,run) => targets.push({x,y,w,h,run});
      function box(x,y,w,h,r,fill,line,width=1.5) {
        c.beginPath(); c.roundRect(x,y,w,h,r);
        c.fillStyle = fill; c.fill();
        if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(); }
      }
      function shade(y,h,a,b) {
        const grad = c.createLinearGradient(0,y,0,y+h);
        grad.addColorStop(0,a); grad.addColorStop(1,b);
        return grad;
      }
      function label(str,x,y,size,color=ink,align='center',maxWidth=430,weight=700) {
        c.font = weight+' '+size+'px "Microsoft YaHei", system-ui, sans-serif';
        c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color;
        c.fillText(String(str),x,y,maxWidth);
      }
      function button(x,y,w,h,text,run,active=false) {
        box(x,y,w,h,12,active ? jade : '#fffbec',active ? '#0b544c' : '#c5af80');
        label(text,x+w/2,y+h/2,18,active ? '#fff9d9' : ink,'center',w-12);
        if (run) zone(x,y,w,h,run);
      }
      function item(x,y,type,i,size) {
        c.save(); art.item(c,x,y,type,i,size); c.restore();
      }
      function badge(x,y,text) {
        box(x-16,y-11,32,22,7,'#bb4b32','#ffebad',1);
        label(text,x,y,13,'#fff7db');
      }
      function select(i) { tab = i; arm = p.weapon; spell = p.slots[0]; }
      function star(x,y,on) {
        c.beginPath();
        for (let i=0;i<10;i++) {
          const a = Math.PI*(i/5-.5), r = i%2 ? 5.8 : 12;
          c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);
        }
        c.closePath(); c.fillStyle = on ? '#ffd15f' : '#11273677'; c.fill();
        c.lineWidth = 1.5; c.strokeStyle = on ? ivory : '#fff4c3aa'; c.stroke();
      }
      c.save();
      c.fillStyle = '#173e40';
      c.fillRect(0,0,480,640);
      c.translate(0,-198);
      art.scene(c,theme,0,t,465);
      c.restore();
      c.save();
      c.fillStyle = shade(0,160,'#0d2539ed','#14354c00'); c.fillRect(0,0,480,160);
      label('第 '+(theme+1)+' 章   /   '+region,23,27,16,'#ffdf92','left',265);
      label('第 '+level+' 关  '+name,22,64,28,'#fffdf1','left',322,800);
      if (duel) label('好友比拼',451,35,18,'#ffedb5','right');
      else {
        label('本关最佳',416,23,14,ivory);
        for (let i=0;i<3;i++) star(386+i*30,52,p.stars[level-1]>i);
      }
      // Keep the hero directly on the ground in the same scene used by the battle.
      art.hero(c,api,113,267,p.side,p.weapon,1,t,'idle',0,111);
      zone(10,111,188,155,() => { p.side = 1-p.side; save(); });
      const build = getBuild();
      box(239,99,219,160,18,'#102f39e6','#ffe7ab');
      for (let i=0;i<2;i++) {
        const x = 250+102*i;
        box(x,110,94,45,11,p.side===i ? '#ffdd90' : '#31606a');
        api.face(c,i,x+22,131,29);
        label(i ? '布布' : '一二',x+62,132,18,p.side===i ? ink : ivory);
        zone(x,110,94,45,() => { p.side = i; save(); });
      }
      item(279,191,'weapon',p.weapon,50);
      label(weapons[p.weapon]+' · '+build.rank+'阶',311,181,18,ivory,'left',137);
      label(moves[p.weapon],311,204,15,'#b4e6d9','left');
      label('生命 '+build.hp+'     攻击 '+build.atk,348,230,16,'#ffdf9d');
      label(p.side?'磐石  ·  受到伤害 −18%':'灵犀  ·  每秒多回 2 灵力',348,248,13,'#c6f8e3');

      box(7,283,466,413,26,'#1a4849','#e5bd77',2);
      box(13,289,454,398,22,shade(289,351,'#fff7dc','#f6e4bc'),'#ffdc90');
      for (let i=0;i<3;i++) {
        button(24+146*i,302,140,45,['行囊','锻造','技能'][i],() => select(i),tab===i);
      }
      if (!tab) {
        label(waves+' 波'+(boss?' · '+boss:' · '+(stage.hazard||'清除妖灵')),32,374,18,ink,'left',192);
        label('三星需半血   '+stage.par+' 秒内',446,374,16,jade,'right',207);
        label(tip,32,403,17,brown,'left',416,600);
        for (let i=0;i<2;i++) {
          const x = 29+216*i, id = p.slots[i];
          box(x,426,206,60,14,'#fffbed','#d6b988');
          item(x+31,456,'skill',id,43);
          label((i?'I':'U')+'   '+skills[id]+'  '+p.ranks[id]+'阶',x+126,456,18,jade,'center',135);
          zone(x,426,206,60,() => { select(2); spell = id; });
        }
        if (duel) label('比拼按关卡统一品阶，装备可自由搭配',240,516,17,brown);
        else materials.forEach((_,i) => {
          const x = 26+72*i;
          if (i===theme) box(x-2,500,70,39,11,'#fff9dc','#c6923d');
          item(x+15,519,'mat',i,26);
          label(p.bag[i],x+47,520,16,ink,'center',36);
          zone(x,496,70,48,() => note(materials[i]+' · 第 '+(i+1)+' 章掉落  /  持有 '+p.bag[i]));
        });
      } else {
        const magic = tab===2, list = magic ? skills : weapons, ranks = magic ? p.ranks : p.arms;
        const id = magic ? spell : arm, rank = ranks[id], step = 432/list.length;
        list.forEach((str,i) => {
          const x = 27+i*step, mid = x+(step-6)/2, chosen = i===id;
          box(x,361,step-6,80,12,chosen?'#d5f2dc':'#fffbed',chosen?jade:'#d4bb8e',chosen?2.5:1);
          item(mid,388,magic?'skill':'weapon',i,45);
          label(str,mid,425,16,ranks[i]?ink:brown,'center',step-10);
          const slot = magic ? p.slots.indexOf(i) : -1;
          if (slot>=0 || (!magic && p.weapon===i)) badge(x+step-18,366,magic?['U','I'][slot]:'装备');
          zone(x,354,step-5,88,() => { if (magic) spell = i; else arm = i; });
        });
        const cost = duel ? null : recipe(magic,id,rank);
        const desc = magic ? effects[id]+' · 消耗 '+mp[id]+' 灵力 · 冷却 '+cd[id]+' 秒' :
          moves[id]+' · 攻击 '+attack(max(1,rank))+(rank && cost ? ' → '+attack(rank+1) : '');
        label((rank ? rank+' 阶' : magic?'待修习':'待锻造')+'   '+desc,240,464,17,ink,'center',418);
        if (magic) {
          for (let i=0;i<2;i++) {
            const k = i?'I':'U', active = p.slots[i]===id;
            button(26+91*i,491,84,53,(active?'已装 ':'装入 ')+k,() => assign(i),active);
          }
        } else {
          const active = p.weapon===id;
          button(26,491,175,53,active?'已装备':rank?'装备':'尚未锻造',() => {
            if (rank) { p.weapon = id; save(); } else note('完成锻造即可装备');
          },active);
        }
        if (!cost) label(duel ? '好友比拼 · 品阶固定' : '已到最高阶',333,518,18,jade);
        else {
          const [mat,n] = cost;
          box(213,491,240,53,12,'#fffbed','#c2a87a');
          item(237,518,'mat',mat,32);
          label(materials[mat],288,507,15,brown);
          label(p.bag[mat]+'/'+n,288,528,15,p.bag[mat]>=n ? jade : '#ad422e','center',65);
          box(327,494,123,47,10,p.bag[mat]>=n?'#ae462d':'#796859');
          label(rank?'升至 '+(rank+1)+' 阶':magic?'修习':'锻造',388,518,17,ivory);
          zone(213,491,110,53,() => note(materials[mat]+' · 第 '+(mat+1)+' 章掉落'));
          zone(327,491,126,53,() => improve(magic,id));
        }
      }
      box(27,562,426,60,17,'#7e3929');
      box(27,559,426,58,17,shade(559,58,'#e27543','#b94527'),'#8e4028',1.8);
      box(32,564,416,48,13,'#ffffff00','#ffe4a288');
      label('开始出战   ›',240,588,24,'#fffbe2');
      zone(27,556,426,70,() => true);
      if (time<until) {
        box(22,231,436,48,15,'#112e38f7','#ffdc8b');
        label(message,240,255,18,ivory,'center',415);
      }
      c.restore();
    }
    return {draw,down,key,getBuild,reward};
  }
  window.CloudCamp = {create};
})();
