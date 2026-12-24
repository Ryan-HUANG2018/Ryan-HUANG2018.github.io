/* 周末菜单：点菜以后小人去灶台做，再端到野餐垫上。三道菜的模型都由代码生成。
   菜名、说明和照片在 index.html 的 site-content 里（type: "menu"），每道菜的 dish 对应下面 DISH 里的模型。 */
window.COOK = (() => {
  const Z = 2.15, SLOT = { skewers: -0.95, noodles: 0.5, oyster: 1.95 }, STOVE = [-2.75, -3.7], R = Math.random, r2 = (a, b) => a + R() * (b - a);
  let C, T, L, puffs = [], job = null, carry = null, busy = false, smoke = 0, src = [0, 0, 0];
  const served = {};
  const items = () => ((window.SITE.modules || []).find(m => m.type === "menu") || { data: {} }).data.items || [];

  /* ---------- 三道菜 ---------- */
  const plate = () => L.lathe(L.soft([[0, 0.02], [0.3, 0.02], [0.42, 0.05], [0.56, 0.1], [0.58, 0.115], [0.55, 0.115], [0.4, 0.065], [0, 0.045]]), L.paint("#FAF8F3", 0.25), 48);
  const strip = (pts, r, m) => { const q = L.tube(pts, r, m, false, 14); return q; };
  const DISH = {
    // 小圆炉上的一圈羊肉串
    skewers() {
      const g = L.grp(), blk = L.std({ color: "#26272A", roughness: 0.45, metalness: 0.4 }), st = L.metal("#C9CCD0", 0.3);
      g.add(L.lathe(L.soft([[0, 0.02], [0.36, 0.02], [0.46, 0.12], [0.52, 0.3], [0.5, 0.31], [0.4, 0.14], [0, 0.08]]), blk, 40), L.at(L.mesh(new T.TorusGeometry(0.53, 0.035, 10, 48), st), 0, 0.32, 0, Math.PI / 2, 0, 0));
      g.add(L.at(L.mesh(new T.CircleGeometry(0.47, 36), new T.MeshBasicMaterial({ color: "#B8341A" }), false, false), 0, 0.2, 0, -Math.PI / 2, 0, 0));
      for (let i = -5; i <= 5; i++) { const w = Math.sqrt(0.5 * 0.5 - (i * 0.09) ** 2) * 2; g.add(L.at(L.cyl(0.011, 0.011, w, st, 6), i * 0.09, 0.325, 0, Math.PI / 2, 0, 0)); }
      const meat = ["#7A3B22", "#8E4A2A", "#66301D", "#9A5631"].map(c => L.std({ color: c, roughness: 0.55, bumpMap: L.noise(), bumpScale: 0.02 }));
      for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.125, k = L.grp(L.at(L.cyl(0.009, 0.009, 1.32, st, 6), 0, 0, 0.1, Math.PI / 2, 0, 0)); for (let j = 0; j < 5; j++) k.add(L.at(L.rb(r2(0.09, 0.115), r2(0.08, 0.1), r2(0.11, 0.135), meat[(i + j * 3) % 4], 0.03, 3), 0, 0, (j - 2) * 0.135 * (1 - Math.abs(i - 3) * 0.06), r2(-0.2, 0.2), r2(-0.2, 0.2), r2(-0.5, 0.5))); g.add(L.at(k, x, 0.385, 0, 0, r2(-0.05, 0.05), 0)); }
      return g;
    },
    // 炒粉丝：虾仁、鸡蛋、胡萝卜丝
    noodles() {
      const g = L.grp(plate()), nd = [["#C98F3C", 0.4], ["#B87E30", 0.4], ["#D6A24E", 0.35]].map(([c, r]) => L.std({ color: c, roughness: r })), h = d => 0.08 + 0.2 * Math.max(0, 1 - (d / 0.42) ** 2);
      for (let i = 0; i < 74; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 0.3, cx = Math.cos(a) * d, cz = Math.sin(a) * d, s = r2(0.07, 0.15), p = R() * 6.283; g.add(strip([0, 1, 2, 3, 4].map(k => { const x = cx + Math.cos(p + k * 1.3) * s, z = cz + Math.sin(p + k * 1.3) * s; return [x, h(Math.hypot(x, z)) + r2(0, 0.045), z]; }), 0.011, nd[i % 3])); }
      const car = L.paint("#E0651A", 0.45), egg = L.paint("#F0B93A", 0.6), sc = L.paint("#6C9A3E", 0.55), shr = L.paint("#F39A73", 0.4);
      for (let i = 0; i < 20; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 0.36, x = Math.cos(a) * d, z = Math.sin(a) * d, y = h(d) + 0.045; g.add(L.at(i % 2 ? L.rb(0.022, 0.02, r2(0.1, 0.17), car, 0.006, 2) : L.rb(r2(0.06, 0.1), 0.03, r2(0.05, 0.09), i % 4 ? egg : sc, 0.012, 2), x, y, z, r2(-0.4, 0.4), R() * 6.283, r2(-0.4, 0.4))); }
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, d = 0.12 + (i % 3) * 0.08, q = L.mesh(new T.TorusGeometry(0.052, 0.026, 8, 16, 4.1), shr); g.add(L.at(q, Math.cos(a) * d, h(d) + 0.06, Math.sin(a) * d, -Math.PI / 2 + r2(-0.4, 0.4), 0, R() * 6.283)); }
      return g;
    },
    // 海蛎煎：一整块，边上焦黄，里面有海蛎和青蒜
    oyster() {
      const g = L.grp(plate()), tex = L.cv(256, 256, (x, w, h) => { x.fillStyle = "#B97F2A"; x.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { const a = R() * w, b = R() * h, s = r2(5, 26), q = x.createRadialGradient(a, b, 0, a, b, s); q.addColorStop(0, ["rgba(140,74,22,.42)", "rgba(250,214,120,.55)", "rgba(196,176,128,.5)", "rgba(98,122,48,.4)"][i % 4]); q.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = q; x.fillRect(a - s, b - s, s * 2, s * 2); } });
      const s = new T.Shape(), n = 26; const pts = [...Array(n)].map((_, i) => { const a = (i / n) * 6.283, d = 0.4 + Math.sin(i * 2.3) * 0.022 + r2(-0.015, 0.015); return new T.Vector2(Math.cos(a) * d, Math.sin(a) * d); }); s.setFromPoints(new T.SplineCurve([...pts, pts[0]]).getPoints(90).slice(0, -1));
      const geo = new T.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + 0.5, uv.getY(i) + 0.5);
      g.add(L.at(L.mesh(geo, L.std({ map: tex, bumpMap: tex, bumpScale: 0.03, roughness: 0.42 })), 0, 0.085, 0, -Math.PI / 2, 0, 0));
      const oy = ["#8C8A80", "#A7A294", "#77756C"].map(c => L.std({ color: c, roughness: 0.22 })), gr = [L.paint("#5E8F35", 0.5), L.paint("#88B24A", 0.5)];
      for (let i = 0; i < 13; i++) { const a = i * 2.4, d = 0.09 + 0.27 * Math.sqrt((i % 7) / 7), o = L.sph(0.052, oy[i % 3], 14); o.scale.set(1.25, 0.55, 0.85); g.add(L.at(o, Math.cos(a) * d, 0.155, Math.sin(a) * d, r2(-0.2, 0.2), R() * 6.283, 0)); }
      for (let i = 0; i < 30; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 0.37; g.add(L.at(L.rb(0.022, 0.016, r2(0.03, 0.07), gr[i % 2], 0.005, 2), Math.cos(a) * d, 0.152, Math.sin(a) * d, 0, R() * 6.283, 0)); }
      return g;
    }
  };

  function init(c) {
    C = c; T = c.T; L = window.YARD.lib;
    const tex = L.cv(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    for (let i = 0; i < 12; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); s.userData.k = i / 12; c.root.add(s); puffs.push(s); }
    const m = (location.search.match(/[?&]order=(\w+)/) || [])[1]; if (m && DISH[m]) { const u = new URL(location.href); u.searchParams.delete("order"); history.replaceState(null, "", u); setTimeout(() => order(m), 1800); }
  }
  const canCook = () => !!C && !document.body.classList.contains("study");
  const item = id => items().find(i => i.dish === id) || {};

  function order(id) {
    if (!canCook() || !DISH[id]) return false; if (busy) { C.say("别急，一道一道来。", 2000); return false; }
    busy = true; C.say("好嘞，马上做！", 1800);
    C.walk(STOVE[0], STOVE[1], () => { job = { id, t: 0, n: 0 }; src = [-2.85, 2.55, -4.9]; }, Math.PI); return true;
  }
  function pickUp(id) {
    const d = DISH[id](), u = C.av.userData, p = new T.Vector3(); u.arms[0].getWorldPosition(p); C.av.worldToLocal(p); const g = L.grp(d); g.scale.setScalar(1 / C.av.scale.x); g.position.set(0, p.y - 0.17, 0.66); C.av.add(g); carry = { id, g };
    C.walk(SLOT[id], Z - 1.05, () => putDown(), 0);
  }
  function putDown() {
    const { id, g } = carry; carry = null; C.av.remove(g); const x = SLOT[id], old = served[id]; if (old) C.root.remove(old); g.scale.setScalar(1.15); g.position.set(x, 0.05, Z); g.rotation.y = id === "skewers" ? 0.25 : 0; const sh = L.contact(1.5, 1.5, 0.4); sh.material = sh.material.clone(); sh.material.polygonOffset = false; sh.position.y = 0.012; g.add(sh); C.root.add(g); served[id] = g;
    if (!old) { C.solid(x - 0.4, x + 0.4, Z - 0.35, Z + 0.4, 0.2); C.hit("dish_" + id, x, 0.35, Z, 1.25, 0.8, 1.25, () => { const it = item(id); if (it.photo) C.lightbox(it.photo, it.t + (it.when ? " · " + it.when : "")); }); }
    busy = false; const all = Object.keys(DISH).every(k => served[k]); C.say(all ? "菜齐了，开饭！" : old ? "再来一份！" : "上菜！点一下看照片。", 3200);
  }
  const LINES = { skewers: ["先串肉。", "撒点孜然。"], noodles: ["先泡粉丝。", "大火快炒。"], oyster: ["下海蛎。", "等它煎到焦黄。"] };
  /* 每帧调用；在小人的走路动作之后，覆盖手臂姿势；返回 true 表示朝向由这里控制 */
  function step(dt, t) {
    const u = C.av.userData;
    const own = !!job;
    if (job) { const a = Math.PI - C.av.rotation.y; C.av.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 11); job.t += dt; smoke = Math.min(1, smoke + dt * 2); u.arms[0].rotation.x = -0.95 + Math.sin(t * 7) * 0.1; u.arms[1].rotation.x = -1.05 + Math.cos(t * 7) * 0.22; u.arms[0].rotation.z = -0.1; u.arms[1].rotation.z = 0.1 + Math.sin(t * 7) * 0.22; if (job.n < 2 && job.t > job.n * 2 + 0.2) C.say(LINES[job.id][job.n++], 1700); if (job.t > 4.2) { const id = job.id; job = null; pickUp(id); } } else smoke = Math.max(0, smoke - dt);
    if (carry) { u.arms.forEach((a, i) => { a.rotation.x = -1.3; a.rotation.z = i ? -0.12 : 0.12; }); }
    // 灶台上的热气；烤炉上桌后也留一点烟
    const gk = served.skewers;
    puffs.forEach((s, i) => { const onGrill = i % 4 === 3 && gk, p = onGrill ? [gk.position.x, 0.5, Z] : src, k = onGrill ? 0.4 : smoke; const q = (t * 0.45 + s.userData.k) % 1; s.visible = k > 0.01; s.position.set(p[0] + Math.sin(q * 6 + i) * 0.14, p[1] + q * 1.5, p[2]); s.scale.setScalar(0.25 + q * 0.7); s.material.opacity = k * 0.6 * Math.sin(q * Math.PI); });
    return own;
  }
  return { init, order, step, canCook, get busy() { return busy; }, _dbg: { DISH, served } };
})();
