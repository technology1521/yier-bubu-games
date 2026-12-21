(() => {
  'use strict';
  // Hero numbers also identify the portraits and are stable across replays.
  const heroes=[];
  const boost=(p,n)=>{p.power=Math.min(3,p.power+n)};
  const scorch=(a,b)=>{b.source=a.id;b.burn=Math.min(3,b.burn+1)};
  function hero(name,hp,skill,cost,target,desc,use,passive,trait,event,trigger){
    const faction='魏蜀吴群'[Math.floor(heroes.length/8)];
    heroes.push({name,faction,hp,skill,cost,target,aid:target!=='other',desc,use,passive,trait,
      on(type,c,a,b){
        if(type==='start'){a.plays=0;a.strikes=0}
        if(type==='card')a.plays=(a.plays||0)+1;
        if(type==='hit')a.strikes=(a.strikes||0)+1;
        return type===event&&trigger(c,a,b)!==false;
      }
    });
  }

  // 魏
  hero('曹操',5,'夺粮令',1,'other','若对方手牌比你多，夺1牌。再造成1伤',
    (c,a,b)=>{if(b.hand.length>a.hand.length)c.steal(a,b,1);c.damage(a,b,1)},
    '屯粮','结束时恰有4张手牌，获得1甲和1士气','end',
    (c,a)=>{if(a.hand.length!==4)return false;c.armor(a,1);c.charge(a,1)});
  hero('典韦',6,'戟墙',2,'other','有甲时耗1甲打2伤。无甲时得2甲打1伤',
    (c,a,b)=>{const n=a.shield?2:1;c.armor(a,n===2?-1:2);c.damage(a,b,n)},
    '护帐','每局首次受伤后获得2甲','hurt',
    (c,a)=>{if(a.heldGate)return false;a.heldGate=true;c.armor(a,2)});
  hero('郭嘉',4,'夜呈策',1,'any','目标摸2牌。给他人时自己也摸1牌',
    (c,a,b)=>{c.draw(b,2);if(a!==b)c.draw(a,1)},
    '奇算','受伤状态下，打出第2张牌后多1行动','card',
    (c,a)=>{if(a.plays!==2||a.hp>=a.max)return false;a.actions++});
  hero('张辽',5,'截旗',1,'other','削减对方1士气，造成1伤',
    (c,a,b)=>{c.charge(b,-1);c.damage(a,b,1)},
    '突围','闪避后下次攻击伤害加1','dodge',
    (c,a)=>boost(a,1));
  hero('甄姬',4,'洛水镜',2,'any','若目标已受伤，回2血。满血则获2甲',
    (c,a,b)=>{if(b.hp<b.max)c.heal(b,2);else c.armor(b,2)},
    '清歌','施技后若手牌不超过3张，摸1牌','cast',
    (c,a)=>{if(a.hand.length>3)return false;c.draw(a,1)});
  hero('许褚',5,'压阵',1,'self','获得1甲，下次攻击伤害加1',
    (c,a)=>{c.armor(a,1);boost(a,1)},
    '卸重','每回合首次打伤人时有至少2甲，耗1甲摸2牌','hit',
    (c,a)=>{if(a.strikes!==1||a.shield<2)return false;c.armor(a,-1);c.draw(a,2)});
  hero('司马懿',4,'断星',2,'other','令对方弃1牌，下回合无法发动主动技',
    (c,a,b)=>{c.discard(b,1);b.silence=true},
    '伏线','回合结束时士气不足2，摸1牌并获1甲','end',
    (c,a)=>{if(a.energy>=2)return false;c.draw(a,1);c.armor(a,1)});
  hero('夏侯惇',5,'逆锋',2,'other','削1甲后造成1伤。血量低于对方时改为2伤',
    (c,a,b)=>{c.armor(b,-1);c.damage(a,b,a.hp<b.hp?2:1)},
    '孤炬','受伤后仅剩1血，获得2士气和1甲','hurt',
    (c,a)=>{if(a.hp!==1)return false;c.charge(a,2);c.armor(a,1)});

  // 蜀
  hero('刘备',5,'结伴行',1,'any','目标回1血。给他人时双方各摸1牌',
    (c,a,b)=>{c.heal(b,1);if(a!==b){c.draw(a,1);c.draw(b,1)}},
    '访贤','回合开始时有人手牌比你多，获得1甲','start',
    (c,a)=>{if(!c.others(a).some(p=>p.hand.length>a.hand.length))return false;c.armor(a,1)});
  hero('关羽',5,'青龙破',2,'other','对无甲者造成2伤。有甲则先削2甲再打1伤',
    (c,a,b)=>{const n=b.shield?1:2;c.armor(b,-2);c.damage(a,b,n)},
    '归鞘','击倒对手时回1血，摸1牌','kill',
    (c,a)=>{c.heal(a,1);c.draw(a,1)});
  hero('诸葛亮',4,'调东风',2,'self','摸2牌，本回合多1行动',
    (c,a)=>{c.draw(a,2);a.actions++},
    '八阵图','打出第3张牌后，获得2甲','card',
    (c,a)=>{if(a.plays!==3)return false;c.armor(a,2)});
  hero('张飞',6,'震桥',1,'other','削1甲并令对方弃1牌。原本无牌则打1伤',
    (c,a,b)=>{c.armor(b,-1);if(b.hand.length)c.discard(b,1);else c.damage(a,b,1)},
    '长啸','回合开始时血量不超过3，下次攻击伤害加1','start',
    (c,a)=>{if(a.hp>3)return false;boost(a,1)});
  hero('黄月英',4,'木鹊',1,'any','目标获1甲并摸1牌。手牌为空时多摸1牌',
    (c,a,b)=>{c.armor(b,1);c.draw(b,b.hand.length?1:2)},
    '巧簧','闪避后回复1血','dodge',
    (c,a)=>{if(a.hp>=a.max)return false;c.heal(a,1)});
  hero('赵云',5,'银龙引',1,'other','若目标有甲，自己摸1牌。再造成1伤',
    (c,a,b)=>{if(b.shield)c.draw(a,1);c.damage(a,b,1)},
    '回马','每回合首次打伤人时手牌不超过3张，获1甲','hit',
    (c,a)=>{if(a.strikes!==1||a.hand.length>3)return false;c.armor(a,1)});
  hero('马超',5,'踏营',2,'other','目标若手牌至少3张，弃2牌。再造成1伤',
    (c,a,b)=>{if(b.hand.length>=3)c.discard(b,2);c.damage(a,b,1)},
    '追驰','击倒对手时多1行动，获得1士气','kill',
    (c,a)=>{a.actions++;c.charge(a,1)});
  hero('黄忠',4,'引弦',1,'self','弃1牌，下次攻击伤害加2。无牌时改为摸1牌',
    (c,a)=>{if(a.hand.length){c.discard(a,1);boost(a,2)}else c.draw(a,1)},
    '稳阵','结束时若受伤且士气至少3，耗1士气回1血','end',
    (c,a)=>{if(a.energy<3||a.hp>=a.max)return false;c.charge(a,-1);c.heal(a,1)});

  // 吴
  hero('孙权',5,'分舟',1,'any','目标摸1牌并获1士气。给他人时自己获1甲',
    (c,a,b)=>{c.draw(b,1);c.charge(b,1);if(a!==b)c.armor(a,1)},
    '点将','回合开始时若士气已满，耗1士气多1行动','start',
    (c,a)=>{if(a.energy<4)return false;c.charge(a,-1);a.actions++});
  hero('周瑜',4,'火雨',2,'other','造成1伤，施加1层灼烧',
    (c,a,b)=>{c.damage(a,b,1);if(b.hp>0)scorch(a,b)},
    '鼓风','每回合首次打伤人时，若对方正灼烧，摸2牌','hit',
    (c,a,b)=>{if(a.strikes!==1||!b.burn)return false;c.draw(a,2)});
  hero('大乔',4,'归帆',1,'any','清除目标的封技、灼烧，并回1血',
    (c,a,b)=>{b.silence=b.locked=false;b.burn=0;c.heal(b,1)},
    '护航','对他人施技后，自己获得2甲','cast',
    (c,a,b)=>{if(a===b)return false;c.armor(a,2)});
  hero('甘宁',5,'越浪',2,'other','夺取对方1牌，并削去2甲',
    (c,a,b)=>{c.steal(a,b,1);c.armor(b,-2)},
    '银铃','打出第1张牌后手牌至少5张，下次攻击加1伤','card',
    (c,a)=>{if(a.plays!==1||a.hand.length<5)return false;boost(a,1)});
  hero('小乔',4,'绣扇',2,'any','目标获得2甲，若血量不超过2，再回1血',
    (c,a,b)=>{c.armor(b,2);if(b.hp<=2)c.heal(b,1)},
    '玉坠','闪避后获得1士气，摸1牌','dodge',
    (c,a)=>{c.charge(a,1);c.draw(a,1)});
  hero('吕蒙',5,'渡江计',2,'other','目标有至少2士气时打2伤，否则封技并打1伤',
    (c,a,b)=>{if(b.energy<2)b.silence=true;c.damage(a,b,b.energy<2?1:2)},
    '藏桨','回合末持牌至少6张，获1甲。超过6张再获1士气','end',
    (c,a)=>{if(a.hand.length<6)return false;c.armor(a,1);if(a.hand.length>6)c.charge(a,1)});
  hero('孙尚香',5,'鹊弓',1,'other','有甲者削2甲，自己下击加1伤。无甲者打1伤',
    (c,a,b)=>{if(b.shield){c.armor(b,-2);boost(a,1)}else c.damage(a,b,1)},
    '连弩','每回合第2次打伤人后，摸1牌并获1士气','hit',
    (c,a)=>{if(a.strikes!==2)return false;c.draw(a,1);c.charge(a,1)});
  hero('陆逊',4,'围焰',1,'other','施加1层灼烧。目标原有灼烧时还需弃1牌',
    (c,a,b)=>{if(b.burn)c.discard(b,1);scorch(a,b)},
    '引薪','回合开始时若无甲，额外摸1牌','start',
    (c,a)=>{if(a.shield)return false;c.draw(a,1)});

  // 群
  hero('貂蝉',4,'蝶影',1,'other','封住对方下回合主动技，让其摸1牌。自己获1甲',
    (c,a,b)=>{b.silence=true;c.draw(b,1);c.armor(a,1)},
    '留香','回合末若有他人被封技，获得1士气','end',
    (c,a)=>{if(!c.others(a).some(p=>p.silence))return false;c.charge(a,1)});
  hero('吕布',5,'裂城',2,'other','弃2牌，造成3伤。手牌不足时不弃牌，改为1伤',
    (c,a,b)=>{const n=a.hand.length>=2?3:1;if(n===3)c.discard(a,2);c.damage(a,b,n)},
    '赤骥','击倒对手时获得2甲','kill',
    (c,a)=>c.armor(a,2));
  hero('华佗',4,'杏林方',2,'any','目标回2血。若有灼烧，清除并返还你1士气',
    (c,a,b)=>{c.heal(b,2);if(b.burn){b.burn=0;c.charge(a,1)}},
    '药囊','结束时血量不超过2且无甲，获1甲并摸1牌','end',
    (c,a)=>{if(a.hp>2||a.shield)return false;c.armor(a,1);c.draw(a,1)});
  hero('董卓',6,'横征',2,'other','对有牌者夺1牌并打1伤。对无牌者打2伤',
    (c,a,b)=>{const n=b.hand.length?1:2;if(n===1)c.steal(a,b,1);c.damage(a,b,n)},
    '积粮','结束时若受伤且持牌至少5张，弃1牌回1血','end',
    (c,a)=>{if(a.hp>=a.max||a.hand.length<5)return false;c.discard(a,1);c.heal(a,1)});
  hero('蔡文姬',4,'胡笳调',1,'any','目标解除封技并获得1士气，自己摸1牌',
    (c,a,b)=>{b.silence=b.locked=false;c.charge(b,1);c.draw(a,1)},
    '思乡','受伤时若士气至少3，耗1士气获得2甲','hurt',
    (c,a)=>{if(a.energy<3)return false;c.charge(a,-1);c.armor(a,2)});
  hero('袁绍',5,'战檄',2,'other','对方手牌不少于你则打2伤，否则弃2牌减1士气',
    (c,a,b)=>{if(b.hand.length>=a.hand.length)c.damage(a,b,2);else{c.discard(b,2);c.charge(b,-1)}},
    '门第','回合开始时无人比你手牌多，获得1士气','start',
    (c,a)=>{if(c.others(a).some(p=>p.hand.length>a.hand.length))return false;c.charge(a,1)});
  hero('张角',4,'风雷符',2,'other','削1甲，施加1层灼烧。目标士气至少3时再减2',
    (c,a,b)=>{c.armor(b,-1);scorch(a,b);if(b.energy>=3)c.charge(b,-2)},
    '引霆','闪避时，给攻击者施加1层灼烧','dodge',
    (c,a,b)=>{if(a===b||b.hp<=0)return false;scorch(a,b)});
  hero('孟获',5,'林祀',2,'self','回1血，获得1甲，下次攻击伤害加1',
    (c,a)=>{c.heal(a,1);c.armor(a,1);boost(a,1)},
    '重整','每局首次受伤后仅余1血，立即回2血','hurt',
    (c,a)=>{if(a.hp!==1||a.rallied)return false;a.rallied=true;c.heal(a,2)});

  window.LordHeroes=heroes;
})();
