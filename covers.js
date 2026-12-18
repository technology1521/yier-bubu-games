(() => {
  'use strict';
  const repeat = (n, render) => Array.from({length:n}, (_,i)=>render(i)).join('');
  const fill = color => color.startsWith('@') ? 'url(#cv-'+color.slice(1)+')' : color;
  const path = (d,color,line='none',width=1) => `<path d="${d}" fill="${fill(color)}" stroke="${line}" stroke-width="${width}"/>`;
  const oval = (x,y,r,h,color,angle=0) => `<ellipse cx="`+x+`" cy="`+y+`" rx="`+r+`" ry="`+h+`" fill="`+fill(color)+`" transform="rotate(`+angle+' '+x+' '+y+`)"/>`;
  const dot = (x,y,r,color) => oval(x,y,r,r,color);
  const box = (x,y,w,h,r,color) => `<rect x="`+x+`" y="`+y+`" width="`+w+`" height="`+h+`" rx="`+r+`" fill="`+fill(color)+`"/>`;
  const g = (x,y,s,r,scene) => `<g transform="translate(`+x+' '+y+`) rotate(`+r+`) scale(`+s+`)">`+scene+'</g>';
  const pet = (name,x,y,h,angle=0) => g(x,y,1,angle,
    `<image href="art/`+name+`.webp" x="`+(-h)+`" y="`+(-h/2)+`" width="`+(2*h)+`" height="`+h+`" preserveAspectRatio="xMidYMid meet"/>`);
  const gold = '@gold', rose = '@rose', lime = '@lime', blue = '@blue', grape = '@grape';
  const palettes = {
    gold:['#fff99b','#ffce3c','#ff8c22'],rose:['#ffcfbf','#ff7887','#e32f60'],
    lime:['#edff94','#a1e760','#47ae68'],blue:['#b3fbff','#57def5','#3e91e8'],
    grape:['#ffe0ff','#c595ff','#8766d6'],orange:['#fff7a2','#ffb547','#ff7634'],
    caramel:['#ffdb83','#ed9147','#b34c24'],jade:['#d7ffaf','#57d594','#0f967a'],
    cream:['#fff','#fff6de','#ffd28e'],pink:['#fff6ff','#ffcfeb','#f495cb']
  };
  function defs(names) {
    return Object.entries(names).map(([name,[a,b,c]])=>
      '<linearGradient id="cv-'+name+'" x1="30%" x2="45%" y2="100%"><stop stop-color="'+a+'"/>'+
      (c?'<stop offset=".5" stop-color="'+b+'"/>':'')+'<stop offset="1" stop-color="'+(c||b)+'"/></linearGradient>'
    ).join('');
  }
  function glints(points) {
    return points.map(([x,y,s,c])=>g(x,y,s/10,0,
      path('M0 -12Q2 -2 10 0Q2 1 0 12Q-2 1 -10 0Q-2 -2 0 -12',c||'#fff')
    )).join('');
  }
  function shadow(x,y,w,h=8) {
    return oval(x,y,w,h,'#83442126')+oval(x,y,w*.68,h*.63,'#864a3021');
  }
  function cloud(x,y,s=1,base='#fff') {
    return g(x,y,s,0,path('M-44 9C-53 6 -48 -8 -35 -7Q-26 -21 -13 -14C-5 -39 23 -34 27 -14Q44 -17 44 -3C57 1 53 10 45 10Z',base));
  }
  function star(x,y,s=1,r=0,color=gold) {
    const shape='M-5 -17Q0 -27 5 -17L10 -9L20 -7Q29 -5 21 3L14 10L15 20Q15 28 6 23L0 19L-9 23Q-18 27 -16 17L-15 10L-22 2Q-30 -7 -18 -8L-10 -9Z';
    return g(x,y,s,r,g(0,3,1,0,path(shape,'#f3943b','#ad6329',2.4))+
      path(shape,color,'#fff4bf',2.3)+oval(-3,-11,2.5,5,'#fffacc',30)+oval(-14,-4,4,1.8,'#fffacc',-8));
  }
  function leaf(x,y,s=1,r=0) {
    return g(x,y,s,r,path('M0 0C-4 -18 15 -21 32 -16C33 -1 19 9 0 0Z','@jade','#399667',1.6)+
      path('M1 -1Q11 -10 23 -11','none','#adf892',2.3));
  }
  function flower(x,y,s=1,c='#fffef1') {
    return g(x,y,s,0,repeat(5,i=>g(0,0,1,i*72,oval(0,-6,4.4,6,c)))+dot(0,0,4.4,'#ffaf24'));
  }
  function apple(x,y,s=1,r=0) {
    return g(x,y,s,r,path('M0 -17C-32 -35 -32 17 -8 24L1 22C25 30 37 -34 0 -17Z',rose,'#ce424b',2)+
      path('M0 -14Q-1 -24 -8 -29','none','#884122',4.5)+leaf(0,-20,.7,-4)+oval(-13,-6,4,7,'#fff0cf',31));
  }
  function orange(x,y,s=1,r=0) {
    return g(x,y,s,r,dot(0,0,24,'#c87724')+dot(0,-1,23,'@orange')+leaf(0,-22,.72,15)+
      oval(-12,-12,7,4,'#fff4c1',-34)+dot(12,8,2.5,'#ff9130')+dot(5,13,2,'#ff9430'));
  }
  function field(ground) {
    return cloud(65,61,.85)+cloud(242,77,1.12)+
      path('M-10 86Q28 57 84 86Q123 46 179 84Q278 34 330 87V215H-10Z','#a6dab1')+
      path('M-10 99Q45 74 104 102Q208 56 330 94V215H-10Z','#8fce76')+
      path('M-5 135Q124 72 325 117V218H-5Z',ground)+
      repeat(14,i=>oval(7+i*24,122+(i*19)%56,5+i%3,2,'#fff8b35e',-10));
  }
  function bushes() {
    return g(0,206,1,0,repeat(7,i=>oval(i*10,-4,10,18+i%3*9,i%2?'@jade':'@lime',i*12-40)))+
      g(264,207,1,0,repeat(7,i=>oval(i*10,-2,11,19+i%3*7,i%2?'@jade':'@lime',i*15-32)))+
      flower(34,193,.8)+flower(11,182,.5,'#ffdb5a')+flower(303,193,.85,'#ffa9ae')+flower(282,200,.46);
  }
  function cannon(x,y,s,r) {
    return g(x,y,s,0,shadow(0,26,39)+box(-26,-1,52,28,10,'#405268')+box(-32,11,64,13,6,'@caramel')+
      g(0,0,1,r,box(-22,-19,62,38,14,'#2e697b')+box(-19,-18,56,33,13,'@jade')+
        box(-7,-13,30,5,3,'#ddffbd')+box(24,-24,19,48,6,gold)+
        oval(41,0,12,24,'#ffd46a')+oval(42,0,8,17,'#8c4f36')+oval(44,-1,6,14,'#453346'))+
      dot(-13,9,19,'#83442c')+dot(-13,8,16,gold)+dot(-13,8,9,'#b96e2f')+dot(-13,7,5,'#fff4a6'));
  }
  function picnic() {
    return field('@grass')+dot(51,31,20,'#ffef9a')+cloud(15,42,.7)+
      path('M41 148L214 131L295 185L65 219L15 173Z','#fff6dc')+
      '<g opacity=".64">'+repeat(7,i=>path('M'+(31+i*29)+' '+(156-i*3)+'l13 -1 63 62 -14 1Z','#ff877b'))+
      repeat(3,i=>path('M'+(31+i*8)+' '+(155+i*19)+'l201 -21 11 8 -208 24Z','#ff877b'))+'</g>'+
      shadow(166,178,74,12)+pet('yier-seated-open',151,102,159,-4)+
      cannon(249,151,1.14,-39)+
      g(66,161,1,-10,
        path('M-27 -2C-39 -78 32 -78 28 -2','none','#b46a2a',9)+
        path('M-27 -2C-39 -78 32 -78 28 -2','none','#ffce74',4)+
        apple(-9,-18,.77,12)+orange(15,-11,.75,25)+
        path('M-40 -6L-32 24Q-32 30 -22 30H22Q30 30 32 24L40 -6Z','@caramel','#9a592f',2.4)+
        repeat(6,i=>box(-27+10*i,0,5,26,3,'#ffe49c91'))+
        box(-43,-11,86,12,6,gold)+path('M-22 -10H-1L-2 13L-13 9L-22 13Z','#ff656b','#fff5d6',2))+
      bushes()+glints([[84,40,8],[222,27,6],[308,85,9,'#fff695'],[39,94,5]]);
  }
  function orchard() {
    function tree(x,y,s) {
      return g(x,y,s,0,box(-12,4,24,96,10,'@caramel')+path('M0 51L-27 26M1 59L28 21','none','#b76e38',11)+
        dot(-29,4,34,'@jade')+dot(30,2,37,'@jade')+dot(-3,-34,52,lime)+dot(4,6,36,'@jade')+
        apple(-29,12,.62,17)+apple(23,-27,.61,-12)+orange(24,19,.5,7)+leaf(-12,-6,.42,8));
    }
    return field('@grass')+path('M145 100Q226 125 87 173L69 211H229L269 188Q177 149 202 107Z','#ffe3a0')+
      tree(33,40,1.08)+tree(293,47,1.13)+
      box(-3,126,326,11,3,'#dfa054')+repeat(12,i=>box(-6+i*30,109+i%3*4,15,43,6,'@cream'))+
      shadow(159,182,71)+pet('bubu-standing-open',163,103,164,4)+
      g(236,152,1.03,14,path('M0 -44Q14 -34 42 -36Q45 18 0 40Q-43 20 -42 -36Q-12 -34 0 -44Z',gold,'#914929',3)+
        path('M0 -34Q16 -26 33 -27Q34 10 0 31Q-31 12 -33 -27Q-14 -25 0 -34Z','@jade','#fff3aa',2)+star(0,-5,.75,-9))+
      apple(63,155,1.27,-17)+apple(95,175,.9,8)+leaf(53,178,1.4,159)+bushes()+
      glints([[93,56,8],[264,108,6],[172,17,6],[132,162,6]]);
  }
  function meadow() {
    return repeat(26,i=>dot((13+i*67)%320,(16+i*43)%160,i%3+.8,'#fffbceb0'))+
      path('M-6 152Q80 74 183 138Q237 92 333 113V210H-6Z','#8178cf')+
      path('M-5 160Q168 123 325 153V211H-5Z','@grass')+
      repeat(34,i=>g(7+i*10,206,1+(i%4)*.35,i%2?-10:17,path('M-5 0Q-3 -13 -10 -21Q4 -18 5 0Z',i%2?'@jade':'@lime')))+
      path('M-33 129C26 14 127 3 177 16Q83 19 14 130Z','#ffe9a9aa')+
      star(27,84,.73,-12)+star(74,41,.38,13)+
      shadow(149,166,70)+pet('yier-jump-open',147,94,152,-12)+
      g(215,122,1,31,box(-6,-60,12,91,5,'@caramel')+box(-3,-44,4,69,2,'#ffe396')+
        star(0,-59,1.62,-33)+dot(-8,-60,3.5,'#9b492d')+dot(8,-60,3.5,'#9b492d'))+
      path('M-4 144C36 200 277 142 330 57C323 134 141 198 37 175Q12 167 -4 144Z','@gold')+
      path('M11 151C74 190 279 130 314 72','none','#fff8cd',4)+
      star(72,169,1.04,10)+star(273,161,.69,16)+glints([[45,25,7],[190,21,7],[224,42,8],[296,94,9],[233,174,9],[17,133,7],[165,183,5]]);
  }
  function blend() {
    const melon=g(166,143,1,-8,
      path('M-90 -8C-80 85 78 85 90 -8Z','@jade','#328f65',2.5)+
      path('M-83 -7C-71 75 71 75 83 -7Z','#fff7ca')+
      path('M-76 -8C-68 64 68 64 76 -8Z',rose,'#ff9390',2)+
      repeat(7,i=>oval(-55+i*18,3+(3-Math.abs(3-i))*6,2.6,5,'#753534',36-i*12)));
    return repeat(17,i=>g(151,116,1,i*360/17,path('M0 0L-15 -210H14Z','#ffffff2c')))+
      path('M-5 72Q31 119 51 113Q-6 23 54 98Q134 168 252 104Q335 -2 276 106L332 61V208H-5Z','#fefbe1ae')+
      orange(68,49,.95,-11)+apple(255,61,.82,16)+
      pet('bubu-jump-open',150,92,157,-4)+
      dot(9,197,48,'@lime')+dot(300,197,53,'@lime')+
      leaf(75,184,1.8,205)+leaf(230,164,1.5,-30)+
      apple(44,153,1.58,-17)+orange(269,154,1.83,22)+melon+
      g(85,182,.75,0,dot(0,0,25,grape)+dot(-10,-11,6,'#fff4fc')+dot(14,10,3,'#a15ec4'))+
      glints([[23,81,7],[101,15,6],[224,93,9],[295,102,7],[228,183,6],[23,22,5]]);
  }
  function sweet(x,y,s,r,color) {
    return g(x,y,s,r,path('M-8 0L-31 -15V14L-9 4H8L31 14V-15L9 0Z',color,'#fff8ee',2.4)+
      box(-18,-14,36,28,13,color)+path('M-9 11L-1 -12M2 12L10 -10','none','#fff4d9',6));
  }
  function candy() {
    function pop(x,y,s,r,c) {
      return g(x,y,s,r,box(-5,0,10,121,5,'#f8c089')+box(-3,0,6,121,3,'#fff3df')+dot(0,0,34,c)+
        path('M1 1C-10 4 -6 -13 5 -9C20 -4 11 17 -4 13C-25 8 -20 -21 3 -21C26 -21 36 11 9 26Q-7 32 -20 19','none','#fff5db',7)+
        oval(-17,-18,9,4,'#fff',-31));
    }
    return repeat(10,i=>g(5+i*42,0,1,24,box(-10,-158,20,429,5,'#fff7e936')))+
      cloud(77,158,2.65,'#ffeded')+cloud(270,158,2.2,'#fff4df')+box(-10,153,340,68,0,'@pink')+
      pop(35,80,1.06,-16,grape)+pop(274,97,.9,17,blue)+
      shadow(155,176,96)+pet('kiss',151,97,157,0)+
      sweet(65,165,1.31,29,blue)+sweet(238,177,1.21,-19,gold)+
      sweet(91,24,.58,-18,gold)+sweet(272,140,.59,13,rose)+dot(138,188,12,grape)+dot(172,181,9,'@jade')+
      glints([[20,25,8],[109,161,6],[256,36,9],[303,162,6],[193,188,6]]);
  }
  function dash() {
    return ['#ff887d','#ffc75c','#fff483','#79edb8','#70bdf7','#cfa5fa'].map((c,i)=>
      path('M-30 167Q135 '+(-144+i*21)+' 321 128','none',c,13)).join('')+
      cloud(42,86,1.24)+cloud(278,93,1.42)+cloud(113,179,2.25,'#99c6f7')+
      cloud(118,172,2.32)+cloud(19,207,1.8)+cloud(273,190,2.16)+
      path('M0 133L78 120M11 147L68 139M176 57L208 51','none','#fff',4)+
      star(248,112,.82,12)+star(289,84,.51,-16)+star(214,151,.56,-18)+
      shadow(130,177,54,6)+pet('yier-jump-open',125,87,155,12)+
      cloud(0,213,1.94,'#deefff')+cloud(292,219,1.94,'#deefff')+
      glints([[36,65,7],[218,25,9],[264,148,9],[182,177,6],[71,169,6]]);
  }
  function orb(x,y,r,c) {
    return g(x,y,r/24,0,dot(0,0,25,'#fff8ffba')+dot(0,0,23.4,c)+
      path('M-18 6Q-2 20 16 5Q12 21 -2 19Q-16 18 -18 6','#ffffff59')+
      oval(-10,-11,8,4.5,'#fff',-39)+dot(0,-16,2,'#fff'));
  }
  function bubble() {
    return repeat(26,i=>dot((i*73+17)%320,(i*29+6)%202,1+i%4,'#fff7ff6b'))+
      repeat(9,i=>orb(i*42-7,4+i%2*4,20,[gold,rose,blue,grape][i%4]))+
      orb(21,44,21,rose)+orb(61,42,19,rose)+orb(268,48,21,lime)+orb(309,49,20,grape)+
      orb(288,85,20,lime)+orb(18,88,20,gold)+
      cloud(266,205,2.5,'#d5e4ff')+cloud(47,216,2.2,'#ffe3f1')+
      pet('bubu-seated-open',133,113,157,-8)+
      path('M207 161L277 93','none','#ffffff80',2)+dot(248,120,5,'#fff')+dot(261,108,3.6,'#fff')+
      g(206,168,1,42,box(-29,-26,58,47,12,'@grape')+box(-33,-35,66,17,8,'@gold')+
        oval(0,-32,33,10,'#ffe698')+oval(0,-33,26,7,'#ad7b59')+orb(0,-51,24,lime))+
      box(166,183,80,18,9,'@gold')+star(202,177,.61,-6)+
      orb(39,164,27,blue)+orb(79,186,16,grape)+orb(297,176,30,rose)+
      glints([[55,86,8],[201,64,8],[271,144,6],[120,27,6]]);
  }
  function cafe() {
    return box(17,0,286,149,12,'#cf8853')+box(22,0,276,144,9,'@window')+
      cloud(72,73,1.1)+cloud(231,63,.94)+box(58,0,8,145,3,'#fff0c5')+box(256,0,8,145,3,'#fff0c5')+
      box(23,76,275,8,2,'#fff0c5')+box(-5,137,330,78,0,'@table')+
      repeat(6,i=>box(-5,143+i*13,330,3,1,'#ffffff35'))+
      repeat(10,i=>box(-20+i*36,-23,37,56,17,i%2?'@cream':'@rose'));
  }
  function pair() {
    function card(x,y,r,face) {
      return g(x,y,1,r,box(-33,-40,66,89,8,'#a46761')+box(-33,-44,66,89,8,'#fff6eb')+
        box(-29,-40,58,81,6,face?'@pink':grape)+
        (face?dot(0,0,22,'#ac5936')+dot(0,-2,22,gold)+dot(0,-4,21,rose)+
          dot(0,-2,9,'#aa583d')+dot(0,0,7,'#ffd8e3')+
          repeat(8,i=>g(0,-4,1,i*45,oval(0,-15,4.2,1.65,i%2?'#fff7e3':'#ffde6d',25)))+
          dot(-21,-31,3,'#fff')+dot(21,31,3,'#fff'):star(0,0,.74,9)));
    }
    return cafe()+shadow(151,171,105,10)+pet('rest',155,102,139,0)+
      card(263,128,25,false)+card(245,155,10,true)+card(59,149,-16,true)+
      sweet(141,184,.78,11,lime)+sweet(181,185,.57,-20,rose)+
      glints([[24,87,7],[160,50,7],[292,78,9],[113,169,5]]);
  }
  function snake() {
    const trail=[[40,64,10],[23,88,14],[32,119,17],[55,146,19],[88,160,22],[128,165,23],[166,174,24],[208,166,26]];
    return field('@grass')+leaf(3,34,1.65,18)+leaf(44,-6,1.4,121)+leaf(311,90,1.8,197)+
      apple(252,56,.89,18)+apple(36,178,.86,-27)+
      shadow(156,188,127,10)+pet('back',146,88,162,-7)+
      trail.map(([x,y,r],i)=>g(x,y,r/22,0,dot(0,0,23,'#238f69')+dot(0,-1,22,i%2?lime:'@jade')+
        oval(-5,-12,8,4,'#fffbc5aa',-23))).join('')+
      g(244,134,1,-18,oval(0,0,42,39,'#22895d')+oval(0,-2,40,37,lime)+
        oval(0,16,31,18,'#fffac7')+oval(-14,-4,4,6,'#472e2b')+oval(14,-4,4,6,'#472e2b')+
        oval(-24,6,6,4,'#ff9d8c')+oval(24,6,6,4,'#ff9d8c')+
        path('M-7 6Q0 14 7 6','none','#633b31',3)+
        path('M1 11L2 24M2 24L-2 28M2 24L7 28','none','#f36e84',4))+
      bushes()+glints([[75,52,8],[218,26,6],[56,104,5],[292,121,7],[204,188,7]]);
  }
  function stack() {
    const pancake=(x,y,a)=>g(x,y,1,a,oval(0,0,64,19,'#bb632d')+box(-64,-11,128,20,9,'@orange')+
      oval(0,-9,64,18,'#ffde85')+oval(0,-10,59,15,'@caramel')+
      path('M-53 -2Q-33 6 -15 5','none','#fff3b1',3));
    return repeat(9,i=>box(i*42,-5,21,180,0,'#fff4be56'))+
      box(0,147,320,60,0,'#f9957c')+repeat(9,i=>box(i*42,147,20,68,0,'#fff7cf70'))+
      repeat(3,i=>box(0,i*26+143,320,13,0,'#fff7cf70'))+
      shadow(94,184,65)+pet('yier-standing-open',99,108,158,-5)+
      g(80,32,.85,-9,box(-38,-8,76,28,7,'@cream')+dot(-29,-7,15,'#fff')+dot(0,-13,21,'#fff')+dot(29,-7,16,'#fff')+
        box(-37,11,74,6,3,'#ff9791'))+
      oval(226,181,87,21,'#428fbc')+oval(226,177,87,20,'@blue')+oval(226,175,79,16,'#fff8ea')+
      pancake(224,160,1)+pancake(228,137,-2)+pancake(219,115,2)+pancake(224,93,-3)+
      path('M176 84Q215 63 276 80Q279 88 263 92V122Q257 134 251 122V97Q234 91 221 96V108Q214 116 209 108V96Q176 92 176 84Z','#bb5928')+
      g(211,78,1,6,box(-17,-9,34,17,4,'#ffc347')+box(-17,-13,34,14,4,'#fff4ab'))+
      apple(251,66,.55,15)+pancake(191,32,12)+
      glints([[32,87,8],[288,130,8],[160,61,8],[144,142,6],[287,74,6]]);
  }
  const scenes={
    picnic:[picnic,['#73d2ff','#d7f9ff','#fcffdc'],['#d1f476','#90d65a']],
    orchard:[orchard,['#ffe67f','#fff2c0'],['#daee6f','#88c73a']],
    meadow:[meadow,['#6260ca','#8f88ef','#ffc7aa'],['#67daba','#219ea3']],
    blend:[blend,['#41d8cd','#aaffca','#ffeca3']],
    candy:[candy,['#fe8faa','#ffcada','#fff1cf']],
    dash:[dash,['#4abeff','#9ee6ff','#fff9dc']],
    bubble:[bubble,['#8578e0','#70c9f7','#ebd1ff']],
    pair:[pair,['#ffa789','#ffe6ae']],
    snake:[snake,['#6ce0c1','#d3ffb3'],['#e5f68a','#9cda58']],
    stack:[stack,['#ffd262','#ffdf97','#ffae77']]
  };
  let serial=0;
  window.coverArt = id => {
    if(!Object.prototype.hasOwnProperty.call(scenes,id))return '';
    const [render,sky,grass]=scenes[id];
    const colors={sky,...palettes,window:['#94e9ff','#fff9e6'],table:['#ffce80','#f69b57']};
    if(grass)colors.grass=grass;
    const art=box(0,0,320,206,0,'@sky')+render();
    const used=Object.fromEntries(Object.entries(colors).filter(([key])=>art.includes('#cv-'+key+')')));
    // Each rendering gets its own paint servers, including duplicate cards in favorites.
    const prefix='cv-'+id+'-'+(++serial)+'-';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 206" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">'+
      ('<defs>'+defs(used)+'</defs>'+art).replace(/cv-/g,prefix)+'</svg>';
  };
})();
