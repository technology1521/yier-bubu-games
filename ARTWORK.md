# 角色素材说明

项目使用一二、布布的姿态图和精选动图，做了透明背景处理、裁切、缩放及 WebP 编码。角色形象和动画不随程序代码授予 MIT 许可。另行分发或改编相关素材时，请确认相应授权。

用途 | 文件 | 素材来源
--- | --- | ---
棋子、卡牌和关卡中的角色头像 | yier-standing-open、bubu-standing-open | 从已有立绘裁取头部，按棋盘和道具大小缩放
大厅和对局 | yier 和 bubu 的 standing、jump、seated 系列 | 角色立绘与表情姿态图
封面、推荐和暂停 | kiss、back、cookie、rest | 双人动作组图
开心动作 | yier-happy、bubu-happy | G041、G043
受伤动作 | yier-hurt、bubu-hurt | G024、G020
出击动作 | yier-attack、bubu-attack | G231、G232
开始和空收藏 | ride、bounce、love | G083、G245、G110
结算 | win、loss | G042、G100

新版在原有立绘上绘制了帽子、服装和道具，共 304 套造型。首批 22 套，第二批 40 套，弹弓与横版救援 4 套，中国象棋和儿童区 26 套，解谜、街机和谋略合计 210 套，《云海寻铃记》2 套。图鉴用 cloud-a、cloud-b 的持械立绘，战斗使用对应的 -play 立绘，武器由 Canvas 随出招绘制。每套都包含透明背景的常态图和眨眼图，位于 `art/roles/`。游戏按当前角色和动作切换图片及动效，早期版本的动作序列作为素材留存。新增游戏封面位于 `art/covers/`，服饰与道具通过 Canvas 和系统表情符号绘制。其他场景使用 SVG 和 Canvas 绘制，音效由 Web Audio 合成。
