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

角色图鉴共 372 项，含 336 套角色造型和 36 张卡面。项目在已有立绘上绘制帽子、服装和道具，透明背景角色图位于 `art/roles/`。

- 首批 22 套、第二批 40 套、弹弓与横版救援 4 套、中国象棋和儿童区 26 套、解谜与街机及首批谋略游戏合计 210 套。
- 《云海寻铃记》有 2 套造型。图鉴使用 `cloud-a`、`cloud-b` 的持械立绘，战斗使用对应的 `-play` 立绘，武器由 Canvas 随出招绘制。以上 304 套各有常态图和眨眼图。
- 《萌将风云录》新增 32 套武将造型，文件为 `lords-00.webp` 至 `lords-31.webp`，依次对应魏、蜀、吴、群四个势力。偶数编号是一二，奇数编号是布布。仅曹操和典韦另有眨眼图 `lords-00-blink.webp`、`lords-01-blink.webp`。封面为 `art/covers/lords.webp`。

《星光牌阵》使用 36 张 400 × 400 的彩色方形插画，文件为 `art/roles/starcards-00.webp` 至 `starcards-35.webp`。按晨曦、森语、潮汐、暮星四系排列，每系前 6 张是伙伴，后 3 张是法术。烛光兵和朝阳骑士另有眨眼图 `starcards-00-blink.webp`、`starcards-01-blink.webp`。游戏用 Canvas 在插画周围绘制牌框和数值。封面为 `art/covers/starcards.webp`。

游戏按当前角色和动作切换图片及动效，早期版本的动作序列作为素材留存。新增游戏封面位于 `art/covers/`，服饰与道具通过 Canvas 和系统表情符号绘制。其他场景使用 SVG 和 Canvas 绘制，音效由 Web Audio 合成。
