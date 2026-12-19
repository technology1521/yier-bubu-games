/* 云海寻铃记 · 480 × 640。场景和道具不依赖图像加载，主角使用乐园已有立绘。 */
(() => {
  'use strict';
  const TAU = 2 * Math.PI, { sin, cos } = Math;
  const ink = '#342946', gold = '#ffce64', light = '#fff8cf';
  // 天空、天际、远峰、近峰、暗部、地面、点缀、辉光
  const palettes = [
    ['#65cfd5','#fff7cd','#9ddac2','#4caca6','#1d5063','#51968a','#bbf28d','#ffe38d'],
    ['#4895ce','#ffdfb8','#83c7d2','#338da9','#224467','#4188a0','#ff8879','#fff6ba'],
    ['#dd6668','#ffdda2','#ef9c76','#b75550','#552e4b','#9b4841','#ff9e46','#ffec86'],
    ['#808ad4','#edffff','#b6cce9','#749dc5','#293e68','#5c7ca7','#a3edff','#f8faff'],
    ['#2d225f','#c695ea','#8969c6','#564292','#231d4d','#554483','#ddb5ff','#fff1a3'],
    ['#782745','#ffaf44','#da5833','#8e3031','#381d35','#6c3133','#ffb32b','#ffe784']
  ];
  const wrap = (n, span) => (n % span + span) % span;
  function space(c, x, y, sx=1, sy=sx, angle=0) {
    c.save();
    c.translate(x, y);
    if (angle) c.rotate(angle);
    c.scale(sx, sy);
    c.lineCap = c.lineJoin = 'round';
  }
  function gradient(c, y0, y1, ...colors) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function paint(c, fill, stroke, width=1) {
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function oval(c, x, y, a, b, fill, stroke, width, angle=0) {
    c.beginPath();
    c.ellipse(x,y,a,b,angle,0,TAU);
    paint(c,fill,stroke,width);
  }
  function block(c, x, y, w, h, col) {
    c.fillStyle=col;
    c.fillRect(x,y,w,h);
  }
  function poly(c, fill, stroke, width, ...pts) {
    c.beginPath();
    c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]);
    if(fill) c.closePath();
    paint(c,fill,stroke,width);
  }
  function line(c, col, width, ...pts) { poly(c,null,col,width,...pts); }
  function diamond(c,x,y,w,h,col,stroke,width) {
    poly(c,col,stroke,width,x,y-h,x+w,y,x,y+h,x-w,y);
  }
  function glint(c,x,y,r,col=light) {
    poly(c,col,null,0,x,y-r,x+r*.2,y-r*.2,x+r*.72,y,x+r*.2,y+r*.2,
      x,y+r,x-r*.2,y+r*.2,x-r*.72,y,x-r*.2,y-r*.2);
  }
  function bloom(c,x,y,r,col) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col+'e0'); g.addColorStop(1,col+'00');
    block(c,x-r,y-r,r*2,r*2,g);
  }
  function cloud(c,x,y,s,color) {
    space(c,x,y,s);
    c.beginPath(); c.moveTo(-104,0);
    c.quadraticCurveTo(-96,-5,-53,-5);
    c.bezierCurveTo(-52,-16,-39,-22,-29,-15);
    c.bezierCurveTo(-20,-49,19,-38,22,-17);
    c.quadraticCurveTo(40,-25,47,-8);
    c.quadraticCurveTo(80,-7,99,0); c.closePath();
    paint(c,color);
    line(c,color,3,-73,6,13,6);
    line(c,color,2,26,6,55,6);
    c.restore();
  }
  function tower(c,x,y,s,p,n) {
    space(c,x,y,s);
    for (let k=0;k<n;k++) {
      const w=30-k*3;
      block(c,-w*.62,-18,w*1.24,20,p[4]);
      for (let i=-1;i<=1;i++) block(c,i*w*.34-2,-14,4,10,p[7]);
      line(c,p[5],3,-w*.73,-2,w*.73,-2);
      c.beginPath(); c.moveTo(-w,-25); c.quadraticCurveTo(-w+4,-15,0,-36);
      c.quadraticCurveTo(w-4,-15,w,-25); c.lineTo(w-7,-17);
      c.lineTo(-w+7,-17); c.closePath(); paint(c,p[4]);
      line(c,p[6],1.4,-w,-25,-w+7,-22,0,-34,w-7,-22,w,-25);
      c.translate(0,-26);
    }
    line(c,p[4],2,0,-9,0,-26);
    diamond(c,0,-25,3,6,p[7]);
    c.restore();
  }
  function mountain(c,x,y,w,h,p,theme,near) {
    space(c,x,y,w/100,h/100);
    const col=near?p[3]:p[2];
    poly(c,col,null,0,-103,0,-55,-35,-39,-68,-29,-65,-7,-99,7,-100,
      19,-84,32,-57,45,-52,49,-36,80,-13,105,0);
    poly(c,'#fff6d425',null,0,-103,0,-55,-35,-39,-68,-29,-65,-7,-99,7,-100,
      -15,-68,-10,-72,-27,-36,-29,-18,-49,0);
    poly(c,p[4]+'1f',null,0,7,-100,19,-84,32,-57,45,-52,49,-36,80,-13,
      105,0,34,0,18,-28,20,-47,8,-56);
    if (theme===3) poly(c,'#f7ffff',null,0,-30,-64,-7,-99,7,-100,19,-84,28,-63,
      13,-74,11,-63,-4,-82,-19,-62,-17,-77);
    if (theme===5) {
      poly(c,p[6],null,0,-21,-83,-7,-99,7,-100,18,-85,4,-90,5,-78,-8,-51,
        -3,-79,-7,-90);
      line(c,p[7],1.9,-6,-96,1,-95,7,-96);
    }
    c.restore();
  }
  function foliage(c,x,y,s,p,theme,t) {
    space(c,x,y,s);
    if (theme===0) {
      for(let i=0;i<3;i++) {
        space(c,(i-1)*18,0,1,1,(i-1)*.13+.013*sin(t+i));
        const h=105+i*34;
        line(c,p[4],8,0,0,0,-h);
        for(let j=1;j<=4;j++) {
          const yy=-h*j/4, d=j%2?-1:1;
          line(c,p[3],2,-4,yy,4,yy);
          line(c,p[4],1.6,0,yy,d*22,yy-18);
          for(let k=0;k<3;k++) oval(c,d*(19+7*k),yy-22+k*5,13,2.6,
            k===2?p[3]:p[4],null,0,d*(k*.56-.7));
        }
        c.restore();
      }
    } else if(theme===1) {
      for(const d of [-1,1]) {
        space(c,0,0,d,1);
        line(c,p[6],9,0,0,7,-30,24,-41,25,-63);
        line(c,p[6],6,15,-36,12,-57,18,-75);
        line(c,p[6],5,23,-49,36,-55,38,-67);
        line(c,'#ffd197',2,13,-51,14,-58,18,-72);
        oval(c,37,-70,3,3,p[7]); c.restore();
      }
    } else if(theme===2) {
      line(c,p[4],12,0,0,-12,-54,1,-102);
      line(c,p[4],6,-8,-61,28,-81,39,-109);
      line(c,p[4],6,-8,-69,-33,-82,-52,-91);
      for(let i=0;i<13;i++) {
        const xx=sin(i*2.4)*49, yy=-90-8*(i%4)-cos(i*1.73)*9;
        oval(c,xx,yy,26,13,i%3===0?p[6]:i%3===1?'#e94728':'#bd2b29');
        oval(c,xx-6,yy-9,17,5,'#ffae44');
      }
    } else if(theme===3) {
      block(c,-4,-114,8,114,p[4]);
      for(let i=0;i<4;i++){
        const yy=-15-i*23, w=37-i*6;
        poly(c,p[4],null,0,-w,yy,0,yy-57,w,yy,0,yy-5);
        poly(c,'#eafaff',null,0,-w,yy-5,0,yy-57,w,yy-5,4,yy-24,-6,yy-13,-8,yy-23);
      }
    } else {
      for(let i=-1;i<=1;i++) {
        space(c,0,0,1,i===0?1:.62,i*.46);
        poly(c,p[4],p[6],1.2,-11,0,-14,-63,0,-91,12,-65,9,0);
        poly(c,p[6],null,0,-14,-63,0,-91,3,-68,-7,-13,-6,-59);
        glint(c,-12,-61,6); c.restore();
      }
    }
    c.restore();
  }
  function scene(c,theme=0,scroll=0,t=0,ground=465) {
    space(c,0,0);
    const p=palettes[theme]||palettes[0], horizon=ground-102, night=theme===4;
    block(c,0,0,480,640,gradient(c,0,horizon,p[0],p[1]));
    const sunX=335-30*sin(scroll*.0008), sunY=horizon-185;
    bloom(c,sunX,sunY,139,p[7]);
    oval(c,sunX,sunY,45,45,light);
    oval(c,sunX,sunY,52,52,null,'#fff8cbad',1.4);
    if(night) {
      oval(c,sunX-14,sunY-13,39,39,p[0]);
      for(let i=0;i<38;i++) glint(c,wrap(i*173-scroll*.06,480),wrap(i*73,225)+15,
        2.5+1.3*cos(t*2+i));
    }
    for(let i=0;i<4;i++) cloud(c,wrap(i*201-scroll*.12+t*5,800)-150,
      122+(i*73)%115,.6+i*.16,'#fffada78');
    for(let layer=0;layer<2;layer++) {
      const step=140+layer*28, shift=scroll*(.11+layer*.14);
      for(let k=-1;k<=4;k++) {
        const idx=k+Math.floor(shift/step), x=k*step-wrap(shift,step);
        const height=111+53*sin(idx*17.6+2.4)-layer*34;
        mountain(c,x,horizon+layer*20,133,height,p,theme,layer);
      }
      block(c,0,horizon+layer*20-1,480,ground-horizon,p[2+layer]);
      if(!layer) cloud(c,wrap(239-scroll*.17-t*4,760)-133,horizon-42,1.31,'#fff8d95e');
    }
    const tx=wrap(236-scroll*.25,672)-120;
    tower(c,tx,horizon-72,.78,p,night?5:3);
    mountain(c,tx,horizon+24,111,98,p,theme,true);
    if(night) tower(c,tx+81,horizon-14,.58,p,3);
    for(let i=0;i<3;i++){
      const x=wrap(324+28*i-scroll*.28-t*7,580)-50, y=235+sin(t+i)*6+9*i;
      if(!night && theme!==5) line(c,p[4],1.7,x-9,y-3,x-3,y-2,x,y+2,x+5,y-3+sin(t*4+i)*3,x+9,y-4);
    }
    block(c,0,horizon-66,480,ground-horizon+66,gradient(c,horizon-66,ground,p[1]+'00',p[1]+'ce'));
    if(theme===1||theme===5) {
      block(c,0,horizon+19,480,ground-horizon,gradient(c,horizon+19,ground,p[7],theme===1?p[3]:'#fa512a'));
      for(let i=0;i<18;i++) line(c,'#fff8df9c',1.8,
        wrap(93*i-scroll*.5+t*6,560)-60,horizon+24+4*i,
        wrap(93*i-scroll*.5+t*6,560)-37+17*sin(i+t),horizon+24+4*i);
    } else {
      cloud(c,wrap(111-scroll*.4-t*5,840)-150,ground-39,1.8,p[1]+'82');
    }
    for(let i=0;i<3;i++){
      const x=wrap(i*311+115-scroll*.6,933)-86;
      c.save(); c.globalAlpha*=.82;
      foliage(c,x,ground,.75+.14*cos(i*2.3),p,theme,t);
      c.restore();
    }
    for(let i=0;i<21;i++) {
      const x=wrap(i*211-scroll*.71+sin(t+i)*14-t*9,500)-10;
      const y=wrap(i*69+(theme>=4?-14:11)*t,320)+ground-337;
      if(theme===3) oval(c,x,y,1.7,1.7,'#fff');
      else if(theme===0||theme===2) oval(c,x,y,4.6,1.7,p[6],null,0,t+i);
      else glint(c,x,y,1.8+1.2*sin(i+t),p[7]);
    }
    space(c,0,ground);
    block(c,0,0,480,640-ground,gradient(c,0,150,p[5],p[4],ink));
    block(c,0,0,480,17,p[3]);
    block(c,0,0,480,4,theme===3?'#fff':p[7]);
    block(c,0,17,480,5,p[4]);
    for(let i=-1;i<9;i++) {
      const x=i*68-wrap(scroll,68);
      line(c,p[4],2,x,5,x-8,17);
      line(c,p[6],1.4,x+4,7,x+34,7);
      line(c,p[4],2,x-8,23,x-14,41,x-5,48,x-18,66);
      poly(c,p[4]+'91',null,0,x-6,25,x+28,25,x+8,31,x-11,39);
      diamond(c,x+32,34,11,6,null,p[6]+'9c',1.4);
      diamond(c,x+32,34,4,2,p[7]);
      line(c,p[4],2,x+2,52,x+61,52);
      for(let j=0;j<4;j++) oval(c,x+7+j*7,0,2,4+(i+j+1)%5,p[6],null,0,j*.64-.96);
    }
    c.restore();
    c.restore();
  }

  // 武器的原点位于握把，零角度朝右。
  function arm(c,id) {
    const steel='#81e7fb', red='#ff6555';
    if(id===2) {
      c.beginPath(); c.moveTo(0,0); c.arc(0,0,33,-.98,.98); c.closePath();
      paint(c,'#ffebbd',ink,2);
      c.beginPath(); c.arc(0,0,29,-.98,.98); paint(c,null,red,5);
      for(let i=-3;i<=3;i++) {
        const a=i*.32;
        line(c,i%3?'#ce7957':ink,i%3?1:2,0,0,30*cos(a),30*sin(a));
      }
      oval(c,16,-4,5,5,'#ff795a');
      line(c,ink,4,-7,0,4,0);
    } else {
      const shaft=id===1?37:18;
      line(c,ink,7,-9,0,shaft,0);
      line(c,id===1?'#b95540':'#69528c',3,-9,0,shaft,0);
      if(id===0) {
        poly(c,steel,ink,2.3,9,-5,33,-5,46,0,33,5,9,5);
        poly(c,'#fff',null,0,11,-4,33,-4,43,0,11,0);
        poly(c,gold,ink,1.7,7,-9,13,-7,13,7,7,9,9,0);
        diamond(c,11,0,5,4,'#3fa5c7',ink,1);
      } else if(id===1) {
        poly(c,red,ink,1.6,37,-3,20,-8,25,-4,14,-3,31,2,19,8,38,5);
        poly(c,'#fef1c9',ink,2,33,0,42,-6,61,0,42,6);
        poly(c,'#fb8f46',null,0,37,0,42,4,56,0);
        line(c,gold,4,34,-3,34,3);
      } else {
        poly(c,'#524577',ink,2,15,-13,33,-13,36,-7,36,7,33,13,15,13,12,7,12,-7);
        for(const y of [-12,12]){
          line(c,ink,7,14,y,34,y);
          line(c,gold,4,14,y,34,y);
        }
        diamond(c,24,0,9,10,gold,ink,1.7);
        diamond(c,24,0,5,6,'#ff6642');
        glint(c,23,-2,3);
      }
    }
    oval(c,-7,0,3,3,gold,ink,1.4);
  }
  function hero(c,api,x,y,side=0,weapon=0,dir=1,t=0,pose='idle',phase=0,size=56) {
    const stride=pose==='run'?sin(t*15):0, dash=pose==='dash';
    const swing=pose==='attack'||pose==='cast', power=swing?sin(phase*Math.PI):0;
    const lean=dash ? .27 : pose==='hurt' ? -.21 : power*.12+Math.abs(stride)*.065;
    const scarf=side?'#3bd3bd':'#ff655b';
    space(c,x,y,dir*size/56,size/56);
    if(pose!=='jump') oval(c,0,0,21,4,'#21184042');
    c.rotate(lean);
    const bob=sin(t*4)*.85-Math.abs(stride)*3+3;
    c.translate(0,bob);
    const tail=Math.sin(t*6)*4-(dash?10:0);
    poly(c,scarf,ink,1.7,-10,-22,-29,-25,-44,-17+tail,-38,-14+tail,-46,-9+tail,-24,-15,-11,-14);
    line(c,gold,1.5,-32,-21+tail*.6,-30,-14+tail*.6);
    api.pet(c,side?'mint':'peach',0,-31,56,pose,t);
    const handX=17+power*8, handY=-17+stride*3-(pose==='cast'?power*16:0);
    const a=swing ? -1.45+phase*2.12 : dash ? -.06 : pose==='jump' ? -.91 : -.51+sin(t*4)*.09+stride*.26;
    space(c,handX,handY,.92,.92,a);
    arm(c,weapon); c.restore();
    oval(c,handX,handY,5.6,5.1,side?'#b88062':'#fff6eb',ink,1.6);
    oval(c,-15,-20,4.8,4.8,gold,ink,1.4);
    glint(c,-16,-21,3);
    c.restore();
  }
  function crown(c,theme,p,t) {
    const a=p[6], b=p[4];
    if(theme===4) {
      oval(c,0,-1,34,34,null,gold,1.3);
      oval(c,0,-1,39,39,null,gold,1);
      for(let i=0;i<8;i++){
        const angle=i*TAU/8+t*.28;
        glint(c,cos(angle)*39,sin(angle)*39-1,6);
      }
    }
    for(const d of [-1,1]){
      space(c,0,0,d,1);
      if(theme===0) {
        line(c,ink,7,11,-12,19,-25,18,-37);
        line(c,gold,3.3,11,-12,19,-25,18,-37);
        line(c,ink,6,18,-28,27,-31,30,-38);
        line(c,gold,2.6,18,-28,27,-31,30,-38);
        oval(c,24,-18,12,5,a,ink,1.5,-.52);
      } else if(theme===1) {
        poly(c,'#ff7260',ink,2,17,1,27,-12,30,-29,39,-34,37,-21,45,-27,44,-13,34,-5,27,6);
        line(c,'#ffd096',2,23,0,35,-11,39,-16);
        oval(c,11,-21,5,8,p[7],ink,1.8);
      } else if(theme===2) {
        for(let i=0;i<3;i++) {
          space(c,12+i*3,12,1,1,-.21+i*.36+cos(t*3+i)*.1);
          poly(c,'#ee5637',ink,1.8,-8,2,-9,-17,-2,-36,10,-43,9,-28,5,-7);
          poly(c,gold,null,0,-6,-24,-2,-36,9,-41,6,-26,0,-30);
          c.restore();
        }
        poly(c,a,ink,1.8,5,-13,23,-32,20,-9);
      } else if(theme===3) {
        for(let i=0;i<3;i++) {
          space(c,5+i*8,0,1,1,i*.37);
          diamond(c,0,-18,10,22,a,ink,1.7);
          poly(c,'#fff',null,0,0,-38,0,-14,-8,-18);
          c.restore();
        }
      } else if(theme===4) {
        poly(c,b,gold,1.5,3,-10,11,-26,20,-36,18,-19,25,-26,17,-3);
        diamond(c,32,3+sin(t*2)*4,5,14,a,gold,1.6);
      } else {
        poly(c,'#ca4231',ink,2,8,-6,8,-20,29,-25,37,-40,39,-19,27,-8);
        poly(c,gold,null,0,15,-18,31,-22,36,-33,34,-19,23,-13);
        poly(c,a,ink,2,15,2,36,-10,31,9,35,13,10,18);
      }
      c.restore();
    }
  }
  function enemy(c,x,y,theme=0,kind=0,dir=-1,t=0,pose='idle',phase=0,size=45) {
    const p=palettes[theme]||palettes[0], boss=kind===4, fly=kind===2;
    const accent=p[6], dark=p[4], movement=pose==='run'?sin(t*13)*3:0;
    const attack=pose==='attack'?sin(phase*Math.PI):0;
    space(c,x,y,size*dir/56,size/56);
    if(!fly) oval(c,0,0,23,4,'#180f3038');
    c.translate(attack*5,-22+sin(t*4)*(fly?4:1.1)-Math.abs(movement));
    c.rotate(pose==='hurt'?-.19:attack*.21);
    if(boss) crown(c,theme,p,t);
    if(kind===0) {
      poly(c,dark,ink,2,-16,-1,-32,-9,-29,7,-14,11);
      poly(c,accent,ink,2,-20,-8,-24,-24,-6,-15,10,-15,24,-23,19,-5);
    }
    if(kind===1) {
      poly(c,dark,ink,2,-16,10,-24,22,0,17,23,22,17,6);
      line(c,ink,4,21,19,26,-13);
      diamond(c,26,-16,6,9,gold,ink,1.6);
      glint(c,26,-17,4);
    }
    for(const d of [-1,1]){
      if(fly) {
        space(c,12*d,-2,d,1,-d*(.35+sin(t*13)*.4));
        poly(c,accent,ink,1.9,0,-6,21,-16,18,-6,24,-7,18,2,21,3,10,9,0,6);
        line(c,light,2,4,-2,14,-7); c.restore();
      } else if(kind!==1) oval(c,d*12+movement*d,16-Math.max(0,movement*d),8,6,dark,ink,2);
    }
    const w=boss?24:fly?15:20, h=boss?22:fly?14:18;
    oval(c,0,0,w,h,gradient(c,-h,h,p[3],dark),ink,2.3);
    oval(c,2,3,w*.82,h*.57,ink);
    if(kind===1) {
      poly(c,accent,ink,2,-26,-6,-4,-29,8,-27,26,-6,1,-9);
      line(c,gold,2.3,-24,-7,0,-12,24,-7);
    }
    if(kind===3||boss) {
      poly(c,kind===3?'#8b91b5':dark,ink,1.7,-w,-1,-w+3,-15,-8,-h-3,
        8,-h-3,w-3,-15,w,-1,12,-5,0,1,-12,-5);
      line(c,accent,2.7,-w,-1,-12,-5,0,1,12,-5,w,-1);
      diamond(c,0,-13,6,11,gold,ink,1.5);
      diamond(c,0,-13,3.3,6.5,boss?accent:'#ff6957');
      glint(c,-1,-15,3);
      if(kind===3) {
        poly(c,'#7883ab',ink,2,9,2,21,-2,30,3,28,14,20,20,11,14);
        diamond(c,20,9,5,7,gold,ink,1.4);
      }
    }
    if (boss) {
      for (const d of [-1,1]) {
        space(c,0,0,d,1);
        if(theme===0) {
          line(c,gold,1.5,6,-3,10,-9,18,-12);
          oval(c,17,9,7,3,accent,ink,1.1,-.56);
        } else if(theme===1) {
          line(c,accent,2,6,-3,10,-6,14,-5,19,-7);
          c.beginPath(); c.moveTo(14,8);
          c.bezierCurveTo(29,4,37,26,39,6+sin(t*4)*4);
          paint(c,null,gold,2.1);
          oval(c,39,6+sin(t*4)*4,2.6,2.6,light);
        } else if(theme===2) {
          poly(c,accent,ink,1,6,9,18,4,23,5,14,11,10,16);
          line(c,gold,1.4,14,9,18,7);
        } else if(theme===3) {
          poly(c,'#e9fbff',ink,1.4,7,8,18,6,12,19);
          line(c,accent,1.5,5,-4,11,-12,17,-8);
        } else if(theme===4) {
          glint(c,15,-10,5);
          glint(c,13,9,3.5,gold);
        } else {
          line(c,'#ff5c23',2.6,7,-3,12,-11,16,-9,19,-14);
          poly(c,gold,ink,1.4,7,13,17,5,19,3,17,13,10,16);
        }
        c.restore();
      }
    }
    for (const d of [-1,1]) {
      const xx=2+d*w*.35;
      if(pose==='hurt') line(c,light,2,xx-3,3,xx+3,3);
      else oval(c,xx,3,boss?5:3.7,boss?2.8:2.65,attack>.1?'#ff6f58':p[7],null,0,-d*.4);
    }
    if(boss) {
      if(theme===2) diamond(c,0,10,5,7,gold,ink,1.3);
      else if(theme===0) oval(c,0,10,4,2.7,p[6]);
      else if(theme!==3) {
        poly(c,light,null,0,-7,9,-3,10,-4,14);
        poly(c,light,null,0,7,9,3,10,4,14);
      }
      line(c,gold,1.7,-14,14,0,20,14,14);
      diamond(c,0,19,4,6,accent,ink,1.3);
    }
    c.restore();
  }
  function item(c,x,y,type,index,size=36) {
    space(c,x,y,size/40,size/40);
    const colors=['#59dfb0','#78e6ff','#ff7a42','#a2ddff','#d695ff','#ffbb42'];
    const col=colors[index]||gold;
    if(type==='weapon') {
      c.rotate(-.81);
      const len=[46,61,33,36][index]||46, s=45/(len+9);
      c.scale(s,s); c.translate(-(len-9)/2,0); arm(c,index);
    } else if(type==='mat') {
      if(index===1) {
        poly(c,'#ef8b8c',ink,2,-18,0,-14,11,0,17,14,11,18,0,0,5);
        oval(c,0,-3,12,12,gradient(c,-15,9,'#fff',col,'#4698ca'),ink,2);
        oval(c,-4,-7,4,3,'#fff');
      } else if(index===2) {
        poly(c,col,ink,2,0,18,-3,7,-15,6,-10,1,-18,-9,-6,-5,0,-18,6,-5,18,-9,10,1,15,6,3,7);
        line(c,light,2,0,12,0,-8); line(c,light,1.6,-8,-1,0,4,8,-1);
      } else if(index===4) {
        for(let i=0;i<5;i++) diamond(c,sin(i*TAU/5)*12,cos(i*TAU/5)*12,4,5,col,ink,1.4);
        glint(c,0,-1,14,gold); glint(c,0,-1,7);
      } else {
        if(index===3) for(const d of [-1,1]){
          space(c,0,7,1,1,d*.79); diamond(c,0,-8,6,15,col,ink,1.6); c.restore();
        }
        if(index===5) oval(c,0,0,17,17,'#ec803e',ink,2);
        const w=index===3?8:14;
        poly(c,col,ink,2,-w,-6,0,-17,w,-6,w-3,8,0,17,3-w,8);
        poly(c,'#ffffff98',null,0,-w+2,-6,0,-15,w-2,-6,0,-3);
        poly(c,'#34294650',null,0,0,-3,w-1,-6,w-4,8,0,15);
        glint(c,-4,-7,5);
      }
    } else {
      if(index===0) {
        c.beginPath(); c.moveTo(-17,14); c.quadraticCurveTo(6,6,15,-17);
        c.quadraticCurveTo(22,19,-17,14); paint(c,col,ink,1.6);
        line(c,light,3,-13,7,4,-10); glint(c,4,-10,6);
      } else if(index===1) {
        for(let i=0;i<3;i++){
          c.beginPath(); c.ellipse(0,9-i*10,8+i*4,4,-.32,0,5.45);
          paint(c,null,ink,6); paint(c,null,col,3);
        }
      } else if(index===2) {
        poly(c,col,ink,2,-14,0,7,-17,5,-10,18,-16,11,-3,16,-5,3,13);
        oval(c,-5,5,10,10,'#e45439',ink,1.6); glint(c,-5,5,8,gold);
      } else if(index===3) {
        for(let i=0;i<6;i++){
          c.rotate(TAU/6); line(c,col,3,0,0,0,-16); line(c,col,2,-5,-13,0,-9,5,-13);
        }
        diamond(c,0,0,5,6,light);
      } else if(index===4) {
        oval(c,0,0,16,16,'#45c99b',ink,1.8);
        line(c,light,6,-8,0,8,0); line(c,light,6,0,-8,0,8);
      } else {
        poly(c,gold,ink,2,4,-18,-14,3,-2,3,-5,18,15,-4,3,-4);
        line(c,light,2,0,-7,-6,0,6,0);
      }
    }
    c.restore();
  }
  window.CloudArt={scene,hero,enemy,item};
})();
