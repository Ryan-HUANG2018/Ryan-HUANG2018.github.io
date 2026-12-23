/* Shared helpers of the interactive simulation viewers: theme, buttons, iframe height, line chart */
(function () {
  "use strict";
  const root = document.documentElement;
  const NS = "http://www.w3.org/2000/svg";
  const themeCallbacks = [];

  function setTheme(t) {
    root.setAttribute("data-theme", t === "light" ? "light" : "dark");
  }
  let stored = "dark";
  try {
    stored = localStorage.getItem("theme") || "dark";
  } catch (e) {
    /* storage blocked: keep the default */
  }
  setTheme(stored);
  window.addEventListener("storage", (e) => {
    if (e.key !== "theme") return;
    setTheme(e.newValue);
    themeCallbacks.forEach((f) => f());
  });

  function css(name) {
    return getComputedStyle(root).getPropertyValue(name).trim();
  }

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* A group of buttons of which one is pressed */
  function group(id, onChange) {
    const box = document.getElementById(id);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      for (const x of box.querySelectorAll("button")) x.setAttribute("aria-pressed", String(x === b));
      onChange(b.dataset.v);
    });
  }

  /* Give the surrounding iframe the height of the content */
  function fitFrame() {
    let frame = null;
    try {
      frame = window.frameElement;
    } catch (e) {
      return;
    }
    if (!frame) return;
    const fit = () => {
      frame.style.height = Math.ceil(document.body.getBoundingClientRect().height) + 4 + "px";
    };
    new ResizeObserver(fit).observe(document.body);
    fit();
  }

  function ticks(lo, hi, n) {
    const raw = (hi - lo) / n;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw - 1e-12);
    const out = [];
    for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9; i++) out.push(+(i * step).toFixed(10));
    return out;
  }

  /* Linear interpolation in a list of [x, y] sorted by x; null outside */
  function at(pts, x) {
    if (!pts.length || x < pts[0][0] - 1e-9 || x > pts[pts.length - 1][0] + 1e-9) return null;
    let a = 0,
      b = pts.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (pts[m][0] <= x) a = m;
      else b = m;
    }
    const [x0, y0] = pts[a],
      [x1, y1] = pts[b];
    return x1 === x0 ? y0 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }

  /* Line chart with crosshair. spec: {series:[{name,color,dash,pts}], x:[lo,hi], y:[lo,hi], xLabel, yLabel, height, digits, xName, onCursor} */
  function chart(host) {
    host.classList.add("chart");
    const svg = el("svg", { role: "img", tabindex: "0" }, null);
    const tip = document.createElement("div");
    tip.className = "tip";
    tip.hidden = true;
    host.append(svg, tip);
    let spec = null,
      X = null,
      geo = null,
      cursor = null,
      dots = [],
      cur = null;

    function draw() {
      if (!spec) return;
      svg.textContent = "";
      const W = Math.max(host.clientWidth, 200),
        H = spec.height || 210,
        L = 46,
        Rg = 14,
        T = 14,
        B = 38;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("height", H);
      svg.setAttribute("aria-label", spec.label || spec.yLabel);
      X = (v) => L + ((v - spec.x[0]) / (spec.x[1] - spec.x[0])) * (W - L - Rg);
      const Y = (v) => H - B - ((v - spec.y[0]) / (spec.y[1] - spec.y[0])) * (H - T - B);
      geo = { W, H, L, Rg, T, B, Y };
      for (const v of ticks(spec.y[0], spec.y[1], 4)) {
        el("line", { class: "grid", x1: L, x2: W - Rg, y1: Y(v), y2: Y(v) }, svg);
        el("text", { x: L - 6, y: Y(v) + 4, "text-anchor": "end" }, svg).textContent = String(v).replace("-", "−");
      }
      for (const v of ticks(spec.x[0], spec.x[1], W < 380 ? 4 : 6))
        el("text", { x: X(v), y: H - B + 15, "text-anchor": "middle" }, svg).textContent = String(v);
      el("text", { x: (L + W - Rg) / 2, y: H - 6, "text-anchor": "middle" }, svg).textContent = spec.xLabel;
      const clip = "c" + Math.random().toString(36).slice(2);
      el("rect", { x: L, y: T - 4, width: W - L - Rg, height: H - T - B + 8 }, el("clipPath", { id: clip }, svg));
      const g = el("g", { "clip-path": `url(#${clip})` }, svg);
      for (const s of spec.series) {
        const d = s.pts.map((p, i) => (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("");
        const a = { class: "line", d, style: `stroke: var(${s.color})` };
        if (s.dash) a["stroke-dasharray"] = s.dash;
        el("path", a, g);
      }
      cursor = el("line", { class: "cursor", y1: T, y2: H - B, visibility: "hidden" }, svg);
      dots = spec.series.map((s) =>
        el("circle", { r: 4, style: `fill: var(${s.color}); stroke: var(--tip)`, "stroke-width": 2, visibility: "hidden" }, svg)
      );
      if (cur !== null) place(cur, !tip.hidden);
    }

    function place(x, withTip) {
      cur = x;
      if (!geo) return;
      if (x === null) {
        cursor.setAttribute("visibility", "hidden");
        dots.forEach((d) => d.setAttribute("visibility", "hidden"));
        tip.hidden = true;
        return;
      }
      const px = X(x);
      cursor.setAttribute("x1", px);
      cursor.setAttribute("x2", px);
      cursor.setAttribute("visibility", "visible");
      const rows = [];
      spec.series.forEach((s, i) => {
        const v = at(s.pts, x);
        if (v === null) {
          dots[i].setAttribute("visibility", "hidden");
          return;
        }
        dots[i].setAttribute("cx", px);
        dots[i].setAttribute("cy", geo.Y(v));
        dots[i].setAttribute("visibility", "visible");
        rows.push([s, v]);
      });
      tip.hidden = !withTip || !rows.length;
      if (tip.hidden) return;
      tip.textContent = "";
      const head = document.createElement("div");
      head.style.color = "var(--fg2)";
      head.textContent = `${spec.xName} = ${x.toFixed(2)}${spec.xUnit || ""}`;
      tip.append(head);
      for (const [s, v] of rows) {
        const r = document.createElement("div");
        const k = document.createElement("span");
        k.className = "key";
        k.style.borderTopColor = `var(${s.color})`;
        if (s.dash) k.style.borderTopStyle = s.key || "dashed";
        r.append(k, `${s.name}  ${v.toFixed(spec.digits).replace("-", "−")}${spec.yUnit || ""}`);
        tip.append(r);
      }
      const w = tip.offsetWidth;
      tip.style.left = (px + 12 + w > geo.W ? Math.max(px - w - 12, 0) : px + 12) + "px";
      tip.style.top = geo.T + "px";
    }

    function move(x) {
      x = Math.min(Math.max(x, spec.x[0]), spec.x[1]);
      place(x, true);
      if (spec.onCursor) spec.onCursor(x);
    }
    svg.addEventListener("pointermove", (e) => {
      if (!spec) return;
      const b = svg.getBoundingClientRect();
      move(spec.x[0] + ((e.clientX - b.left - geo.L) / (geo.W - geo.L - geo.Rg)) * (spec.x[1] - spec.x[0]));
    });
    const leave = () => {
      place(null);
      if (spec && spec.onCursor) spec.onCursor(null);
    };
    svg.addEventListener("pointerleave", leave);
    svg.addEventListener("blur", leave);
    svg.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      move((cur === null ? spec.x[0] : cur) + (d * (spec.x[1] - spec.x[0])) / 100);
    });
    new ResizeObserver(draw).observe(host);
    return {
      set(s) {
        spec = s;
        draw();
      },
      cursor: (x) => place(x, false),
    };
  }

  /* Load a JSON file, or show why it failed inside the given element */
  async function load(url, host) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      return await r.json();
    } catch (err) {
      const p = document.createElement("p");
      p.style.padding = "16px";
      p.textContent = `The data could not be loaded (${err.message}). Try reloading the page.`;
      host.replaceChildren(p);
      throw err;
    }
  }

  window.Viewer = { css, el, group, fitFrame, at, chart, load, onTheme: (f) => themeCallbacks.push(f) };
})();
