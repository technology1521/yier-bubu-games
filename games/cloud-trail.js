(() => {
  'use strict';
  const regions=[
    ['烟竹谷','青玉','竹响小径 溪石滩 风过栈桥 翠叶深巷 山门试铃 斜阳埠 旧茶庐 南峰云梯 竹影围阵 回声洞 绿潭 飞泉崖 百步桥 雁回坡 碧霄台 明月渡 药王涧 石笋林 雨打青阶 万竹听风','巡林 山魄 破竹 碧岚','跳上石台躲开破土的竹刺'],
    ['珊瑚湾','潮珠','贝沙洲 望潮堤 斑斓礁 逐流口 船坞夜客 龙须港 断帆 湾心岛 旋涡道 双月浅湾 蓝藻滩 鲛灯道 盐风塔 月下沉船 百帆关 枯潮眼 珍珠宫 碎浪回廊 海底钟楼 沧海潮生','潜礁 卷涛 深蓝 覆海','迎着浪头跳过横扫的潮水'],
    ['丹枫渡','枫火','入画亭 赤石山道 落霞桥 古驿道 枫岩关 红叶集 晚钟林 照影台 斜阳坞 双灯堡 悬帆居 焰尾坡 枫火楼 焦土峡 灰烬渡 玉壶岭 流火湾 百灯塔 千秋巷 满山红叶','赤尾 灯隐 焦岩 丹焰','枫火会留下余烬，落地看脚下'],
    ['眠雪峰','雪晶','霜林道 鹿蹄印 断冰川 蓝松谷 雪洞幽鸣 薄冰湾 北风廊 银杏原 听雪台 千仞寒壁 云杉道 驿站残灯 冬青崖 裂谷 冻湖玉镜 飞雪关 玄冰殿 晨星坡 长夜栈道 霁雪天门','冰牙 雪行 玄霜 长冬','留心结冰的地面，提前转向'],
    ['星河阙','星砂','摘星阶 云泊 飞星门 萤火花园 牵星楼 琉璃径 银河渡 天机阁 夜雨庭 无弦宫 星盘台 风铃桥 七曜阵 闪金长廊 月轮台 架云梯 倒影池 星轨楼 苍穹路 星辰归位','巡夜 织云 破晓 辰光','星光会接连落下，保持移动'],
    ['铸日炉','金髓','裂石口 黄沙古道 溶金潭 赤铜坡 熔岩洞 铁树峡 烟火街 风箱道 金鳞阵 火山之心 金砂河 剑冢台 落日桥 烈风岗 洪炉照夜 无明关 炉心塔 六境回响 天光再现 云海归铃','炽甲 锻魂 焚空 吞日','熔岩柱和地火交替，留一次闪避']
  ];
  // Each route specifies its own formations. 0 rushes, 1 shoots, 2 flies,
  // 3 guards, 4 commands. Later regions flank the player and add escorts.
  const routes=[
    '00 001','01 00 10','02 21 020','30 010 13','01 02 4',
    '11 030 120','02 23 012','200 101 32','30 12 030 21','02 31 4',
    '212 030 302','33 210 131','021 30 21 032','100 231 00 312','30 012 4',
    '131 22 030 321','30 111 230 031','023 002 312 22','330 201 122 033','12 302 13 4'
  ];
  const weather=['竹刺','潮涌','余烬','冰面','星坠','熔泉'];
  const bosses=['竹灵','潮兽','枫魇','雪君','星使','炉主'];
  function stage(level){
    const theme=Math.floor((level-1)/20), index=(level-1)%20;
    const [region,material,places,titles,hint]=regions[theme];
    const tier=Math.floor(index/5),boss=index%5===4?titles.split(' ')[tier]+bosses[theme]:'';
    const packs=routes[index].split(' ').map((row,i)=>{
      const group=Array.from(row,Number);
      if(row==='4'){
        if(theme>=2||tier===3)group.push((tier+theme)%3);
        return group;
      }
      if(theme>0){
        group.splice((theme+i)%group.length,0,(theme+index+i)%4);
        if(theme>=4&&i%2===0)group.push((theme+i+1)%4);
      }
      return group;
    });
    // Reinforcements arrive as the first group thins out. Large groups never
    // have to overlap completely, even at the end of the campaign.
    const reserves=packs.map((group,i)=>{
      if(group[0]===4||level<8)return [];
      const count=(index+theme+i)%3+(theme>=3?1:0);
      return Array.from({length:count},(_,j)=>(level+2*i+3*j)%4);
    });
    const tip=['按住普攻连击，清敌后向右走','二段跳触碰金铃，回血回灵','跳起追击飞兽，闪避可穿过敌人','绕背或重击，击破盾兵防御','首领半血变招，留意红色预警'][level-1]||
      (boss?'首领半血变招，留意红色预警':hint);
    return {level,theme,index,tier,region,material,boss,packs,reserves,tip,waves:packs.length,
      name:places.split(' ')[index], hazard:level>5?weather[theme]:'',par:8*packs.length+(boss?10+tier*3:0)+theme*3+reserves.flat().length*2};
  }
  window.CloudTrail={stage};
})();
