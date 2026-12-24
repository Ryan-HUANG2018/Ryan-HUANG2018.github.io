// "To scale" page (_layouts/scale.liquid): the scroll position drives a zoom through the stops of _data/scale.yml.
// World coordinates are metres (y down). Every item is drawn at its true size; only the camera changes.
(function () {
  const root = document.getElementById("scale-zoom");
  const source = document.getElementById("scale-data");
  if (!root || !source) return;

  const stops = JSON.parse(source.textContent);
  const base = root.dataset.base;
  const $ = (s) => root.querySelector(s);
  const stage = $(".rh-scale-stage");
  const canvas = $("canvas");
  const ctx = canvas.getContext("2d");
  const card = $(".rh-scale-card");
  const axis = $(".rh-scale-axis");
  const marker = axis.querySelector("b");
  const dots = [...axis.querySelectorAll("button")];
  const playButton = $(".rh-scale-play");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const last = stops.length - 1;
  const RETINA_SLOWDOWN = 12;
  const ARTERY_SLOWDOWN = 150;
  const CELL = 8e-6; // about the diameter of a red blood cell

  root.hidden = false;

  /* Media */

  let retina = null;
  let artery = null;
  let dirty = true;
  const failed = (err) => console.error("To scale:", err);
  const getJson = (file) =>
    fetch(base + file).then((r) => {
      if (!r.ok) throw new Error(`${file}: HTTP ${r.status}`);
      return r.json();
    });

  // Travel time along a polyline, so that dots can be placed from the clock alone
  const withTimes = (px, py, speed, slowest) => {
    const t = [0];
    for (let i = 1; i < px.length; i++) {
      const v = Math.max((speed[i] + speed[i - 1]) / 2, slowest);
      t.push(t[i - 1] + Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]) / v);
    }
    return t;
  };
  // Moving average that keeps the end points, so that joined vessels stay joined
  const smooth = (a, n) =>
    a.map((_, i) => {
      const m = Math.min(n, i, a.length - 1 - i);
      const part = a.slice(i - m, i + m + 1);
      return part.reduce((s, v) => s + v, 0) / part.length;
    });

  getJson("retina.json")
    .then((d) => {
      retina = d.segs.map(([x, y, r, u]) => {
        const s = {
          x: smooth(x, 4).map((v) => v * 1e-6),
          y: smooth(y, 4).map((v) => v * 1e-6),
          r: smooth(r, 5).map((v) => v * 1e-6),
          u: smooth(u, 5),
        };
        s.t = withTimes(
          s.x,
          s.y,
          s.u.map((v) => v * 1e-3),
          5e-5
        );
        s.box = [Math.min(...s.x), Math.min(...s.y), Math.max(...s.x), Math.max(...s.y)];
        return s;
      });
      dirty = true;
    })
    .catch(failed);

  const arteryStop = stops.find((s) => s.kind === "artery");
  getJson("artery.json")
    .then((d) => {
      artery = d.lines.map(([x, y, v]) => {
        const s = { x: x.map((a) => a * 1e-5 + arteryStop.x), y: y.map((a) => a * 1e-5 + arteryStop.y), u: v };
        s.t = withTimes(
          s.x,
          s.y,
          v.map((a) => a * 1e-3),
          0.01
        );
        return s;
      });
      dirty = true;
    })
    .catch(failed);

  const media = stops.map((s) => {
    if (s.img) {
      const img = new Image();
      img.onload = () => (dirty = true);
      img.src = base + s.img;
      return { el: img, ready: () => img.complete && img.naturalWidth > 0, size: () => [img.naturalWidth, img.naturalHeight] };
    }
    if (s.video) {
      const poster = new Image();
      poster.onload = () => (dirty = true);
      poster.src = `${base}${s.video}.jpg`;
      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.src = `${base}${s.video}.mp4`;
      const live = () => video.readyState >= 2;
      return {
        video,
        get el() {
          return live() ? video : poster;
        },
        ready: () => live() || (poster.complete && poster.naturalWidth > 0),
        size: () => (live() ? [video.videoWidth, video.videoHeight] : [poster.naturalWidth, poster.naturalHeight]),
      };
    }
    return null;
  });

  /* Colours */

  const VIRIDIS = [
    [72, 40, 120],
    [62, 74, 137],
    [49, 104, 142],
    [38, 130, 142],
    [31, 158, 137],
    [53, 183, 121],
    [110, 206, 88],
    [181, 222, 43],
    [253, 231, 37],
  ];
  const ramp = Array.from({ length: 33 }, (_, i) => {
    const f = (i / 32) * (VIRIDIS.length - 1);
    const a = VIRIDIS[Math.floor(f)];
    const b = VIRIDIS[Math.ceil(f)];
    return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * (f % 1))).join()})`;
  });
  let light = false;
  let ink = "#fff";
  let muted = "#888";
  let accent = "#3fe0d0";
  const readTheme = () => {
    const css = getComputedStyle(document.documentElement);
    light = document.documentElement.dataset.theme === "light";
    ink = css.getPropertyValue("--rh-text").trim();
    muted = css.getPropertyValue("--rh-text-muted").trim();
    accent = css.getPropertyValue("--rh-accent").trim();
    dirty = true;
  };
  readTheme();
  new MutationObserver(readTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  // The bright end of the scale is too pale on the light theme's paper background
  const speedColour = (f) => ramp[Math.round(clamp(light ? f * 0.7 : 0.2 + f * 0.8, 0, 1) * 32)];

  /* Camera */

  let W = 0;
  let H = 0;
  let area = { x: 0, y: 0, w: 1, h: 1 };
  let zoom = []; // px per metre at each stop

  const layout = () => {
    const b = stage.getBoundingClientRect();
    if (!b.width) return;
    W = b.width;
    H = b.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = card.getBoundingClientRect();
    const beside = W > 820;
    const controls = 84;
    area = beside
      ? { x: c.right - b.left + 24, y: 16, w: W - (c.right - b.left) - 48, h: H - controls - 24 }
      : { x: 12, y: 12, w: W - 24, h: Math.max(160, H - controls - cardSpace - 36) };
    zoom = stops.map((s) => 0.96 * Math.min(area.w / s.box[0], area.h / s.box[1]));
    dirty = true;
  };
  // On phones the card sits under the picture: reserve the height of the tallest text so the picture does not jump
  let cardSpace = 0;
  const measureCard = () => {
    cardSpace = 0;
    const keep = shown;
    stops.forEach((_, i) => {
      fillCard(i);
      cardSpace = Math.max(cardSpace, card.offsetHeight);
    });
    if (keep >= 0) fillCard(keep);
  };

  const ease = (u) => {
    const v = clamp((u - 0.18) / 0.64, 0, 1);
    return v * v * v * (v * (v * 6 - 15) + 10);
  };
  const cameraAt = (s) => {
    const i = Math.min(Math.floor(s), last - 1);
    const e = ease(s - i);
    const [a, b] = [stops[i], stops[i + 1]];
    const k = Math.exp(Math.log(zoom[i]) * (1 - e) + Math.log(zoom[i + 1]) * e);
    // Moving the centre in step with 1/zoom keeps the motion straight on screen over any range of scales
    const span = 1 / zoom[i + 1] - 1 / zoom[i];
    const f = Math.abs(span * zoom[i]) > 0.02 ? (1 / k - 1 / zoom[i]) / span : e;
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, k };
  };

  /* Scroll position <-> stop number */

  const progress = () => {
    const track = root.offsetHeight - stage.offsetHeight;
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    return clamp((top - root.getBoundingClientRect().top) / track, 0, 1) * last;
  };
  const scrollToStop = (i, smoothly = true) => {
    const track = root.offsetHeight - stage.offsetHeight;
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const y = root.getBoundingClientRect().top + window.scrollY - top + (track * clamp(i, 0, last)) / last;
    window.scrollTo({ top: y, behavior: smoothly && !reduceMotion.matches ? "smooth" : "instant" });
  };

  /* Drawing */

  let cam = null;
  const sx = (x) => area.x + area.w / 2 + (x - cam.x) * cam.k;
  const sy = (y) => area.y + area.h / 2 + (y - cam.y) * cam.k;

  // Dots carried along polylines at the computed speed; the gap between dots is constant in time
  const drawDots = (lines, now, slowdown, meanSpeed, radius, gapPx) => {
    const gap = 2 ** Math.round(Math.log2(gapPx / (meanSpeed * cam.k)));
    const clock = now / 1000 / slowdown;
    for (const s of lines) {
      if (s.hidden) continue;
      const total = s.t[s.t.length - 1];
      let i = 1;
      let px = -99;
      let py = -99;
      for (let t = clock % gap; t < total; t += gap) {
        while (s.t[i] < t) i++;
        const f = (t - s.t[i - 1]) / (s.t[i] - s.t[i - 1] || 1);
        const x = sx(s.x[i - 1] + (s.x[i] - s.x[i - 1]) * f);
        const y = sy(s.y[i - 1] + (s.y[i] - s.y[i - 1]) * f);
        if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
        // Slow stretches would turn into a solid line of dots
        if (Math.hypot(x - px, y - py) < 8 + radius) continue;
        px = x;
        py = y;
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, 7);
      }
    }
  };

  const drawRetina = (now, moving) => {
    if (!retina) return;
    const across = 0.0116 * cam.k;
    if (across < 3) return;
    ctx.lineCap = "round";
    for (const s of retina) {
      s.hidden = sx(s.box[2]) < -80 || sx(s.box[0]) > W + 80 || sy(s.box[3]) < -80 || sy(s.box[1]) > H + 80;
      if (s.hidden) continue;
      // Short chunks, so that width and colour can follow the data
      const step = across > 300 ? 3 : 12;
      for (let i = 0; i < s.x.length - 1; i += step) {
        const j = Math.min(i + step, s.x.length - 1);
        ctx.beginPath();
        ctx.moveTo(sx(s.x[i]), sy(s.y[i]));
        for (let m = i + 1; m <= j; m++) ctx.lineTo(sx(s.x[m]), sy(s.y[m]));
        ctx.lineWidth = Math.max(2 * s.r[i] * cam.k, 0.7);
        ctx.strokeStyle = speedColour(Math.sqrt(s.u[i] / 70));
        ctx.stroke();
      }
    }
    if (moving && across > 250) {
      const close = clamp(Math.log10(CELL * cam.k), 0, 1); // 0: dots are markers, 1: dots at true size
      ctx.beginPath();
      drawDots(retina, now, RETINA_SLOWDOWN, close > 0.3 ? 4e-4 : 1e-2, Math.max((CELL / 2) * cam.k, 1.1), close > 0.3 ? 110 : 26);
      ctx.fillStyle = close > 0.3 ? "#f2a57e" : light ? "rgba(255,255,255,.9)" : "rgba(235,255,252,.85)";
      ctx.fill();
    }
  };

  const drawArtery = (now, moving, rect) => {
    if (!artery || rect.w < 12) return;
    const on = rect.x < W && rect.x + rect.w > 0 && rect.y < H && rect.y + rect.h > 0;
    if (!on) return;
    ctx.lineWidth = clamp(rect.w / 500, 0.4, 1.2);
    ctx.globalAlpha = 0.75;
    for (const s of artery) {
      for (let i = 0; i < s.x.length - 1; i += 6) {
        const j = Math.min(i + 6, s.x.length - 1);
        ctx.beginPath();
        ctx.moveTo(sx(s.x[i]), sy(s.y[i]));
        for (let m = i + 1; m <= j; m++) ctx.lineTo(sx(s.x[m]), sy(s.y[m]));
        ctx.strokeStyle = speedColour(s.u[i] / 1973);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (moving && rect.w > 200) {
      ctx.beginPath();
      drawDots(artery, now, ARTERY_SLOWDOWN, 0.5, 1.3, 60);
      ctx.fillStyle = light ? "#16181b" : "#eafffc";
      ctx.fill();
    }
  };

  const drawPerson = () => {
    const h = 1.7 * cam.k;
    if (h < 6 || h > 4 * H) return;
    const x = sx(0.38);
    const y = sy(1.5 - 1.7);
    ctx.fillStyle = muted;
    ctx.beginPath();
    ctx.arc(x, y + 0.075 * h, 0.07 * h, 0, 7);
    ctx.roundRect(x - 0.115 * h, y + 0.165 * h, 0.23 * h, 0.36 * h, 0.07 * h);
    ctx.roundRect(x - 0.1 * h, y + 0.42 * h, 0.09 * h, 0.58 * h, 0.03 * h);
    ctx.roundRect(x + 0.01 * h, y + 0.42 * h, 0.09 * h, 0.58 * h, 0.03 * h);
    ctx.fill();
    if (h > 60 && x > 50) label("person, 1.7 m", x, y - 10);
  };

  const drawPitch = (r) => {
    ctx.fillStyle = light ? "rgba(31,157,87,.16)" : "rgba(91,227,138,.1)";
    ctx.strokeStyle = light ? "rgba(31,120,70,.7)" : "rgba(140,235,175,.6)";
    ctx.lineWidth = clamp(r.w / 500, 0.5, 2);
    const u = r.w / 105;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.moveTo(r.x + r.w / 2, r.y);
    ctx.lineTo(r.x + r.w / 2, r.y + r.h);
    ctx.moveTo(r.x + r.w / 2 + 9.15 * u, r.y + r.h / 2);
    ctx.arc(r.x + r.w / 2, r.y + r.h / 2, 9.15 * u, 0, 7);
    ctx.rect(r.x, r.y + r.h / 2 - 20.16 * u, 16.5 * u, 40.32 * u);
    ctx.rect(r.x + r.w - 16.5 * u, r.y + r.h / 2 - 20.16 * u, 16.5 * u, 40.32 * u);
    ctx.stroke();
  };

  const nameOf = (s) => (s.kind === "gap" ? "football pitch" : s.label);
  const label = (text, x, y) => {
    ctx.font = "500 12px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    const half = ctx.measureText(text).width / 2 + 8;
    x = clamp(x, half, W - half);
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.strokeStyle = light ? "rgba(241,237,230,.9)" : "rgba(7,11,18,.85)";
    ctx.strokeText(text, x, y);
    ctx.fillStyle = ink;
    ctx.fillText(text, x, y);
  };

  const rectOf = (s) => {
    const w = s.w * cam.k;
    const h = s.h * cam.k;
    return { x: sx(s.x) - w / 2, y: sy(s.y) - h / 2, w, h };
  };

  const draw = (now, focus, moving) => {
    ctx.clearRect(0, 0, W, H);
    // Largest first, so small items stay visible
    let speck = null;
    for (let i = last; i >= 0; i--) {
      const s = stops[i];
      if (s.kind === "retina") continue;
      const r = rectOf(s);
      if (r.x > W || r.y > H || r.x + r.w < 0 || r.y + r.h < 0) continue;
      if (Math.max(r.w, r.h) < 5) {
        // Only from the tanks up: among the smaller items the ring would cover its neighbours
        if (!speck && s.w > 0.1) speck = { i, x: r.x, y: r.y };
        continue;
      }
      if (r.w > 60 * W) continue;
      if (s.kind === "gap") {
        drawPitch(r);
      } else if (media[i].ready()) {
        const [mw, mh] = media[i].size();
        ctx.save();
        if (s.kind === "video") {
          ctx.beginPath();
          if (s.round) ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, 7);
          else ctx.roundRect(r.x, r.y, r.w, r.h, Math.min(10, r.w / 30));
          ctx.clip();
        }
        // Only the visible part of the picture is sent to the canvas
        const x0 = Math.max(r.x, 0);
        const y0 = Math.max(r.y, 0);
        const x1 = Math.min(r.x + r.w, W);
        const y1 = Math.min(r.y + r.h, H);
        const fx = mw / r.w;
        const fy = mh / r.h;
        ctx.drawImage(media[i].el, (x0 - r.x) * fx, (y0 - r.y) * fy, (x1 - x0) * fx, (y1 - y0) * fy, x0, y0, x1 - x0, y1 - y0);
        ctx.restore();
      }
      if (s.kind === "artery") drawArtery(now, moving, r);
      if (i !== focus && r.w > 40 && r.x + r.w / 2 > area.x + 30 && r.x + r.w < W + 40 && r.y + r.h < area.y + area.h + 24) {
        label(nameOf(s), r.x + r.w / 2, r.y + r.h + 18);
      }
    }
    drawRetina(now, moving);
    drawPerson();
    const retinaWidth = 0.0116 * cam.k;
    if (focus > 1 && retinaWidth > 40 && sx(0.0047) > area.x + 40 && sx(-0.0069) < W) label("Retinal network", sx(-0.0011), sy(0.0096) + 18);
    if (speck) {
      // Everything smaller than a few pixels is shown as one ring
      ctx.beginPath();
      ctx.arc(speck.x, speck.y, 9, 0, 7);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(speck.x, speck.y, 1.6, 0, 7);
      ctx.fillStyle = accent;
      ctx.fill();
      if (speck.x > area.x + 30 && speck.x < W - 10) label(`${nameOf(stops[speck.i])} and smaller`, speck.x, speck.y - 18);
    }
  };

  /* Card, scale bar and ruler */

  let shown = -1;
  const fillCard = (i) => {
    const s = stops[i];
    $(".rh-scale-size").textContent = s.size;
    $(".rh-scale-name").textContent = s.label;
    $(".rh-scale-note").textContent = s.size_note;
    $(".rh-scale-text").textContent = s.text;
    const link = $(".rh-scale-link");
    link.hidden = !s.project;
    if (s.project) link.href = document.querySelector(`#scale-list a[href$="/${s.project}/"]`).href;
  };
  const showCard = (i) => {
    if (i === shown) return;
    shown = i;
    fillCard(i);
    dots.forEach((d, j) => (j === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
  };

  const formatLength = (m) => {
    const [f, u] = m >= 1000 ? [1e-3, "km"] : m >= 1 ? [1, "m"] : m >= 0.01 ? [100, "cm"] : m >= 0.001 ? [1000, "mm"] : [1e6, "µm"];
    return `${Number((m * f).toPrecision(3))} ${u}`;
  };
  const updateScaleBar = () => {
    const target = Math.min(140, W * 0.3) / cam.k;
    const p = 10 ** Math.floor(Math.log10(target));
    const nice = [5, 2, 1].map((n) => n * p).find((n) => n <= target * 1.0001);
    $(".rh-scale-bar i").style.width = `${nice * cam.k}px`;
    $(".rh-scale-bar span").textContent = formatLength(nice);
  };
  // Ruler position from the width of the view, on a logarithmic scale
  const rulerAt = (k) => {
    const [a, b] = [Math.log(zoom[0]), Math.log(zoom[last])];
    return clamp((Math.log(k) - a) / (b - a), 0, 1) * 100;
  };
  const placeDots = () => dots.forEach((d, i) => (d.style.left = `${rulerAt(zoom[i])}%`));

  /* Loop */

  let current = null;
  let visible = false;
  let raf = 0;
  const frame = (now) => {
    raf = visible ? requestAnimationFrame(frame) : 0;
    if (!W) return;
    const target = progress();
    const before = current;
    if (current === null || reduceMotion.matches) current = target;
    current += (target - current) * 0.16;
    if (Math.abs(target - current) < 0.0005) current = target;
    const moving = !reduceMotion.matches;
    const focus = Math.round(current);
    media.forEach((m, i) => {
      if (!m || !m.video) return;
      const near = Math.abs(current - i) < 0.85;
      if (near && moving && m.video.paused) m.video.play().catch(() => {});
      else if ((!near || !moving) && !m.video.paused) m.video.pause();
    });
    if (!moving && !dirty && before === current) return;
    dirty = false;
    cam = cameraAt(current);
    showCard(focus);
    // The text fades while the view travels between two stops
    card.style.opacity = 1 - 0.85 * Math.sin(Math.PI * ease(current - Math.floor(current)));
    marker.style.left = `${rulerAt(cam.k)}%`;
    updateScaleBar();
    draw(now, focus, moving);
  };

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
    if (!visible) media.forEach((m) => m && m.video && m.video.pause());
  }).observe(stage);

  /* Controls */

  let tour = 0;
  const stopTour = () => {
    clearTimeout(tour);
    tour = 0;
    playButton.textContent = "▶ tour";
    playButton.setAttribute("aria-pressed", "false");
  };
  const tourStep = (i) => {
    scrollToStop(i);
    tour = i < last ? setTimeout(() => tourStep(i + 1), 7000) : setTimeout(stopTour, 1000);
  };
  playButton.addEventListener("click", () => {
    if (tour) return stopTour();
    playButton.textContent = "❚❚ stop";
    playButton.setAttribute("aria-pressed", "true");
    const at = Math.round(progress());
    tourStep(at >= last ? 0 : at + (progress() > 0.05 ? 1 : 0));
    if (at === 0 && progress() <= 0.05) {
      clearTimeout(tour);
      tour = setTimeout(() => tourStep(1), 2500);
    }
  });
  ["wheel", "touchstart", "keydown"].forEach((type) =>
    window.addEventListener(
      type,
      (e) => {
        const onButton = e.target instanceof Element && e.target.closest(".rh-scale-play");
        if (tour && (type === "wheel" || !onButton)) stopTour();
      },
      { passive: true }
    )
  );
  dots.forEach((d, i) =>
    d.addEventListener("click", () => {
      stopTour();
      scrollToStop(i);
    })
  );
  root.querySelectorAll("[data-step]").forEach((b) =>
    b.addEventListener("click", () => {
      stopTour();
      const step = Number(b.dataset.step);
      scrollToStop(step > 0 ? Math.floor(progress() + 0.05) + 1 : Math.ceil(progress() - 0.05) - 1);
    })
  );

  const resize = () => {
    measureCard();
    layout();
    placeDots();
  };
  let width = 0;
  new ResizeObserver(() => {
    // The address bar of a phone changes the height while scrolling; the text only needs measuring when the width changes
    if (stage.clientWidth !== width) {
      width = stage.clientWidth;
      resize();
    } else {
      layout();
      placeDots();
    }
  }).observe(stage);
  showCard(0);
  resize();
  if (document.fonts) document.fonts.ready.then(resize);
})();
