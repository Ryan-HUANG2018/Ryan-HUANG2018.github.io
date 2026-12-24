/* 街机上的小游戏「红细胞快跑」：纯 canvas，不依赖 3D 部分。
   流速按二维管道的规律来：流量不变，管道越窄流得越快；中间快，靠近管壁慢（抛物线分布）。
   ARCADE.open() 打开，ARCADE.attract(ctx, w, h, t) 给 3D 街机的屏幕画待机画面。 */
window.ARCADE = (() => {
  const H = 240, HALF = 78, $ = (s, r = document) => r.querySelector(s), en = () => window.I18N && window.I18N.lang === "en";
  const tr = s => (en() ? window.I18N.tr(s) : s);
  const FACTS = ["管道变窄时流量不变，所以窄的地方流得更快。", "血管里中间的血流最快，贴着管壁的最慢。", "成熟的红细胞没有细胞核，平均能活 120 天左右。"];
  let el, cv, x, W = 420, raf = 0, G = null, best = 0, snd = null, sound = false, onclose = null;
  try { best = +localStorage.getItem("life-redcell") || 0; } catch (e) {}

  /* ---------- 血管 ---------- */
  const mid = s => 130 + 14 * Math.sin(s / 260) + 8 * Math.sin(s / 113 + 1);
  // 斑块：每段血管里最多一个，位置和大小由段号决定，所以同一局里前后一致
  const hash = n => { const v = Math.sin(n * 127.1 + G.seed) * 43758.5453; return v - Math.floor(v); };
  const SEG = 330;
  const plaque = s => { const n = Math.floor(s / SEG); if (n < 2) return null; const lv = Math.min(1, n / 26), a = 26 + hash(n) * (26 + 34 * lv), c = (n + .5) * SEG + (hash(n + .3) - .5) * 90, w = 62 + hash(n + .6) * 50, side = hash(n + .8) > .5 ? 1 : -1; return { a, c, w, side, n }; };
  const bump = (s, side) => { const p = plaque(s); if (!p) return 0; const d = Math.abs(s - p.c) / p.w, k = d < 1 ? .5 + .5 * Math.cos(d * Math.PI) : 0; return k * p.a * (p.side === side ? 1 : hash(p.n + .9) * .55); };
  const top = s => mid(s) - HALF + bump(s, -1), bot = s => mid(s) + HALF - bump(s, 1);
  // 当地流速：平均流速 ∝ 1/宽度，再乘抛物线分布
  const flow = (s, y) => { const a = top(s), b = bot(s), c = (a + b) / 2, h = (b - a) / 2, e = Math.min(1, Math.abs(y - c) / h); return (HALF / h) * 1.5 * (1 - e * e); };

  function reset() { G = { seed: Math.random() * 99, s: 0, y: 130, vy: 0, ty: null, life: 3, o2: 0, t: 0, hurt: 0, over: false, items: [], next: 420, tr: [], shake: 0, pop: [] }; for (let i = 0; i < 90; i++) G.tr.push({ s: Math.random() * W, e: Math.random() * 1.9 - .95 }); $("#arcover", el).classList.remove("on"); }
  function beep(f, d = .08, type = "square", v = .05) { if (!sound) return; try { snd = snd || new (window.AudioContext || window.webkitAudioContext)(); const o = snd.createOscillator(), g = snd.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, snd.currentTime); g.gain.exponentialRampToValueAtTime(.0001, snd.currentTime + d); o.connect(g).connect(snd.destination); o.start(); o.stop(snd.currentTime + d); } catch (e) {} }
  const lead = () => (W < 300 ? 40 : W * .24);
  const score = () => Math.floor(G.s / 20) + G.o2 * 10;

  const keys = new Set();
  function step(dt) {
    G.t += dt; const px = lead(), s = G.s + px, beat = 1 + .22 * Math.max(0, Math.sin(G.t * 6.6)), base = (W < 300 ? .8 : 1) * (62 + Math.min(70, G.s / 170));
    const up = keys.has("ArrowUp") || keys.has("w") || keys.has("W"), dn = keys.has("ArrowDown") || keys.has("s") || keys.has("S");
    if (up || dn) { G.ty = null; G.vy += ((dn ? 1 : 0) - (up ? 1 : 0)) * 900 * dt; } else if (G.ty != null) G.vy += ((G.ty - G.y) * 9 - G.vy) * Math.min(1, dt * 14);
    G.vy *= Math.exp(-dt * (up || dn || G.ty != null ? 3 : 7)); G.vy = Math.max(-230, Math.min(230, G.vy)); G.y += G.vy * dt;
    const a = top(s) + 9, b = bot(s) - 9, inP = side => bump(s, side) > 9;
    if (G.y < a) { G.y = a; G.vy = Math.max(0, G.vy); if (inP(-1)) hit(1); } if (G.y > b) { G.y = b; G.vy = Math.min(0, G.vy); if (inP(1)) hit(-1); }
    const u = Math.max(.35, flow(s, G.y)); G.u = u; G.v = base * beat * u; const ds = G.v * dt; G.s += ds;
    G.tr.forEach(q => { const w = G.s + q.s, c = (top(w) + bot(w)) / 2, h = (bot(w) - top(w)) / 2; q.v = base * beat * flow(w, c + q.e * h); q.s += q.v * dt - ds; if (q.s < -20) q.s += W + 40; if (q.s > W + 20) q.s -= W + 40; });
    // 氧气和血小板团
    while (G.next < G.s + W + 60) { const c = (top(G.next) + bot(G.next)) / 2, h = (bot(G.next) - top(G.next)) / 2, clot = Math.random() < .3 + Math.min(.25, G.s / 30000) && h > 48; if (clot) G.items.push({ k: "clot", s: G.next, y: c + (Math.random() * 1.4 - .7) * h, r: 11 + Math.random() * 5, a: Math.random() * 6 }); else { const n = 2 + Math.floor(Math.random() * 3), e = Math.random() * 1.2 - .6; for (let i = 0; i < n; i++) { const w = G.next + i * 24; G.items.push({ k: "o2", s: w, y: (top(w) + bot(w)) / 2 + e * (bot(w) - top(w)) / 2 * .8, r: 6 }); } } G.next += 120 + Math.random() * 90; }
    G.items = G.items.filter(i => { if (i.s < G.s - 30) return false; const d = Math.hypot(i.s - s, i.y - G.y); if (d < i.r + 9) { if (i.k === "o2") { G.o2++; G.pop.push({ x: i.s, y: i.y, t: 0 }); beep(720 + (G.o2 % 5) * 90); return false; } if (hit(0)) return false; } return true; });
    G.pop = G.pop.filter(p => (p.t += dt) < .5); G.hurt = Math.max(0, G.hurt - dt); G.shake = Math.max(0, G.shake - dt * 3);
  }
  function hit(push) { if (push) G.vy = push * 150; if (G.hurt > 0 || G.over) return false; G.life--; G.hurt = 1.3; G.shake = 1; beep(130, .25, "sawtooth"); if (G.life <= 0) end(); return true; }
  function end() { G.over = true; const n = score(), rec = n > best; if (rec) { best = n; try { localStorage.setItem("life-redcell", n); } catch (e) {} } $("#arcscore", el).textContent = n; $("#arcbest", el).textContent = best; $("#arcrec", el).hidden = !rec; $("#arcfact", el).textContent = FACTS[Math.floor(Math.random() * FACTS.length)]; $("#arcover", el).classList.add("on"); $("#arcagain", el).focus({ preventScroll: true }); }

  /* ---------- 画面 ---------- */
  function cell(c, px, py, r, rot, oxy = 1) { c.save(); c.translate(px, py); c.rotate(rot); c.fillStyle = oxy ? "#FF4D5E" : "#B23A56"; c.beginPath(); c.ellipse(0, 0, r, r * .78, 0, 0, 7); c.fill(); c.fillStyle = oxy ? "#C92C45" : "#7E2640"; c.beginPath(); c.ellipse(0, 0, r * .48, r * .34, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = r * .12; c.beginPath(); c.ellipse(0, 0, r * .8, r * .6, 0, 3.5, 4.6); c.stroke(); c.restore(); }
  function draw() {
    const S = G.s, px = lead(); x.save(); x.clearRect(0, 0, W, H); x.fillStyle = "#2A0F1E"; x.fillRect(0, 0, W, H); if (G.shake) x.translate((Math.random() - .5) * 7 * G.shake, (Math.random() - .5) * 7 * G.shake);
    const pathOf = () => { x.beginPath(); for (let i = -10; i <= W + 10; i += 5) x.lineTo(i, top(S + i)); for (let i = W + 10; i >= -10; i -= 5) x.lineTo(i, bot(S + i)); x.closePath(); };
    x.lineJoin = "round"; pathOf(); x.strokeStyle = "#7A2A44"; x.lineWidth = 16; x.stroke(); x.strokeStyle = "#C2556B"; x.lineWidth = 6; x.stroke(); const g = x.createLinearGradient(0, 30, 0, 210); g.addColorStop(0, "#4A1226"); g.addColorStop(.5, "#7C1F38"); g.addColorStop(1, "#4A1226"); x.fillStyle = g; x.fill();
    // 斑块
    [-1, 1].forEach(side => { x.fillStyle = "#F2C14E"; x.strokeStyle = "#B98322"; x.lineWidth = 2; for (let n = Math.floor(S / SEG); n <= Math.floor((S + W) / SEG); n++) { const p = plaque((n + .5) * SEG); if (!p) continue; let on = false; x.beginPath(); for (let w = p.c - p.w; w <= p.c + p.w; w += 4) { const b = bump(w, side); if (b > .5) on = true; const wall = side < 0 ? mid(w) - HALF : mid(w) + HALF; x.lineTo(w - S, wall - side * b); } for (let w = p.c + p.w; w >= p.c - p.w; w -= 8) x.lineTo(w - S, (side < 0 ? mid(w) - HALF : mid(w) + HALF)); x.closePath(); if (on) { x.fill(); x.stroke(); } } });
    // 示踪粒子：线越长流得越快
    G.tr.forEach(q => { const w = S + q.s, a = top(w), b = bot(w), y = (a + b) / 2 + q.e * (b - a) / 2, l = Math.min(34, (q.v || 0) * .11); x.strokeStyle = `rgba(255,190,190,${.12 + Math.min(.4, l / 70)})`; x.lineWidth = 1.4; x.beginPath(); x.moveTo(q.s - l, y); x.lineTo(q.s, y); x.stroke(); });
    G.items.forEach(i => { const ix = i.s - S; if (i.k === "o2") { x.fillStyle = "rgba(140,232,255,.28)"; x.beginPath(); x.arc(ix, i.y, 8.5, 0, 7); x.fill(); x.fillStyle = "#8CE8FF"; x.beginPath(); x.arc(ix - 2.6, i.y, 3.8, 0, 7); x.arc(ix + 2.6, i.y, 3.8, 0, 7); x.fill(); } else { x.save(); x.translate(ix, i.y); x.rotate(i.a + G.t * .7); x.fillStyle = "#EADCF8"; x.strokeStyle = "#9A7FC0"; x.lineWidth = 1.6; x.beginPath(); for (let k = 0; k < 20; k++) { const r = k % 2 ? i.r * .72 : i.r * 1.12, a = k / 20 * 6.283; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke(); x.restore(); } });
    G.pop.forEach(p => { x.strokeStyle = `rgba(140,232,255,${1 - p.t * 2})`; x.lineWidth = 2; x.beginPath(); x.arc(p.x - S, p.y, 8 + p.t * 34, 0, 7); x.stroke(); });
    if (!(G.hurt > 0 && Math.floor(G.t * 14) % 2)) { cell(x, px, G.y, 12, G.t * 2.4 + G.vy * .004); x.fillStyle = "#fff"; [-3.6, 3.6].forEach(d => { x.beginPath(); x.arc(px + d + 1, G.y - 2, 2.5, 0, 7); x.fill(); }); x.fillStyle = "#1C2342"; [-3.6, 3.6].forEach(d => { x.beginPath(); x.arc(px + d + 1.9, G.y - 1.8 + Math.max(-1, Math.min(1, G.vy * .01)), 1.3, 0, 7); x.fill(); }); }
    x.restore();
    // 状态栏
    const sm = W < 300, put = (c, a, s, px, py) => { x.fillStyle = c; x.textAlign = a; x.fillText(s, px, py); }; x.fillStyle = "rgba(20,6,14,.62)"; x.fillRect(0, 0, W, 24); x.font = `700 ${sm ? 10.5 : 12}px 'Instrument Sans','Noto Sans SC',system-ui,sans-serif`; x.textBaseline = "middle"; put("#FFF7E2", "left", tr("得分") + " " + score(), 10, 12.5); put("#8CE8FF", "center", "O₂ × " + G.o2, W * (sm ? .48 : .4), 12.5); put("#FFD166", sm ? "right" : "center", tr("流速") + " ×" + (G.u || 1).toFixed(1), sm ? W - 9 : W * .66, sm ? 230 : 12.5); for (let i = 0; i < 3; i++) cell(x, W - 16 - i * 19, 12, 7, .4, i < G.life ? 1 : 0), i >= G.life && (x.fillStyle = "rgba(20,6,14,.6)", x.fillRect(W - 25 - i * 19, 3, 18, 18));
  }
  let last = 0, wait = true;
  function frame(now) { raf = requestAnimationFrame(frame); const dt = Math.min(.034, (now - last) / 1000 || 0); last = now; if (!wait && !G.over && !document.hidden) { step(dt * .5); if (!G.over) step(dt * .5); } draw(); }
  function size() { const r = cv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1); W = H * r.width / r.height; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); x.setTransform(cv.height / H, 0, 0, cv.height / H, 0, 0); }
  function start() { wait = false; $("#arcstart", el).classList.remove("on"); }
  function build() {
    const css = document.createElement("style"); css.textContent = `#arc{position:fixed;inset:0;z-index:60;display:none;place-items:center;padding:14px;background:rgba(12,10,26,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}#arc.on{display:grid}
#arc .cab{width:min(960px,100%);background:#1F2C4D;border-radius:26px;padding:14px;box-shadow:0 0 0 4px #D9483F,0 30px 80px rgba(0,0,0,.5);color:#FFF7E2}
#arc .mq{display:flex;align-items:center;gap:10px;padding:2px 6px 12px}#arc .mq h2{margin:0;font-family:var(--f-cn-display);font-size:24px;color:#FFD166}html.en #arc .mq h2{font-family:var(--f-display)}#arc .mq .sp{flex:1}
#arc button{border:0;border-radius:999px;background:rgba(255,255,255,.14);color:#FFF7E2;font:600 14px var(--f-body);padding:9px 15px;cursor:pointer}#arc button:hover{background:rgba(255,255,255,.26)}#arc button:focus-visible{outline:3px solid #8CE8FF;outline-offset:2px}#arc .big{background:#E2434F;font-size:17px;padding:12px 26px}#arc .big:hover{background:#F25A65}
#arc .scr{position:relative;aspect-ratio:16/9;max-height:calc(100dvh - 130px);width:100%;border-radius:16px;overflow:hidden;background:#2A0F1E;touch-action:none;user-select:none;-webkit-user-select:none}#arc canvas{display:block;width:100%;height:100%;cursor:ns-resize}
#arc .ov{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:18px;background:rgba(28,8,20,.8);font-size:15px;line-height:1.6}#arc .ov.on{display:flex}#arc .ov p{margin:0;max-width:440px}#arc .num{font-family:var(--f-display);font-size:58px;line-height:1;color:#FFD166}#arc .fact{color:#F9C6CC}#arc .rec{color:#D6F04F;font-weight:700}
@media (max-width:760px){#arc .scr{aspect-ratio:1}#arc .mq h2{font-size:20px}#arc .cab{padding:10px}}@media (max-height:480px){#arc .scr{aspect-ratio:auto;height:calc(100dvh - 96px)}#arc .ov{gap:7px}#arc .num{font-size:38px}}`; document.head.appendChild(css);
    el = document.createElement("div"); el.id = "arc"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "红细胞快跑");
    el.innerHTML = `<div class="cab"><div class="mq"><h2>红细胞快跑</h2><span class="sp"></span><button type="button" id="arcsnd">声音：关</button><button type="button" id="arcx" aria-label="关闭游戏">✕</button></div><div class="scr"><canvas></canvas><div class="ov on" id="arcstart"><p>你是一颗红细胞，顺着血流往前跑。</p><p>收集蓝色的氧气，躲开黄色斑块和带刺的血小板团。待在血管中间流得更快，窄的地方会突然加速。</p><p>手指或鼠标上下移动，也可以用 ↑ ↓ 键。</p><button type="button" class="big" id="arcgo">开始</button></div><div class="ov" id="arcover"><p>得分</p><div class="num" id="arcscore">0</div><p class="rec" id="arcrec" hidden>新纪录！</p><p><span>最高分</span> <b id="arcbest">0</b></p><p class="fact" id="arcfact"></p><button type="button" class="big" id="arcagain">再来一局</button></div></div></div>`;
    document.body.appendChild(el); cv = $("canvas", el); x = cv.getContext("2d");
    const aim = e => { const r = cv.getBoundingClientRect(); G.ty = (e.clientY - r.top) / r.height * H; }; cv.addEventListener("pointermove", aim); cv.addEventListener("pointerdown", e => { aim(e); });
    $("#arcgo", el).onclick = start; $("#arcagain", el).onclick = () => { reset(); wait = false; }; $("#arcx", el).onclick = close; $("#arcsnd", el).onclick = e => { sound = !sound; e.currentTarget.textContent = sound ? "声音：开" : "声音：关"; beep(660); };
    el.addEventListener("pointerdown", e => { if (e.target === el) close(); }); addEventListener("resize", () => el.classList.contains("on") && size());
    addEventListener("keydown", e => { if (!el.classList.contains("on")) return; if (e.key === "Escape") { e.stopImmediatePropagation(); close(); return; } if (e.key === "Tab") { const f = [...el.querySelectorAll("button")].filter(b => b.offsetParent), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); return; } if (/^(Arrow(Up|Down)|[wsWS])$/.test(e.key)) { e.preventDefault(); keys.add(e.key); } }, true);
    addEventListener("keyup", e => keys.delete(e.key)); addEventListener("blur", () => keys.clear());
  }
  let back = null;
  function open(done) { onclose = done || null; back = document.activeElement; if (!el) build(); el.classList.add("on"); keys.clear(); reset(); wait = true; $("#arcstart", el).classList.add("on"); size(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); $("#arcgo", el).focus({ preventScroll: true }); }
  function close() { el.classList.remove("on"); cancelAnimationFrame(raf); if (back && back.focus) back.focus({ preventScroll: true }); if (onclose) onclose(); }
  /* 3D 街机屏幕的待机画面 */
  function attract(c, w, h, t) { c.fillStyle = "#2A0F1E"; c.fillRect(0, 0, w, h); const Y = (i, s) => h * .56 + s * (h * .27 - 26 * Math.max(0, Math.sin(i / 74 + t * 1.6)) ** 3) + 10 * Math.sin(i / 90 + t); c.beginPath(); for (let i = 0; i <= w; i += 8) c.lineTo(i, Y(i, -1)); for (let i = w; i >= 0; i -= 8) c.lineTo(i, Y(i, 1)); c.closePath(); c.fillStyle = "#7C1F38"; c.fill(); c.strokeStyle = "#E27088"; c.lineWidth = 9; c.stroke(); for (let k = 0; k < 7; k++) { const u = ((k * .149 + t * (.16 + (k % 3) * .05)) % 1.2 - .1) * w; cell(c, u, Y(u, 0) + ((k * 37) % 5 - 2) * 22, 19, t * 2 + k, k % 3 ? 1 : 0); }
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#FFD166"; c.font = "bold 58px Georgia,serif"; c.fillText("RED CELL RUN", w / 2, 54, w - 40); if (Math.floor(t * 1.6) % 2) { c.fillStyle = "#FFF7E2"; c.font = "bold 34px Georgia,serif"; c.fillText("PRESS START", w / 2, h - 28); } for (let y = 0; y < h; y += 5) { c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(0, y, w, 2); } }
  return { open, close, attract, get on() { return !!el && el.classList.contains("on"); }, _dbg: { get G() { return G; }, step, start, flow, top, bot, end } };
})();
