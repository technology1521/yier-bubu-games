# 一二布布游乐园

**[打开游乐园，免费玩 10 款小游戏](https://technology1521.github.io/yier-bubu-games/)**

和一二守住野餐篮，带布布穿过云层，或者用一颗小樱桃合出大西瓜。手机和电脑都能玩，无需注册或安装。喜欢这个小游乐园，欢迎点一下仓库右上角的 **Star** ⭐

[![游戏大厅与十款小游戏](preview.jpg)](https://technology1521.github.io/yier-bubu-games/)

## 22 位装扮伙伴

点大厅里的「角色图鉴」可以翻看全部角色，查看招式和触发条件，也可以直接进入对应游戏。对局中点顶部的角色头像即可暂停查看本局技能。

[![角色图鉴](roles.jpg)](https://technology1521.github.io/yier-bubu-games/#picnic)

## 选一款开玩

游戏 | 玩法 | 小技巧
--- | --- | ---
[野餐保卫战](https://technology1521.github.io/yier-bubu-games/#picnic) | 蜿蜒路线塔防，击退五波小虫 | 在弯道搭配一二连发和布布减速，点已放置的伙伴可以升级
[果园守卫队](https://technology1521.github.io/yier-bubu-games/#orchard) | 四条果道分路防守 | 用蜜蜂布布产蜜和治疗，等阵雨蓄满时冰冻全场
[星星大作战](https://technology1521.github.io/yier-bubu-games/#meadow) | 自动攻击，坚持 60 秒 | 拖动或按方向键走位，升级时点技能或按 1、2、3
[水果碰碰乐](https://technology1521.github.io/yier-bubu-games/#blend) | 合并相同水果，合出西瓜 | 拖动瞄准，松手投放，别让果篮溢出
[糖果消消乐](https://technology1521.github.io/yier-bubu-games/#candy) | 24 步挑战 1450 分 | 滑动交换相邻糖果，善用四连和五连
[云朵跑酷](https://technology1521.github.io/yier-bubu-games/#dash) | 越过障碍，跑完 600 米 | 点击或按空格跳跃，空中还能再跳一次
[泡泡射手](https://technology1521.github.io/yier-bubu-games/#bubble) | 三个同色泡泡相连消除 | 拖动瞄准、松开发射，点右下角换色
[甜点翻翻乐](https://technology1521.github.io/yier-bubu-games/#pair) | 记忆配对，连闯三关 | 先记位置，每找出一对多两秒
[贪吃小队](https://technology1521.github.io/yier-bubu-games/#snake) | 绕过自己的尾巴，吃满 18 个点心 | 滑动、方向键或点击画面下方的按钮转弯
[松饼叠叠高](https://technology1521.github.io/yier-bubu-games/#stack) | 卡准节奏叠满 20 层 | 连续三次完美对齐可以加宽松饼

![十款游戏的手机对局画面](games.jpg)

游戏中按 P 或 Esc 可以暂停和继续。复制地址栏的链接可分享当前游戏。收藏、音效偏好和每款游戏结算时的最高分保存在当前浏览器，清除站点数据会重置记录。

## 本地运行与部署

下载仓库 ZIP，完整解压后双击 `index.html`。也可以在仓库目录运行 `python3 -m http.server 8080`，访问 `http://localhost:8080/`。

项目使用原生 JavaScript、Canvas 和 SVG，无需构建。网站由 GitHub Pages 从 `main` 分支根目录发布。自行部署到 Linux 时，复制 HTML、CSS、JS、`art/`、`games/` 和预览图到静态站点目录即可。

- `park.js` 负责游戏大厅、触控和键盘输入、角色动画、音效及本地记录。
- `roles.js` 列出每款游戏的角色、造型和技能说明。角色图存放在 `art/roles/`。
- `games/defense.js`、`games/arcade.js`、`games/puzzle.js` 分别实现策略、动作和益智玩法。
- `covers.js` 和 `scenes.js` 绘制游戏封面和推荐场景。
- 新增游戏时在 `park.js` 的目录中填入游戏信息，通过 `window.register(id, factory)` 注册。画布使用 480 × 640 逻辑坐标，每帧调用 `update(dt)` 和 `draw(ctx)`，时间单位为秒。

欢迎通过 Issues 提交反馈。遇到操作问题时，请附上游戏名、浏览器和复现步骤。

## 代码与素材

这是非官方同人项目。程序代码采用 [MIT 许可证](LICENSE)。一二布布的角色形象、名称、图像、动图及含角色的截图归相应权利人所有，未包含在代码许可中。图片和动效来自项目提供的角色姿态图及精选动图，详见[素材说明](ARTWORK.md)。
