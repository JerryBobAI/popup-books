  /* ===================== 望庐山瀑布 · story ===================== */
  const BOOK = {
    title: '望庐山瀑布', sub: '一滴水跳下三千尺 · 会动的古诗立体书', coverHex: 0x3E6E8C, spineHex: 0x2C5268, deskPiece: 's2_boat',
    endHint: '全书完 · 滴溜回到银河的家啦 · 找找每页藏起来的露珠吧', starName: '露珠', filmEnd: 34.5
  };
  const C = { ink: '#2A3440', cloud: '#F4F1E8', fall: '#6FA8C9', stream: '#7FA98C', pool: '#5E8C8A', night: '#4A4A72', gold: '#E8B04C', haze: '#B8A8CC' };
  const STORY = [
    null,
    { title: '云里滚下来', tab: '云开了', hint: '拉动纸舌头看云絮分开 · 点点云婆婆、朝阳和小滴溜',
      text: ['日照香炉生紫烟。', '云婆婆在峰顶晾云絮，', '一滴小水滴咕噜噜滚了出来。'] },
    { title: '叶舟下溪', tab: '出发', hint: '拉动纸舌头送小船滑向山门 · 点点老松树、跃鱼和小船',
      text: ['遥看瀑布挂前川。', '滴溜坐上树叶小船，', '顺着山涧，滑向大山的门口。'] },
    { title: '三千尺这一跳', tab: '跳！', hint: '拉动纸舌头帮滴溜跳下去 · 点点崖边的小滴溜和瀑布',
      text: ['飞流直下三千尺。', '滴溜深吸一口气——跳！', '风在耳边呼呼地唱歌。'] },
    { title: '潭底抬头看', tab: '', dial: '转气泡 ↻', hint: '转动右下角的气泡转盘让泡泡升起来 · 点点青鱼和潭底的滴溜',
      text: ['滴溜落进了深潭，', '青鱼游过来：欢迎你呀！', '抬头看，瀑布挂着，像一条白绸。'] },
    { title: '回银河的家', tab: '回家啦', hint: '拉动纸舌头送滴溜飞回云婆婆怀里 · 点点弯月、萤火虫和银瀑',
      text: ['疑是银河落九天。', '太阳下山了，它变得轻轻的，', '飞回云婆婆的怀里，瀑布闪着银光。'] }
  ];
  const PAGE = [null,
    { a: '#9EC2DC', b: '#DAC7A2', line: 'rgba(90,130,150,.32)', star: 'rgba(232,176,76,.55)', deco: 'clouds', ink: '#9CC0D4' },
    { a: '#D8E8DA', b: '#BBD4BE', line: 'rgba(70,110,80,.32)', star: 'rgba(232,176,76,.55)', deco: 'leaves', ink: '#8FB89A' },
    { a: '#7FAEC8', b: '#A6CBCF', line: 'rgba(70,110,140,.32)', star: 'rgba(232,176,76,.55)', deco: 'drops', ink: '#7FA8C4' },
    { a: '#9CC4C4', b: '#5E8C8A', line: 'rgba(30,80,80,.35)', star: 'rgba(255,240,200,.6)', deco: 'bubbles', ink: '#B8D8D4' },
    { a: '#4A4A72', b: '#2E2E4A', line: 'rgba(200,200,240,.25)', star: 'rgba(255,230,160,.6)', deco: 'stars', ink: '#8888B4' }
  ];
  const VOICES = {
    diliu: { f: 700, type: 'square', lp: 2600, gap: .07 }, yunpo: { f: 420, type: 'triangle', spread: .3, gap: .12, vol: .05 },
    songshu: { f: 260, type: 'triangle', lp: 1400, gap: .11, vol: .05 }, qingyu: { f: 820, type: 'triangle', gap: .08 }
  };

  /* ---------------- printed pages + cover ---------------- */
  function pageDeco(g, s, side, rnd) {
    const d = PAGE[s].deco, ink = PAGE[s].ink;
    g.save();
    if (d === 'clouds') for (let i = 0; i < 26; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, r = 16 + rnd() * 22;
      g.globalAlpha = .16 + rnd() * .1; g.fillStyle = ink;
      g.beginPath(); g.ellipse(x, y, r * 1.7, r * .62, 0, 0, 7); g.fill();
      g.beginPath(); g.arc(x - r * .6, y + r * .12, r * .62, 0, 7); g.fill();
      g.beginPath(); g.arc(x + r * .55, y + r * .1, r * .7, 0, 7); g.fill();
    }
    if (d === 'leaves') for (let i = 0; i < 46; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, a = rnd() * 7, l = 13 + rnd() * 20;
      g.globalAlpha = .14 + rnd() * .12; g.translate(x, y); g.rotate(a); g.fillStyle = ink;
      g.beginPath(); g.ellipse(0, 0, l, l * .42, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(30,60,40,.4)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke();
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
    if (d === 'drops') for (let i = 0; i < 40; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, r = 4 + rnd() * 5;
      g.globalAlpha = .16 + rnd() * .12; g.fillStyle = ink;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x - r * .8, y - r * .3); g.quadraticCurveTo(x, y - r * 2.4, x + r * .8, y - r * .3); g.fill();
    }
    if (d === 'bubbles') for (let i = 0; i < 34; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, r = 5 + rnd() * 11;
      g.globalAlpha = .16 + rnd() * .12; g.strokeStyle = ink; g.lineWidth = 1.6;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      g.fillStyle = ink; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .16, 0, 7); g.fill();
    }
    if (d === 'stars') for (let i = 0; i < 56; i++) {
      const x = rnd() * PG_W, y = rnd() * PG_H, r = 1.5 + rnd() * 3.5;
      g.globalAlpha = .2 + rnd() * .3; g.fillStyle = '#E8E4C8';
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      if (r > 3.6) { g.globalAlpha *= .8; g.fillRect(x - r * 2.2, y - .5, r * 4.4, 1); g.fillRect(x - .5, y - r * 2.2, 1, r * 4.4); }
    }
    g.restore();
  }
  function linen(g, w, h, base) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.globalAlpha = .07; g.fillStyle = '#fff'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); g.globalAlpha = 1;
  }
  function cover() {
    const c = mk(PG_W, PG_H), g = c.getContext('2d');
    linen(g, PG_W, PG_H, '#3E6E8C');
    // silver cascade lines falling behind the round window
    g.strokeStyle = 'rgba(200,228,240,.16)'; g.lineWidth = 5;
    for (const x of [90, 130, PG_W - 90, PG_W - 130]) { g.beginPath(); g.moveTo(x, 190); for (let y = 190; y < PG_H - 120; y += 46) g.lineTo(x + Math.sin(y * .05) * 7, y); g.stroke(); }
    const cx = PG_W / 2, cy = 780, R = 390;
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const gr = g.createRadialGradient(cx, cy - 90, 40, cx, cy, R); gr.addColorStop(0, '#F4F1E8'); gr.addColorStop(1, '#C8D8D2'); g.fillStyle = gr; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const s = R * 2 * .98 / Math.max(IM.cover_main.width, IM.cover_main.height); g.drawImage(IM.cover_main, cx - IM.cover_main.width * s / 2, cy - IM.cover_main.height * s / 2, IM.cover_main.width * s, IM.cover_main.height * s);
    g.restore();
    g.strokeStyle = C.gold; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R + 6, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R + 22, 0, 7); g.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; star4(g, cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), 10, C.gold); }
    g.lineWidth = 5; g.strokeRect(50, 50, PG_W - 100, PG_H - 100);
    g.font = `126px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#1E3A4A'; g.fillText(BOOK.title, PG_W / 2 + 5, 205); g.fillStyle = '#F6E6B8'; g.fillText(BOOK.title, PG_W / 2, 200);
    g.font = `36px ${FONT}`; g.fillStyle = '#C8E0EA'; g.fillText(BOOK.sub, PG_W / 2, 300);
    g.fillText('· 翻开它 ·', PG_W / 2, PG_H - 130);
    grain(g, PG_W, PG_H, .06);
    return c;
  }
  function backCover() { const c = mk(256, 360), g = c.getContext('2d'); linen(g, 256, 360, '#3E6E8C'); return c; }

  /* ---------------- extra paper bits ---------------- */
  function hazePuff(g, x, y, r, col, a = .3) { const gr = g.createRadialGradient(x, y, r * .1, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; }
  // water ripple rings expanding on a layer
  function ripples(sp, ly, pts, col = 0xDFF2F4) {
    const ms = pts.map(([u, v, s]) => { const lc = local(ly, ly.cw * u, ly.ch * v), m = addSprite(lc.panel, softTex, col); m.position.set(lc.x, lc.y, .012); m.userData = { ph: Math.random(), sp: .22 + Math.random() * .12, s0: .02 * s, s1: .07 * s }; return m; });
    sp.fx.push((dt, t) => ms.forEach(m => { const u = m.userData, a = (t * u.sp + u.ph) % 1; m.scale.setScalar(u.s0 + (u.s1 - u.s0) * a); m.material.opacity = (1 - a) * .4; }));
  }
  // golden motes drifting up through a layer
  function motes(sp, ly, rate, cols, o = {}) {
    let acc = 0;
    sp.fx.push(dt => { if (sp.alpha < Math.PI * .9) return; acc += dt * rate; while (acc > 1) { acc--; const right = Math.random() < .5, pnl = right ? ly.R : ly.Lg; emit(pnl, (right ? 1 : -1) * (.05 + Math.random() * .9) * ly.L, (o.y0 || .05) * ly.H + Math.random() * (o.yh || .6) * ly.H, .05, { kind: o.kind || 'glow', vy: o.vy == null ? .03 : o.vy, vx: (Math.random() - .5) * .03, drag: .1, size: o.size || .022, life: 2.5 + Math.random() * 2, twinkle: 6, color: cols[Math.floor(Math.random() * cols.length)], op: o.op || .9 }); } });
  }
  function storyExtras() { }

  /* ---------------- pop-up art helpers ---------------- */
  function daySky(g, w, h, top, bot, seed) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); return skySheet(g, w, h, gr, seed); }
  function nightSky(g, w, h, seed) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A2A48'); gr.addColorStop(.6, '#3A3A60'); gr.addColorStop(1, '#525278');
    const sh = skySheet(g, w, h, gr, seed); g.save(); g.clip(sh);
    const rnd = U.mulberry32(seed + 5);
    for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h * .72, r = .8 + rnd() * 2.4; g.globalAlpha = .3 + rnd() * .6; g.fillStyle = '#EFEAD8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (r > 2.4) { g.globalAlpha *= .7; g.fillRect(x - r * 2.6, y - .5, r * 5.2, 1); g.fillRect(x - .5, y - r * 2.6, 1, r * 5.2); } }
    g.restore(); return sh;
  }
  function waterStrip(g, w, h, y, col, seed, n = 26) {
    const p = P(q => { q.moveTo(0, h); q.lineTo(0, y); for (let x = 0; x <= w; x += w / 8) q.quadraticCurveTo(x + w / 16, y + Math.sin(x * .05 + seed) * 6, x + w / 8, y); q.lineTo(w, h); q.closePath(); });
    g.save(); g.strokeStyle = '#F4F1E8'; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke(p); g.clip(p); g.fillStyle = col; g.fillRect(0, y, w, h - y);
    const rnd = U.mulberry32(seed);
    for (let i = 0; i < n; i++) { const x = rnd() * w, yy = y + 12 + rnd() * (h - y - 20), l = 24 + rnd() * 60; g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - l / 2, yy); g.quadraticCurveTo(x, yy - 5, x + l / 2, yy); g.stroke(); }
    g.restore();
  }

  /* ---------------- pop-up layers (art) ---------------- */
  const ART = {
    1() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const sh = daySky(g, w, h, '#CFE7F0', '#F4F1E8', 41); g.save(); g.clip(sh);
        const sunH = h * .3; const sun = place(g, 's1_sun', w * .8, h * .32, sunH); an.sun = [w * .8, h * .32 - sunH * .5];
        const pk = place(g, 's1_far_peak', w * .34, h * .88, h * .62);
        hazePuff(g, w * .34, h * .52, h * .2, 'rgba(184,168,204,.7)', .5);
        hazePuff(g, w * .28, h * .58, h * .12, 'rgba(184,168,204,.55)', .4);
        hazePuff(g, w * .42, h * .56, h * .1, 'rgba(200,180,210,.5)', .35);
        g.restore();
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 's1_mid_cloudsea', w * .5, h * .96, h * .46);
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.peek = [w * .4, h * .88]; an.yunpo = [w * .78, h * .64];
      }
      return { layers: [B, M, F], an };
    },
    2() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const sh = daySky(g, w, h, '#D6E8EE', '#F2F0E0', 52); g.save(); g.clip(sh);
        place(g, 's2_far_fall', w * .5, h * .78, h * .62);
        g.restore();
      }
      { const [c, g] = M, w = c.width, h = c.height;
        an.stream = place(g, 's2_mid_stream', w * .5, h * .96, h * .88);
      }
      { const [c, g] = F, w = c.width, h = c.height; }
      return { layers: [B, M, F], an };
    },
    3() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const sh = daySky(g, w, h, '#D8EAF2', '#EFF4F2', 63); g.save(); g.clip(sh);
        place(g, 's3_fall_main', w * .5, h * .9, h * .8);
        hazePuff(g, w * .5, h * .84, h * .16, 'rgba(255,255,255,.8)', .4);
        g.restore();
      }
      { const [c, g] = M, w = c.width, h = c.height;
        hazePuff(g, w * .5, h * .8, h * .22, 'rgba(240,246,248,.7)', .35);
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.top = [w * .58, h * .27]; an.pool = [w * .56, h * .8];
      }
      return { layers: [B, M, F], an };
    },
    4() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const wd = g.createLinearGradient(0, 0, 0, h); wd.addColorStop(0, '#7FAAB0'); wd.addColorStop(1, '#4E7E80'); g.fillStyle = wd; g.fillRect(0, 0, w, h);
        const pb = place(g, 's4_pool_bg', w * .5, h * .58, h * .92);
        an.glowC = [w * .5, h * .3];
      }
      { const [c, g] = M, w = c.width, h = c.height;
        const wd = g.createLinearGradient(0, h * .55, 0, h); wd.addColorStop(0, 'rgba(120,170,175,0)'); wd.addColorStop(1, 'rgba(60,100,105,.28)'); g.fillStyle = wd; g.fillRect(0, h * .55, w, h * .45);
      }
      { const [c, g] = F, w = c.width, h = c.height; }
      return { layers: [B, M, F], an };
    },
    5() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        nightSky(g, w, h, 83);
        const mn = place(g, 's5_moon', w * .14, h * .3, h * .15); an.moon = [w * .14, h * .3 - h * .07];
        place(g, 's5_far_night', w * .5, h * .92, h * .58);
      }
      { const [c, g] = M, w = c.width, h = c.height;
        place(g, 's5_fall_silver', w * .42, h * .82, h * .6);
        an.arms = [w * .82, h * .5 - h * .16];   // where grandma's open arms are (piece anchored here)
      }
      { const [c, g] = F, w = c.width, h = c.height;
        an.pool = [w * .55, h * .82];
      }
      return { layers: [B, M, F], an };
    }
  };

  /* ---------------- spreads: pieces + behaviour ---------------- */
  const lx = (ly, px) => local(ly, px, 0).x, ly_ = (ly, py) => local(ly, 0, py).y;
  const SPREADS = {
    1(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      sp.diliu = piece(Fr, 's1_diliu_peek', fw * .42, fh * .9, fh * .36, { dz: .014 });
      sp.cloudC = piece(Fr, 's1_cloudball', fw * .42, fh * .9, fh * .42, { dz: .02 });
      sp.diliuB = piece(Fr, 's1_diliu_bounce', fw * .42, fh * .9, fh * .36, { dz: .014 }); sp.diliuB.scale.setScalar(.001);
      sp.yunpo = piece(Fr, 's1_yunpo', fw * .76, fh * .88, fh * .6);
      const sunH = sp.sunH = hotspot(Bk, an.sun[0], an.sun[1], 90, 90);
      const cg = glow(Fr, fw * .4, fh * .8, .3, 0xFFF2C0, .0); cg.material.color.copy(hot(0xFFF2C0, 1.4));
      motes(sp, Md, 3.5, [0xFFE2A0, 0xFFF6D0, 0xE8F8F0], { y0: .2, yh: .6 });
      sp.taps.push(
        { m: sp.yunpo, say: ['慢点儿滚，小滴溜！', '云朵软软的，像棉花糖。', '峰顶的风景好极了。'], snd: 'yunpo' },
        { m: sp.diliu, say: ['痒痒痒，云絮好痒呀！', '太阳公公早上好呀！'], snd: 'diliu' },
        { m: sp.diliuB, say: ['弹一下，蹦得高！', '哇，下面的世界好亮！'], snd: 'diliu' },
        { m: sunH, act: () => { cg.material.opacity = .5; SFX.tone({ f: 1046, f2: 1568, dur: .3, vol: .04, type: 'triangle' }); } },
        { m: sp.cloudC, act: () => { sp.wobble = 1; SFX.noise({ type: 'lowpass', f: 500, dur: .3, vol: .08 }); } }
      );
      sp.wobble = 0; sp.saidGo = false;
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        sp.wobble = Math.max(0, sp.wobble - dt * 1.4);
        const wob = Math.sin(t * 9) * .012 * sp.wobble;
        sp.cloudC.position.x = sp.cloudC.userData.base.x + wob;
        sp.cloudC.position.y = sp.cloudC.userData.base.y + Math.sin(t * 1.2) * .004 + k * .1;
        const s = Math.max(.001, 1 - k * 1.05); sp.cloudC.scale.setScalar(s);
        cg.material.opacity = Math.max(0, cg.material.opacity - dt * .35);
        const popped = k > .82;
        sp.diliu.visible = !popped && s > .05;
        sp.diliuB.visible = popped;
        if (popped) { sp.diliuB.scale.setScalar(Math.max(.001, U.easeOutBack(U.clamp((k - .82) / .18, 0, 1), 2.2))); hop(sp.diliuB, dt); }
        if (sp.p > .95 && !sp.saidGo) { sp.saidGo = true; burstAt(sp.diliuB, { dy: .1, n: 20, speed: .28, up: .1, size: .028, life: 1, colors: [0xFFFFFF, 0xD8F0F8, 0xFFE2A0] }); say(sp.diliuB, '哇，下面的世界好亮！'); voice('diliu'); after(sp, 2, () => { say(sp.yunpo, '慢点儿滚，小滴溜！'); voice('yunpo'); startHop(sp.yunpo); }); }
        if (sp.p < .3) sp.saidGo = false;
        hop(sp.yunpo, dt);
      };
      sp.onPull = on => { if (on) { SFX.noise({ type: 'lowpass', f: 700, f2: 1400, dur: .6, vol: .12 }); whoosh(.3); } };
      hiddenStar(sp, Bk, Bk.cw * .08, Bk.ch * .42, 46);
    },
    2(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch, mw = Md.cw, mh = Md.ch;
      sp.taps = [];
      // boat course rides the stream: at(u,v) gives canvas pixels, local() converts them to engine coords
      const st = an.stream;
      const pts = [st.at(.12, .68), st.at(.25, .48), st.at(.42, .6), st.at(.58, .55)];   // end near the spine: the far right of the mid layer is occluded in 3D
      const lp = pts.map(([x, y]) => local(Md, x, y));
      sp.boat = piece(Md, 's2_boat', pts[0][0], pts[0][1], mh * .2, { dz: .016 });
      sp.diliu = piece(Md, 's2_diliu_boat', pts[0][0], pts[0][1] + mh * .14, mh * .16, { dz: .018 });
      sp.songshu = piece(Fr, 's2_songshu', fw * .82, fh * .95, fh * .88);
      sp.fish = piece(Md, 's2_fish_leap', ...st.at(.32, .6), mh * .13, { dz: .02 });
      ripples(sp, Md, [[.35, .5, 1], [.62, .6, .8], [.5, .75, .9]]);
      motes(sp, Md, 2.5, [0xFFF4D0, 0xE8F8F0], { y0: .3, yh: .6 });
      sp.taps.push(
        { m: sp.songshu, say: ['去吧，勇敢的小水滴。', '山门口的瀑布，可壮观啦。', '老树在这里看着你呢。'], snd: 'songshu' },
        { m: sp.fish, say: ['小鱼也来送我啦！', '扑通——一起去呀！'], snd: 'diliu' },
        { m: sp.boat, say: ['小船晃呀晃，真好玩！', '顺流而下，出发咯！'], snd: 'diliu' },
        { m: sp.diliu, say: ['前面那条白色的带子是什么呀？', '风把头发都吹起来啦！'], snd: 'diliu' }
      );
      sp.saidGo = false; let fishT = 3;
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p), seg = Math.min(lp.length - 2, Math.floor(k * (lp.length - 1))), f = k * (lp.length - 1) - seg;
        const bx = U.lerp(lp[seg].x, lp[seg + 1].x, f), by = U.lerp(lp[seg].y, lp[seg + 1].y, f);
        const sway = Math.sin(t * 2.2) * .018;
        sp.boat.position.set(bx + sway, by, sp.boat.position.z); sp.boat.rotation.z = Math.sin(t * 1.8) * .05;
        sp.diliu.position.set(bx + sway, by + px2u(Md, mh * .14), sp.diliu.position.z); sp.diliu.rotation.z = Math.sin(t * 1.8 + .4) * .05;
        fishT -= dt; if (fishT < 0) { fishT = 4 + Math.random() * 3; startHop(sp.fish); burst(sp.fish.parent, sp.fish.position.x, sp.fish.position.y, .015, { n: 8, speed: .1, size: .02, life: .7, colors: [0xDFF2F8, 0xFFFFFF] }); if (sp.alpha > Math.PI * .9) chirp(); }
        hop(sp.fish, dt); hop(sp.songshu, dt);
        if (sp.p > .95 && !sp.saidGo) { sp.saidGo = true; say(sp.diliu, '前面那条白色的带子是什么呀？'); voice('diliu'); after(sp, 2.4, () => { say(sp.songshu, '去吧，勇敢的小水滴。'); voice('songshu'); startHop(sp.songshu); }); }
        if (sp.p < .3) sp.saidGo = false;
      };
      sp.onPull = on => { if (on) SFX.noise({ type: 'bandpass', f: 900, q: 1.2, dur: .9, vol: .1, lfo: 4 }); };
      hiddenStar(sp, Bk, Bk.cw * .9, Bk.ch * .38, 46);
    },
    3(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch;
      sp.taps = [];
      const [tx, ty] = an.top, [px0, py0] = an.pool;
      sp.edge = piece(Fr, 's3_diliu_edge', tx, ty, fh * .2, { dz: .02 });
      sp.fall = piece(Fr, 's3_diliu_fall', tx, ty, fh * .21, { dz: .02 }); sp.fall.scale.setScalar(.001);
      sp.wheel = piece(Fr, 's3_splash_wheel', px0, py0, fh * .46, { ax: .5, ay: .5, dz: .016 }); sp.wheel.scale.setScalar(.001);
      sp.drops = piece(Fr, 's3_droplets', px0, py0, fh * .26, { ax: .5, ay: .5, dz: .018 }); sp.drops.scale.setScalar(.001);
      const wf = hotspot(Bk, fw * .5, fh * .55, fw * .5, fh * .4);
      motes(sp, Md, 5, [0xFFFFFF, 0xDFF2F8], { y0: .3, yh: .6, vy: -.02, size: .016 });
      sp.taps.push(
        { m: sp.edge, say: ['腿有点抖……但我不怕！', '深吸一口气，准备啦！', '下面的水花好大呀！'], snd: 'diliu' },
        { m: sp.fall, say: ['风在耳边呼呼地唱歌！', '飞起来啦——！'], snd: 'diliu' },
        { m: sp.wheel, say: ['水花炸开啦，砰——！'], snd: 'diliu' },
        { m: wf, act: () => { whoosh(.8); sp.mist = 1.5; } }
      );
      sp.stage = 0; sp.wheelT = -1; sp.mist = 0; sp.saidJump = false; sp.saidSplash = false;
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        sp.mist = Math.max(0, sp.mist - dt);
        if (k < .45) {
          sp.edge.visible = true; sp.fall.visible = false;
          sp.edge.position.x = sp.edge.userData.base.x + Math.sin(t * 14) * .004 * (k > .25 ? 1 : .3);
          sp.edge.rotation.z = Math.sin(t * 11) * .03 * (k > .25 ? 1 : .3);
        } else if (k < .9) {
          sp.stage !== 1 && (sp.stage = 1, sp.fall.visible = true, sp.fall.scale.setScalar(1), sp.edge.visible = false);
          const q = (k - .45) / .45;
          sp.fall.position.set(sp.fall.userData.base.x + Math.sin(t * 5) * .01, U.lerp(ty, py0, q), sp.fall.position.z);
          sp.fall.rotation.z = Math.sin(t * 4) * .06;
          if (Math.random() < dt * 8) emit(sp.fall.parent, sp.fall.position.x + (Math.random() - .5) * .05, sp.fall.position.y + .03, .016, { vy: -.06, size: .014, life: .5, color: 0xDFF2F8, op: .7 });
        } else {
          if (sp.stage !== 2) { sp.stage = 2; sp.fall.visible = false; sp.wheelT = 0; FXS.flash = Math.max(FXS.flash, .3); FXS.shake = Math.max(FXS.shake, .6); burst(sp.wheel.parent, sp.wheel.position.x, sp.wheel.position.y, .02, { n: 36, speed: .5, size: .03, life: 1, colors: [0xFFFFFF, 0xDFF2F8, 0xA8D0E0] }); chime([784, 988, 1319]); whoosh(1); }
          if (sp.wheelT >= 0) { sp.wheelT += dt; const q = sp.wheelT; const sc = q < .5 ? U.easeOutBack(Math.min(1, q * 2.4), 2.2) : Math.max(0, 1 - Math.max(0, q - 1.2) / 1.1); sp.wheel.scale.setScalar(Math.max(.001, sc)); sp.wheel.rotation.z += dt * 2.2 * Math.max(0, 1 - q / 1.6); sp.drops.scale.setScalar(Math.max(.001, Math.max(0, 1 - Math.max(0, q - 1.4) / .8) * .9)); if (q > 2.4) { sp.wheelT = -1; sp.wheel.visible = false; sp.drops.visible = false; } }
        }
        if (sp.p > .45 && !sp.saidJump) { sp.saidJump = true; say(sp.fall, '一、二、三——跳！'); voice('diliu'); }
        if (sp.p > .92 && !sp.saidSplash) { sp.saidSplash = true; after(sp, .6, () => { say(sp.wheel, '水花炸开啦，砰——！'); voice('diliu'); }); }
        if (sp.p < .3) { sp.saidJump = sp.saidSplash = false; sp.stage = 0; sp.wheelT = -1; sp.wheel.visible = true; sp.drops.visible = true; sp.wheel.scale.setScalar(.001); sp.drops.scale.setScalar(.001); }
      };
      sp.onPull = on => { if (on) { whoosh(.5); SFX.tone({ f: 500, f2: 180, dur: .5, vol: .06, type: 'sawtooth', lp: 900 }); } };
      hiddenStar(sp, Bk, Bk.cw * .16, Bk.ch * .55, 46);
    },
    4(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch, mw = Md.cw, mh = Md.ch;
      sp.taps = [];
      makeDial(sp, 's3_splash_wheel', .8, ZF - .2, .32);
      sp.qingyu = piece(Fr, 's4_qingyu', fw * .3, fh * .55, fh * .24, { dz: .018 });
      sp.diliu = piece(Fr, 's4_diliu_pool', fw * .62, fh * .74, fh * .19, { dz: .018 });
      sp.bub1 = piece(Md, 's4_bubbles', mw * .42, mh * .5, mh * .36, { ax: .5, ay: .5, dz: .014 });
      sp.bub2 = piece(Md, 's4_bubbles', mw * .66, mh * .38, mh * .28, { ax: .5, ay: .5, dz: .013 });
      const lg = warmLight(Bk, an.glowC[0], an.glowC[1], 0xCFF0E8, 1.2);
      sp.fx.push((dt, t) => { lg.intensity = 1.1 + .25 * Math.sin(t * .8) + Math.min(1.2, sp.dialTotal * .15); });
      ripples(sp, Md, [[.5, .3, 1.2], [.3, .55, .8]]);
      motes(sp, Md, 3, [0xDFF2F0, 0xFFF6D0], { y0: .15, yh: .7, vy: .012, size: .012, op: .6 });
      sp.taps.push(
        { m: sp.qingyu, say: ['你从那么高的地方跳下来，真勇敢！', '潭底还有鹅卵石床呢！', '跟我到潭底逛一逛吧！'], snd: 'qingyu' },
        { m: sp.diliu, say: ['咕噜咕噜，泡泡飞上去啦！', '潭底凉凉的，好舒服。', '瀑布看起来，像一条白绸子。'], snd: 'diliu' },
        { m: sp.bub1, act: () => { sp.spin = -6; SFX.noise({ type: 'bandpass', f: 1200, dur: .4, vol: .08, q: 2 }); } },
        { m: sp.bub2, act: () => { sp.spin = -6; SFX.noise({ type: 'bandpass', f: 1200, dur: .4, vol: .08, q: 2 }); } }
      );
      let fishT = 2.5; let lastTotal = 0;
      sp.update = (dt, t) => {
        dialStep(sp, dt);
        const turn_ = sp.dialTotal - lastTotal; lastTotal = sp.dialTotal;
        const rise = .06 + Math.min(.12, turn_ * .3);
        for (const b of [sp.bub1, sp.bub2]) {
          b.position.y -= rise * dt * 2;
          if (b.position.y < local(Md, 0, mh * .12).y) b.position.y = local(Md, 0, mh * .92).y;
          b.material.opacity = .85 + Math.sin(t * 2 + b.userData.base.x * 10) * .15;
        }
        if (turn_ > .02 && Math.random() < dt * 10) { const right = Math.random() < .5; emit(right ? Md.R : Md.Lg, (right ? 1 : -1) * (.1 + Math.random() * .7) * Md.L, local(Md, 0, mh * .2).y, .02, { vy: .07, vx: (Math.random() - .5) * .015, size: .016, life: 1.6, twinkle: 8, color: 0xEFFAF6, op: .8 }); }
        fishT -= dt; if (fishT < 0) { fishT = 3.5 + Math.random() * 3; startHop(sp.qingyu); }
        sp.qingyu.position.x = sp.qingyu.userData.base.x + Math.sin(t * .5) * .05;
        sp.qingyu.rotation.z = Math.sin(t * 1.4) * .07;
        sp.diliu.rotation.z = Math.sin(t * 1.1) * .06;
        hop(sp.qingyu, dt); hop(sp.diliu, dt);
      };
      hiddenStar(sp, Bk, Bk.cw * .84, Bk.ch * .6, 46);
    },
    5(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch, mw = Md.cw, mh = Md.ch;
      sp.taps = [];
      const start = local(Md, mw * .55, mh * .82), home = local(Md, an.arms[0], an.arms[1]);
      sp.vapor = piece(Md, 's5_diliu_vapor', mw * .55, mh * .82, mh * .16, { dz: .02 });
      sp.yunpo = piece(Md, 's5_yunpo_arms', mw * .82, mh * .5, mh * .4);
      sp.flies = piece(Bk, 's5_fireflies', Bk.cw * .25, Bk.ch * .58, Bk.ch * .1, { dz: .012 });
      const moonH = hotspot(Bk, an.moon[0], an.moon[1], 80, 80);
      const mg = glow(Bk, an.moon[0], an.moon[1], .2, 0xFFF6D8, .35); mg.material.color.copy(hot(0xFFF6D8, 1.5));
      const gls = []; for (let i = 0; i < 6; i++) { const m = addSprite(i % 2 ? Md.R : Md.Lg, softTex, 0xFFE8A0); m.material.color.copy(hot(0xFFE8A0, 2)); m.userData = { x: (i < 3 ? -1 : 1) * (.3 + Math.random() * .4) * Md.L, y: (.4 + Math.random() * .3) * Md.H, ph: Math.random() * 7, sp: .4 + Math.random() * .5 }; gls.push(m); }
      sp.fx.push((dt, t) => gls.forEach(m => { const u = m.userData; m.position.set(u.x + Math.sin(t * u.sp + u.ph) * .03, u.y + Math.sin(t * u.sp * 1.4 + u.ph * 2) * .04, .04); m.scale.setScalar(.02); m.material.opacity = Math.pow(Math.max(0, Math.sin(t * 1.4 + u.ph)), 3) * .9; }));
      motes(sp, Md, 2, [0xFFF6D8, 0xC8D8F8], { y0: .3, yh: .5, vy: .008, size: .012, op: .7 });
      sp.taps.push(
        { m: sp.yunpo, say: ['睡吧，小银河。', '明天，太阳还会升起来的。', '云婆婆的怀里最暖和。'], snd: 'yunpo' },
        { m: sp.vapor, say: ['萤火虫，晚上好呀！', '瀑布变成银色的了，像银河！', '晚安，庐山。晚安，大家。'], snd: 'diliu' },
        { m: sp.flies, say: ['萤火虫提着小灯笼呢！'], snd: 'diliu' },
        { m: moonH, act: () => { mg.material.opacity = .8; SFX.tone({ f: 1568, f2: 2093, dur: .4, vol: .035, type: 'triangle' }); } }
      );
      sp.saidHome = false;
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        const x = U.lerp(start.x, home.x, k) + Math.sin(k * Math.PI) * .06, y = U.lerp(start.y, home.y, k) + Math.sin(k * Math.PI * 1.5) * .04;
        sp.vapor.position.set(x, y, sp.vapor.position.z);
        sp.vapor.scale.setScalar(Math.max(.3, 1 - k * .45) * (1 + Math.sin(t * 2.4) * .03));
        if (k > .02 && k < .95 && Math.random() < dt * 6) emit(sp.vapor.parent, sp.vapor.position.x + (Math.random() - .5) * .04, sp.vapor.position.y - .02, .02, { vy: -.015, vx: (Math.random() - .5) * .01, size: .016, life: 1.6, twinkle: 6, color: 0xEFF6FA, op: .7 });
        if (sp.p > .95 && !sp.saidHome) { sp.saidHome = true; startHop(sp.yunpo); FXS.flash = Math.max(FXS.flash, .22); for (let i = 0; i < 26; i++) burst(sp.yunpo.parent, sp.yunpo.position.x + (Math.random() - .5) * .1, sp.yunpo.position.y + .1, .02, { n: 3, speed: .18, size: .022, life: 1.2, colors: [0xFFF6D8, 0xE8E4C8, 0xFFE2A0] }); chime([1047, 1319, 1568, 2093]); say(sp.yunpo, '睡吧，小银河。'); voice('yunpo'); after(sp, 2.6, () => { say(sp.vapor, '晚安，庐山。晚安，大家。'); voice('diliu'); }); }
        if (sp.p < .3) sp.saidHome = false;
        hop(sp.flies, dt); hop(sp.vapor, dt); hop(sp.yunpo, dt);
      };
      sp.onPull = on => { if (on) SFX.noise({ type: 'lowpass', f: 420, q: 2, lfo: .3, lfoDepth: 120, dur: 1.4, vol: .09 }); };
      hiddenStar(sp, Bk, Bk.cw * .62, Bk.ch * .3, 46);
    }
  };
  const DETAILS = {};

  /* ---------------- ambience ---------------- */
  // ridge wind · stream trickle · waterfall roar · deep pool hush · cricket night
  function makeBeds() { return [SFX.bed({ f: 620, lfo: .15, lfoDepth: 280 }), SFX.bed({ type: 'bandpass', f: 1100, q: 1.4, lfo: .25, lfoDepth: 260 }), SFX.bed({ type: 'bandpass', f: 520, q: .8, lfo: .6, lfoDepth: 320 }), SFX.bed({ type: 'lowpass', f: 300, lfo: .3, lfoDepth: 110 }), SFX.bed({ f: 4300, q: 8, lfo: 3.2, lfoDepth: 420 })]; }
  function bedLevel(i) { return [.028, .04, .058, .04, .018][i]; }

  /* ---------------- auto demo ---------------- */
  async function demoScript(W8, S) {
    if (currentSpread() !== 0) { leaves.forEach(l => l.target = 0); rustle(); await W8(1.8); }
    spreads.forEach(sp => { sp.pT = 0; }); cam.zoom = 1;
    await W8(.8); await goTo(1); await W8(.6);
    let s = S(1);
    poke(s, s.yunpo, 0); await W8(2.6); poke(s, s.sunH); await W8(1.2);
    await pull(s, 1, 2.2); await W8(3.2); poke(s, s.diliuB, 0); await W8(1.6);
    await goTo(2); await W8(.6);
    s = S(2); poke(s, s.songshu, 0); await W8(2.6); poke(s, s.fish); await W8(1.4);
    await pull(s, 1, 2.6); await W8(2); poke(s, s.diliu, 0); await W8(2.2);
    await goTo(3); await W8(.6);
    s = S(3); poke(s, s.edge, 0); await W8(2);
    await pull(s, 1, 2.6); await W8(3.6); poke(s, s.wheel); await W8(1.4);
    await goTo(4); await W8(.6);
    s = S(4); poke(s, s.qingyu, 0); await W8(2.4); s.spin = -10; await W8(3.6); poke(s, s.diliu, 0); await W8(2.2);
    await goTo(5); await W8(.6);
    s = S(5); poke(s, s.yunpo, 0); await W8(2.4); poke(s, s.flies); await W8(1.4);
    await pull(s, 1, 3); await W8(4.4); poke(s, s.vapor, 0); await W8(2.6);
    Toy.toast('全书完 · 滴溜回到银河的家啦', 3200); await W8(2);
  }

  /* ---------------- film script (35 s) ---------------- */
  function filmShots() {
    return [
      K(0, .52, .02, .1, .55, 1.06, 2.2), K(.8, .3, .46, .05, .02, .34, .96, 2.0), K(1.8, 0, .2, .05, .04, .92, 2.38),
      K(3.2, -.06, .24, .05, .2, 1.03, 2.0), K(4.6, .2, .2, .1, -.2, 1.05, 1.8), K(5.5, 0, .22, .05, -.04, .95, 2.32),
      K(6.9, .3, .26, 0, -.18, 1.02, 1.8), K(8.6, .26, .24, .05, -.3, 1.05, 1.65), K(9.6, 0, .22, .05, .04, .95, 2.32),
      K(11.0, .2, .2, .1, .12, 1.06, 1.8), K(12.0, -.3, .22, .0, -.16, 1.0, 1.85), K(13.2, 0, .22, .05, 0, .95, 2.32),
      K(14.6, -.2, .26, .05, .18, 1.05, 1.75), K(15.8, -.1, .3, .05, .05, 1.0, 1.9), K(16.8, .1, .22, .12, -.14, .98, 2.0),
      K(18.6, -.2, .26, .08, .16, 1.04, 1.9), K(20.2, .24, .2, .05, -.16, 1.05, 1.8), K(21.6, 0, .22, .05, -.03, .95, 2.32),
      K(23.2, -.14, .22, .1, .1, 1.0, 2.0), K(25.0, .2, .24, .05, -.12, 1.02, 1.9), K(26.6, .1, .28, .05, -.05, .98, 2.05),
      K(28.6, .12, .22, .08, -.1, 1.0, 2.0), K(30.8, -.1, .2, .05, .1, .96, 2.2), K(32.6, 0, .18, .05, 0, .88, 2.6), K(34.2, 0, .16, .05, -.04, .82, 2.85)
    ];
  }
  function filmSegs() {
    return [
      { s: 1, a: 1.0, b: 6.2, title: '云里滚下来', sub: '日照香炉生紫烟，一滴小水滴从云絮里滚了出来。' },
      { s: 2, a: 6.5, b: 12.2, title: '叶舟下溪', sub: '滴溜坐上树叶小船，顺着山涧滑向大山的门口。' },
      { s: 3, a: 12.5, b: 18.0, title: '三千尺这一跳', sub: '飞流直下三千尺，滴溜深吸一口气——跳！' },
      { s: 4, a: 18.3, b: 24.0, title: '潭底抬头看', sub: '青鱼游过来：欢迎你呀！瀑布像一条白绸。' },
      { s: 5, a: 24.3, b: 34.2, title: '回银河的家', sub: '疑是银河落九天，滴溜飞回云婆婆的怀里。' }
    ];
  }
  function filmActs() {
    const S = i => spreads[i - 1], pullTo = (sp, dur) => () => { SFX.tone({ f: 900, dur: .02, vol: .08 }); sp.demoPull = { from: sp.pT, to: 1, t: 0, dur }; };
    const pk = (i, key, line = 0) => () => { const sp = S(i), m = typeof key === 'function' ? key(sp) : sp[key]; poke(sp, m, line); };
    return [
      [.7, () => turn(1)],
      [1.8, pk(1, 'yunpo', 0)], [2.9, pullTo(S(1), 1.8)], [4.6, pk(1, sp => sp.sunH)],
      [6.2, () => turn(1)],
      [7.2, pk(2, 'songshu', 0)], [8.3, pullTo(S(2), 2.2)], [10.6, pk(2, 'fish')],
      [12.2, () => turn(1)],
      [13.2, pk(3, 'edge', 0)], [14.4, pullTo(S(3), 2.2)], [16.6, pk(3, 'wheel')],
      [18.0, () => turn(1)],
      [19.0, pk(4, 'qingyu', 0)], [20.6, () => { S(4).spin = -10; }], [22.4, pk(4, 'diliu', 0)],
      [24.0, () => turn(1)],
      [25.2, pk(5, 'yunpo', 0)], [26.4, pullTo(S(5), 2.6)], [30.8, pk(5, 'flies')]
    ];
  }

  /* ---------------- voiced film hooks ---------------- */
  function speaker(s, role, sp) {
    const map = {
      1: { '滴溜': sp.p > .5 ? sp.diliuB : sp.diliu, '云婆婆': sp.yunpo },
      2: { '滴溜': sp.diliu, '老松树': sp.songshu },
      3: { '滴溜': sp.p > .5 ? sp.fall : sp.edge },
      4: { '滴溜': sp.diliu, '青鱼': sp.qingyu },
      5: { '滴溜': sp.vapor, '云婆婆': sp.yunpo }
    }[s] || {};
    return map[role] || null;
  }
  // named story actions a voiced plan can call: {"do":"call","s":4,"fn":"spinBubbles"}
  const FILM_HOOKS = {
    spinBubbles(sp) { sp.spin = -10; },
    replayJump(sp) { sp.pT = .35; sp.demoPull = { from: .35, to: 1, t: 0, dur: 2 }; }
  };

