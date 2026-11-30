  /* ===================== 纸船和风筝 · story ===================== */
  const BOOK = {
    title: '纸船和风筝', sub: '漂呀漂，飘呀飘，友谊到', coverHex: 0x4E8C96, spineHex: 0x3A6B74, deskPiece: 'boat',
    endHint: '全书完 · 两个朋友和好啦 · 找找每页藏起来的小草莓吧', filmEnd: 28.6, starName: '小草莓'
  };
  const C = { ink: '#3A342C', cream: '#F7F0DF', gold: '#E0B14C', teal: '#5B9AA8', kiteY: '#F2C94C', berry: '#D9534A', sky: '#A8CFE0', brown: '#8A5A36' };
  const STORY = [
    null,
    { title: '一座山两个家', tab: '哗啦哗啦', hint: '拉动纸舌头让小溪流起来 · 点点松鼠、小熊和小青蛙',
      text: ['一座高高的大山，住着两个好朋友。', '松鼠住在山顶，小熊住在山脚。', '小溪流呀流，正好流过小熊家门口。'] },
    { title: '第一只纸船', tab: '漂呀漂', hint: '拉动纸舌头让纸船漂到小熊家门口 · 点点松果看纸条',
      text: ['松鼠折了只纸船，放进小溪里。', '纸船漂呀漂，漂到小熊家门口。', '船里的松果说：「祝你快乐！」'] },
    { title: '风筝回礼', tab: '乘风飞', hint: '拉动纸舌头让风筝飞上山 · 点点草莓和小熊',
      text: ['纸船漂不到山顶，怎么办呢？', '小熊扎了只风筝，让它乘风飞。', '风筝说：「祝你幸福！」'] },
    { title: '吵架了', tab: '', hint: '翻翻这一页 · 点点乌云、挂着的风筝和屋顶的纸船',
      text: ['可是有一天，他们吵了一架。', '山顶看不到风筝，小溪看不到纸船。', '风筝挂树上，纸船躺屋顶。'] },
    { title: '和好', tab: '放出去', hint: '拉动纸舌头把风筝和纸船都放出去 · 看看谁从天上滑下来啦',
      text: ['纸船捎来一句话：「愿意和好，就放风筝吧！」', '傍晚，满天的风筝飞来了。', '满溪的纸船漂呀漂，两个朋友又在一起！'] }
  ];
  const PAGE = [null,
    { a: '#E8F3F6', b: '#C9E2E9', line: 'rgba(70,110,120,.3)', star: 'rgba(217,83,74,.55)', deco: 'waves', ink: '#5B9AA8' },
    { a: '#E4F1EC', b: '#C2DFD5', line: 'rgba(60,110,100,.3)', star: 'rgba(217,83,74,.5)', deco: 'waves', ink: '#4E8C96' },
    { a: '#FBF3DC', b: '#F2E2B2', line: 'rgba(150,110,50,.3)', star: 'rgba(217,83,74,.5)', deco: 'waves', ink: '#D9A845' },
    { a: '#DCE3E7', b: '#C2CBD2', line: 'rgba(90,100,115,.28)', star: 'rgba(120,130,145,.4)', deco: 'waves', ink: '#8A94A0' },
    { a: '#FBE9CE', b: '#F3D3A4', line: 'rgba(170,110,50,.3)', star: 'rgba(217,83,74,.55)', deco: 'waves', ink: '#D98E4A' }
  ];
  const VOICES = {
    squirrel: { f: 820, type: 'triangle', lp: 2600, gap: .06 },
    bear: { f: 330, type: 'triangle', lp: 1200, gap: .12 },
    frog: { f: 480, type: 'square', lp: 900, gap: .1 }
  };

  /* ---------------- printed pages + cover ---------------- */
  function pageDeco(g, s, side, rnd) {
    const ink = PAGE[s].ink;
    g.save();
    for (let i = 0; i < 26; i++) {   // tiny wave arcs
      const x = rnd() * PG_W, y = rnd() * PG_H, w = 26 + rnd() * 30;
      g.globalAlpha = .1 + rnd() * .1; g.strokeStyle = ink; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 7, x + w, y); g.stroke();
    }
    for (let i = 0; i < 10; i++) {   // tiny strawberries
      const x = rnd() * PG_W, y = rnd() * PG_H, r = 4 + rnd() * 3;
      g.globalAlpha = .2; g.fillStyle = '#D9534A'; g.beginPath();
      g.moveTo(x, y + r * 1.2); g.bezierCurveTo(x + r, y, x + r * .7, y - r, x, y - r * .8);
      g.bezierCurveTo(x - r * .7, y - r, x - r, y, x, y + r * 1.2); g.fill();
      g.fillStyle = '#7FA86A'; g.beginPath(); g.ellipse(x, y - r, r * .7, r * .32, 0, 0, 7); g.fill();
    }
    g.restore();
  }
  function linen(g, w, h, base) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.globalAlpha = .07; g.fillStyle = '#fff'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); g.globalAlpha = 1;
  }
  function cover() {
    const c = mk(PG_W, PG_H), g = c.getContext('2d');
    linen(g, PG_W, PG_H, '#4E8C96');
    // paper boats drifting in the corners
    g.strokeStyle = 'rgba(240,230,200,.5)'; g.lineWidth = 3;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      g.save(); g.translate(sx > 0 ? 80 : PG_W - 80, sy > 0 ? 84 : PG_H - 84); g.scale(sx, sy);
      g.beginPath(); g.moveTo(-52, 0); g.lineTo(52, 0); g.lineTo(0, -44); g.closePath();
      g.fillStyle = 'rgba(246,235,211,.7)'; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-52, 0); g.lineTo(52, 0); g.lineTo(0, 30); g.closePath();
      g.fillStyle = 'rgba(240,230,200,.45)'; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(0, -44); g.lineTo(0, -78); g.stroke();
      g.fillStyle = '#E8C46A'; g.beginPath(); g.moveTo(0, -78); g.lineTo(16, -64); g.lineTo(0, -50); g.closePath(); g.fill();
      g.restore();
    }
    const cx = PG_W / 2, cy = 760, R = 380;
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const gr = g.createRadialGradient(cx, cy - 80, 40, cx, cy, R); gr.addColorStop(0, '#F7F0DF'); gr.addColorStop(1, '#D5E2D8'); g.fillStyle = gr; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const s = R * 2 * .96 / Math.max(IM.cover.width, IM.cover.height); g.drawImage(IM.cover, cx - IM.cover.width * s / 2, cy - IM.cover.height * s / 2, IM.cover.width * s, IM.cover.height * s);
    g.restore();
    g.strokeStyle = C.gold; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R + 6, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R + 22, 0, 7); g.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; star4(g, cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), 10, C.gold); }
    g.lineWidth = 5; g.strokeRect(50, 50, PG_W - 100, PG_H - 100);
    g.font = `128px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#1F4A52'; g.fillText(BOOK.title, PG_W / 2 + 5, 205); g.fillStyle = '#F6E8C0'; g.fillText(BOOK.title, PG_W / 2, 200);
    g.font = `36px ${FONT}`; g.fillStyle = '#F2D48A'; g.fillText(BOOK.sub, PG_W / 2, 300);
    g.fillText('· 翻开它 ·', PG_W / 2, PG_H - 130);
    grain(g, PG_W, PG_H, .06);
    return c;
  }
  function backCover() { const c = mk(256, 360), g = c.getContext('2d'); linen(g, 256, 360, '#4E8C96'); return c; }

  /* ---------------- extra paper bits ---------------- */
  function storyExtras() {
    // the hidden collectable of this book: a little strawberry instead of a star
    const c = mk(200, 220), g = c.getContext('2d');
    g.translate(100, 128);
    g.fillStyle = '#C8372D'; g.beginPath();
    g.moveTo(0, 86); g.bezierCurveTo(74, 40, 62, -30, 0, -22); g.bezierCurveTo(-62, -30, -74, 40, 0, 86); g.fill();
    g.fillStyle = 'rgba(255,240,220,.5)'; g.beginPath(); g.ellipse(-22, 6, 12, 24, .35, 0, 7); g.fill();
    g.fillStyle = '#FFD9A8'; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 18 + (i % 3) * 16; g.beginPath(); g.ellipse(Math.cos(a) * r * .8, Math.sin(a) * r * .62 + 8, 3.4, 5, a, 0, 7); g.fill(); }
    g.fillStyle = '#7FA86A'; for (const [dx, dy, r] of [[-30, -30, 15], [0, -40, 17], [30, -30, 15], [-14, -24, 13], [16, -24, 13]]) { g.beginPath(); g.ellipse(dx, dy, r, r * .5, dx / 30 * .6, 0, 7); g.fill(); }
    grain(g, 200, 220, .07);
    IM.goldStar = c;
    // a paper butterfly for the butterflies() helper (this book has no photo asset for it)
    const b = mk(160, 120), bg = b.getContext('2d'); bg.translate(80, 60);
    const wing = (sx) => { bg.save(); bg.scale(sx, 1);
      bg.fillStyle = '#F6D8D0'; bg.beginPath(); bg.moveTo(0, -4); bg.bezierCurveTo(18, -46, 62, -40, 58, -10); bg.bezierCurveTo(56, 8, 24, 10, 4, 6); bg.closePath(); bg.fill();
      bg.fillStyle = '#E8A898'; bg.beginPath(); bg.moveTo(0, 2); bg.bezierCurveTo(14, 18, 40, 26, 46, 12); bg.bezierCurveTo(44, 2, 20, -2, 4, -2); bg.closePath(); bg.fill();
      bg.fillStyle = '#FBE9C8'; bg.beginPath(); bg.arc(38, -20, 7, 0, 7); bg.fill();
      bg.strokeStyle = 'rgba(140,80,60,.6)'; bg.lineWidth = 2.5; bg.beginPath(); bg.moveTo(0, -4); bg.bezierCurveTo(18, -46, 62, -40, 58, -10); bg.bezierCurveTo(56, 8, 24, 10, 4, 6); bg.closePath(); bg.stroke();
      bg.restore(); };
    wing(1); wing(-1);
    bg.fillStyle = '#7A4A34'; bg.beginPath(); bg.ellipse(0, 0, 5, 20, 0, 0, 7); bg.fill();
    bg.strokeStyle = '#7A4A34'; bg.lineWidth = 3; bg.beginPath(); bg.moveTo(-2, -18); bg.quadraticCurveTo(-8, -30, -14, -32); bg.moveTo(2, -18); bg.quadraticCurveTo(8, -30, 14, -32); bg.stroke();
    grain(bg, 160, 120, .06);
    IM.butterfly = b;
  }
  // a strip of stream paper (used as a sprite so it can grow / flow)
  function streamTex() {
    const c = mk(300, 560), g = c.getContext('2d');
    const p = P(q => { q.moveTo(100, 4); q.bezierCurveTo(40, 120, 230, 240, 150, 340); q.bezierCurveTo(80, 430, 190, 490, 140, 556); q.lineTo(250, 556); q.bezierCurveTo(300, 470, 190, 420, 260, 330); q.bezierCurveTo(310, 230, 140, 150, 205, 60); q.lineTo(205, 10); q.closePath(); });
    g.fillStyle = '#5FA9C6'; g.fill(p);
    g.fillStyle = '#8CC6DE'; const p2 = P(q => { q.moveTo(130, 8); q.bezierCurveTo(85, 130, 200, 250, 130, 345); q.bezierCurveTo(80, 435, 165, 490, 130, 552); q.lineTo(175, 552); q.bezierCurveTo(210, 480, 130, 428, 200, 336); q.bezierCurveTo(255, 240, 130, 156, 180, 60); q.closePath(); });
    g.fill(p2);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6; g.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const y = 40 + k * 74, x = 120 + Math.sin(k * 1.7) * 26; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 24, y - 8, x + 48, y); g.stroke(); }
    return new THREE.CanvasTexture(c);
  }
  // a little folded note with words the program lays out
  function noteTex(words) {
    const c = mk(260, 150), g = c.getContext('2d');
    g.fillStyle = '#FBF3DC'; g.save(); g.translate(130, 75); g.rotate(-.06); g.fillRect(-110, -52, 220, 104); g.strokeStyle = 'rgba(150,120,70,.5)'; g.lineWidth = 3; g.strokeRect(-110, -52, 220, 104); g.restore();
    g.fillStyle = '#FBF3DC'; g.beginPath(); g.moveTo(112, 20); g.lineTo(148, 8); g.lineTo(152, 40); g.closePath(); g.fill();
    g.font = `34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#C8372D';
    g.fillText(words, 130, 74);
    grain(g, 260, 150, .06);
    return new THREE.CanvasTexture(c);
  }
  // dry pebble stream bed for the quarrel page
  function dryBed(g, x0, x1, yTop, yBot) {
    g.save();
    const p = P(q => { q.moveTo(x0, yTop); q.bezierCurveTo((x0 + x1) * .4, yTop + 60, x1 - 80, yBot - 140, x1, yBot); q.lineTo(x1 + 60, yBot + 50); q.bezierCurveTo(x1 - 40, yBot - 60, (x0 + x1) * .35, yTop + 130, x0 - 40, yTop + 50); q.closePath(); });
    g.fillStyle = '#E3DCCE'; g.fill(p); g.strokeStyle = 'rgba(120,110,95,.4)'; g.lineWidth = 4; g.stroke(p);
    const rnd = U.mulberry32(31);
    for (let i = 0; i < 26; i++) {
      const t = rnd(), x = U.lerp(x0, x1, t) + (rnd() - .5) * 50, y = U.lerp(yTop + 30, yBot - 20, t) + (rnd() - .5) * 30, r = 10 + rnd() * 16;
      g.fillStyle = ['#D8D0C0', '#C9C2B2', '#E8E2D4', '#BFB8A8'][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * .72, rnd() * 3, 0, 7); g.fill();
      g.strokeStyle = 'rgba(110,100,85,.45)'; g.lineWidth = 2.4; g.stroke();
    }
    g.restore();
  }
  // butterflies + leaves helpers are copied from the example
  function leafTex(col, vein) {
    const c = mk(64, 64), g = c.getContext('2d'); g.translate(32, 32); g.fillStyle = col;
    g.beginPath(); for (let k = 0; k <= 16; k++) { const t = k / 16 * Math.PI * 2, r = 26 * (.75 + .25 * Math.abs(Math.sin(t * 3))); g.lineTo(Math.cos(t) * r * .55, Math.sin(t) * r); } g.closePath(); g.fill();
    g.strokeStyle = vein; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 26); g.stroke();
    return new THREE.CanvasTexture(c);
  }
  function beamTex() { const c = mk(64, 256), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,248,220,.9)'); gr.addColorStop(1, 'rgba(255,248,220,0)'); g.fillStyle = gr; const h = g.createLinearGradient(0, 0, 64, 0); g.fillRect(0, 0, 64, 256); g.globalCompositeOperation = 'destination-in'; h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c); }
  function fallingLeaves(ly, n, seed) {
    const rnd = U.mulberry32(seed), texs = [leafTex('#D9822B', '#8A4A16'), leafTex('#E8B33C', '#9A6A16'), leafTex('#7FAE5A', '#3E6A2C'), leafTex('#C8572D', '#7A2A12')], ms = [];
    for (let i = 0; i < n; i++) { const right = i % 2 === 1, m = new THREE.Mesh(unit(), new THREE.MeshStandardMaterial({ map: texs[i % 4], transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .8 })); (right ? ly.R : ly.Lg).add(m); m.userData = { right, x: (right ? 1 : -1) * (.08 + rnd() * .8) * ly.L, sp: .05 + rnd() * .05, ph: rnd(), sw: rnd() * 6 }; ms.push(m); }
    return (dt, t) => ms.forEach(m => { const u = m.userData, a = (t * u.sp + u.ph) % 1; m.position.set(u.x + Math.sin(t * .9 + u.sw) * .04, ly.H * (1.02 - a * 1.05), .03); m.rotation.z = t * 1.3 + u.sw; m.scale.set(.035 * Math.cos(t * 2 + u.sw), .035, 1); m.visible = a < .97; });
  }
  function butterflies(sp, ly, list, speed = () => 1) {
    const out = list.map(([u, v, h, ph]) => { const m = piece(ly, 'butterfly', ly.cw * u, ly.ch * v, h, { ax: .5, ay: .5, dz: .05, rim: 4 }); m.userData.b = m.position.clone(); m.userData.ph = ph; m.userData.t = ph; return m; });
    out.forEach(m => sp.taps.push({ m, act: () => { m.userData.burst = 1.2; SFX.tone({ f: 1800, f2: 2600, dur: .08, vol: .04 }); } }));
    sp.fx.push((dt, t) => out.forEach(m => {
      const u = m.userData; u.burst = Math.max(0, (u.burst || 0) - dt); u.t += dt * speed() * (1 + u.burst * 2);
      m.position.set(u.b.x + Math.sin(u.t * .7) * .12, u.b.y + Math.sin(u.t * 1.3) * .05 + u.burst * .03, u.b.z);
      m.scale.set(Math.max(.05, Math.abs(Math.sin(t * 13 + u.ph * 9))), 1, 1);
    }));
    return out;
  }
  function motes(sp, ly, rate, cols, o = {}) {
    let acc = 0;
    sp.fx.push(dt => { if (sp.alpha < Math.PI * .9) return; acc += dt * rate; while (acc > 1) { acc--; const right = Math.random() < .5, pnl = right ? ly.R : ly.Lg; emit(pnl, (right ? 1 : -1) * (.05 + Math.random() * .9) * ly.L, (o.y0 || .05) * ly.H + Math.random() * (o.yh || .6) * ly.H, .05, { kind: o.kind || 'glow', vy: o.vy == null ? .03 : o.vy, vx: (Math.random() - .5) * .03, drag: .1, size: o.size || .022, life: 2.5 + Math.random() * 2, twinkle: 6, color: cols[Math.floor(Math.random() * cols.length)], op: o.op || .9 }); } });
  }
  function trailOf(sp, m, every = .12, col = 0xFFE9A8, size = .02) { let acc = 0; sp.fx.push(dt => { if (sp.alpha < Math.PI * .9 || !m.visible || m.scale.y < .2) return; acc += dt; if (acc > every) { acc = 0; emit(m.parent, m.position.x, m.position.y, m.position.z + .002, { vy: -.02, size, life: .8, twinkle: 12, color: col }); } }); }
  function sunHalo(ly, px, py, r) {
    const lc = local(ly, px, py), rays = addSprite(lc.panel, rayTex, 0xFFE6A0); rays.position.set(lc.x, lc.y, .004); rays.scale.setScalar(r * 4.2); rays.material.color.copy(hot(0xFFE0A0, 1.2));
    const core = addSprite(lc.panel, glowTex, 0xFFE8B0); core.position.set(lc.x, lc.y, .005); core.scale.setScalar(r * 3); core.material.color.copy(hot(0xFFE8B0, 1.6)); core.material.opacity = .9;
    const ghosts = [[.35, .5, 0xFFD27A], [.55, .28, 0xA8E0FF], [.75, .7, 0xFFB0A0], [.9, .18, 0xFFFFFF]].map(([f, s, c]) => { const g = addSprite(lc.panel, softTex, c); g.position.set(lc.x * (1 - f) + (lc.panel === ly.R ? .15 : -.15) * f, lc.y * (1 - f) + ly.H * .25 * f, .006); g.scale.setScalar(r * s * 2); g.material.opacity = .22; return g; });
    return (dt, t) => { rays.rotation.z = t * .08; rays.material.opacity = .45 + .1 * Math.sin(t * .7); core.material.opacity = .8 + .1 * Math.sin(t * 1.3); ghosts.forEach((g, i) => g.material.opacity = .14 + .08 * Math.sin(t * .9 + i)); };
  }

  /* ---------------- pop-up art helpers ---------------- */
  function daySky(g, w, h, top, bot, seed) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); return skySheet(g, w, h, gr, seed); }
  function puffCloud(g, x, y, s) {
    const bits = [[0, 0, 1], [-.95, .3, .68], [.95, .3, .72], [-.45, -.35, .75], [.45, -.42, .82], [0, .35, .8]];
    g.save(); g.fillStyle = 'rgba(60,50,40,.16)'; bits.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * 60 * s, y + dy * 60 * s + 3, r * 60 * s + 9, 0, 7); g.fill(); });
    g.fillStyle = '#FFFFFF'; bits.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * 60 * s, y + dy * 60 * s, r * 60 * s + 7, 0, 7); g.fill(); });
    g.fillStyle = '#FBF7EC'; bits.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * 60 * s, y + dy * 60 * s, r * 60 * s, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(160,190,205,.22)'; g.beginPath(); g.ellipse(x, y + 34 * s, 100 * s, 22 * s, 0, 0, 7); g.fill(); g.restore();
  }
  function hills(g, w, h, y, col, seed, amp = 40, n = 4) {
    const rnd = U.mulberry32(seed), p = P(q => { q.moveTo(0, h); q.lineTo(0, y); const step = w / n; for (let i = 0; i < n; i++) { const a = amp * (.6 + rnd() * .8); q.bezierCurveTo(i * step + step * .3, y - a, i * step + step * .7, y - a, (i + 1) * step, y + (rnd() - .5) * amp * .3); } q.lineTo(w, h); q.closePath(); });
    g.save(); g.strokeStyle = '#FFFBF1'; g.lineWidth = 10; g.lineJoin = 'round'; g.stroke(p); g.fillStyle = col; g.fill(p); g.restore();
  }
  function tinyTrees(g, w, y, n, col, seed) { const rnd = U.mulberry32(seed); for (let i = 0; i < n; i++) { const x = rnd() * w, s = 10 + rnd() * 14; g.fillStyle = '#6B4A2E'; g.fillRect(x - 2, y - s * .3, 4, s * .6); g.fillStyle = col; g.beginPath(); g.arc(x, y - s * .8, s * .7, 0, 7); g.fill(); } }

  /* ---------------- pop-up layers (art) ---------------- */
  const ART = {
    1() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const sh = daySky(g, w, h, '#BFE3EE', '#F6F0DC', 41); g.save(); g.clip(sh);
        an.sun = [w * .8, h * .2];
        const sg = g.createRadialGradient(w * .8, h * .2, 10, w * .8, h * .2, 190); sg.addColorStop(0, 'rgba(255,236,170,.9)'); sg.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
        g.fillStyle = '#FFE08A'; g.beginPath(); g.arc(w * .8, h * .2, 58, 0, 7); g.fill();
        an.cloud1 = [w * .2, h * .26]; an.cloud2 = [w * .62, h * .16];
        puffCloud(g, w * .2, h * .26, 1); puffCloud(g, w * .62, h * .16, .72);
        g.restore();
      }
      { const [c, g] = M, w = c.width, h = c.height;
        const mt = place(g, 'mountain', w * .4, h - 3, h * .97, { rim: 9 });
        an.peak = mt.at(.5, .1); an.peakR = mt.at(.66, .14);
        const cb = place(g, 'cabin', w * .8, h - 3, h * .52, { rim: 8 });
        an.door = cb.at(.5, .62);
      }
      { const [c, g] = F, w = c.width, h = c.height;
        grassStrip(g, w, h, h * .9, '#8FB872', 11);
        grassStrip(g, w, h, h * .96, '#7CA862', 5);
      }
      return { layers: [B, M, F], an };
    },
    2() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const sh = daySky(g, w, h, '#CBE7F0', '#F4EFD8', 52); g.save(); g.clip(sh);
        puffCloud(g, w * .22, h * .22, .9); puffCloud(g, w * .72, h * .16, .7);
        hills(g, w, h, h * .68, '#BCD69E', 21, 46, 3); tinyTrees(g, w, h * .68, 16, '#6E9A5C', 5);
        g.restore();
      }
      { const [c, g] = M, w = c.width, h = c.height; grassStrip(g, w, h, h * .9, '#8FB872', 7); }
      { const [c, g] = F, w = c.width, h = c.height;
        grassStrip(g, w, h, h * .88, '#7CA862', 13);
        // the stream across the lower right page, from the fold down to bear's door
        const p = P(q => { q.moveTo(w * .5, h * .3); q.bezierCurveTo(w * .62, h * .5, w * .56, h * .68, w * .72, h * .86); q.bezierCurveTo(w * .8, h * .95, w * .9, h * .98, w, h); q.lineTo(w, h + 60); q.bezierCurveTo(w * .84, h * .99, w * .74, h * .9, w * .64, h * .8); q.bezierCurveTo(w * .52, h * .62, w * .58, h * .44, w * .47, h * .3); q.closePath(); });
        g.save(); g.fillStyle = '#7FBFD4'; g.fill(p); g.clip(p);
        g.fillStyle = '#A8D8E6'; g.fillRect(w * .5, h * .3, w * .5, h * .7);
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 5; g.lineCap = 'round';
        for (let k = 0; k < 6; k++) { const y = h * (.4 + k * .1), x = w * (.56 + (k % 3) * .07); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 9, x + 60, y); g.stroke(); }
        g.restore();
        an.streamIn = [w * .5, h * .3]; an.streamDoor = [w * .62, h * .66];
      }
      return { layers: [B, M, F], an };
    },
    3() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const sh = daySky(g, w, h, '#BFE0EE', '#FBEFCB', 63); g.save(); g.clip(sh);
        an.cloud = [w * .3, h * .18];
        puffCloud(g, w * .3, h * .18, .85); puffCloud(g, w * .8, h * .26, .6);
        hills(g, w, h, h * .72, '#BCD69E', 25, 40, 4);
        g.restore();
      }
      { const [c, g] = M, w = c.width, h = c.height;
        const tr = place(g, 'pineTree', w * .28, h - 3, h * .95, { rim: 8 });
        an.branch = tr.at(.3, .38);
      }
      { const [c, g] = F, w = c.width, h = c.height;
        // the right page: a green slope rising towards squirrel's treetop home
        const p = P(q => { q.moveTo(w * .5, h); q.lineTo(w * .56, h * .52); q.bezierCurveTo(w * .6, h * .34, w * .72, h * .26, w * .82, h * .3); q.bezierCurveTo(w * .92, h * .35, w * .96, h * .6, w, h * .8); q.lineTo(w, h); q.closePath(); });
        g.save(); g.strokeStyle = '#FFFBF1'; g.lineWidth = 10; g.fill(p); g.fillStyle = '#8FB872'; g.fill(p); g.restore();
        grassStrip(g, w, h, h * .96, '#7CA862', 17);
        an.summit = [w * .72, h * .3];
        an.kiteStart = [w * .88, h * .62]; an.kiteEnd = [w * .66, h * .1];
      }
      return { layers: [B, M, F], an };
    },
    4() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const sh = daySky(g, w, h, '#B9C2CB', '#DCD8CB', 74); g.save(); g.clip(sh);
        puffCloud(g, w * .2, h * .24, .7); hills(g, w, h, h * .74, '#A9B5A2', 27, 30, 4);
        g.restore();
        an.cloudHome = [w * .74, h * .2];
      }
      { const [c, g] = M, w = c.width, h = c.height;
        const tr = place(g, 'pineTree', w * .26, h - 3, h * .92, { rim: 8 });
        an.branchL = tr.at(.2, .4); an.branchR = tr.at(.52, .3);
        const cb = place(g, 'cabin', w * .78, h - 3, h * .6, { rim: 8 });
        an.roofL = cb.at(.38, .12); an.roofR = cb.at(.56, .1); an.roofT = cb.at(.48, .06);
      }
      { const [c, g] = F, w = c.width, h = c.height;
        grassStrip(g, w, h, h * .92, '#9AA88A', 19);
        dryBed(g, w * .52, w * .98, h * .62, h * .95);
      }
      return { layers: [B, M, F], an };
    },
    5() {
      const B = layerCanvas(LAY.back), M = layerCanvas(LAY.mid), F = layerCanvas(LAY.front), an = {};
      { const [c, g] = B, w = c.width, h = c.height;
        const sh = daySky(g, w, h, '#F8C87D', '#FBEBC8', 85); g.save(); g.clip(sh);
        an.sun = [w * .16, h * .22];
        const sg = g.createRadialGradient(w * .16, h * .22, 10, w * .16, h * .22, 210); sg.addColorStop(0, 'rgba(255,214,150,.95)'); sg.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
        g.fillStyle = '#FFD98A'; g.beginPath(); g.arc(w * .16, h * .22, 62, 0, 7); g.fill();
        const rb = place(g, 'rainbow', w * .74, h * .62, h * .5);
        an.rainbow = [w * .74, h * .44];
        g.restore();
      }
      { const [c, g] = M, w = c.width, h = c.height;
        const tr = place(g, 'pineTree', w * .22, h - 3, h * .9, { rim: 8 });
        an.branch = tr.at(.3, .34);
        const cb = place(g, 'cabin', w * .8, h - 3, h * .5, { rim: 8 });
        an.roof = cb.at(.45, .08);
      }
      { const [c, g] = F, w = c.width, h = c.height;
        grassStrip(g, w, h, h * .88, '#8FB872', 23);
        const p = P(q => { q.moveTo(w * .5, h * .26); q.bezierCurveTo(w * .64, h * .46, w * .56, h * .64, w * .74, h * .84); q.bezierCurveTo(w * .82, h * .94, w * .92, h * .98, w, h); q.lineTo(w, h + 60); q.bezierCurveTo(w * .86, h * .98, w * .74, h * .9, w * .66, h * .78); q.bezierCurveTo(w * .54, h * .6, w * .6, h * .4, w * .47, h * .26); q.closePath(); });
        g.save(); g.fillStyle = '#7FBFD4'; g.fill(p); g.clip(p);
        g.fillStyle = '#A8D8E6'; g.fillRect(w * .47, h * .26, w * .53, h * .8);
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 5; g.lineCap = 'round';
        for (let k = 0; k < 5; k++) { const y = h * (.38 + k * .12), x = w * (.58 + (k % 3) * .08); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 9, x + 60, y); g.stroke(); }
        g.restore();
        an.streamDoor = [w * .84, h * .9];
      }
      return { layers: [B, M, F], an };
    }
  };

  /* ---------------- spreads: pieces + behaviour ---------------- */
  const lx = (ly, px) => local(ly, px, 0).x, ly_ = (ly, py) => local(ly, 0, py).y;
  const SPREADS = {
    1(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch, mw = Md.cw, mh = Md.ch;
      sp.taps = [];
      sp.squirrel = piece(Md, 'squirrelWave', an.peakR[0], an.peakR[1] - mh * .045, mh * .22, { dz: .03 });
      sp.bear = piece(Fr, 'bearPeek', fw * .8, fh * .78, fh * .3, { dz: .012 });
      sp.frog = piece(Fr, 'frog', fw * .6, fh * .965, fh * .17, { dz: .016 });
      // the stream grows when the tab is pulled
      const st = streamTex();
      sp.stream = addSprite(Fr.R, st, 0xFFFFFF, false);
      sp.stream.material.opacity = 1;
      const sc = local(Fr, fw * .66, fh * .6);
      sp.stream.position.set(sc.x, sc.y, .01); sp.stream.rotation.z = .35;
      const stW = px2u(Fr, fh * .6), stH = px2u(Fr, fh * 1.1);
      sp.stream.scale.set(.001, .001, 1);
      sp.fx.push(sunHalo(Bk, an.sun[0], an.sun[1], .06));
      const bf = butterflies(sp, Md, [[.6, .5, 46, 0], [.2, .6, 40, 2]]); bf.forEach(m => trailOf(sp, m, .14, 0xFFF0B0, .016));
      motes(sp, Md, 3, [0xFFE2A0, 0xFFF6D0], { y0: .1, yh: .6 });
      sp.taps.push(
        { m: sp.squirrel, say: ['小熊早呀！溪水清又凉！', '山顶的风好舒服呀！', '折只纸船送给你吧！'], snd: 'squirrel' },
        { m: sp.bear, say: ['松鼠早呀！太阳真舒服！', '小溪就在我家门口流过！', '今天也要开心呀！'], snd: 'bear' },
        { m: sp.frog, act: () => { sp.frogT = 1.2; SFX.tone({ f: 420, f2: 300, dur: .1, vol: .06, type: 'square', lp: 900 }); } },
        { m: sp.stream, act: () => { whoosh(.35); sp.frogT = 1; } }
      );
      sp.frogT = 0; sp.flowT = 0;
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p), moving = Math.abs(sp.pT - sp.p) > .01;
        sp.stream.scale.set(k > .01 ? stW : .001, Math.max(.001, k * stH), 1);
        if (moving && k > .02 && k < .99) sp.flowT += dt;
        if (sp.flowT > .18) { sp.flowT = 0; SFX.noise({ type: 'bandpass', f: 1400, dur: .12, vol: .05, q: .8 }); }
        if (k > .96 && !sp.streamOn) { sp.streamOn = true; whoosh(.5); burstAt(sp.frog, { dy: .1, n: 12, speed: .2, size: .024, life: .8, colors: [0xA8D8E6, 0xFFFFFF] }); }
        if (k < .3) sp.streamOn = false;
        sp.frogT = Math.max(0, sp.frogT - dt);
        sp.frog.position.y = sp.frog.userData.base.y + Math.abs(Math.sin(t * (sp.frogT > 0 ? 12 : 0))) * .02 * (sp.frogT > 0 ? 1 : 0);
        sp.squirrel.rotation.z = Math.sin(t * 1.7) * .04;
        hop(sp.bear, dt);
      };
      sp.onPull = on => { if (on) [0, .2, .4, .6].forEach(d => SFX.noise({ type: 'bandpass', f: 1200, dur: .1, vol: .09, q: .7, delay: d })); };
      hiddenStar(sp, Bk, Bk.cw * .3, Bk.ch * .22, 46);
    },
    2(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch, mw = Md.cw, mh = Md.ch;
      sp.taps = [];
      sp.squirrel = piece(Md, 'squirrelWave', mw * .22, mh * .78, mh * .4, { dz: .02 });
      sp.bear = piece(Fr, 'bearHappy', fw * .88, fh * .97, fh * .5);
      sp.bear.scale.setScalar(.001);
      sp.boat = piece(Fr, 'boat', fw * .56, fh * .5, fh * .2, { ax: .5, ay: .5, dz: .014 });
      sp.pinecone = piece(Fr, 'pinecone', fw * .56, fh * .5, fh * .11, { ax: .5, ay: .5, dz: .016 });
      const note = addSprite(sp.pinecone.parent, noteTex('祝你快乐！'), 0xFFFFFF, false, 1);
      note.scale.set(px2u(Fr, 220), px2u(Fr, 127), 1); note.visible = false; sp.note = note;
      sp.fish = piece(Fr, 'fish', fw * .68, fh * .62, fh * .15, { ax: .5, ay: .5, dz: .013 });
      const bx0 = sp.boat.position.x, bx1 = local(Fr, an.streamDoor[0], an.streamDoor[1]).x, by0 = sp.boat.position.y, by1 = local(Fr, an.streamDoor[0], an.streamDoor[1]).y;
      const px0 = sp.pinecone.position.x;
      sp.fx.push(fallingLeaves(Md, 8, 12));
      motes(sp, Md, 3, [0xFFE2A0, 0xE0F6FF], { y0: .2, yh: .6 });
      sp.arrived = false; sp.fishT = -1;
      sp.taps.push(
        { m: sp.squirrel, say: ['纸船，出发喽！', '小熊会喜欢吗？', '溪水稳稳的，慢慢漂！'], snd: 'squirrel' },
        { m: sp.bear, say: ['哇，是给我的！松果香香的！', '纸船里还藏着小纸条！', '谢谢你，小松鼠！'], snd: 'bear' },
        { m: sp.boat, act: () => { if (sp.pT < .5) { sp.pT = 1; sp.onPull(true); } else { sp.bob = 1; SFX.noise({ type: 'bandpass', f: 900, dur: .2, vol: .05, q: .9 }); } } },
        { m: sp.pinecone, act: () => { sp.note.visible = !sp.note.visible; if (sp.note.visible) { say(sp.pinecone, '纸条上写着：祝你快乐！'); voice('bear'); chime([880, 1108]); FXS.flash = Math.max(FXS.flash, .1); } } },
        { m: sp.fish, act: () => { sp.fishT = 0; SFX.noise({ type: 'bandpass', f: 1600, dur: .25, vol: .06, q: .8 }); } }
      );
      sp.bob = 0;
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        const bx = U.lerp(bx0, bx1, k), by = U.lerp(by0, by1, k);
        sp.boat.position.set(bx, by + Math.sin(t * 2.2) * .006, .012);
        sp.boat.rotation.z = Math.sin(t * 2.2 + 1) * .08;
        sp.pinecone.position.set(bx + px2u(Fr, fh * .012), sp.boat.position.y + px2u(Fr, fh * .004), .013);
        sp.note.position.set(bx + px2u(Fr, fh * .11), sp.boat.position.y + px2u(Fr, fh * .02), .02);
        sp.bob = Math.max(0, sp.bob - dt);
        if (sp.bob > 0) sp.boat.rotation.z += Math.sin(t * 18) * .06 * sp.bob;
        if (k > .95 && !sp.arrived) {
          sp.arrived = true; FXS.flash = Math.max(FXS.flash, .14);
          burstAt(sp.bear, { dy: .12, n: 24, speed: .3, up: .1, size: .03, life: 1, colors: [0xFFE070, 0xFFFFFF, 0xA8D8E6] });
          chime([784, 988, 1175]);
          sp.bear.scale.setScalar(.001); after(sp, .15, () => { sp.bear.scale.setScalar(1); startHop(sp.bear); say(sp.bear, '哇，是给我的！'); voice('bear'); });
        }
        if (k < .3 && sp.arrived) { sp.arrived = false; sp.bear.scale.setScalar(.001); sp.note.visible = false; }
        hop(sp.bear, dt);
        if (sp.fishT >= 0) {
          sp.fishT += dt; const q = Math.min(1, sp.fishT / .8);
          sp.fish.position.y = sp.fish.userData.base.y + Math.sin(q * Math.PI) * .07;
          sp.fish.rotation.z = Math.sin(q * Math.PI) * .5;
          if (q >= 1) { sp.fishT = -1; sp.fish.rotation.z = 0; }
        }
        hop(sp.squirrel, dt);
      };
      sp.onPull = on => { if (on) [0, .3, .6, .9].forEach(d => SFX.noise({ type: 'bandpass', f: 800, dur: .12, vol: .08, q: .8, delay: d })); };
      hiddenStar(sp, Bk, Bk.cw * .68, Bk.ch * .6, 46);
    },
    3(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch, mw = Md.cw, mh = Md.ch;
      sp.taps = [];
      sp.squirrel = piece(Fr, 'squirrelWave', an.summit[0], an.summit[1] + fh * .02, fh * .34, { dz: .014 });
      sp.squirrelCatch = piece(Fr, 'squirrelCatch', an.summit[0], an.summit[1] + fh * .02, fh * .34, { dz: .0145 });
      sp.squirrelCatch.scale.setScalar(.001);
      sp.bear = piece(Fr, 'bearFly', fw * .88, fh * .72, fh * .4, { dz: .012 });
      sp.kite = piece(Fr, 'kite', an.kiteStart[0], an.kiteStart[1], fh * .3, { ax: .5, ay: .5, dz: .015 });
      const note = addSprite(sp.kite.parent, noteTex('祝你幸福！'), 0xFFFFFF, false, 1);
      note.scale.set(px2u(Fr, 220), px2u(Fr, 127), 1); note.visible = false; sp.note = note;
      sp.straw = piece(Fr, 'strawberry', an.kiteStart[0], an.kiteStart[1] - fh * .12, fh * .1, { ax: .5, ay: .5, dz: .017 });
      sp.straw.scale.setScalar(.001);
      const ke = local(Fr, an.kiteEnd[0], an.kiteEnd[1]);
      const kx0 = sp.kite.position.x, ky0 = sp.kite.position.y, kx1 = ke.x, ky1 = ke.y;
      sp.taps.push(
        { m: sp.bear, say: ['风儿帮帮忙！', '再飞高一点点！', '松鼠收到一定会开心！'], snd: 'bear' },
        { m: sp.kite, act: () => { if (sp.pT < .5) { sp.pT = 1; sp.onPull(true); } else { sp.kick = 1; whoosh(.3); } } },
        { m: sp.squirrel, say: ['是风筝耶！', '从天上飞来的信！', '线的那头是小熊吧！'], snd: 'squirrel' },
        { m: sp.squirrelCatch, say: ['我抓住线啦！', '还有甜甜的草莓！', '祝你幸福——小熊！'], snd: 'squirrel' },
        { m: sp.straw, act: () => { if (sp.straw.scale.x > .5) { say(sp.straw, '草莓甜甜的！'); voice('squirrel'); startHop(sp.straw); chime([1046, 1318]); } } }
      );
      sp.kick = 0; sp.switched = false;
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        const sway = Math.sin(t * 2.4) * .012 * (k > .02 ? 1 : .3);
        sp.kite.position.set(U.lerp(kx0, kx1, k) + sway, U.lerp(ky0, ky1, k) + Math.sin(t * 1.8) * .006, .012);
        sp.kite.rotation.z = Math.sin(t * 1.6) * .1 + Math.sin(t * 3.1) * .04 * (k > .02 ? 1 : .3);
        sp.straw.position.set(sp.kite.position.x + px2u(Fr, fh * .02), sp.kite.position.y - px2u(Fr, fh * .12), .014);
        sp.note.position.set(sp.kite.position.x + px2u(Fr, fh * .21), sp.kite.position.y + px2u(Fr, fh * .04), .02);
        sp.kick = Math.max(0, sp.kick - dt);
        if (sp.kick > 0) sp.kite.rotation.z += Math.sin(t * 16) * .1 * sp.kick;
        if (k > .96 && !sp.switched) {
          sp.switched = true; FXS.flash = Math.max(FXS.flash, .14);
          sp.squirrel.scale.setScalar(.001); sp.squirrelCatch.scale.setScalar(1);
          sp.straw.scale.setScalar(.001); after(sp, .2, () => { sp.straw.scale.setScalar(1); startHop(sp.straw); });
          burstAt(sp.squirrelCatch, { dy: .1, n: 20, speed: .26, size: .028, life: 1, colors: [0xFFE070, 0xFFFFFF, 0xF2C94C] });
          chime([784, 1046, 1318]); after(sp, .4, () => { say(sp.squirrelCatch, '我抓住线啦！'); voice('squirrel'); startHop(sp.squirrelCatch); });
          sp.note.visible = true;
        }
        if (k < .3 && sp.switched) { sp.switched = false; sp.squirrelCatch.scale.setScalar(.001); sp.squirrel.scale.setScalar(1); sp.straw.scale.setScalar(.001); sp.note.visible = false; }
        hop(sp.bear, dt); hop(sp.straw, dt); hop(sp.squirrelCatch, dt);
      };
      sp.onPull = on => { if (on) [0, .25, .5, .75].forEach(d => SFX.noise({ type: 'bandpass', f: 2000, dur: .1, vol: .05, q: .7, delay: d })); };
      hiddenStar(sp, Md, an.branch[0] + mw * .02, an.branch[1] - mh * .02, 44);
    },
    4(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch, mw = Md.cw, mh = Md.ch;
      sp.taps = [];
      sp.cloud = piece(Bk, 'cloudDark', an.cloudHome[0], an.cloudHome[1], mh * .24, { ax: .5, ay: .5, dz: .01 });
      sp.kiteHang = piece(Md, 'kiteHang', an.branchL[0], an.branchL[1], mh * .24, { ax: .5, ay: .02, dz: .012 });
      sp.roofBoats = [[an.roofL, .09], [an.roofR, .085], [an.roofT, .075]].map(([uv, f]) => { const m = piece(Md, 'boat', uv[0], uv[1] - mh * .01, mh * f, { ax: .5, ay: .5, dz: .012 }); return m; });
      sp.squirrel = piece(Fr, 'squirrelSad', fw * .44, fh * .97, fh * .34, { dz: .012 });
      sp.bear = piece(Fr, 'bearSad', fw * .56, fh * .97, fh * .34, { dz: .012 });
      sp.taps.push(
        { m: sp.kiteHang, act: () => { sp.khT = 1.4; SFX.tone({ f: 700, f2: 500, dur: .12, vol: .04, type: 'triangle' }); } },
        ...sp.roofBoats.map(m => ({ m, act: () => startHop(m) })),
        { m: sp.cloud, act: () => { sp.cloudT = 2.2; SFX.noise({ type: 'lowpass', f: 500, dur: .6, vol: .08 }); } },
        { m: sp.squirrel, say: ['哼，是他不对……', '可是，好难过呀。', '纸船也不想漂了。'], snd: 'squirrel' },
        { m: sp.bear, say: ['哼，不理他了……', '其实，有点想他。', '风筝挂着好孤单。'], snd: 'bear' }
      );
      sp.khT = 0; sp.cloudT = 0; sp.cloudHome = sp.cloud.position.clone();
      sp.update = (dt, t) => {
        sp.khT = Math.max(0, sp.khT - dt);
        sp.kiteHang.rotation.z = Math.sin(t * 1.3) * .06 + Math.sin(t * 9) * .07 * sp.khT;
        sp.cloudT = Math.max(0, sp.cloudT - dt);
        sp.cloud.position.x = sp.cloudHome.x + Math.sin(t * .3) * .06 + sp.cloudT * .03;
        sp.cloud.position.y = sp.cloudHome.y + Math.sin(t * .7) * .008;
        sp.squirrel.rotation.z = Math.sin(t * 1.1) * .03;
        sp.bear.rotation.z = Math.sin(t * 1.1 + 2) * .03;
        sp.roofBoats.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.4 + i * 2) * .05; });
      };
      hiddenStar(sp, Bk, Bk.cw * .12, Bk.ch * .5, 44);
    },
    5(sp, A) {
      const [Bk, Md, Fr] = sp.layers, an = A.an, fw = Fr.cw, fh = Fr.ch, mw = Md.cw, mh = Md.ch;
      sp.taps = [];
      sp.fx.push(sunHalo(Bk, an.sun[0], an.sun[1], .07));
      // the flock of kites that has been waiting all book
      sp.flock = [[.22, .2, .22, 'kiteRed'], [.5, .14, .18, 'kite'], [.8, .2, .22, 'kiteGreen'], [.36, .28, .13, 'kite'], [.66, .3, .13, 'kiteRed']].map(([u, v, f, key], i) => {
        const m = piece(Bk, key, Bk.cw * u, Bk.ch * v, Bk.ch * f, { ax: .5, ay: .5, dz: .01 });
        m.userData.ph = i * 1.7; return m;
      });
      sp.flock.forEach(m => { sp.taps.push({ m, act: () => { startHop(m); whoosh(.2); } }); sp.fx.push((dt, t) => hop(m, dt)); });
      sp.flockHome = sp.flock.map(m => m.position.clone());
      sp.squirrel = piece(Fr, 'squirrelSlide', fw * .4, fh * .1, fh * .3, { dz: .016 });
      sp.squirrel.scale.setScalar(.001);
      sp.bear = piece(Fr, 'bearCheer', fw * .9, fh * .96, fh * .4);
      sp.boats = [.56, .66, .76, .86].map((u, i) => { const m = piece(Fr, 'boat', fw * u, fh * (.5 + i * .1), fh * .16, { ax: .5, ay: .5, dz: .014 + i * .002 }); m.userData.i = i; return m; });
      sp.boats.forEach(m => sp.taps.push({ m, act: () => startHop(m) }));
      const heart = addSprite(Fr.R, IM.heart ? new THREE.CanvasTexture(IM.heart) : glowTex, 0xFFFFFF, false, 1);
      const hc = local(Fr, fw * .5, fh * .22);
      heart.position.set(hc.x, hc.y, .02); heart.scale.setScalar(.001); sp.heart = heart;
      sp.sqA = sp.squirrel.position.clone(); sp.sqB = local(Fr, fw * .68, fh * .9);
      let conf = false;
      sp.taps.push(
        { m: sp.bear, say: ['我先看到你的风筝啦！', '我们和好咯！', '再也不要吵架啦！'], snd: 'bear' },
        { m: sp.squirrel, say: ['你的风筝真好看！', '我马上就下来！', '抓稳线——嗖！'], snd: 'squirrel' },
        { m: sp.heart, act: () => { chime([1046, 1318, 1568]); FXS.flash = Math.max(FXS.flash, .12); burstAt(sp.bear, { dy: .16, n: 18, speed: .3, size: .028, life: 1, colors: [0xFFE070, 0xFF9AA8, 0xFFFFFF] }); } }
      );
      sp.update = (dt, t) => {
        const k = U.smooth(sp.p);
        sp.flock.forEach((m, i) => {
          const home = sp.flockHome[i];
          m.position.set(home.x + Math.sin(t * .9 + m.userData.ph) * .02, home.y - k * .1 - Math.sin(t * .6 + m.userData.ph) * .008, .008);
          m.rotation.z = Math.sin(t * 1.4 + m.userData.ph) * .12;
        });
        sp.boats.forEach((m, i) => {
          const kk = U.clamp(k * 1.6 - i * .12, 0, 1), b = m.userData.base;
          m.position.x = b.x + px2u(Fr, fh * .1) * kk;
          m.position.y = b.y + Math.sin(t * 2.4 + i) * .006 - px2u(Fr, fh * .06) * kk;
          m.rotation.z = Math.sin(t * 2 + i) * .07;
          hop(m, dt);
        });
        const sq = U.clamp(k * 1.3 - .1, 0, 1);
        sp.squirrel.visible = sq > .01;
        sp.squirrel.position.set(U.lerp(sp.sqA.x, sp.sqB.x, sq), U.lerp(sp.sqA.y, sp.sqB.y, sq) - Math.sin(sq * Math.PI) * .04, .014);
        sp.squirrel.rotation.z = Math.sin(sq * Math.PI) * -.2;
        sp.squirrel.scale.setScalar(Math.max(.001, .55 + .45 * sq));
        if (sq > .98 && !conf) {
          conf = true; FXS.flash = Math.max(FXS.flash, .2); chime([1046, 1318, 1568, 2093]);
          for (let i = 0; i < 50; i++) { const right = i % 2 === 0; emit(right ? Fr.R : Fr.Lg, (right ? 1 : -1) * Math.random() * Fr.L, Fr.H * (1.02 + Math.random() * .25), .05, { kind: 'confetti', color: [0xD9534A, 0x5B9AA8, 0xF2C94C, 0xF7F0DF, 0x8FB872][i % 5], vx: (Math.random() - .5) * .08, vy: -.05, grav: .1, drag: .6, size: .02, life: 2.6 + Math.random() }); }
          after(sp, .3, () => { say(sp.bear, '我们和好咯！'); voice('bear'); startHop(sp.bear); });
          after(sp, 1.4, () => { say(sp.squirrel, '再也不要吵架啦！'); voice('squirrel'); startHop(sp.squirrel); });
        }
        if (sq < .5) conf = false;
        const hk = conf ? Math.min(1, (sp.heartK = (sp.heartK || 0) + dt / .6)) : Math.max(0, (sp.heartK = (sp.heartK || 0) - dt / .3));
        sp.heart.scale.setScalar(Math.max(.001, U.easeOutBack(hk, 2) * .22));
        sp.heart.position.y = hc.y + Math.sin(t * 1.6) * .008 + hk * .02;
        sp.heart.material.opacity = .95;
        hop(sp.bear, dt); if (sp.squirrel.visible) hop(sp.squirrel, dt);
      };
      sp.onPull = on => { if (on) { whoosh(.6); [0, .2, .4, .6, .8].forEach(d => SFX.noise({ type: 'bandpass', f: 2400, dur: .12, vol: .05, q: .5, delay: d })); } };
      hiddenStar(sp, Bk, Bk.cw * .9, Bk.ch * .48, 44);
    }
  };
  const DETAILS = {};

  /* ---------------- ambience ---------------- */
  function makeBeds() { return [SFX.bed({ type: 'bandpass', f: 3600, q: 6, lfo: 5, lfoDepth: 800 }), SFX.bed({ type: 'bandpass', f: 1200, q: 1.2, lfo: .5, lfoDepth: 400 }), SFX.bed({ f: 500, lfo: .16, lfoDepth: 260 }), null, SFX.bed({ f: 380, lfo: .12, lfoDepth: 200 })]; }
  function bedLevel(i) { return [.02, .045, .035, 0, .04][i]; }

  /* ---------------- auto demo ---------------- */
  async function demoScript(W8, S) {
    if (currentSpread() !== 0) { leaves.forEach(l => l.target = 0); rustle(); await W8(1.8); }
    spreads.forEach(sp => { sp.pT = 0; }); cam.zoom = 1;
    await W8(.8); await goTo(1); await W8(.6);
    let s = S(1);
    poke(s, s.squirrel, 0); await W8(2.4); poke(s, s.bear, 0); await W8(2.2);
    await pull(s, 1, 2.4); await W8(3); poke(s, s.frog); await W8(1.2);
    await goTo(2); await W8(.6);
    s = S(2); poke(s, s.squirrel, 0); await W8(2);
    await pull(s, 1, 2); await W8(3.4); poke(s, s.pinecone); await W8(2.6); poke(s, s.fish); await W8(1.4);
    await goTo(3); await W8(.6);
    s = S(3); poke(s, s.bear, 0); await W8(2);
    await pull(s, 1, 2.2); await W8(3.6); poke(s, s.straw); await W8(1.8);
    await goTo(4); await W8(.6);
    s = S(4); poke(s, s.cloud); await W8(2.6); poke(s, s.squirrel, 1); await W8(2.4); poke(s, s.bear, 1); await W8(2.4); poke(s, s.kiteHang); await W8(1.6);
    await goTo(5); await W8(.6);
    s = S(5); poke(s, s.bear, 0); await W8(2.2);
    await pull(s, 1, 2.6); await W8(5); poke(s, s.heart); await W8(2);
    Toy.toast('全书完 · 两个朋友和好啦', 3200); await W8(2);
  }

  /* ---------------- film script (30 s) ---------------- */
  function filmShots() {
    return [
      K(0, .5, .04, .08, .4, 1.04, 2.3), K(.9, .42, .12, .05, .18, .98, 2.05), K(2, 0, .2, .05, .04, .92, 2.4),
      K(3.6, -.08, .22, .05, .2, 1.02, 2.0), K(5.4, .18, .2, .1, -.2, 1.04, 1.85), K(6.3, 0, .22, .05, -.04, .95, 2.3),
      K(8, .28, .24, 0, -.16, 1.0, 1.85), K(9.8, .24, .22, .05, -.28, 1.04, 1.7), K(10.6, 0, .22, .05, .04, .95, 2.3),
      K(12.4, .18, .2, .1, .12, 1.05, 1.8), K(14.4, .3, .22, 0, -.14, 1.0, 1.85), K(15.3, 0, .22, .05, 0, .95, 2.3),
      K(17, -.2, .24, .05, .16, 1.04, 1.8), K(19.4, -.08, .28, .05, .04, 1.0, 1.95), K(20.3, 0, .22, .05, 0, .95, 2.3),
      K(22.2, .1, .2, .1, -.14, 1.04, 1.8), K(25.6, -.1, .22, .08, .14, 1.0, 1.9), K(28.6, 0, .16, .05, 0, .86, 2.6), K(31, 0, .16, .05, -.04, .82, 2.8)
    ];
  }
  function filmSegs() {
    return [
      { s: 1, a: 1.0, b: 5.8, title: '一座山两个家', sub: '松鼠住在山顶，小熊住在山脚，一条小溪从山顶流到山脚。' },
      { s: 2, a: 6.3, b: 10.3, title: '第一只纸船', sub: '纸船漂呀漂，载着松果和「祝你快乐」，漂到小熊家门口。' },
      { s: 3, a: 10.6, b: 15.0, title: '风筝回礼', sub: '小熊扎了只风筝，载着草莓和「祝你幸福」，飘上山去。' },
      { s: 4, a: 15.3, b: 20.0, title: '吵架了', sub: '风筝挂上了高高的树枝，纸船躺在了屋顶上。' },
      { s: 5, a: 20.3, b: 28.5, title: '和好', sub: '满天的风筝飞起来，满溪的纸船漂呀漂，两个朋友又在一起！' }
    ];
  }
  function filmActs() {
    const S = i => spreads[i - 1], pullTo = (sp, dur) => () => { SFX.tone({ f: 900, dur: .02, vol: .08 }); sp.demoPull = { from: sp.pT, to: 1, t: 0, dur }; };
    const pk = (i, key, line = 0) => () => { const sp = S(i), m = typeof key === 'function' ? key(sp) : sp[key]; poke(sp, m, line); };
    return [
      [.7, () => turn(1)],
      [1.6, pk(1, 'squirrel', 0)], [2.6, () => pullTo(S(1), 1.8)()], [4.2, pk(1, 'frog')],
      [5.8, () => turn(1)],
      [6.6, pk(2, 'squirrel', 0)], [7.4, () => pullTo(S(2), 1.6)()], [9.2, pk(2, 'pinecone')],
      [10.3, () => turn(1)],
      [11.0, pk(3, 'bear', 0)], [11.8, () => pullTo(S(3), 1.8)()], [13.8, pk(3, 'straw')],
      [15.0, () => turn(1)],
      [15.8, pk(4, 'cloud')], [17.4, pk(4, 'squirrel', 1)], [18.8, pk(4, 'kiteHang')],
      [20.0, () => turn(1)],
      [21.0, pk(5, 'bear', 0)], [21.8, () => pullTo(S(5), 2.2)()], [25.4, pk(5, 'heart')]
    ];
  }

  /* ---------------- voiced film hooks ---------------- */
  function speaker(s, role, sp) {
    const map = {
      1: { '松鼠': sp.squirrel, '小熊': sp.bear },
      2: { '松鼠': sp.squirrel, '小熊': sp.bear },
      3: { '松鼠': (sp.squirrelCatch && sp.squirrelCatch.scale.x > .5) ? sp.squirrelCatch : sp.squirrel, '小熊': sp.bear },
      4: { '松鼠': sp.squirrel, '小熊': sp.bear },
      5: { '松鼠': sp.squirrel, '小熊': sp.bear }
    }[s] || {};
    return map[role] || null;
  }
  const FILM_HOOKS = {
    showNote(sp) { if (sp.note) sp.note.visible = true; }
  };
