  /* ===================== 坐井观天 · story ===================== */
  const BOOK = {
    title: '坐井观天', sub: '一本会站起来的纸艺立体书', coverHex: 0x2F4A38, spineHex: 0x24382B, deskPiece: 'pond',
    endHint: '全书完 · 呱呱还在想天有多大 · 找找每页藏起来的星星吧', filmEnd: 28.5
  };
  const C = { ink: '#26362C', cream: '#F6EFD8', gold: '#E2B04A', sky: '#7FB5D8', lotus: '#9CBF5A', bird: '#5EA8C8', moss: '#5E8A5A', dusk: '#E08A4A' };
  const STORY = [
    null,
    { title: '井底之家', tab: '探头', hint: '拉动纸舌头，看看荷叶后面是谁 · 点点呱呱、慢慢和小青苔',
      text: ['呱呱天天躺在荷叶床上，看着头顶的天。', '井底安静又舒服，蜗牛慢慢就住在旁边。', '天嘛，就是圆圆的一小块，他再熟悉不过了。'] },
    { title: '头顶的天', tab: '', dial: '点按井口的圆盘 ↻', hint: '点点井口的圆盘，看看天有多大 · 再点点呱呱',
      text: ['这一天，呱呱又抬起头看天。', '可是井口的圆盘一转——', '白云、飞鸟、太阳，原来天上有这么多东西。'] },
    { title: '小鸟来做客', tab: '来做客', hint: '拉动纸舌头，请啾啾来做客 · 点点小花和羽毛',
      text: ['正说着，一只蓝色小鸟落在了井沿上。', '她叫啾啾，从天的那边飞来，见多识广。', '呱呱歪着脑袋，怎么也不肯信。'] },
    { title: '谁说得对', tab: '迟疑', hint: '点点呱呱，听听他怎么说 · 拉拉纸舌头看他变脸 · 点点慢慢',
      text: ['呱呱挺起胸脯，把话说得响响亮亮。', '话说得响亮，呱呱却忽然停住了。', '蜗牛慢慢说：出去看一看，才知道呀。'] },
    { title: '小鸟飞走了', tab: '飞走', hint: '拉动纸舌头送啾啾回家 · 看月亮升上井口 · 找找萤火虫',
      text: ['啾啾展开翅膀，一下子飞进了天里。', '月亮升上井口，呱呱还在想呀想。', '小朋友，你愿意告诉呱呱答案吗？']
    }
  ];
  const PAGE = [null,
    { a: '#2E4636', b: '#20312A', line: 'rgba(190,220,170,.25)', star: 'rgba(240,210,130,.6)', deco: 'moss', ink: '#7FA36A' },
    { a: '#3E5C48', b: '#2A4234', line: 'rgba(190,225,240,.28)', star: 'rgba(150,205,235,.6)', deco: 'dots', ink: '#8FB08A' },
    { a: '#BFD9E8', b: '#8FB8D0', line: 'rgba(50,80,110,.3)', star: 'rgba(255,255,255,.75)', deco: 'flowers', ink: '#5E88A8' },
    { a: '#35503E', b: '#263C2E', line: 'rgba(190,220,170,.25)', star: 'rgba(240,210,130,.55)', deco: 'moss', ink: '#7FA36A' },
    { a: '#3E3C55', b: '#2C2A40', line: 'rgba(240,200,150,.25)', star: 'rgba(250,230,160,.6)', deco: 'stars', ink: '#9A8FB8' }
  ];
  const VOICES = {
    frog: { f: 300, type: 'sawtooth', lp: 900, spread: .3, gap: .12, vol: .055 },
    bird: { f: 950, type: 'square', lp: 2600, gap: .06, vol: .05 },
    snail: { f: 260, type: 'triangle', lp: 1100, spread: .15, gap: .16, vol: .05 }
  };

  /* 圆盘对位纪律：与画进 canvas 的 ring 圆窗对位的 Bk 层圆盘（dial/dusk/night），
     dz 必须保持贴面值（.002 级）。dz 浮起沿 panel 法线，浮起视差随窗口宽高比/相机 fit
     变化（窄窗放大到几十 px），固定补偿救不了 —— 曾经 +110/55 补偿在宽窗下看似收敛，
     窄窗全歪。立牌类（Fr 层青蛙等）无对位需求，dz 浮起保留立体感。 */

  /* ---------------- printed pages + cover ---------------- */
  function flowerDot(g, x, y, r, col, eye = '#F2C14E') { g.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .8, 0, 7); g.fill(); } g.fillStyle = eye; g.beginPath(); g.arc(x, y, r * .6, 0, 7); g.fill(); }
  function pageDeco(g, s, side, rnd) {
    const d = PAGE[s].deco, ink = PAGE[s].ink;
    g.save();
    if (d === 'moss') for (let i = 0; i < 60; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, r = 5 + rnd() * 12;
      g.globalAlpha = .1 + rnd() * .12; g.fillStyle = ink;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + (rnd() - .5) * r * 2, y + (rnd() - .5) * r, r * (.5 + rnd() * .4), 0, 7); g.fill(); }
    }
    if (d === 'dots') for (let i = 0; i < 46; i++) { g.globalAlpha = .12 + rnd() * .14; g.fillStyle = i % 3 ? ink : '#D8E8F0'; g.beginPath(); g.arc(rnd() * PG_W, rnd() * PG_H, 3 + rnd() * 7, 0, 7); g.fill(); }
    if (d === 'flowers') for (let i = 0; i < 34; i++) { g.globalAlpha = .16 + rnd() * .12; flowerDot(g, rnd() * PG_W, rnd() * PG_H, 5 + rnd() * 6, [ink, '#FFFFFF', '#E9B44C', '#8FB0D8'][i % 4]); }
    if (d === 'stars') for (let i = 0; i < 44; i++) { g.globalAlpha = .14 + rnd() * .2; star4(g, rnd() * PG_W, rnd() * PG_H, 4 + rnd() * 9, i % 3 ? ink : '#F2E2B8'); }
    g.restore();
  }
  function linen(g, w, h, base) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.globalAlpha = .07; g.fillStyle = '#fff'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); g.globalAlpha = 1;
  }
  function cover() {
    const c = mk(PG_W, PG_H), g = c.getContext('2d');
    linen(g, PG_W, PG_H, '#33503E');
    g.strokeStyle = 'rgba(226,190,120,.5)'; g.lineWidth = 3;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      g.save(); g.translate(sx > 0 ? 66 : PG_W - 66, sy > 0 ? 66 : PG_H - 66); g.scale(sx, sy);
      g.beginPath(); g.moveTo(0, 130); g.quadraticCurveTo(10, 10, 130, 0); g.stroke();
      for (let k = 0; k < 5; k++) { const t = k / 5, x = 10 + t * 115, y = 115 - t * 105; g.fillStyle = 'rgba(226,190,120,.55)'; g.beginPath(); g.ellipse(x, y, 9, 4, -.7, 0, 7); g.fill(); }
      g.restore();
    }
    const cx = PG_W / 2, cy = 750, R = 380;
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const gr = g.createRadialGradient(cx, cy - 80, 40, cx, cy, R); gr.addColorStop(0, '#F6EFD8'); gr.addColorStop(1, '#D5CCA4'); g.fillStyle = gr; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const s = R * 2 * .96 / Math.max(IM.cover.width, IM.cover.height); g.drawImage(IM.cover, cx - IM.cover.width * s / 2, cy - IM.cover.height * s / 2, IM.cover.width * s, IM.cover.height * s);
    g.restore();
    g.strokeStyle = C.gold; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R + 6, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R + 22, 0, 7); g.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; star4(g, cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), 10, C.gold); }
    g.lineWidth = 5; g.strokeRect(48, 48, PG_W - 96, PG_H - 96);
    g.font = `120px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#1E3327'; g.fillText(BOOK.title, PG_W / 2 + 5, 198); g.fillStyle = '#F2DF9E'; g.fillText(BOOK.title, PG_W / 2, 193);
    g.font = `34px ${FONT}`; g.fillStyle = '#E5D398'; g.fillText(BOOK.sub, PG_W / 2, 288);
    g.fillText('· 翻开它 ·', PG_W / 2, PG_H - 126);
    grain(g, PG_W, PG_H, .06);
    return c;
  }
  function backCover() { const c = mk(256, 360), g = c.getContext('2d'); linen(g, 256, 360, '#33503E'); return c; }

  /* ---------------- extra paper bits ---------------- */
  function storyExtras() { }
  // golden motes drifting up through a layer
  function motes(sp, ly, rate, cols, o = {}) {
    let acc = 0;
    sp.fx.push(dt => { if (sp.alpha < Math.PI * .9) return; acc += dt * rate; while (acc > 1) { acc--; const right = Math.random() < .5, pnl = right ? ly.R : ly.Lg; emit(pnl, (right ? 1 : -1) * (.05 + Math.random() * .9) * ly.L, (o.y0 || .05) * ly.H + Math.random() * (o.yh || .6) * ly.H, .05, { kind: o.kind || 'glow', vy: o.vy == null ? .03 : o.vy, vx: (Math.random() - .5) * .03, drag: .1, size: o.size || .022, life: 2.5 + Math.random() * 2, twinkle: 6, color: cols[Math.floor(Math.random() * cols.length)], op: o.op || .9 }); } });
  }
  // little sparkles left behind by something that moves
  function trailOf(sp, m, every = .12, col = 0xFFE9A8, size = .02) { let acc = 0; sp.fx.push(dt => { if (sp.alpha < Math.PI * .9 || !m.visible || m.scale.y < .2) return; acc += dt; if (acc > every) { acc = 0; emit(m.parent, m.position.x, m.position.y, m.position.z + .002, { vy: -.02, size, life: .8, twinkle: 12, color: col }); } } ); }
  // a soft beam of light falling into the well
  function wellBeam(ly, px, py, wPx, hPx) {
    const c = mk(64, 256), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, 'rgba(255,244,205,.85)'); gr.addColorStop(1, 'rgba(255,244,205,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    g.globalCompositeOperation = 'destination-in';
    const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = h; g.fillRect(0, 0, 64, 256);
    const m = addSprite(ly.R, new THREE.CanvasTexture(c), 0xFFF4D0);
    const lc = local(ly, px, py); m.position.set(lc.x, lc.y, .006); m.scale.set(px2u(ly, wPx), px2u(ly, hPx), 1);
    m.material.color.copy(hot(0xFFF2C8, 1.35)); m.material.opacity = .3;
    return (dt, t) => { m.material.opacity = .22 + .08 * Math.sin(t * .6); };
  }

  /* ---------------- pop-up layers (art) ---------------- */
  const ART = {
    1() {   // 井底之家：远景井壁石墙，中景水洼石头，前景荷叶床+邻居
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        place(g, 'wall', w * .5, h * .99, h * .98, { rim: 9 });
        an.beam = [w * .5, h * .12];
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 'pond', w * .3, h * .86, h * .26, { rim: 8 });
        an.pond = [w * .3, h * .82];
        place(g, 'rock', w * .76, h * .93, h * .22);
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.pad = [w * .4, h * .97]; an.padH = h * .56;
        an.snail = [w * .8, h * .99]; an.moss = [w * .12, h * .99];
      }
      return { layers: [B, M, F], an };
    },
    2() {   // 头顶的天：井壁石环立在右页（圆窗必须正圆，不能跨书脊）
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const rg = place(g, 'ring', w * .74, h * .99, h * .96, { rim: 9 });
        an.dial = rg.at(.5, .5); an.dialR = rg.h * .155; an.dialFull = rg.h * .93;   // 圆窗中心 + 圆窗半径 + 大天全盘直径（像素）
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.frog = [w * .3, h * .995];
      }
      return { layers: [B, M, F], an };
    },
    3() {   // 小鸟来做客：上天空、中井沿、下井内暗壁
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        place(g, 'sky', w * .5, h * .58, h * .58, { rim: 9 });
      }
      { const [c, g] = M, w = c.width, h = c.height; }
      { const [c, g] = F, w = c.width, h = c.height;
        // 井沿草皮横贯跨页作地面线（程序草带自带纸边，V 折是立体书地面线常态）
        // 左端裁掉 25%：V 折透视下草带左臂斜线必穿左页板首行高度带，上下平移只滑动交点，
        // 只有截短才能让坡段在坠入文字板前收尾（切口白边像裁切草皮条）；y .74→.80 让右臂沉回折缝
        g.save(); g.beginPath(); g.rect(w * .25, 0, w * .75, h); g.clip();
        grassStrip(g, w, h, h * .80, '#6B9A58', 23);
        g.restore();
        an.rimY = h * .80;
        an.frog = [w * .27, h * .80]; an.flower = [w * .6, h * .795]; an.feather = [w * .15, h * .5];
      }
      return { layers: [B, M, F], an };
    },
    4() {   // 谁说得对：井壁复用，中央石台，呱呱+慢慢
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        g.save(); g.filter = 'brightness(.82)'; place(g, 'wall', w * .5, h * .99, h * .98, { rim: 9 }); g.restore();
        an.beam = [w * .5, h * .1];
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 'stone', w * .68, h * .93, h * .28, { rim: 8 });
        an.stone = [w * .68, h * .9];
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.frog = [w * .34, h * .99]; an.snail = [w * .8, h * .99];
      }
      return { layers: [B, M, F], an };
    },
    5() {   // 小鸟飞走了：井壁石环立在右页，黄昏圆窗→月夜；呱呱在左页望月
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const rg = place(g, 'ring', w * .74, h * .99, h * .96, { rim: 9 });
        an.win = rg.at(.5, .5); an.winR = rg.h * .155;
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.frog = [w * .3, h * .99]; an.firefly = [w * .2, h * .86]; an.bird = [w * .62, h * .74];
      }
      return { layers: [B, M, F], an };
    }
  };

  /* ---------------- spreads: pieces + behaviour ---------------- */
  const lx = (ly, px) => local(ly, px, 0).x, ly_ = (ly, py) => local(ly, 0, py).y;
  const SPREADS = {
    1(sp, A) {   // 井底之家：纸舌头——荷叶床翻开，呱呱探头
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = []; sp.puff = 0;
      sp.pad = piece(Fr, 'pad', an.pad[0], an.pad[1], an.padH, { dz: .008 });
      sp.frogPop = piece(Fr, 'frogPop', an.pad[0] + fw * .06, an.pad[1] - fh * .015, an.padH * 1.12, { dz: .005 });
      sp.frogPop.scale.setScalar(.001);
      const pad0 = sp.pad.userData.base.clone();
      sp.snail = piece(Fr, 'snail', an.snail[0], an.snail[1], fh * .26, { dz: .012 });
      sp.moss = piece(Fr, 'moss', an.moss[0], an.moss[1], fh * .2, { dz: .012 });
      sp.fx.push(wellBeam(Bk, an.beam[0], an.beam[1], fh * .16, fh * .6));
      motes(sp, Md, 2.5, [0xFFE2A0, 0xFFF6D0, 0xD8F0C0], { y0: .15, yh: .7 });
      const pond = hotspot(Md, an.pond[0], an.pond[1], fh * .2, fh * .1);
      sp.taps.push(
        { m: sp.frogPop, say: ['我的井，全世界最舒服！', '天嘛，就是圆圆的一小块。', '躺在荷叶床上最舒服啦！'], snd: 'frog' },
        { m: sp.pad, say: ['软软的荷叶床～', '这是我的小被子。'], snd: 'frog' },
        { m: sp.snail, say: ['别急……我马上就到。', '井底的日子，慢慢过嘛。'], snd: 'snail', act: () => { sp.stretch = 1.2; SFX.tone({ f: 420, f2: 620, dur: .3, vol: .04, type: 'triangle' }); } },
        { m: sp.moss, act: () => { burstAt(sp.moss, { dy: .1, n: 12, speed: .12, size: .022, life: .9, colors: [0xBFE8FF, 0xFFFFFF, 0xD8F0C0] }); SFX.tone({ f: 1560, f2: 2100, dur: .1, vol: .04 }); } },
        { m: pond, act: () => { sp.ripple = 1; [0, .1, .2].forEach(d => SFX.tone({ f: 640 - d * 400, f2: 420, dur: .09, vol: .05, type: 'sine', delay: d })); burst(Md, lx(Md, an.pond[0]), local(Md, 0, an.pond[1]).y, .012, { n: 10, speed: .1, size: .02, life: .8, colors: [0xBFE4F8, 0xFFFFFF] }); } }
      );
      sp.stretch = 0; sp.ripple = 0; sp.saidHi = false;
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p), moving = Math.abs(sp.pT - sp.p) > .01;
        // 荷叶床向左下翻开让位，呱呱从后面探出来
        sp.pad.position.x = pad0.x - k * px2u(Fr, fh * .1);
        sp.pad.position.y = pad0.y + k * px2u(Fr, fh * .02);
        sp.pad.rotation.z = -k * .5;
        sp.pad.scale.setScalar(Math.max(.001, 1 - k * .25));
        sp.frogPop.scale.setScalar(Math.max(.001, U.easeOutBack(U.clamp(k * 1.4 - .2, 0, 1), 2)));
        if (sp.p > .85 && sp.s === currentSpread() && !sp.saidHi) { sp.saidHi = true; burstAt(sp.frogPop, { dy: .16, n: 22, speed: .26, size: .028, life: 1, colors: [0xFFE2A0, 0xFFFFFF, 0xD8F0C0] }); say(sp.frogPop, '咦，谁在拉我的被子？哦，是你们呀！'); voice('frog'); after(sp, 1.8, () => { say(sp.snail, '早上好呀，呱呱。'); voice('snail'); }); }
        if (sp.p < .25) sp.saidHi = false;
        sp.stretch = Math.max(0, sp.stretch - dt); sp.snail.rotation.z = Math.sin(t * (sp.stretch > 0 ? 6 : 1.2)) * (sp.stretch > 0 ? .1 : .04);
        sp.ripple = Math.max(0, sp.ripple - dt);
        hop(sp.snail, dt);
        if (moving && Math.random() < dt * 6) emit(Fr.R, (Math.random() - .3) * Fr.L, Fr.H * .2 + Math.random() * Fr.H * .5, .01, { kind: 'dust', color: 0xE8DFC0, vx: (Math.random() - .5) * .04, vy: .04, size: .035, life: .8 });
      };
      sp.onPull = on => { if (on) [0, .3, .6, .9].forEach(d => SFX.noise({ type: 'lowpass', f: 500, dur: .05, vol: .12, delay: d })); };
      hiddenStar(sp, Bk, Bk.cw * .08, Bk.ch * .5, 48);
    },
    2(sp, A) {   // 头顶的天：点按井口圆盘，小天 ⇄ 大天
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      const dH = an.dialR * 2.05, bH = an.dialFull;
      sp.dialSmall = piece(Bk, 'dialSmall', an.dial[0], an.dial[1] + an.dialR * .06, dH, { ax: .5, ay: .5, dz: .002, rim: 5 });
      sp.dialBig = piece(Bk, 'dialBig', an.dial[0], an.dial[1] + an.dialR * .06, bH, { ax: .5, ay: .5, dz: .0025, rim: 5 });
      sp.dialBig.scale.setScalar(.001);
      sp.frogUp = piece(Fr, 'frogUp', an.frog[0], an.frog[1], fh * .62, { dz: .014 });
      motes(sp, Md, 2, [0xFFE2A0, 0xD8ECF8], { y0: .3, yh: .5 });
      sp.dialK = 0; sp.dialT = -1; sp.big = false; sp.saidBig = false;
      const flip = () => {
        sp.big = !sp.big; sp.dialT = 0;
        SFX.noise({ type: 'bandpass', f: 1400, dur: .4, vol: .12, q: .7 });
        [0, .08, .16, .24].forEach(d => tick(1300 + Math.random() * 400, .05));
      };
      sp.taps.push(
        { m: sp.dialSmall, act: flip }, { m: sp.dialBig, act: flip },
        { m: sp.frogUp, say: ['天嘛，就井口那么圆，那么大！', '咦！天怎么突然变大了？', '白云！还有小鸟和太阳！'], snd: 'frog', act: () => { if (!sp.big) flip(); } }
      );
      sp.update = (dt, t) => {
        if (sp.dialT >= 0) {
          sp.dialT += dt / .7; const q = U.smooth(Math.min(1, sp.dialT));
          const dir = sp.big ? -1 : 1;   // 翻盘：当前盘旋出，另一盘旋入
          sp.dialSmall.scale.setScalar(Math.max(.001, sp.big ? 1 - q : q));
          sp.dialBig.scale.setScalar(Math.max(.001, sp.big ? q : 1 - q));
          sp.dialSmall.rotation.z = dir * (sp.big ? q : 1 - q) * 4.7;
          sp.dialBig.rotation.z = -dir * (sp.big ? 1 - q : q) * 4.7;
          if (sp.dialT >= 1) {
            sp.dialT = -1;
            sp.dialSmall.scale.setScalar(sp.big ? .001 : 1); sp.dialSmall.rotation.z = 0;
            sp.dialBig.scale.setScalar(sp.big ? 1 : .001); sp.dialBig.rotation.z = 0;
            if (sp.big && !sp.saidBig) { sp.saidBig = true; FXS.flash = Math.max(FXS.flash, .18); burst(sp.dialBig.parent, sp.dialBig.position.x, sp.dialBig.position.y, .01, { n: 26, speed: .3, size: .03, life: 1, colors: [0xFFFFFF, 0xFFE2A0, 0xA8DCF8] }); chime([784, 988, 1319]); say(sp.frogUp, '哇！白云、飞鸟、太阳——天原来这么大！'); voice('frog'); }
            if (!sp.big) sp.saidBig = false;
          }
        }
        if (sp.big && sp.dialT < 0) sp.dialBig.rotation.z = Math.sin(t * .5) * .04;
        sp.frogUp.rotation.z = Math.sin(t * 1.1) * .03 + (sp.big ? Math.sin(t * 2.2) * .02 : 0);
        hop(sp.frogUp, dt);
      };
      hiddenStar(sp, Bk, Bk.cw * .9, Bk.ch * .3, 48);
    },
    3(sp, A) {   // 小鸟来做客：啾啾从井沿后弹跳登场
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.birdIn = piece(Fr, 'birdIn', fw * .8, an.rimY - fh * .015, fh * .46, { dz: .016 });
      sp.birdIn.scale.setScalar(.001);
      sp.flower = piece(Fr, 'flower', an.flower[0], an.flower[1], fh * .14, { ax: .5, ay: .92, dz: .014 });
      sp.feather = piece(Fr, 'feather', an.feather[0], an.feather[1], fh * .16, { ax: .5, ay: .5, dz: .01 });
      sp.frogUp2 = piece(Fr, 'frogUp', an.frog[0], an.frog[1], fh * .5, { dz: .012 });
      sp.came = false; sp.shy = false;
      const arrive = () => {
        if (sp.came) return; sp.came = true; sp.popT = 0;
        chirp(); after(sp, .2, () => chirp());
        SFX.noise({ type: 'bandpass', f: 2200, dur: .3, vol: .08, q: .8 });
      };
      sp.taps.push(
        { m: sp.birdIn, say: ['你好呀！我从天的那边飞来的！', '天大得很，大得没有边呢！', '真的！不信你跳出来看呀！'], snd: 'bird', act: () => { if (!sp.came) { arrive(); return; } chirp(); sp.hop2 = 1; } },
        { m: sp.frogUp2, say: ['不会吧，你可别骗我。', '天就井口那么大呀？', '跳出去……我有点怕。'], snd: 'frog' },
        { m: sp.flower, act: () => { sp.sway = 1.4; [0, .07].forEach(d => SFX.tone({ f: 1180 + d * 600, dur: .05, vol: .035, delay: d })); burst(sp.flower.parent, sp.flower.position.x, sp.flower.position.y + .06, .012, { n: 8, speed: .1, size: .018, life: .8, colors: [0xF2E2A0, 0xFFFBF0] }); } },
        { m: sp.feather, act: () => { sp.drift = 0; SFX.noise({ type: 'lowpass', f: 900, dur: .4, vol: .05 }); } }
      );
      const rimHot = hotspot(Fr, fw * .8, an.rimY - fh * .06, fw * .24, fh * .16);
      sp.taps.push({ m: rimHot, act: arrive });
      sp.onPull = on => { if (on) arrive(); };   // 拉纸舌头（来做客）：啾啾弹跳登场
      sp.popT = -1; sp.hop2 = 0; sp.sway = 0; sp.drift = -1;
      sp.update = (dt, t) => {
        if (sp.popT >= 0) {
          sp.popT += dt / .8; const q = Math.min(1, sp.popT);
          sp.birdIn.scale.setScalar(Math.max(.001, U.easeOutBack(q, 2.2)));
          sp.birdIn.position.y = sp.birdIn.userData.base.y - (1 - q) * px2u(Fr, fh * .3);
          if (q >= 1) { sp.popT = -1; startHop(sp.birdIn); say(sp.birdIn, '你好呀！我从天的那边飞来的！'); voice('bird'); }
        }
        sp.hop2 = Math.max(0, sp.hop2 - dt); if (sp.hop2 > 0 && sp.birdIn.userData.hopT <= 0) startHop(sp.birdIn);
        hop(sp.birdIn, dt);
        sp.sway = Math.max(0, sp.sway - dt);
        sp.flower.rotation.z = Math.sin(t * 1.6) * .05 + Math.sin(t * 12) * .09 * sp.sway;
        if (sp.drift >= 0) { sp.drift += dt; const a = (sp.drift * .04 + .0) % 1.3; sp.feather.position.y = sp.feather.userData.base.y - a * Fr.H * .35 + Math.sin(t * 2) * .01; sp.feather.rotation.z = Math.sin(t * 1.8) * .4 - .3; sp.feather.position.x = sp.feather.userData.base.x + Math.sin(t * .9) * .03; if (a > 1.25) sp.drift = 0; }
        else { sp.feather.rotation.z = Math.sin(t * 1.5) * .15; sp.feather.position.y = sp.feather.userData.base.y + Math.sin(t * 1.1) * .008; }
        if (sp.came && !sp.shy && Math.random() < dt * .12) { sp.shy = true; after(sp, 5, () => sp.shy = false); say(sp.birdIn, U.pick(['天上可好玩啦，有云朵棉花糖！', '外面的田野绿绿的，一眼望不到边！', '你跳上来，我带你飞一圈呀！'])); voice('bird'); }
        hop(sp.flower, dt); hop(sp.frogUp2, dt);
      };
      hiddenStar(sp, Bk, Bk.cw * .14, Bk.ch * .28, 48);
    },
    4(sp, A) {   // 谁说得对：点按呱呱——自信 ⇄ 迟疑
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.frogSure = piece(Fr, 'frogSure', an.frog[0], an.frog[1], fh * .62, { dz: .012 });
      sp.frogHm = piece(Fr, 'frogHm', an.frog[0], an.frog[1], fh * .62, { dz: .012 });
      sp.frogHm.scale.setScalar(.001);
      sp.snail = piece(Fr, 'snail', an.snail ? an.snail[0] : fw * .8, fh * .99, fh * .26, { dz: .012 });
      sp.fx.push(wellBeam(Bk, an.beam[0], an.beam[1], fh * .12, fh * .5));
      motes(sp, Md, 2, [0xFFE2A0, 0xFFF6D0], { y0: .2, yh: .6 });
      sp.mode = 0; sp.k = 0; sp.saidHm = false;
      const flip = () => {
        sp.mode = 1 - sp.mode;
        SFX.noise({ type: 'bandpass', f: sp.mode ? 900 : 1500, dur: .25, vol: .1, q: .8 });
        SFX.tone({ f: sp.mode ? 320 : 520, f2: sp.mode ? 260 : 700, dur: .2, vol: .05, type: 'triangle' });
        if (sp.mode && !sp.saidHm) { sp.saidHm = true; after(sp, .4, () => { say(sp.frogHm, '咦……真的吗？'); voice('frog'); }); }
        if (!sp.mode) sp.saidHm = false;
      };
      sp.taps.push(
        { m: sp.frogSure, say: ['我天天坐在井里！', '天的事，我最有发言权！', '哼，我说的肯定没错！'], snd: 'frog', act: flip },
        { m: sp.frogHm, say: ['咦……真的吗？', '天……到底有多大呢？', '要不……我去看一看？'], snd: 'frog', act: flip },
        { m: sp.snail, say: ['要不……你去看一看？', '外面的事，得出去才知道。', '我背上的壳，就是我的家。'], snd: 'snail', act: () => { sp.stretch = 1.2; } }
      );
      sp.onPull = on => { if ((on && sp.mode === 0) || (!on && sp.mode === 1)) flip(); };   // 拉纸舌头（迟疑）：拉出变迟疑，推回变自信
      sp.stretch = 0;
      sp.update = (dt, t) => {
        sp.k = U.clamp(sp.k + (sp.mode ? dt : -dt) / .3, 0, 1);
        sp.frogSure.scale.setScalar(Math.max(.001, 1 - sp.k));
        sp.frogHm.scale.setScalar(Math.max(.001, U.easeOutBack(sp.k, 2.4)));
        sp.frogHm.rotation.z = Math.sin(t * 2) * .03 * sp.k;
        sp.stretch = Math.max(0, sp.stretch - dt); sp.snail.rotation.z = Math.sin(t * (sp.stretch > 0 ? 6 : 1.1)) * (sp.stretch > 0 ? .1 : .04);
        hop(sp.snail, dt);
      };
      hiddenStar(sp, Bk, Bk.cw * .1, Bk.ch * .42, 46);
    },
    5(sp, A) {   // 小鸟飞走了：纸舌头送啾啾飞出井口，黄昏换月夜
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      const wH = an.winR * 2.05;
      sp.dusk = piece(Bk, 'dusk', an.win[0], an.win[1] + an.winR * .06, wH, { ax: .5, ay: .5, dz: .002, rim: 5 });
      sp.night = piece(Bk, 'night', an.win[0], an.win[1] + an.winR * .06, wH, { ax: .5, ay: .5, dz: .0025, rim: 5 });
      sp.night.scale.setScalar(.001);
      sp.birdOut = piece(Fr, 'birdOut', an.bird[0], an.bird[1], fh * .34, { ax: .5, ay: .5, dz: .015 });
      sp.frogMoon = piece(Fr, 'frogMoon', an.frog[0], an.frog[1], fh * .56, { dz: .012 });
      sp.firefly = piece(Fr, 'firefly', an.firefly[0], an.firefly[1], fh * .12, { ax: .5, ay: .5, dz: .013 });
      sp.firefly.scale.setScalar(.6);
      const bx0 = sp.birdOut.position.x, bx1 = lx(Fr, fw * 1.3), by0 = sp.birdOut.position.y;
      const tw = twinkles(Bk, 26, 51, 0xFFF2C8, () => sp.nightK);
      sp.fx.push((dt, t) => tw(t));
      sp.nightK = 0; sp.saidBye = false; sp.saidMoon = false;
      sp.taps.push(
        { m: sp.birdOut, say: ['记得跳出来看一看呀！', '我还会回来看你的！', '下次我带你去看看天！'], snd: 'bird', act: () => chirp() },
        { m: sp.frogMoon, say: ['天……到底有多大呢？', '明天……我就跳出去看看。', '晚安，啾啾。'], snd: 'frog' },
        { m: sp.firefly, act: () => { burstAt(sp.firefly, { dy: .04, n: 10, speed: .1, size: .02, life: 1, colors: [0xFFD27A, 0xFFE9A8] }); SFX.tone({ f: 1760, f2: 2300, dur: .12, vol: .035 }); } }
      );
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p), moving = Math.abs(sp.pT - sp.p) > .01;
        // 啾啾沿弧线飞出页面右上方
        sp.birdOut.position.x = U.lerp(bx0, bx1, k);
        sp.birdOut.position.y = by0 + Math.sin(k * Math.PI) * .12 + k * .1;
        sp.birdOut.scale.setScalar(Math.max(.001, 1 - k * .55) * (1 + Math.sin(t * 12) * .04 * (k > .01 && k < .99 ? 1 : 0)));
        sp.birdOut.rotation.z = -.2 + Math.sin(t * 10) * .12 * (k > .01 && k < .99 ? 1 : 0);
        sp.birdOut.visible = k < .97;
        if (moving && k > .01 && k < .97 && Math.random() < dt * 8) emit(sp.birdOut.parent, sp.birdOut.position.x - .03, sp.birdOut.position.y, .02, { vy: -.01, size: .016, life: .7, twinkle: 10, color: 0xFFE9A8 });
        if (k > .3 && sp.s === currentSpread() && !sp.saidBye) { sp.saidBye = true; say(sp.birdOut, '记得跳出来看一看呀！'); voice('bird'); after(sp, 1.4, () => { if (sp.p > .3) { say(sp.frogMoon, '一路顺风，啾啾！'); voice('frog'); } }); }
        if (k < .15) sp.saidBye = false;
        // 黄昏 → 月夜
        const target = k > .55 ? 1 : 0;
        const dir = target > sp.nightK ? dt / 1.2 : target < sp.nightK ? -dt / .8 : 0;
        sp.nightK = U.clamp(sp.nightK + dir, 0, 1);
        const q = sp.nightK;
        sp.dusk.scale.setScalar(Math.max(.001, 1 - q * .18));
        sp.night.scale.setScalar(Math.max(.001, .82 + q * .18));
        sp.night.rotation.z = (1 - q) * -.6;
        if (q > .95) { sp.dusk.scale.setScalar(.001); sp.night.scale.setScalar(1); sp.night.rotation.z = Math.sin(t * .4) * .03; }
        else if (q < .05) { sp.dusk.scale.setScalar(1); sp.night.scale.setScalar(.001); }
        if (q > .9 && !sp.saidMoon) { sp.saidMoon = true; FXS.flash = Math.max(FXS.flash, .14); chime([659, 880, 1047]); say(sp.frogMoon, '月亮升上来了……天，到底有多大呢？'); voice('frog'); }
        if (q < .2) sp.saidMoon = false;
        // 萤火虫入夜才亮
        sp.firefly.visible = q > .3;
        if (sp.firefly.visible) {
          sp.firefly.position.y = sp.firefly.userData.base.y + Math.sin(t * .8) * .02 + Math.sin(t * 2.3) * .008;
          sp.firefly.position.x = sp.firefly.userData.base.x + Math.sin(t * .6) * .02;
          sp.firefly.scale.setScalar(.6 + .1 * Math.sin(t * 5));
        }
        sp.frogMoon.rotation.z = Math.sin(t * .9) * .025;
        hop(sp.frogMoon, dt);
      };
      sp.onPull = on => { if (on) { [0, .3, .6, .9].forEach(d => SFX.noise({ type: 'lowpass', f: 600, dur: .05, vol: .1, delay: d })); whoosh(.5); } };
      hiddenStar(sp, Bk, Bk.cw * .88, Bk.ch * .52, 46);
    }
  };
  const DETAILS = {};

  /* ---------------- ambience ---------------- */
  // 井底滴水回声 · 井中夜风 · 井沿鸟鸣草原 · 井底安静 · 夜晚虫鸣
  // 真实采样（Stable Audio 3 生成，window.BED_AUDIO 由 src/audio.js 嵌入）；第 4 页仍是安静无声。
  function makeBeds() {
    const A = window.BED_AUDIO || {};
    return ['drip', 'wind', 'meadow', null, 'night']
      .map(k => (k && A[k]) ? SFX.bed({ url: A[k] }) : null);
  }
  function bedLevel(i) { return [.12, .13, .14, 0, .13][i]; }

  /* ---------------- auto demo ---------------- */
  async function demoScript(W8, S) {
    if (currentSpread() !== 0) { leaves.forEach(l => l.target = 0); rustle(); await W8(1.8); }
    spreads.forEach(sp => { sp.pT = 0; }); cam.zoom = 1;
    await W8(.8); await goTo(1); await W8(.6);
    let rd = demoDub(1), s = S(1);
    poke(s, s.snail, 0); await W8(2.4); poke(s, s.moss); await rd; await W8(.4);
    await pull(s, 1, 2.2); await W8(5.5);   // 拉被子对话（E1+E2）读完再翻页
    await goTo(2); await W8(.6);
    rd = demoDub(2); s = S(2); poke(s, s.frogUp, 0); await W8(2.4);
    poke(s, s.dialSmall); await W8(3); poke(s, s.frogUp, 1); await rd; await W8(.4);
    await goTo(3); await W8(.6);
    rd = demoDub(3); s = S(3); poke(s, s.frogUp2, 0); await W8(2);
    poke(s, s.flower); await W8(1); poke(s, s.birdIn); await W8(3); poke(s, s.birdIn, 1); await rd; await W8(.4);
    await goTo(4); await W8(.6);
    rd = demoDub(4); s = S(4); poke(s, s.frogSure, 1); await W8(2.6); poke(s, s.frogSure, 0); await W8(2.4); poke(s, s.snail, 0); await rd; await W8(.4);
    await goTo(5); await W8(.6);
    rd = demoDub(5); s = S(5); poke(s, s.birdOut, 0); await W8(2.2);
    await pull(s, 1, 2.2); await W8(3.4); poke(s, s.frogMoon, 0); await W8(2.6); poke(s, s.firefly); await rd; await W8(.4);
    Toy.toast('全书完 · 呱呱还在想天有多大', 3200); await W8(2);
  }

  /* ---------------- film script (30 s) ---------------- */
  function filmShots() {
    return [
      K(0, .5, .04, .08, .5, 1.05, 2.3), K(.8, .45, .06, .02, .3, .96, 2.05), K(1.8, 0, .18, .04, .05, .9, 2.42),
      K(3.4, -.08, .2, .04, .2, 1.02, 2.0), K(5.0, .18, .18, .1, -.2, 1.03, 1.85), K(5.9, 0, .2, .04, -.04, .94, 2.36),
      K(7.6, .28, .24, 0, -.18, 1.0, 1.85), K(9.4, .24, .22, .05, -.3, 1.03, 1.7), K(10.2, 0, .2, .04, .04, .94, 2.36),
      K(11.8, .18, .18, .1, .12, 1.04, 1.85), K(13.6, .28, .2, 0, -.16, .99, 1.9), K(14.5, 0, .2, .04, 0, .94, 2.36),
      K(16.4, -.2, .24, .05, .18, 1.03, 1.8), K(18.5, -.08, .28, .05, .05, .99, 1.95), K(19.1, 0, .2, .04, 0, .94, 2.36),
      K(21.4, .08, .2, .12, -.15, 1.03, 1.8), K(24.6, -.1, .22, .08, .16, .99, 1.95), K(27.6, 0, .16, .04, 0, .86, 2.65), K(30.8, 0, .16, .04, -.04, .82, 2.9)
    ];
  }
  function filmSegs() {
    return [
      { s: 1, a: 1.0, b: 5.5, title: '井底之家', sub: '井底下，住着一只青蛙，名字叫呱呱。' },
      { s: 2, a: 5.9, b: 9.8, title: '头顶的天', sub: '井口的圆盘一转——天怎么突然变大了？' },
      { s: 3, a: 10.2, b: 14.1, title: '小鸟来做客', sub: '“我从天的那边飞来，天大得没有边呢！”' },
      { s: 4, a: 14.5, b: 18.7, title: '谁说得对', sub: '话说得响亮，呱呱却忽然停住了。' },
      { s: 5, a: 19.1, b: 28.4, title: '小鸟飞走了', sub: '月亮升上井口，呱呱还在想呀想。' }
    ];
  }
  function filmActs() {
    const S = i => spreads[i - 1], pullTo = (sp, dur) => () => { SFX.tone({ f: 900, dur: .02, vol: .08 }); sp.demoPull = { from: sp.pT, to: 1, t: 0, dur }; };
    const pk = (i, key, line = 0) => () => { const sp = S(i), m = typeof key === 'function' ? key(sp) : sp[key]; poke(sp, m, line); };
    return [
      [.7, () => turn(1)],
      [1.9, pk(1, 'snail', 0)], [2.9, () => pullTo(S(1), 1.6)()],
      [5.5, () => turn(1)],
      [6.4, pk(2, 'frogUp', 0)], [7.6, pk(2, 'dialSmall')], [9.0, pk(2, 'frogUp', 1)],
      [9.8, () => turn(1)],
      [10.6, pk(3, 'birdIn', 0)], [12.2, pk(3, 'frogUp2', 0)],
      [14.1, () => turn(1)],
      [15.0, pk(4, 'frogSure', 1)], [16.6, pk(4, 'frogSure', 0)], [17.6, pk(4, 'snail', 0)],
      [18.7, () => turn(1)],
      [19.7, pk(5, 'birdOut', 0)], [21.2, () => pullTo(S(5), 1.8)()], [25.4, pk(5, 'frogMoon', 0)]
    ];
  }

  /* ---------------- voiced film hooks ---------------- */
  function speaker(s, role, sp) {
    const map = {
      1: { '呱呱': sp.frogPop, '慢慢': sp.snail },
      2: { '呱呱': sp.frogUp },
      3: { '啾啾': sp.birdIn, '呱呱': sp.frogUp2 },
      4: { '呱呱': sp.mode ? sp.frogHm : sp.frogSure, '慢慢': sp.snail },
      5: { '啾啾': sp.birdOut, '呱呱': sp.frogMoon }
    }[s] || {};
    return map[role] || null;
  }
  const FILM_HOOKS = {
    flipDial(sp) { if (sp.taps) { const t = sp.taps.find(q => q.m === sp.dialSmall); if (t) t.act(); } },
    frogFlip(sp) { const t = sp.taps.find(q => q.m === (sp.mode ? sp.frogHm : sp.frogSure)); if (t) { t.act(); } }
  };
