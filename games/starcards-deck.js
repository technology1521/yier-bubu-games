(() => {
  'use strict';
  const gold='#ffd882',ivory='#fff5d6',mint='#a4e8cd',ink='#102f31';
  const schools=[
    ['晨曦','#ffd474','#83411c','M0 -11L3 -5L9 -6L7 0L10 5L4 5L0 11L-4 5L-10 5L-7 0L-9 -6L-3 -5Z'],
    ['森语','#9beca8','#215332','M-7 6Q-13 -5 9 -10Q12 11 -5 8L5 -5Z'],
    ['潮汐','#8de1fd','#144766','M0 -11Q16 8 0 10Q-16 8 0 -11M-5 1Q-5 6 0 6Q-3 4 -5 1'],
    ['暮星','#e2bcff','#543070','M3 -10A10 10 0 1 0 10 5Q-4 6 3 -10']
  ];
  const {floor,max}=Math;
  function create({deck,card,sound,save,close}){
    const {cards,presets,presetNames,presetTips,valid}=window.StarEngine;
    const original=deck.slice();
    let draft=original.slice(),id=draft[0],mode='edit',cursor=0;
    let time=0,message='',until=0;
    const count=n=>draft.filter(v=>v===n).length;
    const units=()=>draft.filter(n=>cards[n].hp).length;
    const mean=arr=>arr.length?(arr.reduce((sum,i)=>sum+cards[i].cost,0)/arr.length).toFixed(1):'–';
    const same=arr=>draft.length===arr.length&&arr.every((n,i)=>n===draft[i]);
    const school=()=>floor(id/9);
    const cell=(x,y,w,h)=>({x,y,w,h});
    const tiles=i=>cell(11+92*(i%3),122+129*floor(i/3),88,120);
    const tab=i=>cell(12+116*i,62,108,47);
    const presetsRow=i=>cell(17,76+121*i,446,111);
    const slot=i=>cell(29+108*(i%4),83+116*floor(i/4),98,112);
    const footer=[cell(12,572,90,55),cell(110,572,94,55),cell(212,572,96,55),cell(316,572,152,55)];
    const minus=cell(295,438,56,54),plus=cell(359,438,106,54);
    const back=cell(22,564,436,57),quit=cell(44,343,181,58),stay=cell(240,343,196,58);
    function notify(s,error=false){
      message=s;until=time+1.9;
      sound(error?'bad':'good');
    }
    function view(next){
      mode=next;cursor=0;until=0;
      if(next==='preset')cursor=max(0,presets.findIndex(same));
      if(next==='list')cursor=max(0,draft.indexOf(id));
      sound('tap');
    }
    function backOut(){
      if(mode!=='edit')view('edit');
      else if(!same(original))view('confirm');
      else close();
    }
    function select(n){id=n;view('edit')}
    function preset(i){
      draft=presets[i].slice();select(draft[0]);
      notify('已选「'+presetNames[i]+'」，保存后生效');
    }
    function slotAction(i){
      const old=draft[i];
      if(old===undefined)return;
      if(mode==='list'){select(old);return}
      if(old===id){notify('这两张牌相同，换一张试试',true);return}
      draft[i]=id;
      view('edit');notify(cards[old].name+'  →  '+cards[id].name);
    }
    function add(){
      if(count(id)>=2){notify('同名卡最多放 2 张',true);return}
      if(draft.length===16){view('swap');return}
      draft.push(id);notify('已加入「'+cards[id].name+'」');
    }
    function remove(){
      const i=draft.lastIndexOf(id);
      if(i<0){notify('牌组里还没有这张牌',true);return}
      draft.splice(i,1);notify('已移除一张「'+cards[id].name+'」');
    }
    function problem(){
      if(draft.length!==16)return '还差 '+(16-draft.length)+' 张牌，至少需要 8 张伙伴';
      if(units()<8)return '伙伴不足，请把 '+(8-units())+' 张法术换成伙伴';
      return '';
    }
    function commit(){
      if(!valid(draft)){notify(problem()||'请检查牌组',true);return}
      sound('good');save(draft.slice());
    }
    function down(x,y){
      const hit=({x:a,y:b,w,h})=>x>=a&&x<a+w&&y>=b&&y<b+h;
      if(mode==='confirm'){
        if(hit(quit))close();
        if(hit(stay))view('edit');
        return;
      }
      if(mode!=='edit'){
        if(hit(back)){backOut();return}
        if(mode==='preset'){
          for(let i=0;i<4;i++)if(hit(presetsRow(i)))preset(i);
        }else for(let i=0;i<draft.length;i++)if(hit(slot(i)))slotAction(i);
        return;
      }
      for(let i=0;i<4;i++)if(hit(tab(i))){select(i*9);return}
      for(let i=0;i<9;i++)if(hit(tiles(i))){select(school()*9+i);return}
      if(hit(minus))remove();
      else if(hit(plus))add();
      else if(hit(footer[0]))backOut();
      else if(hit(footer[1]))view('preset');
      else if(hit(footer[2]))view('list');
      else if(hit(footer[3]))commit();
    }
    function key(k){
      k=k.toLowerCase();
      if(k==='x'||k==='backspace'){backOut();return}
      if(mode==='confirm'){
        if(k==='arrowleft'||k==='arrowright')cursor=1-cursor;
        if(k==='enter')cursor?close():view('edit');
        return;
      }
      const cols=mode==='edit'?3:mode==='preset'?1:4;
      const shift={arrowleft:-1,arrowright:1,arrowup:-cols,arrowdown:cols}[k];
      if(mode!=='edit'){
        const n=mode==='preset'?4:draft.length;
        if(shift&&n)cursor=(cursor+shift+2*n)%n;
        if(mode==='preset'&&/^[1-4]$/.test(k))preset(+k-1);
        else if(k==='enter')mode==='preset'?preset(cursor):slotAction(cursor);
        return;
      }
      if(shift)select(school()*9+(id%9+shift+9)%9);
      else if(/^[1-4]$/.test(k))select((+k-1)*9);
      else if(k==='+'||k==='='||k===' ')add();
      else if(k==='-'||k==='_')remove();
      else if(k==='z')view('preset');
      else if(k==='v')view('list');
      else if(k==='enter')commit();
    }
    function draw(c,t){
      time=t;
      c.save();c.lineCap=c.lineJoin='round';
      const art=window.StarArt;
      const gradient=(...args)=>art.gradient(c,...args);
      const box=(...args)=>art.box(c,...args);
      function text(s,x,y,size,col=ivory,align='center',w=450,weight=700){
        art.text(c,s,x,y,size,col,w,align,weight);
      }
      function button({x,y,w,h},str,primary=false,muted=false){
        art.button(c,x,y,w,h,str,primary,muted,20);
      }
      function face(n,x,y,w){
        c.save();card(c,n,x,y,w);c.restore();
      }
      function glow(x,y,w,h){
        c.save();c.shadowColor='#ffc85e';c.shadowBlur=10;
        box(x,y,w,h,10,null,'#ffdf82',3);c.restore();
      }
      function header(left,right){
        box(0,0,480,52,0,'#071e23bf');
        box(12,51,456,1,0,0,'#e6c37791',1);
        text(left,17,26,24,gold,'left',260,850);
        text(right,462,27,17,ivory,'right',233);
      }
      function summary(){
        const s=cards[id],qty=count(id);
        box(288,117,183,384,14,gradient(117,384,'#fff4cf','#efdbaf'),'#e8bc69',2);
        box(293,122,173,374,11,null,'#92612b80',1);
        face(id,309,133,141);
        text(s.skill+'  ·  '+(s.hp?'伙伴':'法术'),380,352,19,'#78431e','center',158,850);
        const rows=[];
        let line='';
        for(const ch of s.desc){
          if(line.length>=9&&ch!=='，'){rows.push(line);line=''}
          line+=ch;
        }
        rows.push(line);
        rows.forEach((v,i)=>text(v,380,400+22*(i-(rows.length-1)/2),17,ink,'center',160,600));
        button(minus,'−',false,!qty);
        button(plus,qty>=2?'已满 2 张':draft.length===16?'换入':'＋ 加入',true,qty>=2);
      }
      function editor(){
        header('组牌  '+draft.length+' / 16','伙伴 '+units()+'   法术 '+(draft.length-units())+'   均费 '+mean(draft));
        schools.forEach(([title,color,deep,path],i)=>{
          const {x,y,w,h}=tab(i),on=i===school();
          box(x,y,w,h,10,on?gradient(y,h,'#fff6de',color):'#0a2e35',color,on?2:1);
          c.save();c.translate(x+24,y+24);c.fillStyle=on?deep:color;c.fill(new Path2D(path));c.restore();
          text(title,x+65,y+24,21,on?deep:color);
        });
        for(let j=0;j<9;j++){
          const n=school()*9+j,qty=count(n),{x,y,w,h}=tiles(j);
          if(n===id)glow(x,y,w,h);
          face(n,x+4,y+4,80);
          if(qty){
            box(x+55,y+1,32,24,8,'#0d4a42','#ffe2a1',1.6);
            text('×'+qty,x+71,y+13,16,ivory);
          }
        }
        summary();
        const problemText=problem();
        text(t<until?message:problemText||'点卡看技能，点「换入」可替换已选卡牌',240,536,18,
          t<until||problemText?gold:mint,'center',450);
        button(footer[0],'返回');button(footer[1],'预设');button(footer[2],'已选');
        button(footer[3],'保存牌组',true,!valid(draft));
      }
      function list(){
        const swap=mode==='swap';
        if(swap)header('换入「'+cards[id].name+'」','点一张牌替出');
        else header('已选  '+draft.length+' / 16','点卡片查看或调整数量');
        for(let i=0;i<16;i++){
          const {x,y}=slot(i);
          if(i===cursor&&i<draft.length)glow(x+8,y,82,111);
          if(i<draft.length)face(draft[i],x+12,y+4,74);
          else box(x+12,y+4,74,103,8,'#071e23aa','#53837d');
        }
        if(t<until)text(message,240,64,15,gold);
        button(back,swap?'取消换牌':'返回组牌');
      }
      function choices(){
        header('预设牌组','点选后可以继续调整');
        presets.forEach((arr,i)=>{
          const {x,y,w,h}=presetsRow(i),on=same(arr),f=schools[i];
          box(x,y,w,h,14,gradient(y,h,f[2],'#0f3339'),on?gold:f[1],1.3);
          if(cursor===i)glow(x,y,w,h);
          const trio=[arr[0],arr[3],arr.find(j=>cards[j].cost===6)??arr[6]];
          trio.forEach((n,j)=>{
            c.save();c.translate(x+45+j*32,y+(j===1?52:58));c.rotate((j-1)*.14);
            face(n,-31,-43,62);c.restore();
          });
          text(presetNames[i],x+156,y+28,22,ivory,'left');
          text(presetTips[i],x+156,y+57,17,f[1],'left');
          text('伙伴 '+arr.filter(n=>cards[n].hp).length+'   均费 '+mean(arr),x+156,y+85,16,ivory,'left');
          text(on?'已选':'›',x+408,y+53,on?16:34,gold);
        });
        button(back,'返回组牌');
      }
      function confirm(){
        box(0,0,480,640,0,'#00151bd9');
        box(24,202,432,234,20,gradient(202,234,'#226661','#0b353c'),gold,2);
        text('放弃本次修改？',240,252,27,gold);
        text('返回后仍会使用之前保存的牌组。',240,298,18);
        button(quit,'放弃修改',!!cursor);
        button(stay,'继续组牌',!cursor);
      }
      art.cloth(c,t);
      if(mode==='preset')choices();
      else if(mode==='list'||mode==='swap')list();
      else{
        editor();
        if(mode==='confirm')confirm();
      }
      c.restore();
    }
    return {draw,down,key};
  }
  window.StarDeck={create};
})();
