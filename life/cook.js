/* 周末菜单：点菜以后小人去灶台做，再端到餐桌上。六道菜的模型都由代码生成。
   菜名、说明和照片在 index.html 的 site-content 里（type: "menu"），每道菜的 dish 对应下面 DISH 里的模型。 */
window.COOK = (() => {
  const STOVE = [-2.75, -3.7], R = Math.random, r2 = (a, b) => a + R() * (b - a);
  let tb = null; // 餐桌：yard.js 的 dining 给出上菜位置
  let C, T, L, puffs = [], job = null, carry = null, busy = false, smoke = 0, src = [0, 0, 0];
  const served = {};
  const items = () => ((window.SITE.modules || []).find(m => m.type === "menu") || { data: {} }).data.items || [];

  /* ---------- 六道菜 ---------- */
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
    },
    // 清蒸 barramundi：长盘、豉油，葱姜铺在鱼身上
    fish() {
      const g = L.grp(), pl = plate(); pl.scale.set(1.16, 1, 0.8); const soy = L.at(L.mesh(new T.CircleGeometry(0.44, 40), L.std({ color: "#4A230E", roughness: 0.08 }, 1.6), false), 0, 0.07, 0, -Math.PI / 2, 0, 0); soy.scale.set(1.12, 0.72, 1); g.add(pl, soy);
      const tex = L.cv(512, 256, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#2F3735"); q.addColorStop(0.22, "#5D655F"); q.addColorStop(0.5, "#9A9C90"); q.addColorStop(0.78, "#C4BFAE"); q.addColorStop(1, "#D3C9B4"); x.fillStyle = q; x.fillRect(0, 0, w, h); x.lineWidth = 1; for (let j = 0; j < 26; j++) for (let i = 0; i < 44; i++) { x.strokeStyle = j < 11 ? "rgba(40,46,44,.5)" : "rgba(84,80,68,.45)"; x.beginPath(); x.arc(i * 9 + (j % 2) * 4.5, j * 10, 5.6, -1.3, 1.3); x.stroke(); } });
      // 头尖、背在眼后隆起的鱼形：u 从尾到嘴，up / lo 是背和腹的高度
      const K = [[0, 0.052, 0.052], [0.12, 0.068, 0.068], [0.32, 0.145, 0.13], [0.52, 0.19, 0.165], [0.66, 0.185, 0.165], [0.78, 0.125, 0.14], [0.9, 0.06, 0.1], [0.98, 0.025, 0.055], [1, 0.004, 0.006]], len = 0.88;
      const at = u => { let i = 1; while (i < K.length - 1 && K[i][0] < u) i++; const a = K[i - 1], b = K[i]; let k = (u - a[0]) / (b[0] - a[0]); k = k * k * (3 - 2 * k); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
      const P = [], U = [], I = [], N = 56, M = 28; for (let i = 0; i <= N; i++) { const u = i / N, [up, lo] = at(u), th = 0.105 * Math.sqrt(Math.min(1, (up + lo) / 0.34)) * (u > 0.97 ? (1 - u) / 0.03 : 1); for (let j = 0; j <= M; j++) { const a = (j / M) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.push((u - 0.5) * len, 0.15 + s * th, c > 0 ? -c * up : -c * lo); U.push(u, (1 + c) / 2); if (i && j < M) { const q = (i - 1) * (M + 1) + j; I.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } } }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(P, 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals(); const f = L.grp(L.mesh(geo, L.std({ map: tex, roughness: 0.3, side: T.DoubleSide }, 1.3)));
      const fin = L.std({ color: "#6E6F64", roughness: 0.45, side: T.DoubleSide }), ray = L.std({ color: "#3E423D", roughness: 0.6 }), y = 0.15;
      const fan = (cx, cz, r, a0, a1, n, w) => { const p = [[cx, cz]]; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * r * (w ? w(i / n) : 1), cz + Math.sin(a) * r * (w ? w(i / n) : 1)]); } const m = L.poly(p, 0.014, fin, 0.004); m.rotation.x = Math.PI / 2; m.position.y = y; f.add(m); for (let i = 1; i < n; i += 2) { const q = p[i + 1]; f.add(L.tube([[cx, y + 0.01, cz], [q[0], y + 0.01, q[1]]], 0.0035, ray, false, 4)); } };
      fan(-0.445, 0, 0.19, Math.PI - 0.72, Math.PI + 0.72, 14, k => 0.88 + 0.12 * Math.sin(k * Math.PI)); fan(0.0, -0.13, 0.15, -2.5, -0.95, 12, k => (Math.round(k * 12) % 2 ? 0.86 : 1.05)); fan(-0.2, -0.09, 0.11, -2.7, -1.2, 8); fan(-0.2, 0.09, 0.11, 1.3, 2.7, 8); fan(0.1, 0.13, 0.12, 1.2, 2.5, 8);
      f.add(L.at(L.sph(0.03, L.std({ color: "#E8E6DC", roughness: 0.2 }), 18), 0.32, 0.205, -0.022), L.at(L.sph(0.017, L.std({ color: "#25262A", roughness: 0.1 }), 14), 0.322, 0.225, -0.022), L.tube([[0.235, 0.232, -0.1], [0.205, 0.24, -0.02], [0.225, 0.225, 0.08]], 0.006, ray, false, 14), L.tube([[0.43, 0.158, 0.012], [0.38, 0.182, 0.028], [0.34, 0.19, 0.045]], 0.005, ray, false, 10));
      const gin = L.paint("#EBC76A", 0.5), sca = [L.paint("#4F9A35", 0.45), L.paint("#8CC152", 0.45), L.paint("#E6EDC8", 0.45)], top = (x, z) => { const [a, b] = at(x / len + 0.5), q = z < 0 ? -z / a : z / b; return 0.15 + 0.105 * Math.sqrt(Math.max(0, 1 - q * q)); };
      for (let i = 0; i < 60; i++) { const x = r2(-0.26, 0.17), z = r2(-0.1, 0.1), w = R() * 6.283, l = r2(0.05, 0.1), h = top(x, z) + 0.012 + R() * 0.03, bow = r2(0.005, 0.03); f.add(L.tube([[x - Math.cos(w) * l, h - 0.004, z - Math.sin(w) * l], [x, h + bow, z], [x + Math.cos(w) * l, h - 0.004, z + Math.sin(w) * l]], 0.007, i % 4 ? sca[i % 3] : gin, false, 8)); }
      for (let i = 0; i < 12; i++) { const a = R() * 6.283, d = r2(0.86, 1); f.add(L.at(L.rb(0.03, 0.012, 0.02, sca[i % 2], 0.005, 2), Math.cos(a) * 0.46 * d, 0.08, Math.sin(a) * 0.3 * d, 0, R() * 6, 0)); }
      f.rotation.y = 0.1; g.add(f); g.scale.setScalar(1.05); return g;
    },
    // 玉米排骨汤：砂锅
    soup() {
      const g = L.grp(), cl = L.std({ color: "#6B4630", roughness: 0.5, bumpMap: L.noise(), bumpScale: 0.015 }), rim = L.std({ color: "#E9DCC3", roughness: 0.3 });
      g.add(L.lathe(L.soft([[0, 0.02], [0.34, 0.02], [0.47, 0.12], [0.53, 0.3], [0.54, 0.4]]), cl, 56), L.lathe([[0.54, 0.4], [0.535, 0.42], [0.5, 0.42], [0.485, 0.3], [0.4, 0.1]], rim, 56)); [-1, 1].forEach(s => g.add(L.tube([[s * 0.52, 0.33, -0.12], [s * 0.64, 0.36, -0.09], [s * 0.67, 0.365, 0], [s * 0.64, 0.36, 0.09], [s * 0.52, 0.33, 0.12]], 0.032, cl, false, 20)));
      const br = L.cv(256, 256, (x, w, h) => { x.fillStyle = "#C2933A"; x.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const a = R() * w, b = R() * h, s = r2(3, 12); x.fillStyle = "rgba(240,200,96,.5)"; x.strokeStyle = "rgba(150,100,30,.45)"; x.beginPath(); x.arc(a, b, s, 0, 6.3); x.fill(); x.stroke(); } }); g.add(L.at(L.mesh(new T.CircleGeometry(0.496, 48), L.std({ map: br, roughness: 0.06 }, 1.5), false), 0, 0.345, 0, -Math.PI / 2, 0, 0));
      const kt = L.cv(256, 128, (x, w, h) => { x.fillStyle = "#D79A1E"; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) { const q = x.createRadialGradient(i * 16 + 7, j * 21 + 9, 1, i * 16 + 8, j * 21 + 10, 11); q.addColorStop(0, "#FFE680"); q.addColorStop(0.7, "#F5BE35"); q.addColorStop(1, "rgba(200,130,20,0)"); x.fillStyle = q; x.fillRect(i * 16, j * 21, 16, 21); } }), kn = L.std({ map: kt, bumpMap: kt, bumpScale: 0.03, roughness: 0.32 }), en = L.std({ map: L.cv(128, 128, (x, w) => { x.fillStyle = "#F3C23C"; x.fillRect(0, 0, w, w); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; x.fillStyle = "#FFDE70"; x.beginPath(); x.ellipse(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50, 13, 8, a, 0, 6.3); x.fill(); } x.fillStyle = "#F4E8C4"; x.beginPath(); x.arc(64, 64, 33, 0, 6.3); x.fill(); x.fillStyle = "#E3D09C"; x.beginPath(); x.arc(64, 64, 15, 0, 6.3); x.fill(); }), roughness: 0.4 });
      const corn = (x, z, rx, ry, rz, y = 0.385) => { const c = L.mesh(new T.CylinderGeometry(0.118, 0.118, 0.17, 36), [kn, en, en]); g.add(L.at(c, x, y, z, rx, ry, rz)); }; corn(-0.22, 0.2, 0.25, 0, 0.2); corn(0.1, 0.3, 1.35, 0.5, 0.2); corn(0.3, 0.02, -0.2, 0.6, -0.25); corn(-0.32, -0.12, 1.3, -0.7, 0.3); corn(0.08, -0.3, 0.2, 0.2, 0.3);
      const mt = ["#8E5C42", "#9C694E", "#7C4C36"].map(c => L.std({ color: c, roughness: 0.5, bumpMap: L.noise(), bumpScale: 0.03 })), bn = L.std({ color: "#EFE4CD", roughness: 0.45 });
      [[-0.02, 0.02, 0.3], [0.2, -0.17, 1.2], [-0.13, -0.17, -0.5], [0.24, 0.2, -0.8], [-0.06, 0.18, 1.9]].forEach(([x, z, r], i) => { const k = L.grp(L.at(L.rb(0.3, 0.1, 0.13, mt[i % 3], 0.05, 4), 0, 0, 0), L.at(L.rb(0.2, 0.06, 0.12, mt[(i + 1) % 3], 0.03, 3), 0.02, 0.05, 0.01, 0, 0.2, 0), L.at(L.cyl(0.03, 0.034, 0.39, bn, 14), 0, -0.005, 0, 0, 0, Math.PI / 2)); [-1, 1].forEach(s => k.add(L.at(L.ell(0.036, bn, 0.6, 1, 1.05, 12), s * 0.195, -0.005, 0))); g.add(L.at(k, x, 0.405 + (i % 2) * 0.02, z, r2(-0.15, 0.15), r, r2(-0.12, 0.12))); });
      const sc = [L.paint("#4F9A35", 0.45), L.paint("#93C75A", 0.45)]; for (let i = 0; i < 26; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 0.44, q = L.mesh(new T.TorusGeometry(0.016, 0.006, 6, 12), sc[i % 2]); g.add(L.at(q, Math.cos(a) * d, 0.355, Math.sin(a) * d, Math.PI / 2 + r2(-0.2, 0.2), 0, 0)); }
      return g;
    },
    // 烤鸡翅：一盘鸡中翅，皮烤得焦黄
    wings() {
      const g = L.grp(plate()), sk = [0, 1, 2].map(k => { const t = L.cv(256, 128, (x, w, h) => { x.fillStyle = ["#B4642A", "#A65522", "#C27634"][k]; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const a = R() * w, b = R() * h, s = r2(4, 24), q = x.createRadialGradient(a, b, 0, a, b, s); q.addColorStop(0, ["rgba(88,34,10,.5)", "rgba(232,156,70,.5)", "rgba(120,52,18,.4)"][i % 3]); q.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = q; x.fillRect(a - s, b - s, s * 2, s * 2); } [0, w].forEach(e => { const q = x.createLinearGradient(e, 0, e ? w - 40 : 40, 0); q.addColorStop(0, "rgba(40,14,6,.75)"); q.addColorStop(1, "rgba(40,14,6,0)"); x.fillStyle = q; x.fillRect(0, 0, w, h); }); for (let i = 0; i < 500; i++) { x.fillStyle = R() > 0.5 ? "rgba(70,26,8,.35)" : "rgba(250,190,110,.3)"; x.fillRect(R() * w, R() * h, 2, 2); } }); return L.std({ map: t, bumpMap: t, bumpScale: 0.025, roughness: 0.3 }, 1.25); });
      // 中翅：两根骨头之间有一道浅沟，一头略宽
      const wing = m => { const P = [], U = [], I = [], N = 26, M = 24, bend = r2(0.02, 0.05), w0 = r2(0.95, 1.1); for (let i = 0; i <= N; i++) { const u = i / N, e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), 3.2)), 0.5), w = (0.088 + 0.022 * u) * e * w0, h = 0.056 * e; for (let j = 0; j <= M; j++) { const a = (j / M) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), gr = s > 0 ? 1 - 0.26 * Math.exp(-((c * 3.2) ** 2)) * e : 1, wob = 1 + 0.05 * Math.sin(u * 17 + j * 1.9); P.push((u - 0.5) * 0.36, s * h * gr * wob, c * w * wob + bend * Math.sin(u * Math.PI)); U.push(u, j / M); if (i && j < M) { const q = (i - 1) * (M + 1) + j; I.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } } } const b = new T.BufferGeometry(); b.setAttribute("position", new T.Float32BufferAttribute(P, 3)); b.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); b.setIndex(I); b.computeVertexNormals(); m.side = T.DoubleSide; return L.mesh(b, m); };
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; g.add(L.at(wing(sk[i % 3]), Math.cos(a) * 0.29, 0.135, Math.sin(a) * 0.29, 0.1, -a + r2(-0.25, 0.25), 0.14)); }
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4; g.add(L.at(wing(sk[(i + 1) % 3]), Math.cos(a) * 0.15, 0.225, Math.sin(a) * 0.15, r2(-0.15, 0.15), -a + r2(-0.6, 0.6), 0.16)); } g.add(L.at(wing(sk[0]), 0.01, 0.3, 0.01, 0.05, 0.6, 0.05));
      const ses = L.paint("#F2E3BD", 0.5); for (let i = 0; i < 40; i++) { const a = R() * 6.283, d = r2(0.43, 0.53); if (i % 5 === 0) g.add(L.at(L.ell(0.009, ses, 1.5, 0.6, 1, 6), Math.cos(a) * d, 0.1, Math.sin(a) * d, 0, R() * 6, 0)); }
      return g;
    }
  };
  // 每道菜在桌上的位置：[列, 行]，后排放高的
  const SEAT = { skewers: [0, 0], soup: [1, 0], wings: [2, 0], noodles: [0, 1], fish: [1, 1], oyster: [2, 1] };

  function init(c) {
    C = c; T = c.T; L = window.YARD.lib;
    const q = c.props.find(e => e.p.kind === "dining"); if (q) { const v = q.o.userData.serve; tb = { y: v.y, x: v.x.map(x => q.p.x + x), z: v.z.map(z => q.p.z + z), stand: q.p.z - v.back - 0.42 }; C.hit("dine", q.p.x, 0.8, q.p.z, 4, 1.6, 2.2, () => C.say(Object.keys(served).length ? "坐下一起吃吧。" : "还没上菜，去灶台点一道。", 2400)); }
    const tex = L.cv(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    for (let i = 0; i < 12; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); s.userData.k = i / 12; c.root.add(s); puffs.push(s); }
    const m = (location.search.match(/[?&]order=(\w+)/) || [])[1]; if (m && DISH[m]) { const u = new URL(location.href); u.searchParams.delete("order"); history.replaceState(null, "", u); setTimeout(() => order(m), 1800); }
  }
  const canCook = () => !!tb && !document.body.classList.contains("study");
  const slot = id => [tb.x[SEAT[id][0]], tb.z[SEAT[id][1]]];
  const item = id => items().find(i => i.dish === id) || {};

  function order(id) {
    if (!canCook() || !DISH[id]) return false; if (busy) { C.say("别急，一道一道来。", 2000); return false; }
    busy = true; C.say("好嘞，马上做！", 1800);
    C.walk(STOVE[0], STOVE[1], () => { job = { id, t: 0, n: 0 }; src = [-2.85, 2.55, -4.9]; }, Math.PI); return true;
  }
  function pickUp(id) {
    const d = DISH[id](), u = C.av.userData, p = new T.Vector3(); u.arms[0].getWorldPosition(p); C.av.worldToLocal(p); const g = L.grp(d); g.scale.setScalar(1 / C.av.scale.x); g.position.set(0, p.y - 0.17, 0.66); C.av.add(g); carry = { id, g };
    C.walk(slot(id)[0], tb.stand, () => putDown(), 0);
  }
  function putDown() {
    const { id, g } = carry; carry = null; C.av.remove(g); const [x, z] = slot(id), old = served[id]; if (old) C.root.remove(old); g.scale.setScalar(0.76); g.position.set(x, tb.y, z); g.rotation.y = id === "skewers" ? 0.25 : 0; const sh = L.contact(1.5, 1.5, 0.4); sh.material = sh.material.clone(); sh.material.polygonOffset = false; sh.position.y = 0.012; g.add(sh); C.root.add(g); served[id] = g;
    if (!old) { C.hit("dish_" + id, x, tb.y + 0.2, z, 0.92, 0.5, 0.94, () => { const it = item(id); if (it.photo) C.lightbox(it.photo, it.t + (it.when ? " · " + it.when : "")); }); }
    busy = false; const all = Object.keys(DISH).every(k => served[k]); C.say(all ? "菜齐了，开饭！" : old ? "再来一份！" : "上菜！点一下看照片。", 3200);
  }
  const LINES = { skewers: ["先串肉。", "撒点孜然。"], noodles: ["先泡粉丝。", "大火快炒。"], oyster: ["下海蛎。", "等它煎到焦黄。"], fish: ["葱姜铺好。", "水开了，上锅蒸。"], soup: ["排骨先焯水。", "小火慢慢炖。"], wings: ["先腌入味。", "烤到两面焦香。"] };
  /* 每帧调用；在小人的走路动作之后，覆盖手臂姿势；返回 true 表示朝向由这里控制 */
  function step(dt, t) {
    const u = C.av.userData;
    const own = !!job;
    if (job) { const a = Math.PI - C.av.rotation.y; C.av.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 11); job.t += dt; smoke = Math.min(1, smoke + dt * 2); u.arms[0].rotation.x = -0.95 + Math.sin(t * 7) * 0.1; u.arms[1].rotation.x = -1.05 + Math.cos(t * 7) * 0.22; u.arms[0].rotation.z = -0.1; u.arms[1].rotation.z = 0.1 + Math.sin(t * 7) * 0.22; if (job.n < 2 && job.t > job.n * 2 + 0.2) C.say(LINES[job.id][job.n++], 1700); if (job.t > 4.2) { const id = job.id; job = null; pickUp(id); } } else smoke = Math.max(0, smoke - dt);
    if (carry) { u.arms.forEach((a, i) => { a.rotation.x = -1.3; a.rotation.z = i ? -0.12 : 0.12; }); }
    // 灶台上的热气；烤炉和汤上桌后也留一点
    const gk = served.skewers, sk = served.soup;
    puffs.forEach((s, i) => { const hot = i % 4 === 3 ? gk : i % 4 === 1 ? sk : null, p = hot ? [hot.position.x, tb.y + 0.35, hot.position.z] : src, k = hot ? 0.4 : smoke; const q = (t * 0.45 + s.userData.k) % 1; s.visible = k > 0.01; s.position.set(p[0] + Math.sin(q * 6 + i) * 0.14, p[1] + q * 1.5, p[2]); s.scale.setScalar(0.25 + q * 0.7); s.material.opacity = k * 0.6 * Math.sin(q * Math.PI); });
    return own;
  }
  return { init, order, step, canCook, get busy() { return busy; }, _dbg: { DISH, served } };
})();
