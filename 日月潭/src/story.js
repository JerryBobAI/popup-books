  /* ===================== 日月潭的一天 · story ===================== */
  const BOOK = {
    title: '日月潭的一天', sub: '一本会站起来的纸艺立体书', coverHex: 0x2E5E64, spineHex: 0x234A50, deskPiece: 'pond',
    endHint: '全书完 · 羽儿在梦里还在绕岛巡游 · 找找每页藏起来的星星吧', filmEnd: 28.5
  };
  const C = { ink: '#22404A', cream: '#F4EFE0', gold: '#E8B54E', mist: '#A8CDD0', lake: '#5FA89E', peach: '#E89A5E', night: '#3E3E58', foam: '#FBF4E4' };
  const STORY = [
    null,
    { title: '群山环抱', tab: '', dial: '点点芦苇 · 叫醒羽儿', hint: '点点芦苇，认识小导游羽儿 · 点点小鱼和木牌',
      text: ['清晨，日月潭还在薄雾里睡着。', '群山轻轻围着它，像一圈好朋友。', '芦苇丛里蹦出来一只小白鹭。', '「我叫羽儿！今天跟我玩好不好？」'] },
    { title: '雾散日出', tab: '天亮了', hint: '拉动纸舌头，叫醒太阳 · 点点小雾朵',
      text: ['太阳爬上山头，揉揉眼睛。', '晨雾像被子一样被拉开了。', '湖水一下子变成金色的。', '爷爷撑起竹筏：“出发喽——”'] },
    { title: '光华岛巡游', tab: '', dial: '点点竹筏 · 绕岛巡游', hint: '点点竹筏，绕光华岛慢慢划一圈 · 点点水鸟',
      text: ['湖心有一座小小的岛。', '它叫光华岛，像一颗绿纽扣。', '竹筏绕着它，慢慢划一圈。', '水鸟贴着湖面，嗖地飞过去。'] },
    { title: '晌午骤雨', tab: '', dial: '点按天气盘 ↻', hint: '点按天气盘，晴了又雨，雨了又晴 · 点点羽儿',
      text: ['晌午，一朵乌云飘过来了。', '噼里啪啦，下起一阵急雨。', '雨说停就停，乌云溜走啦。', '湖面亮晶晶，像撒了碎银子。'] },
    { title: '日月同辉', tab: '晚安', hint: '拉动纸舌头，说一声晚安 · 看月亮升起、萤火虫点灯',
      text: ['黄昏把湖水染成橘子色。', '夜里，月亮从山后探出头。', '萤火虫提着小灯笼，飞呀飞。', '「晚安，日月潭。明天见！」']
    }
  ];
  const PAGE = [null,
    { a: '#A3C6CA', b: '#7FA8AE', line: 'rgba(240,250,248,.3)', star: 'rgba(255,244,214,.7)', deco: 'waves', ink: '#5E98A0' },
    { a: '#B9D4CF', b: '#93BBB6', line: 'rgba(255,250,230,.32)', star: 'rgba(255,232,170,.65)', deco: 'dots', ink: '#7AA296' },
    { a: '#9CC9C2', b: '#78ACA6', line: 'rgba(235,250,245,.3)', star: 'rgba(255,244,214,.7)', deco: 'reeds', ink: '#5E988C' },
    { a: '#93A9AC', b: '#748E92', line: 'rgba(225,240,242,.28)', star: 'rgba(255,255,255,.6)', deco: 'rain', ink: '#6E888C' },
    { a: '#41415E', b: '#2E2E46', line: 'rgba(240,220,170,.26)', star: 'rgba(250,230,160,.65)', deco: 'stars', ink: '#8E8AB2' }
  ];
  const VOICES = {
    yuer: { f: 980, type: 'square', lp: 2600, gap: .07, vol: .05 },
    grandpa: { f: 230, type: 'triangle', lp: 950, spread: .18, gap: .18, vol: .055 },
    critter: { f: 720, type: 'sine', lp: 2000, gap: .1, vol: .05 }
  };

  /* ---------------- printed pages + cover ---------------- */
  function pageDeco(g, s, side, rnd) {
    const d = PAGE[s].deco, ink = PAGE[s].ink;
    g.save();
    if (d === 'waves') for (let i = 0; i < 26; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, wv = 50 + rnd() * 110;
      g.globalAlpha = .1 + rnd() * .12; g.strokeStyle = i % 3 ? ink : '#DFF0EE'; g.lineWidth = 2 + rnd() * 2;
      g.beginPath(); g.moveTo(x - wv / 2, y);
      g.quadraticCurveTo(x, y - 7 - rnd() * 6, x + wv / 2, y); g.stroke();
    }
    if (d === 'dots') for (let i = 0; i < 48; i++) { g.globalAlpha = .1 + rnd() * .14; g.fillStyle = i % 3 ? ink : '#F2E8C8'; g.beginPath(); g.arc(rnd() * PG_W, rnd() * PG_H, 3 + rnd() * 6, 0, 7); g.fill(); }
    if (d === 'reeds') for (let i = 0; i < 40; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, a = -.9 + rnd() * 1.8, ln = 14 + rnd() * 22;
      g.globalAlpha = .1 + rnd() * .12; g.strokeStyle = ink; g.lineWidth = 2.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * ln * .5, y - ln * .6, x + Math.cos(a) * ln, y - ln); g.stroke();
    }
    if (d === 'rain') for (let i = 0; i < 60; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, ln = 10 + rnd() * 16;
      g.globalAlpha = .1 + rnd() * .12; g.strokeStyle = i % 3 ? ink : '#D8EAEC'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - ln * .25, y + ln); g.stroke();
    }
    if (d === 'stars') for (let i = 0; i < 46; i++) { g.globalAlpha = .14 + rnd() * .2; star4(g, rnd() * PG_W, rnd() * PG_H, 4 + rnd() * 9, i % 3 ? ink : '#F2E2B8'); }
    g.restore();
  }
  function linen(g, w, h, base) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.globalAlpha = .07; g.fillStyle = '#fff'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); g.globalAlpha = 1;
  }
  function cover() {
    const c = mk(PG_W, PG_H), g = c.getContext('2d');
    linen(g, PG_W, PG_H, '#2E5E64');
    // 四角：纸艺波纹 + 小水花
    g.strokeStyle = 'rgba(232,222,180,.5)'; g.lineWidth = 3;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      g.save(); g.translate(sx > 0 ? 66 : PG_W - 66, sy > 0 ? 66 : PG_H - 66); g.scale(sx, sy);
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, 130 - k * 34); g.quadraticCurveTo(34, 96 - k * 34, 130 - k * 34, 0); g.stroke(); }
      for (let k = 0; k < 4; k++) { const a = k / 4, x = 18 + a * 108, y = 112 - a * 108; g.fillStyle = 'rgba(232,222,180,.55)'; g.beginPath(); g.ellipse(x, y, 8, 3.6, -.7, 0, 7); g.fill(); }
      g.restore();
    }
    // 中央圆窗：晨雾湖面小竹筏
    const cx = PG_W / 2, cy = 760, R = 380;
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const gr = g.createLinearGradient(0, cy - R, 0, cy + R); gr.addColorStop(0, '#D8EAEA'); gr.addColorStop(.55, '#A8CDD0'); gr.addColorStop(1, '#DCC8A0');
    g.fillStyle = gr; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const s = R * 2 * .96 / Math.max(IM.cover.width, IM.cover.height); g.drawImage(IM.cover, cx - IM.cover.width * s / 2, cy - IM.cover.height * s / 2, IM.cover.width * s, IM.cover.height * s);
    g.restore();
    g.strokeStyle = C.gold; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R + 6, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R + 22, 0, 7); g.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; star4(g, cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), 10, C.gold); }
    g.lineWidth = 5; g.strokeRect(48, 48, PG_W - 96, PG_H - 96);
    g.font = `100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#1C3A40'; g.fillText(BOOK.title, PG_W / 2 + 5, 198); g.fillStyle = '#F2E2A8'; g.fillText(BOOK.title, PG_W / 2, 193);
    g.font = `34px ${FONT}`; g.fillStyle = '#E5D6A0'; g.fillText(BOOK.sub, PG_W / 2, 282);
    g.fillText('· 翻开它 ·', PG_W / 2, PG_H - 126);
    grain(g, PG_W, PG_H, .06);
    return c;
  }
  function backCover() { const c = mk(256, 360), g = c.getContext('2d'); linen(g, 256, 360, '#2E5E64'); return c; }

  /* ---------------- extra paper bits ---------------- */
  function storyExtras() { }
  // golden motes drifting up through a layer
  function motes(sp, ly, rate, cols, o = {}) {
    let acc = 0;
    sp.fx.push(dt => { if (sp.alpha < Math.PI * .9) return; acc += dt * rate; while (acc > 1) { acc--; const right = Math.random() < .5, pnl = right ? ly.R : ly.Lg; emit(pnl, (right ? 1 : -1) * (.05 + Math.random() * .9) * ly.L, (o.y0 || .05) * ly.H + Math.random() * (o.yh || .6) * ly.H, .05, { kind: o.kind || 'glow', vy: o.vy == null ? .03 : o.vy, vx: (Math.random() - .5) * .03, drag: .1, size: o.size || .022, life: 2.5 + Math.random() * 2, twinkle: 6, color: cols[Math.floor(Math.random() * cols.length)], op: o.op || .9 }); } });
  }
  // little sparkles left behind by something that moves
  function trailOf(sp, m, every = .12, col = 0xFFE9A8, size = .02) { let acc = 0; sp.fx.push(dt => { if (sp.alpha < Math.PI * .9 || !m.visible || m.scale.y < .2) return; acc += dt; if (acc > every) { acc = 0; emit(m.parent, m.position.x, m.position.y, m.position.z + .002, { vy: -.02, size, life: .8, twinkle: 12, color: col }); } }); }
  // painted lake-sky backdrop for a layer canvas
  function lakeSky(g, w, h, top, mid, bot) {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(.52, mid); gr.addColorStop(1, bot);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }

  /* ---------------- pop-up layers (art) ---------------- */
  // 跨页立板两侧的雾气柔边：衔接居中主景与程序天空
  function mistEdge(g, w, h, col) {
    for (const x of [0, w]) {
      const rx = w * .3;
      const gr = g.createRadialGradient(x, h * .45, 0, x, h * .45, rx);
      gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x - rx, 0, rx * 2, h);
    }
  }
  // 程序湖面横带 + 波光线
  function lakeBand(g, w, h, y0, c1, c2, seed) {
    const gr = g.createLinearGradient(0, y0, 0, h);
    gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.fillRect(0, y0, w, h - y0);
    g.strokeStyle = 'rgba(255,250,235,.22)'; g.lineWidth = 2;
    const rnd = U.mulberry32(seed || 7);
    for (let k = 0; k < 26; k++) {
      const y = y0 + (h - y0) * (.15 + rnd() * .8), x = rnd() * w, ln = 30 + rnd() * 90;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + ln / 2, y - 3, x + ln, y); g.stroke();
    }
  }
  // 程序乌云一朵（雨版立板用）
  function puffCloud(g, x, y, s, col) {
    g.fillStyle = col;
    for (const [dx, dy, r] of [[-1, .15, .55], [0, -.25, .75], [1, .1, .6], [.4, .3, .5], [-.5, .35, .45]]) {
      g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * s * .72, 0, 0, 7); g.fill();
    }
  }
  const ART = {
    1() {   // 群山环抱：立板=晨雾天+居中山景+湖面；前景=芦苇丛（羽儿藏后）+木牌+小鱼
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        lakeSky(g, w, h, '#DCEDEC', '#A8CDD0', '#BFDCD4');
        place(g, 'mountains', w * .5, h * .58, w / 1.53, { rim: 0 });
        place(g, 'lake', w * .5, h * 1.01, w / 1.55, { rim: 0 });
        mistEdge(g, w, h, 'rgba(228,240,238,.85)');
      }
      { const [c, g] = M, w = c.width, h = c.height; }
      { const [c, g] = F, w = c.width, h = c.height;
        an.reeds = [w * .22, h * .99];
        an.sign = [w * .1, h * .62];
        an.fish = [w * .62, h * .72];
      }
      return { layers: [B, M, F], an };
    },
    2() {   // 雾散日出：立板雾青晨景，night=金版（拉纸舌头 alt 淡入）；太阳/雾带/竹筏为立体件
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        lakeSky(g, w, h, '#E3EEEA', '#B5D2CC', '#C9DFD6');
        place(g, 'mountains', w * .5, h * .58, w / 1.53, { rim: 0 });
        place(g, 'lake', w * .5, h * 1.01, w / 1.55, { rim: 0 });
        mistEdge(g, w, h, 'rgba(230,240,236,.85)');
        an.sunrise = [w * .7, h * .6];
      }
      let night = null;
      { const [c] = B, w = c.width, h = c.height;
        night = mk(w, h); const ng = night.getContext('2d');
        lakeSky(ng, w, h, '#F4E6C8', '#E2CE9E', '#D6C8A4');
        place(ng, 'goldMountains', w * .5, h * .58, w / 1.75, { rim: 0 });
        place(ng, 'lakeGold', w * .5, h * 1.01, w / 1.49, { rim: 0 });
        mistEdge(ng, w, h, 'rgba(246,234,202,.85)');
      }
      { const [c, g] = M, w = c.width, h = c.height;
        an.fog = [w * .5, h * .56];
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.raft = [w * .76, h * .96];
        an.raftHead = [w * .855, h * .925];
        an.puff = [w * .3, h * .5];
      }
      return { layers: [B, M, F], an, night };
    },
    3() {   // 光华岛巡游：立板=对岸山+湖面；岛在 M 层弹起，竹筏 F 层绕岛滑行
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        lakeSky(g, w, h, '#D4ECE6', '#A4CCC4', '#BFDCD6');
        place(g, 'farShore', w * .5, h * .64, w / 1.54, { rim: 0 });
        lakeBand(g, w, h, h * .62, '#8FC0B4', '#5E948E', 11);
        mistEdge(g, w, h, 'rgba(226,242,236,.85)');
      }
      { const [c, g] = M, w = c.width, h = c.height;
        an.island = [w * .52, h * .96];
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.raft = [w * .82, h * .97];
        an.raftHead = [w * .888, h * .945];
        an.bird = [w * .62, h * .85];
      }
      return { layers: [B, M, F], an };
    },
    4() {   // 晌午骤雨：立板=晌午湖天，night=雨暗版（翻盘 alt 淡入）；天气盘+羽儿为立体件
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        lakeSky(g, w, h, '#CFE4E4', '#A8CAC8', '#BFDCD6');
        place(g, 'mountains', w * .5, h * .55, w / 1.5, { rim: 0 });
        lakeBand(g, w, h, h * .55, '#84B4AC', '#5E948E', 21);
        puffCloud(g, w * .22, h * .18, h * .07, 'rgba(255,252,244,.9)');
        puffCloud(g, w * .78, h * .14, h * .055, 'rgba(255,252,244,.85)');
        mistEdge(g, w, h, 'rgba(232,244,240,.8)');
        an.dial = [w * .74, h * .44];
      }
      let night = null;
      { const [c] = B, w = c.width, h = c.height;
        night = mk(w, h); const ng = night.getContext('2d');
        lakeSky(ng, w, h, '#9FB4BC', '#8AA2AA', '#9CBCB8');
        lakeBand(ng, w, h, h * .55, '#6E948E', '#4E706C', 21);
        puffCloud(ng, w * .38, h * .2, h * .13, 'rgba(90,110,122,.9)');
        puffCloud(ng, w * .62, h * .26, h * .1, 'rgba(104,124,134,.85)');
        ng.fillStyle = 'rgba(210,228,236,.75)';
        const rnd = U.mulberry32(5);
        for (let k = 0; k < 60; k++) { const x = rnd() * w, y = h * (.3 + rnd() * .2); ng.fillRect(x, y, 2.5, 18 + rnd() * 16); }
        mistEdge(ng, w, h, 'rgba(190,206,210,.85)');
      }
      { const [c, g] = M, w = c.width, h = c.height; }
      { const [c, g] = F, w = c.width, h = c.height;
        an.yuer = [w * .24, h * .99];
      }
      return { layers: [B, M, F], an, night };
    },
    5() {   // 日月同辉：立板=晚霞湖天，night=夜空版（拉纸舌头 alt 淡入）；月亮/巢/萤火虫为立体件
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        lakeSky(g, w, h, '#EFCFA0', '#DEB08C', '#C8A088');
        place(g, 'duskSky', w * .5, h * .68, w / 2.02, { rim: 0 });
        lakeBand(g, w, h, h * .64, '#C89878', '#8E6E62', 17);
        mistEdge(g, w, h, 'rgba(246,224,190,.85)');
        an.moon = [w * .68, h * .52];
      }
      let night = null;
      { const [c] = B, w = c.width, h = c.height;
        night = mk(w, h); const ng = night.getContext('2d');
        lakeSky(ng, w, h, '#3E3E5C', '#34344E', '#2C2C44');
        place(ng, 'nightSky', w * .5, h * .68, w / 1.77, { rim: 0 });
        lakeBand(ng, w, h, h * .64, '#3C4858', '#262E3C', 17);
        starField(ng, w * .05, h * .04, w * .9, h * .3, 42, 9);
        mistEdge(ng, w, h, 'rgba(90,90,120,.8)');
      }
      { const [c, g] = M, w = c.width, h = c.height; }
      { const [c, g] = F, w = c.width, h = c.height;
        an.nest = [w * .62, h * .985];      // 右页左下,避开左页底部板文
        an.yuerNight = [w * .628, h * .93];
        an.firefly = [w * .55, h * .5];
        an.raft = [w * .8, h * .97];
      }
      return { layers: [B, M, F], an, night };
    }
  };

  /* ---------------- spreads: pieces + behaviour ---------------- */
  const lx = (ly, px) => local(ly, px, 0).x, ly_ = (ly, py) => local(ly, 0, py).y;
  const SPREADS = {
    1(sp, A) {   // 群山环抱：点芦苇丛，羽儿蹦出来打招呼
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.reeds = piece(Fr, 'reeds', an.reeds[0], an.reeds[1], 700, { dz: .014 });
      sp.yuerPop = piece(Fr, 'yuerPop', an.reeds[0] + fw * .015, an.reeds[1] - 55, 600, { dz: .01 });
      sp.yuerPop.scale.setScalar(.001);
      sp.popDx = px2u(Fr, fw * .2);   // 往右跳出芦苇丛,落点露脸(px2u 才是位移换算,lx 是绝对坐标)
      sp.sign = piece(Fr, 'sign', an.sign[0], an.sign[1], 230, { dz: .016 });
      sp.fish = piece(Fr, 'fish', an.fish[0], an.fish[1], 220, { dz: .015, ax: .5, ay: .75 });
      sp.fish.scale.setScalar(.001);
      sp.came = false; sp.popT = -1; sp.fishT = -1; sp.signSway = 0; sp.chatter = 0;
      motes(sp, Md, 1.6, [0xFFF6D8, 0xE8F4EE], { y0: .15, yh: .55 });
      const pop = () => {
        if (sp.came) return; sp.came = true; sp.popT = 0;
        burstAt(sp.reeds, { dy: .12, n: 18, speed: .2, size: .024, life: .9, colors: [0xFBF4E4, 0xFFE2A0, 0xC8E8D8] });
        SFX.noise({ type: 'bandpass', f: 1700, dur: .3, vol: .1, q: .8 });
        SFX.tone({ f: 620, f2: 980, dur: .22, vol: .05, type: 'triangle' });
      };
      sp.taps.push(
        { m: sp.reeds, act: pop },
        { m: sp.yuerPop, say: ['我叫羽儿！今天跟我玩好不好？', '跟我来！', '湖水亮晶晶的～'], snd: 'yuer', act: pop },
        { m: sp.sign, act: () => { sp.signSway = 1.4; SFX.tone({ f: 340, f2: 270, dur: .18, vol: .05, type: 'triangle' }); } },
        { m: sp.fish, say: ['啵嘟！'], snd: 'critter', act: () => { if (sp.fishT < 0) { sp.fishT = 0; burstAt(sp.fish, { n: 10, speed: .1, size: .02, life: .8, colors: [0xBFE4F8, 0xFFFFFF] }); SFX.tone({ f: 700, f2: 1150, dur: .12, vol: .045, type: 'sine' }); } } }
      );
      const reedsHot = hotspot(Fr, an.reeds[0], an.reeds[1] - fh * .2, fw * .3, fh * .34);
      sp.taps.push({ m: reedsHot, act: pop });
      sp.update = (dt, t) => {
        if (sp.popT >= 0) {
          sp.popT += dt / .9; const q = Math.min(1, sp.popT);
          sp.yuerPop.scale.setScalar(Math.max(.001, U.easeOutBack(q, 2.1)));
          sp.yuerPop.position.x = sp.yuerPop.userData.base.x + sp.popDx * U.smooth(q);
          sp.yuerPop.position.y = sp.yuerPop.userData.base.y - (1 - q) * (fh * .2 * Fr.H / Fr.ch);
          sp.yuerPop.rotation.z = Math.sin(q * Math.PI * 3) * .08;
          if (q >= 1) { sp.popT = -1; sp.yuerPop.userData.base.x += sp.popDx; startHop(sp.yuerPop); say(sp.yuerPop, '我叫羽儿！今天跟我玩好不好？'); voice('yuer'); }
        }
        sp.reeds.rotation.z = Math.sin(t * 1.3) * .02;
        sp.signSway = Math.max(0, sp.signSway - dt);
        sp.sign.rotation.z = Math.sin(t * (sp.signSway > 0 ? 9 : 1.2)) * (sp.signSway > 0 ? .12 * sp.signSway : .035);
        if (sp.fishT >= 0) {
          sp.fishT += dt / 1.1; const q = Math.min(1, sp.fishT);
          sp.fish.scale.setScalar(Math.max(.001, Math.sin(q * Math.PI) * 1.05));
          sp.fish.position.y = sp.fish.userData.base.y + Math.sin(q * Math.PI) * (fh * .15 * Fr.H / Fr.ch);
          sp.fish.rotation.z = (q - .5) * .5;
          if (q >= 1) { sp.fishT = -1; sp.fish.rotation.z = 0; }
        }
        hop(sp.yuerPop, dt);
        sp.chatter = Math.max(0, sp.chatter - dt);
        if (sp.came && sp.chatter <= 0 && sp.alpha > Math.PI * .8 && Math.random() < dt * .1) {
          sp.chatter = 9;
          say(sp.yuerPop, U.pick(['跟我来！', '湖水亮晶晶的～'])); voice('yuer');
        }
      };
      hiddenStar(sp, Bk, Bk.cw * .1, Bk.ch * .3, 48);
    },
    2(sp, A) {   // 雾散日出：拉纸舌头——雾带拉开、太阳升起、立板转金（night alt 淡入）
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      const altM = [Bk.Lg.userData.alt, Bk.R.userData.alt];   // 金版立板
      sp.sunrise = piece(Bk, 'sunrise', an.sunrise[0], an.sunrise[1], 250, { ax: .5, ay: .5, dz: .006 });
      sp.sunrise.scale.setScalar(.001); sp.sunrise.visible = false;
      sp.fog = piece(Md, 'fog', an.fog[0], an.fog[1], 700, { dz: .012 });
      sp.raft = piece(Fr, 'raft', an.raft[0], an.raft[1], 300, { dz: .014 });
      sp.yuerRaft = piece(Fr, 'yuerRaft', an.raftHead[0], an.raftHead[1], 150, { dz: .015 });
      sp.fogPuff = piece(Fr, 'fogPuff', an.puff[0], an.puff[1], 110, { dz: .016, ax: .5, ay: .5 });
      sp.puffT = -1; sp.raftBob = 0; sp.saidSun = false;
      motes(sp, Md, 2.2, [0xFFE9A8, 0xFFF6D0], { y0: .1, yh: .6 });
      sp.taps.push(
        { m: sp.fogPuff, act: () => { if (sp.puffT < 0) { sp.puffT = 0; whoosh(.4); } } },
        { m: sp.raft, say: ['慢慢来嘛。'], snd: 'grandpa', act: () => { sp.raftBob = 1.4; } },
        { m: sp.yuerRaft, say: ['太阳起床啦！'], snd: 'yuer', act: () => { if (sp.p < .5) { sp.raftBob = 1.2; } } }
      );
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p), moving = Math.abs(sp.pT - sp.p) > .01;
        // 立板雾青 → 金色：alt 淡入
        altM.forEach(m => { m.material.opacity = k; });
        // 太阳从山脊冒出来并升起
        if (k > .12) {
          sp.sunrise.visible = true;
          const q = U.easeOutBack(U.clamp((k - .12) / .55, 0, 1), 1.6);
          sp.sunrise.scale.setScalar(Math.max(.001, q));
          sp.sunrise.position.y = sp.sunrise.userData.base.y + q * (210 * Bk.H / Bk.ch);
        } else sp.sunrise.visible = false;
        sp.sunrise.rotation.z = Math.sin(t * .7) * .04;
        // 雾带向右拉开渐隐（拉尽后关掉投影）
        sp.fog.position.x = sp.fog.userData.base.x + k * px2u(Md, fh * .95);
        sp.fog.material.opacity = Math.max(0, 1 - k * 1.7);
        sp.fog.visible = sp.fog.material.opacity > .01;
        // 雾朵点按飘走（淡出后复位）
        if (sp.puffT >= 0) {
          sp.puffT += dt / 1.4; const q = Math.min(1, sp.puffT), b = sp.fogPuff.userData.base;
          sp.fogPuff.position.x = b.x + q * px2u(Fr, fh * .7);
          sp.fogPuff.position.y = b.y + Math.sin(q * 7) * .012 - q * px2u(Fr, fh * .1);
          sp.fogPuff.material.opacity = 1 - q;
          sp.fogPuff.scale.setScalar(Math.max(.001, 1 - q * .5));
          if (q >= 1) { sp.puffT = -1; sp.fogPuff.position.set(b.x, b.y, sp.fogPuff.position.z); sp.fogPuff.material.opacity = 1; sp.fogPuff.scale.setScalar(1); }
        }
        if (k > .6 && sp.s === currentSpread() && !sp.saidSun) {
          sp.saidSun = true; FXS.flash = Math.max(FXS.flash, .14); chime([784, 988, 1175]);
          burst(Md.R, 0, Md.H * .2, .01, { n: 22, speed: .24, size: .026, life: 1, colors: [0xFFE9A8, 0xFFFFFF, 0xFFD27A] });
          say(sp.yuerRaft, '太阳起床啦！'); voice('yuer');
        }
        if (k < .3) sp.saidSun = false;
        // 竹筏随波轻晃
        sp.raftBob = Math.max(0, sp.raftBob - dt);
        const bobY = Math.sin(t * 1.1) * .004 + (sp.raftBob > 0 ? Math.sin(t * 5) * .007 * sp.raftBob : 0);
        sp.raft.position.y = sp.raft.userData.base.y + bobY;
        sp.yuerRaft.position.y = sp.yuerRaft.userData.base.y + bobY;
        sp.raft.rotation.z = Math.sin(t * 1.3) * .015;
        if (moving && k > .05 && k < .95 && Math.random() < dt * 7) emit(Md.R, (Math.random() - .5) * Md.L * 2, Md.H * (.3 + Math.random() * .3), .01, { kind: 'dust', color: 0xE8F2EE, vx: .05, vy: .01, size: .04, life: .9 });
      };
      sp.onPull = on => { if (on) [0, .3, .6, .9].forEach(d => SFX.noise({ type: 'lowpass', f: 520, dur: .05, vol: .12, delay: d })); };
      hiddenStar(sp, Bk, Bk.cw * .88, Bk.ch * .26, 48);
    },
    3(sp, A) {   // 光华岛巡游：点竹筏绕岛一圈，水鸟贴水掠过
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.island = piece(Md, 'island', an.island[0], an.island[1], 460, { dz: .014 });
      sp.island.scale.setScalar(.001);
      sp.raft = piece(Fr, 'raft', an.raft[0], an.raft[1], 260, { dz: .016 });
      sp.yuerRaft = piece(Fr, 'yuerRaft', an.raftHead[0], an.raftHead[1], 130, { dz: .017 });
      sp.headDx = sp.yuerRaft.userData.base.x - sp.raft.userData.base.x;
      sp.headDy = sp.yuerRaft.userData.base.y - sp.raft.userData.base.y;
      sp.waterbird = piece(Fr, 'waterbird', an.bird[0], an.bird[1], 115, { dz: .015, ax: .5, ay: .5 });
      sp.waterbird.visible = false;
      sp.islandT = -1; sp.islandUp = false; sp.tourT = -1; sp.saidTour = false;
      sp.skimT = -1; sp.skimCd = 5;
      const birdX0 = lx(Fr, fw * 1.08), birdX1 = lx(Fr, -fw * .08), birdY = sp.waterbird.userData.base.y;
      motes(sp, Md, 1.6, [0xFFF6D8, 0xDFF2EA], { y0: .1, yh: .55 });
      const startTour = () => {
        if (sp.tourT >= 0) return;
        sp.tourT = 0; SFX.noise({ type: 'bandpass', f: 860, dur: .5, vol: .1, q: .7 });
        SFX.tone({ f: 460, f2: 560, dur: .3, vol: .045, type: 'triangle' });
      };
      sp.taps.push(
        { m: sp.raft, say: ['划一圈，不着急。'], snd: 'grandpa', act: startTour },
        { m: sp.yuerRaft, say: ['坐稳喽,出发!'], snd: 'yuer', act: startTour },
        { m: sp.island, act: () => { burstAt(sp.island, { dy: .08, n: 12, speed: .14, size: .02, life: .9, colors: [0xA8D8A0, 0xF2E2A0, 0xFFFFFF] }); SFX.tone({ f: 900, f2: 1300, dur: .12, vol: .04 }); } },
        { m: sp.waterbird, say: ['啾——'], snd: 'critter', act: () => { if (sp.skimT < 0) { sp.skimT = 0; chirp(); } } }
      );
      const islandHot = hotspot(Md, an.island[0], an.island[1] - 230, fw * .22, fh * .3);
      sp.taps.push({ m: islandHot, act: () => { burstAt(sp.island, { dy: .08, n: 12, speed: .14, size: .02, life: .9, colors: [0xA8D8A0, 0xF2E2A0, 0xFFFFFF] }); SFX.tone({ f: 900, f2: 1300, dur: .12, vol: .04 }); } });
      sp.update = (dt, t) => {
        const opened = sp.alpha > Math.PI * .42 && sp.s === currentSpread();
        if (opened && !sp.islandUp) { sp.islandUp = true; sp.islandT = 0; }
        if (sp.islandT >= 0) {
          sp.islandT += dt / .8; const q = Math.min(1, sp.islandT);
          sp.island.scale.setScalar(Math.max(.001, U.easeOutBack(q, 2)));
          sp.island.position.y = sp.island.userData.base.y - (1 - q) * (fh * .16 * Md.H / Md.ch);
          if (q >= 1) { sp.islandT = -1; burstAt(sp.island, { dy: .1, n: 16, speed: .18, size: .022, life: 1, colors: [0xA8D8A0, 0xF2E2A0, 0xFFFFFF] }); }
        }
        // 竹筏巡游：椭圆轨道绕岛一圈（横=岛 x；纵=竹筏起点 y，纵向偏移按 F 层高比换算，px2u 只管横向），左右半程镜像朝向
        const ib = sp.island.userData.base, ix = ib.x, rbY = sp.raft.userData.base.y;
        if (sp.tourT >= 0) {
          sp.tourT += dt / 9; const th = sp.tourT * Math.PI * 2;
          const rx = px2u(Fr, fw * .3), ry = fh * .13 * Fr.H / Fr.ch;
          const x = ix + Math.cos(th + Math.PI) * rx, y = rbY + ry * (1 + Math.sin(th + Math.PI)) + Math.sin(t * 2.2) * .004;
          sp.raft.position.x = x; sp.raft.position.y = y;
          sp.yuerRaft.position.x = x + sp.headDx * (Math.cos(th) >= 0 ? 1 : -1);
          sp.yuerRaft.position.y = y + sp.headDy;
          sp.raft.scale.x = Math.cos(th) >= 0 ? 1 : -1;
          sp.yuerRaft.scale.x = Math.cos(th) >= 0 ? 1 : -1;
          sp.raft.rotation.z = Math.sin(t * 3) * .04;
          sp.yuerRaft.rotation.z = Math.sin(t * 3) * .03;
          if (Math.random() < dt * 9) emit(Fr.R, x, y, .02, { vy: -.01, vx: (Math.random() - .5) * .02, size: .016, life: .7, twinkle: 8, color: 0xD8F0EA });
          if (!sp.saidTour) { sp.saidTour = true; say(sp.yuerRaft, '划一圈，不着急。'); voice('grandpa'); }
          if (sp.tourT >= 1) {
            sp.tourT = -1;
            const rb = sp.raft.userData.base;
            sp.raft.position.x = rb.x; sp.raft.position.y = rb.y;
            sp.yuerRaft.position.x = rb.x + sp.headDx; sp.yuerRaft.position.y = rb.y + sp.headDy;
            sp.raft.scale.x = 1; sp.yuerRaft.scale.x = 1; sp.raft.rotation.z = 0;
          }
        } else {
          const bobY = Math.sin(t * 1.2) * .004;
          sp.raft.position.y = sp.raft.userData.base.y + bobY;
          sp.yuerRaft.position.y = sp.yuerRaft.userData.base.y + bobY;
          sp.raft.rotation.z = Math.sin(t * 1.4) * .015;
        }
        // 水鸟贴水掠过（素材朝左，从右往左飞）
        sp.skimCd -= dt;
        if (sp.skimT < 0 && sp.skimCd <= 0 && opened && Math.random() < dt * .12) { sp.skimT = 0; chirp(); }
        if (sp.skimT >= 0) {
          sp.skimT += dt / 2.6; const q = Math.min(1, sp.skimT);
          sp.waterbird.visible = q < 1;
          sp.waterbird.position.x = U.lerp(birdX0, birdX1, q);
          sp.waterbird.position.y = birdY - Math.sin(q * Math.PI) * .01 + Math.sin(t * 6) * .006;
          sp.waterbird.scale.setScalar(.7 + Math.sin(q * Math.PI) * .35);
          sp.waterbird.rotation.z = -.06 + Math.sin(t * 8) * .05;
          if (q < .92 && Math.random() < dt * 12) emit(sp.waterbird.parent, sp.waterbird.position.x + .04, sp.waterbird.position.y - .02, .02, { vy: -.015, size: .014, life: .6, twinkle: 10, color: 0xD8F0EA });
          if (q >= 1) { sp.skimT = -1; sp.skimCd = 8; sp.waterbird.visible = false; }
        }
        hop(sp.island, dt);
      };
      hiddenStar(sp, Bk, Bk.cw * .12, Bk.ch * .22, 48);
    },
    4(sp, A) {   // 晌午骤雨：点按天气盘晴⇄雨，雨来羽儿躲雨，雨停抖水
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      const altM = [Bk.Lg.userData.alt, Bk.R.userData.alt];   // 雨暗版立板
      sp.dialSunny = piece(Bk, 'dialSunny', an.dial[0], an.dial[1], 430, { ax: .5, ay: .5, dz: .012, rim: 5 });
      sp.dialRain = piece(Bk, 'dialRain', an.dial[0], an.dial[1], 430, { ax: .5, ay: .5, dz: .0125, rim: 5 });
      sp.dialRain.scale.setScalar(.001);
      sp.yuerRain = piece(Fr, 'yuerRain', an.yuer[0], an.yuer[1], 470, { dz: .014 });
      sp.yuerShake = piece(Fr, 'yuerShake', an.yuer[0], an.yuer[1], 470, { dz: .0145 });
      sp.yuerShake.scale.setScalar(.001);
      sp.rainOn = false; sp.dialT = -1; sp.rainK = 0; sp.saidRain = false;
      sp.shake = 0; sp.drip = 0; sp.rainAcc = 0;
      const flip = () => {
        sp.rainOn = !sp.rainOn; sp.dialT = 0;
        SFX.noise({ type: 'bandpass', f: sp.rainOn ? 5200 : 1700, dur: sp.rainOn ? 1.6 : .4, vol: sp.rainOn ? .09 : .1, q: .5 });
        [0, .08, .16, .24].forEach(d => tick(1300 + Math.random() * 400, .05));
        if (sp.rainOn) sp.drip = 1.2;
      };
      sp.taps.push(
        { m: sp.dialSunny, act: flip }, { m: sp.dialRain, act: flip },
        { m: sp.yuerRain, act: () => { sp.drip = 1.2; SFX.tone({ f: 300, f2: 240, dur: .2, vol: .045, type: 'triangle' }); } },
        { m: sp.yuerShake, say: ['呼——甩干啦！'], snd: 'yuer', act: () => { sp.shake = 1.2; burstAt(sp.yuerShake, { dy: .12, n: 16, speed: .2, size: .02, life: .9, colors: [0xBFE4F8, 0xFFFFFF, 0xD8F0EA] }); SFX.noise({ type: 'highpass', f: 2400, dur: .3, vol: .07 }); } }
      );
      sp.update = (dt, t) => {
        // 天气盘翻盘：当前盘旋出，另一盘旋入
        if (sp.dialT >= 0) {
          sp.dialT += dt / .7; const q2 = U.smooth(Math.min(1, sp.dialT));
          const dir = sp.rainOn ? -1 : 1;
          sp.dialSunny.scale.setScalar(Math.max(.001, sp.rainOn ? 1 - q2 : q2));
          sp.dialRain.scale.setScalar(Math.max(.001, sp.rainOn ? q2 : 1 - q2));
          sp.dialSunny.rotation.z = dir * (sp.rainOn ? q2 : 1 - q2) * 4.7;
          sp.dialRain.rotation.z = -dir * (sp.rainOn ? 1 - q2 : q2) * 4.7;
          if (sp.dialT >= 1) {
            sp.dialT = -1;
            sp.dialSunny.scale.setScalar(sp.rainOn ? .001 : 1); sp.dialSunny.rotation.z = 0;
            sp.dialRain.scale.setScalar(sp.rainOn ? 1 : .001); sp.dialRain.rotation.z = 0;
            if (sp.rainOn && !sp.saidRain) { sp.saidRain = true; FXS.flash = Math.max(FXS.flash, .1); const lc = local(Bk, Bk.cw * .74, Bk.ch * .3); burst(lc.panel, lc.x, lc.y, .01, { n: 20, speed: .22, size: .022, life: .9, colors: [0xBFD8E8, 0xFFFFFF, 0x9FC4D8] }); }
            if (!sp.rainOn) sp.saidRain = false;
          }
        }
        if (!sp.rainOn && sp.dialT < 0) sp.dialSunny.rotation.z = Math.sin(t * .5) * .04;
        // 雨量平滑趋近，驱动立板转阴、雨滴与羽儿换图
        sp.rainK = U.clamp(sp.rainK + (sp.rainOn ? dt : -dt) / .6, 0, 1);
        altM.forEach(m => { m.material.opacity = sp.rainK * .95; });
        sp.yuerRain.scale.setScalar(Math.max(.001, U.easeOutBack(sp.rainK, 2.2)));
        sp.yuerShake.scale.setScalar(Math.max(.001, 1 - sp.rainK));
        if (sp.rainK > .05) {
          sp.rainAcc += dt * 26 * sp.rainK;
          while (sp.rainAcc > 1) {
            sp.rainAcc--; const pnl = Math.random() < .5 ? Fr.R : Fr.Lg;
            emit(pnl, (Math.random() - .5) * Fr.L * 1.8, Fr.H * (.38 + Math.random() * .1), .01, { kind: 'dust', vy: -.55, vx: .04, drag: 0, size: .013, life: .8, color: 0xCFE4EC, op: .8 });
          }
        }
        sp.drip = Math.max(0, sp.drip - dt);
        sp.yuerRain.rotation.z = Math.sin(t * 8) * .03 * sp.drip + Math.sin(t * 1.2) * .02;
        sp.shake = Math.max(0, sp.shake - dt);
        sp.yuerShake.rotation.z = Math.sin(t * 16) * .09 * sp.shake;
        hop(sp.yuerRain, dt); hop(sp.yuerShake, dt);
      };
      hiddenStar(sp, Bk, Bk.cw * .1, Bk.ch * .6, 46);
    },
    5(sp, A) {   // 日月同辉：拉纸舌头——立板黄昏转夜（night alt）、月亮升起、萤火虫点灯
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      const altM = [Bk.Lg.userData.alt, Bk.R.userData.alt];   // 夜空版立板
      sp.moon = piece(Bk, 'moon', an.moon[0], an.moon[1], 210, { ax: .5, ay: .5, dz: .013 });
      sp.moon.material.opacity = 0; sp.moon.visible = false;
      sp.raft = piece(Fr, 'raft', an.raft[0], an.raft[1], 220, { dz: .014 });
      sp.nest = piece(Fr, 'nest', an.nest[0], an.nest[1], 200, { dz: .014 });
      sp.yuerNight = piece(Fr, 'yuerNight', an.yuerNight[0], an.yuerNight[1], 270, { dz: .015 });
      sp.fireflies = piece(Fr, 'fireflies', an.firefly[0], an.firefly[1], 130, { ax: .5, ay: .5, dz: .015 });
      sp.fireflies.material.opacity = 0; sp.fireflies.visible = false;
      sp.nightK = 0; sp.saidGlow = false; sp.nestT = 0; sp.raftBob = 0;
      const tw = twinkles(Bk, 26, 51, 0xFFF2C8, () => sp.nightK);
      sp.fx.push((dt, t) => tw(t));
      sp.taps.push(
        { m: sp.yuerNight, say: ['晚安，日月潭。明天见！'], snd: 'yuer', act: () => { sp.nestT = 1.2; } },
        { m: sp.fireflies, say: ['萤火虫的小灯，亮了！'], snd: 'critter', act: () => { burstAt(sp.fireflies, { dy: .05, n: 10, speed: .1, size: .02, life: 1, colors: [0xFFD27A, 0xFFE9A8] }); SFX.tone({ f: 1760, f2: 2300, dur: .12, vol: .035 }); } },
        { m: sp.raft, say: ['月亮出来喽。'], snd: 'grandpa', act: () => { sp.raftBob = 1.2; } },
        { m: sp.nest, act: () => { sp.nestT = 1.2; SFX.tone({ f: 520, f2: 640, dur: .15, vol: .04, type: 'triangle' }); } }
      );
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        // 黄昏 → 夜：alt 淡入，月亮同窗升起
        const target = k > .5 ? 1 : 0;
        const dir = target > sp.nightK ? dt / 1.4 : target < sp.nightK ? -dt / .9 : 0;
        sp.nightK = U.clamp(sp.nightK + dir, 0, 1);
        const q = sp.nightK;
        altM.forEach(m => { m.material.opacity = q; });
        sp.moon.visible = q > .01;
        sp.moon.material.opacity = q;
        sp.moon.position.y = sp.moon.userData.base.y + q * (190 * Bk.H / Bk.ch);
        sp.moon.rotation.z = Math.sin(t * .5) * .03;
        if (q > .9 && sp.s === currentSpread() && !sp.saidGlow) {
          sp.saidGlow = true; FXS.flash = Math.max(FXS.flash, .12); chime([659, 880, 1047]);
          say(sp.fireflies, '萤火虫的小灯，亮了！'); voice('critter');
        }
        if (q < .25) sp.saidGlow = false;
        // 萤火虫入夜才亮
        sp.fireflies.material.opacity = Math.max(0, (q - .3) / .7);
        sp.fireflies.visible = q > .32;
        if (sp.fireflies.visible) {
          sp.fireflies.position.y = sp.fireflies.userData.base.y + Math.sin(t * .8) * .015;
          sp.fireflies.position.x = sp.fireflies.userData.base.x + Math.sin(t * .6) * .02;
          sp.fireflies.rotation.z = Math.sin(t * .9) * .05;
        }
        if (q > .6 && Math.random() < dt * 1.2) {
          const pnl = Math.random() < .5 ? Fr.R : Fr.Lg;
          emit(pnl, (Math.random() - .5) * Fr.L * 1.6, Fr.H * (.1 + Math.random() * .5), .01, { kind: 'glow', vy: .02, vx: (Math.random() - .5) * .02, size: .018, life: 2.5, twinkle: 8, color: 0xFFD27A, op: .85 });
        }
        // 巢里羽儿轻轻呼吸；竹筏靠岸随波
        sp.nestT = Math.max(0, sp.nestT - dt);
        sp.yuerNight.scale.setScalar(1 + Math.sin(t * 1.6) * .012 + (sp.nestT > 0 ? Math.sin(t * 10) * .02 * sp.nestT : 0));
        sp.raftBob = Math.max(0, sp.raftBob - dt);
        sp.raft.position.y = sp.raft.userData.base.y + Math.sin(t * .9) * .004 + (sp.raftBob > 0 ? Math.sin(t * 5) * .006 * sp.raftBob : 0);
        sp.raft.rotation.z = Math.sin(t * 1.1) * .015;
        hop(sp.yuerNight, dt);
      };
      sp.onPull = on => { if (on) { [0, .3, .6, .9].forEach(d => SFX.noise({ type: 'lowpass', f: 600, dur: .05, vol: .1, delay: d })); whoosh(.5); } };
      hiddenStar(sp, Bk, Bk.cw * .9, Bk.ch * .5, 46);
    }
  };
  const DETAILS = {};

  /* ---------------- ambience ---------------- */
  // 晨雾芦苇 · 日出水波 · 湖心竹筏 · 骤雨 · 夜晚虫鸣（Stable Audio 3 真实采样，window.BED_AUDIO 由 src/audio.js 嵌入）
  function makeBeds() { const A = window.BED_AUDIO || {}; return ['reed', 'gold', 'lake', 'rain', 'night'].map(k => A[k] ? SFX.bed({ url: A[k] }) : null); }
  function bedLevel(i) { return [.14, .13, .16, .12, .1][i]; }

  /* ---------------- auto demo ---------------- */
  async function demoScript(W8, S) {
    if (currentSpread() !== 0) { spreads.forEach(sp => { sp.pT = 0; }); cam.zoom = 1; await W8(1.8); }
    spreads.forEach(sp => { sp.pT = 0; }); cam.zoom = 1;
    await W8(.8); await goTo(1); await W8(.6);
    let rd = demoDub(1), s = S(1);
    poke(s, s.sign); await W8(1.2); poke(s, s.reeds); await W8(2.6); poke(s, s.fish); await rd; await W8(.4);
    await goTo(2); await W8(.6);
    rd = demoDub(2); s = S(2);
    poke(s, s.fogPuff); await W8(1); poke(s, s.raft); await rd; await W8(.4);
    await pull(s, 1, 2.4); await W8(3.2);
    await goTo(3); await W8(.6);
    rd = demoDub(3); s = S(3);
    poke(s, s.raft); await W8(2); poke(s, s.waterbird); await rd; await W8(.4);
    await goTo(4); await W8(.6);
    rd = demoDub(4); s = S(4);
    poke(s, s.dialSunny); await W8(2.6); poke(s, s.dialRain); await W8(1.4); poke(s, s.yuerShake); await rd; await W8(.4);
    await goTo(5); await W8(.6);
    rd = demoDub(5); s = S(5);
    poke(s, s.yuerNight); await W8(1.6);
    await pull(s, 1, 2.4); await W8(3); poke(s, s.fireflies); await rd; await W8(.4);
    Toy.toast('全书完 · 晚安，日月潭', 3200); await W8(2);
  }

  /* ---------------- film script (30 s) ---------------- */
  function filmShots() {
    return [
      K(0, .5, .04, .08, .5, 1.05, 2.3), K(.8, .45, .06, .02, .3, .96, 2.05), K(1.8, 0, .18, .04, .05, .9, 2.42),
      K(3.2, -.08, .2, .04, .2, 1.02, 2.0), K(4.6, .18, .18, .1, -.2, 1.03, 1.85), K(5.3, 0, .2, .04, -.04, .94, 2.36),
      K(5.7, .26, .22, .05, -.15, 1.0, 1.9), K(7.2, .22, .2, .02, -.26, 1.03, 1.75), K(8.0, 0, .2, .04, .02, .94, 1.6),
      K(10.0, .2, .18, .1, .1, 1.04, 1.9), K(12.0, -.15, .22, .05, .15, 1.02, 2.0), K(13.2, 0, .2, .04, 0, .94, 1.2),
      K(14.8, .28, .2, .02, -.16, 1.0, 1.9), K(16.4, .26, .18, .1, -.2, 1.03, 1.8), K(17.6, 0, .2, .04, .02, .94, 1.2),
      K(19.2, .22, .24, .05, .18, 1.03, 1.85), K(21.6, .1, .28, .05, .05, .99, 2.4), K(25.4, 0, .16, .04, 0, .86, 2.9), K(28.0, 0, .16, .04, -.04, .82, 3.0)
    ];
  }
  function filmSegs() {
    return [
      { s: 1, a: 1.0, b: 5.3, title: '群山环抱', sub: '清晨的日月潭还在薄雾里睡着，芦苇丛里蹦出了小导游羽儿。' },
      { s: 2, a: 5.7, b: 9.6, title: '雾散日出', sub: '拉一拉纸舌头，太阳叫醒了金色的湖。' },
      { s: 3, a: 10.0, b: 14.4, title: '光华岛巡游', sub: '点点竹筏，跟着羽儿绕光华岛慢慢划一圈。' },
      { s: 4, a: 14.8, b: 18.8, title: '晌午骤雨', sub: '天气盘一转，急雨说来就来，说停就停。' },
      { s: 5, a: 19.2, b: 28.3, title: '日月同辉', sub: '月亮从山后探出头，萤火虫提着小灯笼——晚安，日月潭。' }
    ];
  }
  function filmActs() {
    const S = i => spreads[i - 1], pullTo = (sp, dur) => () => { SFX.tone({ f: 900, dur: .02, vol: .08 }); sp.demoPull = { from: sp.pT, to: 1, t: 0, dur }; };
    const pk = (i, key, line = 0) => () => { const sp = S(i), m = typeof key === 'function' ? key(sp) : sp[key]; poke(sp, m, line); };
    return [
      [.7, () => turn(1)],
      [1.6, pk(1, 'sign')], [2.4, pk(1, 'reeds')], [4.2, pk(1, 'fish')],
      [5.3, () => turn(1)],
      [6.4, pk(2, 'fogPuff')], [7.4, () => pullTo(S(2), 2.0)()],
      [9.6, () => turn(1)],
      [10.4, pk(3, 'raft')], [12.4, pk(3, 'waterbird')],
      [14.4, () => turn(1)],
      [15.4, pk(4, 'dialSunny')], [16.8, pk(4, 'dialRain')], [17.8, pk(4, 'yuerShake')],
      [18.8, () => turn(1)],
      [19.8, pk(5, 'yuerNight')], [21.2, () => pullTo(S(5), 2.0)()], [24.8, pk(5, 'fireflies')], [26.6, pk(5, 'raft')]
    ];
  }

  /* ---------------- voiced film hooks ---------------- */
  function speaker(s, role, sp) {
    const map = {
      1: { '羽儿': sp.yuerPop },
      2: { '爷爷': sp.raft, '羽儿': sp.yuerRaft },
      3: { '爷爷': sp.raft, '羽儿': sp.yuerRaft, '小动物': sp.waterbird },
      4: { '羽儿': sp.rainK > .5 ? sp.yuerRain : sp.yuerShake },
      5: { '羽儿': sp.yuerNight, '爷爷': sp.raft }
    }[s] || {};
    return map[role] || null;
  }
  const FILM_HOOKS = {
    popYuer(sp) { const t = sp.taps.find(q => q.m === sp.reeds); if (t) t.act(); },
    startTour(sp) { const t = sp.taps.find(q => q.m === sp.raft); if (t) t.act(); },
    skim(sp) { if (sp.skimT < 0) { sp.skimT = 0; chirp(); } },
    flipDial(sp) { const t = sp.taps.find(q => q.m === (sp.rainOn ? sp.dialRain : sp.dialSunny)); if (t) t.act(); },
    shakeYuer(sp) { if (sp.rainK < .5) poke(sp, sp.yuerShake); },
    nest(sp) { sp.nestT = 1.2; }
  };
