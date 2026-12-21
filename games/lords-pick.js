(() => {
  'use strict';
  const ivory='#fff5d9', gold='#f7cd7d', ink='#132038';
  const camps=[
    ['魏','#6bbafa','#234168'],['蜀','#7de1b3','#17524c'],
    ['吴','#ff9877','#833735'],['群','#d2a0ff','#593768']
  ];
  const col=i=>69+114*(i%4);
  function create({api,duel,level,role,quest,photo,select,initial}){
    const heroes=window.LordHeroes;
    let id=Number.isInteger(initial)&&heroes[initial]?initial:0;
    let rules=false,locked=false;
    const index=()=>Math.floor(id/8);
    function pick(next){
      if(id!==next)api.sound('tap');
      id=next;
    }
    function guide(){
      rules=!rules;
      api.sound('tap');
    }
    function down(x,y){
      if(locked)return;
      if(rules){guide();return}
      if(y>=557&&y<=632&&x>=12&&x<=468){
        if(x<137)guide();
        else select(id);
        return;
      }
      const i=Math.floor((x-12)/114);
      if(i<0||i>3)return;
      if(y>=296&&y<347&&index()!==i)pick(i*8);
      if(y>=349&&y<548)pick(index()*8+i+(y>=448?4:0));
    }
    function key(k){
      if(locked)return;
      if(rules||k.toLowerCase()==='h'){guide();return}
      if(k==='Enter'||k===' ')select(id);
      else if(k==='ArrowLeft'||k==='ArrowRight')pick((id+(k==='ArrowLeft'?31:1))%32);
      else if(k==='ArrowUp'||k==='ArrowDown')pick((id+(k==='ArrowUp'?24:8))%32);
      else if(/^[1-8]$/.test(k))pick(index()*8+Number(k)-1);
    }
    function draw(c,t,waiting=false){
      locked=!!waiting;
      const hero=heroes[id],f=index(),[country,tint,deep]=camps[f];
      const {sin,cos,PI}=Math;
      c.save();
      c.lineCap='round';c.lineJoin='round';c.textBaseline='middle';
      function grad(y,h,top,bottom){
        const g=c.createLinearGradient(0,y,0,y+h);
        g.addColorStop(0,top);g.addColorStop(1,bottom);
        return g;
      }
      function paint(fill,stroke,w){
        if(fill){c.fillStyle=fill;c.fill()}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=w||1.4;c.stroke()}
      }
      function box(x,y,w,h,r,fill,stroke,line){
        c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,line);
      }
      function shape(path,fill,stroke,width=1.4){
        const p=new Path2D(path);
        if(fill){c.fillStyle=fill;c.fill(p)}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
      }
      function ring(x,y,r,fill,stroke,w=1){
        c.beginPath();c.arc(x,y,r,0,2*PI);paint(fill,stroke,w);
      }
      function label(s,x,y,sz,color=ivory,align='center',w=448,bold=700){
        c.fillStyle=color;c.textAlign=align;
        c.font=bold+' '+sz+'px "Microsoft YaHei",system-ui,sans-serif';
        c.fillText(s,x,y,w);
      }
      function lines(s,y){
        // Keep complete clauses and quantities together within the two-line slot.
        const punct=/[，。；、]/;
        let cut=s.length;
        if(s.length>16){
          cut=Math.ceil(s.length/2);
          for(let k=Math.max(6,s.length-16);k<=16;k++){
            if(punct.test(s[k-1])&&(!punct.test(s[cut-1])||Math.abs(k-s.length/2)<Math.abs(cut-s.length/2)))cut=k;
          }
          if(/[0-9]/.test(s[cut-1]))cut--;
        }
        label(s.slice(0,cut),193,y,17,ivory,'left',269,550);
        if(s.length>cut)label(s.slice(cut),193,y+21,17,ivory,'left',269,550);
      }
      function gleam(x,y,sz){
        c.save();c.translate(x,y);c.scale(sz,sz);
        shape('M0 -1 Q.12 -.12 .75 0 Q.12 .12 0 1 Q-.12 .12 -.75 0 Q-.12 -.12 0 -1',ivory);
        c.restore();
      }
      // Moonlit ridge behind the selected general.
      box(0,0,480,640,0,grad(0,450,'#273958','#101b32'));
      const glow=c.createRadialGradient(100,183,32,100,183,192);
      glow.addColorStop(0,tint+'94');glow.addColorStop(1,tint+'00');
      box(0,0,308,288,0,glow);
      ring(97,172,77,grad(96,150,'#fff3c3','#ecd8a835'),gold);
      ring(97,172,82,null,gold+'aa');
      for(let i=0;i<2;i++){
        c.save();c.translate(-i*43,30*i);
        shape('M0 213L42 188L56 191L78 157L85 166L92 163L115 194L130 183L143 191L179 138L201 164L212 162L251 224L262 280H0Z',i?deep+'bd':'#23375583');
        c.restore();
      }
      c.save();c.translate(-23+sin(t*.5)*8,0);
      shape('M0 219H137Q149 220 149 212Q149 205 142 207H98Q84 206 85 196Q85 187 97 187H116M152 234H186M9 131H53Q62 130 61 124Q60 118 50 119H39',null,'#f0e8c0a0',2);
      c.restore();
      box(0,70,480,220,0,grad(215,74,'#16203900','#132038'));
      for(let i=0;i<9;i++)gleam(18+(i*65)%157,98+(i*31)%162,2.7+2*sin(t*2+i));
      // Rolled mission scroll and seal.
      box(0,0,480,65,0,'#0f1b2ecf');
      box(0,65,480,1,0,gold+'73');
      shape('M19 0H89V72L54 61L19 72Z',grad(0,72,'#b5392c','#772a28'),gold);
      shape('M24 0V65L54 55L84 65V0',null,'#ffd89999');
      label(role,54,31,22,ivory);
      label(duel?'好友对决  ·  双人局':'第 '+level+' 关  ·  五人局  ·  '+(level<=5?'身份公开':'身份隐藏'),108,18,15,gold,'left');
      label(quest,108,44,19,ivory,'left',353);
      photo(c,id,99,175+sin(t*2.3)*2.4,159);
      box(44,245,110,32,15,'#0c1839',gold);
      label(country+' · '+(id%2?'布布':'一二'),99,261,17,ivory);
      label(hero.name,192,100,28,ivory,'left',130,850);
      label('基础体力 '+hero.hp,456,100,17,'#ffb595','right');
      shape('M354 96C345 83 332 99 354 111C376 99 363 83 354 96Z','#ff8168','#ffd5b2',1);
      function ability(y,tag,title,s){
        const active=tag==='主动';
        box(192,y,48,24,6,active?gold:tint);
        label(tag,216,y+12,15,ink);
        label(title,251,y+12,19,active?gold:tint,'left',106);
        if(active)label(hero.cost+' 士气',456,y+12,16,gold,'right');
        lines(s,y+40);
      }
      ability(127,'主动',hero.skill,hero.desc);
      ability(206,'被动',hero.passive,hero.trait);
      shape('M17 286H224M256 286H463',null,'#c9ae785e');
      shape('M227 286L240 282L253 286L240 290Z',gold);
      camps.forEach(([name,color,dark],i)=>{
        const x=col(i),chosen=i===f;
        box(x-52,300,104,42,10,chosen?grad(300,42,'#fff1b9','#e9b15c'):dark,chosen?ivory:color,chosen?2:1);
        label(name,x,321,22,chosen?ink:ivory);
        for(const d of [-1,1]){
          const cx=x+d*29;
          c.save();c.translate(cx,321);c.rotate(PI/4);
          box(-3,-3,6,6,0,chosen?'#855836':color);c.restore();
        }
      });
      for(let j=0;j<8;j++){
        const n=f*8+j,chosen=n===id,x=col(j),y=j<4?353:452;
        box(x-52,y,104,91,11,chosen?grad(y,90,'#fff5d3','#f4c376'):grad(y,90,deep,'#131e35'),chosen?gold:tint+'96',chosen?3:1.2);
        c.save();
        c.beginPath();c.roundRect(x-51,y+1,102,66,[10,10,0,0]);c.clip();
        photo(c,n,x,y+46,74);
        c.restore();
        box(x-51,y+63,102,27,[0,0,10,10],chosen?gold:'#101b30db');
        label(heroes[n].name,x,y+77,18,chosen?ink:ivory);
        if(chosen){
          ring(x+38,y+13,11,'#b93226',gold,1.6);
          c.save();c.translate(x+38,y+13);
          shape('M-5 0L-1 4L6 -4',null,ivory,2.6);c.restore();
        }
      }
      box(17,560,111,59,15,'#253450','#dbbf80');
      label('玩法',72,589,21,ivory);
      box(140,564,323,59,15,'#692222');
      box(140,560,323,59,15,grad(560,59,'#e3553e','#b82821'),gold,2);
      box(145,565,313,49,11,null,'#ffeabc6e');
      label('派 '+hero.name+' 出阵',298,589,23,ivory);
      shape('M421 581L429 589L421 597M430 581L438 589L430 597',null,gold,2);
      if(locked){
        box(0,0,480,640,0,'#0c1429cb');
        box(38,253,404,124,18,ink,gold,2);
        label('等待好友选将',240,295,25,gold);
        label('双方选好武将后自动开战',240,338,18);
      }else if(rules){
        box(0,0,480,640,0,'#050d21cf');
        box(17,26,446,588,22,grad(20,594,'#263e5c',ink),gold,2);
        label(duel?'好友对决':'五人身份局',240,71,27,gold);
        const guideRows=[
          ['如何获胜',...(duel?['你和好友轮流出牌，击倒对方就获胜。','先手首轮基础 1 行动，后手多 1 士气。']:['主帅和近卫联手，击倒两名义军与孤狼。','义军要击倒主帅，孤狼须留主帅到最后。',level<=5?'前五关公开所有人的身份。':'只公开主帅，可用侦察牌查明身份。'])],
          ['行动与技能','回合开始摸两张牌，士气增加 1 点。','出一张牌花 1 行动点，每回合基础 2 点。','主动技能每回合可用一次，只花士气。'],
          ['出牌与防御','先点手牌或技能，再点目标武将。','避锋牌自动躲开普攻，护甲能抵伤害。','结束回合时，手牌自动弃至六张。']
        ];
        guideRows.forEach(([title,...body],i)=>{
          const y=125+136*i;
          label(title,45,y,21,gold,'left');
          body.forEach((s,j)=>label(s,45,y+32+j*27,18,ivory,'left',391,550));
        });
        label(duel?'再来一局时交换先后手。':'出过牌或发动过主动技，阵营获胜才算过关。',240,512,17,gold);
        box(42,536,396,54,13,'#b73c2b',gold);
        label('返回选将',240,563,21);
      }
      c.restore();
    }
    return {draw,down,key};
  }
  window.LordPick={create};
})();
