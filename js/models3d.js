/* 3D models of the physical projects, made in code from the photos, the KiCad file and the parts lists.
   Sizes are in centimetres, y looks up, z looks to the viewer.
   MODELS3D[project id]() returns { root, radius, explode(t), tick(time, dt), ... } for js/view3d.js */
(() => {
  /* ---------- small helpers ---------- */
  let cache = {};
  const PI = Math.PI,
    rnd = (a, b) => a + Math.random() * (b - a);
  function M(color, rough = 0.6, metal = 0, more) {
    const k = [color, rough, metal].join();
    if (more) return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...more });
    return (cache[k] = cache[k] || new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  }
  const black = () => M(0x1b1c1d, 0.62),
    steel = () => M(0xc9ced0, 0.28, 0.95),
    brass = () => M(0xc49a45, 0.35, 0.9),
    gold = () => M(0xe0b84c, 0.3, 0.9),
    blue = () => M(0x12429a, 0.5),
    white = () => M(0xf3f3f0, 0.55);
  function put(m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    return m;
  }
  const mesh = (g, m, ...p) => put(new THREE.Mesh(g, m), ...p);
  const box = (w, h, d, m, ...p) => mesh(new THREE.BoxGeometry(w, h, d), m, ...p);
  const cyl = (r, h, m, x, y, z, axis = "y", seg = 28, r2 = r) =>
    mesh(new THREE.CylinderGeometry(r2, r, h, seg), m, x, y, z, axis === "z" ? PI / 2 : 0, 0, axis === "x" ? PI / 2 : 0);
  const G = (...c) => {
    const g = new THREE.Group();
    c.flat().forEach((o) => o && g.add(o));
    return g;
  };
  const N = (o, en, uk) => {
    o.userData.name = [en, uk || en];
    return o;
  };
  const at = (o, ...p) => put(o, ...p);
  /* a flat shape lying on the table: points are x and z */
  function shape(pts) {
    const s = new THREE.Shape();
    pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
    s.closePath();
    return s;
  }
  function round(w, d, r, x = 0, z = 0) {
    const s = new THREE.Shape(),
      a = x - w / 2,
      b = -z - d / 2;
    s.moveTo(a + r, b);
    s.lineTo(a + w - r, b);
    s.absarc(a + w - r, b + r, r, -PI / 2, 0);
    s.lineTo(a + w, b + d - r);
    s.absarc(a + w - r, b + d - r, r, 0, PI / 2);
    s.lineTo(a + r, b + d);
    s.absarc(a + r, b + d - r, r, PI / 2, PI);
    s.lineTo(a, b + r);
    s.absarc(a + r, b + r, r, PI, PI * 1.5);
    return s;
  }
  const hole = (s, r, x, z) => {
    const p = new THREE.Path();
    p.absarc(x, -z, r, 0, PI * 2, true);
    s.holes.push(p);
    return s;
  };
  function slab(s, h, m, y = 0, bevel = 0) {
    const g = new THREE.ExtrudeGeometry(s, {
      depth: h - bevel * 2,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 2,
      curveSegments: 40,
    });
    g.rotateX(-PI / 2);
    return mesh(g, m, 0, y + bevel, 0);
  }
  const rbox = (w, h, d, r, m, x = 0, y = 0, z = 0) => {
    const b = Math.min(0.06, h / 5),
      o = slab(round(w - b * 2, d - b * 2, r), h, m, 0, b);
    o.position.set(x, y - h / 2, z);
    return o;
  };
  class Way extends THREE.Curve {
    constructor(list) {
      super();
      this.list = list;
    }
    getPoint(t, v = new THREE.Vector3()) {
      const n = this.list.length - 1,
        i = Math.min(n - 1, Math.floor(t * n));
      return v.lerpVectors(this.list[i], this.list[i + 1], t * n - i);
    }
    getPointAt(t, v) {
      return this.getPoint(t, v);
    }
    getTangentAt(t, v) {
      return this.getTangent(t, v);
    }
  }
  /* a wire goes along the points and turns with round corners.
     ends: the two parts it is plugged into; plug: how many ends have a black connector (from the last one) */
  function wire(pts, color, { r = 0.07, bend = 0.4, plug = 0, ends = [] } = {}) {
    const P = pts.map((p) => new THREE.Vector3(...p)),
      list = [P[0]];
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1].clone().sub(P[i]),
        b = P[i + 1].clone().sub(P[i]),
        k = Math.min(bend, a.length() * 0.48, b.length() * 0.48),
        A = P[i].clone().addScaledVector(a.normalize(), k),
        B = P[i].clone().addScaledVector(b.normalize(), k);
      for (let q = 0; q <= 6; q++) list.push(new THREE.QuadraticBezierCurve3(A, P[i], B).getPoint(q / 6));
    }
    list.push(P[P.length - 1]);
    // how far every ring of the tube is from the start: 0 ... 1
    const way = [0];
    for (let i = 1; i < list.length; i++) way.push(way[i - 1] + list[i].distanceTo(list[i - 1]));
    const all = way[way.length - 1],
      bits = [{ g: new THREE.TubeGeometry(new Way(list), list.length - 1, r, 8), color, s: (v) => smooth(way[Math.floor(v / 9)] / all) }];
    [P[P.length - 1], P[0]]
      .slice(0, plug)
      .forEach((e, i) => bits.push({ g: new THREE.BoxGeometry(0.23, 0.7, 0.23).translate(e.x, e.y + 0.35, e.z), color: 0x17181a, s: () => 1 - i }));
    const o = new THREE.Group();
    o.userData.wire = { bits, ends };
    return o;
  }
  /* all wires of a model become one mesh. When the parts move, every wire stays plugged into both of them and stretches between them */
  function harness(cables) {
    const wires = cables.children.map((c) => c.userData.wire),
      parts = [...new Set(wires.flatMap((w) => w.ends))],
      pos = [],
      nor = [],
      col = [],
      idx = [],
      link = [],
      c = new THREE.Color();
    for (const { bits, ends } of wires)
      for (const { g, color, s } of bits) {
        const from = pos.length / 3;
        c.set(color);
        for (let v = 0; v < g.attributes.position.count; v++) {
          pos.push(g.attributes.position.getX(v), g.attributes.position.getY(v), g.attributes.position.getZ(v));
          nor.push(g.attributes.normal.getX(v), g.attributes.normal.getY(v), g.attributes.normal.getZ(v));
          col.push(c.r, c.g, c.b);
          link.push(parts.indexOf(ends[0]), parts.indexOf(ends[1]), s(v));
        }
        for (let q = 0; q < g.index.count; q++) idx.push(from + g.index.getX(q));
        g.dispose();
      }
    const g = new THREE.BufferGeometry(),
      base = pos.slice();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 80);
    cables.clear();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }));
    m.frustumCulled = false;
    cables.add(m);
    if (!parts.length) return () => {};
    const inv = new THREE.Matrix4(),
      here = () => {
        cables.updateWorldMatrix(true, false);
        inv.copy(cables.matrixWorld).invert();
        return parts.map((p) => {
          p.updateWorldMatrix(true, false);
          return new THREE.Matrix4().multiplyMatrices(inv, p.matrixWorld);
        });
      },
      rest = here().map((q) => q.invert()),
      p0 = new THREE.Vector3(),
      p1 = new THREE.Vector3(),
      a = g.attributes.position;
    let last = "";
    return () => {
      const now = here().map((q, i) => q.multiply(rest[i])),
        key = now.map((q) => q.elements.map((e) => Math.round(e * 2000)).join()).join();
      if (key === last) return;
      last = key;
      for (let v = 0; v < a.count; v++) {
        const A = link[v * 3],
          B = link[v * 3 + 1];
        if (A < 0) continue;
        p0.set(base[v * 3], base[v * 3 + 1], base[v * 3 + 2]);
        p1.copy(p0).applyMatrix4(now[B]);
        p0.applyMatrix4(now[A]).lerp(p1, link[v * 3 + 2]);
        a.setXYZ(v, p0.x, p0.y, p0.z);
      }
      a.needsUpdate = true;
    };
  }
  function paint(w, h, px, draw) {
    const c = document.createElement("canvas");
    c.width = Math.round(w * px);
    c.height = Math.round(h * px);
    const g = c.getContext("2d");
    g.scale(px, px);
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  /* a printed picture or text, lies on the table, z of the text looks to the viewer */
  function decal(w, d, px, draw, m = {}) {
    const o = mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({
        map: paint(w, d, px, draw),
        transparent: true,
        roughness: 0.6,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        depthWrite: false,
        ...m,
      }),
      0,
      0,
      0,
      -PI / 2,
    );
    o.userData.flat = true;
    return o;
  }
  const text = (s, size, color, w, font = "600") =>
    decal(w || s.length * size * 0.72, size * 1.3, 90, (g, W, H) => {
      g.fillStyle = color;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `${font} ${size}px "Golos Text", sans-serif`;
      g.fillText(s, W / 2, H / 2 + size * 0.05, W);
    });
  const dots = (n, geo, m, f) => {
    const o = new THREE.InstancedMesh(geo, m, n),
      e = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      e.rotation.set(0, 0, 0);
      e.scale.set(1, 1, 1);
      f(e, i);
      e.updateMatrix();
      o.setMatrixAt(i, e.matrix);
    }
    return o;
  };
  /* taking the model apart: [part, x, y, z, from, to]. A part may start later, when its way is free; the wires stretch after the parts */
  function apart(list, cables) {
    list.forEach(([o]) => (o.userData.keep = true));
    const l = list.map(([o, x, y, z, a = 0, b = 1]) => [o, o.position.clone(), new THREE.Vector3(x, y, z), a, b]),
      stretch = cables ? harness(cables) : () => {};
    const f = (t) => {
      l.forEach(([o, p, d, a, b]) => o.position.copy(p).addScaledVector(d, a || b < 1 ? smooth((t - a) / (b - a)) : t));
      stretch();
    };
    f.stretch = stretch;
    return f;
  }
  const smooth = (t) => {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  };

  /* joins all meshes of one material inside every part: the picture is the same, the work for the video card is many times smaller */
  function pack(node) {
    const groups = new Map(),
      inv = new THREE.Matrix4(),
      old = [];
    node.updateWorldMatrix(true, true);
    inv.copy(node.matrixWorld).invert();
    const walk = (o) => {
      for (const c of [...o.children]) {
        if (c.userData.name || c.userData.keep) pack(c);
        else {
          if (c.isMesh && !c.isInstancedMesh && !c.userData.flat && !Array.isArray(c.material)) {
            if (!groups.has(c.material)) groups.set(c.material, []);
            groups.get(c.material).push(c);
          }
          walk(c);
        }
      }
    };
    walk(node);
    node.updateWorldMatrix(true, true);
    groups.forEach((list, material) => {
      if (list.length < 2) return;
      let n = 0,
        k = 0;
      const parts = list.map((c) => {
        const g = c.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld));
        n += g.attributes.position.count;
        k += g.index ? g.index.count : g.attributes.position.count;
        return g;
      });
      const pos = new Float32Array(n * 3),
        nor = new Float32Array(n * 3),
        idx = new (n > 65535 ? Uint32Array : Uint16Array)(k);
      let a = 0,
        b = 0;
      for (const g of parts) {
        const c = g.attributes.position.count;
        pos.set(g.attributes.position.array, a * 3);
        nor.set(g.attributes.normal.array, a * 3);
        if (g.index) for (let i = 0; i < g.index.count; i++) idx[b++] = a + g.index.getX(i);
        else for (let i = 0; i < c; i++) idx[b++] = a + i;
        a += c;
        g.dispose();
      }
      const one = new THREE.BufferGeometry();
      one.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      one.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
      one.setIndex(new THREE.BufferAttribute(idx, 1));
      old.push(...list);
      node.add(new THREE.Mesh(one, material));
    });
    old.forEach((c) => {
      c.geometry.dispose();
      // a mesh with children becomes an empty holder
      if (c.children.length) c.geometry = new THREE.BufferGeometry();
      else c.removeFromParent();
    });
  }

  /* ---------- electronic parts ---------- */
  function header(n, m = black(), h = 0.85) {
    return G(
      box(n * 0.254, h, 0.25, m, 0, h / 2, 0),
      dots(n, new THREE.BoxGeometry(0.12, 0.02, 0.12), M(0x050505, 0.9), (e, i) => e.position.set((i - (n - 1) / 2) * 0.254, h + 0.005, 0)),
    );
  }
  function pins(n, h = 0.6) {
    return dots(n, new THREE.BoxGeometry(0.06, h, 0.06), gold(), (e, i) => e.position.set((i - (n - 1) / 2) * 0.254, h / 2, 0));
  }
  function dip(n, label, w = 0.64) {
    const L = (n / 2) * 0.254;
    return G(
      box(L, 0.33, w, black(), 0, 0.3, 0),
      dots(n, new THREE.BoxGeometry(0.06, 0.34, 0.04), steel(), (e, i) =>
        e.position.set(((i % (n / 2)) - (n / 2 - 1) / 2) * 0.254, 0.17, (i < n / 2 ? 1 : -1) * (w / 2 + 0.06)),
      ),
      label && at(text(label, 0.24, "#c9c9c4", L * 0.86), 0, 0.47, 0, -PI / 2),
    );
  }
  function ecap(r, h, body = 0x15322a, stripe = "#c9a748") {
    return G(
      cyl(r, h, M(body, 0.4), 0, h / 2, 0),
      cyl(r * 0.93, 0.03, steel(), 0, h, 0),
      mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * 0.86, 20, 1, true, 0.4, 0.8), M(new THREE.Color(stripe).getHex(), 0.5), 0, h * 0.5, 0),
    );
  }
  function led(color, on = 0.9) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.25, transparent: true, opacity: 0.9, emissive: color, emissiveIntensity: on });
    const g = G(cyl(0.15, 0.3, m, 0, 0.15, 0), mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, PI * 2, 0, PI / 2), m, 0, 0.3, 0));
    g.userData.led = m;
    return g;
  }
  function hcsr04() {
    // stands upright, looks to +z
    const eye = (x) =>
      G(
        cyl(0.8, 1.15, steel(), x, 0, 0.66, "z", 40),
        cyl(0.66, 0.02, M(0x24282a, 0.8, 0.3), x, 0, 1.235, "z", 40),
        put(
          decal(
            1.3,
            1.3,
            110,
            (g) => {
              g.fillStyle = "#8f989b";
              for (let a = 0; a < 13; a++)
                for (let b = 0; b < 13; b++) if (Math.hypot(a - 6, b - 6) < 6) g.fillRect(0.05 + a * 0.1, 0.05 + b * 0.1, 0.055, 0.055);
            },
            { metalness: 0.6 },
          ),
          x,
          0,
          1.25,
        ),
      );
    return N(
      G(
        box(4.5, 2, 0.14, blue()),
        eye(-1.3),
        eye(1.3),
        at(text("HC-SR04", 0.24, "#fff", 1.1), 0, -0.3, 0.08, 0, 0, PI),
        at(text("T", 0.26, "#fff"), 2.05, 0.75, 0.08, 0, 0, PI),
        at(text("R", 0.26, "#fff"), -2.05, 0.75, 0.08, 0, 0, PI),
        box(0.8, 0.3, 0.3, steel(), 0, -0.72, 0.2),
        box(1.05, 0.25, 0.3, black(), 0, 0.85, -0.2),
        [-1.15, 1.15].map((x) => box(0.5, 0.75, 0.1, black(), x, 0, -0.12)),
      ),
      "HC-SR04 ultrasonic distance sensor",
      "Ультразвуковий датчик відстані HC-SR04",
    );
  }
  function servo(color = 0x1c4fb8, name) {
    // the shaft looks up, its axis is in the zero point
    const m = M(color, 0.35, 0, { transparent: true, opacity: 0.93 });
    return N(
      G(
        box(2.3, 2.25, 1.2, m, 0.55, -1.35, 0),
        box(3.2, 0.22, 1.2, m, 0.55, -0.75, 0),
        cyl(0.58, 0.4, m, 0, -0.05, 0),
        cyl(0.27, 0.35, white(), 0, 0.25, 0),
      ),
      ...(name || ["Servo motor", "Сервопривід"]),
    );
  }
  /* the white arm on the shaft of a servo. It is screwed to the part that the servo turns, so it belongs to that part and turns with it.
     It lies on y = 0, the shaft comes from below along a hub of the length h */
  function horn(h = 0.1) {
    return N(
      G(
        rbox(2, 0.16, 0.5, 0.24, white(), 0.55, 0.08, 0),
        cyl(0.36, 0.2, white(), 0, 0.1, 0),
        cyl(0.25, h, white(), 0, -h / 2, 0),
        cyl(0.12, 0.06, steel(), 0, 0.22, 0, "y", 12),
      ),
      "Arm of the servo: turns together with the shaft",
      "Качалка сервопривода: крутиться разом із валом",
    );
  }
  function esp32() {
    const g = G(
      box(2.8, 0.16, 5.1, M(0x17191a, 0.5), 0, 0, 0),
      box(1.6, 0.3, 1.75, steel(), 0, 0.27, -1.2),
      box(1.8, 0.08, 2.55, M(0x101213, 0.5), 0, 0.12, -1.4),
      at(text("ESP-WROOM-32", 0.17, "#3a4145", 1.4), 0, 0.43, -1.2, -PI / 2),
      put(
        decal(1.6, 0.5, 100, (c) => {
          c.strokeStyle = "#d8b24a";
          c.lineWidth = 0.06;
          c.beginPath();
          for (let i = 0; i < 6; i++) c.rect(0.1 + i * 0.24, 0.08, 0.12, 0.34);
          c.stroke();
        }),
        0,
        0.17,
        -2.35,
        -PI / 2,
      ),
      box(0.8, 0.28, 0.6, steel(), 0, 0.2, 2.35),
      box(0.35, 0.16, 0.35, steel(), -0.85, 0.16, 2.2),
      box(0.35, 0.16, 0.35, steel(), 0.85, 0.16, 2.2),
      box(0.5, 0.14, 0.5, black(), 0.3, 0.15, 0.6),
      [-1.27, 1.27].map((x) => box(0.24, 0.24, 4.8, black(), x, -0.2, 0)),
      [-1.27, 1.27].map((x) => at(pins(19, 0.55), x, -0.6, 0, 0, PI / 2)),
      [-1.27, 1.27].map((x) =>
        dots(19, new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10), gold(), (e, i) => e.position.set(x, 0.09, (i - 9) * 0.254)),
      ),
    );
    return N(g, "ESP32 board: WiFi, web server, control", "Плата ESP32: WiFi, вебсервер, керування");
  }
  function uno() {
    const s = shape([
      [-3.43, -2.67],
      [3.2, -2.67],
      [3.43, -2.4],
      [3.43, 1.4],
      [3.2, 1.65],
      [3.2, 2.67],
      [-3.43, 2.67],
    ]);
    return N(
      G(
        slab(s, 0.16, M(0x0f5a93, 0.45)),
        box(1.6, 1.1, 1.2, steel(), -3.1, 0.7, -1.15),
        box(1.35, 1.05, 0.9, black(), -2.9, 0.68, 2),
        at(dip(28, "ATMEGA328P", 0.76), 1, 0.16, 1.15),
        at(header(18), 0.9, 0.16, -2.42),
        at(header(14), 1.15, 0.16, 2.42),
        box(0.9, 0.35, 0.4, steel(), -1.3, 0.33, -0.7),
        box(0.6, 0.25, 0.6, steel(), -2.95, 0.28, 0.4),
        at(text("UNO", 0.75, "#fff", 1.9, "800"), 0.7, 0.175, -0.7, -PI / 2),
        at(text("ARDUINO", 0.34, "#fff"), 0.7, 0.175, -1.45, -PI / 2),
        at(ecap(0.3, 0.55, 0xb9bec0, "#222222"), -1.9, 0.16, 1.7),
        at(ecap(0.3, 0.55, 0xb9bec0, "#222222"), -1.2, 0.16, 1.7),
      ),
      "Arduino UNO: runs the program",
      "Arduino UNO: виконує програму",
    );
  }
  function terminal(n, color = 0x1f6fc4) {
    return G(
      box(n * 0.5, 0.95, 0.8, M(color, 0.45), 0, 0.48, 0),
      dots(n, new THREE.CylinderGeometry(0.15, 0.15, 0.04, 14), steel(), (e, i) => e.position.set((i - (n - 1) / 2) * 0.5, 0.96, 0)),
      dots(n, new THREE.BoxGeometry(0.28, 0.35, 0.03), M(0x0b1d33, 0.8), (e, i) => e.position.set((i - (n - 1) / 2) * 0.5, 0.35, 0.4)),
    );
  }
  function shield() {
    return N(
      G(
        box(6.9, 0.16, 5.35, M(0x0d4f9e, 0.45), 0, 0.08, 0),
        [-1.55, 0, 1.55].map((x, i) => at(dip(16, i === 1 ? "74HC595" : "L293D"), x, 0.16, 0, 0, PI / 2)),
        at(terminal(5), 3, 0.16, 0.2, 0, PI / 2),
        at(terminal(5), -3, 0.16, 0.2, 0, -PI / 2),
        at(terminal(2), -2.3, 0.16, 2.15),
        at(pins(10, 0.8), 1.4, 0.16, -2.4),
        at(pins(6, 0.8), 1.6, 0.16, 2.35),
        at(ecap(0.3, 0.6, 0x222a44, "#c0c8d8"), -0.75, 0.16, -2),
        at(ecap(0.3, 0.6, 0x222a44, "#c0c8d8"), 0.4, 0.16, 2.1),
        at(text("L293D MOTOR SHIELD", 0.24, "#fff", 2.6), -1.6, 0.17, -2.35, -PI / 2),
      ),
      "L293D motor shield: drives the four motors",
      "Motor Shield L293D: керує чотирма моторами",
    );
  }
  function breadboard(w = 8.3, d = 5.5) {
    return N(
      G(
        rbox(w, 0.85, d, 0.12, white(), 0, 0.43, 0),
        at(
          decal(w, d, 60, (g, W, H) => {
            g.fillStyle = "#9b9b95";
            for (let x = 0.4; x < W - 0.3; x += 0.254) {
              for (let r = 0; r < 5; r++) {
                g.fillRect(x, H / 2 + 0.38 + r * 0.254, 0.1, 0.1);
                g.fillRect(x, H / 2 - 0.48 - r * 0.254, 0.1, 0.1);
              }
              for (const z of [0.3, 0.55, H - 0.65, H - 0.4]) g.fillRect(x, z, 0.1, 0.1);
            }
            g.fillStyle = "#d4d4ce";
            g.fillRect(0, H / 2 - 0.12, W, 0.24);
            for (const [z, c] of [
              [0.16, "#d2493f"],
              [0.76, "#2f6fd0"],
              [H - 0.8, "#d2493f"],
              [H - 0.2, "#2f6fd0"],
            ]) {
              g.fillStyle = c;
              g.fillRect(0.2, z, W - 0.4, 0.04);
            }
          }),
          0,
          0.86,
          0,
          -PI / 2,
        ),
      ),
      "Breadboard",
      "Макетна плата",
    );
  }
  function battery(
    w = 7.4,
    h = 2,
    d = 4.3,
    f = 1,
    en = "Battery box: two Li-ion cells, 7.4 V",
    uk = "Батарейний відсік: два Li-ion елементи, 7.4 В",
  ) {
    // f = 1 or -1: the side with the power switch
    return N(
      G(
        rbox(w, h, d, 0.18, M(0x202122, 0.7), 0, h / 2, 0),
        box(w * 1.004, 0.03, d * 1.004, M(0x0a0a0a, 0.9), 0, h * 0.62, 0),
        box(1, 0.5, 0.08, M(0x070707, 0.8), w * 0.3, h * 0.42, (f * d) / 2),
        box(0.42, 0.34, 0.2, M(0xb9352c, 0.5), w * 0.3 - 0.2, h * 0.42, f * (d / 2 + 0.05)),
      ),
      en,
      uk,
    );
  }
  function irSensor() {
    // looks to +z
    const l = led(0x1b1b1f, 0),
      r = led(0xdfe8ee, 0.15);
    return N(
      G(
        box(1.4, 0.14, 3.1, blue()),
        box(0.65, 0.5, 0.65, M(0x2a74d6, 0.4), 0, 0.3, -0.35),
        cyl(0.2, 0.06, white(), 0, 0.57, -0.35),
        box(0.5, 0.18, 0.4, black(), 0, 0.15, 0.45),
        at(l, -0.32, 0, 1.45, PI / 2),
        at(r, 0.32, 0, 1.45, PI / 2),
        at(pins(3, 0.6), 0, 0.1, -1.4, -PI / 2),
      ),
      "Infrared obstacle sensor",
      "Інфрачервоний датчик перешкод",
    );
  }
  /* mecanum wheel, the axle lies on x. s = 1 or -1: which way the rollers are turned */
  function mecanum(s) {
    const r = 3,
      w = 2.7,
      n = 9,
      yellow = M(0xf2c40f, 0.5),
      g = new THREE.Group();
    const star = new THREE.Shape();
    for (let i = 0; i <= n * 8; i++) {
      const a = (i / (n * 8)) * PI * 2,
        q = 2.42 + 0.2 * Math.cos(a * n);
      i ? star.lineTo(Math.cos(a) * q, Math.sin(a) * q) : star.moveTo(q, 0);
    }
    const h0 = new THREE.Path();
    h0.absarc(0, 0, 1.62, 0, PI * 2, true);
    star.holes.push(h0);
    for (const x of [-1, 1]) {
      const p = mesh(
        new THREE.ExtrudeGeometry(star, {
          depth: 0.3,
          bevelEnabled: true,
          bevelSize: 0.05,
          bevelThickness: 0.05,
          bevelSegments: 1,
          curveSegments: 24,
        }),
        yellow,
        x * (w / 2 - 0.12) - 0.15,
        0,
        0,
        0,
        PI / 2,
        (x * s * PI) / n / 2,
      );
      g.add(p);
    }
    g.add(
      mesh(new THREE.CylinderGeometry(1.64, 1.64, w * 0.9, 36, 1, true), M(0x141516, 0.55, 0, { side: THREE.DoubleSide }), 0, 0, 0, 0, 0, PI / 2),
      cyl(0.5, w * 0.94, black(), 0, 0, 0, "x"),
      cyl(0.2, w * 1.02, steel(), 0, 0, 0, "x", 6),
    );
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      for (const x of [-1, 1])
        g.add(mesh(new THREE.BoxGeometry(0.14, 1.25, 0.34), black(), x * w * 0.38, Math.cos(a) * 1.05, Math.sin(a) * 1.05, a + 0.35));
    }
    const pro = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pro.push(new THREE.Vector2(0.32 + 0.23 * Math.sin(t * PI), (t - 0.5) * 2.7));
    }
    const roll = new THREE.LatheGeometry(pro, 16),
      cap = new THREE.CylinderGeometry(0.2, 0.3, 0.22, 12),
      rub = M(0x232425, 0.85);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2,
        rad = new THREE.Vector3(0, Math.cos(a), Math.sin(a)),
        tan = new THREE.Vector3(0, -Math.sin(a), Math.cos(a));
      // at the bottom of the wheel (a = PI) the roller has to point along (1, 0, s)
      const dir = new THREE.Vector3(1, 0, 0).addScaledVector(tan, -s).normalize();
      const b = G(mesh(roll, rub), mesh(cap, white(), 0, 1.42, 0), mesh(cap, white(), 0, -1.42, 0, PI));
      b.position.copy(rad).multiplyScalar(r - 0.55);
      b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      b.children.forEach((c) => c.scale.multiplyScalar(0.94));
      g.add(b);
    }
    return N(g, "Mecanum wheel: the rollers let the robot move sideways", "Меканум-колесо: завдяки роликам робот їздить боком");
  }
  function gearmotor() {
    return N(
      G(
        box(2.2, 1.9, 5.2, M(0xf0c21b, 0.5), 0, 0, 0),
        cyl(0.93, 1.45, steel(), 0, 0, -3.1, "z"),
        box(2.24, 0.3, 0.5, white(), 0, 0, -2.3),
        cyl(0.27, 4.4, white(), 0, 0, 1.8, "x", 16),
      ),
      "Gear motor",
      "Мотор-редуктор",
    );
  }

  /* ---------- the robot platform, used by two projects ---------- */
  function robot(kind) {
    const body = new THREE.Group(),
      ir = kind === "ir",
      wheels = [],
      y0 = 3;
    const plate = (w, d, c) =>
      shape([
        [-w / 2 + c, -d / 2],
        [w / 2 - c, -d / 2],
        [w / 2, -d / 2 + c],
        [w / 2, d / 2 - c],
        [w / 2 - c, d / 2],
        [-w / 2 + c, d / 2],
        [-w / 2, d / 2 - c],
        [-w / 2, -d / 2 + c],
      ]);
    const net = (s, w, d, c) => {
      if (!ir) return s;
      for (let x = -w / 2 + 1; x < w / 2 - 0.6; x += 1.15)
        for (let z = -d / 2 + 1; z < d / 2 - 0.6; z += 1.15) if (w / 2 - Math.abs(x) + d / 2 - Math.abs(z) > c + 0.5) hole(s, 0.24, x, z);
      return s;
    };
    const lower = N(
        slab(net(plate(8.6, 17, 1.6), 8.6, 17, 1.6), 0.3, M(0x1d1e1f, 0.5), y0 + 0.95),
        "Lower plate of the chassis",
        "Нижня пластина шасі",
      ),
      upper = N(slab(net(plate(9.4, 15.4, 2), 9.4, 15.4, 2), 0.3, M(0x1d1e1f, 0.5), y0 + 3.4), "Upper plate of the chassis", "Верхня пластина шасі");
    const posts = N(
      G([-3.6, 3.6].flatMap((x) => [-5.6, 0, 5.6].map((z) => cyl(0.25, 2.15, brass(), x, y0 + 2.325, z, "y", 6)))),
      "Brass standoffs",
      "Латунні стійки",
    );
    const motors = G([-1, 1].flatMap((x) => [-1, 1].map((z) => at(gearmotor(), x * 3, y0, z * 4.1, 0, z > 0 ? 0 : PI))));
    for (const [x, z] of [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      const s = -x * z, // rollers of the four wheels make an X when you look from the top
        w = mecanum(s);
      w.position.set(x * 6.6, y0, z * 5.9);
      w.userData.s = s;
      w.userData.side = [x, z];
      wheels.push(w);
    }
    const Y = y0 + 3.7;
    const bat = at(battery(ir ? 7.6 : 7.2, 1.9, 4), 0, Y, 4.25),
      bread = at(breadboard(8.2, 4.4), 0, Y, 0),
      brain = at(uno(), 0, Y + 0.3, -4.9),
      top = at(shield(), 0, Y + 1.62, -4.9);
    // the board stands on four spacers, the shield is plugged into its headers
    for (const [x, z] of [
      [-2.9, 1.2],
      [3, 1.2],
      [-2.2, -2.2],
      [3, -2.2],
    ])
      brain.add(cyl(0.2, 0.3, white(), x, -0.15, z, "y", 12));
    top.add(box(18 * 0.254, 0.31, 0.25, black(), 0.9, -0.155, -2.42), box(14 * 0.254, 0.31, 0.25, black(), 1.15, -0.155, 2.42));
    const cap = N(at(ecap(0.8, 2.6), 2.1, Y + 0.86, 0), "Capacitor 2200 µF: keeps the power stable", "Конденсатор 2200 мкФ: стабілізує живлення");
    const sensors = [at(irSensor(), 0, Y + 0.08, 8.3), at(irSensor(), 0, Y + 0.08, -8.4, 0, PI)];
    const extra = G(),
      lights = G();
    if (ir) {
      extra.add(
        N(at(dip(14, "74HC08"), -2.9, Y + 0.78, 0), "AND logic chip", "Мікросхема логічного елемента AND"),
        N(at(dip(14, "74HC86"), -0.7, Y + 0.78, 0), "XOR logic chip", "Мікросхема логічного елемента XOR"),
        N(at(led(0xe0352b, 0.7), 0.8, Y + 0.86, 1), "Status LED", "Індикатор стану"),
        N(at(led(0x2fae4a, 0.7), 0.8, Y + 0.86, -1), "Status LED", "Індикатор стану"),
      );
    } else {
      const hc = N(
        G(
          box(1.5, 0.14, 3.7, M(0x1457a8, 0.45)),
          box(1.3, 0.2, 1.3, steel(), 0, 0.17, 0.2),
          at(text("HC-05", 0.3, "#fff"), 0, 0.08, 1.25, -PI / 2),
          at(pins(4, 0.5), 0, 0, 1.75, PI / 2),
        ),
        "Bluetooth module: commands from the phone",
        "Bluetooth-модуль: команди з телефона",
      );
      extra.add(at(hc, -2.6, Y + 0.86 + 0.35 + 1.85, -0.5, PI / 2));
      extra.add(N(at(cyl(0.6, 0.85, black(), 0, 0.43, 0), 0.2, Y + 0.86, 1.1), "Buzzer", "Зумер"));
      // the lights are fixed under the upper plate
      for (const x of [-1, 1])
        lights.add(
          N(at(led(0xf4f7ff, 0.9), x * 2.9, Y - 0.46, 7.2, PI / 2), "Front light", "Передня фара"),
          N(at(led(0xe0352b, 0.8), x * 2.9, Y - 0.46, -7.2, -PI / 2), "Rear light", "Задній ліхтар"),
        );
    }
    /* wires: every bundle has its own way, nothing crosses */
    const RED = 0xd6362c,
      DARK = 0x1f1f20,
      C = [0xe3c21d, 0x2f9a4c, 0x2c62c9, 0xe8872a, 0x6b3fa0];
    const cables = N(G(), "Jump wires", "З'єднувальні дроти"),
      side = bat.children[0] ? (ir ? 3.8 : 3.6) : 0;
    // battery to the power terminal of the shield, along the left side
    [RED, DARK].forEach((c, i) =>
      cables.add(
        wire(
          [
            [-side, Y + 0.7 + i * 0.3, 4.6],
            [-4.3 - i * 0.2, Y + 0.7 + i * 0.3, 4.6],
            [-4.3 - i * 0.2, Y + 0.7 + i * 0.3, -1.2 - i * 0.2],
            [-4.3 - i * 0.2, Y + 2.13, -1.2 - i * 0.2],
            [-2.05 - i * 0.5, Y + 2.13, -1.2 - i * 0.2],
            [-2.05 - i * 0.5, Y + 2.13, -2.4],
          ],
          c,
          { r: 0.08, ends: [bat, top] },
        ),
      ),
    );
    // signals: a flat ribbon from the breadboard to the pins of the shield
    C.forEach((c, i) =>
      cables.add(
        wire(
          [
            [1.0 + i * 0.254, Y + 0.86, -1.5],
            [1.0 + i * 0.254, Y + 4, -1.5],
            [1.0 + i * 0.254, Y + 4, -2.55],
            [1.0 + i * 0.254, Y + 2.1, -2.55],
          ],
          c,
          { bend: 0.5, plug: 2, ends: [bread, top] },
        ),
      ),
    );
    // the obstacle sensors, along the right side
    [RED, DARK, 0xe9e9e6].forEach((c, i) => {
      const x = 4.05 + i * 0.16;
      cables.add(
        wire(
          [
            [(i - 1) * 0.254, Y + 0.18, 6.75],
            [(i - 1) * 0.254, Y + 0.45, 6.75 - i * 0.16],
            [x, Y + 0.45, 6.75 - i * 0.16],
            [x, Y + 0.45, 1.65 - i * 0.254],
            [x, Y + 1.2, 1.65 - i * 0.254],
            [3.5, Y + 1.2, 1.65 - i * 0.254],
            [3.5, Y + 0.86, 1.65 - i * 0.254],
          ],
          c,
          { r: 0.055, bend: 0.2, ends: [sensors[0], bread] },
        ),
        wire(
          [
            [(i - 1) * 0.254, Y + 0.14, -6.6],
            [(i - 1) * 0.254, Y + 0.14, -6 + i * 0.16],
            [x, Y + 0.14, -6 + i * 0.16],
            [x, Y + 0.14, -1.65 + i * 0.254],
            [x, Y + 1.2, -1.65 + i * 0.254],
            [3.5, Y + 1.2, -1.65 + i * 0.254],
            [3.5, Y + 0.86, -1.65 + i * 0.254],
          ],
          c,
          { r: 0.055, bend: 0.15, ends: [sensors[1], bread] },
        ),
      );
    });
    // the four motors
    for (const x of [-1, 1])
      [RED, DARK].forEach((c, i) =>
        cables.add(
          wire(
            [
              [x * 3.4, Y + 2.13, -5.7 + i * 0.5],
              [x * 4.95, Y + 2.13, -5.7 + i * 0.5],
              [x * 4.95, y0 + 0.2, -5.7 + i * 0.5],
              [x * 4.1, y0 + 0.2, -5.7 + i * 0.5],
            ],
            c,
            { ends: [top, motors] },
          ),
          wire(
            [
              [x * 3.4, Y + 2.13, -4.2 + i * 0.5],
              [x * 4.95, Y + 2.13, -4.2 + i * 0.5],
              [x * 4.95, y0 + 2.2 + i * 0.25, -4.2 + i * 0.5],
              [x * 4.95, y0 + 2.2 + i * 0.25, 2.6 + i * 0.4],
              [x * 4.95, y0 + 0.2, 2.6 + i * 0.4],
              [x * 4.1, y0 + 0.2, 2.6 + i * 0.4],
            ],
            c,
            { ends: [top, motors] },
          ),
        ),
      );
    body.userData.keep = true;
    body.add(lower, upper, posts, motors, ...wheels, bat, bread, brain, top, cap, ...sensors, extra, lights, cables);

    // the wheels leave to the sides first, then the floors rise one above another: nothing goes through anything
    const explode = apart(
      [
        ...wheels.map((w) => [w, w.userData.side[0] * 4.2, 0, 0, 0.05, 0.6]),
        [lower, 0, 1.8, 0, 0.1, 1],
        [posts, 0, 3.2, 0, 0.1, 1],
        [upper, 0, 5, 0, 0.1, 1],
        [lights, 0, 4.2, 0, 0.1, 1],
        [sensors[0], 0, 5, 2.6, 0.1, 1],
        [sensors[1], 0, 5, -2.6, 0.1, 1],
        [bat, 0, 6.8, 0, 0.1, 1],
        [bread, 0, 6.8, 0, 0.1, 1],
        [brain, 0, 6.8, 0, 0.1, 1],
        [cap, 0, 8.6, 0, 0.1, 1],
        [extra, 0, 8.6, 0, 0.1, 1],
        [top, 0, 9.4, 0, 0.1, 1],
      ],
      cables,
    );
    /* the wheels turn exactly as much as the robot moves and turns: rollers make sideways moves possible */
    const drive = (vx, vz, turn) => wheels.forEach((w) => (w.rotation.x += (vz + w.userData.s * vx - w.userData.side[0] * 12.5 * turn) / 3));
    return { body, explode, drive };
  }
  /* a closed way: [x, z, angle, seconds]; smooth start and stop */
  function route(points) {
    const total = points.reduce((s, p) => s + p[3], 0);
    return (t) => {
      t %= total;
      for (let i = 0; i < points.length; i++) {
        const b = points[i],
          a = points[(i + points.length - 1) % points.length];
        if (t < b[3]) {
          const k = smooth(t / b[3]);
          return [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * k);
        }
        t -= b[3];
      }
    };
  }
  function moving(kind, way) {
    const r = robot(kind),
      root = G(r.body),
      pos = route(way);
    let last = pos(0),
      clock = 0,
      k = 1;
    return {
      root,
      radius: 15.5,
      center: 4.4,
      view: [0.7, 0.42],
      openZoom: 0.42,
      openLift: 5,
      low: 0.02,
      explode: r.explode,
      tick(t, dt, open) {
        // it brakes when you take it apart; the parts gather in the middle of the picture
        k += ((open > 0.001 ? 0 : 1) - k) * Math.min(1, dt * 6);
        clock += dt * k;
        const now = pos(clock),
          [x, z, a] = now,
          dx = x - last[0],
          dz = z - last[1],
          c = Math.cos(a),
          s = Math.sin(a);
        r.drive(dx * c - dz * s, dx * s + dz * c, Math.abs(a - last[2]) > 3 ? 0 : a - last[2]);
        last = now;
        const m = 1 - smooth(open);
        r.body.position.set(x * m, 0, z * m);
        r.body.rotation.y = (a % (PI * 2)) * m;
      },
    };
  }

  /* ---------- models ---------- */
  const MODELS = {};

  MODELS["esp32-radar"] = () => {
    const root = G(),
      R = 6,
      chord = 2.7,
      cx = Math.sqrt(R * R - chord * chord),
      a0 = Math.atan2(chord, cx),
      H = 6.2,
      plastic = M(0xeeeeeb, 0.55),
      dark = M(0x151617, 0.42);
    const Yb = 4.6;
    // black base: two discs and a ring between them, brass legs
    const disc = (r) => {
      const s = new THREE.Shape();
      s.absarc(0, 0, r, 0, PI * 2);
      for (let i = 0; i < 6; i++) hole(s, 0.2, Math.cos(i * 1.047 + 0.5) * (r - 0.7), Math.sin(i * 1.047 + 0.5) * (r - 0.7));
      return s;
    };
    // the servo hangs in this opening on its two ears
    const slot = (s) => {
      const h = new THREE.Path();
      [
        [-0.65, -0.65],
        [-0.65, 0.65],
        [1.75, 0.65],
        [1.75, -0.65],
      ].forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y)));
      h.closePath();
      s.holes.push(h);
      return s;
    };
    const topDisc = N(slab(disc(6.5), 0.35, dark, Yb - 0.35), "Upper disc of the base", "Верхній диск основи"),
      lowDisc = N(slab(slot(disc(6.3)), 0.35, dark, Yb - 2.1), "Lower disc of the base", "Нижній диск основи"),
      ring = N(
        mesh(new THREE.CylinderGeometry(6.1, 6.1, 0.9, 64, 1, true), M(0x202122, 0.35, 0.2, { side: THREE.DoubleSide }), 0, Yb - 1.3, 0),
        "Side ring",
        "Бокове кільце",
      );
    const legs = N(
      G([0.55, 2.6, 3.7, 5.75].map((a) => cyl(0.3, 3.9, brass(), Math.cos(a) * 5.4, 1.95, Math.sin(a) * 5.4, "y", 6))),
      "Brass legs",
      "Латунні ніжки",
    );

    // white printed case, shape of the letter D
    const t = 0.28;
    // the curved part goes round the back
    // on the right it has an opening: the battery box looks out of the case there
    const arc = (from, to, h, y) => {
      const w = new THREE.Shape();
      w.absarc(0, 0, R, from, to, false);
      w.absarc(0, 0, R - t, to, from, true);
      return slab(w, h, plastic, y);
    };
    const curved = G(arc(-a0, 0.12, H, Yb + 0.02), arc(0.12, 0.6, H - 4.4, Yb + 4.42), arc(0.6, PI + a0, H, Yb + 0.02));
    const fw = 6.3,
      side = (cx * 2 - fw) / 2;
    const front = G(
      box(side, H, t, plastic, -cx + side / 2, Yb + H / 2, chord - t / 2),
      box(side, H, t, plastic, cx - side / 2, Yb + H / 2, chord - t / 2),
      box(fw, H - 4.5, t, plastic, 0, Yb + 4.5 + (H - 4.5) / 2, chord - t / 2),
    );
    const feet = G(
      [-1, 1].map((x) => {
        const f = slab(
          hole(
            shape([
              [x * 3.4, chord - 0.2],
              [x * 5.6, chord - 0.2],
              [x * 4.9, chord + 1.3],
              [x * 4.3, chord + 1.5],
              [x * 3.8, chord + 1.2],
            ]),
            0.18,
            x * 4.4,
            chord + 0.8,
          ),
          0.3,
          plastic,
          Yb + 0.02,
        );
        return G(f, cyl(0.28, 0.3, black(), x * 4.4, Yb + 0.42, chord + 0.8, "y", 16));
      }),
    );
    const port = box(0.05, 1.2, 1.1, M(0x0c0d0d, 0.9), 0, 0, 0);
    port.position.set(-Math.cos(0.02) * R - 0.005, Yb + 1.8, -0.1);
    const shell = N(G(curved, front, feet, port), "3D-printed case, my own model", "Корпус, надрукований на 3D-принтері за моєю моделлю");
    // lid
    const D = new THREE.Shape();
    D.absarc(0, 0, R + 0.12, -a0, PI + a0, false);
    const lid = N(G(slab(D, 0.45, plastic, 0, 0.08)), "Lid with the text WEB RADAR", "Кришка з написом WEB RADAR");
    const word = "WEB RADAR";
    [...word].forEach((c, i) => {
      if (c === " ") return;
      const a = -PI / 2 + ((word.length - 1) / 2 - i) * 0.2, // from +x to -x along the back edge
        l = text(c, 1.05, "#a9aaa6", 1, "800");
      l.position.set(Math.cos(a) * 4.75, 0.455, Math.sin(a) * 4.75);
      l.rotation.set(-PI / 2, 0, -a - PI / 2 + PI, "XYZ");
      lid.add(l);
    });
    lid.position.y = Yb + H + 0.04;

    // the servo stands in the base and turns the upper platform with everything on it; the sensor is fixed on the platform
    const mount = N(
      G(
        box(3.6, 0.25, 2.2, black(), 0, Yb + 0.13, 1.2),
        box(1.6, 3.1, 0.25, black(), 0, Yb + 1.8, 1.15),
        [-1, 1].map((x) => box(0.25, 2.6, 1.3, black(), x * 1.95, Yb + 1.4, 1.5)),
      ),
      "Holder of the bracket",
      "Тримач кронштейна",
    );
    const motor = N(
      at(
        servo(0x1c4fb8, ["MG90S servo: turns the platform from 15 to 165 degrees", "Сервопривід MG90S: повертає платформу від 15 до 165 градусів"]),
        0,
        Yb - 0.89,
        0,
      ),
      "MG90S servo: turns the platform from 15 to 165 degrees",
      "Сервопривід MG90S: повертає платформу від 15 до 165 градусів",
    );
    const head = G(),
      sensor = at(hcsr04(), 0, -0.35, 2.15);
    head.add(
      N(
        G(
          box(5.3, 0.2, 1.7, black(), 0, -1.5, 1.7),
          [-1, 1].map((x) => rbox(0.2, 2.5, 1.5, 0.05, black(), x * 2.6, -0.4, 1.9)),
          box(1.6, 0.2, 2.2, black(), 0, 0.55, 0.4),
          box(1.6, 1.9, 0.2, black(), 0, -0.45, 1.35),
          [-1, 1].map((x) => cyl(0.16, 0.1, steel(), x * 2.72, 0.35, 1.9, "x", 12)),
        ),
        "Bracket of the sensor",
        "Кронштейн датчика",
      ),
      sensor,
    );
    head.userData.keep = true;
    head.position.set(0, Yb + 2.9, 1.7);
    const board = at(esp32(), -3, Yb + 2.75, -0.55, PI / 2, 0, PI / 2), // stands on its edge near the window
      bat = at(
        battery(7, 3.7, 2, -1, "Battery box 7.4 V, the power switch is on it", "Акумулятори 7.4 В, кнопка ввімкнення прямо на відсіку"),
        4.1,
        Yb + 0.4,
        -2.2,
      );
    const reg = N(
      at(
        G(box(2.1, 0.14, 1.1, blue()), at(ecap(0.35, 0.8, 0xb9bec0, "#222222"), -0.7, 0.07, 0), box(0.6, 0.4, 0.6, black(), 0.2, 0.27, 0)),
        -0.6,
        Yb + 0.1,
        -4,
      ),
      "Buck converter: steps the battery voltage down",
      "Buck-перетворювач: знижує напругу акумуляторів",
    );
    const cap = N(at(ecap(0.42, 1.5), -3.2, Yb + 0.05, -3.2), "Capacitor", "Конденсатор");
    const cables = N(
      G(
        // sensor to the board: four wires side by side
        [0x2c62c9, 0x2f9a4c, 0xe3c21d, 0xe9e9e6].map((c, i) =>
          wire(
            [
              [(i - 1.5) * 0.254, Yb + 3.75, 3.55],
              [(i - 1.5) * 0.254, Yb + 4.1, 3.3],
              [(i - 1.5) * 0.254, Yb + 4.1, 0.6 - i * 0.3],
              [-2.2, Yb + 4.1, 0.6 - i * 0.3],
              [-2.2, Yb + 3.4, 0.6 - i * 0.3],
            ],
            c,
            { bend: 0.3, r: 0.06, ends: [head, board] },
          ),
        ),
        // batteries to the converter and the converter to the board
        [0xd6362c, 0x1f1f20].map((c, i) =>
          wire(
            [
              [0.65, Yb + 2.6 - i * 0.4, -2.6],
              [0.1 - i * 0.3, Yb + 2.6 - i * 0.4, -2.6],
              [0.1 - i * 0.3, Yb + 2.6 - i * 0.4, -3.75],
              [0.1 - i * 0.3, Yb + 0.3, -3.75],
            ],
            c,
            { ends: [bat, reg] },
          ),
        ),
        [0xd6362c, 0x1f1f20].map((c, i) =>
          wire(
            [
              [-1.5, Yb + 0.25, -4.2 + i * 0.4],
              [-1.95, Yb + 0.25, -4.2 + i * 0.4],
              [-1.95, Yb + 0.8 + i * 0.35, -4.2 + i * 0.4],
              [-1.95, Yb + 0.8 + i * 0.35, -1.83],
              [-2.25, Yb + 0.8 + i * 0.35, -1.83],
            ],
            c,
            { bend: 0.25, ends: [reg, board] },
          ),
        ),
      ),
      "Jump wires",
      "З'єднувальні дроти",
    );
    const arm = at(horn(0.05), 0, Yb - 0.58, 0);
    arm.scale.y = 0.8;
    const platform = G(arm, topDisc, shell, lid, mount, head, board, bat, reg, cap, cables);
    platform.userData.keep = true;
    root.add(lowDisc, ring, legs, motor, platform);
    let k = 1;
    return {
      root,
      radius: 9.6,
      center: 5.4,
      view: [0.42, 0.36],
      openZoom: 0.75,
      openLift: 6.2,
      low: 0,
      // the lid, then the case, and only when the case is high enough the boards go to the sides
      explode: apart(
        [
          [platform, 0, 2.6, 0, 0.1, 1],
          [lid, 0, 8.6, 0, 0.05, 0.7],
          [shell, 0, 6.4, 0, 0.15, 0.7],
          [motor, 0, 1.4, 0, 0.35, 1],
          [board, -4.2, 0, 0, 0.6, 1],
          [bat, 3.6, 0, 0, 0.6, 1],
          [reg, 0, 0, -3.2, 0.6, 1],
          [cap, -1.4, 0, -2.4, 0.6, 1],
          [head, 0, 0.8, 2.4, 0.6, 1],
        ],
        cables,
      ),
      tick(t, dt, open) {
        // 75 degrees to each side, like the real scan; it stops when you take it apart
        k += ((open > 0.02 ? 0 : 1) - k) * Math.min(1, dt * 3);
        platform.rotation.y = Math.sin(t * 0.5) * 1.3 * k;
      },
    };
  };

  MODELS["ir-robot"] = () => {
    // from one border to the other, a full stop, and a step to the side
    const m = moving("ir", [
      [0, 3.6, 0, 2],
      [0, 3.6, 0, 0.35],
      [0, -3.6, 0, 3],
      [0, -3.6, 0, 0.35],
      [2.6, -3.6, 0, 1.6],
      [2.6, -3.6, 0, 0.2],
      [2.6, 3.6, 0, 3],
      [2.6, 3.6, 0, 0.35],
      [0, 3.6, 0, 1.6],
      [0, 3.6, 0, 0.2],
      [0, 0, 0, 2],
    ]);
    m.radius = 16;
    return m;
  };

  MODELS["bluetooth-robot"] = () =>
    // forward and back, sideways, and a full turn on the spot: all four wheels always work
    moving("bt", [
      [0, 3, 0, 1.8],
      [0, 3, 0, 0.3],
      [0, 0, 0, 1.8],
      [3, 0, 0, 1.8],
      [3, 0, 0, 0.2],
      [-3, 0, 0, 2.8],
      [-3, 0, 0, 0.2],
      [0, 0, 0, 1.8],
      [0, 0, 0, 0.2],
      [0, 0, PI * 2, 6],
      [0, 0, 0, 0],
      [0, 0, 0, 0.3],
    ]);

  MODELS["led-tetris"] = () => {
    const root = G(),
      dev = G(),
      W = 12.6,
      L = 21,
      dark = M(0x222325, 0.6),
      deep = M(0x1a1b1c, 0.7);
    // the case lies on its back, the face looks up; later everything is turned to the viewer
    const face = new THREE.Shape();
    const f0 = round(W, L, 0.3);
    face.copy(f0);
    const win = new THREE.Path();
    [
      [-0.88, -5.3],
      [-0.88, 7.6],
      [2.38, 7.6],
      [2.38, -5.3],
    ].forEach(([x, z], i) => (i ? win.lineTo(x, -z) : win.moveTo(x, -z)));
    win.closePath();
    face.holes.push(win);
    hole(face, 1.15, 0.75, -7.6);
    hole(face, 1.5, 4.25, 8);
    const handle = N(G(rbox(1.7, 0.9, 17.4, 0.6, dark, -4.4, 0.75, -0.6)), "Raised grip", "Виступ, за який зручно тримати"),
      brand = N(G(rbox(3, 0.25, 15, 0.25, dark, 4.4, 0.4, -1.8)), "Name plate TETRIS KLEBAN", "Табличка TETRIS KLEBAN");
    const name = text("TETRIS KLEBAN", 1.35, "#050506", 11.6, "800");
    name.rotation.set(-PI / 2, 0, PI / 2);
    name.position.set(4.4, 0.54, -1.8);
    name.material.color.set(0xffffff);
    brand.add(name);
    const cover = N(slab(face, 0.3, dark, 0), "Front panel, 3D-printed", "Передня панель, надрукована на 3D-принтері");
    const lid = G(cover, handle, brand);
    lid.position.y = 3.1;
    // open box
    const tray = N(
      G(
        slab(round(W - 0.8, L - 0.8, 0.4), 0.3, deep, 0),
        [-1, 1].map((s) => box(0.3, 3, L - 0.8, deep, (s * (W - 1.1)) / 2, 1.6, 0)),
        [-1, 1].map((s) => box(W - 0.8, 3, 0.3, deep, 0, 1.6, (s * (L - 1.1)) / 2)),
        // every board stands on its own mounts
        [
          [-4.4, 3.2],
          [-0.1, 3.2],
          [-4.4, 8.4],
          [-0.1, 8.4],
        ].map(([x, z]) => cyl(0.24, 0.45, deep, x, 0.52, z)),
        [-1, 1].flatMap((x) => [-1, 1].map((z) => cyl(0.2, 1.13, deep, 0.75 + x, 0.86, -7.6 + z))),
        [-1, 1].flatMap((x) => [-1, 1].map((z) => cyl(0.2, 1.23, deep, 4.25 + x, 0.91, 8 + z))),
        [-5.5, 7.8].map((z) => box(1.8, 1.75, 0.3, deep, 1.5, 1.2, z)),
        // openings for the USB and the power of the Arduino
        box(1.4, 0.85, 0.06, black(), -3.35, 1.5, (L - 0.8) / 2),
        box(1.1, 0.85, 0.06, black(), -0.2, 1.5, (L - 0.8) / 2),
      ),
      "Case with mounts for the boards",
      "Корпус із кріпленнями для плат",
    );
    // display: four 8 x 8 matrices
    const cols = 8,
      rows = 32,
      p = 3.2 / 8,
      shown = N(G(), "Display: four 8 x 8 LED matrices", "Екран: чотири світлодіодні матриці 8 x 8");
    for (let i = 0; i < 4; i++)
      shown.add(
        box(3.16, 0.6, 3.16, M(0x2b2c2d, 0.6), 0.75, 0, -3.65 + i * 3.2),
        box(3.16, 0.14, 3.16, M(0x14507a, 0.5), 0.75, -0.75, -3.65 + i * 3.2),
        box(2.2, 0.5, 0.7, black(), 0.75, -0.5, -3.65 + i * 3.2),
      );
    const lamps = dots(
      cols * rows,
      new THREE.CylinderGeometry(0.155, 0.155, 0.06, 14),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
      (e, i) => e.position.set(0.75 + ((i % cols) - 3.5) * p, 0.33, -3.65 + 4.8 + (Math.floor(i / cols) - 15.5) * p),
    );
    const off = new THREE.Color(0x6f7274),
      on = new THREE.Color(0xff4a1f);
    for (let i = 0; i < cols * rows; i++) lamps.setColorAt(i, off);
    lamps.userData.flat = true;
    shown.add(lamps);
    shown.position.y = 2.95;
    const stick = N(
      G(
        box(2.6, 0.16, 2.6, M(0x141515, 0.5)),
        box(1.6, 1.1, 1.6, M(0x2a2b2c, 0.5), 0, 0.6, 0),
        cyl(0.35, 0.9, black(), 0, 1.5, 0),
        mesh(new THREE.SphereGeometry(0.95, 28, 12, 0, PI * 2, 0, PI / 2), black(), 0, 1.75, 0),
        cyl(0.95, 0.12, black(), 0, 1.75, 0),
      ),
      "Joystick: moves and turns the blocks",
      "Джойстик: рухає та повертає фігури",
    );
    stick.position.set(0.75, 1.5, -7.6);
    const buzz = N(
      G(
        box(2.6, 0.16, 2.6, M(0x141515, 0.5)),
        cyl(1.22, 1, black(), 0, 0.58, 0, "y", 36),
        dots(13, new THREE.CylinderGeometry(0.1, 0.1, 0.04, 10), M(0x000000, 1), (e, i) =>
          e.position.set(
            i ? Math.cos(i * 1.047) * (i > 6 ? 0.9 : 0.45) : 0,
            1.09,
            i ? Math.sin(i * 1.047 + (i > 6 ? 0.5 : 0)) * (i > 6 ? 0.9 : 0.45) : 0,
          ),
        ),
      ),
      "Buzzer: sounds of the game",
      "Зумер: звуки гри",
    );
    buzz.position.set(4.25, 1.6, 8);
    const brain = at(uno(), -2.2, 0.75, 5.8, 0, PI / 2);
    const cables = N(
      G(
        // Arduino to the joystick: a flat ribbon along the left wall
        [0xd6362c, 0x1f1f20, 0xe8872a, 0xe3c21d, 0xe9e9e6].map((c, i) =>
          wire(
            [
              [-4.62, 1.76, 4.2 + i * 0.254],
              [-4.62, 2.3, 4.2 + i * 0.254],
              [-3.2 + i * 0.22, 2.3, 4.2 + i * 0.254],
              [-3.2 + i * 0.22, 2.3, -8.1 + i * 0.254],
              [-0.55, 2.3, -8.1 + i * 0.254],
              [-0.55, 1.6, -8.1 + i * 0.254],
            ],
            c,
            { bend: 0.3, r: 0.06, ends: [brain, stick] },
          ),
        ),
        // Arduino to the buzzer, under the display
        [0x2c62c9, 0x6b3fa0].map((c, i) =>
          wire(
            [
              [0.22, 1.76, 5.8 + i * 0.254],
              [0.22, 1.98, 5.8 + i * 0.254],
              [2.95 - i * 0.254, 1.98, 5.8 + i * 0.254],
              [2.95 - i * 0.254, 1.98, 6.85],
              [3.1, 1.75, 6.85 + i * 0.05],
            ],
            c,
            { bend: 0.2, r: 0.06, ends: [brain, buzz] },
          ),
        ),
      ),
      "Jump wires",
      "З'єднувальні дроти",
    );
    dev.add(tray, brain, cables, stick, buzz, shown, lid);
    dev.position.y = -1.5;
    const stand = G(dev);
    stand.rotation.x = PI / 2;
    stand.position.y = 10.9;
    root.add(stand);

    /* the game plays by itself: a simple search for the best place */
    const F = [
      [
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
      ],
      [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ],
      [
        [0, 0],
        [1, 0],
        [2, 0],
        [1, 1],
      ],
      [
        [0, 0],
        [1, 0],
        [2, 0],
        [0, 1],
      ],
      [
        [0, 0],
        [1, 0],
        [2, 0],
        [2, 1],
      ],
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [2, 1],
      ],
      [
        [1, 0],
        [2, 0],
        [0, 1],
        [1, 1],
      ],
    ];
    let grid = Array.from({ length: rows }, () => Array(cols).fill(0)),
      cur = null,
      clock = 0,
      flash = 0;
    const spin = (f) => {
      const q = f.map(([x, y]) => [-y, x]),
        mx = Math.min(...q.map((c) => c[0])),
        my = Math.min(...q.map((c) => c[1]));
      return q.map(([x, y]) => [x - mx, y - my]);
    };
    const fits = (f, x, y) => f.every(([a, b]) => a + x >= 0 && a + x < cols && b + y < rows && (b + y < 0 || !grid[b + y][a + x]));
    function best() {
      let f = F[Math.floor(Math.random() * F.length)],
        win = null;
      for (let r = 0; r < 4; r++, f = spin(f))
        for (let x = 0; x < cols; x++) {
          let y = -2;
          if (!fits(f, x, y)) continue;
          while (fits(f, x, y + 1)) y++;
          if (y < 0) continue;
          const g = grid.map((l) => l.slice());
          f.forEach(([a, b]) => (g[b + y][a + x] = 1));
          let holes = 0,
            tall = 0,
            rough = 0,
            prev = null;
          for (let c = 0; c < cols; c++) {
            let h = 0;
            for (let q = 0; q < rows; q++) {
              if (g[q][c]) h = h || rows - q;
              else if (h) holes++;
            }
            tall += h;
            if (prev != null) rough += Math.abs(h - prev);
            prev = h;
          }
          const lines = g.filter((l) => l.every(Boolean)).length,
            score = lines * 9 - holes * 6 - tall * 0.5 - rough * 0.4;
          if (!win || score > win.score) win = { f, x, y: -2, end: y, score, from: 3 };
        }
      return win;
    }
    function show() {
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) lamps.setColorAt(y * cols + x, grid[y][x] ? on : off);
      if (cur) {
        const x = Math.round(cur.from + (cur.x - cur.from) * Math.min(1, (cur.y + 2) / 7));
        cur.f.forEach(([a, b]) => b + cur.y >= 0 && a + x >= 0 && a + x < cols && lamps.setColorAt((b + cur.y) * cols + a + x, on));
      }
      lamps.instanceColor.needsUpdate = true;
    }
    function step() {
      if (flash) {
        flash--;
        if (!flash) {
          grid = grid.filter((l) => !l.every(Boolean));
          while (grid.length < rows) grid.unshift(Array(cols).fill(0));
        }
        return;
      }
      if (!cur) {
        cur = best();
        if (!cur) grid = grid.map((l) => l.map(() => 0));
        return;
      }
      if (cur.y < cur.end) cur.y++;
      else {
        cur.f.forEach(([a, b]) => b + cur.y >= 0 && (grid[b + cur.y][a + cur.x] = 1));
        cur = null;
        if (grid.some((l) => l.every(Boolean))) flash = 2;
      }
    }
    for (let i = 0; i < 520; i++) step();
    show();
    return {
      root,
      radius: 13.2,
      center: 10.9,
      floor: 0.4,
      view: [-0.5, 0.12],
      openZoom: 0.3,
      openTurn: -0.45,
      low: -0.5,
      explode: apart(
        [
          [lid, 0, 9.4, 0],
          [shown, 0, 5.4, 0],
          [stick, 0, 3.2, 0],
          [buzz, 0, 2.8, 0],
          [brain, 0, 1.4, 0],
          [tray, 0, -3, 0],
        ],
        cables,
      ),
      tick(t, dt) {
        clock += dt;
        if (clock < 0.085) return;
        clock = 0;
        step();
        show();
      },
    };
  };

  MODELS["imu-stabilizer"] = () => {
    const root = G(),
      dark = M(0x1d1e20, 0.68),
      arrow = M(0x0f1011, 0.8);
    // the base stands on the table and never moves
    const base = N(
      G(
        mesh(new THREE.CylinderGeometry(4.1, 4.2, 3, 56, 1, true), M(0x1d1e20, 0.68, 0, { side: THREE.DoubleSide }), 0, 1.5, 0),
        cyl(4.1, 0.3, dark, 0, 0.15, 0, "y", 56),
        box(2.6, 0.18, 1.4, dark, 0.45, 0.38, 0),
        mesh(new THREE.TorusGeometry(3.95, 0.16, 10, 56), dark, 0, 3, 0, PI / 2),
        [0.6, 2.7, 4.8].map((a) => {
          const s = hole(round(2.6, 2.2, 1), 0.35, 0.35, 0);
          return at(slab(s, 0.45, dark), Math.cos(a) * 4.8, 0, -Math.sin(a) * 4.8, 0, a);
        }),
      ),
      "Base: stands still and holds the yaw servo",
      "Основа: стоїть нерухомо й тримає сервопривід осі yaw",
    );
    const small = (o) => (o.scale.setScalar(0.85), o);
    const yawM = small(at(servo(0x1c4fb8, ["Servo of the yaw axis", "Сервопривід осі рискання (yaw)"]), 0, 2.58, 0));
    // yaw: a turning table with two arms
    const yaw = G(
      N(
        G(
          cyl(3.55, 0.3, dark, 0, 3.17, 0, "y", 56),
          [-1, 1].map((x) => {
            const s = new THREE.Shape();
            s.moveTo(-1.5, 0);
            s.lineTo(1.5, 0);
            s.lineTo(1.05, 3.4);
            s.absarc(0, 3.4, 1.05, 0, PI);
            s.lineTo(-1.5, 0);
            const g = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false, curveSegments: 20 });
            return mesh(g, dark, x * 2.91 - 0.175, 3.3, 0, 0, PI / 2);
          }),
          cyl(0.25, 0.14, steel(), -3.15, 6.7, 0, "x", 12),
          rbox(2.9, 0.05, 0.6, 0.28, M(0x050506, 0.9), 0.1, 3.335, -2.45), // the opening for the wires
        ),
        "Yaw bracket",
        "Кронштейн осі yaw",
      ),
    );
    // the arm of the yaw servo is under the table, the arm of the pitch servo is outside, on the side bracket
    const yawArm = at(horn(0.02), 0, 2.88, 0),
      pitchArm = at(horn(0.42), 3.09, 6.7, 0, 0, 0, -PI / 2);
    yawArm.scale.set(0.85, 0.6, 0.85);
    pitchArm.scale.setScalar(0.85);
    yaw.add(yawArm, pitchArm);
    // pitch: a cradle between the arms, it turns round the x axis
    const pitch = G(
      N(
        G(
          box(5.14, 0.3, 2, dark, 0, -2.05, 0),
          [-1, 1].map((x) => box(0.3, 3.24, 2, dark, x * 2.42, -0.58, 0)),
          box(4.54, 0.14, 2, dark, 0, 0.97, 0),
          cyl(0.25, 0.14, steel(), -2.64, 0, 0, "x", 12),
        ),
        "Cradle of the pitch axis",
        "Рамка осі pitch",
      ),
      small(at(servo(0x1c4fb8, ["Servo of the pitch axis", "Сервопривід осі тангажа (pitch)"]), 2.3, 0, 0, 0, 0, -PI / 2)),
      small(at(servo(0x1c4fb8, ["Servo of the roll axis", "Сервопривід осі крену (roll)"]), 0, 1.56, 0.95, PI / 2)),
    );
    pitch.position.y = 6.7;
    // roll: the upper bracket with the platform, it turns round the z axis
    const roll = G();
    roll.position.y = 1.56;
    const topPlate = round(6.4, 7.4, 0.5);
    for (const z of [-2.6, 2.6]) {
      const h = new THREE.Path();
      h.absarc(-1.5, -z, 0.42, PI / 2, PI * 1.5);
      h.lineTo(1.5, -z - 0.42);
      h.absarc(1.5, -z, 0.42, -PI / 2, PI / 2);
      topPlate.holes.push(h);
    }
    const mark = slab(
      shape([
        [-0.35, 1.3],
        [0.35, 1.3],
        [0.35, -0.3],
        [1, -0.3],
        [0, -1.6],
        [-1, -0.3],
        [-0.35, -0.3],
      ]),
      0.06,
      arrow,
      2.33,
    );
    const plate = N(G(slab(topPlate, 0.38, M(0x3a3c3f, 0.85), 1.95), mark), "Platform that the three axes turn", "Платформа, яку повертають три осі");
    const imu = N(
      G(
        box(1.5, 0.12, 2, blue()),
        box(0.45, 0.12, 0.45, black(), 0, 0.12, 0),
        at(text("MPU6050", 0.24, "#fff", 1.2), 0, 0.07, 0.6, -PI / 2),
        at(pins(8, 0.35), -0.6, 0.06, 0, 0, PI / 2),
      ),
      "MPU6050 sensor: measures the tilt",
      "Датчик MPU6050: вимірює нахил",
    );
    imu.position.set(0, 1.47, 0);
    const post = N(
      G(
        box(2.4, 0.2, 3.44, dark, 0, 1.3, 0),
        box(2.4, 1.9, 0.22, dark, 0, 0.35, 1.5),
        box(2.4, 1.9, 0.22, dark, 0, 0.35, -1.6),
        cyl(0.2, 0.3, steel(), 0, 0, -1.35, "z", 12),
        [-1, 1].flatMap((x) => [-1, 1].map((z) => cyl(0.14, 0.55, brass(), x * 1, 1.675, z * 1.45, "y", 6))),
      ),
      "Bracket of the roll axis",
      "Кронштейн осі roll",
    );
    // the arm of the roll servo is on the front of the upper bracket
    const rollArm = at(horn(0.38), 0, 0, 1.615, PI / 2, PI / 2, 0);
    rollArm.scale.setScalar(0.7);
    roll.add(post, imu, plate, rollArm);
    pitch.add(roll);
    yaw.add(pitch);
    /* the wires of every servo and of the sensor go through the table down into the base */
    const lead = [0x7a4a26, 0xd6362c, 0xe8872a],
      Z = -2.45,
      cables = N(G(), "Wires of the servos and of the sensor", "Дроти сервоприводів і датчика"),
      down = (x, color, r) =>
        cables.add(
          wire(
            [
              [x, 3.3, Z],
              [x, 0.7, Z],
              [x * 0.6, 0.45, Z + 0.7],
            ],
            color,
            { r, bend: 0.3, ends: [yaw, base] },
          ),
        );
    lead.forEach((c, i) => {
      const q = i * 0.12,
        o = { r: 0.055, bend: 0.3 };
      // roll servo: out of its side, round the bracket, down
      cables.add(
        wire(
          [
            [1.4, 7.95 + q, -0.6],
            [1.62, 7.95 + q, -0.6],
            [1.62, 7.95 + q, Z + q - 0.1],
            [1.1 + q, 7.4 + q, Z],
            [1.1 + q, 3.3, Z],
          ],
          c,
          { ...o, ends: [pitch, yaw] },
        ),
        // pitch servo: straight back and down
        wire(
          [
            [0.55 + q, 5.75, -0.45],
            [0.55 + q, 5.75, Z],
            [0.55 + q, 3.3, Z],
          ],
          c,
          { ...o, ends: [pitch, yaw] },
        ),
        // yaw servo: inside the base
        wire(
          [
            [-0.45, 0.9 + q, 0],
            [-1.6, 0.9 + q, 0],
            [-1.6, 0.9 + q, -1.6],
            [-0.9, 0.45, -1.9],
          ],
          c,
          { ...o, ends: [yawM, base] },
        ),
      );
      down(1.1 + q, c, 0.055);
      down(0.55 + q, c, 0.055);
    });
    [0xd6362c, 0x1f1f20, 0xe3c21d, 0x2f9a4c].forEach((c, i) => {
      const x = -0.9 + i * 0.16;
      cables.add(
        wire(
          [
            [x, 9.82, -0.9],
            [x, 9.82, Z],
            [x, 3.3, Z],
          ],
          c,
          { r: 0.055, bend: 0.5, ends: [imu, yaw] },
        ),
      );
      down(x, c, 0.055);
    });
    root.add(base, yawM, yaw, cables);
    [yaw, pitch, roll].forEach((o) => (o.userData.keep = true));
    let k = 1;
    // there and back with a soft start and a soft stop
    const go = (t, from, long, times = 1) => Math.sin(smooth((t - from) / long) * PI * 2 * times),
      pose = (t) => {
        t %= 26;
        return t < 14 ? [go(t, 0.5, 4), go(t, 5, 4), go(t, 9.5, 4)] : [go(t, 14.2, 11), go(t, 14.2, 11, 2), go(t, 14.2, 11, 3)];
      };
    const ways = apart(
      [
        [yawM, 0, 1.6, 0],
        [yaw, 0, 3.4, 0],
        [pitch, 0, 3.4, 0],
        [roll, 0, 2.6, 0],
        [plate, 0, 2, 0],
        [imu, 0, 1, 0],
      ],
      cables,
    );
    return {
      root,
      radius: 9,
      center: 5.4,
      view: [0.62, 0.34],
      calm: true, // the camera waits: only the motors move
      openZoom: 0.95,
      openLift: 6.4,
      low: 0,
      explode: ways,
      tick(t, dt, open) {
        k += ((open > 0.001 ? 0 : 1) - k) * Math.min(1, dt * 6);
        // first every motor alone, then all three together: yaw round the vertical y, pitch round x, roll round z
        const [a, b, c] = pose(t);
        yaw.rotation.y = a * 0.75 * k;
        pitch.rotation.x = b * 0.34 * k;
        roll.rotation.z = c * 0.28 * k;
        ways.stretch();
      },
    };
  };

  MODELS["esp32-thermostat"] = () => {
    const root = G(),
      bb = breadboard(11, 5.5),
      brain = at(esp32(), -1.6, 1.18, 0, 0, PI / 2);
    // relay module
    const lamp = led(0xe0352b, 0),
      relay = N(
        G(
          box(5, 0.16, 2.6, M(0x12429a, 0.45)),
          box(1.9, 1.55, 1.55, M(0x2269cf, 0.4), 0.2, 0.86, 0),
          at(text("SRD-05VDC", 0.22, "#eaf1ff", 1.5), 0.2, 1.65, -0.25, -PI / 2),
          at(text("10A 250VAC", 0.18, "#eaf1ff", 1.3), 0.2, 1.65, 0.2, -PI / 2),
          at(terminal(3), 2, 0.08, 0, 0, PI / 2),
          at(pins(3, 0.7), -2.2, 0.08, 0, 0, PI / 2),
          box(0.3, 0.2, 0.3, black(), -1.3, 0.18, 0.5),
          at(lamp, -1.4, 0.05, -0.75),
        ),
        "Relay module: switches the load on and off",
        "Модуль реле: вмикає та вимикає навантаження",
      );
    at(relay, 8.4, 0.08, 0);
    const dht = N(
      G(
        rbox(1.25, 1.6, 0.6, 0.1, M(0x2f86d6, 0.45), 0, 1.3, 0),
        [0, 1, 2, 3].flatMap((i) => [-1, 0, 1].map((j) => box(0.26, 0.16, 0.04, M(0x0f3f73, 0.8), j * 0.34, 0.85 + i * 0.3, 0.31))),
        at(pins(4, 0.55), 0, 0, 0),
      ),
      "DHT11: measures temperature and humidity",
      "DHT11: вимірює температуру та вологість",
    );
    at(dht, 3.9, 0.85, 0.9);
    const RED = 0xd6362c,
      DARK = 0x1f1f20,
      T = 0.86;
    const cables = N(
      G(
        // short jumpers to the power lines
        wire(
          [
            [-3.8, T, 1.7],
            [-3.8, T + 0.45, 1.7],
            [-3.8, T + 0.45, 2.2],
            [-3.8, T, 2.2],
          ],
          RED,
          { bend: 0.2 },
        ),
        wire(
          [
            [-3.3, T, 1.7],
            [-3.3, T + 0.45, 1.7],
            [-3.3, T + 0.45, 2.45],
            [-3.3, T, 2.45],
          ],
          DARK,
          { bend: 0.2 },
        ),
        wire(
          [
            [3.52, T, 1.5],
            [3.52, T + 0.45, 1.5],
            [3.52, T + 0.45, 2.2],
            [3.52, T, 2.2],
          ],
          RED,
          { bend: 0.2 },
        ),
        wire(
          [
            [4.28, T, 1.5],
            [4.28, T + 0.45, 1.5],
            [4.28, T + 0.45, 2.45],
            [4.28, T, 2.45],
          ],
          DARK,
          { bend: 0.2 },
        ),
        // DHT11 data
        wire(
          [
            [3.77, T, 1.4],
            [3.77, T + 0.9, 1.4],
            [3.77, T + 0.9, 1.75],
            [0.2, T + 0.9, 1.75],
            [0.2, T, 1.75],
          ],
          0xe3c21d,
        ),
        // relay: signal, minus and plus
        wire(
          [
            [0.2, T, -1.75],
            [0.2, T + 1.3, -1.75],
            [6.2, T + 1.3, -1.75],
            [6.2, T + 1.3, -0.254],
            [6.2, 0.7, -0.254],
          ],
          0x2f9a4c,
          { plug: 1, ends: [bb, relay] },
        ),
        wire(
          [
            [5.1, T, 2.2],
            [5.1, T + 1.3, 2.2],
            [6.2, T + 1.3, 2.2],
            [6.2, T + 1.3, 0.254],
            [6.2, 0.7, 0.254],
          ],
          RED,
          { plug: 1, ends: [bb, relay] },
        ),
        wire(
          [
            [4.8, T, 2.45],
            [4.8, T + 1.75, 2.45],
            [6.2, T + 1.75, 2.45],
            [6.2, T + 1.75, 0],
            [6.2, 0.7, 0],
          ],
          DARK,
          { plug: 1, ends: [bb, relay] },
        ),
      ),
      "Jump wires",
      "З'єднувальні дроти",
    );
    root.add(bb, brain, relay, dht, cables);
    root.children.forEach((o) => (o.position.x -= 2.7));
    return {
      root,
      radius: 9,
      center: 1.6,
      view: [0.35, 0.62],
      openZoom: 0.12,
      openLift: 1.2,
      low: 0.02,
      explode: apart(
        [
          [brain, 0, 2.6, 0, 0.1, 1],
          [dht, 0, 2.6, 0, 0.1, 1],
          [relay, 1.6, 0, 0, 0.1, 1],
        ],
        cables,
      ),
      tick(t) {
        // it gets colder: the relay switches on, it gets warmer: the relay switches off
        lamp.userData.led.emissiveIntensity = Math.sin(t * 0.8) > 0 ? 1.6 : 0;
      },
    };
  };

  MODELS["turtle-robot"] = () => {
    const root = G(),
      shellM = M(0x6f7d58, 0.6, 0, { flatShading: true }),
      dark = M(0x2a2d2b, 0.65),
      wheels = [];
    // shell: a dome of flat plates
    const g = new THREE.SphereGeometry(1, 10, 5, 0, PI * 2, 0, PI / 2),
      dome = mesh(g, shellM, 0, 5, 0);
    dome.scale.set(6.6, 4.4, 8);
    const seams = new THREE.LineSegments(new THREE.EdgesGeometry(g, 8), new THREE.LineBasicMaterial({ color: 0x3f4a35 }));
    seams.scale.set(6.63, 4.42, 8.04);
    seams.position.y = 5.01;
    const shell = N(
      G(dome, seams, mesh(new THREE.CylinderGeometry(1, 0.93, 0.7, 10).rotateY(PI / 10), shellM, 0, 4.65, 0)),
      "Shell: looks like the shell of a pond turtle",
      "Панцир: схожий на панцир болотяної черепахи",
    );
    shell.children[2].scale.set(6.6, 1, 8);
    const belly = N(
      G(
        rbox(9.4, 2.4, 13, 1.4, dark, 0, 2.7, 0),
        rbox(7, 1.1, 10, 1, dark, 0, 4.4, 0), // the shell sits on this step
        [-4.6, 4.6].map((z) => cyl(0.4, 10.4, dark, 0, 2.1, z, "x", 16)),
        rbox(1.7, 0.9, 0.3, 0.1, M(0x101211, 0.7), 0, 3, -6.5),
        at(text("CHARGE", 0.42, "#d6dccf", 1.9), 4.76, 3, 2, 0, PI / 2),
      ),
      "Body with electronics and wireless charging",
      "Корпус з електронікою та бездротовою зарядкою",
    );
    for (const [x, z] of [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      const w = N(
        G(
          cyl(1.9, 1.7, M(0x1b1d1c, 0.85), 0, 0, 0, "x", 32),
          cyl(1, 1.76, M(0x6b716a, 0.5, 0.3), 0, 0, 0, "x", 20),
          cyl(0.4, 1.86, dark, 0, 0, 0, "x", 6),
          dots(16, new THREE.BoxGeometry(1.74, 0.32, 0.42), M(0x1b1d1c, 0.85), (e, i) => {
            const a = (i / 16) * PI * 2;
            e.position.set(0, Math.cos(a) * 1.95, Math.sin(a) * 1.95);
            e.rotation.x = a;
          }),
        ),
        "Wheel for soft ground",
        "Колесо для м'якого ґрунту",
      );
      w.position.set(x * 5.7, 2.1, z * 4.6);
      wheels.push(w);
    }
    /* a point on the shell and the direction of the flat plate there */
    const ray = new THREE.Raycaster(),
      up = new THREE.Vector3(0, 1, 0);
    dome.updateMatrixWorld(true);
    const spot = (x, z) => {
      ray.set(new THREE.Vector3(x, 30, z), new THREE.Vector3(0, -1, 0));
      const h = ray.intersectObject(dome)[0];
      return { y: h.point.y, n: h.face.normal.clone().transformDirection(dome.matrixWorld.clone().invert().transpose()) };
    };
    const lens = (r, x, y, z) => G(cyl(r, 0.5, black(), x, y, z, "z"), cyl(r * 0.72, 0.52, M(0x16324a, 0.1, 0.6), x, y, z + 0.02, "z"));
    // head: two cameras on a mast
    const head = N(
      G(rbox(3.4, 1.6, 1.5, 0.3, dark, 0, 0, 0), lens(0.55, -0.8, 0, 0.7), lens(0.55, 0.8, 0, 0.7)),
      "RGB camera and thermal camera",
      "RGB-камера і тепловізор",
    );
    const mastY = spot(-1.2, 2.2).y;
    head.position.set(-1.2, mastY + 2.7, 2.2);
    const mast = N(cyl(0.35, 2.2, dark, -1.2, mastY + 0.8, 2.2), "Mast", "Щогла");
    const lidar = N(
      G(
        cyl(0.9, 0.9, black(), 0, 0, 0),
        cyl(0.92, 0.3, M(0x16324a, 0.15, 0.5), 0, 0.05, 0),
        cyl(0.7, 0.2, dark, 0, 0.5, 0),
        cyl(0.5, 0.9, dark, 0, -0.7, 0),
      ),
      "LiDAR: sees obstacles around",
      "LiDAR: бачить перешкоди навколо",
    );
    lidar.position.set(1.7, spot(1.7, 0).y + 0.85, 0);
    const eyes = N(G(rbox(3, 1.4, 1, 0.3, dark, 0, 0, 0), lens(0.45, -0.7, 0, 0.5), lens(0.45, 0.7, 0, 0.5)), "Front cameras", "Передні камери");
    eyes.position.set(0, 3, 7);
    const ant = N(
      G([-0.7, 0.7].map((x) => G(cyl(0.22, 0.5, black(), x, 0.2, 0), cyl(0.12, 3.4, black(), x, 2, 0, "y", 12, 0.09)))),
      "Antennas: LoRa and WiFi",
      "Антени: LoRa та WiFi",
    );
    ant.position.set(2.2, spot(2.9, -3.2).y, -3.2);
    ant.children.forEach((c, i) => c.position.set(0, spot(2.2 + (i ? 0.7 : -0.7), -3.2).y - spot(2.9, -3.2).y, 0));
    const gps = N(G(cyl(0.9, 0.35, white(), 0, 0, 0), cyl(0.35, 0.5, dark, 0, -0.35, 0)), "GPS receiver", "GPS-приймач");
    gps.position.set(-1.8, spot(-1.8, -2.2).y + 0.5, -2.2);
    const probe = N(
      G(cyl(0.3, 1.4, steel(), 0, 0, 0), cyl(0.42, 0.5, dark, 0, 0.8, 0)),
      "Temperature, humidity and water sensors",
      "Датчики температури, вологості та води",
    );
    probe.position.set(-4.6, spot(-4.6, 0.4).y + 0.45, 0.4);
    probe.rotation.z = 0.5;
    const tag = N(
      at(
        decal(1.5, 1.5, 80, (c) => {
          c.scale(1.5 / 1.9, 1.5 / 1.9);
          c.fillStyle = "#f4f4ef";
          c.fillRect(0, 0, 1.9, 1.9);
          c.fillStyle = "#151615";
          c.fillRect(0.2, 0.2, 1.5, 1.5);
          c.fillStyle = "#f4f4ef";
          [
            [0.45, 0.45],
            [0.95, 0.45],
            [0.7, 0.7],
            [1.2, 0.95],
            [0.45, 1.2],
          ].forEach(([x, y]) => c.fillRect(x, y, 0.25, 0.25));
        }),
        0,
        0,
        0,
      ),
      "Visual tag",
      "Візуальна мітка",
    );
    // the tag is glued to a flat plate of the shell and rises together with it
    const where = spot(2.5, 4.1);
    tag.position.set(2.5, where.y, 4.1).addScaledVector(where.n, 0.04);
    tag.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), where.n);
    shell.add(tag);
    root.add(shell, belly, ...wheels, head, mast, lidar, eyes, ant, gps, probe);
    let px = 0;
    return {
      root,
      radius: 12.4,
      center: 5.2,
      view: [0.6, 0.3],
      openZoom: 0.3,
      openLift: 2.4,
      low: 0,
      explode: apart([
        [shell, 0, 3.6, 0],
        [mast, 0, 5.6, 0],
        [head, 0, 7, 0],
        [lidar, 0, 5.6, 0],
        [ant, 0, 5.6, 0],
        [gps, 0, 5.2, 0],
        [probe, -0.8, 5.6, 0],
        [eyes, 0, 0, 2.2],
        ...wheels.map((w) => [w, Math.sign(w.position.x) * 2.6, 0, 0]),
      ]),
      tick(t, dt, open) {
        head.rotation.y = Math.sin(t * 0.5) * 0.55;
        const z = Math.sin(t * 0.35) * 1.6 * (open > 0.02 ? 0.999 : 1);
        wheels.forEach((w) => (w.rotation.x += (z - px) / 2.1));
        root.position.z = z;
        px = z;
      },
    };
  };

  MODELS.rx5808 = () => {
    const B = window.RX5808,
      W = B.w / 10,
      H = B.h / 10,
      S = 15, // pixels in a millimetre
      root = G(),
      X = (x) => x / 10 - W / 2,
      Z = (y) => y / 10 - H / 2;
    const layer = (draw) => paint(B.w, B.h, S, draw);
    const tracks = (g, list, color) => {
      g.strokeStyle = color;
      g.lineCap = "round";
      list.forEach(([a, b, c, d, w]) => {
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(c, d);
        g.stroke();
      });
    };
    const pads = (g, list) =>
      list.forEach(([x, y, w, h, a, kind, dw, dh, np]) => {
        g.save();
        g.translate(x, y);
        g.rotate((-a * PI) / 180);
        if (!np) {
          g.fillStyle = dw ? "#d9b451" : "#cdd1cd";
          g.beginPath();
          g.roundRect(-w / 2, -h / 2, w, h, kind < 2 ? Math.min(w, h) / 2 : kind === 2 ? Math.min(w, h) * 0.22 : 0);
          g.fill();
        }
        if (dw) {
          g.fillStyle = "#10120f";
          g.beginPath();
          g.roundRect(-dw / 2, -dh / 2, dw, dh, Math.min(dw, dh) / 2);
          g.fill();
        }
        g.restore();
      });
    const vias = (g, ring, hole) =>
      B.via.forEach(([x, y, s]) => {
        g.fillStyle = ring;
        g.beginPath();
        g.arc(x, y, s / 2, 0, 7);
        g.fill();
        g.fillStyle = hole;
        g.beginPath();
        g.arc(x, y, s / 4, 0, 7);
        g.fill();
      });
    const MASK = "#0f5138",
      LINE = "#1d7552";
    const front = layer((g) => {
      g.fillStyle = MASK;
      g.fillRect(0, 0, B.w, B.h);
      tracks(g, B.tf, LINE);
      vias(g, "#1d7552", "#0a2f21");
      pads(g, B.pf);
      g.strokeStyle = "#f1f3ee";
      g.lineCap = "round";
      B.silk.forEach(([a, b, c, d, w]) => {
        g.lineWidth = Math.max(0.14, w);
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(c, d);
        g.stroke();
      });
      g.fillStyle = "#f1f3ee";
      g.textAlign = "center";
      g.textBaseline = "middle";
      B.text.forEach(([s, x, y, a, z]) => {
        g.save();
        g.translate(x, y);
        g.rotate((-a * PI) / 180);
        g.font = `600 ${z * 1.25}px "Golos Text", sans-serif`;
        g.fillText(s, 0, 0);
        g.restore();
      });
    });
    const backT = layer((g) => {
      g.fillStyle = MASK;
      g.fillRect(0, 0, B.w, B.h);
      tracks(g, B.tb, LINE);
      vias(g, "#1d7552", "#0a2f21");
      pads(g, B.pb);
    });
    const plane = layer((g) => {
      g.fillStyle = "#b8763a";
      g.fillRect(0, 0, B.w, B.h);
      g.strokeStyle = "#2b2117";
      g.lineWidth = 1.2;
      g.strokeRect(0, 0, B.w, B.h);
      g.fillStyle = "#2b2117";
      B.via.forEach(([x, y, s]) => {
        g.beginPath();
        g.arc(x, y, s * 0.75, 0, 7);
        g.fill();
      });
      B.pf.forEach(([x, y, w, h, a, k, d]) => {
        if (!d) return;
        g.beginPath();
        g.arc(x, y, Math.max(w, h) * 0.62, 0, 7);
        g.fill();
      });
    });
    const out = () => {
      const s = round(W, H, 0.02);
      B.parts.filter((p) => p[2].startsWith("Mounting")).forEach((p) => hole(s, 0.16, X(p[3]), Z(p[4])));
      return s;
    };
    const flat = (tex, y, down) => {
      const g = new THREE.ShapeGeometry(out(), 24),
        uv = g.attributes.uv,
        p = g.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, (p.getY(i) + H / 2) / H);
      g.rotateX(-PI / 2);
      return mesh(
        g,
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0, side: down ? THREE.BackSide : THREE.FrontSide }),
        0,
        y,
        0,
      );
    };
    const th = 0.04,
      names = [
        ["Layer 1, top: signals and all the parts", "Шар 1, верхній: сигнали й усі компоненти"],
        ["Layer 2, inside: copper plane", "Шар 2, внутрішній: суцільна мідь"],
        ["Layer 3, inside: copper plane", "Шар 3, внутрішній: суцільна мідь"],
        ["Layer 4, bottom: signals", "Шар 4, нижній: сигнали"],
      ];
    const sheets = names.map((n, i) => {
      const y = 0.12 - i * th,
        core = slab(out(), th * 0.98, M(i === 0 || i === 3 ? 0x1a4a35 : 0x8d8250, 0.7), y);
      return N(
        G(
          core,
          flat(i === 0 ? front : i === 3 ? backT : plane, i === 3 ? y - 0.001 : y + th + 0.001, i === 3),
          i === 3 && flat(plane, y + th + 0.001),
        ),
        ...n,
      );
    });

    /* parts */
    const T0 = 0.161; // top of the board
    const small = [],
      big = [];
    const about = {
      U3: ["U3, BQ25703A: battery charge controller", "U3, BQ25703A: контролер заряду акумулятора"],
      U2: ["U2, TPS62175: step-down converter, 3.3 V", "U2, TPS62175: знижувальний перетворювач, 3.3 В"],
      U1: ["U1, HY2120: battery protection", "U1, HY2120: захист акумулятора"],
      U4: ["U4, RX5808: 5.8 GHz video receiver", "U4, RX5808: приймач відео 5.8 ГГц"],
      U5: ["U5, ATmega328P: the microcontroller", "U5, ATmega328P: мікроконтролер"],
      U6: ["U6, CP2102N: USB to UART", "U6, CP2102N: перетворювач USB-UART"],
      Y2: ["Y2, crystal 16 MHz", "Y2, кварц 16 МГц"],
      J1: ["J1, JST-XH: battery connector", "J1, JST-XH: роз'єм акумулятора"],
      J2: ["J2, USB-C: power and data", "J2, USB-C: живлення і дані"],
      J3: ["J3, SMA: antenna connector", "J3, SMA: роз'єм антени"],
      J4: ["J4: video output", "J4: вихід відео"],
      J5: ["J5: ICSP, programming of the microcontroller", "J5: ICSP, прошивка мікроконтролера"],
      D1: ["D1, LED", "D1, світлодіод"],
    };
    const kind = {
      R: ["resistor", "резистор"],
      C: ["capacitor", "конденсатор"],
      L: ["inductor", "котушка"],
      Q: ["MOSFET transistor", "MOSFET-транзистор"],
      SW: ["button", "кнопка"],
      FB: ["ferrite bead", "феритова намистина"],
      F: ["fuse", "запобіжник"],
      J: ["test contact", "контакт"],
    };
    const ic = (w, d, h, label, size) =>
      G(
        box(w, h, d, M(0x1a1b1c, 0.55), 0, h / 2 + 0.01, 0),
        cyl(0.03, 0.005, M(0x777a78, 0.6), -w / 2 + 0.07, h + 0.012, -d / 2 + 0.07, "y", 12),
        label && at(text(label, size, "#c8cbc6", w * 0.84), 0, h + 0.014, 0, -PI / 2),
      );
    const lead = steel();
    let lampM;
    const make = {
      R_0805: () => G(box(0.12, 0.05, 0.125, M(0x17181a, 0.5), 0, 0.03, 0), box(0.2, 0.045, 0.12, lead, 0, 0.025, 0)),
      R_1206: () => G(box(0.23, 0.06, 0.165, M(0x17181a, 0.5), 0, 0.035, 0), box(0.32, 0.055, 0.16, lead, 0, 0.03, 0)),
      Fuse: () => G(box(0.12, 0.07, 0.125, M(0x2e6b45, 0.5), 0, 0.04, 0), box(0.2, 0.06, 0.12, lead, 0, 0.032, 0)),
      C_0805: () => G(box(0.12, 0.125, 0.127, M(0xa98463, 0.55), 0, 0.066, 0), box(0.2, 0.12, 0.122, lead, 0, 0.064, 0)),
      LED: () => {
        lampM = new THREE.MeshStandardMaterial({ color: 0xf6f1c8, emissive: 0x59ff86, emissiveIntensity: 0.4, roughness: 0.3 });
        return G(box(0.12, 0.08, 0.12, lampM, 0, 0.05, 0), box(0.2, 0.05, 0.122, white(), 0, 0.03, 0));
      },
      "SOT-23": () =>
        G(
          box(0.14, 0.1, 0.29, M(0x1a1b1c, 0.55), 0, 0.075, 0),
          [
            [-1, -0.095],
            [-1, 0.095],
            [1, 0],
          ].map(([x, z]) => box(0.07, 0.03, 0.045, lead, x * 0.1, 0.02, z)),
        ),
      "SOT-23-6": () =>
        G(
          box(0.16, 0.11, 0.29, M(0x1a1b1c, 0.55), 0, 0.08, 0),
          [-1, 1].flatMap((x) => [-0.095, 0, 0.095].map((z) => box(0.08, 0.03, 0.045, lead, x * 0.115, 0.02, z))),
        ),
      TQFP: () =>
        G(
          ic(0.7, 0.7, 0.11, "ATMEGA328P", 0.085),
          dots(32, new THREE.BoxGeometry(0.035, 0.02, 0.12), lead, (e, i) => {
            const s = Math.floor(i / 8),
              o = ((i % 8) - 3.5) * 0.08;
            e.position.set([o, 0.4, o, -0.4][s], 0.02, [0.4, o, -0.4, o][s]);
            e.rotation.y = s % 2 ? PI / 2 : 0;
          }),
        ),
      "QFN-28": () => ic(0.5, 0.5, 0.085, "CP2102N", 0.09),
      Texas: () => ic(0.4, 0.4, 0.08, "BQ25703A", 0.075),
      WSON: () => ic(0.2, 0.3, 0.075),
      L_10: () =>
        G(
          rbox(1.02, 0.46, 1.02, 0.18, M(0x3a3c3d, 0.7), 0, 0.24, 0),
          box(0.25, 0.08, 1.02, lead, -0.44, 0.045, 0),
          box(0.25, 0.08, 1.02, lead, 0.44, 0.045, 0),
        ),
      CP_Elec: () =>
        G(
          box(0.83, 0.12, 0.83, black(), 0, 0.07, 0),
          cyl(0.4, 0.95, M(0xb9bec1, 0.35, 0.85), 0, 0.6, 0, "y", 40),
          mesh(new THREE.CylinderGeometry(0.392, 0.392, 0.012, 24, 1, false, PI, PI), black(), 0, 1.078, 0),
        ),
      Crystal: () => G(box(0.32, 0.06, 0.25, M(0x8d8c86, 0.5), 0, 0.035, 0), box(0.29, 0.03, 0.22, steel(), 0, 0.075, 0)),
      SW_: () =>
        G(
          box(0.6, 0.32, 0.6, M(0x2a2b2c, 0.6), 0, 0.17, 0),
          box(0.6, 0.04, 0.6, steel(), 0, 0.345, 0),
          cyl(0.175, 0.14, black(), 0, 0.43, 0),
          [-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.18, 0.03, 0.12, lead, x * 0.38, 0.02, z * 0.225))),
        ),
      PinHeader_1x01: () => row(1, 1),
      PinHeader_1x03: () => row(1, 3),
      PinHeader_2x03: () => row(2, 3),
      JST: () =>
        G(
          box(1, 0.15, 0.575, white(), 0.25, 0.09, 0.05),
          box(1, 0.6, 0.07, white(), 0.25, 0.4, -0.2),
          box(1, 0.6, 0.07, white(), 0.25, 0.4, 0.3),
          box(0.07, 0.6, 0.5, white(), -0.215, 0.4, 0.05),
          box(0.07, 0.6, 0.5, white(), 0.715, 0.4, 0.05),
          [0, 1, 2].map((i) => box(0.064, 0.55, 0.064, gold(), i * 0.25, 0.4, 0)),
        ),
    };
    function row(c, r) {
      const g = G();
      for (let i = 0; i < c; i++)
        for (let j = 0; j < r; j++)
          g.add(box(0.25, 0.25, 0.25, black(), i * 0.254, 0.13, j * 0.254), box(0.064, 1.12, 0.064, gold(), i * 0.254, 0.4, j * 0.254));
      return g;
    }
    B.parts.forEach(([ref, val, fp, x, y, a]) => {
      if (fp.startsWith("Mounting") || ["U4", "J3", "J2"].includes(ref)) return;
      const k = Object.keys(make)
        .filter((q) => fp.startsWith(q))
        .sort((p, q) => q.length - p.length)[0];
      if (!k) return;
      const o = make[k]();
      put(o, X(x), T0, Z(y), 0, (a * PI) / 180, 0);
      if (k === "L_10") o.add(at(text(ref === "L1" ? "2R2" : "4R7", 0.3, "#d7dad5"), 0, 0.475, 0, -PI / 2, 0, (-a * PI) / 180));
      const pre = (ref.match(/^[A-Z]+/) || [""])[0],
        w = kind[pre] || (pre === "CU" ? kind.C : ["part", "компонент"]),
        v = /_Small|SW_Push|Conn_/.test(val) ? "" : " " + val;
      N(o, ...(about[ref] || [`${ref}, ${w[0]}${v}`, `${ref}, ${w[1]}${v}`]));
      (/^(R|C_|FB|Fuse|LED|SOT|Crystal)/.test(fp) ? small : big).push(o);
    });
    // the receiver module with its metal can
    const rx = N(
      G(
        box(2.8, 0.1, 2.25, M(0x17603f, 0.5), 0, 0.06, 0),
        rbox(2.35, 0.32, 2.05, 0.06, M(0xc3c8c9, 0.32, 0.9), 0.02, 0.27, 0),
        at(text("RX5808", 0.36, "#4a5153", 1.6, "800"), 0, 0.445, -0.3, -PI / 2),
        at(text("5.8 GHz", 0.24, "#4a5153", 1.2), 0, 0.445, 0.25, -PI / 2),
        dots(12, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), gold(), (e, i) =>
          i < 9 ? e.position.set(1.33, 0.115, -0.98 + i * 0.245) : e.position.set(-1.33, 0.115, 0.55 + (i - 9) * 0.22),
        ),
      ),
      ...about.U4,
    );
    rx.position.set(X(23.6), T0, Z(21.2));
    const sma = N(
      G(
        box(0.16, 0.64, 0.64, gold(), 0, 0, 0),
        cyl(0.3, 0.95, gold(), -0.55, 0, 0, "x", 28),
        dots(9, new THREE.TorusGeometry(0.305, 0.018, 6, 28), gold(), (e, i) => (e.position.set(-0.3 - i * 0.075, 0, 0), (e.rotation.y = PI / 2))),
        cyl(0.2, 0.02, white(), -1.03, 0, 0, "x"),
        cyl(0.05, 0.06, gold(), -1.04, 0, 0, "x", 12),
        [-1, 1].flatMap((z) => [-1, 1].map((q) => box(0.48, 0.09, 0.1, gold(), 0.3, q * 0.13, z * 0.26))),
        box(0.44, 0.05, 0.08, gold(), 0.3, 0.11, 0),
      ),
      ...about.J3,
    );
    sma.position.set(X(0) - 0.09, 0.08, Z(28.7));
    const usb = N(
      G(
        rbox(0.89, 0.32, 0.73, 0.14, M(0xbfc4c6, 0.3, 0.9), 0, 0.17, 0),
        box(0.66, 0.16, 0.02, M(0x0b0c0c, 0.9), 0, 0.17, 0.362),
        box(0.5, 0.05, 0.03, M(0x2a2b2c, 0.6), 0, 0.17, 0.366),
      ),
      ...about.J2,
    );
    usb.position.set(X(15.29), T0, Z(99.4));
    big.push(rx, sma, usb);
    root.add(...sheets, ...small, ...big);
    const s1 = 2.1;
    return {
      root,
      radius: 6.5,
      center: 0.1,
      floor: -3.6,
      view: [-0.5, 0.82],
      fit: 0.9,
      openZoom: 0.38,
      low: -1.45,
      explode: apart([
        [sheets[0], 0, s1, 0],
        [sheets[1], 0, 0.6, 0],
        [sheets[2], 0, -0.7, 0],
        [sheets[3], 0, -2, 0],
        ...small.map((o) => [o, 0, s1 + 0.9, 0]),
        ...big.map((o) => [o, 0, s1 + 1.7, 0]),
      ]),
      tick(t) {
        if (lampM) lampM.emissiveIntensity = Math.sin(t * 3) > 0.2 ? 2.2 : 0.1;
      },
    };
  };

  window.MODELS3D = Object.fromEntries(
    Object.entries(MODELS).map(([k, f]) => [
      k,
      () => {
        cache = {};
        const m = f();
        m.root.updateWorldMatrix(true, true);
        pack(m.root);
        return m;
      },
    ]),
  );
})();
