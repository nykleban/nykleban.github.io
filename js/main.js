/* Shared page code: side panel, footer, cards, image viewer, and the code for each page. */

const ROOT = document.body.dataset.root || "";

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function icon(name) { return ICONS[name] || ""; }
/* dark icons that need to turn light in a dark theme */
const MONO_ICONS = ["github", "jwt", "django", "websocket", "sqlalchemy", "reactrouter"];
function skillImg(id) { return `<img src="${ROOT}assets/icons/skills/${id}.svg" alt=""${MONO_ICONS.includes(id) ? ' class="mono"' : ""}>`; }

/* ---------- Themes ---------- */

/* ===== Theme change animation: CHANGE THE SPEED HERE =====
   How long the new theme spreads from the button to the opposite corner, in milliseconds.
   300 = fast, 600 = normal, 1200 = slow. Set 0 to turn the animation off. */
const THEME_ANIMATION_MS = 700;
/* Curve of the movement: "ease-in-out", "ease-out", "linear" or "cubic-bezier(.65,0,.35,1)" */
const THEME_ANIMATION_EASING = "cubic-bezier(.65, 0, .35, 1)";

const THEMES = [
  { id: "light", label: T("theme.light") },
  { id: "black", label: T("theme.black") },
  { id: "emerald", label: T("theme.emerald") }
];
function currentTheme() {
  const t = document.documentElement.dataset.theme;
  return THEMES.some(x => x.id === t) ? t : "light";
}
function applyTheme(id) {
  if (id === "light") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = id;
  try { localStorage.setItem("theme", id); } catch (e) {}
  const label = THEMES.find(t => t.id === id).label;
  document.querySelectorAll(".ts").forEach(b => b.setAttribute("aria-label", `${T("theme")}: ${label}. ${T("theme.change")}`));
}
function nextTheme() {
  const i = THEMES.findIndex(t => t.id === currentTheme());
  applyTheme(THEMES[(i + 1) % THEMES.length].id);
}
/* theme switch: round button with a shadow (idea: Uiverse.io by andrew-demchenk0) */
function themeSwitch(extra = "") {
  return `<button class="ts ts-round ${extra}" type="button"><span class="ic ic-light">${icon("sun")}</span><span class="ic ic-black">${icon("moon")}</span><span class="ic ic-emerald">${icon("gem")}</span></button>`;
}
/* the new theme grows as a circle from the button to the farthest corner */
function changeThemeFrom(btn) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce || THEME_ANIMATION_MS <= 0) { nextTheme(); return; }
  const r = btn.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(() => nextTheme());
  const opts = { duration: THEME_ANIMATION_MS, easing: THEME_ANIMATION_EASING };
  // the mobile top bar is a separate layer: the same circle, moved into the bar's own coordinates
  const bar = window.matchMedia("(max-width: 860px)").matches ? document.getElementById("sidebar").getBoundingClientRect() : null;
  t.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { ...opts, pseudoElement: "::view-transition-new(root)" }
    );
    if (bar) {
      const bx = x - bar.left, by = y - bar.top;
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${bx}px ${by}px)`, `circle(${radius}px at ${bx}px ${by}px)`] },
        { ...opts, pseudoElement: "::view-transition-new(mobile-bar)" }
      );
    }
  }).catch(() => {});
}

function setupThemeSwitches() {
  if (!THEMES.some(t => t.id === document.documentElement.dataset.theme)) delete document.documentElement.dataset.theme;
  document.addEventListener("click", e => {
    const btn = e.target.closest(".ts");
    if (!btn) return;
    e.stopPropagation();
    changeThemeFrom(btn);
  });
  applyTheme(currentTheme());
}
function ext(url) { return `href="${esc(url)}" target="_blank" rel="noopener"`; }

/* ---------- Language switch (EN / UA), same style as the theme button ---------- */
function langSwitch(extra = "") {
  return `<button class="ls ts-round ${extra}" type="button" aria-label="${T("lang.switch")}" title="${T("lang.switch")}"><span class="ls-text">${T("lang.label")}</span></button>`;
}
function setupLangSwitches() {
  document.addEventListener("click", e => {
    if (!e.target.closest(".ls")) return;
    e.stopPropagation();
    try { localStorage.setItem("lang", LANG === "uk" ? "en" : "uk"); } catch (err) {}
    location.reload();
  });
}

/* ---------- Side panel and footer ---------- */
function contactButtons(cls = "") {
  const b = [
    `<a class="btn primary ${cls}" href="${ROOT}${PROFILE.cv}" download>${icon("download")} ${T("btn.cv")}</a>`,
    `<a class="btn ${cls}" ${ext(PROFILE.github)}>${icon("github")} GitHub</a>`,
    `<a class="btn ${cls}" ${ext(PROFILE.linkedin)}>${icon("linkedin")} LinkedIn</a>`,
    `<a class="btn ${cls}" href="mailto:${PROFILE.email}">${icon("mail")} ${T("btn.email")}</a>`,
  ];
  if (PROFILE.instagram) b.push(`<a class="btn ${cls}" ${ext(PROFILE.instagram)}>${icon("instagram")} Instagram</a>`);
  return b.join("");
}

function renderSidebar(page) {
  const home = page === "home" ? "" : ROOT + "index.html";
  const nav = ["about", "projects", "education", "certificates", "skills", "beyond", "contact"]
    .map(id => `<a href="${home}#${id}" data-sec="${id}">${T("nav." + id)}</a>`).join("");

  const sb = document.getElementById("sidebar");
  sb.innerHTML = `
    <div class="side-inner">
      <div class="side-top">
        <a class="side-name" href="${ROOT}index.html">${esc(PROFILE.name)}</a>
        ${langSwitch("top-lang")}
        ${themeSwitch("top-theme")}
        <button class="menu-btn" type="button" aria-label="${T("menu.open")}" aria-expanded="false" aria-controls="side-drop">
          <span class="ic-open">${icon("dots")}</span><span class="ic-close">${icon("x")}</span>
        </button>
      </div>
      <div class="side-drop" id="side-drop">
        <div class="side-meta">
          <p class="side-info">${PROFILE.sideInfo.map(esc).join("<br>")}</p>
          <div class="side-icons">
            <a class="icon-link small" ${ext(PROFILE.github)} aria-label="GitHub" title="GitHub">${icon("github")}</a>
            <a class="icon-link small" ${ext(PROFILE.linkedin)} aria-label="LinkedIn" title="LinkedIn">${icon("linkedin")}</a>
            <a class="icon-link small" href="mailto:${PROFILE.email}" aria-label="Email" title="${esc(PROFILE.email)}">${icon("mail")}</a>
            ${PROFILE.instagram ? `<a class="icon-link small" ${ext(PROFILE.instagram)} aria-label="Instagram" title="Instagram">${icon("instagram")}</a>` : ""}
          </div>
        </div>
        <nav class="side-nav" aria-label="Sections">
          ${nav}
          <span class="sep"></span>
          <a href="${ROOT}cv.html" class="${page === "cv" ? "active" : ""}">${T("nav.cv")}</a>
          <a href="${ROOT}repositories.html" class="${page === "repos" ? "active" : ""}">${T("nav.repos")}</a>
        </nav>
        ${langSwitch("corner-lang")}
        ${themeSwitch("corner-theme")}
      </div>
    </div>`;

  // Mobile menu (three dots)
  const btn = sb.querySelector(".menu-btn");
  const setOpen = open => {
    sb.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? T("menu.close") : T("menu.open"));
  };
  // numbers for the "step by step" menu animation
  [sb.querySelector(".side-meta"), ...sb.querySelectorAll(".side-nav a")].forEach((el, i) => el.style.setProperty("--i", i));
  btn.addEventListener("click", e => { e.stopPropagation(); setOpen(!sb.classList.contains("open")); });
  sb.querySelectorAll(".side-nav a").forEach(a => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("click", e => { if (!sb.contains(e.target)) setOpen(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
}

function renderFooter() {
  const year = new Date().getFullYear();
  document.getElementById("footer").innerHTML = `
    <div class="footer" id="contact">
      <div>
        <h2>${T("footer.title")}</h2>
        <p>${T("footer.text1")} <a href="mailto:${PROFILE.email}">${esc(PROFILE.email)}</a> ${T("footer.text2")} <a ${ext(PROFILE.telegram)}>${esc(PROFILE.telegramHandle)}</a>.</p>
      </div>
      <div class="footer-icons">
        <a class="icon-link" href="mailto:${PROFILE.email}" aria-label="Email">${icon("mail")}</a>
        <a class="icon-link" ${ext(PROFILE.github)} aria-label="GitHub">${icon("github")}</a>
        <a class="icon-link" ${ext(PROFILE.linkedin)} aria-label="LinkedIn">${icon("linkedin")}</a>
        <a class="icon-link" ${ext(PROFILE.telegram)} aria-label="Telegram">${icon("telegram")}</a>
        ${PROFILE.instagram ? `<a class="icon-link" ${ext(PROFILE.instagram)} aria-label="Instagram">${icon("instagram")}</a>` : ""}
      </div>
    </div>
    <p class="copyright">&copy; ${year} ${esc(PROFILE.name)}. ${T("footer.copy")}</p>`;
}

/* ---------- Small building blocks ---------- */
function chip(t) {
  if (SKILLS[t]) return `<span class="chip">${skillImg(t)}${esc(SKILLS[t])}</span>`;
  return `<span class="chip">${esc(LANG === "uk" && TECH_UK[t] ? TECH_UK[t] : t)}</span>`;
}
function chips(list) { return `<div class="chips">${list.map(chip).join("")}</div>`; }

function linkButtons(l, cls) {
  const b = [];
  if (l.github) b.push(`<a class="btn ${cls}" ${ext(l.github)}>${icon("github")} GitHub</a>`);
  if (l.live) b.push(`<a class="btn ${cls}" ${ext(l.live)}>${icon("link-external")} ${T("btn.live")}</a>`);
  (l.videos || []).forEach(v => b.push(`<a class="btn ${cls}" ${ext(v.url)}>${icon("play")} ${esc(v.label)}</a>`));
  if (l.drive) b.push(`<a class="btn ${cls}" ${ext(l.drive)}>${icon("drive")} Drive</a>`);
  (l.extra || []).forEach(v => b.push(`<a class="btn ${cls}" ${ext(v.url)}>${icon("link-external")} ${esc(v.label)}</a>`));
  return b.join("");
}

function projectUrl(id) { return `${ROOT}project.html?id=${encodeURIComponent(id)}`; }

function projectCard(p) {
  const url = projectUrl(p.id);
  const iconTech = p.tech.filter(t => SKILLS[t]).slice(0, 3);
  const media = p.images.length
    ? `<a class="card-media" href="${url}" tabindex="-1" aria-hidden="true"><img src="${ROOT}${p.images[0].src}" alt="" loading="lazy"></a>`
    : `<a class="card-media icons" href="${url}" tabindex="-1" aria-hidden="true">${iconTech.map(t => skillImg(t)).join("")}</a>`;
  return `
    <article class="card" data-cat="${p.category}">
      ${media}
      <div class="card-body">
        <div class="card-head">
          <span class="repo-ic">${icon("repo")}</span>
          <div>
            <h3 class="card-title"><a href="${url}">${esc(p.title)}</a>${p.team ? `<span class="badge">${T("badge.team")}</span>` : ""}</h3>
            ${p.subtitle ? `<p class="card-sub">${esc(p.subtitle)}</p>` : ""}
          </div>
        </div>
        <p class="card-text">${esc(p.short)}</p>
        ${chips(p.tech.slice(0, 6))}
        <div class="card-actions">
          ${linkButtons(p.links, "small")}
          <a class="btn small" href="${url}">${T("btn.details")} ${icon("arrow-right")}</a>
        </div>
      </div>
    </article>`;
}

/* ---------- Image viewer ---------- */
function setupViewer() {
  const d = document.createElement("dialog");
  d.className = "viewer";
  d.innerHTML = `<button class="close" aria-label="Close">${icon("x")}</button><img alt=""><p></p>`;
  document.body.appendChild(d);
  d.addEventListener("click", e => { if (e.target === d || e.target.closest(".close")) d.close(); });
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-full]");
    if (!t) return;
    d.querySelector("img").src = t.dataset.full;
    d.querySelector("img").alt = t.dataset.caption || "";
    d.querySelector("p").textContent = t.dataset.caption || "";
    d.showModal();
  });
}

/* Animated face for the 404 page (idea and drawing: Uiverse.io by preet_7613) */
const FACE_SVG = `
  <svg class="face" viewBox="0 0 320 380" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="25">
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

/* ---------- Home page ---------- */
function renderHome() {
  document.getElementById("hero").innerHTML = `
    <figure class="hero-photo">
      <div class="hero-img"><span>NK</span><img src="${PROFILE.photo}" alt="${esc(PROFILE.name)}" onerror="this.remove()"></div>
      <figcaption>${esc(PROFILE.photoCaption)}</figcaption>
    </figure>
    <div class="hero-text">
      <h1 class="main-title">${esc(PROFILE.name)}</h1>
      ${ABOUT.map((t, i) => `<p class="${i === 0 ? "hero-lead" : "hero-p"}">${esc(t)}</p>`).join("")}
      <ul class="hero-points">${HIGHLIGHTS.map(h => `<li>${esc(h.replace("{count}", PROJECTS.length))}</li>`).join("")}</ul>
      <div class="hero-links">${contactButtons()}</div>
      <a class="btn" href="#projects">${T("btn.projects")} ${icon("arrow-right")}</a>
    </div>`;

  // Projects + filter
  const grid = document.getElementById("project-grid");
  const filters = document.getElementById("filters");
  filters.innerHTML = CATEGORIES.map(c => {
    const n = c.id === "all" ? PROJECTS.length : PROJECTS.filter(p => p.category === c.id).length;
    return `<button class="filter" data-cat="${c.id}" aria-pressed="${c.id === "all"}">${esc(c.label)}<span class="count">${n}</span></button>`;
  }).map((b, i) => i === 2 ? b + `<span class="filters-break"></span>` : b).join("");
  const show = cat => {
    grid.innerHTML = PROJECTS.filter(p => cat === "all" || p.category === cat).map(projectCard).join("");
    filters.querySelectorAll(".filter").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === cat));
  };
  filters.addEventListener("click", e => {
    const b = e.target.closest(".filter");
    if (!b) return;
    show(b.dataset.cat);
    history.replaceState(null, "", b.dataset.cat === "all" ? "#projects" : "#projects/" + b.dataset.cat);
  });
  const m = location.hash.match(/^#projects\/(\w+)/);
  show(m && CATEGORIES.some(c => c.id === m[1]) ? m[1] : "all");

  // Education
  document.getElementById("edu").innerHTML = EDUCATION.map(e => `
    <div class="edu-item">
      ${e.logo ? `<img class="edu-logo" src="${e.logo}" alt="${esc(e.school)} logo">` : `<span class="edu-ic">${icon("mortar-board")}</span>`}
      <div><h3>${e.url ? `<a class="plain-link" ${ext(e.url)}>${esc(e.school)} ${icon("link-external")}</a>` : esc(e.school)}</h3><p>${esc(e.degree)}</p><p>${esc(e.place)}</p></div>
      <span class="edu-dates">${esc(e.dates)}</span>
    </div>`).join("");

  // Certificates and events
  const certCard = c => `
    <div class="cert">
      ${c.img ? `<button class="cert-thumb" data-full="${ROOT}${c.img}" data-caption="${esc(c.title)}" aria-label="${T("img.open")}: ${esc(c.title)}">
        <img src="${ROOT}${c.img}" alt="" loading="lazy"${c.pos ? ` style="object-position:${c.pos}"` : ""}>${c.badge ? `<span class="cert-badge" title="${esc(T("award.won"))}">${icon(c.badge)}</span>` : ""}
      </button>` : `<div class="cert-thumb cert-icon" aria-hidden="true">${icon(c.icon || "trophy")}</div>`}
      <div class="cert-body">
        <p class="cert-title">${esc(c.title)}</p>
        <p class="cert-meta">${esc(c.org)} · ${esc(c.date)}</p>
        ${c.note ? `<p class="cert-note">${esc(c.note)}</p>` : ""}
        ${(c.url || c.project) ? `<div class="cert-links">
          ${c.project ? `<a href="${projectUrl(c.project)}">${T("cert.project")} ${icon("arrow-right")}</a>` : ""}
          ${c.url ? `<a ${ext(c.url)}>${T("cert.link")} ${icon("link-external")}</a>` : ""}
        </div>` : ""}
      </div>
    </div>`;
  document.getElementById("events").innerHTML = EVENTS.map(certCard).join("");
  document.getElementById("courses").innerHTML = COURSE_GROUPS.map(g => `
    <h3 class="sub-title">${esc(g.label)}</h3>
    <div class="cert-grid">${COURSES.filter(c => c.group === g.id).map(certCard).join("")}</div>`).join("");

  // Skills
  document.getElementById("skill-groups").innerHTML = SKILL_GROUPS.map(g => `
    <div class="skill-group">
      <h3>${esc(g.label)}</h3>
      <div class="skill-icons">${g.icons.map(i => `<div class="skill">${skillImg(i)}${esc(SKILLS[i])}</div>`).join("")}</div>
      ${g.more.length ? `<p class="skill-more"><b>${T("skills.also")}</b> ${g.more.map(esc).join(", ")}</p>` : ""}
    </div>`).join("");
  document.getElementById("langs").innerHTML = `<span><b>${T("skills.langs")}</b></span>` +
    LANGUAGES.map(l => `<span><b>${esc(l.name)}</b> - ${esc(l.level)}</span>`).join("");

  // Beyond code
  document.getElementById("beyond-list").innerHTML = BEYOND.map(b => `
    <div class="beyond-item"><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p></div>`).join("");

  // Highlight the current section in the side panel
  const links = [...document.querySelectorAll(".side-nav a[data-sec]")];
  const secs = links.map(a => document.getElementById(a.dataset.sec)).filter(Boolean);
  let clicked = null;
  const mark = id => links.forEach(a => a.classList.toggle("active", a.dataset.sec === id));
  const update = () => {
    if (clicked) return;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) { mark(secs[secs.length - 1].id); return; }   // bottom of the page = Contact
    const line = window.innerHeight * 0.35;
    let cur = secs[0].id;
    for (const sec of secs) if (sec.getBoundingClientRect().top <= line) cur = sec.id;
    mark(cur);
  };
  // after a click in the menu, keep that item active while the page scrolls to it
  links.forEach(a => a.addEventListener("click", () => {
    clicked = a.dataset.sec; mark(clicked);
    clearTimeout(window.__navT); window.__navT = setTimeout(() => { clicked = null; }, 900);
  }));
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* ---------- Project page ---------- */
function renderProject() {
  const id = new URLSearchParams(location.search).get("id");
  const i = PROJECTS.findIndex(p => p.id === id);
  const el = document.getElementById("project");
  if (i < 0) {
    el.innerHTML = `<p>${T("p.notfound")} <a href="index.html#projects">${T("p.back")}</a></p>`;
    return;
  }
  const p = PROJECTS[i];
  const cat = CATEGORIES.find(c => c.id === p.category);
  document.title = `${p.title} - ${PROFILE.name}`;
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const block = (title, html) => html ? `<div class="p-block p-text"><h2>${title}</h2>${html}</div>` : "";
  const cover = p.images[0];

  el.innerHTML = `
    <a class="back" href="index.html#projects/${p.category}">${icon("arrow-left")} ${esc(cat.label)}</a>
    <div class="p-head">
      <h1 class="p-title">${esc(p.title)}${p.team ? ` <span class="badge">${T("badge.team")}</span>` : ""}</h1>
      <p class="p-sub">${esc([p.subtitle, p.date].filter(Boolean).join(" · "))}</p>
      <div class="p-actions">${linkButtons(p.links, "")}</div>
    </div>
    ${cover ? `<div class="p-cover"><button data-full="${cover.src}" data-caption="${esc(cover.caption)}" aria-label="${T("img.open")}"><img src="${cover.src}" alt="${esc(cover.caption)}"></button></div>` : ""}
    <div class="p-blocks">
      <div class="p-text">${p.about.map(t => `<p>${esc(t)}</p>`).join("")}</div>
      ${block(T("p.does"), p.features ? `<ul>${p.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul>` : "")}
      ${block(T("p.role"), p.role ? `<p>${esc(p.role)}</p>` : "")}
      ${block(T("p.result"), p.result ? `<p>${esc(p.result)}</p>` : "")}
      <div class="p-block"><h2>${T("p.tech")}</h2>${chips(p.tech)}</div>
      ${p.images.length > 1 ? `<div class="p-block"><h2>${T("p.gallery")}</h2><div class="gallery">${p.images.map(im => `
        <figure><button data-full="${im.src}" data-caption="${esc(im.caption)}" aria-label="${T("img.open")}: ${esc(im.caption)}"><img src="${im.src}" alt="${esc(im.caption)}" loading="lazy"></button>
        <figcaption>${esc(im.caption)}</figcaption></figure>`).join("")}</div></div>` : ""}
    </div>
    <div class="p-nav">
      <a href="${projectUrl(prev.id)}">${icon("arrow-left")} ${esc(prev.title)}</a>
      <a href="${projectUrl(next.id)}">${esc(next.title)} ${icon("arrow-right")}</a>
    </div>`;
}

/* ---------- Repositories page ---------- */
const LANG_COLORS = {
  "C++": "#f34b7d", "C#": "#178600", "Python": "#3572A5", "JavaScript": "#f1e05a", "HTML": "#e34c26",
  "Jupyter Notebook": "#DA5B0B", "TypeScript": "#3178c6", "CSS": "#563d7c", "C": "#555555", "Java": "#b07219"
};
const FALLBACK_LANG = {
  "nykleban/rx5808-video-receiver": "C++", "anbgou/ml_week": "Jupyter Notebook", "nykleban/ESP32-WEB-Radar-System": "HTML",
  "Project-Organization-2026/Auction-react-aspnet": "C#", "nykleban/SteamClone": "C#", "nykleban/PythonBackendAlembic": "Python",
  "nykleban/TravelUkraine_Django": "HTML", "nykleban/ArduinoLabs": "C++", "nykleban/Ping-Pong-robot": "C++",
  "nykleban/MemoryCardGame": "JavaScript", "nykleban/ReactExamCars": "JavaScript"
};

function repoCard(full, desc, info, project) {
  const [owner, name] = full.split("/");
  const lang = (info && info.language) || FALLBACK_LANG[full];
  const meta = [];
  if (lang) meta.push(`<span><i class="dot" style="background:${LANG_COLORS[lang] || "#8b9692"}"></i>${esc(lang)}</span>`);
  if (info) {
    meta.push(`<span>${icon("star")} ${info.stargazers_count}</span>`);
    meta.push(`<span>${icon("repo-forked")} ${info.forks_count}</span>`);
    meta.push(`<span>${T("repos.updated")} ${new Date(info.pushed_at).toLocaleDateString(T("date.locale"), { month: "short", year: "numeric" })}</span>`);
  }
  if (project) meta.push(`<a href="${projectUrl(project)}">${T("repos.page")} ${icon("arrow-right")}</a>`);
  return `
    <div class="repo">
      <div class="repo-name">${icon("repo")}<a ${ext("https://github.com/" + full)}>${owner !== PROFILE.githubUser ? `<span class="repo-owner">${esc(owner)}/</span>` : ""}${esc(name)}</a></div>
      ${desc ? `<p>${esc(desc)}</p>` : ""}
      <div class="repo-meta">${meta.join("")}</div>
    </div>`;
}

async function renderRepos() {
  const featured = document.getElementById("featured-repos");
  const more = document.getElementById("more-repos");
  featured.innerHTML = FEATURED_REPOS.map(r => repoCard(r.repo, r.desc, null, r.project)).join("");

  try {
    const user = PROFILE.githubUser;
    const [u, repos] = await Promise.all([
      fetch(`https://api.github.com/users/${user}`).then(r => { if (!r.ok) throw 0; return r.json(); }),
      fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`).then(r => { if (!r.ok) throw 0; return r.json(); })
    ]);
    const extra = await Promise.all(FEATURED_REPOS.filter(r => !r.repo.startsWith(user + "/"))
      .map(r => fetch(`https://api.github.com/repos/${r.repo}`).then(x => x.ok ? x.json() : null).catch(() => null)));
    const byName = {};
    repos.concat(extra.filter(Boolean)).forEach(r => byName[r.full_name] = r);

    featured.innerHTML = FEATURED_REPOS.map(r => repoCard(r.repo, r.desc, byName[r.repo], r.project)).join("");

    const own = repos.filter(r => !r.fork);
    const featuredSet = new Set(FEATURED_REPOS.map(r => r.repo.toLowerCase()));
    const rest = own.filter(r => !featuredSet.has(r.full_name.toLowerCase()));
    more.innerHTML = rest.map(r => repoCard(r.full_name, r.description, r, null)).join("") || `<p class="muted">${T("repos.none")}</p>`;

    const langs = {};
    own.forEach(r => { if (r.language) langs[r.language] = (langs[r.language] || 0) + 1; });
    const total = Object.values(langs).reduce((a, b) => a + b, 0);
    const sorted = Object.entries(langs).sort((a, b) => b[1] - a[1]);
    const since = new Date(u.created_at).getFullYear();

    document.getElementById("gh-stats").innerHTML = `
      <div class="stats">
        <div class="stat"><b>${u.public_repos}</b><span>${T("repos.public")}</span></div>
        <div class="stat"><b>${sorted.length}</b><span>${T("repos.langs")}</span></div>
        <div class="stat"><b>${FEATURED_REPOS.length}</b><span>${T("repos.projects")}</span></div>
        <div class="stat"><b>${since}</b><span>${T("repos.since")}</span></div>
      </div>
      <div class="lang-bar">${sorted.map(([l, n]) => `<span title="${esc(l)}" style="width:${(n / total) * 100}%;background:${LANG_COLORS[l] || "#8b9692"}"></span>`).join("")}</div>
      <div class="lang-list">${sorted.map(([l, n]) => `<span><i class="dot" style="background:${LANG_COLORS[l] || "#8b9692"}"></i>${esc(l)} ${Math.round((n / total) * 100)}%</span>`).join("")}</div>
      <p class="note">${T("repos.note")}</p>`;
  } catch (e) {
    document.getElementById("gh-stats").innerHTML = `<p class="muted">${T("repos.error")} <a ${ext(PROFILE.github)}>${T("repos.open")}</a>.</p>`;
    more.innerHTML = `<p class="muted"><a ${ext(PROFILE.github + "?tab=repositories")}>${T("repos.all")}</a>.</p>`;
  }
}

/* ---------- CV page ---------- */
function cvTabs(active) {
  const tab = (id, href, label) =>
    `<a class="cv-tab${active === id ? " active" : ""}" href="${href}"${active === id ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<nav class="cv-tabs" aria-label="CV type">${tab("cv", "cv.html", T("cv.tab.cv"))}${tab("europass", "cv.html?type=europass", T("cv.tab.europass"))}</nav>`;
}

function renderCV() {
  const europass = new URLSearchParams(location.search).get("type") === "europass";
  document.getElementById("cv-tabs").innerHTML = cvTabs(europass ? "europass" : "cv");
  if (europass) return renderEuropass();
  document.getElementById("cv-head").innerHTML = `
    <div>
      <h1 class="cv-name">${esc(PROFILE.name)}</h1>
      <p class="cv-contacts">${esc(CV.location)} · <a href="mailto:${PROFILE.email}">${esc(PROFILE.email)}</a> ·
        <a ${ext(PROFILE.github)}>github.com/${esc(PROFILE.githubUser)}</a> ·
        <a ${ext(PROFILE.linkedin)}>LinkedIn</a></p>
      <p class="cv-interests"><b>${T("cv.interests")}</b> ${esc(CV.interests)}</p>
    </div>
    <a class="btn primary" href="${PROFILE.cv}" download>${icon("download")} ${T("btn.pdf")}</a>`;
  document.getElementById("cv-body").innerHTML = CV.sections.map(sec => `
    <section class="cv-section"><h2>${esc(sec.title)}</h2>
      ${sec.items.map(it => `<div class="cv-item"><div class="cv-date">${it.date ? `<span>${esc(it.date)}</span>` : ""}</div>
        <div class="cv-main">${it.title ? `<h3>${esc(it.title)}${it.project ? ` <a class="cv-proj" href="${projectUrl(it.project)}">${T("cv.project")} ${icon("arrow-right")}</a>` : ""}</h3>` : ""}
        ${it.sub ? `<p class="cv-sub">${esc(it.sub)}</p>` : ""}
        ${it.points && it.points.length ? `<ul>${it.points.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</div></div>`).join("")}
    </section>`).join("");
}

function renderEuropass() {
  const E = EUROPASS;
  document.title = T("title.europass");
  document.getElementById("cv-head").innerHTML = `
    <div>
      <p class="ep-label">Europass CV</p>${LANG === "uk" ? `<p class="cv-sub" style="margin:0 0 6px">${T("cv.ep.note")}</p>` : ""}
      <h1 class="cv-name">${esc(PROFILE.name)}</h1>
      <dl class="ep-info">${E.info.map(i => `<div><dt>${esc(i.label)}:</dt><dd>${i.url
        ? `<a ${i.url.startsWith("mailto:") ? `href="${i.url}"` : ext(i.url)}>${esc(i.value)}</a>` : esc(i.value)}</dd></div>`).join("")}</dl>
    </div>
    <a class="btn primary" href="${E.pdf}" download>${icon("download")} ${T("btn.pdf")}</a>`;
  const item = it => `<div class="cv-item"><div class="cv-date">${it.date ? `<span>${esc(it.date)}</span>` : ""}${it.place ? `<small>${esc(it.place)}</small>` : ""}</div>
    <div class="cv-main">
      ${it.title ? `<h3>${it.link ? `<a ${ext(it.link)}>${esc(it.title)}</a>` : esc(it.title)}${it.project ? ` <a class="cv-proj" href="${projectUrl(it.project)}">${T("cv.project")} ${icon("arrow-right")}</a>` : ""}</h3>` : ""}
      ${it.org ? `<p class="cv-sub">${esc(it.org)}</p>` : ""}
      ${it.sub ? `<p class="cv-sub">${esc(it.sub)}</p>` : ""}
      ${(it.text || []).map(t => `<p class="ep-text">${esc(t)}</p>`).join("")}
      ${it.bullets && it.bullets.length ? `<ul>${it.bullets.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    </div></div>`;
  const section = sec => {
    let body = "";
    if (sec.items) body = sec.items.map(item).join("");
    else if (sec.skills) body = `<div class="ep-skills">${sec.skills.map(g => `<div class="ep-skill"><h3>${esc(g.label)}</h3>
      <p>${g.items.map(esc).join(" | ")}</p></div>`).join("")}</div>`;
    else if (sec.languages) {
      const L = sec.languages;
      body = `<p class="ep-text"><b>Mother tongue(s):</b> ${esc(L.mother)}</p>
        <p class="ep-text"><b>Other language(s):</b></p>
        <div class="ep-table-wrap"><table class="ep-table">
          <thead><tr><th rowspan="2"></th><th colspan="2">Understanding</th><th colspan="2">Speaking</th><th>Writing</th></tr>
            <tr><th>Listening</th><th>Reading</th><th>Spoken production</th><th>Spoken interaction</th><th></th></tr></thead>
          <tbody>${L.others.map(l => `<tr><th>${esc(l.name)}</th><td>${l.listening}</td><td>${l.reading}</td><td>${l.production}</td><td>${l.interaction}</td><td>${l.writing}</td></tr>`).join("")}</tbody>
        </table></div>
        <p class="cv-sub">${esc(L.note)}</p>`;
    }
    return `<section class="cv-section"><h2>${esc(sec.title)}</h2>${body}</section>`;
  };
  document.getElementById("cv-body").innerHTML =
    `<section class="cv-section"><h2>About me</h2><p class="ep-text ep-about">${esc(E.about)}</p></section>` +
    E.sections.map(section).join("");
}

/* ---------- 404 page ---------- */
function render404() {
  document.getElementById("nf").innerHTML = `
    <div class="nf-face">${FACE_SVG}</div>
    <p class="nf-code">404</p>
    <h1 class="nf-title">${T("nf.title")}</h1>
    <p class="nf-text">${T("nf.text")}</p>
    <div class="nf-actions">
      <a class="btn primary" href="${ROOT}index.html">${icon("arrow-left")} ${T("nf.home")}</a>
      <a class="btn" href="${ROOT}index.html#projects">${T("nf.projects")}</a>
    </div>`;
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  localizeData();
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = T(el.dataset.i18n); });
  const titles = { home: "title.home", cv: "title.cv", repos: "title.repos", "404": "title.404" };
  if (titles[page]) document.title = T(titles[page]);
  renderSidebar(page);
  renderFooter();
  setupViewer();
  setupThemeSwitches();
  setupLangSwitches();
  if (page === "home") renderHome();
  if (page === "project") renderProject();
  if (page === "repos") renderRepos();
  if (page === "cv") renderCV();
  if (page === "404") render404();
});
