(() => {
'use strict';
// Shared court and deterministic 120 Hz physics. Gameplay never consumes random numbers while drawing.
const {floor,ceil,round,abs,sin,cos,atan2,min,max,hypot,sqrt,PI,exp,sign}=Math;
const tau=PI*2, ink='#493548',milk='#fffbec',sun='#ffda59',peach='#ff9184',sky='#7cd8ff',leaf='#76e8b5',iris='#b6a6ff';
const tones=[peach,sky,leaf,sun,iris],dark=['#c64649','#2478ab','#258361','#bd7621','#7142b9'];
const seq=(n,fn=i=>i)=>Array.from({length:n},(_,i)=>fn(i));
const clamp=(x,l,h)=>min(h,max(x,l)),mix=(a,b,s)=>a+(b-a)*s,wrap=(a,p)=>((a%p)+p)%p;
const ang=a=>wrap(a+PI,tau)-PI,dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const pt=(x,y)=>({x,y}),polar=(x,y,a,r)=>pt(x+r*cos(a),y+r*sin(a));
function nearest(a,b,p) {
  const dx=b.x-a.x,dy=b.y-a.y,u=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return pt(a.x+dx*u,a.y+dy*u);
}
function fill(c,col,edge,w=2) {
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function dot(c,x,y,r,col,edge,w,ry=r) {
  c.beginPath();c.ellipse(x,y,max(0,r),max(0,ry),0,0,tau);fill(c,col,edge,w);
}
function rect(c,x,y,w,h,col,edge,r=12,l=2) {
  if(w<=0||h<=0)return;
  const k=min(r,w/2,h/2);
  c.beginPath();c.moveTo(x+k,y);c.arcTo(x+w,y,x+w,y+h,k);
  c.arcTo(x+w,y+h,x,y+h,k);c.arcTo(x,y+h,x,y,k);c.arcTo(x,y,x+w,y,k);
  c.closePath();fill(c,col,edge,l);
}
function line(c,x,y,X,Y,col=ink,w=3) {
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);fill(c,null,col,w);
}
function path(c,ps,col,w=3,bg) {
  c.beginPath();ps.forEach(p=>c.lineTo(p.x,p.y));
  if(bg)c.closePath();fill(c,bg,col,w);
}
function arc(c,x,y,r,a,b,col,w) {
  c.beginPath();c.arc(x,y,r,a,b);fill(c,null,col,w);
}
function star(c,x,y,r,col=sun) {
  path(c,seq(10,i=>polar(x,y,i*PI/5-PI/2,i%2?r*.54:r)),ink,1.6,col);
}
function txt(c,str,x,y,size=18,col=ink,cap=440) {
  c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
  c.fillStyle=col;c.fillText(String(str),x,y+1,cap);
}
function button(c,str,x,y,w,col=milk,h=54) {
  rect(c,x-w/2,y-h/2+4,w,h,'#47324d40');
  rect(c,x-w/2,y-h/2,w,h,col,ink,16);
  txt(c,str,x,y,20,ink,w-10);
}
function bar(c,x,y,w,p,col=leaf,h=12) {
  rect(c,x,y,w,h,'#482c4344');rect(c,x,y,w*clamp(p,0,1),h,col);
}
function orb(c,p,r=15,col=milk) {
  dot(c,p.x+2,p.y+5,r,'#39263342');dot(c,p.x,p.y,r,col,ink,2.3);
  dot(c,p.x-r*.32,p.y-r*.36,r*.26,'#ffffffb8');
}
function badge(c,s,k,x,y,r=24) {
  dot(c,x,y+3,r,'#61314442');dot(c,x,y,r,k?'#ffe0ac':'#fff7ed',ink,2);
  s.api.face(c,k,x,y,r*1.65);
}
function arrow(c,a,b,col,w=4) {
  const u=atan2(b.y-a.y,b.x-a.x);
  line(c,a.x,a.y,b.x,b.y,col,w);
  path(c,[polar(b.x,b.y,u+2.56,w*3),b,polar(b.x,b.y,u-2.56,w*3)],col,w);
}
function fenceBall(p,x,y,r,e=1){
  const d=hypot(p.x-x,p.y-y);
  if(d>=r)return false;
  const nx=d?(p.x-x)/d:1,ny=d?(p.y-y)/d:0,v=p.vx*nx+p.vy*ny;
  p.x=x+nx*r;p.y=y+ny*r;
  if(v>=0)return false;
  p.vx-=(1+e)*nx*v;p.vy-=(1+e)*ny*v;return true;
}
function play(id,title,genre,hint,how,special,skill,game) {
  const help=hint+'。'+how+'。'+special+'。';
  window.addParkGame(id,title,'街机',genre,help,hint,true,
    [[title+' · 一二',skill,how+'。'],[title+' · 布布','连胜应援','连续达成三次目标可获得额外分数，失误会重置连击。']]);
  window.register(id,api=>{
    const level=clamp(api.level||1,1,100),d=(level-1)/99,rank=floor((level-1)/20);
    const rng=api.random,rand=(l,h)=>mix(l,h,rng()),int=n=>floor(rng()*n),pick=l=>l[int(l.length)];
    let ended=false,last='',carry=0,events=[];
    const s={api,level,d,rank,rng,rand,int,pick,t:0,combo:0,score:0,hits:0,lives:5-floor(d*2),goal:4+floor(7*d),info:hint,
      tint:tones[title.charCodeAt(1)%5],floor:milk,held:false,
      cue(x,y,text,col=milk){events.push({x,y,text,col,t:s.t});if(events.length>5)events.shift()},
      pass(x=240,y=210,text='',value=100){
        if(ended)return;
        s.hits++;s.combo++;
        const bonus=s.combo%3===0?50+rank*10:0;
        s.score+=value+bonus;api.sound(bonus?'good':'hit');
        s.cue(x,y,bonus?'连击 '+s.combo+'  +'+(value+bonus):text||'+'+value,bonus?sun:leaf);
        if(s.hits>=s.goal)s.finish(true,'完成 '+s.hits+' 次挑战，剩余 '+s.lives+' 次机会！');
      },
      miss(x=240,y=210,text='再试一次'){
        if(ended)return;
        s.combo=0;s.lives--;api.sound('bad');s.cue(x,y,text,peach);
        if(s.lives<=0)s.finish(false,text+'。'+hint+'。');
      },
      finish(ok,msg){
        if(ended)return;
        ended=true;
        api.end(max(0,round(s.score+(ok?level*10+s.lives*75+max(0,420-s.t*5):0))),ok,msg);
      },
      get over(){return ended}
    };
    const g=game(s);
    function hud(){
      const cells=[s.hits+' / '+s.goal,'得分 '+floor(s.score),g.stat?.()||'机会 '+s.lives],key=cells.join('|');
      if(key!==last){last=key;api.hud(...cells)}
    }
    function input(name){return (x,y)=>{
      if(ended)return;
      if(name==='down')s.held=true;
      if(name==='up')s.held=false;
      g[name]?.(clamp(x,0,480),clamp(y,0,640));hud();
    }}
    hud();
    return {down:input('down'),move:input('move'),up:input('up'),
      key(k){if(!ended){g.key?.(k);hud()}},
      update(dt){
        if(ended)return;
        carry+=min(dt,.15);
        while(carry+1e-9>=1/120&&!ended){
          carry-=1/120;s.t+=1/120;g.tick?.(1/120);
        }
        hud();
      },
      draw(c){
        c.save();c.lineCap=c.lineJoin='round';
        const grad=c.createLinearGradient(0,0,0,640);grad.addColorStop(0,s.tint);grad.addColorStop(1,s.floor);
        c.fillStyle=grad;c.fillRect(0,0,480,640);
        for(let i=0;i<48;i++)dot(c,(i*169+19)%480,(i*107+11)%640,1+i%4,'#ffffff61');
        c.save();g.draw(c);c.restore();
        rect(c,13,10,454,62,'#fff8eaf7',ink,26,2.4);
        for(let k=0;k<2;k++){
          const x=k?435:45;
          dot(c,x,41,33,k?'#ffdfa3':'#ffdbd4',ink,2.1);
          api.pet(c,k?'mint':'peach',x,40,66,s.combo>=3?'happy':'idle',s.t);
        }
        txt(c,s.info,240,32,20,ink,316);
        bar(c,95,53,290,s.hits/s.goal,'#299a79',8);
        events=events.filter(e=>s.t-e.t<.76);
        for(const e of events){
          const age=s.t-e.t,w=min(280,19*e.text.length+20),x=clamp(e.x,8+w/2,472-w/2),y=clamp(e.y-age*59,90,612);
          c.globalAlpha=min(1,(.76-age)*5);rect(c,x-w/2,y-16,w,32,e.col,ink,14,1.8);txt(c,e.text,x,y,17,ink,w-10);
        }
        c.restore();
      }
    };
  });
}

play('spgolf','果岭小球手','绕障推杆',
  '向目标方向滑动挥杆，拖得越远球越快',
  '白线预览推杆距离，球在洞口附近会被吸入',
  '后段绕开岩石和减速沙坑，杆数有限',
  '果岭读线',golf);
play('spcurl','冰壶甜甜圈','刷冰滑行',
  '往上滑出冰壶，让它停在彩色靶区',
  '滑出后再按住刷冰可以延长滑程',
  '后段冰壶会向箭头一侧弯曲，拖得太远会出界',
  '清扫加速',curl);
play('spbowl','彩虹保龄馆','连锁撞瓶',
  '点底部选择站位，向上滑出球撞倒全部球瓶',
  '被击中的球瓶能带倒相邻球瓶',
  '后段分成两组排瓶，绕开挡柱，击球方向比蛮力重要',
  '飞瓶连锁',bowl);
play('spbank','星光撞球','反弹花式',
  '沿白线滑出母球，撞亮全部星球',
  '撞到库边能反弹，连续击中有连击分',
  '后期深色柱会改变路径，注意剩余杆数',
  '镜面反弹',bank);
play('spkick','月牙任意球','弧线射门',
  '向球门滑出足球，射过守门员',
  '手指最后的左右偏移会给球加侧旋',
  '后段有人墙和横移门将，等空隙再射门',
  '弧线球',kick);
play('spvolley','沙滩排球','跑跳对垒',
  '拖动左右跑位，松手起跳顶球',
  '起跳时用头的不同部位控制落点',
  '球落到对方沙地得分，高关对手会预判和扑救',
  '跳跃扣杀',volley);
play('sptennis','草地网球','斜线对抽',
  '左右拖动球拍，接球后自动回击',
  '用拍边回球打到边线，挥动方向也会改变球路',
  '对方漏接得分，后段回合越长球越快',
  '削球变向',tennis);
play('spbase','夏日棒球队','挥棒击球',
  '球到本垒白框时点一下挥棒',
  '正中甜区会打出本垒打，其他有效击球也是安打',
  '后期曲球会突然横移，球落在框外要放过',
  '强力挥棒',base);
play('spkeeper','超级门将','扑救足球',
  '看准足球落点，拖动手套去接',
  '手套中心接球有加分，提前移动能补足扑救时间',
  '后期假动作和弧线球使落点偏移',
  '飞身扑救',keeper);
play('sppin','蜜糖弹珠台','双翼弹球',
  '点屏幕左半或右半弹起对应挡板',
  '把球打回上方撞亮糖果得分',
  '后段挡板缩短，球滑入中央缝隙会失去机会',
  '翻板加速',pin);
play('spfence','花剑俱乐部','预判格挡',
  '看线索点左中右格挡，再点发光区还击',
  '成功挡住来剑后可趁空档反击',
  '后段对手会佯攻，等提示由灰变彩再行动',
  '招架反打',fence);
play('spbox','小熊拳馆','体力攻防',
  '点拳套出拳，按住蓝盾防守',
  '挡下重拳会让对手短暂失衡，此时反击伤害更高',
  '连打会耗尽体力，等绿条回复再出拳',
  '破防重击',box);
play('sprope','花样跳绳','交叉起跳',
  '金色绳结进入绿区时点按起跳',
  '提前起跳，用腾空时间跨过绳子',
  '后期双色绳要按住跳得更久，不要过早起跳',
  '滞空',rope);
play('sprow','龙舟竞渡','节奏划桨',
  '顺节拍在亮色一侧按下再下拉划水',
  '往下划得足够远和准能多得分',
  '跟着左右标记交替，后期出现同侧连划和变速',
  '同步划船',row);
play('spdance','霓虹舞步','滑动编舞',
  '跟着箭头划出方向，按顺序完成舞步',
  '下一拍会提前显示，可在任意位置滑动',
  '后期组合加长，红圈拍停手不动',
  '连步预读',dance);
play('spski','雪线大回转','左右绕旗',
  '拖动滑雪板穿过成对旗杆',
  '从旗门正中通过有额外分数',
  '连续旗门更密，雪面有惯性，要提前变向',
  '精准入门',ski);
play('spdrift','海湾拉力赛','弯道漂移',
  '按住向左右转弯，松手回正',
  '通过弯心会加分，提前反打消除侧滑',
  '跑完赛道即可，越界会损失机会，后期连续发卡弯',
  '漂移修正',drift);
play('spdock','月面着陆','反推降落',
  '按住喷气，手指左右控制水平推力',
  '缓慢落到绿色平台上才算着陆',
  '观察速度和燃料，后期平台移动并有横风',
  '矢量推进',dock);
play('spdive','珊瑚潜水员','氧气探宝',
  '拖动潜水员取珍珠，再回到水面交付',
  '浮出水面可补充氧气，背包能同时带多颗',
  '躲开水母，后期海流会把你横向推开',
  '浮潜补气',dive);
play('spjet','极光飞行队','变色空战',
  '拖动飞机自动射击，轻点切换颜色',
  '同色子弹可以吸收，异色子弹要躲开',
  '后期精英机分裂弹幕，击落目标数量过关',
  '极光护盾',jet);
play('spslice','果汁特攻队','连斩切果',
  '划过水果切开它们，小心黑炸弹',
  '一刀连切能叠加奖励，落地的水果会损失机会',
  '后期混合抛出，先切最高的再折返',
  '连斩',slice);
play('sptrace','彩带滑冰','曲线跟踪',
  '按住发光圆点，沿彩带滑到终点',
  '沿线经过每个检查点，偏离太远需从头开始',
  '后期轨迹更曲折，滑得太快也要贴住路线',
  '冰痕引导',trace);
play('spclimb','云顶攀岩','抓点规划',
  '点亮色岩点向上爬，不要碰尖刺',
  '从当前位置够到下一处落脚点，选金星得加分',
  '后段岩点会左右移动或碎裂，保持节奏',
  '攀登预判',climb);
play('spknot','圈住萤火虫','环绕捕捉',
  '画闭合圈圈住指定颜色的萤火虫',
  '一个圈可同时捕获多只目标',
  '别圈到其他颜色，任务完成后目标会换色',
  '群体捕获',knot);
play('spshield','画线蹦床','画板借力',
  '在空中划线画一块斜跳板',
  '让落下的小球弹到星星上，斜率决定反弹方向',
  '每次只能留一块板，后期星星移动且板变短',
  '画线借力',shield);
play('spwheel','四季转盘','配色接球',
  '拖动圆盘旋转，把同色扇区对准来球',
  '沿圆周滑动可精调角度，配对成功计分',
  '后段增加颜色与变向球，扇区上的编号也要对齐',
  '转盘锁定',wheel);
play('spclock','宝库听音师','旋钮解锁',
  '按住旋钮绕圈转动，指针对准金区松手',
  '看箭头选择顺逆方向，指针越近响声越密',
  '后期每道锁有多重刻度，按顺序转开它们',
  '听声辨位',clock);
play('spgear','齿轮花园','飞针插隙',
  '在齿轮间隙点按发射针脚',
  '针脚随轮转动，避开已经插入的针',
  '后段转速改变并会反向，注意中心箭头',
  '定点飞针',gear);
play('spswing','秋千邮递员','摆荡空投',
  '等秋千摆到合适角度，点击投下包裹',
  '包裹继承摆动速度，白点给出预计落地位置',
  '后期邮筐横移且预报缩短，要预留飞行时间',
  '抛物预判',swing);
play('spdisc','环形快递','变轨绕行',
  '点击在内外轨道间切换',
  '沿环道取星，遇到障碍要提早换轨',
  '后期轨道会反向，收完规定数量过关',
  '变轨加速',disc);
play('sprescue','海岛救生队','弹跳接力',
  '左右拖动救生艇接住落水伙伴',
  '每次弹起都会向右移一段，跳到岸上得分',
  '后期需同时接应多名伙伴，留心不同落点',
  '弹跳接力',rescue);
play('spswitch','彩虹车站','道岔调度',
  '点岔道旁的彩色按钮切换出口',
  '让小车进入相同编号的站台',
  '车辆过岔道后无法改线，后期会有两条支线',
  '轨道变向',junction);
play('spfire','森林消防员','水枪灭火',
  '按住火苗喷水，松手补水',
  '尽早扑灭小火可阻止火势扩大',
  '后期火堆会蔓延，别让水箱一直空着',
  '水柱降温',fire);
play('spcast','星纹法师','手势施法',
  '照怪物头顶的符号一笔画出法术',
  '同一种符号可以一次击退多个目标',
  '左到右画横线、上到下画竖线，折线要经过拐角',
  '法术共鸣',cast);
play('spdig','水晶矿工','掘进避石',
  '滑动一格挖土取水晶，再到出口',
  '从侧边推开圆石，石下失去支撑会坠落',
  '留好撤离路线，后期要拿到更多水晶才能离开',
  '推石开路',dig);

// Aim gestures are relative to the first touch. The player can see the entire trajectory.
function aim(s,ball,launch){
  let a,b;
  return {
    down(x,y){if(!ball().moving)a=b=pt(x,y)},
    move(x,y){if(a)b=pt(x,y)},
    up(x,y){
      if(a&&!ball().moving&&dist(a,pt(x,y))>4)launch(x-a.x,y-a.y);
      a=null;
    },
    guide(c,k=2.8){
      const p=ball();if(p.moving)return;
      const dx=a?b.x-a.x:0,dy=a?b.y-a.y:-43,r=min(hypot(dx,dy),171)*k,u=atan2(dy,dx);
      for(let i=24;i<r;i+=16){
        const q=polar(p.x,p.y,u,i);
        if(q.x<12||q.x>468||q.y<83||q.y>615)break;
        dot(c,q.x,q.y,4,milk,ink,1);
      }
      arrow(c,p,polar(p.x,p.y,u,min(56,r)),a?sun:milk,5);
    }
  };
}
function roll(p,h,drag){
  p.x+=p.vx*h;p.y+=p.vy*h;
  const v=hypot(p.vx,p.vy),a=max(0,v-h*drag)/(v||1);
  p.vx*=a;p.vy*=a;return v<h*drag+1;
}
function bounce(p,l,r,t,b,e=.88){
  if(p.x<l||p.x>r){p.vx*=-e;p.x=clamp(p.x,l,r)}
  if(p.y<t||p.y>b){p.vy*=-e;p.y=clamp(p.y,t,b)}
}
function shoot(p,x,y,v){
  const r=v/(hypot(x,y)||1);
  p.vx=x*r;p.vy=y*r;p.moving=true;
}
function golf(s){
  const {rand,d,rank}=s;
  s.goal=2+rank;
  let p,hole,rocks,sand,shots;
  function layout(){
    p=pt(rand(116,364),547);hole=pt(rand(85,395),150);
    rocks=seq(rank,i=>({...pt(rand(100,380),230+i*67),r:rand(15,24)}));
    sand=seq(max(0,rank-1),i=>pt(rand(75,405),255+i*110));
    shots=6-floor(d*2);s.info='果岭  ·  还可打 '+shots+' 杆';
  }
  layout();
  const hand=aim(s,()=>p,(x,y)=>{shoot(p,x,y,sqrt(620*2.8*min(hypot(x,y),171)));shots--});
  return {...hand,tick(h){
    if(!p.moving)return;
    const slow=sand.some(q=>dist(p,q)<40),rest=roll(p,h,slow?665:310);
    bounce(p,36,444,109,595);
    for(const q of rocks)if(fenceBall(p,q.x,q.y,q.r+12,.85))s.api.sound('tap');
    if(dist(p,hole)<26-d*9){
      s.pass(p.x,p.y,'入洞！',115+shots*20);layout();
    }else if(rest){
      p.moving=false;
      if(!shots){s.miss(p.x,p.y,'杆数用完');layout()}
    }
    s.info=(slow?'沙坑减速':'果岭')+'  ·  还可打 '+shots+' 杆';
  },draw(c){
    rect(c,18,88,444,527,'#62b67b',ink,32);
    for(let i=0;i<6;i++)rect(c,31,105+84*i,418,42,'#a5dc9450');
    sand.forEach(q=>dot(c,q.x,q.y,40,'#f5d596','#bc8c58'));
    rocks.forEach(q=>orb(c,q,q.r,'#847d81'));
    dot(c,hole.x,hole.y,26-d*9,'#fff9bcaf');dot(c,hole.x,hole.y,14,ink);
    line(c,hole.x,hole.y,hole.x,hole.y-66,milk,4);
    path(c,[pt(hole.x,hole.y-63),pt(hole.x+40,hole.y-51),pt(hole.x,hole.y-38)],ink,2,peach);
    orb(c,p,12);hand.guide(c);
  }};
}
function curl(s){
  const {d,rand,rank}=s;
  let p,target,spin,brush;
  function reset(){
    p=pt(240,555);target=pt(rand(138,342),rand(170,239));
    spin=rank?s.pick([-1,1])*rank*11:0;brush=1;
    s.info=(spin?'偏转 '+(spin>0?'→':'←')+'  ·  ':'')+'滑出后按住刷冰';
  }
  reset();
  const hand=aim(s,()=>p,(x,y)=>{if(y<0)shoot(p,x,y,sqrt(480*2.8*min(171,hypot(x,y))))});
  return {...hand,tick(h){
    if(!p.moving)return;
    const fast=s.held&&brush>0;
    if(fast)brush-=h*.8;
    p.vx+=spin*h*hypot(p.vx,p.vy)/455;
    const stop=roll(p,h,fast?110:240);
    if(stop||p.x<28||p.x>452||p.y<88){
      const err=dist(p,target);
      if(err<=77-d*35)s.pass(p.x,p.y,'入圈',round(215-err));
      else s.miss(p.x,p.y,p.y>target.y?'再用点力':'滑过了');
      reset();
    }
  },draw(c){
    rect(c,19,85,442,533,'#dcf7ff',ink,24);
    line(c,240,96,240,605,'#84c2e3',2);
    line(c,25,330,455,330,'#ec8991',4);
    for(let i=0;i<4;i++)dot(c,target.x,target.y,(77-d*35)*(1-i*.25),[dark[1],milk,peach,milk][i]);
    hand.guide(c);orb(c,p,21,'#928f9b');rect(c,p.x-17,p.y-6,34,12,peach,ink);
    if(p.moving&&s.held&&brush>0)line(c,p.x-24,p.y-31,p.x+24,p.y-32+sin(s.t*26)*6,dark[2],10);
    bar(c,55,593,370,brush,dark[1]);
  }};
}
function bowl(s){
  const {rank,rand}=s;
  let p,shots=0;
  const rows=3+floor(rank/2),shift=rand(-41,41),pins=[];
  for(let i=0;i<rows;i++)for(let j=0;j<=i;j++){
    const x=shift+240+(j-i/2)*42;
    pins.push({...pt(x+(rank>=2?(x>240?42:-42):0),168+42*i),alive:true});
  }
  s.goal=pins.length;
  s.lives=4+floor(rows/2)+rank;
  const posts=rank>=3?[pt(240+(shift>0?-1:1)*116,412)]:[];
  function reset(){p=pt(240,565);shots++;s.info='第 '+shots+' 球  ·  点底部换站位'}
  reset();
  const hand=aim(s,()=>p,(x,y)=>{if(y<-5)shoot(p,x,y,380+min(350,hypot(x,y)*3))});
  return {...hand,down(x,y){if(!p.moving&&y>=527)p.x=clamp(x,54,426);hand.down(x,y)},tick(h){
    if(!p.moving)return;
    p.x+=p.vx*h;p.y+=p.vy*h;
    posts.forEach(v=>fenceBall(p,v.x,v.y,48,.9));
    for(const a of [p,...pins]){
      if(a.alive||a.age>.6)continue;
      if(a!==p){a.age+=h;roll(a,h,390)}
      for(const b of pins){
        if(!b.alive||dist(a,b)>(a===p?37:34))continue;
        const v=hypot(a.vx,a.vy);
        if(v<45)continue;
        const angle=atan2(b.y-a.y,b.x-a.x);
        b.alive=false;b.vx=.58*v*cos(angle)+.22*a.vx;b.vy=.58*v*sin(angle)+.22*a.vy;b.age=0;
        s.pass(b.x,b.y,'倒瓶',130);
        a.vx-=b.vx*.22;a.vy-=b.vy*.22;
      }
    }
    if(p.x<25||p.x>455||p.y<103||p.y>605||hypot(p.vx,p.vy)<50){
      if(pins.some(q=>!q.alive&&q.age<.3))return;
      s.lives--;if(s.lives<=0)s.finish(false,'球用完了，瞄准两瓶之间的空隙。');
      reset();
    }
  },stat:()=>s.lives+' 球',draw(c){
    rect(c,17,86,446,540,'#b9674a',ink);
    for(let i=0;i<10;i++)rect(c,35+i*41,96,40,517,i%2?'#ffdc9f':'#ffd18e',null,3);
    for(let i=0;i<5;i++)star(c,110+i*65,461,8,'#d6865b');
    for(const b of pins){
      if(!b.alive&&b.age>.4)continue;
      c.save();c.translate(b.x,b.y);if(!b.alive)c.rotate(b.age*12);
      dot(c,0,5,14,milk,ink,2,17);dot(c,0,-11,10,milk,ink);line(c,-8,-4,8,-4,peach,6);c.restore();
    }
    posts.forEach(b=>orb(c,b,26,'#7774a5'));
    hand.guide(c);orb(c,p,22,iris);dot(c,p.x+7,p.y,4,ink);dot(c,p.x,p.y+7,4,ink);
  }};
}
function bank(s){
  const p=pt(240,544),{rank,d,rand}=s;
  const posts=seq(rank,i=>pt(110+248*(i%2),218+40*i));
  const targets=seq(4+rank,i=>pt(92+i%4*98+rand(-21,21),150+floor(i/4)*246+rand(-16,16)));
  let shots=targets.length+5-floor(d*2);
  s.goal=targets.length;
  const hand=aim(s,()=>p,(x,y)=>{shoot(p,x,y,min(850,230+hypot(x,y)*4));shots--});
  return {...hand,tick(h){
    s.info='撞亮星球  ·  剩余 '+shots+' 杆';
    if(!p.moving)return;
    const rest=roll(p,h,280);
    bounce(p,48,432,113,575,.94);
    for(const b of posts)fenceBall(p,b.x,b.y,39);
    for(const b of targets)if(!b.lit&&dist(p,b)<36){
      b.lit=true;s.pass(b.x,b.y,'点亮');
    }
    if(rest){
      p.moving=false;
      if(!shots)s.finish(false,'杆数用完，试试从侧边反弹。');
    }
  },stat:()=>shots+' 杆',draw(c){
    rect(c,10,80,460,535,'#965242',ink,35);rect(c,31,99,418,492,'#157d73',ink,26);
    for(let i=0;i<8;i++)for(const x of [21,459])dot(c,x,145+56*i,4,milk);
    posts.forEach(q=>orb(c,q,22,'#7c719c'));
    targets.forEach(q=>{dot(c,q.x,q.y,21,q.lit?'#89dfbb4d':'#efa051',ink);star(c,q.x,q.y,16,q.lit?'#81cba3':sun)});
    hand.guide(c);orb(c,p,15);
  }};
}
function kick(s){
  let x=240,y=539,target=240,start=0,elapsed=0,curve=0,moving=false,mid=0;
  const {d,rank}=s,phase=s.rand(-PI,PI),keeper=()=>240+(95+d*36)*sin(phase+s.t*(1.53+d));
  const wall=rank?seq(rank,i=>240+(i-(rank-1)/2)*38+phase*6):[];
  s.info='向球门滑动  ·  左右回勾加弧线';
  return {
    down(a){if(!moving)mid=start=a},
    move(a){if(!moving&&abs(a-start)>abs(mid-start))mid=a},
    up(a,b){
      if(moving)return;
      target=clamp(x+(a-start)*1.6,48,432);curve=clamp((mid-a)*1.5,-126,126);
      elapsed=0;moving=true;
    },
    tick(h){
      if(!moving)return;
      elapsed+=h*(1.25+.3*d);x=mix(240,target,elapsed)+curve*sin(PI*elapsed);y=mix(539,169,elapsed);
      const blocked=wall.some(w=>hypot(x-w,y-330)<33);
      if(blocked||elapsed>=1){
        if(!blocked&&abs(x-keeper())>44+d*9&&abs(x-240)<157)s.pass(x,y,'进球！',curve?175:140);
        else s.miss(x,y,blocked?'被人墙挡住':abs(x-240)>=157?'打偏啦':'被扑出了');
        moving=false;x=240;y=539;
      }
    },
    draw(c){
      rect(c,10,88,460,536,'#61ba75',ink,20);
      for(let k=0;k<6;k++)rect(c,18,120+k*84,444,44,'#b9ef895f');
      rect(c,82,110,316,82,'#daefebaa',milk,3,7);
      for(let i=0;i<15;i++)line(c,94+i*21,112,94+i*21,188,milk,1.5);
      rect(c,50,195,380,132,null,milk,0,3);
      badge(c,s,1,keeper(),168,31);
      wall.forEach(w=>badge(c,s,1,w,330,20));
      if(!moving){
        const a=clamp(240+(mid-start)*1.6,48,432);
        for(let i=1;i<16;i++)dot(c,mix(240,a,i/16),539-i*23,4,milk);
        badge(c,s,0,181,558,29);
      }
      orb(c,{x,y},18);dot(c,x,y,8,ink);
    }
  };
}

function volley(s){
  const d=s.d;
  let x=105,target=x,y=489,vy=0,rival=356,ball,delay,returns;
  function launch(){
    ball={x:360,y:324,vx:s.rand(-213,-148),vy:-243};returns=0;delay=.65;
  }
  function move(a){target=clamp(a,35,205)}
  s.goal=3+floor(2*d);s.info='拖动跑位，松手起跳';
  launch();
  return {down:move,move,up(){if(y>=488)vy=-425},
    tick(h){
      x+=clamp(target-x,-425*h,425*h);
      vy+=970*h;y=min(489,y+vy*h);if(y===489)vy=0;
      if((delay-=h)>0)return;
      ball.vy+=633*h;ball.x+=ball.vx*h;ball.y+=ball.vy*h;
      bounce(ball,20,460,108,610);
      if(ball.y>379&&abs(ball.x-240)<22){
        ball.x=ball.x>240?262:218;ball.vx*=-.68;
      }
      const rx=ball.x+ball.vx*(.06+d*.13);
      rival+=clamp(clamp(rx,275,446)-rival,-h*(42+70*d),h*(40+88*d));
      if(ball.vy>0&&ball.x<240&&hypot(ball.x-x,ball.y-y)<59){
        ball.vx=clamp((ball.x-x)*3.3+191,148,326);ball.vy=y<459?-388:-469;
        s.api.sound('good');returns++;
      }
      if(ball.vy>0&&ball.x>240&&hypot(ball.x-rival,ball.y-487)<52&&returns<1+floor(s.rank/2)){
        ball.vx=-s.rand(119,231);ball.vy=-460;s.api.sound('tap');
      }
      if(ball.y>527){
        if(ball.x>240)s.pass(ball.x,441,'落地得分',120+returns*16);
        else s.miss(ball.x,430,'球落在我方');
        launch();
      }
    },
    draw(c){
      rect(c,0,313,480,327,'#50c7cf');rect(c,0,406,480,234,'#ffe1a0');
      dot(c,398,144,39,sun);line(c,10,547,470,547,milk,6);
      line(c,240,389,240,552,ink,10);dot(c,240,389,10,peach,ink);
      dot(c,x,536,36,'#96694844',null,1,9);badge(c,s,0,x,y,39);badge(c,s,1,rival,487,36);
      orb(c,ball,21,sun);arc(c,ball.x,ball.y,12,s.t*6,s.t*6+PI,milk,5);
      txt(c,'我方',116,589);txt(c,'布布',356,589);
    }};
}
function tennis(s){
  let x=240,want=x,bot=x,ball,n,wait,swing=0;
  const {rand,d}=s;
  function reset(){
    ball={x:240,y:148,vx:rand(-159,159),vy:248+103*d};
    bot=240;n=0;wait=.62;
  }
  function move(a){want=clamp(a,73,407)}
  reset();s.info='侧边击球，调动对手';
  return {down:move,move,tick(h){
    const dx=clamp(want-x,-586*h,586*h);swing=mix(swing,dx/h,.08);x+=dx;
    if((wait-=h)>0)return;
    ball.x+=ball.vx*h;ball.y+=ball.vy*h;bounce(ball,38,442,78,640,1);
    const chase=(ball.vy<0?ball.x:240)-bot;
    bot+=clamp(chase,-h*(83+d*125),h*(83+d*125));
    if(ball.vy>0&&ball.y>=529){
      if(abs(ball.x-x)>72-d*15){s.miss(x,468,'漏球');reset();return}
      ball.vx=clamp((ball.x-x)*5+swing*.31,-391,391);
      ball.vy=-min(592,309+n*27+d*121);n++;s.api.sound('tap');
    }else if(ball.vy<0&&ball.y<153){
      if(abs(ball.x-bot)>47+11*d||n>=4+s.rank){
        s.pass(ball.x,179,'穿越得分',140+n*13);reset();return;
      }
      ball.vy*=-1;ball.vx=rand(-270,270);s.api.sound('hit');
    }
  },draw(c){
    rect(c,12,82,456,544,'#52b47e',ink,22);
    rect(c,32,111,416,461,null,milk,1,3);line(c,240,111,240,572,milk,3);
    for(const y of [227,450])line(c,32,y,447,y,milk,3);
    for(let i=0;i<37;i++)line(c,23+i*12,324,23+i*12,352,ink,1);
    line(c,20,324,459,324,milk,5);line(c,20,353,459,353,ink);
    rect(c,bot-51,128,102,19,peach,ink);badge(c,s,1,bot,109);
    rect(c,x-(72-d*15),536,144-d*30,22,sky,ink);badge(c,s,0,x,586);
    orb(c,ball,13,sun);txt(c,n+' 次回击',103,595,17,milk);
  }};
}
function base(s){
  const {rank,d,rand}=s;
  let t,pitch,side,curve,p,bat=0;
  function reset(){
    pitch=rand(1.35,1.85)-.46*d;t=0;
    side=rank>=2&&s.int(4)===0?s.pick([-119,119]):rand(-46,46);
    curve=rand(-25,25)*rank;p=pt(240,157);
  }
  function hit(){
    if(bat>0)return;
    bat=.24;
    const dy=abs(p.y-490);
    if(dy<58-24*d&&abs(p.x-240)<84)s.pass(p.x,p.y,dy<17?'本垒打！':'安打',dy<17?205:110);
    else s.miss(p.x,p.y,'挥空了');
    reset();
  }
  reset();s.info='框内挥棒，坏球放过';
  return {down:hit,key(k){if(k===' ')hit()},tick(h){
    t+=h;bat-=h;
    const f=clamp(t/pitch,0,1.35);
    p=pt(240+side*f+sin(f*PI)*curve,157+333*f*f);
    if(p.y>548){
      if(abs(side)>84)s.pass(240,434,'坏球保送',95);
      else s.miss(240,442,'好球漏接');
      reset();
    }
  },draw(c){
    rect(c,5,81,470,553,'#86c488',ink,20);
    path(c,[pt(240,110),pt(456,335),pt(240,566),pt(24,335)],milk,6,'#dd9969');
    dot(c,240,175,52,'#ffe0b4');badge(c,s,1,240,159,34);
    rect(c,156,432+d*24,168,116-d*48,'#ffffff69',milk,4,5);
    line(c,160,490,320,490,sun,4);
    const a=polar(83,546,bat>0?-.26:-1.41,203);
    line(c,83,546,a.x,a.y,ink,20);line(c,83,546,a.x,a.y,'#eeb76c',14);
    badge(c,s,0,84,552,35);orb(c,p,9+10*t/pitch);
    arc(c,p.x,p.y,8,1,4,peach,3);
    txt(c,'看准本垒线再挥棒',240,602,17);
  }};
}
function keeper(s){
  const {rank,d,rand}=s;
  let p,target,pos=pt(240,459),want=pos,u,k;
  function reset(){
    target=pt(rand(69,411),rand(338,553));u=-.38;p=pt(240,143);k=rand(-29,29)*rank;
  }
  function move(x,y){want=pt(x,clamp(y,305,576))}
  reset();s.info='拖手套到瞄准圈接球';
  return {down:move,move,tick(h){
    u+=h/(1.55-.67*d);
    const r=min(1,(448+60*d)*h/(dist(want,pos)||1));
    pos=pt(mix(pos.x,want.x,r),mix(pos.y,want.y,r));
    if(u<0)return;
    p=pt(mix(240,target.x,u)+sin(PI*u)*k,mix(143,target.y,u));
    if(u>=1){
      const err=dist(target,pos);
      if(err<63-16*d)s.pass(pos.x,pos.y,'扑救！',round(190-err));
      else s.miss(p.x,p.y,'差一点');
      reset();
    }
  },draw(c){
    rect(c,14,83,452,546,'#41a99a',ink);
    rect(c,28,300,424,292,'#e6ffcf91',milk,6,8);
    for(let i=0;i<10;i++)line(c,53+41*i,302,53+41*i,590,'#ffffff80',2);
    for(let i=0;i<7;i++)line(c,32,327+i*39,449,327+i*39,'#ffffff88',2);
    badge(c,s,1,240,136,44);
    const z=clamp(u,0,1),a=target.x+k*.62*(1-z);
    dot(c,a,target.y,33+21*(1-z),null,dark[0],5);
    dot(c,a,target.y,6,dark[0]);
    orb(c,p,12+15*z);star(c,p.x,p.y,9+7*z,ink);
    for(const f of [-1,1])dot(c,pos.x+f*30,pos.y,26,sky,ink,3,34);
    badge(c,s,0,pos.x,pos.y,26);
  }};
}
function pin(s){
  const {d,rank}=s;
  s.goal=6+2*rank;s.info='点击左边或右边弹起挡板';
  const bumps=seq(5+rank,i=>({...pt(112+i%3*126,175+108*floor(i/3)),r:27+3*(i%2),cool:0}));
  const flippers=[0,0];let p;
  function reset(){p={x:240,y:494,vx:s.rand(-195,195),vy:-825}}
  function flip(k){flippers[k]=.21;s.api.sound('tap')}
  function tip(k){return pt(k?265+d*17:215-d*17,flippers[k]>0?438:557)}
  reset();
  return {down(x){flip(x>=240?1:0)},key(k){if(k==='ArrowLeft'||k==='ArrowRight')flip(k==='ArrowLeft'?0:1)},
    tick(h){
      p.vy+=(765+126*d)*h;
      p.x+=p.vx*h;p.y+=p.vy*h;
      bounce(p,36,444,109,698);
      for(const b of bumps){
        b.cool-=h;
        if(fenceBall(p,b.x,b.y,b.r+14,1.09)&&b.cool<=0){
          b.cool=.43;s.pass(b.x,b.y,'糖果 +1');
        }
      }
      for(let k=0;k<2;k++){
        flippers[k]-=h;
        const a=pt(k?392:88,496),q=nearest(a,tip(k),p),wall=nearest(pt(k?462:18,419),a,p);
        fenceBall(p,wall.x,wall.y,23);
        if(p.vy>0&&dist(p,q)<30&&p.y<q.y+11){
          if(flippers[k]>0){p.vy=-770;p.vx=(k?-1:1)*s.rand(88,250)}
          else fenceBall(p,q.x,q.y,30,.41);
        }
      }
      const v=hypot(p.vx,p.vy);
      if(v>831){p.vx*=831/v;p.vy*=831/v}
      if(p.y>614){s.miss(240,535,'漏球');reset()}
    },draw(c){
      rect(c,16,86,448,532,'#594074',ink,52);
      for(const b of bumps){orb(c,b,b.r,b.cool>0?milk:peach);star(c,b.x,b.y,16)}
      for(let k=0;k<2;k++){
        const x=k?392:88,a=tip(k);
        line(c,k?458:22,419,x,496,iris,17);
        line(c,x,496,a.x,a.y,flippers[k]>0?sun:leaf,26);
        badge(c,s,k,x,496);button(c,k?'右弹':'左弹',k?373:107,581,120,flippers[k]>0?sun:milk,48);
      }
      orb(c,p,15,sky);
    }};
}

function fence(s){
  const {rank,d,int}=s,labels=['左','中','右'];
  let lane,feint,mode,t;
  const strike=1.64-.84*d;
  function next(){
    mode=0;lane=int(3);feint=rank>=2?(lane+1+int(2))%3:lane;t=0;
  }
  function hit(a){
    if(mode===0&&t<strike*.29)return;
    if(a!==lane){s.miss(240,380,mode?'反击落空':'方向错了');next()}
    else if(mode===0){
      t=0;mode=1;lane=(lane+1+int(2))%3;s.api.sound('tap');
    }else{s.pass(240,343,'反击成功',round(180-45*t));next()}
  }
  next();
  return {down(x){hit(min(2,floor(x/160)))},
    key(k){if('123'.includes(k))hit(+k-1)},
    tick(h){
      t+=h;s.info=mode?'点亮色反击':t<strike*.29?'先看清来势':'立刻格挡';
      if(t>strike){s.miss(240,365,mode?'错过机会':'被刺中了');next()}
    },
    draw(c){
      const ready=mode||t>=strike*.29,k=ready?lane:feint,x=86+k*154;
      rect(c,25,108,430,395,'#594b83',ink,35);
      for(let j=0;j<3;j++)rect(c,43+j*154,273,86,211,j===k?(ready?mode?sun:sky:'#b0aabb'):'#796b9a');
      badge(c,s,1,240,185,55);
      line(c,240,241,x,278+163*t/strike,milk,12);
      line(c,211,251,269,251,peach,12);
      bar(c,55,121,370,1-t/strike,sun);
      badge(c,s,0,241,499,36);
      labels.forEach((l,j)=>button(c,l+(mode?'刺':'挡'),86+j*154,582,129,ready&&j===lane?(mode?sun:sky):milk));
    }};
}
function box(s){
  const d=s.d;
  let energy=1,guard=false,cool=0,hit=0,stun=0,timer=s.rand(1.7,2.1);
  s.goal=9+floor(8*d);s.info='红条耗尽前按住蓝盾';
  return {down(x){
    if(x>=240){guard=true;return}
    if(cool>0||energy<.22)return;
    energy-=.22;cool=.26;hit=.2;
    s.pass(323,240,stun>0?'重击！':'直拳',stun>0?175:90);
    if(stun>0&&!s.over)s.pass(316,300,'追加伤害',80);
  },up(){guard=false},tick(h){
    cool-=h;stun-=h;hit-=h;
    if(guard&&s.held)energy=max(0,energy-h*.17);
    else {energy=min(1,energy+h*.30);guard=false}
    timer-=h;
    if(timer<=0){
      if(guard&&energy>.05){stun=.84;s.cue(305,338,'反击窗口！',sun);s.api.sound('good')}
      else s.miss(115,360,'注意防守');
      timer=s.rand(1.58,2.28)-d*.48;
    }
    s.info=stun>0?'抓紧反击！':timer<.53?'按住蓝盾！':'红条耗尽前防守';
  },draw(c){
    rect(c,14,85,452,455,'#e57769',ink,22);
    for(let i=0;i<4;i++)line(c,25,177+58*i,455,177+58*i,milk,8);
    bar(c,45,124,390,timer/2.2,'#9d2342',21);
    const a=timer<.45;
    badge(c,s,1,333,272+7*cos(8*s.t),64);
    orb(c,pt(a?220:280,a?368:313),38,peach);
    badge(c,s,0,133,395,65);
    orb(c,pt(hit>0?286:188,hit>0?275:349),37,sky);
    if(guard)arc(c,133,395,95,-1.37,.23,sky,17);
    if(stun>0)star(c,350,188,22);
    txt(c,'体力',75,490,18,milk);bar(c,113,481,301,energy,leaf,18);
    button(c,'出拳',119,584,196,energy>=.22?peach:milk);
    button(c,'按住防御',361,584,196,guard?leaf:sky);
  }};
}
function rope(s){
  let phase=0,air=0,dual=false,second=0,held=0;
  const {rank,d}=s;let period=s.rand(1.51,1.72)-.61*d;
  s.goal=6+rank*2;
  function jump(){if(air<=0)air=.41}
  return {down:jump,key(k){if(k===' ')jump()},tick(h){
    phase+=h/period;
    if(air>0&&s.held&&held<.23)held+=h;
    else air-=h;
    if(air<=0)held=0;
    s.info=dual?'双绳  ·  按住跳高':'绳结到绿区时起跳';
    if(phase>=1){
      phase-=1;
      if(air<=0)s.miss(240,302,'碰绳了');
      else if(dual)second=.188;
      else s.pass(240,298,'跨过了');
      dual=rank>=2&&s.int(3)===0;period=s.rand(1.45,1.76)-.56*d;
    }else if(second>0&&(second-=h)<=0){
      if(air>0)s.pass(240,302,'双绳成功',170);
      else s.miss(240,300,'第二根绳');
    }
  },draw(c){
    const a=phase*tau+PI/2;
    dot(c,240,325,183,'#fff8d1',ink,3);
    arc(c,240,325,183,PI/2-.37/period*tau,PI/2,leaf,21);
    for(let j=0;j<=(dual?1:0);j++)orb(c,polar(240,325,a-j*.9,183),17,j?peach:sun);
    dot(c,240,425,68,'#65504138',null,1,13);
    s.api.pet(c,'peach',240,345-(air>0?80*sin(air/.61*PI):0),157,air>0?'happy':'idle',s.t);
    button(c,dual?'按住跳':'跳绳',240,574,236,air>0?sun:milk);
  }};
}
function row(s){
  const {d,rank}=s;
  let lane=s.int(2),elapsed=0,period=1.47-.56*d,start=null;
  s.goal=8+2*rank;
  function next(){
    elapsed=0;lane=rank>1&&s.int(4)===0?lane:1-lane;
    period=s.rand(1.32,1.58)-.54*d;start=null;
  }
  return {down(x,y){start=pt(x,y)},move(x,y){
    if(!start||y-start.y<54)return;
    const err=abs(elapsed/period-.76);
    if(Number(start.x>=240)===lane&&err<.245)s.pass(240,283,'划水',round(182-err*230));
    else s.miss(233,280,err>=.245?'跟上节奏':'另一边');
    next();
  },up(){start=null},tick(h){
    elapsed+=h;s.info='绿区向下划  ·  '+(lane?'右桨':'左桨');
    if(elapsed>period){s.miss(240,270,'漏拍');next()}
  },draw(c){
    rect(c,7,86,466,544,'#68c8db',ink,22);
    for(let i=0;i<24;i++)line(c,31+i*87%396,99+wrap(i*139+s.t*156,511),49+i*87%396,99+wrap(i*139+s.t*156,511),milk,4);
    dot(c,240,346,77,'#a76944',ink,4,195);dot(c,240,346,59,'#ffd99a',ink,3,164);
    badge(c,s,0,240,275,39);badge(c,s,1,240,398,39);
    for(let j=0;j<2;j++){
      const x=j?386:94;
      rect(c,x-35,119,70,428,j===lane?'#fffaddbb':'#52718a66');
      rect(c,x-35,337,70,207,j===lane?leaf:'#485b7738');
      if(j===lane)arrow(c,pt(x,362),pt(x,519),dark[2],8);
      if(j===lane)orb(c,pt(x,119+428*elapsed/period),21,sun);
      txt(c,j?'右桨':'左桨',x,583,22,milk);
    }
  }};
}
function dance(s){
  const {rank,d}=s;
  const generate=()=>rank>=2&&s.int(6)===0?4:s.int(4);
  let notes=seq(4,generate),elapsed=0,start;
  const duration=1.42-.77*d;
  s.goal=8+rank*3;
  function consume(a){
    if(a===notes[0])s.pass(240,236,a===4?'休止':'好步！',round(175-abs(duration*.54-elapsed)*55));
    else s.miss(240,240,a===-1?'跟上节拍':'再看箭头');
    notes.shift();notes.push(generate());elapsed=0;start=null;
  }
  return {down(x,y){start=pt(x,y)},move(x,y){
    if(!start||dist(start,pt(x,y))<36)return;
    consume(wrap(round(atan2(y-start.y,x-start.x)*2/PI),4));
  },up(){start=null},key(k){
    const n=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(k);
    if(n>=0)consume(n);
  },tick(h){
    elapsed+=h;
    if(elapsed>duration)consume(notes[0]===4?4:-1);
    s.info=notes[0]===4?'红圈拍  ·  停手':'任意位置划出箭头方向';
  },draw(c){
    rect(c,9,89,462,536,'#30264b',ink,28);
    for(let i=0;i<8;i++)line(c,240,308,23+i*62,611,'#7a559a',2);
    notes.forEach((n,j)=>{
      const a=n*PI/2,x=j?74+j*83:240,y=j?162:358;
      const r=j?29:109;
      dot(c,x,y,r,'#543669',tones[n===4?0:n],5);
      if(n!==4)arrow(c,polar(x,y,a,-r*.56),polar(x,y,a,r*.56),tones[n],r/6);
      else dot(c,x,y,r*.61,null,peach,r/6);
    });
    bar(c,78,519,324,1-elapsed/duration,leaf);
    txt(c,'中央是当前舞步',240,570,19,milk);
  }};
}

function ski(s){
  const {rank,d,rand}=s;
  let x=240,tx=x,v=0,flags=[],t=0,last=x;
  const move=a=>{tx=clamp(a,28,452)};
  const gap=96-47*d;
  s.goal=7+rank*3;s.info='左右拖动穿过旗门';
  return {down:move,move,tick(h){
    t-=h;
    if(t<=0){
      last=clamp(last+rand(-144,144),116,364);flags.push(pt(last,86));t=1.31-.58*d;
    }
    v=clamp(v+((tx-x)*72-v*13)*h,-433,433);x=clamp(x+v*h,25,455);
    for(const f of flags){
      f.y+=(194+d*143)*h;
      if(!f.done&&f.y>=492){
        f.done=true;
        const e=abs(x-f.x);
        if(e<gap)s.pass(x,447,e<17?'正中！':'穿过旗门',e<17?165:105);
        else s.miss(x,447,'漏旗');
      }
    }
    flags=flags.filter(f=>f.y<672);
  },draw(c){
    rect(c,0,80,480,560,'#e6f7ff');
    for(let j=0;j<36;j++){
      const y=wrap(j*96+s.t*(194+d*143),580)+71;
      dot(c,wrap(173*j,480),y,6,'#b8d9f0',null,2,11);
    }
    for(const f of flags){
      line(c,f.x-gap,f.y,f.x+gap,f.y,'#86ccbb',5);
      for(const k of [-1,1]){
        const a=f.x+gap*k;
        line(c,a,f.y,a,f.y-50,ink,5);
        path(c,[pt(a,f.y-51),pt(a+k*34,f.y-40),pt(a,f.y-27)],ink,2,k===1?peach:sky);
      }
    }
    for(const k of [-1,1])line(c,x+k*13,470,x+k*13-v*.052,533,dark[1],10);
    badge(c,s,0,x,486,29);
  }};
}
function drift(s){
  const {d,rank}=s;
  const a=s.rand(0,tau),b=s.rand(0,tau),speed=178+d*111,road=98-29*d;
  const route=m=>240+108*sin(.0053*m+a)+rank*8*sin(m*.012+b);
  let m=0,x=route(0),v=0,steer=0,guard=0;
  function turn(z){steer=clamp((z-240)/125,-1,1)}
  s.goal=9+rank*3;
  s.info='按住两侧转弯  ·  松手回正';
  return {down:turn,move:turn,up(){steer=0},tick(h){
    m+=speed*h;guard-=h;
    v+=((s.held?steer:0)*339-v)*h*8;x=clamp(x+v*h,22,458);
    const e=abs(x-route(m));
    if(e>road&&guard<=0){s.miss(x,400,'冲出赛道');x=route(m);v=0;guard=.72}
    if(m>=(s.hits+1)*232)s.pass(x,490,e<25?'完美弯心':'通过',e<25?169:91);
  },draw(c){
    rect(c,0,75,480,570,'#96ce84');
    const lane=seq(57,i=>pt(route(m+440-i*10),80+i*10));
    for(const [col,w] of [[ink,2*road+43],[milk,2*road+36],['#53566d',2*road+21]])path(c,lane,col,w);
    for(let i=0;i<56;i++)if(wrap(i*10-m,73)<33)line(c,lane[i].x,lane[i].y,lane[i+1].x,lane[i+1].y,milk,4);
    c.save();c.translate(x,520);c.rotate(.0015*v);
    rect(c,-26,-42,52,84,guard>0?sun:peach,ink,15);
    rect(c,-18,-23,36,43,sky,ink);s.api.face(c,0,0,0,34);c.restore();
    button(c,'←',74,592,105,steer<0?sun:milk);button(c,'→',407,592,105,steer>0?sun:milk);
  }};
}
function dock(s){
  const {rank,d,rand}=s;
  let x,y,vy,vx,fuel,tx=240,base,wind;
  const pad=()=>base+rank*11*sin(s.t*1.19),half=104-d*49;
  function reset(){
    x=240;y=124;vy=18;vx=0;fuel=3.9-d*.85;wind=rank*rand(-5,5);base=rand(140,340);
  }
  function move(a){tx=a}
  reset();s.goal=2+rank;
  return {move,down:move,tick(h){
    const thrust=s.held&&fuel>0;
    if(thrust)fuel-=h;
    vy+=(105+21*d-(thrust?273:0))*h;vx+=(wind+(thrust?clamp((tx-x)*4,-220,220):0)-vx*1.34)*h;
    x+=vx*h;y+=vy*h;
    if(y<105){y=105;vy=max(0,vy)}
    if(x<32||x>448){x=clamp(x,32,448);vx*=-.4}
    s.info='降速 '+round(max(0,vy))+'  ·  安全 ≤ '+round(117-d*36)+'  风 '+(wind>0?'→':'←');
    if(y>=530){
      if(abs(x-pad())<half&&vy<=round(117-d*36))s.pass(x,421,'平稳着陆',round(200+fuel*14-vy*.5));
      else s.miss(x,428,abs(x-pad())>=half?'偏离平台':'速度太快');
      reset();
    }
  },stat:()=>s.lives+' 艘',draw(c){
    rect(c,5,79,470,556,'#272852',ink,19);
    for(let i=0;i<45;i++)dot(c,i*57%455+11,100+i*113%406,1+i%3,milk);
    dot(c,365,243,69,'#555698');dot(c,340,225,25,'#47497a');
    rect(c,6,572,468,63,'#656888');rect(c,pad()-half,565,half*2,18,leaf,ink);
    txt(c,'燃料',56,605,16,milk);bar(c,103,599,333,fuel/4,sun);
    if(s.held&&fuel>0)path(c,[pt(x-13,y+15),pt(x,y+61+7*sin(s.t*39)),pt(x+13,y+15)],peach,4,sun);
    for(let k of [-1,1])line(c,x+k*14,y+9,x+k*32,y+35,milk,8);
    badge(c,s,0,x,y,31);
  }};
}
function dive(s){
  const {rand,d,rank}=s;
  let p=pt(240,129),want=p,oxygen=1,bag=0,cool=0; s.lives=7-floor(d*2);
  const pearls=seq(10,()=>pt(rand(48,432),rand(280,576)));
  const jellies=seq(2+rank,(i)=>({...pt(0,213+i*62),a:rand(-PI,PI)}));
  const move=(x,y)=>{want=pt(clamp(x,27,453),clamp(y,113,588))};
  s.goal=5+2*rank;
  return {down:move,move,tick(h){
    const r=min(1,h*257/max(dist(p,want),.01));
    p=pt(clamp(mix(p.x,want.x,r)+rank*10*sin(s.t)*h,26,454),mix(p.y,want.y,r));
    cool-=h;
    if(p.y<=159){
      oxygen=min(1,oxygen+h*1.7);
      while(bag>0){s.pass(p.x,236,'交付珍珠');bag--}
    }else oxygen-=h/(10-3*d);
    for(const q of pearls)if(dist(p,q)<32&&bag<4){
      q.x=rand(42,438);q.y=rand(280,577);bag++;s.api.sound('good');
    }
    let sting=false;
    for(const q of jellies){
      q.x=240+186*sin(s.t*(.8+d*.49)+q.a);
      if(cool<=0&&dist(q,p)<30)sting=true;
    }
    if(oxygen<=0||sting){
      s.miss(p.x,p.y,sting?'被水母蛰到':'缺氧了');cool=2.75;
      if(oxygen<=0){bag=0;oxygen=1;want=p=pt(240,129)}
    }
    s.info='口袋 '+bag+' / 4  ·  回水面交付';
  },draw(c){
    rect(c,0,154,480,486,'#167eb1');rect(c,0,136,480,27,sky);bar(c,67,93,343,oxygen,dark[2]);
    txt(c,'氧气',36,97,16);txt(c,'水面',432,129,16);
    for(const q of pearls)orb(c,q,12);
    for(const q of jellies){
      for(const i of [-1,0,1])line(c,q.x+i*12,q.y,q.x+i*12+5*sin(s.t*7),q.y+24,iris,5);
      orb(c,q,19,iris);dot(c,q.x,q.y,4,ink);
    }
    dot(c,p.x,p.y,31,cool>0?'#ffba9766':'#dffaff66',milk,3);
    s.api.face(c,0,p.x,p.y,42);
  }};
}
function jet(s){
  const {d,rank,rand}=s;
  let side=0,x=240,y=542,start,shot=0,spawn=0,cool=0;
  const enemies=[],bullets=[];
  s.goal=8+3*rank;
  function move(a,b){
    if(start&&hypot(a-start.x,b-start.y)>7)start=null;
    x=clamp(a,27,453);y=clamp(b,336,585);
  }
  return {down(a,b){start=pt(a,b)},move,up(){if(start)side^=1;start=null},
    tick(h){
      shot-=h;spawn-=h;cool-=h;
      if(shot<=0){bullets.push({x,y:y-26,vy:-573,vx:0});shot=.183}
      if(spawn<=0){
        const hp=rank>=2&&s.int(3)===0?3:1;
        enemies.push({x:240,y:93,home:rand(80,400),hp,t:rand(0,6),wait:.6});
        spawn=1.39-.59*d;
      }
      for(const q of enemies){
        q.t+=h;q.y+=(44+d*35)*h;q.x=q.home+52*sin(q.t*1.77);
        if((q.wait-=h)<=0){
          const a=atan2(y-q.y,x-q.x),type=s.int(2);
          for(const v of q.hp>1?[-.34,0,.34]:[0])bullets.push({x:q.x,y:q.y,vx:190*cos(a+v),vy:190*sin(a+v),type});
          q.wait=1.75-d*.53;
        }
        if(q.y>516){q.hp=0;s.miss(q.x,484,'漏掉敌机')}
      }
      for(const b of bullets){
        b.x+=b.vx*h;b.y+=b.vy*h;
        if(b.type===undefined){
          const q=enemies.find(q=>q.hp>0&&dist(b,q)<29);
          if(q){b.gone=true;if(!--q.hp)s.pass(q.x,q.y,'击落')}
        }else if(hypot(x-b.x,y-b.y)<28){
          b.gone=true;if(side===b.type){s.score+=15;s.api.sound('tap')}
          else if(cool<=0){s.miss(x,y,'异色弹');cool=1.1}
        }
      }
      for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];if(b.gone||b.x<0||b.x>480||b.y<80||b.y>640)bullets.splice(i,1)}
      for(let i=enemies.length-1;i>=0;i--)if(enemies[i].hp<=0)enemies.splice(i,1);
      s.info='轻点换色  ·  吸收'+(side?'蓝':'红')+'弹';
    },draw(c){
      rect(c,0,76,480,564,'#28355b');
      for(let i=0;i<37;i++)dot(c,i*53%480,wrap(i*147+s.t*136,562)+77,2,'#ffffff99');
      for(const q of enemies){
        orb(c,q,25,q.hp>1?sun:iris);badge(c,s,1,q.x,q.y,17);
      }
      for(const b of bullets)orb(c,b,b.type===undefined?5:10,b.type===undefined?milk:tones[b.type]);
      path(c,[pt(x-34,y+26),pt(x,y-41),pt(x+34,y+26)],milk,3,tones[side]);badge(c,s,0,x,y,20);
      dot(c,x,y,35,null,cool>0?milk:tones[side],5);
    }};
}
function slice(s){
  let fruit=[],time=0,trail=[],streak=0;
  const {rank,d,rand}=s;
  s.goal=11+5*rank;
  function move(x,y){
    const a=trail[trail.length-1],b={x,y,t:s.t};
    if(a)for(const q of fruit){
      if(q.gone||dist(q,nearest(a,b,q))>29)continue;
      q.gone=true;
      if(q.bomb){s.miss(q.x,q.y,'碰到炸弹');streak=0}
      else s.pass(q.x,q.y,++streak>1?streak+' 连斩':'切中',100+min(streak,8)*13);
    }
    trail.push(b);
  }
  return {down(x,y){trail=[];streak=0;move(x,y)},move,tick(h){
    time-=h;
    if(time<=0){
      const n=2+s.int(2)+floor(rank/2);
      for(let i=0;i<n;i++){
        const x=66+i*352/(n-1);
        fruit.push({x,y:652,vx:(240-x)*.47+rand(-90,90),vy:-rand(585,787),color:s.int(4),bomb:i===1&&s.int(6)<1+rank});
      }
      time=2.41-.98*d;
    }
    for(const q of fruit){
      q.vy+=595*h;q.x+=h*q.vx;q.y+=h*q.vy;
      if(q.y>677&&!q.gone){q.gone=true;if(!q.bomb)s.miss(q.x,579,'漏了水果')}
    }
    fruit=fruit.filter(q=>!q.gone);
    while(trail.length>1&&s.t-trail[0].t>.2)trail.shift();
    s.info='滑动连切水果  ·  躲避炸弹';
  },draw(c){
    rect(c,10,87,460,542,'#71455b',ink);
    for(let i=0;i<7;i++)line(c,25,163+i*69,455,163+i*69,'#63384c',2);
    for(const q of fruit){
      if(q.bomb){line(c,q.x,q.y,q.x+12,q.y-39,peach,6);star(c,q.x+12,q.y-39,9)}
      else dot(c,q.x+12,q.y-31,10,leaf,ink,2,6);
      orb(c,q,29,q.bomb?ink:tones[q.color]);
      if(q.bomb)txt(c,'×',q.x,q.y,33,milk);
      else s.api.face(c,q.color%2,q.x,q.y,36);
    }
    if(trail.length>1){path(c,trail,sky,11);path(c,trail,milk,5)}
  }};
}

function trace(s){
  const {d,rank,rand}=s;
  let p,points,cur=0,active=false;
  const r=41-d*19;
  function route(){
    const n=3+rank,shift=rand(-PI,PI);
    points=seq(n+1,i=>pt(240+144*sin(i*2+shift),566-430*i/n));
    p=points[0];cur=1;active=false;s.info='按住起点，沿彩带滑行';
  }
  function move(x,y){
    if(!active)return;
    const q=pt(x,y),a=points[cur-1],b=points[cur];
    if(dist(nearest(a,b,q),q)>r+6){
      s.miss(x,y,'滑出彩带');cur=1;p=points[0];active=false;return;
    }
    p=q;
    if(dist(q,b)<=r){
      s.api.sound('tap');cur++;
      if(cur===points.length){s.pass(x,y,'完成一圈',167);route()}
    }
  }
  s.goal=2+rank;route();
  return {down(x,y){active=hypot(x-p.x,y-p.y)<r+14},move,up(){active=false},
    draw(c){
      path(c,points,'#5184aa',2*r+8);path(c,points,'#ebfaff',r*2);
      path(c,points.slice(0,cur).concat(p),leaf,13);
      points.forEach((a,i)=>{dot(c,a.x,a.y,18,i<cur?leaf:i===cur?sun:milk,ink);txt(c,i+1,a.x,a.y,16)});
      badge(c,s,0,p.x,p.y,r*.82);star(c,points.at(-1).x,points.at(-1).y,19);
    }};
}
function climb(s){
  const {d,rank,rand}=s;
  let start=240,holds=[],offset=0,timer=0;
  function build(){
    holds=[];timer=0;
    for(let i=0;i<5;i++){
      const options=[];
      for(let j=0;j<3;j++)options.push({x:89+j*151+rand(-20,20),i,j});
      const bad=s.int(2)?0:2;
      options[bad].bad=true;options[2-bad].gold=true;
      holds.push(options);
    }
  }
  function at(q){
    return pt(q.x+rank*6*sin(q.j*3+q.i*7+s.t*2.82),456-q.i*84);
  }
  const reachable=q=>abs(at(q).x-start)<226-d*12;
  function step(){
    start=240;timer=0;build();
  }
  s.goal=10+rank*4;build();
  return {down(x,y){
    const q=holds[0].find(q=>dist(at(q),pt(x,y))<47);
    if(!q)return;
    if(q.bad||!reachable(q)){s.miss(x,y,q.bad?'小心碎岩':'太远了');return}
    start=at(q).x;timer=0;s.pass(x,y,q.gold?'金星岩点':'向上',q.gold?180:100);
    const top=holds[0];holds.shift();
    top.forEach(q=>{q.x=89+q.j*151+rand(-20,20);q.bad=q.gold=false});
    const bad=s.int(2)?0:2;top[bad].bad=true;top[2-bad].gold=true;
    holds.push(top);
    holds.forEach((row,i)=>row.forEach(q=>q.i=i));
  },tick(h){
    timer+=h;offset=max(0,84-timer*436);
    if(rank>1&&timer>3.5-d*2.14){s.miss(start,485,'岩点碎裂');step()}
    s.info='点最下排岩点  ·  金星加分';
  },draw(c){
    rect(c,12,87,456,537,'#9d6455',ink);
    if(rank>1)bar(c,35,99,410,1-timer/(3.5-d*2.14),sun);
    for(const row of holds)for(const q of row){
      const p=at(q);
      if(!q.i&&reachable(q))line(c,start,542,p.x,p.y,'#ffe7af77',8);
      dot(c,p.x,p.y,39,q.bad?ink:!q.i?leaf:'#ffd1a3',ink,2,25);
      if(q.gold)star(c,p.x,p.y,19);
      if(q.bad)txt(c,'×',p.x,p.y,29,peach);
    }
    line(c,start,546,240,625,ink,5);badge(c,s,0,start,544+offset*.18,37);
  }};
}
function knot(s){
  const {rank,d,rand}=s;let loop=[],bugs=[],need;
  function reset(){
    need=s.int(3);
    bugs=seq(6+rank,i=>({x:78+i%3*153,y:159+floor(i/3)*119,col:i<2?need:s.int(3),a:rand(-PI,PI)}));
    loop=[];
  }
  function inside(q){
    let odd=false;
    for(let i=0,j=loop.length-1;i<loop.length;j=i++){
      const a=loop[i],b=loop[j];
      if((a.y>q.y)!==(b.y>q.y)&&q.x<(b.x-a.x)*(q.y-a.y)/(b.y-a.y)+a.x)odd=!odd;
    }
    return odd;
  }
  function move(x,y){
    if(loop.length<450)loop.push(pt(x,y));
  }
  reset();s.goal=5+rank*2;
  return {down(x,y){loop=[pt(x,y)]},move,up(x,y){
    move(x,y);const caught=bugs.filter(inside);
    if(loop.length<4||dist(loop[0],loop.at(-1))>64)s.cue(240,353,'把两端连起来');
    else if(caught.some(q=>q.col!==need))s.miss(240,315,'圈到其他颜色');
    else if(caught.length){
      caught.forEach(q=>s.pass(q.x,q.y,'捕获',100+caught.length*20));reset();
    }
    loop=[];
  },tick(h){
    for(const [i,q] of bugs.entries()){
      q.x=86+i%3*153+(31+d*15)*sin(q.a+s.t*(.66+d*1.83));
      q.y=166+floor(i/3)*119+35*cos(q.a+1.9*s.t);
    }
    s.info='画圈捕捉  ·  '+['红','蓝','绿'][need]+'色 '+(need+1)+' 号';
  },draw(c){
    rect(c,6,80,468,545,'#293753',ink,28);
    for(const q of bugs){dot(c,q.x,q.y,33,tones[q.col]+'55');orb(c,q,20,tones[q.col]);txt(c,q.col+1,q.x,q.y)}
    if(loop.length){path(c,loop,milk,5);dot(c,loop[0].x,loop[0].y,22,null,sun,3)}
  }};
}
function shield(s){
  const {rand,d,rank}=s;let p,start,board,goal;
  function reset(){
    p={x:240,y:121,vx:rand(-70,70),vy:16};board=null;
    goal=pt(rand(88,392),rand(169,284));
  }
  function move(x,y){
    if(!start)return;
    const a=atan2(y-start.y,x-start.x);
    board=[start,polar(start.x,start.y,a,min(269-d*94,hypot(x-start.x,y-start.y)))];
  }
  s.info='在小球下方画跳板';reset();
  return {down(x,y){start=pt(x,y)},move,up(x,y){move(x,y);start=null},
    tick(h){
      p.vy+=381*h;p.x+=p.vx*h;p.y+=p.vy*h;
      bounce(p,18,462,98,695);
      if(board&&p.vy>0&&dist(nearest(...board,p),p)<22){
        const [a,b]=board;
        const m=(b.y-a.y)/((b.x-a.x)||.01);
        p.vx=clamp(m*465,-390,390);p.vy=-548;board=null;start=null;
        s.api.sound('hit');
      }
      goal.x+=rank*11*sin(s.t*2)*h;
      if(dist(goal,p)<44){s.pass(goal.x,goal.y,'摘星！');reset()}
      else if(p.y>655){s.miss(p.x,558,'球落下了');reset()}
    },
    draw(c){
      dot(c,goal.x,goal.y,45,'#fff9a3ae');star(c,goal.x,goal.y,31);
      if(board){path(c,board,ink,19);path(c,board,peach,13)}
      orb(c,p,18,sky);s.api.face(c,0,p.x,p.y,28);
      if(!board)txt(c,'在这里画一条斜线',240,544,19,ink);
    }};
}
function wheel(s){
  const {d,rank,rand}=s;
  let turn=0,last,a,rad,k,offset;
  const sectors=3+floor(rank/2),step=tau/sectors;
  function reset(){a=rand(-PI,PI);k=s.int(sectors);rad=240;offset=rank>=2?rand(-.55,.55):0}
  function theta(x,y){return atan2(y-348,x-240)}
  reset();s.info='沿圆周旋转  ·  对齐数字';
  return {down(x,y){last=theta(x,y)},move(x,y){
    const n=theta(x,y);turn+=ang(n-last);last=n;
  },tick(h){
    rad-=h*(61+52*d);a+=h*offset;
    if(rad<=115){
      if(abs(ang(turn+step*k-a))<step*.5)s.pass(240,342,'配色正确');
      else s.miss(240,342,'颜色不符');
      reset();
    }
  },draw(c){
    dot(c,240,348,227,'#3b3661',ink,4);
    for(let j=0;j<sectors;j++){
      const z=turn+step*j,p=polar(240,348,z,82);
      arc(c,240,348,85,z-step*.48,z+step*.48,tones[j],50);
      txt(c,j+1,p.x,p.y,25);
    }
    const b=polar(240,348,a,rad),q=polar(240,348,a,111);
    line(c,b.x,b.y,q.x,q.y,milk);
    orb(c,b,24,tones[k]);txt(c,k+1,b.x,b.y,22);badge(c,s,0,240,348,43);
  }};
}
function clock(s){
  const {rank,d,rand}=s;
  let angle=-PI/2,last,goal,dir,travel=0,ping=0,active=false;
  const tolerance=.48-.27*d;
  function next(){
    dir=s.int(2)?1:-1;goal=angle+dir*rand(1.01,4.69);travel=0;
    s.info=(dir>0?'顺时针 ↻':'逆时针 ↺')+'  ·  金区松手';
  }
  function move(x,y){
    if(hypot(x-240,y-356)<20)return;const a=atan2(y-356,x-240),change=ang(a-last);
    travel+=change;angle+=change;last=a;
  }
  s.goal=3+rank*2;next();
  return {down(x,y){last=atan2(y-356,x-240);active=true},move,up(x,y){
    if(!active)return;if(hypot(x-240,y-356)>20)move(x,y);active=false;
    if(travel*dir>.35&&abs(ang(goal-angle))<tolerance){
      s.pass(240,244,'锁扣开启',round(166-abs(ang(goal-angle))*138));next();
    }else{s.miss(240,444,travel*dir<=.35?'方向不对':'偏离金区');travel=0}
  },tick(h){
    if(active&&(ping-=h)<=0){s.api.sound('tap');ping=.08+abs(ang(angle-goal))*.136}
  },draw(c){
    rect(c,14,100,452,514,'#466889',ink,31);
    dot(c,240,356,195,'#1c3753',milk,6);
    for(let i=0;i<48;i++){
      const a=i*tau/48;
      path(c,[polar(240,356,a,177),polar(240,356,a,i%4?166:151)],milk,3);
    }
    arc(c,240,356,160,goal-tolerance,goal+tolerance,sun,26);
    dot(c,240,356,115,'#6989a2',ink,6);
    arrow(c,pt(240,356),polar(240,356,angle,159),peach,10);
    dot(c,240,356,62,milk,ink);txt(c,dir>0?'↻':'↺',240,352,68);
    txt(c,'转动旋钮  ·  松手开锁',240,586,19,milk);
  }};
}
function gear(s){
  const {rank,d,rand}=s;
  let theta=rand(-PI,PI),v=1.06+d*1.49,needle=null,reverse=4;
  const pins=seq(2+rank,i=>tau*i/(2+rank));
  s.goal=5+rank;
  function fire(){if(!needle)needle=589}
  return {down:fire,key(k){if(k===' ')fire()},tick(h){
    const rate=v*(1+.09*rank*sin(s.t*2));
    theta+=rate*h;
    if(rank>=2&&(reverse-=h)<=0){v=-v;reverse=rand(2.6,4.5)}
    s.info='点击发针  ·  '+(reverse<.62?'即将反向':v>0?'顺转':'逆转');
    if(needle&&(needle-=h*1170)<443){
      const a=PI/2-theta;
      if(pins.some(b=>abs(ang(a-b))<.249))s.miss(240,465,'针脚相撞');
      else{pins.push(a);s.pass(240,456,'插入成功')}
      needle=null;
    }
  },draw(c){
    for(const a of pins){
      const q=polar(240,299,theta+a,144);
      line(c,240,299,q.x,q.y,ink,5);orb(c,q,16,iris);
    }
    for(let i=0;i<12;i++){
      const q=polar(240,299,i*PI/6+theta,81);dot(c,q.x,q.y,18,peach,ink);
    }
    dot(c,240,299,81,peach,ink);dot(c,240,299,60,milk,ink);
    txt(c,v>0?'↻':'↺',240,302,66);
    line(c,240,needle||589,240,(needle||589)-43,ink,6);orb(c,pt(240,needle||589),17,sun);
  }};
}

function swing(s){
  const {rank,d,rand}=s;
  let p=null,base=rand(115,365),f=rand(-3,3);
  const speed=1.06+.55*d;
  const basket=()=>base+rank*11*sin(1.38*s.t);
  function forecast(){
    const a=s.t*speed+f;
    return {x:240+136*sin(a),y:202+65*cos(a)**2,vx:136*speed*cos(a),vy:0};
  }
  function drop(){if(!p)p=forecast()}
  s.info='看准摆速，点按投递包裹';
  return {down:drop,key(k){if(k===' ')drop()},tick(h){
    if(!p)return;
    p.vy+=826*h;p.x+=p.vx*h;p.y+=p.vy*h;
    if(p.y>536){
      if(abs(p.x-basket())<76-d*27){
        s.pass(p.x,496,'签收！');base=rand(115,365);
      }else s.miss(p.x,494,'错过邮筐');
      p=null;
    }
  },draw(c){
    const a=forecast(),q=p||a,x=basket();
    line(c,240,91,a.x,a.y,ink,5);dot(c,240,91,10,peach,ink);
    if(!p)for(let i=1;i<=(11-rank);i++){
      const t=sqrt(2*(536-a.y)/826)*i/11;
      dot(c,q.x+q.vx*t,q.y+413*t*t,4,milk,ink,1);
    }
    rect(c,q.x-23,q.y-21,46,42,'#f4b266',ink,6);line(c,q.x,q.y-18,q.x,q.y+19,milk,7);
    badge(c,s,0,a.x,a.y-50,29);
    const w=76-d*27;
    rect(c,x-w,541,w*2,58,peach,ink);rect(c,x-w-5,533,w*2+10,17,milk,ink);
    txt(c,'邮筐',x,575,20);
  }};
}
function disc(s){
  const {d,rank}=s;
  let position=0,track=0,r=115,speed=1.55+d*1.42,gates=[];
  const loc=(lane,u)=>polar(240,349,u,115+lane*87);
  s.goal=7+rank*3;
  function make(){
    const lane=s.int(2);
    gates=seq(4,j=>({lane:j===0?lane:s.int(2),u:position+sign(speed)*(1.45+j*1.21)}));
  }
  function toggle(){track=1-track}
  make();
  return {down:toggle,key(k){if(k===' ')toggle()},
    tick(h){
      position+=speed*h;r+=clamp(115+87*track-r,-728*h,728*h);
      const a=gates[0];
      if((position-a.u)*speed>=0){
        gates.shift();
        if(abs(r-(115+87*a.lane))<32)s.pass(240,268,'取件成功');
        else s.miss(240,287,'错过了');
        if(rank>=2&&(s.hits+s.goal+s.lives)%6===0){speed*=-1;make()}
        else gates.push({lane:s.int(2),u:gates.at(-1).u+sign(speed)*1.21});
      }
      s.info=(speed>0?'顺转':'逆转')+'  ·  点按换轨接星星';
    },
    draw(c){
      for(const i of [115,202]){
        dot(c,240,349,i,null,'#624a69',45);dot(c,240,349,i,null,'#9886ad',37);
      }
      for(const g of gates){
        const a=loc(g.lane,g.u),b=loc(1-g.lane,g.u);
        star(c,a.x,a.y,22);orb(c,b,20,peach);txt(c,'×',b.x,b.y,23);
      }
      const p=polar(240,349,position,r);
      badge(c,s,0,p.x,p.y,24);
      txt(c,speed>0?'↻':'↺',240,344,80);
      txt(c,track?'外环':'内环',240,403,20);
    }};
}
function rescue(s){
  const {d,rank}=s;let x=156,target=x,t=.2,players=[];
  const step=.88-.27*d;
  s.goal=4+rank;s.info='左右拖船，三跳上岸';
  function move(z){target=clamp(z,56,420)}
  return {down:move,move,tick(h){
    x+=clamp(target-x,-526*h,526*h);
    if((t-=h)<=0){
      players.push({x:42,y:277,u:0,k:0});t=step*(rank<2?4.2:rank<4?2.5:1.5);
    }
    for(const q of players){
      q.u+=h/step;
      q.x=42+(q.k+q.u)*101;
      q.y=(q.k===0?mix(277,494,q.u):494)-sin(PI*q.u)*154;
      if(q.u>=1){
        if(q.k===3){s.pass(422,395,'安全上岸');q.done=true}
        else if(abs(x-q.x)>66-9*d){s.miss(q.x,482,'接应失败');q.done=true}
        else{q.u=0;q.k++;s.api.sound('hit')}
      }
    }
    players=players.filter(q=>!q.done);
  },draw(c){
    rect(c,0,504,480,136,'#49b7d1');
    for(let i=0;i<20;i++)dot(c,i*24,519+sin(s.t*4+i)*4,17,'#49b7d1');
    rect(c,2,294,71,262,'#c7835d',ink);rect(c,413,495,68,62,leaf,ink);
    txt(c,'岸',447,520);star(c,444,438,23);
    for(let i=1;i<4;i++)dot(c,42+i*101,494,9,milk,ink);
    rect(c,x-57,495,114,39,peach,ink,18);badge(c,s,1,x,526,24);
    players.forEach(q=>badge(c,s,q.k%2,q.x,q.y,22));
    txt(c,'到达第三个白点后自动上岸',240,591,18,milk);
  }};
}
function junction(s){
  const {d,rank}=s;let switches=[0,0,0],cars=[],next=.1;
  const two=rank>=2;const gates=two?4:2;
  const top=pt(240,223),forks=[pt(130,367),pt(350,367)];
  const station=i=>pt(240+(i-(gates-1)/2)*(two?110:209),545);
  const lerp=(a,b,u)=>pt(mix(a.x,b.x,u),mix(a.y,b.y,u));
  function route(i){return switches[0]===i}
  function pos(q){
    const u=q.u;
    if(u<1)return pt(240,84+139*u);
    if(!two)return lerp(top,station(q.out),(u-1)/2);
    if(u<2)return lerp(top,forks[q.dir],u-1);
    return lerp(forks[q.dir],station(q.out),u-2);
  }
  s.info='点箭头切换出口  ·  按号入站';s.goal=6+rank*2;
  return {down(x,y){
    const i=!two||y<301?0:(x<240?1:2);switches[i]^=1;s.api.sound('tap');
  },tick(h){
    if((next-=h)<=0){cars.push({u:0,id:s.int(gates)});next=2.14-.91*d}
    for(const q of cars){
      q.u+=h*(.57+.37*d);
      if(q.u>=1&&q.dir===undefined){q.dir=switches[0];if(!two)q.out=q.dir}
      if(two&&q.u>=2&&q.out===undefined)q.out=2*q.dir+switches[1+q.dir];
      if(q.u>=3){
        const x=station(q.out).x;
        if(q.out===q.id)s.pass(x,503,'到站');
        else s.miss(x,503,'走错站台');
      }
    }
    cars=cars.filter(q=>q.u<3);
  },draw(c){
    line(c,240,88,240,223,ink,14);
    const link=(p,q,lit)=>{path(c,[p,q],ink,18);path(c,[p,q],lit?sun:'#b4a29e',10)};
    for(let i=0;i<gates;i++){
      const p=station(i),j=floor(i/2);
      if(two)link(forks[j],p,switches[j+1]===i%2);
      else link(top,p,route(i));
      button(c,(i+1)+' 站',p.x,568,94,tones[i]);
    }
    if(two)forks.forEach((a,i)=>link(top,a,route(i)));
    (two?[top,...forks]:[top]).forEach((q,i)=>{
      button(c,switches[i]?'右 ↘':'↙ 左',q.x,q.y,95,milk,55);
    });
    for(const q of cars){
      const p=pos(q);orb(c,p,24,tones[q.id]);txt(c,q.id+1,p.x,p.y,21);
    }
  }};
}
function fire(s){
  const {rank,d}=s;
  let fires=[],water=1,aim=pt(240,272),timer=0;
  const row=seq(12,i=>pt(75+i%4*110,142+floor(i/4)*135));
  const move=(x,y)=>aim=pt(x,y);
  function ignite(i){
    if(fires.some(p=>p.i===i))return;
    fires.push({...row[i],i,h:0});
  }
  s.info='按火苗灭火  ·  松手补水';s.goal=9+3*rank;
  return {down:move,move,tick(h){
    if((timer-=h)<=0){
      const choice=seq(12).filter(i=>!fires.some(q=>q.i===i));
      if(choice.length)ignite(s.pick(choice));timer=1.59-.79*d;
    }
    const active=s.held&&water>0;
    water=clamp(water+h*(s.held?-.29:.92),0,1);
    for(const q of [...fires]){
      q.h+=h;
      if(active&&dist(q,aim)<51){
        q.hp=(q.hp||.31)-h;
        if(q.hp<=0){q.dead=true;s.pass(q.x,q.y,'扑灭！',round(137-min(60,q.h*12)));continue}
      }
      if(rank>=2&&q.h>2.4&&!q.spread){
        q.spread=true;ignite(q.i+(q.i%4===3?-1:1));
      }
      if(q.h>5-d*1.65){q.dead=true;s.miss(q.x,q.y,'火势失控')}
    }
    fires=fires.filter(q=>!q.dead);
  },draw(c){
    rect(c,10,84,460,409,'#7ab87e',ink,24);
    row.forEach(p=>{
      rect(c,p.x-7,p.y,14,48,'#966c45',ink);
      dot(c,p.x,p.y,38,'#418e62',ink);
    });
    for(const q of fires){
      const r=24+q.h*4;
      dot(c,q.x,q.y,r,peach,ink,3,r*1.18);star(c,q.x,q.y,r-7+sin(13*s.t)*5);
    }
    badge(c,s,0,240,550,40);
    if(s.held&&water>0){line(c,252,532,aim.x,aim.y,sky,11);line(c,252,532,aim.x,aim.y,milk,3)}
    bar(c,99,605,336,water,dark[1],19);txt(c,'水量',53,616);
  }};
}
function cast(s){
  const {d,rank}=s;
  const glyphs=[[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[.5,1],[1,0]],[[0,1],[.5,0],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]]];
  let loop=[],enemies=[],timer=0;
  const count=2+rank;
  function recognize(){
    if(loop.length<2)return -1;
    const xs=loop.map(p=>p.x),ys=loop.map(p=>p.y),x=min(...xs),y=min(...ys),w=max(...xs)-x,h=max(...ys)-y;
    if(max(w,h)<37)return -1;
    if(h<.33*w)return loop.at(-1).x>loop[0].x?0:-1;
    if(w<.33*h)return loop.at(-1).y>loop[0].y?1:-1;
    const ps=loop.map(q=>pt((q.x-x)/w,(q.y-y)/h));
    for(let j=count-1;j>=2;j--){
      const a=glyphs[j].map(([u,v])=>pt(u,v));
      if(dist(a[0],ps[0])>.38||dist(a.at(-1),ps.at(-1))>.38)continue;
      if(a.every(v=>ps.some(q=>dist(q,v)<.35)))return j;
    }
    return -1;
  }
  s.goal=7+rank*3;s.info='从金点起笔画符号';
  return {down(x,y){loop=[pt(x,y)]},move(x,y){if(loop.length<254)loop.push(pt(x,y))},up(x,y){
    loop.push(pt(x,y));const j=recognize();
    const hit=enemies.filter(q=>q.kind===j);
    if(!hit.length)s.cue(240,572,'看清起点再画');
    hit.forEach(q=>s.pass(q.x,q.y,'法术击中',100+hit.length*10));
    enemies=enemies.filter(q=>q.kind!==j);loop=[];
  },tick(h){
    if((timer-=h)<=0){
      const last=enemies.at(-1)?.lane;
      const lane=s.pick(seq(4).filter(i=>i!==last));
      enemies.push({lane,x:75+110*lane,y:146,kind:s.int(count)});
      timer=2.04-1.03*d;
    }
    for(const q of enemies){
      q.y+=h*(54+37*d);
      if(q.y>501)s.miss(q.x,483,'防线被突破');
    }
    enemies=enemies.filter(q=>q.y<=501);
  },draw(c){
    rect(c,9,90,462,529,'#433865',ink);
    line(c,22,511,458,511,peach,6);badge(c,s,0,240,568,35);
    for(const q of enemies){
      orb(c,q,37,iris);s.api.face(c,1,q.x,q.y,55);
      const ps=glyphs[q.kind].map(([u,v])=>pt(q.x+(u-.5)*48,q.y-63+(v-.5)*42));
      path(c,ps,milk,7);dot(c,ps[0].x,ps[0].y,8,sun,ink);
    }
    if(loop.length>1)path(c,loop,sun,8);
  }};
}
function dig(s){
  const {rank,d}=s;
  const n=8,cell=54,xy=(i,j)=>pt(51+cell*i,116+cell*j);
  const map=seq(n,()=>seq(n,()=>'.')),exit=pt(7,7);
  let x=0,y=0,from=null,clock=0;
  const charge=3+rank,open=new Set();let prev=0;
  s.goal=charge+1;
  for(let j=0;j<charge;j++){
    const a=s.int(5)+1;
    for(let k=min(prev,a);k<=max(prev,a);k++)open.add(k+(j+1)*n);prev=a;map[j+1][a]='*';
  }
  for(let i=0;i<5+rank*3;i++){
    const a=1+s.int(6),b=s.int(7);
    if(!open.has(a+b*n)&&map[b][a]==='.'&&map[b+1][a]!=='*')map[b][a]='O';
  }
  map[7][7]='E';map[0][0]=' ';
  function step(dx,dy){
    const i=x+dx,j=y+dy;
    if(i<0||j<0||i>=n||j>=n)return;
    const q=map[j][i];
    if(q==='O'){
      if(dy!==0||map[j][i+dx]!==' '){s.cue(240,450,'只能横推到空格');return}
      map[j][i+dx]='O';
    }else if(q==='E'){
      if(s.hits<charge){s.cue(264,446,'还差 '+(charge-s.hits)+' 颗');return}
      s.pass(240,261,'到达出口',220);return;
    }else if(q==='*'){
      const p=xy(i,j);s.pass(p.x,p.y,'水晶 +1');
    }
    x=i;y=j;map[j][i]=' ';s.api.sound('tap');
  }
  const dirs=[[0,-1],[-1,0],[1,0],[0,1]];
  function swipe(a,b){
    if(!from)return;
    let dx=a-from.x,dy=b-from.y;
    if(hypot(dx,dy)<21){
      const p=xy(x,y);dx=a-p.x;dy=b-p.y;if(hypot(dx,dy)<15)return;
    }
    if(abs(dx)>abs(dy))step(sign(dx),0);else step(0,sign(dy));from=null;
  }
  return {down(a,b){
    if(b>548)step(...dirs[min(3,floor(a/120))]);
    else from=pt(a,b);
  },up:swipe,key(k){const a=['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].indexOf(k);if(a>=0)step(...dirs[a])},
    tick(h){
      s.info=s.hits<charge?'采齐 '+charge+' 颗水晶，去右下角':'出口已开  ·  前往右下角';
      if((clock-=h)>0)return;
      clock=.59-d*.25;
      for(let j=n-2;j>=0;j--)for(let i=0;i<n;i++){
        if(map[j][i]!=='O'||map[j+1][i]!==' ')continue;
        if(x===i&&y===j+1){
          s.miss(xy(x,y).x,xy(x,y).y,'落石！');x=0;y=0;
        }
        map[j+1][i]='O';map[j][i]=' ';
      }
    },draw(c){
      rect(c,16,82,448,448,'#443045',ink);
      map.forEach((row,j)=>row.forEach((v,i)=>{
        const p=xy(i,j);
        if(v==='.')rect(c,p.x-26,p.y-26,52,52,(i+j)%2?'#b46d54':'#a5614a',null,9);
        if(v==='*')star(c,p.x,p.y,22,sky);
        if(v==='O')orb(c,p,23,'#9996b4');
        if(v==='E')button(c,'出',p.x,p.y,50,s.hits<charge?peach:leaf,48);
      }));
      const p=xy(x,y);badge(c,s,0,p.x,p.y,24);
      ['↑','←','→','↓'].forEach((k,i)=>button(c,k,62+i*119,581,101,milk));
    }};
}

})();
