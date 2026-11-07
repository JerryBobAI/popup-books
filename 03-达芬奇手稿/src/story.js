  /* ===================== 达芬奇的手稿 · story ===================== */
  const BOOK = {
    title: '达芬奇的手稿', sub: '夜里，图纸都醒了', coverHex: 0x1E2A44, spineHex: 0x151E34, deskPiece: 'goldStar',
    endHint: '全书完 · 明晚，还有一张没画完的图纸 · 找一找每页藏起来的铜齿轮', filmEnd: 34.0,
    starName: '铜齿轮'
  };
  const C = {
    ink: '#1E2A44', cream: '#F5F1E6', gold: '#E8B54E', coral: '#E8913C',
    brown: '#C9A97A', inkBrown: '#3B2C20', copper: '#5E8C7E', night: '#16203A', paper: '#F5F1E6'
  };
  const STORY = [
    null,
    { title: '深夜的画室', tab: '拉开手稿', hint: '拉一下纸舌头，看看谁醒了 · 点点烛火和羽毛笔',
      text: ['蜡烛灭了，门轻轻关上。', '纸堆里，忽然鼓起一个小小的包。', '一张废图纸，被剪成了小人。', '他睁开眼——是两粒墨点。'] },
    { title: '摊开的手稿', tab: '拉到底', hint: '把纸舌头拉到底，五张图纸就站起来了 · 点点每一件模型',
      text: ['皮诺拖开最大的一叠手稿。', '纸上画着五件还没做出来的东西。', '一件，两件，三件——', '它们从纸上站了起来。'] },
    { title: '屋顶上的翅膀', tab: '', dial: '转动摇柄 ↻', hint: '转动摇柄，翅膀就会扇起来 · 点点咕咕和烟囱',
      text: ['皮诺把扑翼机拖上了屋顶。', '主人画了三十年翅膀。', '一次也没飞起来。', '屋顶上，起风了。'] },
    { title: '会转的螺旋', tab: '', hint: '点一下桨叶，它转得越来越快 · 点点发条小车',
      text: ['院子里立着一根高高的螺旋桨。', '他抓住绳子，一圈一圈地升高。', '皮诺看见了整个院子。'] },
    { title: '院子里的乌龟', tab: '拉开壳盖', hint: '拉开壳盖，看看乌龟肚子里是什么 · 点点车灯和木轮',
      text: ['院子里趴着一只大乌龟，', '主人给它起名叫「乌龟」。', '掀开壳盖，里面是一整墙咬合的齿轮。', '一圈咬着一圈，谁也停不下来。'] },
    { title: '从钟楼上落下来', tab: '', dial: '转动摇柄 ↻', hint: '转动摇柄，图纸就鼓成伞 · 点钟摆和云',
      text: ['风把皮诺吹上了钟楼。', '纸翼断了。他抓住一张图纸。', '图纸的四个角卷起来，鼓成了一顶伞。'] },
    { title: '清晨的手稿', tab: '掀开稿纸', hint: '等光变暖，再看一眼那张稿纸 · 找齐七枚齿轮有惊喜',
      text: ['天快亮了，皮诺溜回桌上。', '门开了，达芬奇翻到那一页。', '纸上多了一行歪歪扭扭的小字，', '还有一个墨点脚印。', '「今晚，我们真的飞了。」', '他把笔放回桌上——明天，还有一张没画完。'] }
  ];
  const PAGE = [null,
    { a: '#2A3350', b: '#1B2340', line: 'rgba(214,226,255,.22)', star: 'rgba(232,181,78,.7)', deco: 'blueprint', ink: '#6E7EA8' },
    { a: '#3C3A4E', b: '#2A2838', line: 'rgba(240,226,200,.24)', star: 'rgba(232,181,78,.7)', deco: 'sketch', ink: '#8A8098' },
    { a: '#4A4458', b: '#33304A', line: 'rgba(238,226,206,.24)', star: 'rgba(232,181,78,.7)', deco: 'roof', ink: '#948CA8' },
    { a: '#303A5C', b: '#212A46', line: 'rgba(216,228,255,.22)', star: 'rgba(232,181,78,.75)', deco: 'stars', ink: '#7C8CB4' },
    { a: '#3A4A46', b: '#26332F', line: 'rgba(226,238,230,.22)', star: 'rgba(232,181,78,.7)', deco: 'gears', ink: '#7E9A90' },
    { a: '#3A3C5E', b: '#252A48', line: 'rgba(220,226,255,.22)', star: 'rgba(232,181,78,.75)', deco: 'clouds', ink: '#8890B8' },
    { a: '#E8D8B8', b: '#D8C09A', line: 'rgba(90,66,40,.22)', star: 'rgba(232,181,78,.8)', deco: 'dawn', ink: '#A07850' }
  ];
  const VOICES = {
    pino: { f: 990, type: 'square', lp: 2800, gap: .06, vol: .05 },
    gugu: { f: 760, type: 'sine', lp: 2100, gap: .12, vol: .05 },
    leo: { f: 220, type: 'triangle', lp: 900, spread: .16, gap: .2, vol: .055 },
    cart: { f: 420, type: 'square', lp: 1500, gap: .03, vol: .04 }
  };

  /* ---------------- printed pages + cover ---------------- */
  function pageDeco(g, s, side, rnd) {
    const d = PAGE[s].deco, ink = PAGE[s].ink;
    g.save(); g.lineCap = 'round';
    if (d === 'blueprint') {
      for (let i = 0; i < 22; i++) {
        const x = rnd() * PG_W, y = rnd() * PG_H, r = 20 + rnd() * 90;
        g.globalAlpha = .08 + rnd() * .1; g.strokeStyle = i % 3 ? ink : '#D8E4FF'; g.lineWidth = 1.6;
        g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      }
      for (let i = 0; i < 12; i++) {
        const x = rnd() * PG_W, y = rnd() * PG_H, ln = 60 + rnd() * 160;
        g.globalAlpha = .07 + rnd() * .08; g.strokeStyle = ink; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + ln, y + (rnd() - .5) * 20); g.stroke();
      }
    }
    if (d === 'sketch') for (let i = 0; i < 30; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, ln = 30 + rnd() * 60;
      g.globalAlpha = .1 + rnd() * .12; g.strokeStyle = i % 4 ? ink : '#F2E2C0'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(x, y);
      g.bezierCurveTo(x + ln * .4, y - 16, x + ln * .7, y + 16, x + ln, y); g.stroke();
    }
    if (d === 'roof') for (let i = 0; i < 34; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, w = 26 + rnd() * 20;
      g.globalAlpha = .08 + rnd() * .1; g.strokeStyle = i % 3 ? ink : '#E8DCC8'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .5, y - w * .45); g.lineTo(x + w, y); g.stroke();
    }
    if (d === 'stars') for (let i = 0; i < 44; i++) { g.globalAlpha = .14 + rnd() * .2; star4(g, rnd() * PG_W, rnd() * PG_H, 4 + rnd() * 8, i % 3 ? ink : '#F2E2B8'); }
    if (d === 'gears') for (let i = 0; i < 16; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, r = 16 + rnd() * 40, n = 8 + Math.floor(rnd() * 5);
      g.globalAlpha = .1 + rnd() * .12; g.strokeStyle = i % 3 ? ink : '#C8D8C8'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      g.beginPath(); g.arc(x, y, r * .34, 0, 7); g.stroke();
      for (let k = 0; k < n; k++) {
        const a = k / n * Math.PI * 2;
        g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        g.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)); g.stroke();
      }
    }
    if (d === 'clouds') for (let i = 0; i < 26; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, r = 24 + rnd() * 44;
      g.globalAlpha = .08 + rnd() * .1; g.fillStyle = i % 3 ? ink : '#E4E8FF';
      g.beginPath(); g.ellipse(x, y, r, r * .5, 0, 0, 7); g.fill();
    }
    if (d === 'dawn') {
      for (let i = 0; i < 26; i++) {
        const x = rnd() * PG_W, y = rnd() * PG_H, r = 30 + rnd() * 90;
        g.globalAlpha = .07 + rnd() * .09; g.fillStyle = i % 2 ? '#F2C080' : '#FFF4DC';
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      for (let i = 0; i < 16; i++) {
        const x = rnd() * PG_W, y = rnd() * PG_H, ln = 80 + rnd() * 160;
        g.globalAlpha = .07 + rnd() * .07; g.strokeStyle = ink; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + ln, y + (rnd() - .5) * 12); g.stroke();
      }
    }
    g.restore();
  }
  function linen(g, w, h, base) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.globalAlpha = .07; g.fillStyle = '#fff'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); g.globalAlpha = 1;
  }
  function cover() {
    const c = mk(PG_W, PG_H), g = c.getContext('2d');
    linen(g, PG_W, PG_H, '#1E2A44');
    // 四角：手稿草图的圆弧与刻度线
    g.strokeStyle = 'rgba(232,181,78,.45)'; g.lineWidth = 3;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      g.save(); g.translate(sx > 0 ? 66 : PG_W - 66, sy > 0 ? 66 : PG_H - 66); g.scale(sx, sy);
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, 0, 92 - k * 26, Math.PI * .1, Math.PI * .55); g.stroke(); }
      for (let k = 0; k < 5; k++) { const a = .2 + k * .17; g.beginPath(); g.moveTo(Math.cos(a) * 86, Math.sin(a) * 86); g.lineTo(Math.cos(a) * 100, Math.sin(a) * 100); g.stroke(); }
      g.restore();
    }
    // 中央圆窗：月光里的画室
    const cx = PG_W / 2, cy = 782, R = 372;
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const gr = g.createLinearGradient(0, cy - R, 0, cy + R); gr.addColorStop(0, '#2A3358'); gr.addColorStop(.6, '#1E2A44'); gr.addColorStop(1, '#C9A97A');
    g.fillStyle = gr; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const s = R * 2 * 1.02 / Math.max(IM.cover.width, IM.cover.height);
    g.drawImage(IM.cover, cx - IM.cover.width * s / 2, cy - IM.cover.height * s / 2, IM.cover.width * s, IM.cover.height * s);
    g.restore();
    g.strokeStyle = C.gold; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R + 6, 0, 7); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R + 22, 0, 7); g.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; star4(g, cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), 9, C.gold); }
    g.lineWidth = 5; g.strokeRect(48, 48, PG_W - 96, PG_H - 96);
    g.font = `100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#101A30'; g.fillText(BOOK.title, PG_W / 2 + 5, 196); g.fillStyle = '#F2E2A8'; g.fillText(BOOK.title, PG_W / 2, 191);
    g.font = `36px ${FONT}`; g.fillStyle = '#E5D6A0'; g.fillText(BOOK.sub, PG_W / 2, 286);
    g.font = `30px ${FONT}`; g.fillStyle = 'rgba(232,216,170,.85)'; g.fillText('· 翻开它 ·', PG_W / 2, PG_H - 122);
    grain(g, PG_W, PG_H, .06);
    return c;
  }
  function backCover() { const c = mk(256, 360), g = c.getContext('2d'); linen(g, 256, 360, '#1E2A44'); grain(g, 256, 360, .08); return c; }

  /* ---------------- extra paper bits ---------------- */
  function storyExtras() { }
  // golden motes drifting up through a layer
  function motes(sp, ly, rate, cols, o = {}) {
    let acc = 0;
    sp.fx.push(dt => { if (sp.alpha < Math.PI * .9) return; acc += dt * rate; while (acc > 1) { acc--; const right = Math.random() < .5, pnl = right ? ly.R : ly.Lg; emit(pnl, (right ? 1 : -1) * (.05 + Math.random() * .9) * ly.L, (o.y0 || .05) * ly.H + Math.random() * (o.yh || .6) * ly.H, .05, { kind: o.kind || 'glow', vy: o.vy == null ? .03 : o.vy, vx: (Math.random() - .5) * .03, drag: .1, size: o.size || .022, life: 2.5 + Math.random() * 2, twinkle: 6, color: cols[Math.floor(Math.random() * cols.length)], op: o.op || .9 }); } });
  }
  // little sparkles left behind by something that moves
  function trailOf(sp, m, every = .12, col = 0xFFE9A8, size = .02) { let acc = 0; sp.fx.push(dt => { if (sp.alpha < Math.PI * .9 || !m.visible || m.scale.y < .2) return; acc += dt; if (acc > every) { acc = 0; emit(m.parent, m.position.x, m.position.y, m.position.z + .002, { vy: -.02, size, life: .8, twinkle: 12, color: col }); } }); }
  // painted backdrop for a layer canvas
  function skyGrad(g, w, h, top, mid, bot) {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(.52, mid); gr.addColorStop(1, bot);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  // 跨页立板两侧的雾气柔边：衔接居中主景与程序天空
  function mistEdge(g, w, h, col) {
    for (const x of [0, w]) {
      const rx = w * .26;
      const gr = g.createRadialGradient(x, h * .45, 0, x, h * .45, rx);
      gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x - rx, 0, rx * 2, h);
    }
  }
  // 程序云朵一朵
  function puffCloud(g, x, y, s, col) {
    g.fillStyle = col;
    for (const [dx, dy, r] of [[-1, .15, .55], [0, -.25, .75], [1, .1, .6], [.4, .3, .5], [-.5, .35, .45]]) {
      g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * s * .72, 0, 0, 7); g.fill();
    }
  }
  // 铜色齿轮（画进层里的小装饰）
  function gearRing(g, x, y, r, col, a = 1) {
    g.save(); g.globalAlpha = a; g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 2;
    const n = Math.max(8, Math.round(r / 5));
    g.beginPath();
    for (let k = 0; k < n; k++) {
      const a0 = k / n * Math.PI * 2, a1 = (k + .5) / n * Math.PI * 2;
      g.lineTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r);
      g.lineTo(x + Math.cos(a0 + .06) * (r + 8), y + Math.sin(a0 + .06) * (r + 8));
      g.lineTo(x + Math.cos(a1 - .06) * (r + 8), y + Math.sin(a1 - .06) * (r + 8));
      g.lineTo(x + Math.cos(a1) * r, y + Math.sin(a1) * r);
    }
    g.closePath(); g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(x, y, r * .28, 0, 7); g.fill();
    g.beginPath(); g.arc(x, y, r * .74, 0, 7); g.lineWidth = r * .16; g.stroke();
    g.restore();
  }

  /* ---------------- pop-up layers (art) ---------------- */
  const ART = {
    1() {   // 深夜的画室：立板=月光画室墙；中景=工作台；前景=手稿纸堆、烛台、羽毛笔
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        // 画室墙本身就是一张异形立板：不做底，只放墙，四周留透明
        place(g, 'studioWall', w * .5, h * .995, h * .96, { rim: 0 });
        an.cat = [w * .385, h * .52];
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 'bench', w * .5, h * 1.0, h * .6, { rim: 0 });
        an.bench = [w * .5, h * 1.02];
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.pile = [w * .38, h * .995];
        an.candle = [w * .8, h * .965];
        an.quill = [w * .62, h * .97];
        an.leo = [w * .72, h * .995];
      }
      return { layers: [B, M, F], an };
    },
    2() {   // 摊开的手稿：立板=大桌面与画架；中景=摊开的手稿；前景=五件小模型
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        skyGrad(g, w, h, '#2A2440', '#3C3A4E', '#221E30');
        starField(g, w * .02, h * .03, w * .96, h * .3, 22, 29);
        place(g, 'desk', w * .5, h * 1.12, h * 1.42, { rim: 0 });
        mistEdge(g, w, h, 'rgba(38,32,52,.92)');
        an.easel = [w * .84, h * .96];
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 'sheets', w * .46, h * 1.04, h * 1.06, { rim: 0 });
        an.sheets = [w * .46, h * .96];
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.m = [
          [w * .2, h * .93], [w * .33, h * .9], [w * .46, h * .93],
          [w * .59, h * .9], [w * .72, h * .93]
        ];
        an.pino = [w * .9, h * .985];
        an.gugu = [w * .12, h * .2];
      }
      return { layers: [B, M, F], an };
    },
    3() {   // 屋顶上的翅膀：立板=远处屋顶与月亮；中景=屋顶斜坡；前景=扑翼机
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        skyGrad(g, w, h, '#1A2244', '#2A3158', '#141A34');
        moon(g, w * .78, h * .18, h * .09);
        starField(g, w * .02, h * .02, w * .96, h * .34, 34, 41);
        place(g, 'townscape', w * .5, h * 1.02, h * 1.06, { rim: 0 });
        mistEdge(g, w, h, 'rgba(24,30,62,.9)');
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 'roof', w * .48, h * 1.12, h * 1.5, { rim: 0 });
        an.roof = [w * .48, h * .9];
        an.chimney = [w * .12, h * .34];
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.body = [w * .48, h * .8];
        an.crank = [w * .34, h * .72];
        an.gugu = [w * .62, h * .5];
      }
      return { layers: [B, M, F], an };
    },
    4() {   // 会转的螺旋：立板=星空远树；中景=院墙与树；前景=螺旋立柱与桨叶
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        skyGrad(g, w, h, '#141C3C', '#222C52', '#101628');
        starField(g, w * .02, h * .02, w * .96, h * .4, 44, 53);
        place(g, 'nightTrees', w * .5, h * 1.04, h * 1.16, { rim: 0 });
        mistEdge(g, w, h, 'rgba(18,24,52,.9)');
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 'yardWall', w * .5, h * 1.06, h * .92, { rim: 0 });
        an.tree = [w * .8, h * 1.0];
        an.cart = [w * .031, h * .563];   // 原来是 .16/1.0：落在左页右下角，整只被文字卡压住看不见
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.tower = [w * .44, h * .99];
        an.rotor = [w * .44, h * .2];
        an.pino = [w * .56, h * .8];
      }
      return { layers: [B, M, F], an };
    },
    5() {   // 院子里的乌龟：立板=葡萄架院墙；中景=车体与木轮；前景=壳盖与齿轮
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        skyGrad(g, w, h, '#1C2A3C', '#2C3A3C', '#141C24');
        starField(g, w * .02, h * .02, w * .96, h * .22, 20, 61);
        place(g, 'grapeWall', w * .5, h * 1.04, h * 1.02, { rim: 0 });
        mistEdge(g, w, h, 'rgba(22,32,40,.9)');
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 'turtleBody', w * .52, h * 1.06, h * 1.02, { rim: 0 });
        an.wheel = [w * .3, h * .96];
        an.lamp = [w * .8, h * .78];
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.shell = [w * .52, h * .96];
        an.pino = [w * .82, h * .99];
        an.cart = [w * .031, h * .563];   // 同上：原 .12/.99 压在文字卡上
      }
      return { layers: [B, M, F], an };
    },
    6() {   // 从钟楼上落下来：立板=夜空与云；中景=钟楼尖顶；前景=图纸伞
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        skyGrad(g, w, h, '#101A34', '#1E2848', '#0C1226');
        moon(g, w * .84, h * .16, h * .085);
        starField(g, w * .02, h * .02, w * .96, h * .5, 40, 71);
        place(g, 'nightClouds', w * .5, h * 1.06, h * 1.24, { rim: 0 });
        mistEdge(g, w, h, 'rgba(16,26,52,.9)');
        an.cloud = [w * .18, h * .42];
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 'towerTop', w * .46, h * 1.1, h * 1.5, { rim: 0 });
        an.face = [w * .46, h * .42];
        an.pendulum = [w * .46, h * .66];
        an.cornice = [w * .5, h * 1.02];
        an.gugu = [w * .84, h * .96];
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.chute = [w * .5, h * .5];
        an.pino = [w * .5, h * .86];
      }
      return { layers: [B, M, F], an };
    },
    7() {   // 清晨的手稿：立板=晨窗；中景=工作台；前景=那张稿纸
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        skyGrad(g, w, h, '#F2D9AE', '#E8C79A', '#C9A97A');
        place(g, 'dawnWindow', w * .5, h * 1.08, h * 1.3, { rim: 0 });
        mistEdge(g, w, h, 'rgba(242,222,186,.9)');
        an.window = [w * .3, h * .34];
        an.pigeon = [w * .74, h * .24];
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 'bench', w * .5, h * 1.0, h * .6, { rim: 0 });
        an.cup = [w * .18, h * .9];
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.page = [w * .42, h * .62];
        an.hand = [w * .44, h * .86];
        an.leo = [w * .82, h * 1.0];
      }
      return { layers: [B, M, F], an };
    }
  };

  /* ---------------- spreads: pieces + behaviour ---------------- */
  const lx = (ly, px) => local(ly, px, 0).x, ly_ = (ly, py) => local(ly, 0, py).y;
  const SPREADS = {
    1(sp, A) {   // 深夜的画室：拉纸舌头，纸堆鼓起，皮诺从纸里钻出来
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.leo = piece(Bk, 'leoBack', Bk.cw * .87, Bk.ch * .995, Bk.ch * .68, { dz: .008 });
      sp.pile = piece(Fr, 'pileFlat', an.pile[0], an.pile[1], fh * .56, { dz: .022 });
      sp.bulge = piece(Fr, 'pileBulge', an.pile[0], an.pile[1], fh * .56, { dz: .026 });
      sp.bulge.scale.setScalar(.001);
      sp.pino = piece(Fr, 'pinoOut', an.pile[0], an.pile[1], fh * .68, { dz: .03 });
      sp.candle = piece(Fr, 'candle', an.candle[0], an.candle[1], fh * .52, { dz: .03 });
      sp.quill = piece(Fr, 'quill', an.quill[0], an.quill[1], fh * .34, { dz: .028 });
      sp.cat = piece(Bk, 'catEyes', an.cat[0], an.cat[1], 76, { dz: .02, ax: .5, ay: .5 });
      sp.cat.visible = false;
      const fl = local(Fr, an.candle[0], an.candle[1] - fh * .47);
      sp.flame = addSprite(fl.panel, sparkTex, 0xFFB85A, true, .9);
      sp.flame.position.set(fl.x, fl.y, .031); sp.flame.scale.setScalar(.055);
      sp.k = 0; sp.came = false; sp.lit = true; sp.flick = 0; sp.quillT = -1; sp.catT = -1; sp.saidPop = false;
      motes(sp, Md, 1.1, [0xFFE9A8, 0xC9D8F0], { y0: .1, yh: .5, op: .7 });
      const puff = smoke(Fr, an.candle[0], an.candle[1] - fh * .45, { n: 6, gain: () => (sp.lit ? 0 : 1), rise: .12, s1: .05 });
      sp.fx.push(puff);
      const pop = () => { if (sp.p < .85) { sp.pT = 1; return; } if (sp.came) return; sp.came = true;
        burstAt(sp.bulge, { dy: .1, n: 16, speed: .18, size: .022, life: .9, colors: [0xF5F1E6, 0xE8B54E, 0xC9A97A] });
        SFX.noise({ type: 'bandpass', f: 1900, dur: .28, vol: .09, q: .7 });
        SFX.tone({ f: 560, f2: 900, dur: .2, vol: .045, type: 'triangle' }); };
      sp.taps.push(
        { m: sp.pile, act: pop },
        { m: sp.bulge, act: pop },
        { m: sp.pino, say: ['他们都睡了吗？', '纸好凉。', '今晚做点什么吧。'], snd: 'pino', act: () => { startHop(sp.pino); } },
        { m: sp.candle, act: () => {
            sp.lit = !sp.lit;
            if (sp.lit) { SFX.tone({ f: 620, f2: 880, dur: .12, vol: .04 }); }
            else { SFX.noise({ type: 'highpass', f: 2600, dur: .35, vol: .06 }); }
          } },
        { m: sp.quill, act: () => { sp.quillT = 0; SFX.tone({ f: 420, f2: 300, dur: .16, vol: .04, type: 'triangle' }); } },
        { m: sp.cat, act: () => { sp.catT = 1.6; SFX.tone({ f: 900, f2: 1300, dur: .1, vol: .035 }); } }
      );
      const catHot = hotspot(Bk, an.cat[0], an.cat[1], 240, 160);
      sp.taps.push({ m: catHot, act: () => { sp.catT = 1.6; SFX.tone({ f: 900, f2: 1300, dur: .1, vol: .035 }); } });
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        const bq = U.clamp((k - .04) / .34, 0, 1);
        sp.bulge.scale.setScalar(Math.max(.001, U.easeOutBack(bq, 2.1)));
        const pq = U.clamp((k - .34) / .6, 0, 1);
        sp.pino.position.y = sp.pino.userData.base.y - (1 - U.smooth(pq)) * (fh * .38 * Fr.H / Fr.ch);
        sp.pino.rotation.z = Math.sin(pq * Math.PI) * .05;
        sp.pino.visible = pq > .01;
        if (pq > .92 && !sp.saidPop && sp.came) { sp.saidPop = true; say(sp.pino, '纸好凉。今晚做点什么吧。'); voice('pino'); }
        if (pq < .3) sp.saidPop = false;
        // 烛火：摇曳 + 明灭
        sp.flick = Math.max(0, sp.flick - dt);
        const fa = sp.lit ? (1 + Math.sin(t * 9) * .12 + Math.sin(t * 23) * .06) : 0;
        sp.flame.material.opacity = .9 * fa;
        sp.flame.scale.setScalar(.055 * (.7 + fa * .35) * (sp.flick > 0 ? 1.7 : 1));
        sp.flame.position.x = fl.x + Math.sin(t * 7) * .002;
        sp.quillT = Math.max(0, sp.quillT - dt);
        if (sp.quillT > 0) { const q = 1 - sp.quillT / .9; sp.quill.rotation.z = Math.sin(q * Math.PI * 2) * .35 * Math.sin(Math.min(1, q * 1.4) * Math.PI); }
        else sp.quill.rotation.z = Math.sin(t * .9) * .012;
        sp.catT = Math.max(0, sp.catT - dt);
        sp.cat.visible = sp.catT > 0;
        if (sp.cat.visible) sp.cat.scale.setScalar(1 + Math.sin(t * 26) * .12);
        hop(sp.pino, dt);
      };
      sp.onPull = on => { if (on) [0, .28, .56, .84].forEach(d => SFX.noise({ type: 'lowpass', f: 620, dur: .06, vol: .1, delay: d })); };
      hiddenStar(sp, Bk, Bk.cw * .19, Bk.ch * .7, 46);
    },
    2(sp, A) {   // 摊开的手稿：拉到底，五件模型依次从纸上站起来
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.easel = piece(Bk, 'easel', Bk.cw * .84, Bk.ch * .99, Bk.ch * .58, { dz: .01 });
      const MK = [['mFlyer', '扑翼机'], ['mScrew', '螺旋桨'], ['mTank', '装甲车'], ['mChute', '降落伞'], ['clockCart', '发条车']];
      sp.models = MK.map(([key, name], i) => {
        const m = piece(Fr, key, an.m[i][0], an.m[i][1], fh * .42, { dz: .02 + i * .0018 });
        m.scale.setScalar(.001); m.userData.name = name; m.userData.up = false; return m;
      });
      sp.pino = piece(Fr, 'pinoDesk', an.pino[0], an.pino[1], fh * .34, { dz: .034 });
      sp.gugu = piece(Fr, 'guguLand', an.gugu[0], an.gugu[1], fh * .16, { dz: .036, ax: .5, ay: .5 });
      sp.gugu.visible = false; sp.guguT = -1; sp.shrug = 0;
      motes(sp, Md, 1.8, [0xFFE9A8, 0xF5E8C8], { y0: .1, yh: .55 });
      sp.taps.push(
        { m: sp.pino, say: ['这个能飞吗？', '这个像乌龟。', '今晚，我们把它们做出来。'], snd: 'pino', act: () => { sp.shrug = 1.2; } },
        { m: sp.gugu, say: ['咕——'], snd: 'gugu', act: () => { if (sp.guguT < 0) { sp.guguT = 0; } } }
      );
      sp.models.forEach((m, i) => sp.taps.push({ m, say: ['这是' + m.userData.name + '。', m.userData.name + '，还只是个样子。'], snd: 'pino',
        act: () => { burstAt(m, { dy: .06, n: 8, speed: .12, size: .018, life: .7, colors: [0xFFE9A8, 0xFFFFFF] }); } }));
      const guguHot = hotspot(Fr, an.gugu[0], an.gugu[1], 220, 200);
      sp.taps.push({ m: guguHot, act: () => { if (sp.guguT < 0) sp.guguT = 0; } });
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        sp.models.forEach((m, i) => {
          const q = U.clamp((k - i * .14) / .34, 0, 1);
          m.scale.setScalar(Math.max(.001, U.easeOutBack(q, 2.2)));
          m.visible = q > .01;
          m.position.y = m.userData.base.y - (1 - U.smooth(q)) * (fh * .12 * Fr.H / Fr.ch);
          m.rotation.z = Math.sin(t * 1.2 + i) * .015 * q;
          if (q >= .99 && !m.userData.up) {
            m.userData.up = true;
            burstAt(m, { dy: .05, n: 12, speed: .14, size: .018, life: .8, colors: [0xFFE9A8, 0xFFFFFF, 0xE8B54E] });
            chime([784, 988, 1175]);
          }
          if (q < .5) m.userData.up = false;
        });
        sp.shrug = Math.max(0, sp.shrug - dt);
        sp.pino.rotation.z = Math.sin(t * 2) * .02 + Math.sin(t * 14) * .05 * sp.shrug;
        if (sp.guguT >= 0) {
          sp.guguT += dt / 1.1; const q = Math.min(1, sp.guguT);
          sp.gugu.visible = true;
          sp.gugu.scale.setScalar(Math.max(.001, U.easeOutBack(q, 2)));
          sp.gugu.position.y = sp.gugu.userData.base.y + (1 - U.smooth(q)) * .12;
          sp.gugu.rotation.z = Math.sin(q * Math.PI * 2) * .1;
          if (q >= 1) { sp.guguT = -1; say(sp.gugu, '咕——'); voice('gugu'); }
        }
        hop(sp.pino, dt);
      };
      sp.onPull = on => { if (on) [0, .2, .4, .6, .8].forEach((d, i) => SFX.tone({ f: 523 * Math.pow(1.12, i), dur: .04, rel: .7, vol: .05, delay: d })); };
      hiddenStar(sp, Bk, Bk.cw * .72, Bk.ch * .78, 46);
    },
    3(sp, A) {   // 屋顶上的翅膀：转动摇柄，两只翅膀一上一下地扇
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.body = piece(Fr, 'ornitho', an.body[0], an.body[1], fh * .62, { dz: .018 });
      sp.wingD = piece(Fr, 'wingDown', an.body[0], an.body[1], fh * .62, { dz: .012 });
      sp.wingU = piece(Fr, 'wingUp', an.body[0], an.body[1], fh * .62, { dz: .0126 });
      sp.wingU.scale.setScalar(.001);
      sp.crank = piece(Fr, 'pinoCrank', an.crank[0], an.crank[1], fh * .42, { dz: .03 });
      sp.gugu = piece(Fr, 'guguPerch', an.gugu[0], an.gugu[1], fh * .16, { dz: .028 });
      sp.gugu.visible = false;
      sp.flapK = 0; sp.guguT = -1; sp.smokeT = 0;
      makeDial(sp, 'goldStar', .52, ZF - .2, .2);
      motes(sp, Md, 1.4, [0xFFE9A8, 0xD8E4F0], { y0: .15, yh: .5 });
      sp.taps.push(
        { m: sp.crank, say: ['一圈，两圈——再快一点！', '转起来啦！'], snd: 'pino', act: () => { sp.spin += 3; } },
        { m: sp.body, act: () => { startHop(sp.body); SFX.tone({ f: 300, f2: 220, dur: .18, vol: .04, type: 'triangle' }); } },
        { m: sp.gugu, say: ['咕——'], snd: 'gugu', act: () => { startHop(sp.gugu); } }
      );
      const chimHot = hotspot(Md, an.chimney[0], an.chimney[1], 200, 200);
      sp.taps.push({ m: chimHot, act: () => { sp.smokeT = 1.6; SFX.noise({ type: 'lowpass', f: 500, dur: .5, vol: .08 }); } });
      sp.update = (dt, t) => {
        dialStep(sp, dt);
        sp.flapK = U.clamp(sp.dialTotal / (Math.PI * 5), 0, 1);
        const sw = Math.sin(sp.angle * 2.4);
        const up = sw > 0 && Math.abs(sp.spin) > .25 || Math.abs(sp.spin) > .9;
        sp.wingU.scale.setScalar(up ? 1 : .001);
        sp.wingD.scale.setScalar(up ? .001 : 1);
        sp.wingU.visible = up; sp.wingD.visible = !up;
        const beat = Math.sin(t * 18) * .012 * Math.min(2, Math.abs(sp.spin));
        sp.body.rotation.z = beat * .5;
        sp.crank.rotation.z = sp.angle * .7;
        sp.crank.position.y = sp.crank.userData.base.y + Math.abs(Math.sin(sp.angle)) * .004;
        if (Math.abs(sp.spin) > 1.2 && Math.random() < dt * 22) {
          const pnl = Math.random() < .5 ? Fr.Lg : Fr.R;
          emit(pnl, (Math.random() - .5) * Fr.L * 1.4, Fr.H * (.4 + Math.random() * .3), .02, { kind: 'dust', vx: -.14, vy: .01, size: .03, life: .7, color: 0xE8F0FF });
        }
        if (sp.dialTotal > Math.PI * 2.5 && sp.guguT < 0 && !sp.gugu.visible) { sp.guguT = 0; }
        if (sp.guguT >= 0) {
          sp.guguT += dt / .9; const q = Math.min(1, sp.guguT);
          sp.gugu.visible = true;
          sp.gugu.scale.setScalar(Math.max(.001, U.easeOutBack(q, 2)));
          sp.gugu.position.y = sp.gugu.userData.base.y + (1 - U.smooth(q)) * .18;
          if (q >= 1) { sp.guguT = -1; say(sp.gugu, '咕——'); voice('gugu'); }
        }
        sp.smokeT = Math.max(0, sp.smokeT - dt);
        hop(sp.gugu, dt);
      };
      hiddenStar(sp, Bk, Bk.cw * .1, Bk.ch * .3, 46);
    },
    4(sp, A) {   // 会转的螺旋：点一下桨叶，转速加快，皮诺跟着升高
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.tree = piece(Md, 'tree', an.tree[0], an.tree[1], Md.ch * .8, { dz: .012 });
      sp.tower = piece(Fr, 'screwTower', an.tower[0], an.tower[1], fh * .9, { dz: .016 });
      sp.rotor = piece(Fr, 'rotor', an.rotor[0], an.rotor[1], fh * .27, { dz: .03, ax: .5, ay: .5 });
      sp.pino = piece(Fr, 'pinoFall', an.pino[0], an.pino[1], fh * .52, { dz: .034 });
      sp.pinoGlow = glow(Fr, an.pino[0], an.pino[1] - fh * .24, .36, 0xFFD9A0, .18);
      sp.pinoGlow.userData.base = sp.pinoGlow.position.clone();
      sp.cart = piece(Fr, 'clockCart', an.cart[0], an.cart[1], fh * .26, { dz: .03 });
      sp.cat = piece(Md, 'catTree', Md.cw * .8, Md.ch * .4, Md.ch * .2, { dz: .02 });
      sp.cat.visible = false;
      sp.spd = 0; sp.lift = 0; sp.catT = -1; sp.cartT = -1; sp.saidHigh = false;
      motes(sp, Md, 1.2, [0xFFE9A8, 0xCFE0F0], { y0: .1, yh: .55 });
      const kick = () => { sp.spd = Math.min(4.2, sp.spd + 1.5); SFX.noise({ type: 'bandpass', f: 900, dur: .35, vol: .09, q: .6 }); SFX.tone({ f: 380, f2: 620, dur: .2, vol: .04 }); };
      sp.taps.push(
        { m: sp.rotor, act: kick },
        { m: sp.pino, say: ['好高……别往下看。', '我看见整个院子了！'], snd: 'pino', act: () => { kick(); } },
        { m: sp.cart, say: ['咔哒。'], snd: 'cart', act: () => { sp.cartT = 0; } },
        { m: sp.cat, act: () => { startHop(sp.cat); SFX.tone({ f: 880, f2: 1100, dur: .1, vol: .04 }); } }
      );
      const rotHot = hotspot(Fr, an.rotor[0], an.rotor[1], fh * .5, fh * .5);
      sp.taps.push({ m: rotHot, act: kick });
      const treeHot = hotspot(Md, Md.cw * .8, Md.ch * .45, 260, 300);
      sp.taps.push({ m: treeHot, act: () => { sp.catT = 1.4; sp.cat.visible = true; } });
      sp.update = (dt, t) => {
        sp.spd = Math.max(0, sp.spd - dt * .5);
        sp.rotor.rotation.z += sp.spd * dt * 7;
        sp.tower.rotation.z = Math.sin(t * .8) * .006 + sp.spd * .002;
        sp.tree.rotation.z = Math.sin(t * .7) * .012 + sp.spd * .0035;
        const target = U.clamp(sp.spd / 3.4, 0, 1);
        sp.lift = U.lerp(sp.lift, target, 1 - Math.exp(-dt * 1.6));
        sp.pino.position.y = sp.pino.userData.base.y + sp.lift * (fh * .3 * Fr.H / Fr.ch);
        sp.pinoGlow.position.y = sp.pinoGlow.userData.base.y + sp.lift * (fh * .3 * Fr.H / Fr.ch);
        sp.pinoGlow.material.opacity = .12 + .06 * Math.sin(t * 1.7) + sp.lift * .08;
        sp.pino.rotation.z = Math.sin(t * 3) * .05 * sp.lift;
        if (sp.lift > .8 && !sp.saidHigh) { sp.saidHigh = true; say(sp.pino, '好高……别往下看。'); voice('pino'); }
        if (sp.lift < .3) sp.saidHigh = false;
        if (sp.spd > 1 && Math.random() < dt * 14) {
          emit(Fr.R, sp.rotor.position.x + (Math.random() - .5) * .05, sp.rotor.position.y, .02, { vy: -.02, vx: -.05, size: .02, life: .7, color: 0xE8F0FF });
        }
        if (sp.cartT >= 0) {
          sp.cartT += dt / 1.6; const q = Math.min(1, sp.cartT);
          sp.cart.rotation.z = Math.sin(q * Math.PI * 6) * .18 * (1 - q);
          if (q >= 1) { sp.cartT = -1; sp.cart.rotation.z = 0; }
        }
        sp.catT = Math.max(0, sp.catT - dt);
        sp.cat.visible = sp.catT > 0;
        if (sp.cat.visible) sp.cat.scale.setScalar(1 + Math.sin(t * 3) * .05);
        hop(sp.cart, dt);
      };
      hiddenStar(sp, Md, Md.cw * .06, Md.ch * .4, 46);
    },
    5(sp, A) {   // 院子里的乌龟：拉开壳盖，一整墙齿轮咬合着转
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.wheel = piece(Md, 'wheel', an.wheel[0], an.wheel[1], Md.ch * .34, { dz: .02, ax: .5, ay: .5 });
      sp.lamp = piece(Md, 'lamp', an.lamp[0], an.lamp[1], Md.ch * .2, { dz: .022 });
      sp.gears = piece(Fr, 'gearsIn', an.shell[0], an.shell[1] - fh * .04, fh * .36, { dz: .018 });
      sp.shellC = piece(Fr, 'shellC', an.shell[0], an.shell[1], fh * .5, { dz: .026 });
      sp.shellO = piece(Fr, 'shellO', an.shell[0], an.shell[1], fh * .5, { dz: .0266 });
      sp.shellO.scale.setScalar(.001);
      sp.pino = piece(Fr, 'pinoLift', an.pino[0], an.pino[1], fh * .34, { dz: .032 });
      sp.cart = piece(Fr, 'clockCart', an.cart[0], an.cart[1], fh * .18, { dz: .032 });
      sp.lampK = 0; sp.wheelSpin = 0; sp.saidGear = false; sp.liftT = 0;
      motes(sp, Md, 1.1, [0xFFE9A8, 0xD8E8D8], { y0: .15, yh: .5 });
      sp.taps.push(
        { m: sp.pino, say: ['原来你也是纸做的。', '里面是什么呀？'], snd: 'pino', act: () => { sp.liftT = 1.2; } },
        { m: sp.wheel, act: () => { sp.wheelSpin = 1.2; SFX.tone({ f: 240, f2: 180, dur: .2, vol: .045, type: 'triangle' }); } },
        { m: sp.lamp, act: () => { sp.lampK = 1; SFX.tone({ f: 1046, dur: .06, rel: .9, vol: .04 }); } },
        { m: sp.cart, say: ['咔哒。'], snd: 'cart', act: () => { startHop(sp.cart); SFX.tone({ f: 420, dur: .05, vol: .04 }); } },
        { m: sp.shellC, act: () => { sp.pT = 1; } },
        { m: sp.shellO, act: () => { sp.pT = 0; } }
      );
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        sp.shellO.scale.setScalar(Math.max(.001, U.easeOutBack(k, 2)));
        sp.shellC.scale.setScalar(Math.max(.001, 1 - k));
        sp.shellO.visible = k > .02; sp.shellC.visible = k < .98;
        sp.gears.scale.setScalar(Math.max(.001, U.clamp((k - .25) / .5, 0, 1)));
        sp.gears.rotation.z = Math.sin(t * .4) * .01;
        if (k > .55 && !sp.saidGear) { sp.saidGear = true; FXS.flash = Math.max(FXS.flash, .1); chime([523, 659, 784]); say(sp.pino, '原来你也是纸做的。'); voice('pino'); }
        if (k < .3) sp.saidGear = false;
        if (k > .5) {
          const dir = Math.sin(t * 1.6);
          sp.shellO.rotation.z = Math.sin(t * .9) * .015;
          if (Math.random() < dt * 3) emit(Fr.R, sp.gears.position.x + (Math.random() - .5) * .18, sp.gears.position.y + (Math.random() - .5) * .1, .02, { kind: 'glow', size: .016, life: 1.4, twinkle: 8, color: 0xE8B54E, vy: .01 });
        }
        sp.wheelSpin = Math.max(0, sp.wheelSpin - dt);
        sp.wheel.rotation.z += (sp.wheelSpin > 0 ? 3.5 : .12) * dt;
        sp.lampK = Math.max(0, sp.lampK - dt * .8);
        sp.liftT = Math.max(0, sp.liftT - dt);
        sp.pino.position.y = sp.pino.userData.base.y + (sp.liftT > 0 ? Math.sin(sp.liftT * 6) * .008 : 0);
        hop(sp.cart, dt);
      };
      sp.onPull = on => { if (on) { SFX.noise({ type: 'lowpass', f: 700, dur: .08, vol: .11 }); chime([392, 523, 659]); } };
      hiddenStar(sp, Bk, Bk.cw * .86, Bk.ch * .62, 46);
    },
    6(sp, A) {   // 从钟楼上落下来：转动转盘，图纸鼓成伞，皮诺缓缓下降
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.face = piece(Md, 'clockFace', an.face[0], an.face[1], Md.ch * .34, { dz: .022, ax: .5, ay: .5 });
      sp.pend = piece(Md, 'pendulum', an.pendulum[0], an.pendulum[1], Md.ch * .44, { dz: .02, ax: .5, ay: 0 });
      sp.gugu = piece(Md, 'guguPerch', Md.cw * .84, Md.ch * .98, Md.ch * .16, { dz: .024 });
      sp.chuteD = piece(Fr, 'chuteDome', an.chute[0], an.chute[1], fh * .55, { dz: .03, ax: .5, ay: .5 });
      sp.chuteD.scale.setScalar(.001);
      sp.pino = piece(Fr, 'pinoFall', an.pino[0], an.pino[1], fh * .3, { dz: .034 });
      sp.openK = 0; sp.pendA = 0; sp.guguT = -1; sp.saidFall = false;
      makeDial(sp, 'goldStar', .52, ZF - .2, .2);
      motes(sp, Md, 1.0, [0xD8E4FF, 0xFFE9A8], { y0: .1, yh: .6, vy: -.01 });
      sp.taps.push(
        { m: sp.pino, say: ['抓稳了。'], snd: 'pino', act: () => { startHop(sp.pino); } },
        { m: sp.gugu, say: ['咕咕。'], snd: 'gugu', act: () => { startHop(sp.gugu); } }
      );
      sp.update = (dt, t) => {
        dialStep(sp, dt);
        const target = U.clamp(sp.dialTotal / (Math.PI * 4), 0, 1);
        sp.openK = U.lerp(sp.openK, target, 1 - Math.exp(-dt * 2.2));
        sp.chuteD.visible = sp.openK > .03;
        sp.chuteD.scale.setScalar(Math.max(.001, U.easeOutBack(sp.openK, 1.8)));
        sp.chuteD.rotation.z = Math.sin(t * 1.1) * .05;
        sp.chuteD.position.y = sp.chuteD.userData.base.y + Math.sin(t * 1.4) * .012 * sp.openK;
        // 皮诺随伞下降：开伞后从高处慢慢落下来
        const drop = U.smooth(sp.openK);
        sp.pino.position.y = sp.pino.userData.base.y + (1 - drop) * (fh * .5 * Fr.H / Fr.ch) + Math.sin(t * 1.2) * .004;
        sp.pino.rotation.z = Math.sin(t * 1.6) * .06 * (1 - drop * .6);
        if (sp.openK > .8 && !sp.saidFall) { sp.saidFall = true; FXS.flash = Math.max(FXS.flash, .12); chime([659, 880, 1047]); say(sp.pino, '主人说，一顶伞能接住一个人。'); voice('pino'); }
        if (sp.openK < .3) sp.saidFall = false;
        // 钟摆
        sp.pendA += dt * (1 + sp.openK * .6);
        sp.pend.rotation.z = Math.sin(sp.pendA * 1.6) * (.06 + sp.openK * .16);
        sp.face.rotation.z = Math.sin(t * .5) * .01;
        if (sp.openK > .4 && Math.random() < dt * 4) {
          emit(Fr.R, sp.chuteD.position.x + (Math.random() - .5) * .3, sp.chuteD.position.y - .1, .02, { kind: 'glow', size: .014, life: 1.2, twinkle: 9, color: 0xFFF0C0, vy: .02 });
        }
        hop(sp.pino, dt); hop(sp.chuteD, dt);
      };
      hiddenStar(sp, Bk, Bk.cw * .16, Bk.ch * .34, 46);
    },
    7(sp, A) {   // 清晨的手稿：掀开稿纸，空白变成一行小字，晨光变暖
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.cup = piece(Md, 'cup', an.cup[0], an.cup[1], Md.ch * .18, { dz: .02 });
      sp.pigeon = piece(Bk, 'pigeonFly', Bk.cw * .76, Bk.ch * .22, Bk.ch * .16, { dz: .016, ax: .5, ay: .5 });
      sp.pigeon.visible = false; sp.flyT = -1;
      sp.pageB = piece(Fr, 'pageBlank', an.page[0], an.page[1], fh * .52, { dz: .026, ax: .5, ay: .5 });
      sp.pageI = piece(Fr, 'pageInk', an.page[0], an.page[1], fh * .52, { dz: .0266, ax: .5, ay: .5 });
      sp.pageI.scale.setScalar(.001);
      sp.hand = piece(Fr, 'pinoHand', an.hand[0] + fw * .16, an.hand[1], fh * .28, { dz: .032 });
      sp.leo = piece(Fr, 'leoFront', an.leo[0], an.leo[1], fh * .78, { dz: .03 });
      sp.warm = 0; sp.saidInk = false; sp.leoBob = 0;
      const warmGlow = glow(Md, Md.cw * .3, Md.ch * .3, .9, 0xFFC46A, 0);
      motes(sp, Md, 1.6, [0xFFE9A8, 0xFFD27A], { y0: .2, yh: .5, op: .8 });
      sp.taps.push(
        { m: sp.leo, say: ['……嗯？'], snd: 'leo', act: () => { sp.leoBob = 1.2; } },
        { m: sp.pageB, act: () => { sp.pT = 1; } },
        { m: sp.pageI, act: () => { sp.pT = 0; } },
        { m: sp.hand, act: () => { startHop(sp.hand); SFX.tone({ f: 1200, dur: .04, vol: .03 }); } }
      );
      const winHot = hotspot(Bk, an.window[0], an.window[1], 320, 320);
      sp.taps.push({ m: winHot, act: () => { if (sp.flyT < 0) { sp.flyT = 0; } } });
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        sp.pageI.scale.setScalar(Math.max(.001, U.easeOutBack(k, 2)));
        sp.pageI.visible = k > .02; sp.pageB.visible = k < .98;
        sp.pageB.rotation.z = Math.sin(t * .5) * .006 + k * .01;
        sp.pageI.rotation.z = Math.sin(t * .5) * .006 - k * .008;
        sp.warm = U.lerp(sp.warm, k, 1 - Math.exp(-dt * 1.2));
        warmGlow.material.opacity = sp.warm * .55;
        if (k > .7 && !sp.saidInk) { sp.saidInk = true; chime([659, 784, 988, 1175]); say(sp.leo, '……嗯？'); voice('leo'); }
        if (k < .3) sp.saidInk = false;
        sp.leoBob = Math.max(0, sp.leoBob - dt);
        sp.leo.rotation.z = Math.sin(t * .7) * .012 + Math.sin(t * 9) * .03 * sp.leoBob;
        sp.hand.position.y = sp.hand.userData.base.y + Math.sin(t * 2.2) * .004;
        sp.hand.rotation.z = Math.sin(t * 1.8) * .03;
        if (sp.flyT >= 0) {
          sp.flyT += dt / 1.8; const q = Math.min(1, sp.flyT);
          sp.pigeon.visible = true;
          sp.pigeon.position.x = sp.pigeon.userData.base.x + q * .55;
          sp.pigeon.position.y = sp.pigeon.userData.base.y + Math.sin(q * Math.PI) * .12 + q * .1;
          sp.pigeon.rotation.z = -.2 + Math.sin(t * 12) * .12;
          sp.pigeon.scale.setScalar(1 - q * .55);
          if (q >= 1) { sp.flyT = -1; sp.pigeon.visible = false; sp.pigeon.position.copy(sp.pigeon.userData.base); }
        }
        hop(sp.leo, dt); hop(sp.hand, dt); hop(sp.cup, dt);
      };
      sp.onPull = on => { if (on) [0, .3, .6].forEach(d => SFX.noise({ type: 'lowpass', f: 560, dur: .06, vol: .1, delay: d })); };
      hiddenStar(sp, Md, Md.cw * .86, Md.ch * .9, 46);
    }
  };
  const DETAILS = {};

  /* ---------------- ambience ---------------- */
  // 夜画室 · 纸页 · 屋顶的风 · 葡萄架虫鸣 · 大院夜风 · 钟楼高处 · 清晨
  // 真实采样（Stable Audio 3 生成，window.BED_AUDIO 由 src/audio.js 嵌入），
  // 与日月潭同一套做法——实时合成的白噪听不出场景，只有真的风声虫声才对得上画面。
  // 第 4 跨页是树梢(螺旋桨把皮诺提上树)，用葡萄架叶响+虫鸣；
  // 第 5 跨页是院子(院墙+乌龟)，用大院夜风。
  function makeBeds() {
    const A = window.BED_AUDIO || {};
    return ['studio', 'paper', 'roof', 'arbor', 'courtyard', 'tower', 'dawn']
      .map(k => A[k] ? SFX.bed({ url: A[k] }) : null);
  }
  function bedLevel(i) { return [.14, .11, .15, .13, .12, .15, .12][i]; }

  /* ---------------- auto demo ---------------- */
  async function demoScript(W8, S) {
    if (currentSpread() !== 0) { spreads.forEach(sp => { sp.pT = 0; }); cam.zoom = 1; await W8(1.8); }
    spreads.forEach(sp => { sp.pT = 0; }); cam.zoom = 1;
    await W8(.8); await goTo(1); await W8(.6);
    let rd = demoDub(1), s = S(1);
    poke(s, s.candle); await W8(1.1); poke(s, s.quill); await W8(.9);
    await pull(s, 1, 2.4); await W8(3.2); await rd; await W8(.4);
    await goTo(2); await W8(.6);
    rd = demoDub(2); s = S(2);
    poke(s, s.pino); await W8(1); await pull(s, 1, 2.6); await W8(3.4); poke(s, s.gugu); await rd; await W8(.4);
    await goTo(3); await W8(.6);
    rd = demoDub(3); s = S(3);
    poke(s, s.crank); await W8(1.2); s.spin += 4; await W8(2.6); poke(s, s.gugu); await rd; await W8(.4);
    await goTo(4); await W8(.6);
    rd = demoDub(4); s = S(4);
    poke(s, s.rotor); await W8(1.6); poke(s, s.rotor); await W8(1.6); poke(s, s.pino); await rd; await W8(.4);
    await goTo(5); await W8(.6);
    rd = demoDub(5); s = S(5);
    poke(s, s.pino); await W8(1); await pull(s, 1, 2.4); await W8(3); poke(s, s.cart); await rd; await W8(.4);
    await goTo(6); await W8(.6);
    rd = demoDub(6); s = S(6);
    poke(s, s.pino); await W8(.8); s.spin += 5; await W8(3.2); poke(s, s.gugu); await rd; await W8(.4);
    await goTo(7); await W8(.6);
    rd = demoDub(7); s = S(7);
    poke(s, s.hand); await W8(.9); await pull(s, 1, 2.2); await W8(2.6); poke(s, s.leo); await rd; await W8(.4);
    Toy.toast('全书完 · 夜里，图纸都醒了', 3200); await W8(2);
  }

  /* ---------------- film script ---------------- */
  function filmShots() {
    return [
      K(0, .5, .04, .08, .5, 1.05, 2.3), K(.9, .45, .06, .02, .3, .96, 2.05), K(1.9, 0, .18, .04, .05, .9, 2.42),
      K(3.3, -.1, .2, .04, .2, 1.02, 2.0), K(4.7, .18, .18, .1, -.2, 1.03, 1.85), K(5.4, 0, .2, .04, -.04, .94, 2.36),
      K(5.9, .2, .2, .05, -.16, 1.0, 1.9), K(7.5, .16, .18, .02, -.28, 1.03, 1.75), K(8.4, 0, .2, .04, .02, .94, 1.6),
      K(10.4, .16, .18, .1, .12, 1.04, 1.9), K(12.2, -.12, .22, .05, .15, 1.02, 2.0), K(13.6, 0, .2, .04, 0, .94, 1.2),
      K(15.2, .26, .2, .02, -.16, 1.0, 1.9), K(16.8, .24, .18, .1, -.2, 1.03, 1.8), K(18.0, 0, .2, .04, .02, .94, 1.2),
      K(19.6, .18, .24, .05, .18, 1.03, 1.85), K(21.4, .1, .28, .05, .05, .99, 2.4), K(22.6, 0, .2, .04, 0, .92, 1.6),
      K(24.4, -.14, .2, .05, -.12, 1.02, 1.9), K(26.2, .12, .22, .06, .14, 1.02, 2.0), K(27.6, 0, .2, .04, .02, .94, 1.4),
      K(29.4, .2, .22, .05, -.14, 1.02, 1.9), K(31.4, .06, .26, .04, .06, .98, 2.5), K(33.6, 0, .16, .04, 0, .86, 2.9)
    ];
  }
  function filmSegs() {
    return [
      { s: 1, a: 1.0, b: 5.6, title: '深夜的画室', sub: '蜡烛灭了，纸堆慢慢鼓起一个小包——谁醒了？' },
      { s: 2, a: 6.0, b: 9.9, title: '摊开的手稿', sub: '一件，两件，三件——图纸上的模型全都站了起来。' },
      { s: 3, a: 11.0, b: 15.0, title: '屋顶上的翅膀', sub: '摇柄转起来，两只纸翼一上一下地扇着。' },
      { s: 4, a: 16.0, b: 20.0, title: '会转的螺旋', sub: '点一下桨叶，它就带着皮诺飞上了树梢。' },
      { s: 5, a: 21.0, b: 25.0, title: '院子里的乌龟', sub: '掀开壳盖，里面是一整墙咬合着转的齿轮。' },
      { s: 6, a: 26.0, b: 30.0, title: '从钟楼上落下来', sub: '图纸的四个角卷起来，鼓成了一顶伞。' },
      { s: 7, a: 31.0, b: 34.0, title: '清晨的手稿', sub: '纸上多了一行歪歪扭扭的小字：今晚，我们真的飞了。' }
    ];
  }
  function filmActs() {
    const S = i => spreads[i - 1], pullTo = (sp, dur) => () => { SFX.tone({ f: 900, dur: .02, vol: .08 }); sp.demoPull = { from: sp.pT, to: 1, t: 0, dur }; };
    const pk = (i, key, line = 0) => () => { const sp = S(i), m = typeof key === 'function' ? key(sp) : sp[key]; poke(sp, m, line); };
    return [
      [.7, () => turn(1)],
      [1.7, pk(1, 'candle')], [2.5, pk(1, 'quill')], [3.4, pullTo(S(1), 2.2)],
      [5.6, () => turn(1)],
      [6.6, pk(2, 'pino')], [7.2, pullTo(S(2), 2.4)],
      [9.9, () => turn(1)],
      [11.4, () => { S(3).spin += 5; }], [13.2, pk(3, 'crank')],
      [15.0, () => turn(1)],
      [16.4, pk(4, 'rotor')], [18.0, pk(4, 'rotor')], [19.2, pk(4, 'pino')],
      [20.0, () => turn(1)],
      [21.4, pk(5, 'pino')], [22.0, pullTo(S(5), 2.2)], [23.4, pk(5, 'cart')],
      [25.0, () => turn(1)],
      [26.6, () => { S(6).spin += 5; }], [28.4, pk(6, 'pino')],
      [30.0, () => turn(1)],
      [31.4, pk(7, 'hand')], [31.9, pullTo(S(7), 1.8)], [33.0, pk(7, 'leo')]
    ];
  }

  /* ---------------- voiced film hooks ---------------- */
  function speaker(s, role, sp) {
    const map = {
      1: { '皮诺': sp.pino },
      2: { '皮诺': sp.pino, '咕咕': sp.gugu },
      3: { '皮诺': sp.body, '咕咕': sp.gugu },
      4: { '皮诺': sp.pino, '发条车': sp.cart },
      5: { '皮诺': sp.pino, '发条车': sp.cart },
      6: { '皮诺': sp.pino, '咕咕': sp.gugu },
      7: { '达芬奇': sp.leo, '皮诺': sp.hand }
    }[s] || {};
    return map[role] || null;
  }
  const FILM_HOOKS = {
    popPino(sp) { const t = sp.taps.find(q => q.m === sp.pile); if (t) t.act(); },
    blowCandle(sp) { const t = sp.taps.find(q => q.m === sp.candle); if (t) t.act(); },
    wakeCat(sp) { sp.catT = 1.6; },
    chirpGugu(sp) { if (sp.guguT != null && sp.guguT < 0) sp.guguT = 0; },
    spinWings(sp) { sp.spin += 5; },
    puffChimney(sp) { sp.smokeT = 1.6; },
    speedRotor(sp) { sp.spd = Math.min(4.2, sp.spd + 2.2); },
    spinWheel(sp) { sp.wheelSpin = 1.2; },
    openShell(sp) { sp.pT = 1; },
    closeShell(sp) { sp.pT = 0; },
    openChute(sp) { sp.spin += 5; },
    inkPage(sp) { sp.pT = 1; },
    blankPage(sp) { sp.pT = 0; },
    flyPigeon(sp) { if (sp.flyT < 0) sp.flyT = 0; }
  };
