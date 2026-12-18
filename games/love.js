(() => {
  'use strict';

  const {sin, cos, abs, min, max, floor, PI} = Math;
  const TAU = PI * 2;
  const VIEW_W = 480, VIEW_H = 270, VIEW_Y = 140, LEVEL_H = 320;
  const GRAV = 1500, JUMP_V = 545, MAX_FALL = 920;
  const RUN_MAX = 172, ACC = 1400, FRIC_G = 1900, FRIC_A = 700;
  const clamp = (n, a, b) => max(a, min(b, n));
  const approach = (n, target, step) => n < target ? min(target, n + step) : max(target, n - step);
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  const LEVEL_DEFS = [
    {
      name: '第一关 · 山门试炼',
      tip: '一二说：先过这几块砖，再谈下山。',
      w: 1600, start: { x: 52, y: 240 },
      solids: [
        { x: 0, y: 288, w: 380, h: 32 },
        { x: 470, y: 288, w: 300, h: 32 },
        { x: 860, y: 288, w: 340, h: 32 },
        { x: 1244, y: 288, w: 26, h: 32 },
        { x: 900, y: 224, w: 48, h: 64, kind: 'pipe' },
        { x: 1290, y: 288, w: 310, h: 32 },
        { x: 190, y: 206, w: 72, h: 16, kind: 'plat' },
        { x: 600, y: 196, w: 96, h: 16, kind: 'plat' },
        { x: 1000, y: 200, w: 88, h: 16, kind: 'plat' },
        { x: 1330, y: 224, w: 72, h: 16, kind: 'plat' }
      ],
      blocks: [
        { x: 776, y: 264, type: 'drop' }, { x: 800, y: 264, type: 'drop' }, { x: 824, y: 264, type: 'drop' },
        { x: 1200, y: 288, w: 44, h: 32, type: 'vanish' },
        { x: 1270, y: 288, w: 20, h: 32, type: 'vanish' },
        { x: 340, y: 196, type: 'qblock', reward: 'coin' },
        { x: 364, y: 196, type: 'qblock', reward: 'enemy' },
        { x: 1120, y: 110, type: 'spike' },
        { x: 1440, y: 110, type: 'spike' }
      ],
      spikes: [
        { x: 540, y: 288, w: 22, h: 18, type: 'pop' },
        { x: 700, y: 288, w: 22, h: 18, type: 'pop' },
        { x: 1050, y: 288, w: 22, h: 18, type: 'pop' },
        { x: 1400, y: 288, w: 22, h: 16 },
        { x: 1422, y: 288, w: 22, h: 16 }
      ],
      enemies: [
        { x: 300, y: 270, type: 'walker', vx: -44 },
        { x: 990, y: 270, type: 'walker', vx: 42 }
      ],
      coins: [
        { x: 196, y: 182 }, { x: 236, y: 182, trap: true },
        { x: 620, y: 172 }, { x: 660, y: 172 },
        { x: 1020, y: 176 }, { x: 1052, y: 176 },
        { x: 880, y: 266 }, { x: 1230, y: 266 },
        { x: 1350, y: 200 }
      ],
      goal: { x: 1520, y: 232, w: 22, h: 56 }
    },
    {
      name: '第二关 · 飞檐走壁',
      tip: '这段“路”看着挺结实——真的吗？',
      w: 1700, start: { x: 48, y: 240 },
      solids: [
        { x: 0, y: 288, w: 320, h: 32 },
        { x: 384, y: 288, w: 40, h: 32 },
        { x: 480, y: 288, w: 32, h: 32 },
        { x: 512, y: 288, w: 288, h: 32 },
        { x: 560, y: 232, w: 48, h: 56, kind: 'pipe' },
        { x: 940, y: 288, w: 300, h: 32 },
        { x: 1302, y: 288, w: 36, h: 32 },
        { x: 1360, y: 288, w: 340, h: 32 },
        { x: 650, y: 200, w: 72, h: 16, kind: 'plat' },
        { x: 838, y: 214, w: 76, h: 16, kind: 'plat' },
        { x: 1180, y: 180, w: 72, h: 16, kind: 'plat' }
      ],
      blocks: [
        { x: 328, y: 288, w: 56, h: 32, type: 'vanish' },
        { x: 424, y: 288, w: 56, h: 32, type: 'vanish' },
        { x: 960, y: 150, type: 'ceil' }, { x: 1002, y: 150, type: 'ceil' },
        { x: 1044, y: 150, type: 'ceil' }, { x: 1086, y: 150, type: 'ceil' },
        { x: 760, y: 110, type: 'spike' },
        { x: 1246, y: 288, w: 56, h: 32, type: 'vanish' },
        { x: 700, y: 180, type: 'qblock', reward: 'coin' },
        { x: 724, y: 180, type: 'qblock', reward: 'enemy' }
      ],
      spikes: [
        { x: 776, y: 288, w: 22, h: 18, type: 'pop' },
        { x: 1150, y: 288, w: 22, h: 18, type: 'pop' },
        { x: 1420, y: 288, w: 22, h: 16 },
        { x: 1442, y: 288, w: 22, h: 16 }
      ],
      enemies: [
        { x: 660, y: 270, type: 'walker', vx: -46 },
        { x: 1000, y: 270, type: 'walker', vx: 44 },
        { x: 1300, y: 170, type: 'flyer', x0: 1300, y0: 170, range: 70 }
      ],
      coins: [
        { x: 420, y: 220 },
        { x: 660, y: 176 }, { x: 684, y: 176 },
        { x: 866, y: 190 },
        { x: 1170, y: 164 }, { x: 1200, y: 164 },
        { x: 1450, y: 266, trap: true }
      ],
      goal: { x: 1560, y: 232, w: 22, h: 56 }
    },
    {
      name: '第三关 · 机关重重',
      tip: '紫气一起，左右就反了，别怪我没说。',
      w: 1820, start: { x: 48, y: 240 },
      solids: [
        { x: 0, y: 288, w: 260, h: 32 },
        { x: 560, y: 288, w: 200, h: 32 },
        { x: 824, y: 288, w: 36, h: 32 },
        { x: 912, y: 288, w: 228, h: 32 },
        { x: 1260, y: 288, w: 200, h: 32 },
        { x: 1560, y: 288, w: 260, h: 32 }
      ],
      movers: [
        { x: 270, y: 236, w: 64, h: 12, x0: 270, x1: 380, vx: 52 },
        { x: 420, y: 236, w: 64, h: 12, x0: 420, x1: 500, vx: -58 }
      ],
      blocks: [
        { x: 768, y: 288, w: 56, h: 32, type: 'vanish' },
        { x: 860, y: 288, w: 52, h: 32, type: 'vanish' },
        { x: 1140, y: 264, type: 'drop' }, { x: 1164, y: 264, type: 'drop' },
        { x: 1188, y: 264, type: 'drop' }, { x: 1212, y: 264, type: 'drop' },
        { x: 1236, y: 264, type: 'drop' },
        { x: 1340, y: 150, type: 'ceil' }, { x: 1380, y: 150, type: 'ceil' },
        { x: 1000, y: 110, type: 'spike' },
        { x: 1040, y: 190, type: 'qblock', reward: 'enemy' }
      ],
      zones: [{ x: 1265, y: 170, w: 190, h: 118 }],
      spikes: [
        { x: 620, y: 288, w: 22, h: 18, type: 'pop' },
        { x: 660, y: 288, w: 22, h: 18, type: 'pop' },
        { x: 1360, y: 288, w: 22, h: 18, type: 'pop' },
        { x: 1620, y: 288, w: 22, h: 18, type: 'pop' }
      ],
      enemies: [
        { x: 180, y: 270, type: 'walker', vx: -40 },
        { x: 980, y: 270, type: 'walker', vx: 40 },
        { x: 1450, y: 170, type: 'flyer', x0: 1450, y0: 170, range: 55 },
        { x: 1520, y: 270, type: 'walker', vx: -44 }
      ],
      coins: [
        { x: 300, y: 212 }, { x: 440, y: 212 },
        { x: 640, y: 266 }, { x: 790, y: 266 }, { x: 860, y: 266 },
        { x: 1000, y: 200 },
        { x: 1330, y: 240 },
        { x: 1700, y: 266, trap: true }
      ],
      decoys: [{ x: 1060, y: 232, w: 22, h: 56 }],
      goal: { x: 1720, y: 232, w: 22, h: 56 }
    },
    {
      name: '第四关 · 龅牙关',
      tip: '最后一关：砖会塌、地会跑、刺会掉、方向会反。',
      w: 1860, start: { x: 40, y: 240 },
      solids: [
        { x: 0, y: 288, w: 200, h: 32 },
        { x: 360, y: 288, w: 200, h: 32 },
        { x: 640, y: 288, w: 120, h: 32 },
        { x: 822, y: 288, w: 36, h: 32 },
        { x: 900, y: 288, w: 200, h: 32 },
        { x: 1240, y: 288, w: 160, h: 32 },
        { x: 1480, y: 288, w: 380, h: 32 },
        { x: 420, y: 200, w: 72, h: 16, kind: 'plat' },
        { x: 980, y: 200, w: 80, h: 16, kind: 'plat' },
        { x: 1300, y: 196, w: 72, h: 16, kind: 'plat' }
      ],
      blocks: [
        { x: 206, y: 264, type: 'drop' }, { x: 230, y: 264, type: 'drop' },
        { x: 254, y: 264, type: 'drop' }, { x: 278, y: 264, type: 'drop' },
        { x: 302, y: 264, type: 'drop' }, { x: 326, y: 264, type: 'drop' },
        { x: 350, y: 264, type: 'drop' },
        { x: 766, y: 288, w: 56, h: 32, type: 'vanish' },
        { x: 858, y: 288, w: 42, h: 32, type: 'vanish' },
        { x: 1106, y: 264, type: 'drop' }, { x: 1130, y: 264, type: 'drop' },
        { x: 1154, y: 264, type: 'drop' }, { x: 1178, y: 264, type: 'drop' },
        { x: 1202, y: 264, type: 'drop' }, { x: 1226, y: 264, type: 'drop' },
        { x: 940, y: 150, type: 'ceil' }, { x: 984, y: 150, type: 'ceil' },
        { x: 580, y: 110, type: 'spike' }, { x: 1350, y: 110, type: 'spike' },
        { x: 1640, y: 110, type: 'spike' },
        { x: 1560, y: 190, type: 'qblock', reward: 'enemy' }
      ],
      zones: [{ x: 1480, y: 170, w: 200, h: 118 }],
      spikes: [
        { x: 1060, y: 288, w: 22, h: 18, type: 'pop' },
        { x: 1700, y: 288, w: 22, h: 18, type: 'pop' }
      ],
      enemies: [
        { x: 480, y: 270, type: 'walker', vx: -40 },
        { x: 1000, y: 270, type: 'walker', vx: 46 },
        { x: 1200, y: 180, type: 'flyer', x0: 1200, y0: 180, range: 80 },
        { x: 1300, y: 270, type: 'walker', vx: -44 },
        { x: 1760, y: 160, type: 'flyer', x0: 1760, y0: 160, range: 60 }
      ],
      coins: [
        { x: 496, y: 176 }, { x: 520, y: 176 },
        { x: 820, y: 266 },
        { x: 1150, y: 176 }, { x: 1176, y: 176 },
        { x: 1000, y: 240 },
        { x: 1600, y: 266, trap: true }, { x: 1830, y: 266 }
      ],
      decoys: [{ x: 1290, y: 232, w: 22, h: 56 }],
      goal: { x: 1780, y: 232, w: 22, h: 56 }
    }
  ];

  function paint(c, fill, stroke, width = 2) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }

  function rect(c, x, y, w, h, fill, radius = 0, stroke, width = 2) {
    c.beginPath();
    if (radius && c.roundRect) c.roundRect(x, y, w, h, min(radius, w / 2, h / 2));
    else c.rect(x, y, w, h);
    paint(c, fill, stroke, width);
  }

  function oval(c, x, y, w, h, fill, stroke, width = 2) {
    c.beginPath();
    c.ellipse(x, y, max(.01, w), max(.01, h), 0, 0, TAU);
    paint(c, fill, stroke, width);
  }

  function path(c, points, fill, stroke, width = 2, close = true) {
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    if (close) c.closePath();
    paint(c, fill, stroke, width);
  }

  function text(c, value, x, y, size = 16, color = '#573d49', align = 'center') {
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = 'bold ' + size + 'px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
    c.fillText(value, x, y);
  }

  window.addParkGame(
    'love', '布布闯情关', '动作', '横版闯关',
    '控制布布穿过四段机关山路，收集金币、踩扁小怪，识破假金币和假旗门，到终点救出等待的一二。每关有 12 条命。',
    '←/→ 或 A/D 移动，空格/↑/W 跳跃，R 重开；紫雾中左右相反',
    true,
    [
      ['等候一二', '终点守候', '在真旗旁等待布布，获救后一起完成关卡'],
      ['勇敢布布', '轻盈起落', '土狼时间与跳跃缓冲让起跳更宽容，松键可以短跳']
    ]
  );

  window.register('love', api => {
    const def = LEVEL_DEFS[clamp((api.level || 1) - 1, 0, LEVEL_DEFS.length - 1)];
    const worldWidth = def.w + 240;
    const walls = [
      { x: -30, y: -400, w: 30, h: 1100, kind: 'wall' },
      { x: worldWidth, y: -400, w: 30, h: 1100, kind: 'wall' }
    ];
    const jumpKeys = [' ', 'ArrowUp', 'w', 'W'];
    let lives = 12, coins = 0, traps = 0, elapsed = 0, t = 0;
    let finished = false, completed = false, finalScore = 0, rescuing = false, rescueTime = 0, reversed = false, jumpWasDown = false;
    const nextButton = {x: 115, y: 510, w: 250, h: 64};
    let p, solids, blocks, movers, spikes, enemies, coinItems, decoys, zones;
    let cam = {x: 0, y: 0}, notice = null, particles = [];
    let touch = {left: false, right: false, jump: false}, touchPointers = new Map();
    let lastHud = '';

    function status() {
      const cells = ['生命 ' + lives + '/12', '金币 ' + coins, '被坑 ' + traps];
      const key = cells.join('|');
      if (key !== lastHud) {
        lastHud = key;
        api.hud(...cells);
      }
    }

    function say(message, duration = 2) {
      notice = {text: message, ttl: duration};
    }

    function burst(x, y, color = '#ffd45c', count = 9) {
      for (let i = 0; i < count; i++) {
        const a = i * TAU / count, speed = 45 + (i * 29 % 65);
        particles.push({x, y, vx: cos(a) * speed, vy: sin(a) * speed - 55, ttl: .65, color});
      }
    }

    function resetWorld() {
      coins = 0;
      elapsed = 0;
      solids = def.solids.map(s => ({...s}));
      solids.push({x: def.w, y: def.goal.y + def.goal.h, w: 240, h: 60, kind: 'ground'});
      blocks = def.blocks.map((b, id) => ({
        ...b, w: b.w || 24, h: b.h || 24, ox: b.x, oy: b.y,
        id, state: 'idle', timer: 0, vy: 0, stood: false, used: false, bump: 0
      }));
      movers = (def.movers || []).map(m => ({...m, kind: 'mover', dx: 0}));
      spikes = def.spikes.map(s => ({...s, w: s.w || 22, h: s.h || 16, up: s.type === 'pop' ? 0 : 1}));
      enemies = def.enemies.map(e => ({
        ...e, w: e.w || 20, h: e.h || 18, x0: e.x0 ?? e.x, y0: e.y0 ?? e.y,
        t: 0, alive: true
      }));
      coinItems = def.coins.map((c, id) => ({...c, id, taken: false, phase: id * .71}));
      decoys = (def.decoys || []).map(d => ({...d, fallen: false, angle: 0}));
      zones = (def.zones || []).map(z => ({...z}));
      p = {
        x: def.start.x, y: def.start.y, w: 14, h: 22, vx: 0, vy: 0,
        onGround: false, coyote: 0, jumpBuffer: 0, riding: null,
        dead: false, death: 0, face: 1
      };
      cam = {
        x: clamp(p.x + p.w / 2 - VIEW_W * .42, 0, worldWidth - VIEW_W),
        y: clamp(p.y + p.h / 2 - VIEW_H * .62, 0, LEVEL_H - VIEW_H)
      };
      notice = null;
      particles = [];
      completed = false;
      finalScore = 0;
      rescuing = false;
      rescueTime = 0;
      reversed = false;
      jumpWasDown = false;
      touch = {left: false, right: false, jump: false};
      touchPointers.clear();
      status();
    }

    function restart() {
      lives = 12;
      traps = 0;
      t = 0;
      finished = false;
      resetWorld();
      api.sound('tap');
    }

    function requestJump() {
      if (!finished && !p.dead) p.jumpBuffer = .14;
    }

    function performJump() {
      p.vy = -JUMP_V;
      p.onGround = false;
      p.riding = null;
      p.coyote = 0;
      p.jumpBuffer = 0;
      api.sound('tap');
      burst(p.x + p.w / 2, p.y + p.h, '#fff6d5', 5);
    }

    function trick(message, x, y) {
      traps++;
      say(message);
      burst(x, y, '#bd83d7', 12);
      api.sound('bad');
      status();
    }

    function spawnFlyer(cx, cy, range = 46) {
      const x = cx - 10, y = cy - 9;
      enemies.push({x, y, x0: x, y0: y, w: 20, h: 18, range, type: 'flyer', t: 0, alive: true});
    }

    function reward(block) {
      if (block.used) return;
      block.used = true;
      block.bump = .2;
      if (block.reward === 'coin') {
        coins++;
        say('问号砖里藏着一枚金币。', 1.5);
        burst(block.x + block.w / 2, block.y, '#ffd34f', 12);
        api.sound('good');
      } else {
        spawnFlyer(block.x + block.w / 2, block.y - 34, 42);
        trick('问号砖里钻出一只怪。', block.x + block.w / 2, block.y);
      }
      status();
    }

    function startFall(block, speed) {
      if (block.state === 'falling' || block.state === 'gone') return;
      block.state = 'falling';
      block.vy = speed;
      block.timer = block.type === 'drop' ? 3 : 0;
      block.stood = false;
    }

    function restoreDrop(block) {
      block.x = block.ox;
      block.y = block.oy;
      block.vy = 0;
      block.timer = 0;
      block.state = 'idle';
      block.stood = false;
    }

    function belowBlock(block, proximity) {
      const px = p.x + p.w / 2, bx = block.x + block.w / 2;
      return abs(px - bx) < block.w / 2 + proximity &&
        p.y >= block.y + block.h - 3 && p.y - (block.y + block.h) < 155;
    }

    function updateBlocks(dt) {
      for (const b of blocks) {
        b.bump = max(0, b.bump - dt);
        if (b.type === 'drop') {
          if (b.state === 'idle' && b.stood) {
            b.state = 'warning';
            b.timer = .3;
          }
          if (b.state === 'warning') {
            b.timer -= dt;
            if (b.timer <= 0) startFall(b, 30);
          } else if (b.state === 'falling' || b.state === 'gone') {
            if (b.state === 'falling') {
              b.vy += 1750 * dt;
              b.y += b.vy * dt;
              if (b.y > LEVEL_H + 80) b.state = 'gone';
            }
            b.timer -= dt;
            const home = {x: b.ox, y: b.oy, w: b.w, h: b.h};
            if (b.timer <= 0 && !overlap(p, home)) restoreDrop(b);
          }
        } else if (b.type === 'vanish') {
          if (b.state === 'idle' && b.stood) {
            b.state = 'warning';
            b.timer = .3;
          }
          if (b.state === 'warning') {
            b.timer -= dt;
            if (b.timer <= 0) {
              b.state = 'gone';
              b.timer = 2.4;
            }
          } else if (b.state === 'gone') {
            b.timer -= dt;
            if (b.timer <= 0) {
              b.state = 'idle';
              b.timer = 0;
              b.stood = false;
            }
          }
        } else if (b.type === 'ceil' || b.type === 'spike') {
          const isSpike = b.type === 'spike';
          if (b.state === 'idle' && belowBlock(b, isSpike ? 28 : 3)) {
            b.state = 'warning';
            b.timer = isSpike ? .3 : .36;
          }
          if (b.state === 'warning') {
            b.timer -= dt;
            if (b.timer <= 0) startFall(b, isSpike ? 140 : 80);
          } else if (b.state === 'falling') {
            b.vy += (isSpike ? 1900 : 1750) * dt;
            b.y += b.vy * dt;
            if (b.y > LEVEL_H + 80) b.state = 'gone';
          }
        }
      }
    }

    function updateMovers(dt) {
      for (const m of movers) {
        const oldX = m.x;
        m.x += m.vx * dt;
        if (m.x < m.x0) {
          m.x = m.x0;
          m.vx = abs(m.vx);
        } else if (m.x > m.x1) {
          m.x = m.x1;
          m.vx = -abs(m.vx);
        }
        m.dx = m.x - oldX;
        if (p.riding === m) p.x += m.dx;
      }
    }

    function solidSet() {
      const result = solids.slice();
      for (const b of blocks) if (b.type !== 'spike' && b.state !== 'gone') result.push(b);
      result.push(...movers, ...walls);
      return result;
    }

    function movePlayer(dt, solidList) {
      const wasGrounded = p.onGround;
      const left = touch.left || api.keys.has('ArrowLeft') || api.keys.has('a') || api.keys.has('A');
      const right = touch.right || api.keys.has('ArrowRight') || api.keys.has('d') || api.keys.has('D');
      let direction = Number(right) - Number(left);
      reversed = zones.some(z => overlap(p, z));
      if (reversed) direction *= -1;
      if (direction) {
        p.vx = approach(p.vx, direction * RUN_MAX, ACC * dt);
        p.face = direction;
      } else {
        p.vx = approach(p.vx, 0, (wasGrounded ? FRIC_G : FRIC_A) * dt);
      }

      p.coyote = wasGrounded ? .1 : max(0, p.coyote - dt);
      p.jumpBuffer = max(0, p.jumpBuffer - dt);
      const jumpDown = touch.jump || jumpKeys.some(k => api.keys.has(k));
      if (jumpWasDown && !jumpDown && p.vy < -140) p.vy = -140;
      jumpWasDown = jumpDown;
      if (p.jumpBuffer > 0 && (wasGrounded || p.coyote > 0)) performJump();

      const horizontalDirection = Math.sign(p.vx);
      p.x += p.vx * dt;
      for (const s of solidList) {
        if (p.y + 18 <= s.y || p.y + 4 >= s.y + s.h) continue;
        if (p.x + p.w <= s.x || p.x >= s.x + s.w) continue;
        if (horizontalDirection > 0) p.x = s.x - p.w;
        else if (horizontalDirection < 0) p.x = s.x + s.w;
        p.vx = 0;
      }

      for (const b of blocks) b.stood = false;
      p.vy = min(MAX_FALL, p.vy + GRAV * dt);
      const verticalDirection = p.vy;
      p.y += p.vy * dt;
      p.onGround = false;
      p.riding = null;
      for (const s of solidList) {
        if (!overlap(p, s)) continue;
        if (s.state === 'falling' && verticalDirection > 0 && p.y + p.h > s.y + s.h * .55) continue;
        if (verticalDirection >= 0) {
          p.y = s.y - p.h;
          p.vy = 0;
          p.onGround = true;
          if (s.kind === 'mover') p.riding = s;
          if (s.type === 'drop' || s.type === 'vanish') s.stood = true;
        } else {
          p.y = s.y + s.h;
          p.vy = 40;
          if (s.type === 'qblock') reward(s);
          if (s.type === 'drop') startFall(s, 30);
        }
      }
      if (p.onGround && p.jumpBuffer > 0) performJump();

      const inReverseZone = zones.some(z => overlap(p, z));
      if (inReverseZone && !reversed) say('紫气缠脚：左右反了！', 1.6);
      reversed = inReverseZone;
    }

    function updateSpikes(dt) {
      for (const s of spikes) {
        if (s.type !== 'pop') continue;
        const near = abs(p.x + p.w / 2 - (s.x + s.w / 2)) < 56;
        const above = p.y + p.h <= s.y + 4 && p.y + p.h >= s.y - 64;
        s.up = clamp(s.up + (near && above ? 9 : -2.5) * dt, 0, 1);
      }
    }

    function updateCoins() {
      for (const coin of coinItems) {
        if (coin.taken) continue;
        const nx = clamp(coin.x, p.x, p.x + p.w);
        const ny = clamp(coin.y, p.y, p.y + p.h);
        if ((coin.x - nx) ** 2 + (coin.y - ny) ** 2 > 16 ** 2) continue;
        coin.taken = true;
        if (coin.trap) {
          spawnFlyer(coin.x, coin.y - 46, 44);
          trick('这个金币是假的。', coin.x, coin.y);
        } else {
          coins++;
          burst(coin.x, coin.y, '#ffd34f', 9);
          api.sound('good');
          status();
        }
      }
    }

    function updateDecoys(dt) {
      for (const d of decoys) {
        if (d.fallen) d.angle = min(PI / 2, d.angle + dt * 4.5);
        if (!d.fallen && overlap(p, d)) {
          d.fallen = true;
          trick('这面旗是纸糊的。', d.x + d.w / 2, d.y + 12);
        }
      }
    }

    function updateEnemies(dt, solidList) {
      for (const e of enemies) {
        if (!e.alive) continue;
        if (e.type === 'flyer') {
          e.t += dt;
          e.x = e.x0 + sin(e.t * 1.2) * e.range;
          e.y = e.y0 + sin(e.t * 2.4) * 9;
        } else {
          const direction = Math.sign(e.vx) || 1;
          const frontX = direction > 0 ? e.x + e.w + 2 : e.x - 2;
          const footY = e.y + e.h + 3;
          const wallAhead = solidList.some(s => frontX > s.x && frontX < s.x + s.w &&
            e.y + e.h - 3 > s.y && e.y + 3 < s.y + s.h);
          const floorAhead = solidList.some(s => frontX >= s.x && frontX <= s.x + s.w &&
            footY >= s.y && footY <= s.y + s.h + 5);
          if (wallAhead || !floorAhead) e.vx *= -1;
          else e.x += e.vx * dt;
        }
      }

      for (const e of enemies) {
        if (!e.alive || !overlap(p, e)) continue;
        const foot = p.y + p.h;
        if (p.vy > 50 && foot >= e.y - 2 && foot - e.y < 16) {
          e.alive = false;
          p.y = e.y - p.h;
          p.vy = -370;
          p.onGround = false;
          p.coyote = 0;
          burst(e.x + e.w / 2, e.y + e.h / 2, '#f5b2ca', 12);
          api.sound('hit');
        } else {
          kill();
          return;
        }
      }
    }

    function applyDamage() {
      for (const s of spikes) {
        if (s.type === 'pop' && s.up <= .4) continue;
        const hitbox = {x: s.x + 2, y: s.y - s.h * s.up, w: s.w - 4, h: s.h * s.up};
        if (overlap(p, hitbox)) {
          kill();
          return;
        }
      }
      for (const b of blocks) {
        if (b.state !== 'falling' || !overlap(p, b)) continue;
        if (b.type === 'spike' || (b.type !== 'qblock' && b.vy > 60)) {
          kill();
          return;
        }
      }
      if (p.y > LEVEL_H + 40) kill();
    }

    function kill() {
      if (p.dead || rescuing || finished) return;
      p.dead = true;
      p.death = .85;
      p.vy = -290;
      p.vx = -p.face * 52;
      p.riding = null;
      say('哎呀！这条命交代了。', .85);
      burst(p.x + p.w / 2, p.y + p.h / 2, '#ef7f8f', 15);
      api.sound('bad');
    }

    function beginRescue() {
      if (rescuing || finished) return;
      rescuing = true;
      rescueTime = 0;
      p.vx = 0;
      p.vy = 0;
      p.onGround = true;
      touch.left = touch.right = touch.jump = false;
      touchPointers.clear();
      notice = null;
      burst(def.goal.x + 43, def.goal.y + 28, '#f28596', 16);
      api.sound('good');
    }

    function complete() {
      if (finished) return;
      finished = true;
      completed = true;
      const timeBonus = max(0, 400 - elapsed * 2);
      const score = coins * 10 + lives * 60 + timeBonus;
      finalScore = score;
      api.end(score, true, def.name + ' 救援成功！金币 ' + coins + '×10 + 剩余命 ' + lives +
        '×60 + 时间奖励 ' + floor(timeBonus) + '。被坑 ' + traps + ' 次。', !api.duel);
    }

    function updateEffects(dt) {
      if (notice && (notice.ttl -= dt) <= 0) notice = null;
      particles = particles.filter(bit => (bit.ttl -= dt) > 0);
      for (const bit of particles) {
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
        bit.vy += 420 * dt;
      }
    }

    function updateCamera(dt) {
      const focusX = rescuing ? def.goal.x + 72 : p.x + p.w / 2;
      const tx = clamp(focusX - VIEW_W * (rescuing ? .5 : .42), 0, worldWidth - VIEW_W);
      const ty = clamp(p.y + p.h / 2 - VIEW_H * .62, 0, LEVEL_H - VIEW_H);
      cam.x += (tx - cam.x) * min(1, dt * 9);
      cam.y += (ty - cam.y) * min(1, dt * 7);
      cam.x = clamp(cam.x, 0, worldWidth - VIEW_W);
      cam.y = clamp(cam.y, 0, LEVEL_H - VIEW_H);
    }

    function updateDeath(dt) {
      p.death -= dt;
      p.vy = min(MAX_FALL, p.vy + GRAV * .7 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      updateCamera(dt);
      if (p.death > 0) return;
      lives--;
      status();
      if (lives <= 0) {
        finished = true;
        api.end(coins * 10, false, '12 条命全交代了！金币 ' + coins + '×10，被坑 ' + traps + ' 次。再试一次吧。');
      } else {
        resetWorld();
      }
    }

    function update(dt) {
      if (finished) return;
      t += dt;
      updateEffects(dt);
      if (rescuing) {
        rescueTime += dt;
        updateCamera(dt);
        if (rescueTime >= 2) complete();
        return;
      }
      if (p.dead) {
        updateDeath(dt);
        return;
      }
      elapsed += dt;
      updateMovers(dt);
      updateBlocks(dt);
      const solidList = solidSet();
      movePlayer(dt, solidList);
      updateSpikes(dt);
      updateCoins();
      updateDecoys(dt);
      updateEnemies(dt, solidList);
      if (!p.dead) applyDamage();
      if (!p.dead && overlap(p, def.goal)) beginRescue();
      if (!finished) updateCamera(dt);
    }

    function drawGround(c, s) {
      if (s.kind === 'pipe') {
        rect(c, s.x + 5, s.y + 8, s.w - 10, s.h - 8, '#58a88b', 3, '#386b65', 2);
        rect(c, s.x, s.y, s.w, 16, '#7ac39b', 4, '#386b65', 2);
        rect(c, s.x + 8, s.y + 4, 7, s.h - 8, '#b4e2b5', 3);
        return;
      }
      rect(c, s.x, s.y, s.w, s.h, '#b87556', 0, '#754b45', 1.5);
      rect(c, s.x, s.y, s.w, min(6, s.h), '#83bd77');
      rect(c, s.x, s.y + 5, s.w, 3, '#d49a67');
      if (s.kind === 'plat') {
        for (let x = s.x + 12; x < s.x + s.w; x += 24) {
          path(c, [[x - 5, s.y + 7], [x, s.y + 12], [x + 5, s.y + 7]], null, '#885341', 1.4);
        }
      } else {
        for (let x = s.x + 24; x < s.x + s.w; x += 24) {
          path(c, [[x, s.y + 8], [x, s.y + s.h]], null, '#955b49', 1);
        }
        if (s.h > 18) path(c, [[s.x, s.y + 18], [s.x + s.w, s.y + 18]], null, '#955b49', 1);
      }
    }

    function drawBlock(c, b) {
      if (b.state === 'gone') return;
      const shake = b.state === 'warning' && (b.type === 'ceil' || b.type === 'spike') ? sin(t * 70 + b.id) * 1.6 : 0;
      const bump = b.bump > 0 ? sin((.2 - b.bump) / .2 * PI) * 5 : 0;
      c.save();
      c.translate(shake, -bump);
      if (b.type === 'drop' || b.type === 'vanish') {
        drawGround(c, b);
      } else if (b.type === 'qblock') {
        rect(c, b.x, b.y, b.w, b.h, b.used ? '#a8998c' : '#f4bd45', 4, '#815747', 2);
        rect(c, b.x + 3, b.y + 3, b.w - 6, b.h - 6, b.used ? '#b9aa9b' : '#ffd86b', 2);
        text(c, b.used ? '·' : '?', b.x + b.w / 2, b.y + b.h / 2 + 1, 19, '#69424a');
      } else if (b.type === 'ceil') {
        rect(c, b.x, b.y, b.w, b.h, '#8f8b9c', 3, '#534e68', 2);
        path(c, [[b.x + 3, b.y + 5], [b.x + 12, b.y + 12], [b.x + 20, b.y + 5]], null, '#c4bdc9', 2);
        path(c, [[b.x + 2, b.y + b.h - 4], [b.x + b.w - 2, b.y + b.h - 4]], null, '#ef9a87', 3);
      } else if (b.type === 'spike') {
        if (b.state === 'idle' || b.state === 'warning') {
          path(c, [[b.x + b.w / 2, 0], [b.x + b.w / 2, b.y]], null, '#62556888', 2, false);
          for (let y = 8; y < b.y; y += 10) oval(c, b.x + b.w / 2, y, 3, 5, null, '#625568', 1);
        }
        rect(c, b.x, b.y, b.w, b.h, '#9b6689', 3, '#593f63', 2);
        for (let x = b.x + 2; x < b.x + b.w - 2; x += 8) {
          path(c, [[x, b.y + b.h - 2], [x + 4, b.y + b.h + 8], [x + 8, b.y + b.h - 2]], '#d9d7df', '#593f63', 1);
        }
      }
      c.restore();
    }

    function drawSpike(c, s) {
      rect(c, s.x - 2, s.y - 3, s.w + 4, 5, '#675363', 2);
      if (s.up <= 0) return;
      const h = s.h * s.up;
      const count = max(1, floor(s.w / 10));
      for (let i = 0; i < count; i++) {
        const x = s.x + i * s.w / count;
        path(c, [[x, s.y], [x + s.w / count / 2, s.y - h], [x + s.w / count, s.y]], '#e6dce3', '#8d5268', 1.4);
      }
      if (s.type === 'pop') rect(c, s.x, s.y + 2, s.w, 3, '#bd7b72');
    }

    function drawCoin(c, coin) {
      if (coin.taken) return;
      c.save();
      c.translate(coin.x, coin.y);
      c.scale(.4 + .6 * abs(cos(t * 4 + coin.phase)), 1);
      oval(c, 0, 0, 13, 13, '#ffd453', '#a96b39', 2);
      oval(c, 0, 0, 8, 9, '#ffe98b', '#e7a83e', 1);
      text(c, '情', 0, 1, 10, '#a65b42');
      c.restore();
      if (coin.trap) {
        path(c, [[coin.x + 10, coin.y - 12], [coin.x + 13, coin.y - 16], [coin.x + 15, coin.y - 11]], null, '#b486d1', 1.5);
      }
    }

    function drawFlag(c, flag, fake = false) {
      const angle = fake ? flag.angle : 0;
      c.save();
      c.translate(flag.x + flag.w / 2, flag.y + flag.h);
      c.rotate(angle);
      oval(c, 0, 1, 15, 4, '#6e526040');
      path(c, [[0, 0], [0, -flag.h]], null, '#72556a', 3, false);
      oval(c, 0, -flag.h, 4, 4, '#ffd465', '#805467', 1);
      path(c, [[2, -flag.h + 4], [25, -flag.h + 11], [2, -flag.h + 22]], fake && flag.fallen ? '#e7b3bd' : '#f28596', '#8a5064', 1.5);
      text(c, '情', 9, -flag.h + 13, 9, '#fff9e9');
      c.restore();
    }

    function drawEnemy(c, e) {
      if (!e.alive) return;
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
      if (e.type === 'flyer') {
        const flap = sin(t * 18 + e.x0) * 5;
        oval(c, e.x - 5, cy - 3 - flap, 10, 6, '#e8d9ff', '#755785', 1.4);
        oval(c, e.x + e.w + 5, cy - 3 + flap, 10, 6, '#e8d9ff', '#755785', 1.4);
        oval(c, cx, cy, 12, 10, '#a47aba', '#5f466f', 2);
        api.face(c, 1, cx, cy - 1, 19);
        path(c, [[e.x + 5, e.y + 3], [e.x + 8, e.y], [e.x + 11, e.y + 3]], null, '#5f466f', 1.5);
      } else {
        oval(c, cx - 5, e.y + e.h + 1, 6, 3, '#59475c');
        oval(c, cx + 5, e.y + e.h + 1, 6, 3, '#59475c');
        oval(c, cx, cy, 12, 11, '#d27d9d', '#69485e', 2);
        path(c, [[e.x + 2, e.y + 4], [e.x + 4, e.y - 4], [e.x + 8, e.y + 3]], '#d27d9d', '#69485e', 1.5);
        path(c, [[e.x + e.w - 2, e.y + 4], [e.x + e.w - 4, e.y - 4], [e.x + e.w - 8, e.y + 3]], '#d27d9d', '#69485e', 1.5);
        api.face(c, 1, cx, cy, 19);
        path(c, [[e.x + 4, e.y + 4], [e.x + 8, e.y + 6]], null, '#563d50', 1.3, false);
        path(c, [[e.x + e.w - 4, e.y + 4], [e.x + e.w - 8, e.y + 6]], null, '#563d50', 1.3, false);
      }
    }

    function drawBackground(c) {
      const sky = c.createLinearGradient(0, VIEW_Y, 0, VIEW_Y + VIEW_H);
      sky.addColorStop(0, '#a8d8ed');
      sky.addColorStop(1, '#ffe0ba');
      rect(c, 0, VIEW_Y, VIEW_W, VIEW_H, sky);
      oval(c, 395 - cam.x * .04, VIEW_Y + 42 - cam.y * .1, 30, 30, '#fff1b5');
      for (let i = 0; i < 6; i++) {
        const x = ((i * 137 - cam.x * .16) % 720 + 720) % 720 - 100;
        const y = VIEW_Y + 35 + (i % 3) * 33 - cam.y * .15;
        oval(c, x, y, 43, 10, '#fff9edaa');
        oval(c, x - 18, y - 6, 17, 12, '#fff9edaa');
        oval(c, x + 14, y - 8, 22, 15, '#fff9edaa');
      }
      const offset = -((cam.x * .24) % 240);
      for (let i = -1; i < 4; i++) {
        const x = offset + i * 240;
        path(c, [[x - 30, VIEW_Y + VIEW_H], [x + 72, VIEW_Y + 105], [x + 174, VIEW_Y + VIEW_H]], '#a9c7b3');
        path(c, [[x + 62, VIEW_Y + VIEW_H], [x + 160, VIEW_Y + 142], [x + 258, VIEW_Y + VIEW_H]], '#8fb6a5');
      }
      rect(c, 0, VIEW_Y + VIEW_H - 36, VIEW_W, 36, '#a8c78c55');
    }

    function drawWorld(c) {
      for (const z of zones) {
        rect(c, z.x, z.y, z.w, z.h, '#aa73c32b');
        rect(c, z.x, z.y, z.w, 5, '#b486d1');
        for (let x = z.x + 18; x < z.x + z.w; x += 38) {
          oval(c, x, z.y + 30 + sin(t * 3 + x) * 9, 16, 7, '#d6a4e32e');
        }
        text(c, '← 反向紫雾 →', z.x + z.w / 2, z.y + 18, 12, '#784b91');
      }
      for (const m of movers) {
        c.save();
        c.setLineDash([5, 6]);
        path(c, [[m.x0, m.y + m.h / 2], [m.x1 + m.w, m.y + m.h / 2]], null, '#6c829a88', 2, false);
        c.restore();
      }
      for (const s of solids) drawGround(c, s);
      for (const b of blocks) drawBlock(c, b);
      for (const m of movers) {
        rect(c, m.x, m.y, m.w, m.h, '#74a8ba', 5, '#45677e', 2);
        rect(c, m.x + 4, m.y + 2, m.w - 8, 3, '#c5e6dd', 1);
        text(c, m.vx > 0 ? '→' : '←', m.x + m.w / 2, m.y + m.h / 2 + 1, 12, '#fffde9');
      }
      for (const s of spikes) drawSpike(c, s);
      for (const coin of coinItems) drawCoin(c, coin);
      for (const d of decoys) drawFlag(c, d, true);
      drawFlag(c, def.goal);
      const reunionX = def.goal.x + 72;
      const goalGround = def.goal.y + def.goal.h;
      if (!rescuing) api.pet(c, 'peach', reunionX + 34, goalGround - 70 * .55, 70, 'happy', t);
      for (const e of enemies) drawEnemy(c, e);
      for (const bit of particles) {
        c.globalAlpha = min(1, bit.ttl * 3);
        oval(c, bit.x, bit.y, 3.5, 3.5, bit.color);
      }
      c.globalAlpha = 1;
      if (rescuing) {
        const progress = clamp(rescueTime / .85, 0, 1);
        const eased = 1 - (1 - progress) * (1 - progress);
        const size = 35 + 35 * eased;
        api.pet(c, 'mint', reunionX - 34, goalGround - size * .55, size, 'happy', t);
        api.pet(c, 'peach', reunionX + 34, goalGround - 70 * .55, 70, 'happy', t);
        if (rescueTime > .35) {
          const heartScale = clamp((rescueTime - .35) / .35, 0, 1) * (1 + Math.sin(t * 8) * .06);
          c.save();
          c.translate(reunionX, goalGround - 64);
          c.scale(heartScale, heartScale);
          oval(c, -7, -5, 8, 8, '#f27f98');
          oval(c, 7, -5, 8, 8, '#f27f98');
          path(c, [[-15, 0], [0, 18], [15, 0]], '#f27f98');
          oval(c, -5, -7, 2.5, 2.5, '#ffd9e2');
          c.restore();
        }
        if (rescueTime > .85) text(c, '救到一二啦！', reunionX, goalGround - 108, 16, '#d45478');
      } else {
        if (p.onGround) oval(c, p.x + p.w / 2, p.y + p.h + 2, 14, 3, '#594b5533');
        c.save();
        c.translate(p.x + p.w / 2, p.y + p.h / 2);
        if (p.dead) c.rotate((.85 - p.death) * 5 * p.face);
        c.scale(p.face, 1);
        api.pet(c, 'mint', 0, 0, 35, p.dead ? 'hurt' : !p.onGround ? 'happy' : 'idle', t);
        c.restore();
      }
    }

    function drawHud(c) {
      rect(c, 0, 0, VIEW_W, VIEW_Y, '#fff6e8');
      rect(c, 0, 136, VIEW_W, 4, '#d9a78e');
      api.face(c, 1, 35, 38, 54);
      text(c, def.name, 70, 24, 21, '#624052', 'left');
      text(c, '第 ' + (api.level || 1) + ' / 4 关', 458, 24, 13, '#9a6c73', 'right');
      text(c, def.tip, 70, 51, 12, '#8a6870', 'left');
      const cells = [
        [16, 70, 106, '♥ ' + lives + ' / 12', '#f7d4d5'],
        [130, 70, 106, '金币 ' + coins, '#f9e5ad'],
        [244, 70, 106, '被坑 ' + traps + ' 次', '#e5d7ee'],
        [358, 70, 106, floor(elapsed) + ' 秒', '#d3e8df']
      ];
      for (const [x, y, w, label, color] of cells) {
        rect(c, x, y, w, 39, color, 12, '#ffffff', 1.5);
        text(c, label, x + w / 2, y + 20, 16);
      }
      text(c, reversed ? '紫雾生效：左右输入已反转' : 'R 重开本关 · P 暂停 · 顶问号砖有惊喜', 240, 125, 12, reversed ? '#8b50a0' : '#9b7878');
    }

    function drawControls(c) {
      rect(c, 0, VIEW_Y + VIEW_H, VIEW_W, 230, '#f3ddd3');
      rect(c, 0, VIEW_Y + VIEW_H, VIEW_W, 4, '#d6a18d');
      text(c, '触屏操作', 240, 432, 13, '#956e72');
      const buttons = [
        {x: 74, y: 527, r: 46, key: 'left', label: '←'},
        {x: 172, y: 527, r: 46, key: 'right', label: '→'},
        {x: 390, y: 527, r: 50, key: 'jump', label: '跳'}
      ];
      for (const b of buttons) {
        const down = touch[b.key];
        oval(c, b.x, b.y + 5, b.r, b.r, '#b787792f');
        oval(c, b.x, b.y + (down ? 4 : 0), b.r, b.r, down ? '#efb1a7' : '#fff8eb', '#a77576', 3);
        text(c, b.label, b.x, b.y - 3 + (down ? 4 : 0), b.key === 'jump' ? 25 : 34, '#764e5d');
        if (b.key === 'jump') text(c, 'JUMP', b.x, b.y + 20 + (down ? 4 : 0), 10, '#a77c7c');
      }
      text(c, '按住移动 · 松开跳跃可短跳', 240, 592, 14, '#815f68');
      text(c, '也可以点上半屏右侧跳跃', 240, 617, 12, '#9c7a7c');
    }

    function drawCompletion(c) {
      rect(c, 0, VIEW_Y + VIEW_H, VIEW_W, 230, '#f3ddd3');
      rect(c, 0, VIEW_Y + VIEW_H, VIEW_W, 4, '#d6a18d');
      text(c, '救援成功！', 240, 451, 24, '#a64f68');
      text(c, '一二和布布团聚啦 · 本关 ' + floor(finalScore) + ' 分', 240, 482, 14, '#815f68');
      rect(c, nextButton.x, nextButton.y + 5, nextButton.w, nextButton.h, '#b787792f', 22);
      rect(c, nextButton.x, nextButton.y, nextButton.w, nextButton.h, '#ed9a91', 22, '#fff8eb', 3);
      text(c, api.level < LEVEL_DEFS.length ? '下一关' : '再玩一次', 240, 543, 24, '#fff');
      text(c, '点击按钮继续 · 也可以按空格', 240, 612, 12, '#956e72');
    }

    function drawNotice(c) {
      if (!notice) return;
      const alpha = min(1, notice.ttl * 4);
      const width = min(420, max(210, notice.text.length * 17 + 38));
      c.save();
      c.globalAlpha = alpha;
      rect(c, 240 - width / 2, 149, width, 38, '#fff9e9', 17, '#b78283', 2);
      path(c, [[225, 186], [240, 197], [253, 186]], '#fff9e9', '#b78283', 1.5);
      rect(c, 229, 185, 23, 4, '#fff9e9');
      text(c, notice.text, 240, 168, 16, '#744c5b');
      c.restore();
    }

    function draw(c) {
      c.save();
      c.lineJoin = 'round';
      c.lineCap = 'round';
      rect(c, 0, 0, 480, 640, '#f6e4d7');
      drawHud(c);
      c.save();
      c.beginPath();
      c.rect(0, VIEW_Y, VIEW_W, VIEW_H);
      c.clip();
      drawBackground(c);
      c.save();
      c.translate(-cam.x, VIEW_Y - cam.y);
      drawWorld(c);
      c.restore();
      c.restore();
      rect(c, 0, VIEW_Y, VIEW_W, VIEW_H, null, 0, '#8f6874', 2);
      drawNotice(c);
      if (completed && !api.duel) drawCompletion(c);
      else drawControls(c);
      c.restore();
    }

    function syncTouch() {
      touch.left = touch.right = touch.jump = false;
      for (const mode of touchPointers.values()) touch[mode] = true;
    }

    function down(x, y, pointerId = 0) {
      if (completed && !api.duel) {
        if (x >= nextButton.x && x <= nextButton.x + nextButton.w && y >= nextButton.y && y <= nextButton.y + nextButton.h) api.next();
        return;
      }
      if (finished || rescuing || p.dead) return;
      let mode = null;
      if (y >= 465) {
        if (x < 124) mode = 'left';
        else if (x < 266) mode = 'right';
        else if (x > 300) mode = 'jump';
      } else if (x >= VIEW_W / 2 && y < LEVEL_H) {
        mode = 'jump';
      }
      if (!mode) return;
      touchPointers.set(pointerId, mode);
      syncTouch();
      if (mode === 'jump') requestJump();
    }

    function move(x, y, pointerId = 0) {
      const mode = touchPointers.get(pointerId);
      if (mode !== 'left' && mode !== 'right') return;
      if (y >= 465 && x < 266) touchPointers.set(pointerId, x < 124 ? 'left' : 'right');
      else touchPointers.delete(pointerId);
      syncTouch();
    }

    function up(x, y, pointerId = 0) {
      touchPointers.delete(pointerId);
      syncTouch();
    }

    function key(k) {
      if (k === 'r' || k === 'R') restart();
      else if (completed && !api.duel && (k === 'Enter' || k === ' ')) api.next();
      else if (!rescuing && jumpKeys.includes(k)) requestJump();
    }

    resetWorld();
    return {update, draw, down, move, up, key};
  });
})();
