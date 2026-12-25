/* The board. Chips are normal HTML. This file measures them, draws the traces between them
   and sends a current along those traces when a menu item is clicked. The page itself is made in main.js.
   For main.js: board.route() draws everything again, board.goTo(number) runs the current to a section,
   board.leave(page) moves the wires of the menu before the page changes, board.enter() starts on the new page,
   board.place(number) says where a section begins. */
(() => {
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bd = $("#bd"),
    fan = $("#fan"),
    top_ = $("#top"),
    nav = $$(".hd nav a[data-sec]");
  let PAGE,
    secs,
    wires,
    leaving = false;
  // home: a menu wire for every section. Project and repositories: the wire of Projects goes to all headings. CV: no wires
  function setup() {
    PAGE = document.body.dataset.page;
    wires = $("#wires");
    secs = PAGE === "home" ? nav.map((a) => $("#" + a.dataset.sec)) : [];
    if (PAGE === "project" || PAGE === "repos") secs[1] = bd;
    if (PAGE === "404") secs[0] = bd;
  }
  const HEADS = "h1.hh,h2",
    root = document.documentElement,
    still = matchMedia("(prefers-reduced-motion:reduce)");
  let nets = [],
    heads = [],
    phone = false,
    parts = new Map();
  const mark = (e, cls, on) => [e, ...(parts.get(e) || [])].forEach((x) => x.classList.toggle(cls, on));
  const NEVER = 1e9; // the current does not run on a wire that starts so far
  const NOTCH = 13; // radius of the half circle on top of the skill and project chips
  /* 1. Measuring helpers, all in board coordinates */
  let O;
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return {
      l: r.left - O.left,
      t: r.top - O.top,
      r: r.right - O.left,
      b: r.bottom - O.top,
      w: r.width,
      h: r.height,
      cx: (r.left + r.right) / 2 - O.left,
      cy: (r.top + r.bottom) / 2 - O.top,
      el,
      in: r.top - O.top + (el.matches(".pj,.k>.c") ? NOTCH - 1 : 0),
    };
  }; // in: where a wire from above ends
  // only straight lines and 45 degree turns: every right corner is cut by the same length on both sides
  const C = 10;
  function chamfer(p, c = C) {
    const q = [p[0]],
      far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]),
      to = (a, b, k) => {
        const L = far(a, b) || 1;
        return [a[0] + ((b[0] - a[0]) * k) / L, a[1] + ((b[1] - a[1]) * k) / L];
      };
    for (let i = 1; i < p.length - 1; i++) {
      const [a, b, d] = [p[i - 1], p[i], p[i + 1]];
      if (Math.abs((a[0] - b[0]) * (d[0] - b[0]) + (a[1] - b[1]) * (d[1] - b[1])) > 0.5) {
        q.push(b);
        continue;
      }
      const k = Math.min(c, far(a, b) / (i === 1 ? 1 : 2), far(b, d) / (i === p.length - 2 ? 1 : 2));
      q.push(to(b, a, k), to(b, d, k));
    }
    q.push(p[p.length - 1]);
    return q;
  }
  const length = (p) => p.reduce((s, a, i) => (i ? s + Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0), 0);
  // every wire is put on whole screen pixels, so all wires have the same thickness at any screen scale (110%, 125%...)
  const grid = (v, o) => {
    const d = devicePixelRatio || 1;
    return Math.round((v + o) * d) / d - o;
  };
  const gx = (v) => grid(v, O.left + scrollX),
    gy = (v) => grid(v, O.top + scrollY);
  const path = (p, X = gx, Y = gy) => "M" + p.map((a) => X(a[0]).toFixed(3) + " " + Y(a[1]).toFixed(3)).join("L");

  /* 2. Routing. Every trace knows how far from the menu wire it starts, so the current can split.
   Chips have an even number of equal pins; one wire joins one pin to one pin.
   Parts with one contact on a side (certificates, contacts, long thin blocks) have a short lead */
  const PIN = 12,
    LEN = 16,
    LEAD = 20,
    SHORT = 8; // pin width and length, lead width and length
  const even = (a, len, n) => Array.from({ length: n }, (_, k) => a + (len * (k + 0.5)) / n);
  function route() {
    if (leaving) return; // the old page is on its way out, the new one is not ready
    O = bd.getBoundingClientRect();
    phone = innerWidth < 768;
    nets = [];
    let foot = null;
    const pins = [],
      marks = [],
      dots = [];
    let label;
    const css = getComputedStyle(root),
      pitch = parseFloat(css.getPropertyValue("--pitch")),
      W = O.width;
    const lane = (i) => (phone ? 16 : W - pitch * (6 - i) - 14),
      right = W - parseFloat(getComputedStyle(bd).paddingRight),
      HB = top_.offsetHeight,
      cx = right + 16;
    // pins on side s (t b l r) of chip b at the places in list. The side that touches the chip has no border: the chip's own border is the wall
    const legs = (b, s, list, w = PIN, h = LEN) => {
      list.forEach((v) =>
        pins.push([
          b.el,
          s,
          ...(s === "t"
            ? [v - w / 2, b.t - h, w, h + 1]
            : s === "b"
              ? [v - w / 2, b.b - 1, w, h + 1]
              : s === "l"
                ? [b.l - h, v - w / 2, h + 1, w]
                : [b.r - 1, v - w / 2, h + 1, w]),
        ]),
      );
      return list;
    };
    const lead = (b, s, v = s === "t" || s === "b" ? b.cx : b.cy) => legs(b, s, [v], LEAD, SHORT);
    // for every place in A the nearest free place in B
    const pair = (A, B) => {
      const u = new Set();
      return A.map((a) => {
        const v = [...B].filter((q) => !u.has(q)).sort((q, z) => Math.abs(q - a) - Math.abs(z - a))[0];
        u.add(v);
        return [a, v];
      });
    };
    const across = (b, n) => even(b.l, b.w, n),
      down = (b, n) => even(b.t, b.h, n);
    secs.forEach((sec, i) => {
      const N = { i, x: lane(i), lines: [], hit: [] };
      nets[i] = N;
      const add = (pts, from, el) => {
        const q = chamfer(pts),
          len = length(q);
        N.lines.push({ q, from, len, el });
        if (el) N.hit.push([from + len, el]);
        return from + len;
      };
      // a wire between a pin at (a,y1) and a pin at (b,y2), it turns at height my
      const link = (a, y1, b, y2, my, from, el) =>
        add(
          Math.abs(a - b) < 0.5
            ? [
                [b, y1],
                [b, y2],
              ]
            : [
                [a, y1],
                [a, my],
                [b, my],
                [b, y2],
              ],
          from,
          el,
        );
      // a branch leaves a line straight, like a cross or a T
      const fork = (x, y, rest, from, el) => add([[x, y], ...rest], from, el);
      // the end of a line turns by 45 degrees. (dx,dy) is the way the current runs in that line
      const bend = (x, y, dx, dy, rest, from, el, c = C) => {
        const [u, v] = rest[0],
          L = Math.hypot(u - x, v - y) || 1;
        return add([[x - dx * c, y - dy * c], [x + ((u - x) / L) * c, y + ((v - y) / L) * c], ...rest], from, el);
      };
      let part = sec,
        h2 = $(HEADS, sec),
        y;
      const id = PAGE === "home" ? sec.id : "";
      const ground = (x, y1, y2, from) => {
        add(
          [
            [x, y1],
            [x, y2],
          ],
          from,
        );
        [20, 13, 6].forEach((h, n) => marks.push(`M${x - h} ${y2 + n * 7}H${x + h}`));
      };
      if (phone) {
        const c = 8,
          heads2 = $$(HEADS, sec),
          stop = id === "skills" ? box($("#languages")).t : Infinity,
          side = (v, x, el) => {
            fork(16, v, [[x, v]], v > stop ? NEVER : Math.max(0, v - c - N.y), el);
            if (!foot || v > foot.v) foot = { v, x, l: N.lines[N.lines.length - 1] };
          };
        {
          const m = $(".main", sec) || h2,
            b = box(m);
          N.y = (m === h2 ? b.t + 26 : even(b.t, b.h, 4)[0]) - c;
        }
        heads2.forEach((h) => {
          const b = box(h);
          side(b.t + 26, b.l - 6, h);
        });
        const cells = $$(".r,.f,.stat", sec).map(box);
        cells.forEach((b) => {
          lead(b, "t");
          if (b.el.matches(".r")) lead(b, "b");
          const ry = b.t - 24,
            far = Math.max(...cells.filter((q) => q.t === b.t).map((q) => q.cx));
          if (b.l < 70) side(ry, far - c);
          const f = ry - N.y + b.cx - 24;
          b.cx === far ? bend(b.cx, ry, 1, 0, [[b.cx, b.t]], f, b.el, c) : fork(b.cx, ry, [[b.cx, b.t]], f, b.el);
        });
        $$(".main,.ph,.hl,.pj,.ed,.aw,.ev,.k,.bx,.lc,.rp", sec)
          .filter((e) => e.offsetParent)
          .forEach((e) => {
            const b = box(e);
            if (b.l > 70) return;
            if (e.matches(".hl:nth-child(2),.aw+.aw")) {
              const u = box(e.previousElementSibling),
                X = [b.cx - 24, b.cx + 24];
              legs(u, "b", X);
              legs(b, "t", X).forEach((x) =>
                add(
                  [
                    [x, u.b],
                    [x, b.t],
                  ],
                  Math.max(0, u.t - N.y + 60),
                  e,
                ),
              );
            }
            const one = e.matches(".ev,.low"),
              L = one ? [b.t + Math.min(44, b.h / 2)] : b.h > 200 ? down(b, 4) : [b.cy - 22, b.cy + 22];
            const put = one ? lead : legs,
              V = one ? L[0] : L;
            put(b, "l", V);
            put(b, "r", V);
            if (e.matches(".hl:nth-child(2),.aw+.aw")) return;
            side(L[0], b.l, e);
          });
        {
          const b = $$(".k", sec).map(box).pop();
          if (b) ground(b.cx, b.b, b.b + 24, 0);
        }
        return;
      }
      if (id === "about") {
        // me > Winner > 3rd place; the photo side feeds the projects
        const p = box($(".ph")),
          m = box($(".main")),
          [win, third, count, ml, res] = $$(".hl").map(box),
          wide = p.t < m.b,
          flat = count.t < third.t + 5;
        // chips that stand one under another use the same places for the pins, so the wires go straight
        const mx = across(m, 12),
          under = (b) => {
            const L = mx.filter((v) => v > b.l + 12 && v < b.r - 12);
            return L.length % 2 ? L.slice(1) : L;
          },
          px = wide ? across(p, 6) : under(p),
          py = down(p, 6);
        legs(m, "t", mx);
        legs(m, "b", mx);
        for (const s of "tb") legs(p, s, px);
        for (const s of "lr") legs(p, s, py);
        y = py[0];
        N.y = y - C;
        const d = bend(N.x, y, 0, 1, [[p.r, y]], 0, p.el);
        let e;
        // +5V on the first pin of the name chip
        {
          const v = mx[0],
            t = m.t - LEN - 16;
          marks.push(`M${v} ${m.t - LEN}V${t}M${v - 13} ${t}H${v + 13}`);
          label = [v, t - 7, "+5V"];
        }
        if (wide) {
          const g = (p.l + m.r) / 2; // four wires from the left pins of the photo go round to the top and bottom pins of the name chip
          [
            [0, g + 7, m.t, -46, 9],
            [1, g - 7, m.t, -32, 11],
            [5, g + 7, m.b, 46, 9],
            [4, g - 7, m.b, 32, 11],
          ].forEach(
            ([k, x, edge, dy, t]) =>
              (e = add(
                [
                  [p.l, py[k]],
                  [x, py[k]],
                  [x, edge + dy],
                  [mx[t], edge + dy],
                  [mx[t], edge],
                ],
                d + 40,
                m.el,
              )),
          );
        } else
          [px[1], px[3]].forEach(
            (v) =>
              (e = add(
                [
                  [v, p.t],
                  [v, m.b],
                ],
                d + 40,
                m.el,
              )),
          );
        const wx = under(win),
          tx = wide ? across(third, 6) : under(third),
          kx = wide && Math.abs(count.w - p.w) < 2 ? px : flat ? across(count, 6) : wide ? across(count, 12) : under(count);
        [
          [win, wx],
          [third, tx],
          [count, kx],
        ].forEach(([b, x]) => {
          legs(b, "t", x);
          legs(b, "b", x);
        });
        (wide ? [1, 3] : [0, 2]).forEach(
          (k) =>
            (e = add(
              [
                [wx[k], m.b],
                [wx[k], win.t],
              ],
              e + 60,
              win.el,
            )),
        );
        // the grant is a result of Ideas Shield: two wires go under the gap from Winner to 3rd place
        const z = wx.length - 1;
        [
          [z, 0, 30],
          [z - 2, 2, 43],
        ].forEach(([a, b, h]) =>
          add(
            [
              [wx[a], win.b],
              [wx[a], win.b + h],
              [tx[b], win.b + h],
              [tx[b], third.b],
            ],
            e + 60,
            third.el,
          ),
        );
        if (flat) [1, 4].forEach((k) => (e = link(px[k], p.b, kx[k], count.t, (p.b + count.t) / 2, d + 160, count.el)));
        else {
          const v = tx[tx.length - 1];
          const [, to] = pair([v], kx)[0];
          e = link(v, third.b, to, count.t, count.t - 26, e + 260, count.el);
        }
        // the two long blocks have one pin on each side; one wire comes down between them and splits
        for (const b of [ml, res]) for (const s of "lr") lead(b, s);
        const x = (ml.r + res.l) / 2,
          c = flat ? kx[0] : pair([x - 30], kx)[0][1],
          my = flat ? ml.t - 18 : (count.b + ml.t) / 2 + 6;
        e = add(
          Math.abs(c - x) < 1
            ? [
                [x, count.b],
                [x, ml.cy],
              ]
            : [
                [c, count.b],
                [c, my],
                [x, my],
                [x, ml.cy],
              ],
          e + 60,
        );
        fork(x, ml.cy, [[ml.r, ml.cy]], e, ml.el);
        fork(x, ml.cy, [[res.l, ml.cy]], e, res.el);
        return;
      }
      // the menu wire turns into the line of the heading
      let hb;
      const head = (last) => {
        hb = box($("span", h2));
        y = hb.t + hb.h / 2;
        last ? bend(N.x, y, 0, 1, [[hb.r, y]], 0, h2) : fork(N.x, y, [[hb.r, y]], 0, h2);
      };
      if (id) {
        head(id !== "skills");
        N.y = y - C;
      }
      const at = (x, y0 = y) => N.x - x + y0 - y + 4;
      const vis = (s) =>
          $$(s, part)
            .filter((e) => e.offsetParent)
            .map(box),
        rowsOf = (L) => [...new Set(L.map((b) => Math.round(b.t)))].map((t) => L.filter((b) => Math.round(b.t) === t));
      // a branch from the heading line down to (x,to)
      const tap = (x, to, el, y0 = y) => fork(x, y0, [[x, to]], at(x, y0), el);
      // a supply line on the right side: it leaves the heading line, and every rail leaves it to feed one row of parts
      const supply = (groups) => {
        let p;
        groups.forEach(([ry, L], n) => {
          const d = (v) => at(cx) + v - y,
            x0 = Math.min(...L.map((b) => b.cx));
          n
            ? add(
                [
                  [cx, p],
                  [cx, ry - C],
                ],
                d(p),
              )
            : tap(cx, ry - C);
          p = ry - C;
          n === groups.length - 1 ? bend(cx, ry, 0, 1, [[x0 + C, ry]], d(p)) : fork(cx, ry, [[x0 + C, ry]], d(ry));
          L.forEach((b) => {
            const f = d(ry) + cx - b.cx;
            b.d = b.cx === x0 ? bend(b.cx, ry, -1, 0, [[b.cx, b.in]], f - C, b.el) : fork(b.cx, ry, [[b.cx, b.in]], f, b.el);
          });
        });
      };
      // every part feeds the one below it
      const chain = (L, k, el = (b) => b.el) => {
        const last = {};
        L.forEach((b) => {
          const c = Math.round(b.cx),
            u = last[c];
          if (u)
            b.d = add(
              [
                [b.cx, u.b],
                [b.cx, b.in],
              ],
              (u.d || 0) + u.h * k,
              el(b),
            );
          last[c] = b;
        });
        return Object.values(last);
      };
      // two chips side by side: the right one is on the line at the right side, the left one hangs on the right one
      const couple = (a, b) => {
        const v = down(a, 2);
        for (const q of [a, b]) {
          legs(q, "l", v);
          legs(q, "r", v);
        }
        const e = fork(
          cx,
          y,
          [
            [cx, v[0]],
            [b.r, v[0]],
          ],
          at(cx),
          b.el,
        );
        v.forEach((q) =>
          add(
            [
              [b.l, q],
              [a.r, q],
            ],
            e + 120,
            a.el,
          ),
        );
      };
      // a row (or rows) of cards with one contact on the top and one on the bottom
      const cards = (L, up) => {
        if (!L.length) return;
        L.forEach((b) => {
          lead(b, "t");
          lead(b, "b");
        });
        supply([[L[0].t - up, rowsOf(L)[0]]]);
        chain(L, 0.5);
      };
      if (!id) {
        const main = vis(".main")[0],
          ph = vis(".ph")[0],
          list = $$("section", sec).filter((e) => $(HEADS, e));
        N.y = 0;
        if (!list.length) {
          // page not found: the wire to the chip is broken
          const v = down(main, 6);
          legs(main, "l", v);
          legs(main, "r", v);
          y = v[2];
          N.y = y - C;
          const m = (main.r + N.x) / 2;
          bend(N.x, y, 0, 1, [[m + 26, y]], 0);
          add(
            [
              [main.r, y],
              [m - 26, y],
            ],
            0,
          );
          dots.push([m + 22, y], [m - 22, y]);
          return;
        }
        if (main) {
          const px = down(ph || main, 6),
            mx = across(main, 12),
            k = 1;
          legs(main, "t", mx);
          legs(main, "b", mx);
          y = px[k];
          N.y = y - C;
          if (!ph) {
            legs(main, "l", px);
            legs(main, "r", px);
            fork(N.x, y, [[main.r, y]], 0, main.el);
          } else {
            const pt = across(ph, 6);
            for (const s of "tb") legs(ph, s, pt);
            for (const s of "lr") legs(ph, s, px);
            fork(N.x, y, [[ph.r, y]], 0, ph.el);
            if (ph.t < main.b) {
              const g = (ph.l + main.r) / 2;
              [
                [0, g + 7, main.t, -32, 9],
                [5, g + 7, main.b, 32, 9],
              ].forEach(([k, x, edge, dy, t]) =>
                add(
                  [
                    [ph.l, px[k]],
                    [x, px[k]],
                    [x, edge + dy],
                    [mx[t], edge + dy],
                    [mx[t], edge],
                  ],
                  40,
                  main.el,
                ),
              );
              [2, 3].forEach((k) =>
                legs(main, "r", [px[k]]).forEach((q) =>
                  add(
                    [
                      [ph.l, q],
                      [main.r, q],
                    ],
                    40,
                    main.el,
                  ),
                ),
              );
            } else pair([pt[1], pt[4]], mx).forEach(([a, b]) => link(a, ph.t, b, main.b, (ph.t + main.b) / 2, 40, main.el));
          }
        }
        list.forEach((e, n) => {
          part = e;
          h2 = $(HEADS, e);
          head(n === list.length - 1);
          if (!main && !n) N.y = y - C;
          const bx = vis(".bx"),
            lc = vis(".lc"),
            k = vis(".k>.c")[0],
            st = vis(".stat");
          if (bx.length === 1) {
            const b = bx[0],
              x = across(b, 16),
              t = $(".txt", e),
              from = t ? box(t).r + 10 : hb.r + 10;
            legs(b, "t", x);
            legs(b, "b", x);
            (t ? x.slice(-1) : x.filter((v) => v > from).filter((v, i) => i === 0 || i === 2)).forEach((v) => tap(v, b.t, b.el));
          }
          if (bx.length === 2) couple(...bx);
          if (lc.length === 2) couple(...lc);
          if (k) {
            tap(k.cx, k.in, k.el.parentNode);
            ground(k.cx, k.b, k.b + 34, 0);
          }
          if (st.length) {
            st.forEach((b) => lead(b, "t"));
            supply(rowsOf(st).map((L) => [L[0].t - 28, L]));
          }
          cards(vis(".ev"), 32);
          cards(vis(".rp"), 30);
        });
        const a = N.y,
          z = y;
        add(
          [
            [N.x, a],
            [N.x, z - C],
          ],
          0,
        );
        return;
      }
      if (id === "projects") {
        const L = vis(".pj");
        if (L.length) {
          supply([[L[0].t - 30, rowsOf(L)[0]]]);
          chain(L, 0.5);
        }
      }
      if (id === "education" || id === "beyond") {
        const L = vis(".c"),
          k = across(L[0], 8).findIndex((v, n) => n && v > hb.r + 10);
        L.forEach((b) => {
          const x = across(b, 8);
          legs(b, "t", x);
          legs(b, "b", x);
          (id === "beyond" ? [k] : [k, k + 2]).forEach((n) => {
            if (n >= 0 && n < 8) tap(x[n], b.t, b.el);
          });
        });
      }
      if (id === "certificates") {
        // one line comes down between the two awards, joins their upper pins and goes on to the events
        const [w, t] = vis(".aw"),
          v = down(w, 8),
          x = (w.r + t.l) / 2,
          ev = vis(".ev"),
          ry = ev[0].t - 32;
        for (const b of [w, t]) {
          legs(b, "l", v);
          legs(b, "r", v);
        }
        const X = Math.max(x, hb.r + 11),
          s = X > x ? X - x : 0,
          d = (q) => at(X) + s + q - y;
        fork(
          X,
          y,
          s
            ? [
                [X, w.t - 26],
                [x, w.t - 26],
                [x, ry],
              ]
            : [[x, ry]],
          at(X),
        );
        [0, 2].forEach((k) => {
          fork(x, v[k], [[w.r, v[k]]], d(v[k]), w.el);
          fork(x, v[k], [[t.l, v[k]]], d(v[k]) + (k ? 0 : 40), t.el);
        });
        ev.forEach((b) => {
          lead(b, "t");
          lead(b, "b");
        });
        rowsOf(ev)[0].forEach(
          (b) =>
            (b.d =
              Math.abs(b.cx - x) < 5
                ? add(
                    [
                      [x, ry],
                      [x, b.t],
                    ],
                    d(ry),
                    b.el,
                  )
                : fork(
                    x,
                    ry,
                    [
                      [b.cx, ry],
                      [b.cx, b.t],
                    ],
                    d(ry),
                    b.el,
                  )),
        );
        chain(ev, 0.5);
        const G = $$(".cg", sec).map((g) => $$(".r", g).map(box));
        G.flat().forEach((b) => {
          lead(b, "t");
          lead(b, "b");
        });
        supply(G.map((L) => [L[0].t - 26, rowsOf(L)[0]]));
        G.forEach((L) => chain(L, 0.5));
      }
      if (id === "skills") {
        // both columns have the same number of pins, so they end on one level, each with a ground sign
        const L = vis(".k>.c"),
          up = (b) => b.el.parentNode,
          seen = {};
        L.forEach((b) => {
          const c = Math.round(b.cx);
          if (!seen[c]) {
            seen[c] = 1;
            b.d = tap(b.cx, b.in, up(b));
          }
        });
        chain(L, 0.6, up).forEach((b) => ground(b.cx, b.b, b.b + 34, b.d + b.h * 0.6));
        // languages hang on the same menu wire, but the current stays in the skills
        const h = $("#languages"),
          hb2 = box($("span", h)),
          y2 = hb2.t + hb2.h / 2,
          [ua, en] = vis(".lc"),
          v = down(ua, 2);
        for (const b of [ua, en]) {
          legs(b, "l", v);
          legs(b, "r", v);
        }
        add(
          [
            [N.x, N.y],
            [N.x, y2 - C],
          ],
          NEVER,
        );
        bend(N.x, y2, 0, 1, [[hb2.r, y2]], NEVER, h);
        fork(
          cx,
          y2,
          [
            [cx, v[0]],
            [en.r, v[0]],
          ],
          NEVER,
          en.el,
        );
        v.forEach((q) =>
          add(
            [
              [en.l, q],
              [ua.r, q],
            ],
            NEVER,
            ua.el,
          ),
        );
      }
      if (id === "contact") {
        const f = vis(".f");
        f.forEach((b) => lead(b, "t"));
        supply(rowsOf(f).map((L) => [L[0].t - 28, L]));
      }
    });
    const H = bd.offsetHeight;
    wires.setAttribute("width", W);
    wires.setAttribute("height", H);
    if (phone && foot)
      foot.l.q = [
        [16, foot.v - 8],
        [24, foot.v],
        [foot.x, foot.v],
      ];
    const lanes = phone
      ? foot
        ? `<path d="M16 -20V${foot.v - 8}"/>`
        : ""
      : nets.map((n) => `<path data-i="${n.i}" d="M${gx(n.x)} -20V${gy(n.y)}"/>`).join("");
    wires.innerHTML =
      lanes +
      nets.map((n) => n.lines.map((l, k) => `<path${k || phone ? "" : ` data-i="${n.i}"`} d="${path(l.q)}"/>`).join("")).join("") +
      marks.map((d) => `<path class="gs" d="${d}"/>`).join("") +
      dots.map((p) => `<circle cx="${p[0]}" cy="${gy(p[1])}" r="4"/>`).join("") +
      (label ? `<text x="${label[0]}" y="${label[1]}" text-anchor="middle">${label[2]}</text>` : "");
    // the half circles: hide the chip border, draw the arc and the end of the wire
    const cuts = phone
        ? []
        : $$(".pj,.k>.c")
            .filter((e) => e.offsetParent)
            .map(box),
      R = NOTCH - 0.5,
      edge = (b) => gy(b.t - 4); // the patch and the wire begin on a whole screen pixel, so there is no seam
    $("#over").innerHTML = cuts
      .map(
        (b) =>
          `<path class="cut" d="M${b.cx - R} ${edge(b)}H${b.cx + R}V${b.t + 2}H${b.cx - R}Z"/><path class="arc" d="M${b.cx - R} ${b.t + 0.5}A${R} ${R} 0 0 0 ${b.cx + R} ${b.t + 0.5}"/><path d="M${gx(b.cx)} ${edge(b)}V${gy(b.t + NOTCH)}"/>`,
      )
      .join("");
    // short wires between the pins and their labels
    const stubs = phone
      ? []
      : $$(".pj ul,.k ul")
          .filter((e) => e.offsetParent)
          .flatMap((u) =>
            [...u.children].map((li) => {
              const b = box(li),
                L = u.matches(".tl");
              return [
                u.closest(".pj,.k"),
                L
                  ? [
                      [b.r + 4, b.cy],
                      [b.r + 24, b.cy],
                    ]
                  : [
                      [b.l - 24, b.cy],
                      [b.l - 4, b.cy],
                    ],
              ];
            }),
          );
    wires.insertAdjacentHTML("beforeend", stubs.map((t) => `<path class="stub" d="${path(t[1])}"/>`).join(""));
    $("#pins").innerHTML = pins
      .map(([e, s, x, y, w, h]) => `<i class="p${s}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></i>`)
      .join("");
    // every chip knows its pins and its half circle, so they can be highlighted together
    parts = new Map();
    const own = (e, x) => parts.set(e, [...(parts.get(e) || []), x]);
    [...$("#pins").children].forEach((x, n) => {
      own(pins[n][0], x);
      if (pins[n][0].matches(".hot,.aw")) x.classList.add("hi");
    });
    $$(".stub", wires).forEach((x, n) => own(stubs[n][0], x));
    $$("#over .arc").forEach((x, n) => own(cuts[n].el.closest(".k") || cuts[n].el, x));
    // header fan-out, in header coordinates
    const F = $(".hd").getBoundingClientRect(),
      fx = (v) => grid(v, F.left),
      fy = (v) => grid(v, F.top);
    heads = nav.map((a, i) => {
      const r = a.getBoundingClientRect(),
        x = r.left + r.width / 2 - F.left,
        b = phone ? r.bottom - F.top : r.bottom - F.top + 12,
        yy = phone ? HB - 7 : HB - 8 - i * 5.5;
      return chamfer(
        [
          [x, b],
          [x, yy],
          [lane(i), yy],
          [lane(i), HB],
        ],
        5,
      );
    });
    if (phone) {
      fan.innerHTML = `<path d="${path(chamfer([[F.width - 16, HB - 7], [16, HB - 7], ...(foot ? [[16, HB]] : [])], 5), fx, fy)}"/>`;
    } else {
      // the wires stay the same elements on all pages, so they can move back into the pins and grow again
      if (!$("circle", fan)) {
        fan.innerHTML = nav.map((a, i) => `<path data-i="${i}" pathLength="1"/><circle data-e="${i}" r="4"/>`).join("");
        menu(PAGE);
      }
      heads.forEach((p, i) => {
        fan.children[i * 2].setAttribute("d", path(p, fx, fy));
        fan.children[i * 2 + 1].setAttribute("cx", lane(i));
        fan.children[i * 2 + 1].setAttribute("cy", HB - 3);
      });
    }
    spy();
  }
  // which wires come out of the menu: all of them on the home page, one on a project page, none on the CV page
  const plugged = (page, i) => page === "home" || (i === 1 && (page === "project" || page === "repos")) || (i === 0 && page === "404");
  const menu = (page) => $$("path[data-i]", fan).forEach((p, i) => p.classList.toggle("off", !plugged(page, i)));
  /* 3. The menu shows where you are, and that wire gets thicker */
  let cur = -1;
  function spy() {
    if (leaving) return;
    const line = top_.offsetHeight + innerHeight * 0.3;
    let n = PAGE === "home" ? 0 : -1;
    if (PAGE === "home")
      nets.forEach((k) => {
        if (bd.getBoundingClientRect().top + k.y < line) n = k.i;
      });
    if (PAGE === "home" && scrollY + innerHeight > root.scrollHeight - 4) n = 6;
    if (run) n = run.i;
    // a wire whose section is already above the screen ends in the header with a via
    const T = bd.getBoundingClientRect().top;
    $$("circle[data-e]").forEach((c) => c.classList.toggle("on", !leaving && PAGE === "home" && T + nets[c.dataset.e].y < top_.offsetHeight + 2));
    $$("path[data-i]").forEach((p) => p.classList.toggle("now", PAGE === "home" && +p.dataset.i === n));
    if (n !== cur) {
      cur = n;
      nav.forEach((a, i) => (i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      if (phone && nav[n]) nav[n].parentNode.scrollTo({ left: nav[n].offsetLeft - 120, behavior: "smooth" });
    }
  }
  /* 4. The current: a spark that speeds up, with a fading tail and small sparks flying off */
  const cv = $("#cur"),
    g = cv.getContext("2d");
  let run = null,
    raf = 0,
    bits = [];
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
    clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    rnd = (a, b) => a + Math.random() * (b - a);
  const TAIL = 75; // the trail behind the spark, in pixels (about 2 cm)
  // the piece of a line between two distances; its last point is the head
  function piece(p, a, b) {
    const o = [];
    let s = 0;
    for (let i = 1; i < p.length; i++) {
      const A = p[i - 1],
        B = p[i],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1e-6,
        u = (a - s) / L,
        v = (b - s) / L,
        at = (k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
      if (v > 0 && u < 1) {
        if (!o.length) o.push(at(clamp(u, 0, 1)));
        o.push(at(clamp(v, 0, 1)));
      }
      s += L;
    }
    return o;
  }
  function stroke(q, w, al) {
    if (q.length < 2) return;
    g.globalAlpha = al;
    g.lineWidth = w;
    g.beginPath();
    q.forEach((a, i) => (i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1])));
    g.stroke();
  }
  // p in screen pixels, d: how far the head has gone (it may be past the end, then only the tail is left)
  function comet(p, len, d, fade) {
    for (let k = 0; k < 9; k++) {
      const a = d - TAIL * (1 - k / 9),
        b = d - TAIL * (1 - (k + 1) / 9);
      if (b > 0 && a < len) stroke(piece(p, Math.max(0, a), Math.min(b, len)), 2.5 + k * 0.75, (0.12 + k * 0.1) * fade);
    }
    if (d < len) {
      const q = piece(p, Math.max(0, d - 1), d);
      return q[q.length - 1];
    }
  }
  function burst(x, y, n, v, ax = 0, ay = 0) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.3),
        s = rnd(0.3, 1) * v;
      bits.push({ x, y, vx: Math.cos(a) * s + ax, vy: Math.sin(a) * s + ay, t: rnd(180, 460), l: 0, c: Math.random() < 0.35 });
    }
  }
  const place = (i) =>
    i ? clamp(bd.getBoundingClientRect().top + scrollY + nets[i].y - top_.offsetHeight - innerHeight * 0.1, 0, root.scrollHeight - innerHeight) : 0;
  function stop() {
    cancelAnimationFrame(raf);
    run = null;
    bits = [];
    g.clearRect(0, 0, cv.width, cv.height);
  }
  function leave(page) {
    leaving = true;
    stop();
    light(null);
    menu(page);
    $$("circle", fan).forEach((c) => c.classList.remove("on"));
    $$("path", fan).forEach((p) => p.classList.remove("now"));
  }
  function enter() {
    leaving = false;
    parts = new Map();
    setup();
    menu(PAGE);
    route();
    // the ends of the wires in the menu appear when the wires have arrived
    fan.classList.add("grow");
    setTimeout(() => fan.classList.remove("grow"), 420);
  }
  function goTo(i) {
    const N = nets[i],
      HB = top_.offsetHeight,
      base = bd.getBoundingClientRect().top + scrollY,
      end = place(i);
    if (PAGE !== "home") return;
    if (still.matches) {
      scrollTo(0, end);
      return;
    }
    if (phone) {
      const F = $(".hd").getBoundingClientRect(),
        a = nav[i].getBoundingClientRect(),
        x = clamp(a.left + a.width / 2, 30, innerWidth - 24) - F.left;
      heads[i] = chamfer(
        [
          [x, a.bottom - F.top],
          [x, HB - 7],
          [16, HB - 7],
          [16, HB],
        ],
        5,
      );
    }
    const from = scrollY,
      dist = Math.abs(end - from);
    run = { i, from, end, base, t0: performance.now(), last: performance.now(), y: from, D: clamp(520 + dist * 0.16, 620, 1400), hit: 0, at: 0 };
    bits = [];
    N.hit.sort((a, b) => a[0] - b[0]);
    spy();
    N.lines.forEach((l) => (l.hit = 0));
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }
  function spark(p, c) {
    g.save();
    g.fillStyle = "#fff";
    g.strokeStyle = c;
    g.lineWidth = 4;
    g.shadowColor = c;
    g.shadowBlur = 22;
    g.beginPath();
    g.arc(p[0], p[1], 6, 0, 7);
    g.fill();
    g.stroke();
    g.restore();
  }
  function frame(now) {
    if (!run) return;
    const R = run,
      N = nets[R.i],
      t = now - R.t0,
      dt = Math.min(50, now - R.last),
      HB = top_.offsetHeight,
      dpr = Math.min(2, devicePixelRatio || 1);
    R.last = now;
    // the size without the scrollbar: with it the current would sit beside the wire
    const VW = root.clientWidth,
      VH = root.clientHeight;
    if (!R.free) scrollTo(0, R.from + (R.end - R.from) * ease(clamp((t - 160) / R.D, 0, 1)));
    if (cv.width !== Math.round(VW * dpr) || cv.height !== Math.round(VH * dpr)) {
      cv.width = Math.round(VW * dpr);
      cv.height = Math.round(VH * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, VW, VH);
    const c = getComputedStyle(root).getPropertyValue("--cur").trim(),
      c2 = getComputedStyle(root).getPropertyValue("--wire").trim();
    g.lineCap = g.lineJoin = "round";
    g.strokeStyle = c;
    const F = $(".hd").getBoundingClientRect(),
      Bd = bd.getBoundingClientRect(),
      x = Bd.left + N.x,
      tap = Bd.top + N.y,
      fade = R.done ? clamp(1 - (now - R.done) / 700, 0, 1) : 1;
    // menu pin > header wire > down the bus. The spark waits at 60% of the screen until its section arrives
    const HP = heads[R.i].map((a) => [a[0] + F.left, a[1] + F.top]),
      HL = length(HP),
      go = 0.0034 * t * t + 0.25 * t,
      want = Math.max(VH * 0.6, R.base + N.y - R.end);
    const low = Math.max(HB, Math.min(want, Math.max(HB, tap))),
      P = [...HP, [x, low]],
      L = HL + low - HB;
    if (!R.at && go >= HL && tap >= HB - 2 && go >= HL + tap - HB && tap <= want + 1) {
      R.at = now;
      bits = []; // nothing of the way down stays on the menu wire below the heading
      burst(x, tap, 14, 0.24);
    }
    const d = R.at ? 0.45 * (now - R.at) + 0.0013 * (now - R.at) ** 2 : 0;
    g.shadowColor = c;
    g.shadowBlur = 12;
    const at = comet(P, L, R.at ? L + d : Math.min(go, L - 0.01), fade);
    if (!R.at && at) {
      spark(at, c, 1.25);
      burst(at[0], at[1], 1, 0.14);
      // small sparks stay close to the big one, they do not mark the whole way
      bits = bits.filter((b) => Math.hypot(b.x - at[0], b.y - at[1]) < TAIL);
    }
    if (R.at) {
      g.save();
      g.beginPath();
      g.rect(0, HB, VW, VH);
      g.clip();
      g.shadowColor = c;
      let far = 0;
      const tips = [];
      N.lines.forEach((l) => {
        if (l.from < 3400) far = Math.max(far, l.from + l.len);
        if (d <= l.from) return;
        const p = l.q.map((a) => [a[0] + Bd.left, a[1] + Bd.top]);
        g.shadowBlur = 10;
        const h = comet(p, l.len, d - l.from, fade);
        if (h) tips.push(h);
        else if (!l.hit) {
          l.hit = R.t0;
          if (l.el) {
            const e = p[p.length - 1];
            if (e[1] > HB && e[1] < VH) burst(e[0], e[1], 10, 0.22);
          }
        }
      });
      if (!R.done)
        tips.forEach((p) => {
          if (p[1] > -20 && p[1] < VH + 20) {
            spark(p, c, 0.9);
            burst(p[0], p[1], 1, 0.14);
          }
        });
      g.restore();
      while (R.hit < N.hit.length && N.hit[R.hit][0] <= d) {
        const e = N.hit[R.hit++][1];
        mark(e, "lit", true);
        setTimeout(() => mark(e, "lit", false), 700);
      }
      if (!R.done && d > Math.min(far, VH * 1.3 + 900) + TAIL && t > R.D + 160) R.done = now;
    }
    g.shadowBlur = 0;
    // in the section the small sparks move together with the page
    if (R.at) bits.forEach((b) => (b.y -= scrollY - R.y));
    R.y = scrollY;
    bits = bits.filter((b) => (b.l += dt) < b.t);
    for (const b of bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.95;
      b.vy *= 0.95;
      g.globalAlpha = 1 - b.l / b.t;
      g.strokeStyle = b.c ? c2 : c;
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(b.x, b.y);
      g.lineTo(b.x - b.vx * 50, b.y - b.vy * 50);
      g.stroke();
    }
    g.globalAlpha = 1;
    if ((R.done && now - R.done > 700) || t > 7000) {
      g.clearRect(0, 0, VW, VH);
      bits = [];
      N.lines.forEach((l) => (l.hit = 0));
      run = null;
      spy();
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  /* the reader can always take over the scroll */
  for (const e of ["wheel", "touchstart"])
    addEventListener(
      e,
      () => {
        if (run) run.free = true;
      },
      { passive: true },
    );

  /* a card you can click: the outline, the half circle, all pins and the title light up together */
  const CARD = ".pj,.aw,.ev,.r,.ed,a.hl,.f,.rp,.nx,.ph:has(.zoom),.ks .k>.c[role]";
  let over = null;
  const light = (e) => {
    if (e === over) return;
    if (over) mark(over, "on", false);
    over = e;
    if (e) mark(e, "on", true);
  };
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType === "mouse") light(e.target.closest(CARD));
  });
  document.addEventListener("pointerdown", (e) => {
    const c = e.target.closest(CARD);
    light(c);
    if (c) mark(c, "down", true);
  });
  for (const e of ["pointerup", "pointercancel"])
    document.addEventListener(e, (v) => {
      $$(".down").forEach((x) => x.classList.remove("down"));
      if (v.pointerType !== "mouse") light(null);
    });
  document.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) light(e.target.closest(CARD));
  });
  document.addEventListener("focusout", () => light(null));
  addEventListener("scroll", spy, { passive: true });
  let w = 0;
  const ro = new ResizeObserver(() => {
    if (leaving) return;
    cancelAnimationFrame(w);
    w = requestAnimationFrame(route);
  });
  ro.observe(bd);
  addEventListener("resize", () => {
    cancelAnimationFrame(w);
    w = requestAnimationFrame(route);
  });
  setup();
  route();
  document.fonts.ready.then(route);
  window.board = { route, goTo, leave, enter, place };
})();
