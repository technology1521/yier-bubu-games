// 星光牌阵 · 牌面、牌背与桌布。所有坐标按 480 × 640 逻辑画布。
(() => {
  'use strict';
  const {PI,cos,sin,floor,min,max}=Math;
  const colors=['#b44423','#10725a','#1262a0','#7340a2'];
  const light=['#ffd47f','#98efb2','#91e4ff','#edb2ff'];
  const names=['晨曦','森语','潮汐','暮星'];
  const cream='#fff1cd',gold='#ffd57c',ink='#112837',dark='#092c32';
  const pics=[],file=n=>'starcards-'+String(n).padStart(2,'0');
  function photo(id){
    if(!pics[id]){
      const p=new Image();
      p.src='art/roles/'+file(id)+'.webp';pics[id]=p;
    }
    return pics[id];
  }
  function gradient(c,y,h,...stops){
    const g=c.createLinearGradient(0,y,0,y+h);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
  }
  function paint(c,p,b,s,l=1){
    if(b){c.fillStyle=b;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}
  }
  function box(c,x,y,w,h,r,b,s,l){
    const p=new Path2D();p.roundRect(x,y,w,h,r);paint(c,p,b,s,l);
  }
  function dot(c,x,y,r,b,s,l){
    const p=new Path2D();p.arc(x,y,r,0,2*PI);paint(c,p,b,s,l);
  }
  function path(c,d,b,s,l){paint(c,new Path2D(d),b,s,l)}
  const face='"Microsoft YaHei","PingFang SC",sans-serif';
  function text(c,v,x,y,size,col=cream,w=455,align='center',weight=700,font=face){
    c.textBaseline='middle';c.font=weight+' '+size+'px '+font;
    c.fillStyle=col;c.textAlign=align;c.fillText(v,x,y,w);
  }
  function glint(c,x,y,r,b=gold){
    c.save();c.translate(x,y);c.scale(r,r);
    path(c,'M0 -1 Q.1 -.1 .8 0 Q.1 .1 0 1 Q-.1 .1 -.8 0 Q-.1 -.1 0 -1',b);c.restore();
  }
  function gem(c,x,y,r,tint='#1463bf'){
    c.save();c.translate(x,y);c.scale(r/16,r/16);
    path(c,'M-16 -1L-10 -13L0 -17L10 -13L16 -1L0 17Z',tint,'#362138',3.8);
    path(c,'M-16 -1L-10 -13L0 -17L10 -13L16 -1L0 17Z',null,'#ffe5a5',2);
    path(c,'M-13 -1L-9 -11L0 -14L9 -11L13 -1L7 -5L-5 -5L-11 2Z','#6de5ff');
    path(c,'M0 14L-5 -5L-11 2Z M7 -5L11 2L0 14Z','#17327f80');
    c.restore();
  }
  function heart(c,x,y,r){
    c.save();c.translate(x,y);c.scale(r/16,r/16);
    path(c,'M0 16 Q-23 0 -15 -10Q-9 -18 0 -10Q9 -18 15 -10Q23 0 0 16Z',gradient(c,-13,28,'#ff8071','#cb2744','#931947'),'#512939',4);
    path(c,'M0 16 Q-23 0 -15 -10Q-9 -18 0 -10Q9 -18 15 -10Q23 0 0 16Z',null,'#ffe9ac',1.8);
    c.restore();
  }
  function number(c,n,x,y,size){
    c.font='900 '+size+'px Georgia,serif';c.lineJoin='round';c.lineWidth=size*.16;
    c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#252337';
    c.strokeText(n,x,y);c.fillStyle='white';c.fillText(n,x,y);
  }
  function portrait(c,id,x,y,r){
    dot(c,x,y,r+1,ink,gold,2);
    const pic=photo(id);
    if(!pic.naturalWidth)return;
    c.save();c.beginPath();c.arc(x,y,r,0,2*PI);c.clip();
    c.drawImage(pic,x-r,y-r,r*2,r*2);c.restore();
  }
  function badge(c,x,y,r,n){
    c.save();c.translate(x,y);c.scale(r/16,r/16);
    path(c,'M0 -17L5 -12L13 -13L13 -5L17 0L12 6L12 13L5 12L0 17L-5 12L-13 13L-13 5L-17 0L-12 -6L-12 -13L-5 -12Z',
      '#ffbc3f','#4d2b25',2.2);
    dot(c,0,0,12,'#f4901c','#ffec89',1.5);
    number(c,n,0,1.5,21);c.restore();
  }
  function card(c,id,x,y,w,unit=null){
    const d=StarEngine.cards[id],i=floor(id/9),pic=photo(id);
    const shine=light[i],tone=colors[i];
    c.save();c.translate(x,y);c.scale(w/100,w/100);c.lineJoin='round';
    box(c,0,3,100,140,9,'#021b23b3');
    box(c,0,0,100,140,9,gradient(c,0,140,'#fff1b7','#be732c','#fff7c6','#bf7a33'),ink,1.9);
    box(c,3,3,94,134,7,gradient(c,0,134,shine,tone,tone,'#252337'),'#57352d',1.3);
    const art=new Path2D();
    art.roundRect(6,6,88,88,[6,6,2,2]);
    c.save();c.clip(art);
    if(pic.naturalWidth)c.drawImage(pic,6,6,88,88);
    else{glint(c,50,52,26);glint(c,69,34,8,cream)}
    c.restore();paint(c,art,null,'#ffe2a5',1.2);
    path(c,'M4 73 L12 81 L24 84 Q50 88 76 84 L88 81 L96 73 L96 103 L4 103Z',tone,'#ffe093',1.4);
    path(c,'M4 91L15 88Q50 92 85 88L96 91L94 110L50 114L6 110Z',
      gradient(c,88,25,'#fff9db','#ffedbd','#ffce83'),'#704124',1.4);
    text(c,d.name,50,101,17,ink,85,'center',900);
    if(d.hp){
      badge(c,17,121,15.4,unit?.atk??d.atk);
      heart(c,83,121,15);number(c,unit?.hp??d.hp,83,121,20);
      text(c,d.skill,50,124,13,cream,34);
    }else{
      glint(c,20,123,9,gold);glint(c,80,123,9,gold);
      text(c,'法术',50,123,15,cream,44);
    }
    if(unit){
      if(unit.shield){
        path(c,'M3 8L17 3L31 8L30 22Q28 29 17 35Q6 29 4 22Z','#245998',cream,2);
        number(c,unit.shield,17,18,20);
      }
      if(unit.frozen){
        box(c,5,6,90,80,6,'#6fcfff88','#cdfbff',2);
        box(c,24,52,52,24,7,'#085077',cream,1);
        text(c,'冻结',50,64,16);
      }
    }else{
      gem(c,16,17,16);number(c,d.cost,16,17,21);
    }
    c.restore();
  }
  function back(c,x,y,w){
    c.save();c.translate(x,y);c.scale(w/100,w/100);
    box(c,0,3,100,140,10,'#04232e');
    box(c,0,0,100,140,10,gradient(c,0,140,'#307585','#113951','#272850'),gold,3);
    box(c,6,6,88,128,7,null,'#c59f65',2);
    path(c,'M50 10L88 70L50 130L12 70Z M50 30L80 70L50 110L20 70Z',null,gold,2);
    dot(c,50,70,22,dark,gold,2.6);glint(c,50,70,19,cream);
    for(const a of [15,85])for(const b of [17,123])glint(c,a,b,7);
    c.restore();
  }
  function button(c,x,y,w,h,msg,primary=false,off=false,size=19){
    box(c,x,y+4,w,h,12,primary?'#88461d':'#082127');
    box(c,x,y,w,h,12,off?'#304b50':primary?gradient(c,y,h,'#fff5b7','#ffcf68','#ffab42'):gradient(c,y,h,'#276462','#15413f'),off?'#667677':primary?'#fff2ae':'#ceaf76',1.8);
    if(primary&&!off)box(c,x+4,y+4,w-8,h-8,9,null,'#b5702c88',1.3);
    text(c,msg,x+w/2,y+h/2+1,size,off?'#acbdbc':primary?'#562916':cream,w-9,'center',900);
  }
  let table;
  function cloth(c,t){
    if(!table){
      table=document.createElement('canvas');table.width=960;table.height=1280;
      const q=table.getContext('2d');q.scale(2,2);
      const light=q.createRadialGradient(240,233,0,240,230,411);
      light.addColorStop(0,'#267868');light.addColorStop(.6,'#104e49');light.addColorStop(1,'#071e2a');
      q.fillStyle=light;q.fillRect(0,0,480,640);
      q.save();q.translate(240,237);
      for(let i=0;i<36;i++){
        q.rotate(PI/18);
        path(q,'M0 0L-23 -298L23 -298Z','#fff6ba04');
        path(q,'M0 -151L-8 -135L0 -119L8 -135Z',null,'#ffdf9718',1);
      }
      for(const r of [120,129,144,185,190,216])dot(q,0,0,r,null,'#ffe19d23',1);
      q.restore();
      for(let i=0;i<11600;i++){
        q.fillStyle=i%2?'#fff4bb0c':'#010f200c';q.fillRect(i*73%480,(i*i*17+i*137)%641,1,1);
      }
      box(q,6,6,468,628,17,null,'#bb915e',1.4);box(q,9,9,462,622,14,null,'#fad58f66',1);
      for(let i=0;i<4;i++){
        q.save();q.translate(i%2?480:0,i>1?640:0);q.scale(i%2?-1:1,i>1?-1:1);
        path(q,'M5 65L13 45V25L25 13H45L65 5',null,'#d4b278',2.5);
        glint(q,16,16,9);q.restore();
      }
    }
    c.drawImage(table,0,0,480,640);
    for(let i=0;i<26;i++)glint(c,18+(i*81%447),18+(i*175%596),2+1.8*sin(t*1.8+i),'#ffdf958c');
  }
  window.StarArt={colors,light,names,cream,gold,ink,dark,file,photo,gradient,paint,box,dot,path,text,glint,gem,heart,number,portrait,card,back,button,cloth};
})();
