/* Page code: the header, the content of every page, language, themes, image viewer.
   The wires, pins and the current are in js/board.js. */

const ROOT = document.body.dataset.root || "";
let page = document.body.dataset.page; // home, project, repos, cv or 404
const el = (s, r = document) => r.querySelector(s);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
/* a long name such as MemoryCardGame may only break before a capital letter */
function breakable(name) {
  return esc(name).replace(/([a-z])([A-Z])/g, "$1<wbr>$2");
}
function icon(name) {
  return ICONS[name] || "";
}
/* dark icons that need to turn light in a dark theme */
const MONO_ICONS = ["github", "jwt", "django", "websocket", "sqlalchemy", "reactrouter"];
function skillImg(id) {
  return `<img class="ic${MONO_ICONS.includes(id) ? " mono" : ""}" src="${ROOT}assets/icons/skills/${id}.svg" alt="">`;
}
function ext(url) {
  return `href="${esc(url)}" target="_blank" rel="noopener"`;
}
function link(text, url) {
  return /^https?:/.test(url) ? `<a ${ext(url)}>${esc(text)}</a>` : `<a href="${esc(url)}">${esc(text)}</a>`;
}
function projectUrl(id) {
  return `${ROOT}project.html?id=${encodeURIComponent(id)}`;
}
function heading(text, tag = "h2", attr = "") {
  return `<${tag}${attr}><span>${esc(text)}</span></${tag}>`;
}
/* a photo that opens in full size */
function zoom(src, title, pos, whole) {
  return `<button type="button" class="zoom${whole ? " wide" : ""}" data-title="${esc(title)}" aria-label="${T("img.open")}: ${esc(title)}"><img src="${ROOT}${src}" alt="${esc(title)}" loading="lazy"${pos ? ` style="object-position:${pos}"` : ""}></button>`;
}
function techName(t) {
  return SKILLS[t] || (LANG === "uk" && TECH_UK[t] ? TECH_UK[t] : t);
}
/* list of pins: labels go to the left and to the right side of a chip */
function pins(cls, items) {
  return `<ul class="${cls}">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
}
function pinLabel(id, text) {
  return `${id ? skillImg(id) : ""}<span${text.length > 30 ? ' class="lg"' : ""}>${esc(text)}</span>`;
}
/* a chip with its labels on both sides */
function pinChip(title, note, labels, rows = 0, attr = "") {
  const half = Math.ceil(labels.length / 2);
  return `<article class="k" style="--n:${Math.max(half, rows)};--m:${half}"><div class="c"${attr}><h3>${esc(title)}</h3><p class="s">${esc(note)}</p></div>${pins("tl", labels.slice(0, half))}${pins("tr", labels.slice(half))}</article>`;
}

/* ---------- Themes ---------- */

/* ===== Theme change animation: CHANGE THE SPEED HERE =====
   How long the new theme spreads from the button to the opposite corner, in milliseconds.
   300 = fast, 600 = normal, 1200 = slow. Set 0 to turn the animation off. */
const THEME_ANIMATION_MS = 700;
/* Curve of the movement: "ease-in-out", "ease-out", "linear" or "cubic-bezier(.65,0,.35,1)" */
const THEME_ANIMATION_EASING = "cubic-bezier(.65, 0, .35, 1)";

const THEMES = ["light", "black", "emerald"];
function currentTheme() {
  const t = document.documentElement.dataset.theme;
  return THEMES.includes(t) ? t : "light";
}
function applyTheme(id) {
  if (id === "light") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem("theme", id);
  } catch (e) {}
  const b = el("#theme");
  el("span", b).innerHTML = icon({ light: "sun", black: "moon", emerald: "gem" }[id]);
  b.title = `${T("theme")}: ${T("theme." + id)}`;
  b.setAttribute("aria-label", `${T("theme")}: ${T("theme." + id)}. ${T("theme.change")}`);
}
function nextTheme() {
  applyTheme(THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length]);
}
/* the new theme grows as a circle from the button to the farthest corner */
function changeThemeFrom(btn) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce || THEME_ANIMATION_MS <= 0) {
    nextTheme();
    return;
  }
  const r = btn.getBoundingClientRect(),
    x = r.left + r.width / 2,
    y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document
    .startViewTransition(nextTheme)
    .ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: THEME_ANIMATION_MS, easing: THEME_ANIMATION_EASING, pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
}

/* ---------- Header ---------- */
const SECTIONS = ["about", "projects", "education", "certificates", "skills", "beyond", "contact"];

function renderHeader() {
  const pages = (cls) =>
    `<a class="${cls}" data-p="cv" href="${ROOT}cv.html">${T("nav.cv")}</a><a class="${cls}" data-p="repos" href="${ROOT}repositories.html">${T("nav.repos")}</a>`;
  el("#top").innerHTML = `
    <div class="hd">
      <p class="me"><a href="${ROOT}index.html">${esc(PROFILE.name)}</a></p>
      <p class="tools">${pages("")}</p>
      <div class="sw"><button type="button" class="ls" aria-label="${T("lang.switch")}" title="${T("lang.switch")}"><i></i><i></i><i></i><i></i>${LANG === "uk" ? "UA" : "EN"}</button><button type="button" id="theme"><i></i><i></i><i></i><i></i><span></span></button></div>
      <nav class="c" aria-label="${T("nav.main")}">${SECTIONS.map((id) => `<a data-sec="${id}" href="${ROOT}index.html#${id}">${T("nav." + id)}<i class="pin"></i></a>`).join("")}${pages("x")}</nav>
      <svg id="fan" aria-hidden="true"></svg>
    </div>`;
  el("#theme").addEventListener("click", (e) => changeThemeFrom(e.currentTarget));
  el(".ls").addEventListener("click", () => {
    try {
      localStorage.setItem("lang", LANG === "uk" ? "en" : "uk");
    } catch (e) {}
    location.reload();
  });
  applyTheme(currentTheme());
  // the soft edges of the phone menu
  const nav = el(".hd nav"),
    edges = () => {
      el(".hd").classList.toggle("more-l", nav.scrollLeft > 4);
      el(".hd").classList.toggle("more-r", nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4);
    };
  nav.addEventListener("scroll", edges, { passive: true });
  addEventListener("resize", edges);
  document.fonts.ready.then(edges);
}

/* puts the content of a page between the layers that js/board.js draws on */
function setPage(html) {
  el("#bd").innerHTML =
    `<svg id="wires" aria-hidden="true"></svg><div id="pins" aria-hidden="true"></div>${html}<svg id="over" aria-hidden="true"></svg>`;
}
function copyright() {
  return `<p class="copy">&copy; ${new Date().getFullYear()} ${esc(PROFILE.name)}. ${T("footer.copy")}</p>`;
}

/* ---------- Image viewer ---------- */
function setupViewer() {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<canvas id="cur" aria-hidden="true"></canvas><dialog id="big"><button type="button">${T("close")}</button><img alt=""><p></p></dialog>`,
  );
  const d = el("#big");
  d.addEventListener("click", () => d.close());
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".ks .k .c")) {
      e.preventDefault();
      e.target.click();
    }
  });
  document.addEventListener("click", (e) => {
    const z = e.target.closest(".zoom"),
      chip = e.target.closest(".ks .k .c") || (innerWidth < 768 && !e.target.closest("a") && e.target.closest(".ks .k"));
    if (chip && window.lift3d && SHOW_3D) return lift3d.chip(chip.matches(".c") ? chip : el(".c", chip));
    if (!z) return;
    if (window.lift3d && SHOW_3D && z.closest("#certificates")) return lift3d.plate(z);
    el("img", d).src = el("img", z).src;
    el("img", d).alt = z.dataset.title;
    el("p", d).textContent = z.dataset.title;
    d.showModal();
  });
}

/* ---------- 3D ----------
   Set false here to switch all the 3D off: the site becomes exactly as before */
const SHOW_3D = true;
const MODELS = ["rx5808", "esp32-radar", "ir-robot", "bluetooth-robot", "led-tetris", "imu-stabilizer", "esp32-thermostat", "turtle-robot"];
const has3d = (id) => SHOW_3D && MODELS.includes(id);
let model3d = null;

function load(file) {
  load.done = load.done || {};
  return (load.done[file] =
    load.done[file] ||
    new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = ROOT + file;
      s.onload = ok;
      s.onerror = () => {
        delete load.done[file];
        no();
      };
      document.head.append(s);
    }));
}
const hint3d = (p) =>
  T(window.matchMedia("(hover: hover)").matches ? "v3.hint" : "v3.touch") +
  ({ "esp32-thermostat": " " + T("v3.parts"), "turtle-robot": " " + T("v3.idea") }[p.id] || "");
// the text and the buttons are here from the start, so the page does not move when the model comes
function stage3d(p) {
  return `<div class="c ph v3"><div class="v3-stage"><p class="v3-wait">${T("v3.wait")}</p></div>
    <div class="v3-bar"><p class="v3-note" aria-live="polite">${hint3d(p)}</p><button type="button" class="btn v3-open">${T("v3.open")}</button><button type="button" class="btn v3-full">${T("v3.big")}</button></div></div>`;
}
/* the library and the models are loaded only here, on the page of a project that has a model */
async function start3d(p) {
  const box = el(".v3"),
    me = turn,
    photo = p.images[0];
  // a slow connection: after five seconds there is a photo, the model takes its place when it is ready
  const wait = setTimeout(() => {
    if (me !== turn || !box.isConnected || !photo) return;
    el(".v3-wait").insertAdjacentHTML("beforebegin", `<img class="v3-photo" src="${ROOT}${photo.src}" alt="">`);
  }, 5000);
  try {
    await load("js/vendor/three.min.js");
    await Promise.all([
      load("js/models3d.js"),
      load("js/view3d.js"),
      p.id === "rx5808" && load("js/board-rx5808.js"),
      document.fonts.load('600 20px "Golos Text"'),
    ]);
    if (me !== turn || !box.isConnected) return;
    model3d = view3d(box, p.id, {
      lang: LANG,
      label: `${T("v3.label")}: ${p.title}`,
      hint: hint3d(p),
      open: T("v3.open"),
      shut: T("v3.shut"),
      big: T("v3.big"),
      small: T("close"),
    });
  } catch (e) {}
  clearTimeout(wait);
  if (!model3d && box.isConnected && p.images[0]) {
    // no WebGL or no file: the photo comes back
    box.classList.remove("v3");
    box.innerHTML = zoom(p.images[0].src, p.images[0].caption);
  }
}

/* ---------- Home page ---------- */
function projectLinks(p) {
  const l = p.links,
    a = [];
  if (l.github) a.push(["GitHub", l.github]);
  (l.videos || []).forEach((v) => a.push([v.label, v.url]));
  if (l.live) a.push([T("btn.live"), l.live]);
  if (l.drive) a.push(["Drive", l.drive]);
  (l.extra || []).forEach((v) => a.push([v.label, v.url]));
  return a;
}
/* photo of a project, or its three main technologies if there is no photo */
function projectImage(p) {
  return p.images.length
    ? `<img src="${ROOT}${p.images[0].src}" alt="" loading="lazy">`
    : `<div class="trio">${p.tech
        .filter((t) => SKILLS[t])
        .slice(0, 3)
        .map(skillImg)
        .join("")}</div>`;
}
function projectSub(p) {
  return esc([p.subtitle, p.team && T("badge.team")].filter(Boolean).join(". "));
}

function projectCard(p) {
  return `
    <article class="c pj" data-cat="${p.category}">
      ${projectImage(p)}
      <div class="in"><h3><a href="${projectUrl(p.id)}">${breakable(p.title)}</a></h3><p class="s">${projectSub(p)}</p><p>${esc(p.short)}</p></div>
      ${pins(
        "tl",
        p.tech.map((t) => esc(techName(t))),
      )}
      ${pins(
        "tr",
        projectLinks(p)
          .concat([[T(has3d(p.id) ? "btn.details3d" : "btn.details"), projectUrl(p.id)]])
          .map(([t, u]) => link(t, u)),
      )}
    </article>`;
}

function eventCard(e) {
  const links = [];
  if (e.project) links.push(link(T("cert.project"), projectUrl(e.project)));
  if (e.url) links.push(link(T("cert.link"), e.url));
  return `<article class="c ev">${zoom(e.img, e.title, e.pos)}<div class="in"><h3>${esc(e.title)}</h3><p class="s">${esc(e.org)}, ${esc(e.date)}</p><p>${esc(e.note)}</p>${links.length ? `<p class="lk">${links.join("")}</p>` : ""}</div></article>`;
}
function awardCard(e) {
  return `<article class="c aw">${zoom(e.img, e.title, e.pos)}<div class="in"><p class="win">${esc(e.award)}</p><h3>${esc(e.title)}</h3><p>${esc(e.org)}, ${esc(e.date)}</p><p>${esc(e.note)}</p></div></article>`;
}

/* certificates stand five in a row. The last group can stand beside the end of the group before it */
function courseGroups() {
  const list = COURSE_GROUPS.map((g) => ({ g, items: COURSES.filter((c) => c.group === g.id) })).filter((x) => x.items.length);
  const n = list.length,
    a = list[n - 2],
    b = list[n - 1],
    rest = a ? a.items.length % 5 : 0;
  const beside = rest > 0 && a.items.length > 5 && rest + b.items.length < 5;
  const row = 1 + list.slice(0, -1).reduce((s, x) => s + 1 + Math.ceil(x.items.length / 5), 0) - 1;
  return `<div class="cgs" style="--row:${row};--col:${6 - (b ? b.items.length : 0)}">${list
    .map(
      (x, i) => `
    <section class="cg${beside && i === n - 1 ? " beside" : beside && i === n - 2 ? " rest" : ""}"><h3>${esc(x.g.label)}</h3><div>${x.items
      .map(
        (c, k) => `
      <article class="c r${k >= x.items.length - rest ? " last" : ""}">${zoom(c.img, c.title)}<div class="in"><h4>${c.url ? link(c.title, c.url) : esc(c.title)}</h4><p class="s">${esc(c.org)}, ${esc(c.date)}</p><p class="s">${esc(c.note || "")}</p></div></article>`,
      )
      .join("")}</div></section>`,
    )
    .join("")}</div>`;
}

function skillColumns() {
  // left and right column; js/board.js puts a ground sign under each of them
  const columns = [
    [0, 4, 5],
    [1, 2, 3],
  ];
  return `<div class="ks">${columns
    .map(
      (c) =>
        `<div class="kc">${c
          .map((i) => SKILL_GROUPS[i])
          .filter(Boolean)
          .map((g) => {
            const labels = g.icons.map((t) => pinLabel(t, SKILLS[t])).concat(g.more.map((t) => pinLabel("", t)));
            return pinChip(g.label, plural(labels.length, "n.skills"), labels, 0, SHOW_3D ? ' tabindex="0" role="button" aria-expanded="false"' : "");
          })
          .join("")}</div>`,
    )
    .join("")}</div>`;
}

function renderHome() {
  const order = CATEGORIES.map((c) => c.id);
  const projects = ["hardware", "software", "ml", "web", "research"]
    .concat(order)
    .filter((c, i, a) => a.indexOf(c) === i && c !== "all")
    .flatMap((c) => PROJECTS.filter((p) => p.category === c));
  const mail = link(PROFILE.email, "mailto:" + PROFILE.email),
    cv = `<a class="b" href="${ROOT}${PROFILE.cv}" download>${T("btn.cv")}</a>`;
  const contacts = [
    [T("btn.email"), "mailto:" + PROFILE.email],
    ["GitHub", PROFILE.github],
    ["LinkedIn", PROFILE.linkedin],
    ["Telegram", PROFILE.telegram],
    ["Instagram", PROFILE.instagram],
  ].filter((x) => x[1]);

  setPage(`
    <section id="about">
      <div class="hero">
        <div class="c main"><h1>${esc(PROFILE.name)}</h1>${ABOUT.map((t) => `<p>${esc(t)}</p>`).join("")}
          <p class="lk">${cv}${[
            ["GitHub", PROFILE.github],
            ["LinkedIn", PROFILE.linkedin],
            [T("btn.email"), "mailto:" + PROFILE.email],
            ["Instagram", PROFILE.instagram],
          ]
            .filter((x) => x[1])
            .map(([t, u]) => link(t, u))
            .join("")}</p></div>
        <div class="c ph"><img src="${ROOT}${PROFILE.photo}" alt="${esc(PROFILE.name)}"></div>
      </div>
      <div class="hls">${HIGHLIGHTS.map((h) => `<a class="c hl${h.hot ? " hot" : ""}${h.long ? " low" : ""}" href="index.html#${h.to}">${h.big ? `<b>${esc(h.big.replace("{count}", PROJECTS.length))}</b>` : ""}<span>${esc(h.text)}</span></a>`).join("")}</div>
    </section>

    <section id="projects">${heading(T("sec.projects"))}
      <p class="flt" role="group" aria-label="${T("filter")}">${CATEGORIES.map((c) => `<button type="button" data-f="${c.id}" aria-pressed="${c.id === "all"}">${esc(c.label)} ${c.id === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.category === c.id).length}</button>`).join("")}</p>
      <div class="pjs">${projects.map(projectCard).join("")}</div>
    </section>

    <section id="education">${heading(T("sec.education"))}
      <div class="two">${EDUCATION.map((e) => `<article class="c ed">${e.logo ? `<img src="${ROOT}${e.logo}" alt="">` : ""}<div><h3>${e.url ? link(e.school, e.url) : esc(e.school)}</h3><p>${esc(e.degree)}</p><p class="s">${esc(e.place)}. ${esc(e.dates)}</p></div></article>`).join("")}</div>
    </section>

    <section id="certificates">${heading(T("sec.certificates"))}
      <div class="aws">${EVENTS.filter((e) => e.award)
        .map(awardCard)
        .join("")}</div>
      <div class="evs">${EVENTS.filter((e) => !e.award)
        .map(eventCard)
        .join("")}</div>
      ${courseGroups()}
    </section>

    <section id="skills">${heading(T("sec.skills"))}
      ${skillColumns()}
      ${heading(T("skills.langs"), "h2", ' class="sub" id="languages"')}
      <div class="two langs">${LANGUAGES.map((l) => `<p class="c lc"><b>${esc(l.name)}</b>${esc(l.level)}</p>`).join("")}</div>
    </section>

    <section id="beyond">${heading(T("sec.beyond"))}
      <div class="two">${BEYOND.map((b) => `<article class="c bx"><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p></article>`).join("")}</div>
    </section>

    <section id="contact">${heading(T("footer.title"))}
      <p class="say">${T("footer.text1")} ${mail} ${T("footer.text2")} ${link(PROFILE.telegramHandle, PROFILE.telegram)}.</p>
      <div class="fs">${contacts.map(([t, u]) => `<a class="c f" ${/^http/.test(u) ? ext(u) : `href="${esc(u)}"`}>${esc(t)}</a>`).join("")}<a class="c f" href="${ROOT}${PROFILE.cv}" download>${T("btn.cv")}</a></div>
      ${copyright()}
    </section>`);

  document.querySelectorAll(".flt button").forEach((b) =>
    b.addEventListener("click", () => {
      showProjects(b.dataset.f);
      setUrl("index.html" + (filter === "all" ? "#projects" : "#projects/" + filter));
    }),
  );
  showProjects(filter);
}
/* the project filter; the address keeps it, for example index.html#projects/hardware */
let filter = "all";
function showProjects(cat) {
  filter = CATEGORIES.some((c) => c.id === cat) ? cat : "all";
  document.querySelectorAll(".flt button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === filter));
  document.querySelectorAll(".pj").forEach((c) => {
    c.hidden = filter !== "all" && c.dataset.cat !== filter;
  });
  if (window.board) board.route();
}

/* ---------- Project page ---------- */
function renderProject() {
  const id = here.searchParams.get("id");
  const i = PROJECTS.findIndex((p) => p.id === id);
  if (i < 0) {
    setPage(
      `<section class="nf"><div class="c main"><h1>${T("p.notfound")}</h1><p class="lk"><a class="btn" data-back href="index.html#projects">${T("p.back")}</a></p></div></section>`,
    );
    return;
  }
  const p = PROJECTS[i],
    cat = CATEGORIES.find((c) => c.id === p.category),
    cover = p.images[0],
    is3d = has3d(p.id),
    photos = is3d ? p.images : p.images.slice(1);
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length],
    next = PROJECTS[(i + 1) % PROJECTS.length];
  const cards = [
    ["p.role", p.role],
    ["p.result", p.result],
  ].filter((x) => x[1]);
  document.title = `${p.title} - ${PROFILE.name}`;

  setPage(`
    <article class="sheet">
      <p class="back"><a class="btn" data-back href="index.html#projects">${T("p.back")}</a><a href="index.html#projects/${p.category}">${esc(cat.label)}</a></p>
      <div class="hero${cover || is3d ? "" : " one"}">
        <div class="c main"><h1>${breakable(p.title)}</h1>
          <p class="s">${esc([p.subtitle, p.date, p.team && T("badge.team")].filter(Boolean).join(". "))}</p><p>${esc(p.short)}</p>
          <p class="lk">${projectLinks(p)
            .map(([t, u]) => link(t, u))
            .join("")}</p></div>
        ${is3d ? stage3d(p) : cover ? `<div class="c ph">${zoom(cover.src, cover.caption)}</div>` : ""}
      </div>
    </article>
    <section id="p-about">${heading(T("p.about"))}
      <div class="txt">${p.about.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
      ${cards.length ? `<div class="two role${cards.length < 2 ? " one" : ""}">${cards.map(([k, t]) => `<article class="c bx"><h3>${T(k)}</h3><p>${esc(t)}</p></article>`).join("")}</div>` : ""}
    </section>
    ${
      p.features && p.features.length
        ? `<section id="p-does">${heading(T("p.does"))}
      <div class="two solo"><div class="c bx"><ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div></div></section>`
        : ""
    }
    <section id="p-tech">${heading(T("p.tech"))}
      <div class="tech">${pinChip(
        p.title,
        plural(p.tech.length, "n.tech"),
        p.tech.map((t) => pinLabel(SKILLS[t] ? t : "", techName(t))),
        4,
      )}</div></section>
    ${
      photos.length
        ? `<section id="p-gallery">${heading(T("p.gallery"))}
      <div class="evs gal">${photos
        .map(
          (im) =>
            `<figure class="c ev" style="margin:0">${zoom(im.src, im.caption, "", im.whole)}<figcaption class="in"><p>${esc(im.caption)}</p></figcaption></figure>`,
        )
        .join("")}</div></section>`
        : ""
    }
    <section id="p-more">${heading(T("p.more"))}
      <div class="two langs">${[
        ["p.prev", prev],
        ["p.next", next],
      ]
        .map(([k, x]) => `<a class="c lc nx" href="${projectUrl(x.id)}"><small>${T(k)}</small><b>${esc(x.title)}</b></a>`)
        .join("")}</div>
      ${copyright()}
    </section>`);
  // slides and screenshots are shown whole, photos fill the frame
  document.querySelectorAll(".gal img").forEach((im) => {
    const fit = () => im.naturalWidth > im.naturalHeight * 1.45 && im.closest(".zoom").classList.add("wide");
    im.addEventListener("load", fit);
    if (im.complete) fit();
  });
  if (is3d) start3d(p);
}

/* ---------- Repositories page ---------- */
const LANG_COLORS = {
  "C++": "#f34b7d",
  "C#": "#178600",
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  HTML: "#e34c26",
  "Jupyter Notebook": "#DA5B0B",
  TypeScript: "#3178c6",
  CSS: "#563d7c",
  C: "#555555",
  Java: "#b07219",
};
const FALLBACK_LANG = {
  "nykleban/rx5808-video-receiver": "C++",
  "anbgou/ml_week": "Jupyter Notebook",
  "nykleban/ESP32-WEB-Radar-System": "HTML",
  "Project-Organization-2026/Auction-react-aspnet": "C#",
  "nykleban/SteamClone": "C#",
  "nykleban/PythonBackendAlembic": "Python",
  "nykleban/TravelUkraine_Django": "HTML",
  "nykleban/ArduinoLabs": "C++",
  "nykleban/Ping-Pong-robot": "C++",
  "nykleban/MemoryCardGame": "JavaScript",
  "nykleban/ReactExamCars": "JavaScript",
};
function langDot(l) {
  return `<i class="dot" style="background:${LANG_COLORS[l] || "#8b9692"}"></i>`;
}

function repoCard(full, desc, info, project) {
  const [owner, name] = full.split("/");
  const lang = (info && info.language) || FALLBACK_LANG[full];
  const meta = [];
  if (lang) meta.push(`<span>${langDot(lang)}${esc(lang)}</span>`);
  if (info)
    meta.push(
      `<span>${T("repos.updated")} ${new Date(info.pushed_at).toLocaleDateString(T("date.locale"), { month: "short", year: "numeric" })}</span>`,
    );
  if (project) meta.push(link(T("repos.page"), projectUrl(project)));
  return `<article class="c rp"><h3><a ${ext("https://github.com/" + full)}>${esc(name)}</a>${owner !== PROFILE.githubUser ? ` <small>${esc(owner)}</small>` : ""}</h3>${desc ? `<p>${esc(desc)}</p>` : ""}<p class="meta">${meta.join("")}</p></article>`;
}

let github = null; // the answer of GitHub is kept, so the page opens at once the second time
async function renderRepos() {
  setPage(`
    <section id="r-top">${heading(T("repos.title"), "h1", ' class="hh"')}
      <p class="lead">${T("repos.lead")}</p>
      <div id="gh-stats"><p class="lead">${T("repos.loadingStats")}</p></div></section>
    <section id="r-main">${heading(T("repos.main"))}<div class="reps" id="featured-repos"></div></section>
    <section id="r-more">${heading(T("repos.other"))}<div class="reps" id="more-repos"></div><p class="lead" id="more-note">${T("repos.loading")}</p>${copyright()}</section>`);
  const featured = el("#featured-repos"),
    more = el("#more-repos"),
    note = el("#more-note"),
    stats = el("#gh-stats");
  featured.innerHTML = FEATURED_REPOS.map((r) => repoCard(r.repo, r.desc, null, r.project)).join("");

  try {
    const user = PROFILE.githubUser;
    const get = (url) =>
      fetch(url).then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      });
    const [u, repos, extra] = await (github =
      github ||
      Promise.all([
        get(`https://api.github.com/users/${user}`),
        get(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`),
        Promise.all(
          FEATURED_REPOS.filter((r) => !r.repo.startsWith(user + "/")).map((r) => get(`https://api.github.com/repos/${r.repo}`).catch(() => null)),
        ),
      ]));
    const byName = {};
    repos.concat(extra.filter(Boolean)).forEach((r) => {
      byName[r.full_name] = r;
    });
    featured.innerHTML = FEATURED_REPOS.map((r) => repoCard(r.repo, r.desc, byName[r.repo], r.project)).join("");

    const own = repos.filter((r) => !r.fork),
      main = new Set(FEATURED_REPOS.map((r) => r.repo.toLowerCase()));
    const rest = own.filter((r) => !main.has(r.full_name.toLowerCase()));
    more.innerHTML = rest.map((r) => repoCard(r.full_name, r.description, r, null)).join("");
    note.textContent = rest.length ? "" : T("repos.none");

    const langs = {};
    own.forEach((r) => {
      if (r.language) langs[r.language] = (langs[r.language] || 0) + 1;
    });
    const total = Object.values(langs).reduce((a, b) => a + b, 0),
      sorted = Object.entries(langs).sort((a, b) => b[1] - a[1]);
    stats.innerHTML = `
      <div class="stats">${[
        [u.public_repos, "repos.public"],
        [sorted.length, "repos.langs"],
        [FEATURED_REPOS.length, "repos.projects"],
        [new Date(u.created_at).getFullYear(), "repos.since"],
      ]
        .map(([n, k]) => `<div class="c stat"><b>${n}</b><span>${T(k)}</span></div>`)
        .join("")}</div>
      <div class="langs-used"><div class="lang-bar">${sorted.map(([l, n]) => `<span title="${esc(l)}" style="width:${(n / total) * 100}%;background:${LANG_COLORS[l] || "#8b9692"}"></span>`).join("")}</div>
        <p class="lang-list">${sorted.map(([l, n]) => `<span>${langDot(l)}${esc(l)} ${Math.round((n / total) * 100)}%</span>`).join("")}</p>
        <p class="s" style="margin-top:10px">${T("repos.note")}</p></div>`;
  } catch (e) {
    github = null;
    stats.innerHTML = `<p class="lead">${T("repos.error")} <a ${ext(PROFILE.github)}>${T("repos.open")}</a>.</p>`;
    note.innerHTML = `<a ${ext(PROFILE.github + "?tab=repositories")}>${T("repos.all")}</a>.`;
  }
  if (window.board && page === "repos") board.route();
}

/* ---------- CV page ---------- */
function cvPage(head, body, europass) {
  const tab = (on, href, label) => `<a class="cv-tab${on ? " active" : ""}" href="${href}"${on ? ' aria-current="page"' : ""}>${label}</a>`;
  setPage(`<nav class="cv-tabs" aria-label="CV">${tab(!europass, "cv.html", T("cv.tab.cv"))}${tab(europass, "cv.html?type=europass", T("cv.tab.europass"))}</nav>
    <div class="cv-head">${head}</div><div class="cv-body">${body}</div>`);
}
function cvLink(id) {
  return id ? ` <a class="cv-proj" href="${projectUrl(id)}">${T("cv.project")}</a>` : "";
}
function pdfButton(url) {
  return `<a class="pdf" href="${url}" download>${T("btn.pdf")}</a>`;
}

function renderCV() {
  if (here.searchParams.get("type") === "europass") return renderEuropass();
  cvPage(
    `
    <div>
      <h1 class="cv-name">${esc(PROFILE.name)}</h1>
      <p class="cv-contacts">${esc(CV.location)}, ${link(PROFILE.email, "mailto:" + PROFILE.email)}, ${link("github.com/" + PROFILE.githubUser, PROFILE.github)}, ${link("LinkedIn", PROFILE.linkedin)}</p>
      <p class="cv-interests"><b>${T("cv.interests")}</b> ${esc(CV.interests)}</p>
    </div>${pdfButton(PROFILE.cv)}`,
    CV.sections
      .map(
        (sec) => `<section class="cv-section"><h2>${esc(sec.title)}</h2>
      ${sec.items
        .map(
          (it) => `<div class="cv-item"><div class="cv-date">${it.date ? `<span>${esc(it.date)}</span>` : ""}</div>
        <div class="cv-main">${it.title ? `<h3>${esc(it.title)}${cvLink(it.project)}</h3>` : ""}
        ${it.sub ? `<p class="cv-sub">${esc(it.sub)}</p>` : ""}
        ${it.points && it.points.length ? `<ul>${it.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</div></div>`,
        )
        .join("")}
    </section>`,
      )
      .join(""),
  );
}

function renderEuropass() {
  const E = EUROPASS;
  document.title = T("title.europass");
  const item = (
    it,
  ) => `<div class="cv-item"><div class="cv-date">${it.date ? `<span>${esc(it.date)}</span>` : ""}${it.place ? `<small>${esc(it.place)}</small>` : ""}</div>
    <div class="cv-main">
      ${it.title ? `<h3>${it.link ? link(it.title, it.link) : esc(it.title)}${cvLink(it.project)}</h3>` : ""}
      ${it.org ? `<p class="cv-sub">${esc(it.org)}</p>` : ""}
      ${it.sub ? `<p class="cv-sub">${esc(it.sub)}</p>` : ""}
      ${(it.text || []).map((t) => `<p class="ep-text">${esc(t)}</p>`).join("")}
      ${it.bullets && it.bullets.length ? `<ul>${it.bullets.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    </div></div>`;
  const section = (sec) => {
    let body = "";
    if (sec.items) body = sec.items.map(item).join("");
    else if (sec.skills)
      body = `<div class="ep-skills">${sec.skills.map((g) => `<div class="ep-skill"><h3>${esc(g.label)}</h3><p>${g.items.map(esc).join(" | ")}</p></div>`).join("")}</div>`;
    else if (sec.languages) {
      const L = sec.languages;
      body = `<p class="ep-text"><b>Mother tongue(s):</b> ${esc(L.mother)}</p>
        <p class="ep-text"><b>Other language(s):</b></p>
        <div class="ep-table-wrap"><table class="ep-table">
          <thead><tr><th rowspan="2"></th><th colspan="2">Understanding</th><th colspan="2">Speaking</th><th>Writing</th></tr>
            <tr><th>Listening</th><th>Reading</th><th>Spoken production</th><th>Spoken interaction</th><th></th></tr></thead>
          <tbody>${L.others.map((l) => `<tr><th>${esc(l.name)}</th><td data-l="Listening">${l.listening}</td><td data-l="Reading">${l.reading}</td><td data-l="Spoken production">${l.production}</td><td data-l="Spoken interaction">${l.interaction}</td><td data-l="Writing">${l.writing}</td></tr>`).join("")}</tbody>
        </table></div>
        <p class="cv-sub">${esc(L.note)}</p>`;
    }
    return `<section class="cv-section"><h2>${esc(sec.title)}</h2>${body}</section>`;
  };
  cvPage(
    `
    <div>
      <p class="ep-label">Europass CV</p>${LANG === "uk" ? `<p class="cv-sub">${T("cv.ep.note")}</p>` : ""}
      <h1 class="cv-name">${esc(PROFILE.name)}</h1>
      <dl class="ep-info">${E.info.map((i) => `<div><dt>${esc(i.label)}:</dt><dd>${i.url ? link(i.value, i.url) : esc(i.value)}</dd></div>`).join("")}</dl>
    </div>${pdfButton(E.pdf)}`,
    `<section class="cv-section"><h2>About me</h2><p>${esc(E.about)}</p></section>` + E.sections.map(section).join(""),
    true,
  );
}

/* ---------- 404 page ---------- */
/* Animated face (idea and drawing: Uiverse.io by preet_7613) */
const FACE_SVG = `
  <svg class="face" viewBox="0 0 320 380" aria-hidden="true">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g class="face__eyes" transform="translate(0,112.5)">
        <g transform="translate(15,0)">
          <polyline class="face__eye-lid" points="37,0 0,120 75,120"></polyline>
          <polyline class="face__pupil" points="55,120 55,155" stroke-dasharray="35 35"></polyline>
        </g>
        <g transform="translate(230,0)">
          <polyline class="face__eye-lid" points="37,0 0,120 75,120"></polyline>
          <polyline class="face__pupil" points="55,120 55,155" stroke-dasharray="35 35"></polyline>
        </g>
      </g>
      <rect class="face__nose" x="132.5" y="112.5" width="55" height="155" rx="4" ry="4"></rect>
      <g transform="translate(65,334)" stroke-dasharray="102 102">
        <path class="face__mouth-left" d="M 0 30 C 0 30 40 0 95 0"></path>
        <path class="face__mouth-right" d="M 95 0 C 150 0 190 30 190 30"></path>
      </g>
    </g>
  </svg>`;
function render404() {
  setPage(`<section class="nf"><div class="c main">
    <div class="nf-face">${FACE_SVG}</div>
    <h1>${T("nf.title")}</h1>
    <p>${T("nf.text")}</p>
    <p class="lk"><a class="b" href="${ROOT}index.html">${T("nf.home")}</a><a href="${ROOT}index.html#projects">${T("nf.projects")}</a></p>
  </div></section>`);
}

/* ---------- Moving between pages without a reload ----------
   The header stays, the text fades out and in, the wires of the menu go back into the pins or grow out of them.
   Every page also opens by its own address. */
const PAGE_FADE_MS = 160; // how long the old page fades out; the other times are in css/style.css ("Page change")
const RENDER = { home: renderHome, project: renderProject, repos: renderRepos, cv: renderCV, 404: render404 };
const FILES = { "": "home", "index.html": "home", "project.html": "project", "repositories.html": "repos", "cv.html": "cv" };
let here = new URL((history.state && history.state.url) || location.href); // the address of this page
let list = null; // the last page with a list of projects, for the Back button
let turn = 0;

const pageOf = (url) =>
  url.protocol + url.host === location.protocol + location.host && url.pathname.replace(/[^/]*$/, "") === location.pathname.replace(/[^/]*$/, "")
    ? FILES[url.pathname.split("/").pop()]
    : undefined;
/* the address, the place on the page and the filter are kept in the browser history */
function setUrl(url, push) {
  here = new URL(url, here);
  const state = { url: here.href, y: push ? null : scrollY, filter };
  const method = push ? "pushState" : "replaceState";
  try {
    history[method](state, "", here.href);
  } catch (e) {
    history[method](state, ""); // opened from a folder: the browser does not let us change the address
  }
}
const sectionOf = (url) => SECTIONS.indexOf(url.hash.slice(1).split("/")[0]);
const filterOf = (url) => (url.hash.match(/^#projects\/(\w+)/) || [])[1];

function render() {
  if (model3d) model3d.close();
  model3d = null;
  if (window.lift3d) lift3d.close(true);
  document.title = T({ home: "title.home", cv: "title.cv", repos: "title.repos", project: "title.project", 404: "title.404" }[page]);
  document.body.dataset.page = page;
  document
    .querySelectorAll("#top [data-p]")
    .forEach((a) => (a.dataset.p === page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  return RENDER[page]();
}
/* goes to the saved place, or to the section in the address, or to the top */
function toPlace(y) {
  const i = page === "home" ? sectionOf(here) : -1;
  scrollTo(0, y != null ? y : i > 0 ? board.place(i) : 0);
}
async function openPage(url, { push = true, y = null, cat } = {}) {
  const me = ++turn,
    reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const moving = el("#bd").classList.contains("gone");
  if (push && !moving) setUrl(here); // remember the place on the old page
  if (!moving && (page === "home" || page === "repos")) list = { url: here.href, y: scrollY, cat: filter };
  board.leave(pageOf(url));
  el("#bd").classList.add("gone");
  await new Promise((r) => setTimeout(r, reduce ? 0 : PAGE_FADE_MS));
  if (me !== turn) return;
  page = pageOf(url);
  filter = cat || filterOf(url) || "all";
  if (push) setUrl(url, true);
  else here = url;
  const ready = render();
  board.enter();
  toPlace(y);
  if (push) setUrl(here);
  el("#bd").classList.remove("gone");
  el("#bd").focus({ preventScroll: true });
  // the numbers from GitHub come a moment later
  if (ready && y) ready.then(() => me === turn && toPlace(y));
}

function setupPages() {
  history.scrollRestoration = "manual";
  el("#bd").tabIndex = -1;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href),
      to = pageOf(url);
    if (!to || page === "404") return;
    e.preventDefault();
    if (a.hasAttribute("data-back") && list) return openPage(new URL(list.url), { y: list.y, cat: list.cat });
    const moving = el("#bd").classList.contains("gone"); // another page is about to open
    if (to === "home" && page === "home" && !moving) {
      const i = Math.max(0, sectionOf(url));
      setUrl(url);
      return board.goTo(i);
    }
    if (moving || url.href !== here.href) openPage(url);
  });
  addEventListener("popstate", (e) => {
    const st = e.state || {},
      url = new URL(st.url || location.href);
    if (page === "home" && pageOf(url) === "home") {
      here = url;
      showProjects(st.filter || filterOf(url) || "all");
      return toPlace(st.y);
    }
    openPage(url, { push: false, y: st.y, cat: st.filter });
  });
  let t = 0;
  addEventListener(
    "scroll",
    () => {
      clearTimeout(t);
      t = setTimeout(() => el("#bd").classList.contains("gone") || setUrl(here), 250);
    },
    { passive: true },
  );
}

/* ---------- Start ---------- */
localizeData();
renderHeader();
setupViewer();
{
  const st = history.state || {};
  filter = st.filter || filterOf(here) || "all";
  page = pageOf(here) && page !== "404" ? pageOf(here) : page;
  const ready = render();
  // js/board.js is loaded after this file
  addEventListener("DOMContentLoaded", () => {
    toPlace(st.y);
    document.fonts.ready.then(() => requestAnimationFrame(() => (board.route(), toPlace(st.y))));
    if (ready && st.y) ready.then(() => toPlace(st.y));
    setupPages();
    // on the phone the menu starts at the current page
    const a = el(".hd nav a[aria-current]");
    if (a && innerWidth < 768) a.parentNode.scrollLeft = a.offsetLeft - 120;
  });
}
