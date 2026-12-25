/* 3D without a video card, only CSS: a certificate as a plate with a back side, a skill chip that rises from the board.
   For main.js: lift3d.plate(photo button), lift3d.chip(chip), lift3d.close() */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let now = null; // what is open

  /* a value that moves to its target like a soft spring */
  function spring(v, power = 90, brake = 17) {
    return {
      v,
      to: v,
      s: 0,
      step(dt) {
        this.s += ((this.to - this.v) * power - this.s * brake) * dt;
        this.v += this.s * dt;
        return Math.abs(this.to - this.v) + Math.abs(this.s) * 0.05;
      },
    };
  }
  function loop(springs, draw) {
    let last = 0,
      on = false;
    const frame = (t) => {
      const dt = Math.min(0.032, (t - (last || t)) / 1000);
      last = t;
      let move = 0;
      springs.forEach((s) => (move = Math.max(move, reduce.matches ? ((s.v = s.to), (s.s = 0)) : s.step(dt))));
      draw();
      if (move > 0.0006) requestAnimationFrame(frame);
      else on = false;
    };
    return () => {
      if (on) return;
      on = true;
      last = 0;
      requestAnimationFrame(frame);
    };
  }

  /* a calm way from one value to another in a given time; it ends exactly at the target */
  const soft = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function tween(ms, draw, done) {
    let last = 0,
      gone = 0,
      dead = false;
    const f = (t) => {
      if (dead) return;
      gone += last ? Math.min(24, t - last) : 0; // a slow frame makes the movement longer, but it never jumps
      last = t;
      const p = reduce.matches ? 1 : Math.min(1, gone / ms);
      draw(soft(p));
      if (p < 1) requestAnimationFrame(f);
      else if (done) done();
    };
    requestAnimationFrame(f);
    return () => (dead = true);
  }
  const mix = (a, b, k) => a + (b - a) * k;

  /* ---------- a certificate ---------- */
  function plate(z) {
    close(true);
    const card = z.closest(".aw,.ev,.r"),
      small = z.querySelector("img"),
      from = small.getBoundingClientRect(),
      d = document.createElement("dialog");
    d.className = "pl";
    d.setAttribute("aria-label", z.dataset.title);
    d.innerHTML = `
      <div class="pl-room"><div class="pl-body">
        <i class="pl-e t"></i><i class="pl-e b"></i><i class="pl-e l"></i><i class="pl-e r"></i>
        <div class="pl-f"><img alt="${small.alt.replace(/"/g, "&quot;")}"><i></i></div>
        <div class="pl-f pl-back"><div class="pl-txt">${card.querySelector(".in").innerHTML}</div></div>
      </div></div>
      <p class="pl-bar"><span>${T("pl.hint")}</span><button type="button" class="btn pl-turn">${T("pl.turn")}</button><button type="button" class="btn pl-close">${T("close")}</button></p>`;
    document.body.append(d);
    const body = d.querySelector(".pl-body"),
      room = d.querySelector(".pl-room"),
      shine = d.querySelector(".pl-f i"),
      img = d.querySelector("img");
    img.src = small.currentSrc || small.src;
    img.draggable = false;
    d.showModal();

    const front = d.querySelector(".pl-f"),
      back = d.querySelector(".pl-back"),
      fit = getComputedStyle(small).objectFit === "contain" ? "min" : "max",
      pos = getComputedStyle(small)
        .objectPosition.split(" ")
        .map((v) => parseFloat(v) / 100);
    let k = 0; // 0: on the card, 1: in the middle of the screen
    const ry = spring(0, 60, 12),
      rx = spring(0, 60, 12),
      ratio = (small.naturalWidth || 4) / (small.naturalHeight || 3);
    let W, H, base, thick;
    function size() {
      const r = room.getBoundingClientRect(),
        mw = Math.min(r.width * 0.86, 860),
        mh = r.height * 0.84;
      W = Math.min(mw, mh * ratio);
      H = W / ratio;
      body.style.width = W + "px";
      body.style.height = H + "px";
      d.style.setProperty("--w", W + "px");
      d.style.setProperty("--h", H + "px");
      thick = clamp(W * 0.03, 11, 22);
      const txt = d.querySelector(".pl-txt");
      let f = clamp(Math.min(W / 24, H / 17), 13.5, 20);
      do
        txt.style.fontSize = f + "px"; // a long text gets a smaller size
      while (txt.scrollHeight > H - 4 && (f -= 0.5) > 9);
      base = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    size();
    // the place on the card: the photo there is cut by its frame, so the plate is cut in the same way when it lands
    let start;
    const land = (r) => {
      const q = Math[fit](r.width / W, r.height / H),
        cx = Math.max(0, W - r.width / q),
        cy = Math.max(0, H - r.height / q);
      start = {
        s: q,
        x: r.left + r.width / 2 - base.x - (pos[0] - 0.5) * cx * q,
        y: r.top + r.height / 2 - base.y - (pos[1] - 0.5) * cy * q,
        cut: [cy * pos[1], cx * (1 - pos[0]), cy * (1 - pos[1]), cx * pos[0]].map((c) => c + 0.6 / q),
      };
    };
    land(from);
    let out = false;
    const draw = () => {
      const q = 1 - k,
        face = Math.cos((rx.v * Math.PI) / 180) * Math.cos((ry.v * Math.PI) / 180) > 0;
      body.style.transform = `translate3d(${start.x * q}px, ${start.y * q}px, 0) scale(${mix(1, start.s, q)}) rotateX(${rx.v}deg) rotateY(${ry.v}deg)`;
      d.style.setProperty("--k", k);
      d.style.setProperty("--th", thick * k + "px");
      front.style.clipPath = q > 0.001 ? `inset(${start.cut.map((c) => c * q + "px").join(" ")})` : "none";
      // only the side that looks at you is drawn, the other one cannot shine through
      front.style.visibility = face ? "visible" : "hidden";
      back.style.visibility = face ? "hidden" : "visible";
      shine.style.backgroundPosition = `${50 + ry.v * 2.2 + rx.v}% 0`;
    };
    const go = loop([ry, rx], () => !out && draw());
    let stop;
    const SIDE = 24,
      turned = () => Math.round((ry.to + SIDE) / 180);
    // at rest the plate stands a little sideways, so its edge can be seen
    const rest = (n = turned()) => {
      ry.to = n * 180 - SIDE;
      rx.to = 9;
      go();
    };
    small.style.visibility = "hidden";
    stop = tween(620, (v) => {
      k = v;
      draw();
    });
    rest(0);
    d.addEventListener("dragstart", (e) => e.preventDefault());

    let drag = null;
    room.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a")) return;
      drag = { x: e.clientX, y: e.clientY, ry: ry.v, rx: rx.v, m: 0, on: !!e.target.closest(".pl-body"), v: 0, t: e.timeStamp };
      room.setPointerCapture(e.pointerId);
    });
    room.addEventListener("pointermove", (e) => {
      if (!drag || !drag.on) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y,
        s = 200 / Math.max(260, W);
      drag.m = Math.max(drag.m, Math.hypot(dx, dy));
      const to = drag.ry + dx * s;
      drag.v = drag.v * 0.6 + ((to - ry.to) / Math.max(8, e.timeStamp - drag.t)) * 0.4;
      drag.t = e.timeStamp;
      ry.to = to;
      rx.to = clamp(drag.rx - dy * s, -65, 65);
      go();
    });
    const up = () => {
      if (!drag) return;
      const g = drag;
      drag = null;
      if (!g.on) return shut();
      if (g.m < 6) return rest(turned() + 1); // a click turns it over
      ry.to += clamp(g.v * 160, -170, 170);
      rest(Math.round((ry.to + SIDE) / 180));
    };
    room.addEventListener("pointerup", up);
    room.addEventListener("pointercancel", up);
    d.querySelector(".pl-turn").onclick = () => rest(turned() + 1);
    d.querySelector(".pl-close").onclick = () => shut();
    d.addEventListener("cancel", (e) => {
      e.preventDefault();
      shut();
    });
    d.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      rest(turned() + (e.key === "ArrowRight" ? 1 : -1));
    });
    const re = () => {
      size();
      land(small.getBoundingClientRect());
      go();
    };
    addEventListener("resize", re);
    function shut() {
      if (out) return;
      out = true;
      stop();
      land(small.getBoundingClientRect());
      const k0 = k,
        y0 = ry.v,
        x0 = rx.v,
        y1 = Math.round(ry.v / 360) * 360;
      stop = tween(
        Math.abs(y1 - y0) > 90 ? 760 : 560,
        (v) => {
          k = mix(k0, 0, v);
          ry.v = mix(y0, y1, v);
          rx.v = mix(x0, 0, v);
          draw();
        },
        end,
      );
    }
    function end() {
      stop();
      out = true;
      small.style.visibility = "";
      removeEventListener("resize", re);
      d.close();
      d.remove();
      if (now && now.el === d) now = null;
      z.focus({ preventScroll: true });
    }
    now = { el: d, shut, end };
  }

  /* ---------- a skill chip ---------- */
  function chip(c) {
    if (now && now.from === c) return close();
    close();
    const wide = innerWidth >= 768,
      k = c.closest(".k"),
      src = wide ? c : k,
      bd = document.querySelector("#bd"),
      a = src.getBoundingClientRect(),
      o = bd.getBoundingClientRect(),
      names = new Set([...k.querySelectorAll("li")].map((l) => l.textContent.trim())),
      used = PROJECTS.map((p) => [p, p.tech.filter((t) => names.has(techName(t))).length])
        .filter((x) => x[1])
        .sort((x, y) => y[1] - x[1])
        .map((x) => x[0]),
      more = used.splice(used.length > 5 ? 4 : 5).length,
      box = document.createElement("div");
    box.className = "up3" + (wide ? "" : " small");
    const links = used
      .map((p) => `<a href="${projectUrl(p.id)}">${esc(p.title)}</a>`)
      .concat(more ? `<a href="index.html#projects">${T("up.more").replace("{n}", more)}</a>` : []);
    box.innerHTML = `<canvas></canvas><div class="up3-h"><h3>${c.querySelector("h3").innerHTML}</h3><p class="s">${c.querySelector(".s").textContent}</p></div>
      <div class="up3-more"><p class="up3-u">${T("up.used")}</p><p class="up3-l">${links.join("")}</p></div>`;
    const hot = src.matches(".on") || c.matches(".on"),
      W = a.width,
      H = a.height;
    box.style.cssText = `left:${a.left - o.left}px;top:${a.top - o.top}px;width:${W}px;z-index:${9 - [...document.querySelectorAll(".ks .k")].indexOf(k)}`; // an upper chip is always above a lower one and its wire
    bd.append(box);
    const cv = box.firstElementChild,
      g = cv.getContext("2d"),
      head = box.children[1],
      title = head.firstElementChild,
      list = box.children[2],
      hh = head.offsetHeight,
      lh = links.length ? list.offsetHeight : 0,
      H1 = Math.max(H, hh + lh + 44),
      // where the text stands: in the middle of the flat chip and in the middle of the raised one
      y0 = wide ? c.querySelector("h3").getBoundingClientRect().top - a.top : (H - hh) / 2,
      y1 = (H1 - hh - lh) / 2;
    // pins of this chip: side and place
    const rows = wide
      ? [...k.querySelectorAll("li")].map((l) => [l.closest(".tl") ? 0 : 1, l.getBoundingClientRect().top - a.top + l.offsetHeight / 2])
      : [...document.querySelectorAll("#pins > .pl, #pins > .pr")]
          .map((e) => [e.classList.contains("pr") ? 1 : 0, e.getBoundingClientRect()])
          .filter(([s, r]) => r.top > a.top && r.bottom < a.bottom && Math.abs(s ? r.left - a.right : r.right - a.left) < 4)
          .map(([s, r]) => [s, r.top + r.height / 2 - a.top]);
    /* the block is one flat drawing, made again for every frame: no 3D layers, so it is smooth on any computer.
       A point at the height z is drawn a little to the left and up, that is why the right and the lower side are seen */
    // the wire that comes from above; it is drawn here from its very start, so it has no seam
    const mid0 = a.left + W / 2,
      above = [...document.querySelectorAll("#wires path")]
        .map((w) => w.getBoundingClientRect())
        .find((w) => w.width < 1 && Math.abs(w.left - mid0) < 2 && w.top < a.top - 20 && w.bottom > a.top),
      from = above ? above.top - a.top : 0;
    const M = 34,
      UP = Math.ceil(Math.max(M, 4 - from)), // the free place above
      DPR = Math.max(1, devicePixelRatio || 1),
      LX = 13, // the shift of the upper face
      LY = 17,
      css = getComputedStyle(document.documentElement),
      rgb = (name) => {
        g.fillStyle = "#000";
        g.fillStyle = css.getPropertyValue(name).trim();
        const h = g.fillStyle;
        return h[0] === "#"
          ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
          : h
              .match(/[\d.]+/g)
              .slice(0, 3)
              .map(Number);
      },
      blend = (p, q, t) => p.map((x, i) => mix(x, q[i], t)),
      str = (p, alpha = 1) => `rgba(${p.map(Math.round).join()},${alpha})`;
    cv.width = Math.round((W + M * 2) * DPR);
    cv.height = Math.round((H1 + M + UP) * DPR);
    cv.style.cssText = `left:${-M}px;top:${-UP}px;width:${W + M * 2}px;height:${H1 + M + UP}px`;
    const INK = rgb("--ink"),
      BG = rgb("--bg"),
      CHIP = rgb("--chip"),
      EDGE = rgb("--edge"),
      WIRE = rgb("--wire");
    let v = 0,
      out = false,
      stop;
    const draw = () => {
      const h = mix(H, H1, v), // it grows down: the heading above stays free
        dx = LX * v,
        dy = LY * v,
        warm = hot ? clamp(1 - v * 3, 0, 1) : 0, // under the mouse the outline is green, it changes softly
        line = str(blend(INK, WIRE, warm)),
        P = (x, y, z) => [x - dx * z, y - dy * z]; // z: 0 the board, 1 the upper face
      let pen = line;
      const face = (pts, fill, edges) => {
        g.beginPath();
        pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
        g.closePath();
        g.fillStyle = str(fill);
        g.fill();
        if (!edges) return;
        g.strokeStyle = pen;
        g.lineWidth = 1;
        g.beginPath();
        for (const [i, j] of edges) {
          g.moveTo(...pts[i]);
          g.lineTo(...pts[j]);
        }
        g.stroke();
      };
      g.setTransform(DPR, 0, 0, DPR, M * DPR, UP * DPR);
      g.clearRect(-M, -UP, W + M * 2, H1 + M + UP);
      g.globalAlpha = wide ? 1 : clamp(v * 16, 0, 1);
      // shadow
      if (v > 0) {
        g.fillStyle = `rgba(0,0,0,${0.18 * v})`;
        g.fillRect(9 * v, 11 * v, W, h);
      }
      // a leg: x goes away from the chip, u and w are the upper and the lower edge of the pin
      const Z = 0.6,
        Q = 0.2,
        low = blend(BG, EDGE, 0.38 * Math.min(1, v * 4)),
        mid = blend(BG, EDGE, 0.22 * Math.min(1, v * 4));
      const leg = (side, y) => {
        const X = (x) => (side ? W + x : -x),
          u = y - 5.5,
          w = y + 5.5,
          end = 15.5,
          A = 6;
        // shoulder, drop, foot; the lines at the bends are not drawn, so a flat leg is one whole pin
        const drop = () =>
          side &&
          face(
            [P(X(A), u, Z), P(X(A), w, Z), P(X(A), w, Q), P(X(A), u, Q)],
            mid,
            v > 0.02
              ? [
                  [0, 3],
                  [1, 2],
                ]
              : null,
          );
        face([P(X(-0.5), u, Z), P(X(A), u, Z), P(X(A), w, Z), P(X(-0.5), w, Z)], BG, [
          [0, 1],
          [3, 2],
        ]);
        drop();
        face([P(X(A), u, Q), P(X(end), u, Q), P(X(end), w, Q), P(X(A), w, Q)], BG, [
          [0, 1],
          [1, 2],
          [3, 2],
        ]);
        if (v < 0.02) return;
        const lower = [
          P(X(-0.5), w, Z),
          P(X(A), w, Z),
          P(X(A), w, Q),
          P(X(end), w, Q),
          P(X(end), w, 0),
          P(X(A - 3), w, 0),
          P(X(A - 3), w, Z - Q),
          P(X(-0.5), w, Z - Q),
        ];
        face(lower, low, lower.map((_, i) => [i, (i + 1) % 8]).slice(0, 7));
        if (side)
          face([P(X(end), u, Q), P(X(end), w, Q), P(X(end), w, 0), P(X(end), u, 0)], mid, [
            [0, 3],
            [3, 2],
            [1, 2],
          ]);
      };
      pen = str(INK);
      rows.filter((r) => !r[0]).forEach((r) => leg(0, r[1]));
      const T = [P(0.5, 0.5, 1), P(W - 0.5, 0.5, 1), P(W - 0.5, h - 0.5, 1), P(0.5, h - 0.5, 1)],
        B = [null, P(W - 0.5, 0.5, 0), P(W - 0.5, h - 0.5, 0), P(0.5, h - 0.5, 0)];
      if (v > 0) {
        face([T[1], B[1], B[2], T[2]], blend(CHIP, EDGE, 0.3), [
          [0, 1],
          [1, 2],
          [2, 3],
        ]);
        face([T[3], T[2], B[2], B[3]], blend(CHIP, EDGE, 0.42), [
          [1, 2],
          [2, 3],
          [3, 0],
        ]);
      }
      rows.filter((r) => r[0]).forEach((r) => leg(1, r[1]));
      face(T, CHIP);
      // outline of the upper face, with the half circle
      const [x, y] = T[0],
        [x2, y2] = T[2],
        m = (x + x2) / 2;
      g.strokeStyle = line;
      g.lineWidth = 1 + warm;
      const e = warm / 2; // the green outline is thicker to the outside
      g.beginPath();
      if (wide) {
        g.moveTo(m - 12.5, y - e);
        g.lineTo(x - e, y - e);
      } else {
        g.moveTo(m, y - e);
        g.lineTo(x - e, y - e);
      }
      g.lineTo(x - e, y2 + e);
      g.lineTo(x2 + e, y2 + e);
      g.lineTo(x2 + e, y - e);
      g.lineTo(wide ? m + 12.5 : m, y - e);
      g.stroke();
      if (wide) {
        g.beginPath();
        g.arc(m, y - 0.5, 12.5, 0, Math.PI);
        g.fillStyle = str(BG);
        g.fill();
        g.stroke();
        g.fillStyle = str(BG);
        g.fillRect(m - 12, y - 1.5 - e, 24, 2 + e);
        // the wire stays joined to the half circle: it turns by 45 degrees to the place where the chip is now
        if (above) {
          const x0 = W / 2,
            y9 = y - 0.5 - e;
          g.fillStyle = str(BG);
          g.fillRect(x0 - 2.5, from + 2, 5, y9 - from - 2);
          g.strokeStyle = str(WIRE);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x0, from);
          g.lineTo(x0, y - 8 - dx);
          if (dx) g.lineTo(x0 - dx, y - 8);
          g.lineTo(x0 - dx, y + 11.5);
          g.stroke();
        }
      }
      head.style.transform = `translate(${-dx}px, ${mix(y0, y1, v) - dy}px)`;
      list.style.transform = `translate(${-dx}px, ${mix(y0, y1, v) + hh - dy}px)`;
      list.style.opacity = clamp(v * 2.5 - 1.5, 0, 1);
      list.style.visibility = v > 0.6 ? "visible" : "hidden";
      title.style.color = warm ? line : "";
      if (!wide) head.style.opacity = clamp(v * 5 - 0.4, 0, 1);
    };
    draw();
    stop = tween(460, (q) => {
      v = q;
      draw();
    });
    // a click on the chip puts it back, a click on a link opens the project
    box.addEventListener("click", (e) => !e.target.closest("a") && shut());
    const outside = (e) => {
      if (!box.contains(e.target) && !src.contains(e.target)) shut();
    };
    const key = (e) => e.key === "Escape" && shut();
    addEventListener("resize", end);
    document.addEventListener("click", outside, true);
    document.addEventListener("keydown", key);
    c.setAttribute("aria-expanded", "true");
    function shut() {
      if (out) return;
      out = true;
      stop();
      const v0 = v;
      stop = tween(
        400,
        (q) => {
          v = mix(v0, 0, q);
          draw();
        },
        end,
      );
    }
    function end() {
      stop();
      out = true;
      removeEventListener("resize", end);
      document.removeEventListener("click", outside, true);
      document.removeEventListener("keydown", key);
      // the mouse is over the flat chip again: its own outline comes in the same moment
      if (hot && box.matches(":hover")) c.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
      box.remove();
      c.setAttribute("aria-expanded", "false");
      if (now && now.el === box) now = null;
    }
    now = { el: box, from: c, shut, end };
  }

  function close(fast) {
    if (now) fast ? now.end() : now.shut();
  }
  window.lift3d = { plate, chip, close };
})();
