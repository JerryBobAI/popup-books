/* ===================== 日月潭的一天 · carousel story ===================== */
const BOOK = {
  title: '日月潭的一天', sub: '一本转一圈的纸艺立体书', author: '日月潭的一天 · 旋转木马立体书',
  intro: '跟着小白鹭羽儿，\n绕着日月潭转一圈，\n从晨雾玩到月光。', tagline: '五个小剧场，绕着书脊转一圈 · 点角色听他们说话',
  coverHex: 0x2E5E64, coverCss: '#2E5E64', spineHex: 0x234A50, filmEnd: 45
};
const C = { ink: '#22404A', cream: '#F4EFE0', gold: '#E8B54E', mist: '#A8CDD0', lake: '#5FA89E', peach: '#E89A5E', night: '#3E3E58', foam: '#FBF4E4' };
const VOICES = {
  yuer: { f: 980, type: 'square', lp: 2600, gap: .07, vol: .05 },
  grandpa: { f: 230, type: 'triangle', lp: 950, spread: .18, gap: .18, vol: .055 },
  critter: { f: 720, type: 'sine', lp: 2000, gap: .1, vol: .05 }
};

/* ---------------- painting helpers ---------------- */
// a glow sprite that follows a piece (art fraction u across, v down from top)
function follow(r, m, u, v, size, col, op = .5) { const s = r.glow(0, 0, 0, size, col, op); r.fx.push(() => { const ud = m.userData, ph = ud.ct.c.height / LPX, pw = ud.ct.c.width / LPX; s.position.set(m.position.x + (u - .5) * pw / (r.spread || 1), m.position.y + (1 - v) * ph - ud.ct.pad / LPX, m.position.z + .01); s.visible = m.visible; }); return s; }
const at = (cx, px, a, d) => [cx + Math.cos(a) * d * px, cx + Math.sin(a) * d * px];
const ground = (color, cols, n = 150, kind = 'wave') => ({ color, paint(g, cx, px, a0, a1, rnd) {
  for (let i = 0; i < n; i++) { const a = a0 + rnd() * (a1 - a0), d = .15 + rnd() * .92, [x, y] = at(cx, px, a, d), col = cols[i % cols.length];
    if (kind === 'wave') { g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else if (kind === 'blade') { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y - 12); g.stroke(); }
    else if (kind === 'stone') { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, 16 + rnd() * 10, 10 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); }
  }
} });
const GROUND = {
  lakeMorn: ground('#8FBEB4', ['rgba(255,255,255,.3)', 'rgba(60,110,100,.25)'], 130, 'wave'),
  sand: ground('#C9B896', ['rgba(255,255,255,.2)', 'rgba(120,90,60,.25)'], 110, 'stone'),
  lakeDay: ground('#7FB0A6', ['rgba(255,255,255,.35)', 'rgba(40,90,80,.28)'], 140, 'wave'),
  lakeRain: ground('#6E948E', ['rgba(255,255,255,.22)', 'rgba(30,60,58,.3)'], 130, 'wave'),
  nightGrass: ground('#3A4A5E', ['rgba(150,190,180,.3)', 'rgba(15,25,40,.35)'], 150, 'blade')
};
// a soft fallen-rain ripple that pops on the floor while raining
function rainSparks(r, x, y, z, rate, gain = () => 1) { let acc = 0; r.fx.push(dt => { const g0 = gain(); if (g0 < .2 || !ST.open) return; acc += dt * rate * g0; while (acc > 1) { acc--; const p = r.local(x + (Math.random() - .5) * .3, y, z); emit(scene, p.x, p.y, p.z, { kind: 'glow', vy: -.18, vx: 0, drag: .2, size: .014, life: .5, twinkle: 12, color: 0xBFE4EA }); } }); }
// floating lantern motes (fireflies): rate-driven glow particles that drift upward
function sparks(r, x, y, z, rate, gain = () => 1) { let acc = 0; r.fx.push(dt => { const g0 = gain(); if (g0 < .2 || !ST.open) return; acc += dt * rate * g0; while (acc > 1) { acc--; const p = r.local(x + (Math.random() - .5) * .2, y, z); emit(scene, p.x, p.y, p.z, { kind: 'glow', vy: .05 + Math.random() * .04, vx: (Math.random() - .5) * .03, drag: .5, size: .016 + Math.random() * .012, life: 1.2 + Math.random() * .8, twinkle: 8, color: Math.random() < .5 ? 0xFFD878 : 0xFFE8A8 }); } }); }

/* ---------------- rooms ---------------- */
const ROOMS = [
  { title: '群山环抱', pano: { top: '#E3EEEA', bot: '#A8CDD0', key: 'pano1', frac: .8, seed: 11 }, action: '点芦苇', hintLine: '点点芦苇，叫醒小导游羽儿', dur: 3.2, ground: GROUND.lakeMorn,
    text: ['清晨，日月潭还在薄雾里睡着。', '群山轻轻围着它，像一圈好朋友。', '芦苇丛里蹦出来一只小白鹭。', '「我叫羽儿！今天跟我玩好不好？」'],
    hint: ['点点芦苇，', '认识小导游羽儿。'],
    bed: { f: 500, lfo: .14, lfoDepth: 180, vol: .028 },
    build(r) {
      r.layer(.46, .28, (g, w, h, px) => place(g, 'sign', w * .8, h - 4, .3 * px));
      r.reeds = r.piece('reeds', .2, .66, .3);
      r.fish = r.piece('fish', -.08, .84, .08);
      r.yuer = r.piece('yuerPop', .34, .76, .3, { hidden: true });
      r.taps.push({ m: r.reeds, act: () => act(r.k) }, { m: r.fish, role: '小动物', say: ['啵嘟！'], snd: 'critter', act: rr => { burstAt(rr.fish, { dy: .06, n: 10, speed: .15, size: .02, life: .7, colors: [0xBFE4EA, 0xFFFFFF] }); } }, { m: r.yuer, role: '羽儿' });
      r.update = (dt, t) => { r.reeds.rotation.z = Math.sin(t * 1.3) * .035; r.fish.userData.dy = Math.sin(t * 2.1) * .006; };
    },
    act(r) {
      SFX.noise({ type: 'bandpass', f: 2200, dur: .5, vol: .09, q: .8 }); whoosh(.35);
      after(.35, () => { r.yuer.visible = true; startHop(r.yuer); FXS.flash = .16; starburst(r.yuer, .1, .3); burstAt(r.yuer, { dy: .14, n: 22, speed: .28, size: .026, life: .9, colors: [0xFFFFFF, 0xFFE8B8, 0xBFE4EA] }); });
      after(.9, () => { say(r.yuer, '我叫羽儿！今天跟我玩好不好？'); voice('yuer'); });
    },
    reset(r) { r.yuer.visible = false; }
  },
  { title: '雾散日出', pano: { top: '#EAF2EA', bot: '#B9D4CF', key: 'pano2', frac: .8, seed: 22, glow: 'rgba(255,224,150,.42)' }, action: '拉雾带', hintLine: '拉开晨雾，叫醒太阳', dur: 3.4, ground: GROUND.sand,
    text: ['太阳爬上山头，揉揉眼睛。', '晨雾像被子一样被拉开了。', '湖水一下子变成金色的。', '爷爷撑起竹筏：“出发喽——”'],
    hint: ['拉开雾带，', '湖水变金色啦。'],
    bed: { f: 560, lfo: .16, lfoDepth: 200, vol: .03 },
    build(r) {
      r.fogB = r.piece('fog', -.04, .56, .52, { y: .12 }); r.clipWalls(r.fogB);
      r.puff = r.piece('fogPuff', .3, .6, .14, { y: .2, hidden: true });
      r.fg = r.glow(0, BH + .12, .6, .42, 0xFFD878, 0);
      r.raft = r.piece('raft', .2, .74, .3);
      r.yuer = r.piece('yuerShake', .29, .8, .16);
      r.taps.push({ m: r.fogB, act: () => act(r.k) }, { m: r.raft, role: '爷爷' }, { m: r.yuer, role: '羽儿', say: ['太阳起床啦！'], snd: 'yuer' });
      r.taps.push({ m: r.puff, act: rr => { rr.puffK = 1; } });
      r.puffK = 0;
      r.update = (dt, t) => { r.puffK = Math.max(0, r.puffK - dt * .5); r.puff.rotation.z = Math.sin(t * 1.1) * (.04 + .2 * r.puffK); r.puff.userData.dy = Math.sin(t * 1.6) * .01 + r.puffK * .03; };
    },
    act(r) {
      whoosh(.5); SFX.noise({ type: 'lowpass', f: 900, f2: 300, dur: 1.2, vol: .09 });
      tween(1.5, q => { r.fogB.userData.sx = 1 + q * .5; r.fogB.material.opacity = 1 - q; r.puff.visible = q > .3 && q < .9; r.puff.position.x = -.1 + q * .5; r.fg.material.opacity = q * .5; }, () => { r.fogB.visible = false; r.puff.visible = false; }, U.easeInOutCubic);
      after(1.2, () => { startHop(r.raft); startHop(r.yuer); say(r.raft, '出发喽——'); voice('grandpa'); chime([784, 988, 1175]); });
    },
    reset(r) { r.fogB.visible = true; r.fogB.material.opacity = 1; r.fogB.userData.sx = 1; r.puff.visible = false; r.fg.material.opacity = 0; }
  },
  { title: '光华岛巡游', pano: { top: '#D4ECE6', bot: '#9CC9C2', key: 'pano3', frac: .82, seed: 33 }, action: '点竹筏', hintLine: '点点竹筏，绕光华岛慢慢划一圈', dur: 3.6, ground: GROUND.lakeDay,
    text: ['湖心有一座小小的岛。', '它叫光华岛，像一颗绿纽扣。', '竹筏绕着它，慢慢划一圈。', '水鸟贴着湖面，嗖地飞过去。'],
    hint: ['点点竹筏，', '绕岛巡游喽。'],
    bed: { type: 'bandpass', f: 1400, q: 1.4, lfo: 9, lfoDepth: 500, vol: .028 },
    build(r) {
      r.raft = r.piece('raft', -.26, .78, .28);
      r.yuer = r.piece('yuerRaft', -.31, .84, .15);
      r.bird = r.piece('waterbird', .3, .58, .12, { y: .1, hidden: true });
      r.taps.push({ m: r.raft, role: '爷爷', act: () => act(r.k) }, { m: r.yuer, role: '羽儿', say: ['坐稳喽，出发！'], snd: 'yuer' }, { m: r.bird, role: '小动物' });
      r.update = (dt, t) => { const drift = ST.open ? Math.sin(t * 1.1) * .006 : 0; if (!r.tour) { r.raft.userData.dy = drift; r.yuer.userData.dy = drift; } r.yuer.position.x = r.raft.position.x - .05; };
    },
    act(r) {
      r.tour = true; SFX.noise({ type: 'bandpass', f: 800, dur: .4, vol: .08, q: .7 });
      tween(2.6, q => { const x = U.lerp(-.26, .26, q); r.raft.position.x = x; r.raft.userData.dy = Math.abs(Math.sin(q * Math.PI * 3)) * .01; if (Math.floor(q * 8) !== r._st) { r._st = Math.floor(q * 8); SFX.noise({ type: 'lowpass', f: 500, dur: .06, vol: .07 }); } }, () => { r.tour = false; }, U.easeInOutCubic);
      after(1.2, () => { r.bird.visible = true; tween(1.2, q => { r.bird.position.x = U.lerp(.3, -.3, q); r.bird.userData.dy = .1 + Math.sin(q * Math.PI) * .04; }, () => { r.bird.visible = false; }, x => x); SFX.tone({ f: 900, f2: 1300, dur: .25, vol: .05, type: 'triangle' }); say(r.bird, '啾——'); voice('critter'); });
    },
    reset(r) { r.tour = false; r.raft.position.x = -.26; r.bird.visible = false; r.bird.position.x = .3; }
  },
  { title: '晌午骤雨', pano: { top: '#CFE4E4', bot: '#93A9AC', key: 'pano4', frac: .8, seed: 44 }, action: '点天气盘', hintLine: '点按天气盘，晴了又雨，雨了又晴', dur: 3.6, ground: GROUND.lakeRain,
    text: ['晌午，一朵乌云飘过来了。', '噼里啪啦，下起一阵急雨。', '雨说停就停，乌云溜走啦。', '湖面亮晶晶，像撒了碎银子。'],
    hint: ['点按天气盘，', '雨说停就停。'],
    bed: { f: 640, lfo: .18, lfoDepth: 220, vol: .03 },
    build(r) {
      r.dialS = r.piece('dialSunny', .27, .8, .14);
      r.dialR = r.piece('dialRain', .27, .8, .14, { hidden: true });
      r.yuerR = r.piece('yuerRain', -.2, .78, .3);
      r.yuerS = r.piece('yuerShake', -.2, .78, .3, { hidden: true });
      r.fish = r.piece('fish', .05, .85, .08);
      rainSparks(r, 0, BH + .34, .6, 0, () => r.raining);
      r.taps.push({ m: r.dialS, act: () => act(r.k) }, { m: r.dialR, act: () => act(r.k) }, { m: r.yuerR, role: '羽儿' }, { m: r.yuerS, role: '羽儿' }, { m: r.fish, role: '小动物', say: ['啵嘟！'], snd: 'critter' });
      r.raining = 0;
      r.update = (dt, t) => { r.fish.userData.dy = Math.sin(t * 2.3) * .006; };
    },
    act(r) {
      if (r.raining > .1) return;
      r.dialS.visible = false; r.dialR.visible = true; SFX.noise({ type: 'bandpass', f: 3200, dur: 1.6, vol: .07, q: .5 }); whoosh(.3);
      tween(.6, q => { r.raining = q; });
      after(1.6, () => {
        tween(.8, q => { r.raining = 1 - q; });
        after(.6, () => { r.dialS.visible = true; r.dialR.visible = false; FXS.flash = .18; chime([659, 784, 988]); burstAt(r.dialS, { dy: .1, n: 16, speed: .2, size: .022, life: .8, colors: [0xFFE8B8, 0xFFFFFF] }); });
        after(1, () => { r.yuerR.visible = false; r.yuerS.visible = true; startHop(r.yuerS); say(r.yuerS, '呼——甩干啦！'); voice('yuer'); burstAt(r.yuerS, { dy: .18, n: 20, speed: .3, size: .02, life: .8, colors: [0xBFE4EA, 0xFFFFFF] }); });
      });
    },
    reset(r) { r.raining = 0; r.dialS.visible = true; r.dialR.visible = false; r.yuerR.visible = true; r.yuerS.visible = false; }
  },
  { title: '日月同辉', pano: { top: '#2E2E46', bot: '#41415E', key: 'pano5', frac: .82, stars: 90, seed: 55, glow: 'rgba(240,220,160,.3)' }, action: '点月亮', hintLine: '点墙上的月牙，把它变成圆月', dur: 3.8, ground: GROUND.nightGrass,
    text: ['黄昏把湖水染成橘子色。', '夜里，月亮从山后探出头。', '萤火虫提着小灯笼，飞呀飞。', '「晚安，日月潭。明天见！」'],
    hint: ['点墙上的月牙，', '把它变成圆月。'],
    bed: { f: 380, lfo: .1, lfoDepth: 160, vol: .032 },
    build(r) {
      r.moon = r.piece('moon', -.365, .49, .18, { y: .61, hidden: true });   // 原位盖在左页墙画的月牙上(贴图解析偏 4%,以截图差分实测为准);竖直件贴斜墙必穿墙,z 前移 .12 防切边;贴墙件会被±60°楔形裁掉一半,摘掉裁剪
      r.moon.material.clippingPlanes = null; if (r.moon.customDepthMaterial) r.moon.customDepthMaterial.clippingPlanes = null;
      r.nest = r.piece('nest', .26, .62, .15); r.clipWalls(r.nest);
      r.yuer = r.piece('yuerNight', .26, .68, .2);
      r.ff = r.piece('fireflies', -.08, .68, .3, { y: .1 });
      sparks(r, -.06, BH + .2, .7, 0, () => r.lit);
      r.taps.push({ m: r.moon, act: () => act(r.k) }, { m: r.yuer, role: '羽儿' }, { m: r.nest, act: rr => { burstAt(rr.nest, { dy: .1, n: 12, speed: .18, size: .02, life: .8, colors: [0xFFE8A8, 0xFFFFFF] }); } }, { m: r.ff, act: () => act(r.k) });
      r.lit = 0;
      r.update = (dt, t) => { r.ff.userData.dx = Math.sin(t * .9) * .02; r.ff.userData.dy = Math.sin(t * 1.7) * .012; r.ff.material.opacity = .35 + .3 * r.lit; };
    },
    act(r) {
      r.moon.visible = true; chime([523, 659, 784]);
      tween(1.8, q => { r.moon.userData.s = .5 + .5 * q; }, () => { FXS.flash = .15; starburst(r.moon, .06, .3); }, U.easeInOutCubic);   // 原位从小弹出盖住月牙=月牙变圆
      tween(2.2, q => { r.lit = q; });
      after(1.4, () => { say(r.yuer, '晚安，日月潭。明天见！'); voice('yuer'); startHop(r.yuer); });
    },
    reset(r) { r.moon.visible = false; r.moon.userData.s = 1; r.lit = 0; }
  }
];

/* ---------------- film: a tour ---------------- */
function filmTimeline(A) {
  const V = A.VIEW, view = (az = 0, d = 0, ty = 0) => [V.tx, V.ty + ty, V.tz, V.az + az, V.el, V.dist + d];
  const acts = [], shots = [], K = (t, v) => shots.push(A.K(t, ...v));
  K(0, [.44, .55, .2, .34, .12, 2.3]); K(1.25, [.44, .54, .2, .2, .15, 2.42]);
  acts.push([1.1, () => A.press('act')], [1.2, () => A.openBook()]);
  K(2.6, [.1, .45, .2, .1, .3, 3.2]); K(4.05, view(.03));
  let T = 4.2, end = 0;
  const firstTap = [r => r.reeds, r => r.fogB, r => r.raft, r => r.dialS, r => r.moon];
  for (let k = 0; k < A.N; k++) {
    const d = ROOMS[k].dur;
    acts.push([T + .6, () => A.poke(k, firstTap[k](A.rooms[k]), 0)], [T + 1.9, () => A.press('act')], [T + 2.0, () => A.act(k)]);
    const nx = T + 2.0 + d + .4;
    K(T + 1.8, view(-.04, -.04)); K(T + 2.0 + d * .55, view(.05, -.18, -.02)); K(nx - .15, view(-.02, -.02));
    if (k < A.N - 1) { acts.push([nx, () => A.press('next')], [nx + .05, () => A.goTo(k + 1)]); K(nx + .75, view(.04, .12)); T = nx + 1.45; }
    else end = nx;
  }
  acts.push([end, () => A.spin(.32)]);
  K(end + 1.6, [0, .36, .05, .28, .42, 3.4]); K(end + 6, [0, .36, .05, -.12, .48, 3.7]);
  return { acts, shots, end };
}
function speaker(k, role, r) {
  const vis = (...ms) => ms.find(m => m && m.visible) || null;
  const map = {
    0: { '羽儿': vis(r.yuer), '小动物': r.fish },
    1: { '爷爷': r.raft, '羽儿': vis(r.yuer) },
    2: { '爷爷': r.raft, '羽儿': vis(r.yuer), '小动物': vis(r.bird) },
    3: { '羽儿': vis(r.yuerS, r.yuerR), '小动物': r.fish },
    4: { '羽儿': vis(r.yuer), '爷爷': r.raft, '小动物': r.ff }
  }[k] || {};
  return map[role] || null;
}
// film/plan.json (injected as FILM_PLAN): voiced timeline made by the planner from the dub clips
function planTimeline(A) {
  const P = window.FILM_PLAN, acts = [], shots = P.shots.map(v => A.K(...v));
  for (const a of P.acts) acts.push([a.t, () => {
    if (a.do === 'open') A.openBook(); else if (a.do === 'goto') A.goTo(a.k); else if (a.do === 'act') A.act(a.k); else if (a.do === 'spin') A.spin(a.v); else if (a.do === 'press') A.press(a.id);
    else if (a.do === 'say') { const r = A.rooms[a.k], m = speaker(a.k, a.role, r); if (m) { startHop(m); A.say(m, a.text, a.life); } else A.sub(a.text, a.life); }
  }]);
  return { acts, shots };
}
function filmActs(A) { return window.FILM_PLAN ? planTimeline(A).acts : filmTimeline(A).acts; }
function filmShots(A) { return window.FILM_PLAN ? planTimeline(A).shots : filmTimeline(A).shots; }
