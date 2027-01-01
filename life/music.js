/* 唱片机：点唱片 → 载入 YouTube 官方播放器 → 唱片转起来。歌单在 index.html 的 site-content 里（type: "music"）。
   仓库里不放任何音频文件。YouTube 的规定：播放器画面要一直看得见、不小于 200×200、上面不能盖东西，
   所以播放器固定在角落（#jb），进街机游戏时暂停；没点播放之前不连接 YouTube。 */
"use strict";
window.MUSIC = (() => {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const mod = () => (window.SITE.modules || []).find(m => m.type === "music"), items = () => ((mod() || {}).data || {}).items || [], watch = s => "https://www.youtube.com/watch?v=" + encodeURIComponent(s.yt);
  let box, player = null, cur = -1, playing = false, api = null, ticket = 0, held = false, C = null, rec = null, notes = [], spin = 0, arm = 0, last = 0;

  /* ---------- 播放器 ---------- */
  function dock() { if (box) return; box = document.createElement("section"); box.id = "jb"; box.setAttribute("aria-label", "正在播放"); box.innerHTML = '<header><i aria-hidden="true"></i><span><b></b><small></small></span><button type="button">停</button></header><div class="vid"></div>'; document.body.appendChild(box); box.querySelector("button").onclick = stop; }
  function load() { return api || (api = new Promise((res, rej) => { if (window.YT && window.YT.Player) return res(); const s = document.createElement("script"), t = setTimeout(() => fail(), 9000), fail = () => { clearTimeout(t); s.remove(); api = null; rej(new Error("youtube")); }; window.onYouTubeIframeAPIReady = () => { clearTimeout(t); res(); }; s.onerror = fail; s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s); })); }
  function msg(text, s) { box.querySelector(".vid").innerHTML = `<div class="no"><p>${esc(text)}</p>${s ? `<a href="${esc(watch(s))}" target="_blank" rel="noopener">去 YouTube 打开 ↗</a>` : ""}</div>`; }
  async function play(i) { const s = items()[i]; if (!s) return; dock(); const my = ++ticket; drop(); cur = i; held = false; box.querySelector("b").textContent = s.title; box.querySelector("small").textContent = s.artist || ""; box.classList.add("on"); document.body.classList.add("jukebox"); msg("正在放唱片…"); mark();
    try { await load(); } catch (e) { if (my === ticket) msg("连不上 YouTube。有些地区打不开，可以换个网络再试。", s); return; } if (my !== ticket) return;
    box.querySelector(".vid").innerHTML = "<div></div>"; const bad = setTimeout(() => { if (my === ticket) { drop(); msg("连不上 YouTube。有些地区打不开，可以换个网络再试。", s); } }, 15000);
    player = new window.YT.Player(box.querySelector(".vid div"), { host: "https://www.youtube-nocookie.com", width: "100%", height: "100%", videoId: s.yt, playerVars: { playsinline: 1, rel: 0 }, events: {
      onReady: e => { clearTimeout(bad); if (my === ticket) e.target.playVideo(); },
      onStateChange: e => { if (my !== ticket) return; playing = e.data === 1 || (e.data === 3 && playing); mark(); if (e.data === 0 && items()[i + 1]) play(i + 1); },
      onError: () => { clearTimeout(bad); if (my !== ticket) return; drop(); msg("这首现在不能在这里放。", s); } } }); }
  function drop() { playing = false; if (player) { try { player.destroy(); } catch (e) {} player = null; } }
  function stop() { ticket++; drop(); cur = -1; if (box) { box.classList.remove("on"); box.querySelector(".vid").innerHTML = ""; } document.body.classList.remove("jukebox"); mark(); }
  function mark() { if (box) box.classList.toggle("go", playing); document.querySelectorAll(".rc [data-rec]").forEach(b => { const on = +b.dataset.rec === cur; b.closest("section").classList.toggle("on", on); b.closest("section").classList.toggle("go", on && playing); b.setAttribute("aria-pressed", on); b.querySelector(".do").textContent = on ? "停下" : "放这张"; }); }

  /* ---------- 面板 ---------- */
  function render(m) { const d = m.data || {}; return `${d.intro ? `<p class="lede">${esc(d.intro)}</p>` : ""}<div class="rcw"><div class="rc">${(d.items || []).map((s, i) => `<section style="--sl:${esc(s.color || "#2F4B7C")};animation-delay:${i * 70}ms"><button type="button" data-rec="${i}" aria-label="${esc(s.title)}"><span class="lp"><em>${esc(s.title)}</em></span><span class="sl"><strong>${esc(s.title)}</strong><small>${esc(s.artist)}</small></span><span class="do">放这张</span></button><div><h4>${esc(s.title)}</h4><p>${esc(s.artist)}${s.about ? ` · ${esc(s.about)}` : ""}</p>${s.note ? `<p class="why">${esc(s.note)}</p>` : ""}<a href="${esc(watch(s))}" target="_blank" rel="noopener">在 YouTube 打开 ↗</a></div></section>`).join("")}</div><div class="deck" aria-hidden="true"><span class="plate"><span></span></span><span class="arm"></span><p>点一张唱片，放到这里</p></div></div><p class="yt"><span>音乐由 YouTube 播放，点了才会连接。</span> <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube 服务条款</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google 隐私政策</a></p>`; }
  function bind(root) { root.querySelectorAll("[data-rec]").forEach(b => { b.onclick = () => +b.dataset.rec === cur ? stop() : play(+b.dataset.rec); }); mark(); }

  /* ---------- 3D：唱片、唱臂、音符 ---------- */
  function init(c) { C = c; const p = c.props.find(q => q.p.kind === "record"); if (!p) return; rec = p.o.userData.deck; const T = c.T, L = window.YARD.lib; p.o.updateWorldMatrix(true, true); const w = p.o.localToWorld(new T.Vector3(0, 1.8, .1));
    const tex = ["♪", "♫"].map(ch => L.cv(64, 64, (x, W, H) => { x.fillStyle = "#fff"; x.font = "bold 50px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, W / 2, H / 2); }));
    for (let i = 0; i < 8; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex[i % 2], color: ["#E2434F", "#F0B429", "#3E7CB1", "#7A57D1"][i % 4], transparent: true, depthWrite: false, opacity: 0 })); s.userData = { w, k: i / 8, a: i * 2.4 }; c.root.add(s); notes.push(s); } }
  function step(dt, t) { if (!rec) return; const e = Math.min(1, dt * 3); last += ((playing ? 1 : 0) - last) * e; arm += ((cur >= 0 ? 1 : 0) - arm) * e; spin -= dt * 3.49 * last; rec.disc.rotation.y = spin; rec.arm.rotation.y = rec.rest + (rec.on - rec.rest) * arm; // 33⅓ 转
    notes.forEach(s => { const q = (t * .28 + s.userData.k) % 1, w = s.userData.w; s.position.set(w.x + Math.sin(q * 5 + s.userData.a) * .5, w.y + .3 + q * 2.2, w.z + Math.cos(q * 4 + s.userData.a) * .5); s.scale.setScalar(.34 + q * .16); s.material.opacity = last * Math.sin(q * Math.PI) * .95; s.visible = last > .02; }); }
  setInterval(() => { if (!player || !player.pauseVideo) return; const g = !!(window.ARCADE && window.ARCADE.on); if (g !== document.body.classList.contains("gaming")) document.body.classList.toggle("gaming", g); if (g && playing) { held = true; player.pauseVideo(); } else if (!g && held) { held = false; player.playVideo(); } }, 300);
  return { render, bind, init, step, play, stop, get on() { return playing; }, get cur() { return cur; } };
})();
