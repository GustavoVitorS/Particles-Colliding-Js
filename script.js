function bindUI(adjust, freeze) {
  const slider = document.getElementById("amount"),
    pause = document.getElementById("pause"),
    fold = document.getElementById("fold"),
    bar = document.getElementById("controls");
  let stop = false;
  slider.oninput = () => {
    adjust(+slider.value / 100);
    document.querySelector("output").textContent = slider.value + "%";
  };
  pause.onclick = () => {
    stop = !stop;
    freeze(stop);
    pause.title = stop ? "Retomar" : "Pausar";
    pause.setAttribute("aria-label", pause.title);
    pause.textContent = stop ? "▶" : "Ⅱ";
  };
  fold.onclick = () => {
    bar.hidden = !bar.hidden;
    fold.setAttribute("aria-expanded", String(!bar.hidden));
    fold.textContent = bar.hidden ? "⌃" : "⌄";
    fold.title = bar.hidden ? "Mostrar controles" : "Ocultar controles";
    fold.setAttribute("aria-label", fold.title);
  };
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === "Space" && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      pause.click();
    }
    if (e.code === "KeyH") fold.click();
  });
}

// Send an impulse through bouncing discs. Drag to push them and adjust their travel speed.
("use strict");
(() => {
  const canvas = document.querySelector("#view"),
    g = canvas.getContext("2d", { alpha: false });
  const { PI, sin, cos, abs, sqrt, floor, hypot, max, min, atan2 } = Math,
    TAU = PI * 2;
  const frac = (x) => x - floor(x),
    rnd = (i) => frac(sin(i * 391.37 + 4.17) * 49531),
    lim = (x, a = 0, b = 1) => max(a, min(b, x));
  const hue = (h, l = 65, a = 1) => "hsla(" + h + ",96%," + l + "%," + a + ")";
  const colors = ["#51eeff", "#8e79ff", "#ff5da7", "#ffd46e", "#83ffd1"];
  let X,
    Y,
    scale,
    t = 0,
    dt = 0,
    s = 0.5,
    px = 0,
    py = 0,
    mx = 0,
    my = 0,
    down = false,
    active = false,
    burst = 0,
    clicks = 0,
    paused = false,
    frame,
    last,
    age = 0;
  const keys = new Set(),
    state = {};
  function dot(x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  function line(a, b, x, y, c, w = 1) {
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(x, y);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  function ring(x, y, r, c, w = 1) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  function halo(x, y, r, c) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, c);
    grad.addColorStop(1, "transparent");
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function spark(x, y, r, c) {
    halo(x, y, r * 4, c);
    dot(x, y, r, c);
    dot(x, y, r * 0.43, "white");
  }

  function sky(a = "#111337", b = "#020411") {
    let fill = g.createLinearGradient(0, -Y, 0, Y);
    fill.addColorStop(0, a);
    fill.addColorStop(1, b);
    g.fillStyle = fill;
    g.fillRect(-X, -Y, X * 2, Y * 2);
  }

  function text(str, x, y, size, c, align = "center", font = "monospace") {
    g.font = "bold " + size + "px " + font;
    g.textAlign = align;
    g.fillStyle = c;
    g.fillText(str, x, y);
  }
  function scene() {
    sky("#071421", "#040717");
    const balls = (state.balls ??= Array.from({ length: 52 }, (_, i) => ({
      x: X * (rnd(i) * 1.8 - 0.9),
      y: Y * (rnd(154 + i) * 1.8 - 0.9),
      u: 235 * cos(i),
      v: 235 * sin(i),
      r: 12 + 24 * rnd(i + 80),
      heat: 0,
    })));
    for (let [i, b] of balls.entries()) {
      for (let j = 0; j < i; j++) {
        let c = balls[j],
          x = c.x - b.x,
          y = c.y - b.y,
          d = hypot(x, y) || 0.01;
        if (d > b.r + c.r) continue;
        x /= d;
        y /= d;
        let vel = max(0, (b.u - c.u) * x + (b.v - c.v) * y),
          shift = (b.r + c.r - d) * 0.5;
        b.x -= x * shift;
        b.y -= y * shift;
        c.x += x * shift;
        c.y += y * shift;
        b.u -= vel * x;
        c.u += vel * x;
        b.v -= vel * y;
        c.v += vel * y;
        b.heat = c.heat = 1;
      }
      let d = hypot(b.x - mx, b.y - my) || 1,
        force = (burst + Number(down)) * max(0, 320 - d) * dt * 13;
      b.u += (force * (b.x - mx)) / d;
      b.v += (force * (b.y - my)) / d;
      let k = lim(240 / (hypot(b.u, b.v) || 1), 0.95, 1.05);
      b.u *= k;
      b.v *= k;
      let dx = dt * (0.2 + s * 2);
      b.x += b.u * dx;
      b.y += b.v * dx;
      if (abs(b.x) > X - b.r) {
        b.x = lim(b.x, b.r - X, X - b.r);
        b.u *= -1;
      }
      if (abs(b.y) > Y - b.r) {
        b.y = lim(b.y, b.r - Y, Y - b.r);
        b.v *= -1;
      }
      b.heat = max(0, b.heat - dt * 2);
      const color = hue(140 + i * 3 - b.heat * 95, 64);
      line(b.x, b.y, b.x - b.u * 0.18, b.y - b.v * 0.18, hue(149 + i * 3, 65, 0.26), b.r * 0.81);
      spark(b.x, b.y, b.r * 0.74, color);
      ring(b.x, b.y, b.r + 22 * b.heat, color, 2);
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const d = min(devicePixelRatio || 1, 2, sqrt(3000000 / (w * h)));
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    scale = min(w, h) / 1000;
    X = w / (2 * scale);
    Y = h / (2 * scale);
    paint(0);
  }
  function paint(delta) {
    dt = delta;
    t += dt;
    age += dt;
    burst = max(0, burst - dt * 1.15);
    if (!down && age > 3) active = false;
    px += ((active ? mx : 0) - px) * (1 - Math.exp(-dt * 10));
    py += ((active ? my : 0) - py) * (1 - Math.exp(-dt * 10));
    g.save();
    g.setTransform(
      canvas.width / (2 * X),
      0,
      0,
      canvas.height / (2 * Y),
      canvas.width / 2,
      canvas.height / 2,
    );
    g.lineCap = "round";
    g.lineJoin = "round";
    scene();
    g.restore();
  }
  function tick(now) {
    if (now - last >= 15) {
      paint(min(0.05, (now - last) / 1000));
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function locate(e) {
    mx = e.clientX / scale - X;
    my = e.clientY / scale - Y;
    active = true;
    age = 0;
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    locate(e);
    down = true;
    burst = 1;
    clicks++;
  };
  canvas.onpointermove = locate;
  canvas.onlostpointercapture =
    canvas.onpointercancel =
    canvas.onpointerup =
      () => {
        down = false;
      };
  window.addEventListener("blur", () => {
    down = false;
    keys.clear();
  });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("keydown", (e) => keys.add(e.key));
  window.addEventListener("keyup", (e) => keys.delete(e.key));
  window.addEventListener("resize", resize);
  bindUI(
    (value) => {
      s = value;
      if (paused) paint(0);
    },
    (stop) => {
      paused = stop;
      sync();
    },
  );
  resize();
  sync();
})();
