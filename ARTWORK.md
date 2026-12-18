# 角色素材说明

项目使用一二、布布的姿态图和精选动图，做了透明背景处理、裁切、缩放及 WebP 编码。角色形象和动画不随程序代码授予 MIT 许可。另行分发或改编相关素材时，请确认相应授权。

用途 | 文件 | 素材来源
--- | --- | ---
大厅和对局 | yier 和 bubu 的 standing、jump、seated 系列 | 角色立绘与表情姿态图
封面、推荐和暂停 | kiss、back、cookie、rest | 双人动作组图
开心动作 | yier-happy、bubu-happy | G041、G043
受伤动作 | yier-hurt、bubu-hurt | G024、G020
出击动作 | yier-attack、bubu-attack | G231、G232
开始和空收藏 | ride、bounce、love | G083、G245、G110
结算 | win、loss | G042、G100

对局中的六条动作序列每帧为 136 × 136 像素，帧数在 `park.js` 的 `strips` 中定义。场景中的图案以 SVG 和 Canvas 绘制，音效由 Web Audio 合成。
