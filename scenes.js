// Layered landscapes for featured games.
window.parkScene=(id,phone)=>{
  const night=id==='meadow',fruit=id==='blend',board=id==='xiangqi',maze=id==='maze';
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const use=(name,x,y,s=1,r=0)=>'<use href="#hero-'+name+'" transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"/>';
  const pic=(name,x,y,w,h,angle,delay='')=>'<g transform="rotate('+angle+' '+(x+w/2)+' '+(y+h/2)+')"><image href="art/'+name+'.webp" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" class="float '+delay+'"/></g>';
  const wrap=(name,inner)=>'<g id="hero-'+name+'">'+inner+'</g>';
  const sky=board?['#ffb881','#ffe7a3']:night?['#7588d8','#e0cfff']:fruit?['#ffbe9d','#fff3b3']:['#81dafa','#e7f9ff'];
  const medal=(x,y,symbol,tone)=>'<g transform="translate('+x+' '+y+')"><circle cy="7" r="41" fill="#ad5f32"/><circle r="41" fill="#ffe2a4" stroke="#934c2f" stroke-width="3"/><circle r="33" fill="#fff0c7" stroke="'+tone+'" stroke-width="2"/><text y="16" text-anchor="middle" font-size="46" font-weight="900" fill="'+tone+'" stroke="none">'+symbol+'</text></g>';
  const view=phone?'50 0 680 320':'0 0 1160 320';
  const shift=phone?'translate(-73 48) scale(.73 .735)':'';
  if(id==='starcards'){
    const {cards}=window.StarEngine,{file,colors}=window.StarArt;
    const card=(index,x,y,angle,scale=1)=>{
      const {name,skill,cost,atk,hp}=cards[index];
      return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
        <g class="float ${angle?'later':''}" text-anchor="middle" stroke-width="1.5" font-weight="900">
          <rect x="-51" y="-68" width="102" height="143" rx="10" fill="#041d2ca8"/>
          <rect x="-50" y="-70" width="100" height="140" rx="9" fill="url(#foil)" stroke="#372334"/>
          <rect x="-47" y="-67" width="94" height="134" rx="7" fill="${colors[Math.floor(index/9)]}" stroke="#763b25"/>
          <image href="art/roles/${file(index)}.webp" x="-44" y="-64" width="88" height="88"/>
          <path d="M-46 13Q0 25 46 13V39L0 44L-46 39Z" fill="#fff0ba" stroke="#9f5f28"/>
          <text x="${8*Math.sign(x)}" y="36" font-size="17" fill="#182437">${name}</text>
          <text y="55" font-size="12" fill="#fff3c6">${skill}</text>
          <g stroke="#ffecab" stroke-width="2">
            <path d="M-50-54L-44-66L-34-70L-24-66L-18-54L-34-37Z" fill="#1c63b9"/>
            <path d="M-49-55L-44-65L-34-69L-24-65L-19-55L-34-60Z" fill="#74eeff" stroke="none"/>
            <path d="M-33 35L-28 39L-21 39V46L-17 51L-22 56V63H-28L-33 67L-38 63H-45V56L-49 51L-45 46V39H-38Z" fill="#ffac29"/>
            <path d="M33 66Q10 50 19 40Q26 34 33 41Q40 34 47 40Q56 50 33 66Z" fill="#e43052"/>
          </g>
          <g fill="white" font-family="Georgia,serif" stroke="#242239" stroke-width="3" paint-order="stroke" font-size="21">
            <text x="-34" y="-47">${cost}</text><text x="-33" y="58">${atk}</text><text x="33" y="57">${hp}</text>
          </g>
        </g>
      </g>`;
    };
    return `<svg xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="starSky"><stop offset=".28" stop-color="#fff5cd"/><stop offset=".6" stop-color="#0d847c"/><stop offset="1" stop-color="#083050"/></linearGradient>
        <radialGradient id="aurora" cx=".72" cy=".43" r=".52"><stop stop-color="#d3fff0"/><stop offset=".33" stop-color="#4bf3c592"/><stop offset=".76" stop-color="#10768500"/></radialGradient>
        <linearGradient id="foil" x2=".35" y2="1"><stop stop-color="#fff4c5"/><stop offset=".44" stop-color="#e99a38"/><stop offset=".68" stop-color="#fffbcd"/><stop offset="1" stop-color="#e8a54f"/></linearGradient>
        <radialGradient id="starShadow"><stop stop-color="#021d38c9"/><stop offset="1" stop-color="#021d3800"/></radialGradient>
        ${wrap('glint','<path d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10" fill="#fff6ae" stroke="#fffde3" stroke-width=".75"/>')}
      </defs>
      <rect width="100%" height="100%" fill="url(#starSky)"/>
      <rect width="100%" height="100%" fill="url(#aurora)"/>
      ${repeat(40,i=>`<circle cx="${42+i*37%58}%" cy="${i*71%100}%" r="${i%3+.65}" fill="#ffefb4" opacity=".65"/>`)}
      <svg x="${phone?41:44}%" y="${phone?0:1}%" width="${phone?59:54}%" height="${phone?100:84}%" style="stroke:none" viewBox="-163 -98 326 198" overflow="visible">
        <ellipse cy="105" rx="118" ry="10" fill="url(#starShadow)"/>
        <g fill="none" stroke="#ffeaab87" stroke-width=".75" transform="rotate(-15)">
          <ellipse rx="174" ry="73"/><ellipse rx="181" ry="78" stroke-dasharray=".5 5" stroke-width="1.4"/>
        </g>
        ${card(5,-93,8,-15)+card(21,93,8,15)+card(29,0,-2,0,1.16)}
        ${use('glint',-150,25,1.2)+use('glint',-130,-71,.7)+use('glint',-61,-70,1.1)+use('glint',55,-43,.6)+use('glint',121,-76,1.4)+use('glint',150,21,.88)+use('glint',58,65,1.1)+use('glint',-63,68,.55)}
        ${phone?'':use('glint',-187,-30,1.8)+use('glint',-176,-44,.6)+use('glint',-212,28,.7)+use('glint',191,-5,1.6)+use('glint',182,11,.65)}
      </svg>
    </svg>`;
  }
  if(id==='lords')return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" preserveAspectRatio="none">
    <defs>
      <linearGradient id="warSky" x2="0" y2="1"><stop stop-color="#8cafcc"/><stop offset=".66" stop-color="#ffdda1"/><stop offset="1" stop-color="#df785d"/></linearGradient>
      <linearGradient id="bannerRed" x2=".8" y2="1"><stop stop-color="#e6553f"/><stop offset="1" stop-color="#972d30"/></linearGradient>
    </defs>
    <rect width="1160" height="320" fill="url(#warSky)"/>
    <circle cx="${phone?515:811}" cy="148" r="136" fill="#fff3bd" stroke="#fff3bd80" stroke-width="11"/>
    <path d="M10 110H456Q500 110 491 88Q484 77 466 82H452M906 150H1160M1035 139H1123Q1133 125 1112 125H1065" fill="none" stroke="#fff7e68a" stroke-width="8" stroke-linecap="round"/>
    <path d="M0 271L231 116L331 146L414 100L444 109L475 87L523 151L559 128L690 237L885 150L958 182L1106 83L1160 124V320H0Z" fill="#618299" opacity=".69"/>
    <path d="M0 279L230 130L262 186L419 154L519 228L611 204L850 250L973 185L1054 224L1160 135V320H0Z" fill="#45607b"/>
    <g transform="${shift}">
      ${[0,1].map(i=>`<g transform="translate(${i?1070:562} 29) rotate(${i?14:-14})">
        <path d="M0 9H${i?-100:100}V144L${i?-50:50} 127L0 144Z" fill="url(#bannerRed)" stroke="#ffe38e" stroke-width="4"/>
        <path d="M0 0V237" stroke="#713933" stroke-width="8"/><circle r="9" fill="#ffcd65" stroke="#93432a" stroke-width="3"/>
        <text x="${i?-50:50}" y="92" font-size="53" fill="#ffe1a1" text-anchor="middle" font-weight="900">${i?'蜀':'魏'}</text>
      </g>`).join('')}
      <ellipse cx="820" cy="285" rx="308" ry="32" fill="#263851"/>
      ${pic('roles/lords-00',564,17,254,261,-8)+pic('roles/lords-09',805,24,252,261,7,'later')}
      ${repeat(13,i=>'<path fill="#ffde87" stroke="#fffaef" stroke-width="1.5" transform="translate('+(523+48*i)+' '+(17+i*137%249)+') scale('+(i%2?.5:.76)+')" d="M0-15Q1-3 13 0Q1 2 0 15Q-2 2-13 0Q-2-2 0-15"/>')}
    </g>
  </svg>`;
  if(id==='cloud')return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" preserveAspectRatio="none">
    <defs>
      <linearGradient id="jade" x2="0" y2="1"><stop stop-color="#78c9c2"/><stop offset=".65" stop-color="#fff5ca"/><stop offset="1" stop-color="#ffda96"/></linearGradient>
      <linearGradient id="peaks" x2="0" y2="1"><stop stop-color="#529996"/><stop offset="1" stop-color="#bcdfce"/></linearGradient>
    </defs>
    <path fill="url(#jade)" d="M0 0H1160V320H0z"/>
    <circle cx="${phone?555:869}" cy="133" r="118" fill="#fff6c8" stroke="#fffff788" stroke-width="8"/>
    ${repeat(10,i=>'<path transform="translate('+i*136+' '+(33+44*Math.cos(i*7))+')" fill="url(#peaks)" opacity=".7" d="M-194 284Q-9 112-8 60Q12-1 42 71T140 258Z"/>')}
    <path fill="#438884" d="M0 320V173Q304 63 386 139T583 83L622 177Q675 286 935 183L1014 124L1082 153L1160 48V320Z"/>
    <g transform="${shift}">
      <path fill="#dcf1d9" d="M340 296Q390 203 573 228T960 248Q1053 156 1141 220L1204 340H390Z"/>
      <g fill="#fffaf0" stroke="#fff0c0" stroke-width="4">
        ${repeat(13,i=>'<ellipse cx="'+(480+i*61)+'" cy="'+(294+22*Math.sin(i))+'" rx="91" ry="45"/>')}
      </g>
      ${pic('roles/cloud-a',554,0,275,277,-9)+pic('roles/cloud-b',786,4,262,264,8,'later')}
      <g transform="translate(811 222) rotate(13)" stroke="#9f5735" stroke-width="4" stroke-linejoin="round">
        <circle cy="-25" r="11" fill="none"/><circle cy="16" r="10" fill="#f9aa34"/>
        <path d="M-32 14Q-22 7-22-7A22 22 0 0 1 22-7Q22 7 32 14Z" fill="#ffc33d"/>
        <path d="M-12-8Q-11-17-4-17" fill="none" stroke="#fff4ba" stroke-width="6" stroke-linecap="round"/>
      </g>
      ${repeat(12,i=>'<path fill="#ffdd72" stroke="#fff8d3" stroke-width="2" transform="translate('+(530+i*51)+' '+(30+(i*113)%202)+') scale('+(i%2?.65:1)+')" d="M0-16Q2-2 13 0Q2 2 0 16Q-2 2-13 0Q-2-2 0-16"/>')}
    </g>
    <path fill="#fff9e8" d="M0 301Q313 221 540 301T930 296Q1042 243 1160 255V320H0Z"/>
  </svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" preserveAspectRatio="none">
    <defs>
      <linearGradient id="hsky" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
      <linearGradient id="hlawn" x2="0" y2="1"><stop stop-color="#bde678"/><stop offset="1" stop-color="#8cd05f"/></linearGradient>
      <linearGradient id="hbill" x2=".4" y2="1"><stop stop-color="#ffd892"/><stop offset="1" stop-color="#df8d42"/></linearGradient>
      <pattern id="hcheck" width="56" height="40" patternUnits="userSpaceOnUse" patternTransform="skewX(-24)">
        <rect width="56" height="40" fill="#fff7d9"/><path d="M14 0v40" stroke="#ff9580" stroke-width="28" opacity=".47"/><path d="M0 10h56" stroke="#ff857a" stroke-width="20" opacity=".5"/>
      </pattern>
      ${wrap('cloud','<path fill="#fffefa" d="M0 0Q-18-22 12-23Q19-49 46-39C55-83 121-83 127-36Q162-44 166-17Q196-18 189 0Z"/>')}
      ${wrap('tree','<rect x="-12" y="-91" width="24" height="96" rx="9" fill="#c98649"/><path d="M-21-24C-69-30-65-81-42-103C-48-181 50-190 49-108C85-74 61-11 16-25Z" fill="#60ba71"/><path d="M-22-40C-64-50-61-90-42-103C-45-174 41-188 47-109C60-74 25-40-22-40" fill="#8ad66e"/><path d="M-35-110Q-22-168 21-144Q-16-144-35-110" fill="#d7ed82"/><g fill="#ffad42"><circle cx="-31" cy="-86" r="9"/><circle cx="32" cy="-74" r="10"/><circle cx="16" cy="-120" r="7"/></g>')}
      ${wrap('flower','<g fill="#fffdf5">'+repeat(5,i=>'<ellipse cy="-7" rx="5.2" ry="7" transform="rotate('+72*i+')"/>')+'</g><circle r="5" fill="#ffbc2c"/>')}
      ${wrap('star','<path fill="#ffcf39" stroke="#fffbea" stroke-width="3.5" d="M-5-14Q0-26 5-14L9-8 17-6Q26-4 18 4L13 9 14 18Q14 25 5 20L0 17 -8 21Q-16 24-14 14L-13 8 -20 1Q-25-6-16-7L-9-8Z"/><path d="M-4-8L-1-13" stroke="#fff598" stroke-width="4"/>')}
      ${wrap('berry','<path d="M0 21C-29 4-24-23 0-15C24-23 29 4 0 21" fill="#fb5253" stroke="#d84a38" stroke-width="2"/><path d="M-2-12Q-25-9-13-19L-4-18Q-4-30 3-20L6-17Q24-20 14-13L7-12Q5 1-2-12" fill="#60ae4e"/><path d="M-10-6v1M5-4v1M0 6v1M13 0v1" stroke="#fff7a4" stroke-width="3.6"/>')}
      ${wrap('basket','<path d="M-69-4L-55 61Q-53 69-42 69H42Q53 69 55 61L69-4Z" fill="url(#hbill)" stroke="#be6f35" stroke-width="4"/><path d="M-59 19H59M-55 39H55M-51 56H51M-40 10L-34 64M-14 10L-11 64M14 10L11 64M40 10L34 64" stroke="#b97036" stroke-width="5" opacity=".5"/><path d="M-53-6C-43-89 43-89 53-6" fill="none" stroke="#ac5a28" stroke-width="14"/><path d="M-53-7C-43-90 43-90 53-7" fill="none" stroke="#ffb660" stroke-width="8"/><rect width="146" height="17" x="-73" y="-5" rx="7" fill="#ffc46c" stroke="#c07835" stroke-width="3"/><path d="M-44-6Q-20 51 16 35L42-6" fill="url(#hcheck)" stroke="#fff4db" stroke-width="3"/>'+use('berry',-23,-19,1.25,-20)+use('berry',19,-17,1.12,20))}
      ${wrap('shine','<path fill="#fff" d="M0-15Q2-1 12 0Q1 1 0 15Q-2 1-12 0Q-1-2 0-15"/>')}
    </defs>
    <rect width="1160" height="320" fill="url(#hsky)"/>
    <g opacity=".89">${use('cloud',445,115,.84)}${use('cloud',976,94,1.32)}${use('cloud',777,49,.48)}</g>
    <path d="M0 166Q300 121 490 164Q582 95 730 154Q810 168 880 132Q988 79 1160 155V320H0Z" fill="${night?'#998fcf':'#a3de9d'}"/>
    <g transform="${phone?'translate(-388 0)':''}">${use('tree',1107,227,1.65)}${use('tree',1012,204,.86)}${use('tree',451,214,.93)}${use('tree',549,191,.58)}</g>
    <path d="M0 185Q400 128 749 206Q938 164 1160 191V320H0Z" fill="${night?'#74bf99':'url(#hlawn)'}"/>
    <path d="M372 268Q541 204 693 229T1160 206V320H384Z" fill="#d3ee7b" opacity=".62"/>
    <g transform="${shift}">
      <path d="M449-10Q591 86 764-16M856-14Q984 75 1178-13" stroke="#b68b59" stroke-width="3" fill="none"/>
      ${repeat(6,i=>'<path transform="translate('+(476+42*i)+' '+(6+22*Math.sin(i*.6))+') rotate('+(26-i*10)+')" d="M0 0h33l-14 34q-3 5-5 0Z" fill="'+['#ff9784','#ffcf49','#ff7990','#fdfbea','#ffb65d','#75cfb0'][i]+'" stroke="#fff5da" stroke-width="2"/>')}
      <ellipse cx="815" cy="265" rx="269" ry="40" fill="#6ca848" opacity=".35"/>
      <path d="M635 201L979 196 1112 285Q1118 293 1105 293L517 302Q507 301 514 294Z" fill="url(#hcheck)" stroke="#fffcda" stroke-width="6"/>
      <ellipse cx="815" cy="250" rx="172" ry="21" fill="#c85943" opacity=".2"/>
      ${board||maze?pic('roles/'+id+'-a',590,4,238,251,-8)+pic('roles/'+id+'-b',798,7,232,245,7,'later'):night?pic('roles/star',603,13,224,237,-9)+pic('roles/moon',804,19,216,225,8,'later'):fruit?pic('roles/berry',604,23,223,235,-9)+pic('roles/lemon',797,32,215,225,9,'later'):pic('roles/potato',795,18,222,245,6,'later')+pic('roles/carrot',606,11,230,250,-7)}
      ${board?medal(602,214,'帅','#bf3928')+medal(1007,217,'将','#3a4558'):maze?use('star',594,221,2.2,-11):night?use('star',587,219,2.4,-13):fruit?use('berry',613,211,2.8,-20):use('basket',611,217,.93,-6)}
      ${board?'<g transform="translate(703 212) skewX(-15)"><rect width="242" height="73" rx="7" fill="#ffd48d" stroke="#92502b" stroke-width="4"/><path d="M9 10h224M9 26h224M9 44h224M9 62h224'+repeat(9,i=>'M'+(9+28*i)+' 10V62')+'" stroke="#b47e48" fill="none"/><g fill="#c33f2a"><ellipse cx="36" cy="45" rx="13" ry="9"/><ellipse cx="149" cy="61" rx="13" ry="9"/></g><g fill="#494558"><ellipse cx="120" cy="26" rx="13" ry="9"/><ellipse cx="203" cy="10" rx="13" ry="9"/></g></g>':maze?'<path d="M671 277H741V243H802V276H902V243H973" stroke="#fffbe6" stroke-width="12" stroke-linejoin="round" fill="none"/>'+use('star',975,238,1.2):use('berry',727,272,.78,28)+use('berry',961,264,.94,-28)}
      <g class="float"><path d="M815 51C774 24 818 5 822 28C843 6 868 39 815 51" fill="#ff7584" stroke="#fff" stroke-width="4"/></g>
      ${use('star',598,106,.8,-12)}${use('star',998,80,1.03,16)}
      ${[[751,19],[650,70],[565,160],[938,37],[1034,104],[856,62]].map(([x,y])=>use('shine',x,y,.77)).join('')}
    </g>
    <path fill="#79c957" d="M375 320Q408 281 436 297Q470 272 512 321M900 320Q959 268 1001 295Q1011 246 1052 261Q1108 221 1160 255V320"/>
    ${[[440,287,.72],[523,254,.51],[1074,269,.65],[1015,298,1.14],[1132,229,.81],[485,307,1.15],[956,305,.6],[379,220,.55],[1042,192,.44]].map(([x,y,s])=>use('flower',x,y,s)).join('')}
  </svg>`;
};
