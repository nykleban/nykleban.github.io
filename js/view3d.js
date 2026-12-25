/* The 3D view on the project pages. js/main.js loads it only when a project has a model.
   The models are in js/models3d.js, the library is js/vendor/three.min.js (Three.js, MIT).
   window.view3d(box, id, texts) puts a model into the box and returns { close } */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const HIGH = 1.5; // how far the model can be tilted, radians

  /* soft light panels around the model: metal parts have something to reflect */
  function studio(renderer) {
    const s = new THREE.Scene(),
      pm = new THREE.PMREMGenerator(renderer);
    s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: 0x8d9391, side: THREE.BackSide })));
    const panel = (x, y, z, w, h, c) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c, c), side: THREE.DoubleSide }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    panel(0, 14, 2, 14, 14, 3.2);
    panel(-13, 5, 6, 8, 12, 2.2);
    panel(13, 3, 2, 6, 12, 1.4);
    panel(0, -12, 0, 24, 24, 0.35);
    const t = pm.fromScene(s, 0.05).texture;
    pm.dispose();
    return t;
  }

  window.view3d = function (box, id, tx) {
    const stage = box.querySelector(".v3-stage"),
      note = box.querySelector(".v3-note"),
      bOpen = box.querySelector(".v3-open"),
      bFull = box.querySelector(".v3-full");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch (e) {
      return null; // no WebGL: the photo stays
    }
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.toneMapping = THREE.LinearToneMapping;
    renderer.toneMappingExposure = 0.8;
    const canvas = renderer.domElement;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", tx.label);
    canvas.tabIndex = 0;
    stage.append(canvas);

    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);
    scene.environment = studio(renderer);
    const model = window.MODELS3D[id](),
      R = model.radius,
      cy = model.center || 0,
      LOW = model.low == null ? -0.12 : model.low;
    model.root.position.y = -cy;
    scene.add(model.root);
    const sun = new THREE.DirectionalLight(0xffffff, 2.1);
    sun.position.set(-R * 0.9, R * 2.2, R * 1.3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -R * 1.6, right: R * 1.6, top: R * 1.6, bottom: -R * 1.6, near: 0.1, far: R * 6 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.003 * R;
    sun.shadow.radius = 4;
    scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x9aa09e, 0.55));
    const floor = new THREE.Mesh(new THREE.CircleGeometry(R * 4, 48), new THREE.ShadowMaterial({ opacity: 0.2 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = (model.floor || 0) - cy - 0.02;
    floor.receiveShadow = true;
    scene.add(floor);
    model.root.traverse((o) => {
      if (o.isMesh && !o.userData.flat) o.castShadow = o.receiveShadow = true;
    });

    /* ---------- state ---------- */
    let [yaw, pitch] = model.view || [0.6, 0.38],
      vy = 0,
      vp = 0,
      zoom = 1,
      zoomTo = 1,
      open = 0,
      openTo = 0,
      intro = reduce.matches ? 1 : 0,
      touched = false,
      idle = 0,
      seen = false,
      dead = false,
      last = 0,
      time = 0,
      full = false,
      hot = null,
      lit = false,
      drag = null;
    const sway = () => (model.calm ? 0 : Math.sin(idle * 0.32) * 0.42);
    /* a weak device gets fewer pixels, so the motion stays smooth */
    const RATIO = [2, 1.5, 1, 0.75];
    let level = 0,
      slow = 0,
      count = 0,
      was = "",
      part = -1;
    function watch(ms) {
      if (ms > 200) return; // the page was busy or hidden
      slow += ms;
      if (++count < 40) return;
      if (slow / count > 27 && level < RATIO.length - 1) {
        level++;
        size();
      }
      slow = count = 0;
    }

    function size() {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      if (!w || !h || dead) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, RATIO[level]));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      was = "";
      draw();
    }
    function draw() {
      const k = ease(clamp(intro, 0, 1)),
        o = ease(open),
        away = ease(clamp(open * 1.6, 0, 1)), // the camera steps back a little earlier
        far = (R / Math.sin((camera.fov * Math.PI) / 360)) * (camera.aspect < 1 ? 1 / camera.aspect : 1) * (model.fit || 0.86),
        d = (far * (1 + (model.openZoom == null ? 0.28 : model.openZoom) * away)) / zoom / (0.72 + 0.28 * k),
        y = yaw + (1 - k) * -1.1 + (touched ? 0 : sway() + (model.openTurn || 0) * o);
      // nothing has changed: no need to draw the same picture again
      const now = [y, pitch, d, o, k].map((v) => v.toFixed(4)).join();
      if (now === was && !model.tick && !lit) return;
      was = now;
      lit = false;
      camera.position.set(Math.sin(y) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(y) * Math.cos(pitch) * d);
      camera.lookAt(0, (model.openLift || 0) * away, 0);
      floor.material.opacity = pitch > 0 ? 0.2 * k : 0;
      const apart = Math.max(o, ease((1 - k) * 0.5));
      renderer.shadowMap.needsUpdate = !!model.tick || apart !== part;
      if (model.explode && apart !== part) model.explode(apart);
      part = apart;
      renderer.render(scene, camera);
    }
    function frame(now) {
      if (dead || !seen) return;
      requestAnimationFrame(frame);
      if (last) watch(now - last);
      const dt = Math.min(50, now - (last || now)) / 1000;
      last = now;
      if (intro < 1) intro += dt / 1.5;
      open += clamp(openTo - open, -dt / 1.9, dt / 1.9);
      zoom += (zoomTo - zoom) * Math.min(1, dt * 9);
      if (!drag) {
        yaw += vy * dt;
        pitch = clamp(pitch + vp * dt, LOW, HIGH);
        vy *= Math.exp(-dt * 3.2);
        vp *= Math.exp(-dt * 4);
      }
      if (!reduce.matches) {
        if (!touched) idle += dt;
        time += dt;
        if (model.tick) model.tick(time, dt, Math.max(open, part, 0));
      }
      draw();
    }

    /* ---------- turning with a mouse, a finger or the arrow keys ---------- */
    const fingers = new Map();
    let aim = null;
    function hold() {
      if (touched) return;
      yaw += sway() + (model.openTurn || 0) * ease(open);
      touched = true;
    }
    canvas.addEventListener("pointerdown", (e) => {
      hold();
      canvas.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, pinch: 0 };
      vy = vp = 0;
      stage.classList.add("drag");
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag || !fingers.has(e.pointerId)) {
        if (e.pointerType === "mouse") {
          if (!aim)
            requestAnimationFrame(() => {
              if (aim && !dead && !drag) point(aim);
              aim = null;
            });
          aim = e;
        }
        return;
      }
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size > 1) {
        const [a, b] = [...fingers.values()],
          p = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (drag.pinch) zoomTo = clamp((zoomTo * p) / drag.pinch, 0.7, 3.2);
        drag.pinch = p;
        drag.moved = 99;
        return;
      }
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y,
        now = performance.now(),
        dt = Math.max(8, now - drag.t) / 1000,
        s = 5.2 / clamp(stage.clientWidth, 320, 900);
      yaw -= dx * s;
      pitch = clamp(pitch + dy * s, LOW, HIGH);
      vy = vy * 0.5 - ((dx * s) / dt) * 0.5;
      vp = vp * 0.5 + ((dy * s) / dt) * 0.5;
      Object.assign(drag, { x: e.clientX, y: e.clientY, t: now, moved: drag.moved + Math.abs(dx) + Math.abs(dy) });
    });
    const drop = (e) => {
      if (!fingers.delete(e.pointerId) || !drag) return;
      if (drag.moved < 5 && e.type === "pointerup") point(e);
      if (performance.now() - drag.t > 90) vy = vp = 0;
      vy = clamp(vy, -5, 5);
      vp = clamp(vp, -3, 3);
      if (fingers.size) drag.pinch = 0;
      else {
        drag = null;
        stage.classList.remove("drag");
      }
    };
    canvas.addEventListener("pointerup", drop);
    canvas.addEventListener("pointercancel", drop);
    canvas.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && !drag && ((aim = null), name(null)));
    canvas.addEventListener(
      "wheel",
      (e) => {
        if (!full && !e.ctrlKey) return; // the page scrolls as usual
        e.preventDefault();
        zoomTo = clamp(zoomTo * Math.exp(-e.deltaY * 0.0014), 0.7, 3.2);
      },
      { passive: false },
    );
    canvas.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.15], ArrowDown: [0, -0.15] }[e.key];
      if (k) {
        hold();
        yaw += k[0];
        pitch = clamp(pitch + k[1], LOW, HIGH);
      } else if (e.key === "+" || e.key === "=") zoomTo = clamp(zoomTo * 1.2, 0.7, 3.2);
      else if (e.key === "-") zoomTo = clamp(zoomTo / 1.2, 0.7, 3.2);
      else return;
      e.preventDefault();
    });

    /* ---------- names of the parts ---------- */
    const ray = new THREE.Raycaster(),
      at = new THREE.Vector2();
    // unplugged wires are hidden: they have no name then
    const seenPart = (o) => {
      for (; o; o = o.parent) if (!o.visible) return false;
      return true;
    };
    function point(e) {
      const b = canvas.getBoundingClientRect();
      at.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
      ray.setFromCamera(at, camera);
      const hit = ray.intersectObject(model.root, true).find((h) => h.object.isMesh && !h.object.userData.ghost && seenPart(h.object));
      let o = hit && hit.object;
      while (o && !o.userData.name) o = o.parent;
      name(o || null);
    }
    function glow(o, on) {
      o.traverse((m) => {
        if (!m.isMesh || !m.material.emissive || m.isInstancedMesh) return;
        if (on && !m.userData.own) {
          m.userData.own = m.material;
          m.material = m.material.clone();
          m.material.emissive = new THREE.Color(0x2fb5a2);
          m.material.emissiveIntensity = 0.32;
          m.material.emissiveMap = null;
        } else if (!on && m.userData.own) {
          m.material.dispose();
          m.material = m.userData.own;
          m.userData.own = null;
        }
      });
    }
    function name(o) {
      if (o === hot) return;
      if (hot) glow(hot, false);
      hot = o;
      if (o) glow(o, true);
      lit = true;
      note.textContent = o ? o.userData.name[tx.lang === "uk" ? 1 : 0] : tx.hint;
      note.classList.toggle("on", !!o);
    }

    /* ---------- buttons ---------- */
    function setOpen(v) {
      openTo = v ? 1 : 0;
      if (reduce.matches) open = openTo;
      bOpen.textContent = v ? tx.shut : tx.open;
      bOpen.setAttribute("aria-pressed", v);
    }
    bOpen.hidden = !model.explode;
    bOpen.onclick = () => setOpen(!openTo);
    function setFull(v) {
      full = v;
      box.classList.toggle("full", v);
      document.documentElement.classList.toggle("has-full", v);
      bFull.textContent = v ? tx.small : tx.big;
      if (!v) zoomTo = 1;
      size();
    }
    bFull.onclick = () => setFull(!full);
    const esc = (e) => e.key === "Escape" && full && setFull(false);
    document.addEventListener("keydown", esc);
    note.textContent = tx.hint;
    bFull.textContent = tx.big;
    setOpen(false);

    /* it moves only while it is on the screen */
    const io = new IntersectionObserver((l) => {
      const v = l[l.length - 1].isIntersecting;
      if (v && !seen) {
        seen = true;
        last = 0;
        requestAnimationFrame(frame);
      } else if (!v) seen = false;
    });
    io.observe(stage);
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    size();
    box.classList.add("ready");
    return {
      // a still picture at a given moment, for tests
      still(o) {
        seen = false;
        intro = 1;
        touched = true;
        if (o.yaw != null) yaw = o.yaw;
        if (o.pitch != null) pitch = o.pitch;
        open = openTo = o.open || 0;
        zoom = zoomTo = o.zoom || 1;
        for (let t = 0; t < (o.time || 0); t += 0.05) if (model.tick) model.tick((time += 0.05), 0.05, open);
        was = "";
        draw();
        return renderer.info.render;
      },
      close() {
        dead = true;
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("keydown", esc);
        document.documentElement.classList.remove("has-full");
        scene.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          [].concat(o.material || []).forEach((m) => {
            for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose();
            m.dispose();
          });
        });
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
      },
    };
  };
})();
