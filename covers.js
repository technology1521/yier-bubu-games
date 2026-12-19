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
      shadow(166,178,74,12)+pet('roles/carrot',151,102,159,-4)+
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
      shadow(159,182,71)+pet('roles/grape',163,103,164,4)+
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
      shadow(149,166,70)+pet('roles/star',147,94,152,-12)+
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
      pet('roles/berry',147,94,165,-4)+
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
      shadow(155,176,96)+pet('roles/candy',111,101,157,-10)+pet('roles/choco',201,106,146,8)+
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
      shadow(130,177,54,6)+pet('roles/fly',125,87,155,12)+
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
      pet('roles/sail',133,113,157,-8)+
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
    return cafe()+shadow(151,171,105,10)+pet('roles/cake',114,102,151,-7)+pet('roles/pudding',205,99,151,6)+
      card(263,128,25,false)+card(245,155,10,true)+card(59,149,-16,true)+
      sweet(141,184,.78,11,lime)+sweet(181,185,.57,-20,rose)+
      glints([[24,87,7],[160,50,7],[292,78,9],[113,169,5]]);
  }
  function snake() {
    const trail=[[40,64,10],[23,88,14],[32,119,17],[55,146,19],[88,160,22],[128,165,23],[166,174,24],[208,166,26]];
    return field('@grass')+leaf(3,34,1.65,18)+leaf(44,-6,1.4,121)+leaf(311,90,1.8,197)+
      apple(252,56,.89,18)+apple(36,178,.86,-27)+
      shadow(156,188,127,10)+pet('roles/bamboo',145,90,166,-6)+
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
      shadow(94,184,65)+pet('roles/chef',99,108,158,-5)+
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
  // Distinct scenery and foreground props for the second collection.
  const collection = {
    brick:['#ffbf57','#ffefb2'], hoop:['#5bc9ee','#ffa976'], glide:['#67c4ff','#f9f6c9'],
    rail:['#774896','#e6b7ff'], orbit:['#263d92','#995dd7'], fish:['#45e1f3','#006bbb'],
    whack:['#86ebcc','#fff7ae'], tiles:['#2ec7b9','#d0f9ff'], push:['#ffa584','#ffdfac'],
    pipes:['#83daff','#c5feaa'], blocks:['#7d78e7','#f5ccfa'], slide:['#f887af','#fff5be'],
    lights:['#334293','#c477ba'], link:['#ff80af','#ffecc4'], chess:['#8adbaf','#dbf786'],
    mine:['#60cdff','#fff8ba'], farm:['#7bd5f7','#fff7bc'], sushi:['#f97968','#ffc89d'],
    beat:['#744ddd','#ed82e1'], arch:['#78c7fd','#f7ffb7'],
    sling:['#72c9ff','#fff1ad'], love:['#9b8bf0','#ffd1dc'],
    xiangqi:['#f49865','#ffe9b1'], maze:['#85dcff','#e4ffc3'],echo:['#6845bc','#ffc2da'],
    odd:['#fbb261','#fdedb8'],paint:['#86e8eb','#ffd4df'],dots:['#5863cc','#d0a3f5'],
    shadow:['#5356a6','#f2aecc'],count:['#5dcfbe','#fff8b0'],math:['#81c8fd','#c5f2f1'],
    clock:['#ff94ae','#fff7b2'],sort:['#aadd79','#fff2b6'],pattern:['#ffadce','#ffffc4'],balance:['#77ded9','#b5edff']
  };
  function newCover(id,idx) {
    let back='',front='';
    const line=(d,c,w)=>path(d,'none',c,w);
    const tile=(x,y,r,c)=>g(x,y,1,r,box(-22,-18,44,44,10,'#763e653f')+box(-22,-22,44,44,10,c)+box(-16,-17,31,5,3,'#fff9'));
    const piece=(x,y,r,c)=>g(x,y,.85,r,oval(0,0,38,37,c)+oval(-13,-16,13,7,'#ffffffa8',-34));
    const target=(x,y,r)=>g(x,y,r,-8,repeat(5,i=>dot(0,0,61-12*i,['#fff','#ff5753','#fff','#fb554b','@gold'][i])));
    const ocean=path('M0 90Q36 73 90 93T190 94T320 92V210H0Z','@blue')+repeat(13,i=>oval(19+i*27,107+41*(i%3),18,2,'#fffa'));
    const fieldBg=()=>field('@grass')+bushes();
    const candyRing=(x,y,a)=>g(x,y,.84,a,dot(0,0,43,'@caramel')+dot(0,-5,40,'@pink')+dot(0,-3,14,'#c66452')+dot(0,0,11,'#fff4cc')+repeat(9,i=>g(0,-4,1,i*40,box(1,22,12,5,2,i%2?'#fff':'#f36463'))));
    const wheel=(x,y)=>dot(x,y,17,'#4b3b5f')+dot(x,y,8,'#9cbbd1');
    const night=['orbit','lights','rail','beat'].includes(id);
    if(night)back+=repeat(32,i=>dot((i*49)%320,(i*19)%206,1+i%3,'#fff8'));
    const offset=['hoop','arch','fish','push','pipes','whack','glide','farm'].includes(id);
    const pair=['chess','sushi','link','beat','brick','sling','love'].includes(id);
    let artist=pair
      ? pet('roles/'+id+'-a',111,103,157,-8)+pet('roles/'+id+'-b',209,110,151,8)
      : pet('roles/'+id+(idx%2?'-b':'-a'),offset?122:162,101,173,idx%2?7:-7);
    const glyph=(x,y,val,s=30,col='#533631')=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" text-anchor="middle" font-weight="900" fill="'+col+'" stroke="none">'+val+'</text>';
    const token=(x,y,v,tint)=>dot(x,y+4,36,'#965328')+dot(x,y,36,'@caramel')+dot(x,y-1,31,'@cream')+glyph(x,y+11,v,36,tint);
    const toys=['@pink','@blue','@lime','@gold','@grape'];
    const note=(x,y,s)=>g(x,y,s,-16,oval(0,0,13,9,'#fff')+box(7,-42,6,42,3,'#fff')+path('M8 -40L36 -31V-19L9 -29Z','#fff'));
    switch(id){
      case 'xiangqi':
        back=box(0,24,320,156,0,'#ffd192')+repeat(9,i=>line('M'+(i*37+12)+' 25v154','#b76c40',2))+
          repeat(5,i=>line('M0 '+(25+38*i)+'H320','#b76c40',2))+line('M120 24L198 101M198 24L120 101','#b76c40',2);
        artist=pet('roles/xiangqi-a',108,99,176,-7)+pet('roles/xiangqi-b',214,98,167,8);
        front=token(55,152,'帅','#bd3a2b')+token(267,151,'将','#273853');break;
      case 'maze':
        back=fieldBg()+line('M12 47H144V100H249V40H304V164H175V195M56 37V145H117V112','#488c55',25)+
          line('M12 42H144V95H249V35H304V159H175V190M56 32V140H117V107','#b2ed6a',18);
        front=star(241,161,1.2,20)+repeat(5,i=>dot(36+i*31,173+Math.sin(i)*9,4,'#fff'));break;
      case 'echo':
        back=repeat(4,i=>line('M0 '+(51+21*i)+'q70 40 143 0t180 12','#ffd4ed88',3))+note(40,108,.85)+note(266,65,.8);
        front=repeat(4,i=>g(64+i*64,175+(i%2?5:-4),1,i*6-8,box(-25,-10,50,32,7,toys[i])+oval(0,-9,25,10,'@cream')));break;
      case 'odd':
        back=repeat(15,i=>star((i%5)*67+25,Math.floor(i/5)*66+35,.77,10,i===13?'@rose':'@gold'));
        front=line('M236 136l45 48','#64352b',19)+line('M236 136l45 48','#f6b665',9)+dot(228,118,46,'#64423d')+dot(228,118,40,'#b4ecfa')+star(228,117,1.1,12,'@rose');break;
      case 'paint':
        back=repeat(6,i=>line('M-10 '+(14+27*i)+'Q135 '+(120+27*i)+' 340 '+(5+27*i),['#ff7868','#ffd95a','#a6e873','#63dbdc','#9d91f4','#ffa6d6'][i],21));
        front=oval(233,159,66,34,'@cream',-10)+repeat(5,i=>dot(188+i*23,161+Math.sin(i)*13,11,toys[i]));break;
      case 'dots':
        back=repeat(22,i=>dot(13+(i*37)%293,10+(i*53)%182,2+i%3,'#fff9'));
        front=line('M20 116L64 154L184 182L267 117L292 55','#fff',4)+[[20,116],[64,154],[184,182],[267,117],[292,55]].map(([x,y],i)=>dot(x,y,16,'@cream')+glyph(x,y+7,i+1,21)).join('');break;
      case 'shadow':
        artist=pet('roles/shadow-a',101,103,165,-9);
        back=dot(238,103,77,'#ffe2ae')+dot(238,103,68,'#fff4d5');
        front=dot(202,67,18,'#4a3e68')+dot(271,67,18,'#4a3e68')+box(186,57,103,86,38,'#4a3e68')+glyph(237,118,'?',49,'white')+star(164,168,.88);break;
      case 'count':
        back=fieldBg()+cloud(132,48,1.8);
        front=repeat(3,i=>g(38+119*i,151+Math.sin(i*3)*14,.86,i*11-12,apple(0,0,.7,4)+glyph(0,12,i+1,33,'white')));break;
      case 'math':
        back=box(17,20,286,167,14,'@caramel')+box(25,28,270,151,9,'#448377')+glyph(244,80,'2+3',41,'#fffbe1')+glyph(249,120,'= ?',33,'#ffec71');
        artist=pet('roles/math-a',114,103,165,-9);
        front=box(210,170,68,8,4,'white')+star(41,156,.8);break;
      case 'clock':
        back=cloud(52,110)+cloud(179,147,1.4);
        artist=pet('roles/clock-b',110,104,173,-8);
        front=dot(234,114,63,'@caramel')+dot(234,112,56,'@cream')+
          repeat(12,i=>g(234,112,1,i*30,box(-2,-51,4,8,2,'#9e6052')))+line('M234 72V112L263 126','#65443c',8)+dot(234,112,8,'@rose');break;
      case 'sort':
        back=box(0,143,320,63,0,'@table')+repeat(6,i=>tile(21+56*i,58+Math.sin(i)*17,8*i,toys[i%4]));
        front=repeat(3,i=>box(26+95*i,148,81,51,8,toys[i])+box(21+95*i,144,91,12,5,'@cream')+star(67+95*i,175,.55));break;
      case 'pattern':
        back=repeat(8,i=>box(46*i-30,0,23,206,0,'#fff5'));
        front=repeat(6,i=>i===5?tile(280,160,5,'@cream')+glyph(280,171,'?',30):i%2?dot(34+49*i,165,19,'@blue'):star(34+49*i,165,.85,-12,'@rose'));break;
      case 'balance':
        back=fieldBg()+cloud(254,41);
        artist=pet('roles/balance-a',92,103,156,-12)+pet('roles/balance-b',225,103,155,12);
        front=path('M125 198L160 118L195 198Z','@caramel','#8b5032',3)+line('M48 104L272 128','#76513e',9)+dot(160,116,11,'@gold')+
          repeat(2,i=>g(49+i*222,158+i*22,1,0,line('M-38 0L0 -54L38 0','#673f31',3)+path('M-39 0Q0 49 39 0Z','@gold','#865639',3)+apple(0,-14,.39,6)));break;
      case 'brick':
        back+=repeat(21,i=>box(i%7*47-2,8+Math.floor(i/7)*25,44,22,5,['@orange','@gold','@cream'][i%3]));
        front=box(64,170,188,20,10,'@caramel')+box(64,164,188,19,9,'@jade')+piece(274,131,-5,'@gold')+star(38,111,.73);break;
      case 'hoop':
        back+=cloud(80,50)+box(0,151,320,55,0,'@caramel')+box(236,62,12,113,5,'#428ab0')+box(186,27,116,88,9,'#fdfdf4')+box(216,64,56,44,2,'#ed6654')+box(221,69,46,39,3,'#fdfdf4');
        front=repeat(5,i=>line('M'+(196+i*21)+' 97l'+(22-i*11)+' 48','#fff',4))+box(187,91,103,10,5,'#ef4837')+g(211,157,1,-24,piece(0,0,0,'@orange')+line('M-29 0h58M0-29v58M-21-21Q-2 0-21 21M21-21Q2 0 21 21','#a5411e',3));break;
      case 'glide':
        back+=fieldBg()+path('M218 69H253L269 189H199Z','@cream')+g(236,75,1,22,repeat(4,i=>g(0,0,1,i*90,path('M-5 0L-15-60H14L6 0Z',i%2?'@rose':'#fff')))+dot(0,0,13,'@gold'));
        front=cloud(26,187,.94)+cloud(283,184,1.3)+star(184,31,.55);break;
      case 'rail':
        back+=repeat(7,i=>box(-9+i*56,21+i%2*31,33,200,14,'#603f807d'))+line('M0 204L114 97H187L325 205','#cb7940',12);
        front=path('M71 118H245L223 180H95Z','@caramel')+box(63,118,189,14,6,'@gold')+wheel(107,178)+wheel(210,178)+star(158,145,.84)+repeat(2,i=>g(i?276:39,119+i*22,.75,i?15:-16,path('M-39-6L-24-30H24L39-6 0 33Z','@blue','#fff',3)+line('M-37-6H37M-15-6L0 31 16-6','#fff',2)));break;
      case 'orbit':
        back+=dot(45,59,31,'@pink')+g(256,112,1,-25,dot(0,0,47,'@orange')+oval(0,0,67,15,'none')+path('M-66 0C-59 19 61 19 66 0','none','#fff5a0',7));
        front=oval(145,211,135,44,'@blue')+star(247,50,.71)+star(53,129,.6);break;
      case 'fish':
        back+=repeat(14,i=>dot(12+(i*67)%320,21+(i*39)%190,3+i%7,'#fff7'))+path('M0 190Q158 153 320 177V211H0Z','@gold');
        front=line('M165 135Q187 17 247 43V118','#695134',4)+g(241,129,1,-13,path('M37 0L66-26V23Z','@orange')+oval(0,0,43,28,'@orange')+dot(-20,-6,5,'#553336')+path('M-4-6L13-16V7Z','#fff093'))+bushes();break;
      case 'whack':
        back+=fieldBg()+oval(115,166,82,21,'#6e432f');
        front=oval(117,193,86,22,'@lime')+g(245,97,1,35,box(-9,-22,19,112,7,'@caramel')+box(-52,-43,102,53,12,'@orange')+box(-44,-45,13,58,4,'@cream')+box(25,-45,13,58,4,'@cream'))+star(200,150,.58);break;
      case 'tiles':case 'blocks':
        back+=repeat(28,i=>box(2+i%7*46,8+Math.floor(i/7)*48,41,42,7,'#ffffff4a'));
        front=repeat(6,i=>tile(i<3?31+17*(i%2):274+19*(i%2),60+53*(i%3),i*9-19,['@rose','@gold','@blue','@lime'][i%4]));
        if(id==='tiles')front+=star(91,163,.97);else front+=tile(91,168,0,'@blue')+tile(138,168,0,'@blue')+tile(91,120,0,'@blue');break;
      case 'push':
        back+=repeat(9,i=>box(i*42,-5,21,201,0,'#fff6'))+box(0,158,332,64,0,'@caramel');
        front=repeat(3,i=>g([196,263,230][i],i===2?90:156,.9,0,box(-35,-35,70,70,5,'@caramel')+box(-31,-31,62,60,3,'@orange')+box(-10,-31,20,35,2,'#fff4a8')+box(0,11,21,11,1,'#fff')));break;
      case 'pipes':
        back+=fieldBg()+line('M345 72H246V130','#3a9a7d',38)+line('M345 72H246V130','#84e7b8',25);
        front=box(217,116,58,21,8,'@jade')+path('M243 144Q212 182 243 188Q272 184 243 144','@blue','#fff',3)+flower(42,154,2.4,'#ffc3dc');break;
      case 'slide':case 'link':
        back+=repeat(10,i=>box(i*38,-2,18,212,0,'#fff3'));
        front=id==='slide'?g(55,96,1,-27,box(-10,-44,19,134,6,'@caramel')+oval(0,-51,20,31,'@blue'))+g(259,142,1,-20,oval(0,0,51,37,'@cream')+dot(-22,11,8,'#8b543d')+repeat(4,i=>dot(-25+i*17,-12,8,['@rose','@blue','@jade','@grape'][i])))
        :candyRing(42,142,12)+candyRing(268,164,-16)+star(164,35,.56);break;
      case 'lights':
        back+=line('M-12 2Q150 78 331-4','#72375a',4)+repeat(5,i=>g(i*77,37+13*Math.sin(i),1,0,box(-3,12,6,27,2,'@gold')+oval(0,0,20,24,'@rose')+box(-11,-23,22,6,1,'@gold')));
        front=repeat(6,i=>star(i<3?35+18*(i%2):261+22*(i%2),92+i%3*44,.35+i%2*.2));break;
      case 'chess':
        back+=fieldBg()+box(12,18,297,163,8,'@cream')+repeat(12,i=>line('M'+(21+i*25)+' 23v157','#b5783788',2))+repeat(7,i=>line('M15 '+(26+i*24)+'h292','#b5783788',2));
          front=repeat(5,i=>g(i*64+31,180-i%2*15,1,0,piece(0,0,0,i%2?'@cream':'#434053')+
            '<svg x="-26" y="-22" width="52" height="45" viewBox="0 0 180 154" overflow="hidden"><image width="180" height="224" href="art/'+(i%2?'bubu':'yier')+'-standing-open.webp"/></svg>'));break;
      case 'mine':
        back+=cloud(40,42)+ocean+path('M-4 148Q75 115 124 152T330 122V215H-4Z','@cream');
        front=star(44,154,1.14,-22,'@orange')+g(254,179,1,5,repeat(7,i=>g(0,0,1,i*22-66,oval(0,-30,16,37,'@pink')))+dot(0,-20,14,'#fff'));break;
      case 'farm':
        back+=fieldBg()+box(195,76,86,77,6,'#e76d43')+path('M176 80L241 32 302 80Z','@caramel')+box(219,100,34,53,2,'@cream');
        front=repeat(3,i=>oval(217+i*24,158,23,34,'@orange'))+leaf(240,132,1.13)+bushes();break;
      case 'sushi':
        back+=repeat(9,i=>box(i*38,-8,37,62,14,i%2?'@cream':'@rose'))+box(0,126,324,85,1,'@caramel');
        front=oval(149,177,149,23,'@cream')+repeat(3,i=>g(79+i*72,170,.95,i*9-15,box(-29,-11,58,27,11,'#fff')+box(-34,-20,68,21,7,i===1?'@gold':'@orange')+box(-10,-20,20,36,2,'#324046')));break;
      case 'beat':
        back+=repeat(22,i=>box(i*15,145+35*Math.sin(i),12,112,5,i%2?'@blue':'@pink'));
        front=repeat(3,i=>g([44,161,271][i],i===1?52:155,.9,14,oval(-7,0,16,11,'@gold')+box(2,-38,7,39,3,'@gold')+box(2,-42,29,9,4,'@gold')));break;
      case 'sling':
        back+=fieldBg()+line('M45 179L68 80M45 179L20 91','#854a2d',11)+line('M23 94Q45 108 65 85','#5b3830',4)+
          repeat(6,i=>dot(96+i*26,78-i*9,3,'#fff9'))+
          box(242,126,10,48,2,'@caramel')+box(282,126,10,48,2,'@caramel')+box(232,112,70,15,3,'@rose')+
          box(245,83,10,29,2,'#a9b6bd')+box(279,83,10,29,2,'#a9b6bd')+box(235,69,64,15,3,'@gold')+
          dot(267,100,14,'@grape','#fff',2)+box(197,106,12,68,3,'@gold')+star(203,99,.5);
        front=dot(82,70,13,'@rose','#fff',2)+star(172,66,.45)+glints([[218,44,8],[292,93,7]]);break;
      case 'love':
        back+=cloud(55,40,.8)+cloud(250,64,1.05)+box(0,166,320,42,0,'@caramel')+box(0,160,320,12,0,'@jade')+
          box(18,116,94,15,4,'@cream')+box(204,128,92,15,4,'@cream')+
          repeat(4,i=>g(139+i*22,94,1,0,dot(0,0,8,'@gold')+dot(-2,-2,3,'#fff8')));
        front=box(274,71,5,90,2,'#754633')+path('M279 73Q302 66 306 83Q292 91 279 86Z','@rose','#fff',2)+
          repeat(3,i=>g(224+i*22,160,1,0,path('M-9 0L0-18 9 0Z','@grape','#fff',1.5)))+
          box(122,133,24,24,4,'@gold')+star(134,145,.42)+glints([[37,79,7],[189,40,8]]);break;
      case 'arch':
        back+=fieldBg()+line('M202 180L245 52 294 184','#864425',10)+target(248,102,.95);
        front=line('M157 150L248 101','#694127',6)+path('M157 150L138 150 164 133 183 138 173 152 143 165Z','@rose');break;
    }
    return back+shadow(offset?122:156,181,71)+artist+front+glints([[29,37,9],[192,25,8],[303,97,8],[96,175,6],[233,157,10]]);
  }
  Object.entries(collection).forEach(([id,sky],i)=>{scenes[id]=[()=>newCover(id,i),sky,['#dfff77','#7ace5c']]});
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
