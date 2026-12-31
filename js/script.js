/* ==========================================================
   Ly Phin Portfolio: script.js
   Edit the CONFIG block below to customise links and the form.
   ========================================================== */

/* ---------- CONFIG (edit me) ---------- */
const CONFIG = {
  // Social links (LinkedIn is intentionally not used).
  email: "phinly392@gmail.com",
  github: "https://github.com/phinly392-lion/Personal-Portfolio",
  telegram: "https://t.me/LyPhin",

  // Contact form backend. Paste a Formspree (or similar) endpoint, e.g.
  // "https://formspree.io/f/xxxxxxxx". While empty, the form does NOT send
  // anything and tells the visitor to use the email link instead.
  formEndpoint: "",

  // Project links. Put each repository / live-demo URL between the quotes.
  // GitHub button: opens the project repo (or your GitHub profile if left empty).
  // Demo button: opens the live demo; if left empty it becomes "View Details".
  projects: {
    "smart-attendance": { github: "", demo: "" },
    "library-system":   { github: "", demo: "" },
    "portfolio-site":   { github: "", demo: "" },
  },
};

/* ---------- Helpers ---------- */
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------- Toast (small message at the bottom of the screen) ---------- */
let toastTimer;
function showToast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 4200);
}

/* A link counts as "not set yet" if it is empty or still a placeholder */
const isPlaceholder = (v) => !v || /YOUR-|example\.com/i.test(v);

/* Point a link at a URL, or, if there is none yet, make it show a helpful message */
function bindLink(a, url, missingMsg) {
  if (!isPlaceholder(url)) { a.href = url; return true; }
  a.href = "#";
  a.removeAttribute("target");
  a.addEventListener("click", (e) => { e.preventDefault(); showToast(missingMsg); });
  return false;
}

/* ---------- Social + email links from CONFIG ---------- */
function setupLinks() {
  const names = { github: "GitHub", linkedin: "LinkedIn", telegram: "Telegram", email: "email" };
  $$("[data-social]").forEach((a) => {
    const key = a.dataset.social;
    const url = key === "email" ? `mailto:${CONFIG.email}` : CONFIG[key];
    bindLink(a, isPlaceholder(CONFIG[key]) ? "" : url,
      `The ${names[key]} link isn't set yet. Add it in js/script.js (CONFIG).`);
  });
  $$("[data-email-text]").forEach((el) => (el.textContent = CONFIG.email));
}

/* ---------- Projects: working buttons + details dialog ---------- */
function setupProjects() {
  const dialog = $("#project-dialog");

  const openDialog = (card, links) => {
    $("#dlg-img").src = $("img", card).src;
    $("#dlg-img").alt = $("img", card).alt;
    $("#dlg-title").textContent = $("h3", card).textContent;
    $("#dlg-desc").textContent = $(".project-body p", card).textContent;
    $("#dlg-details").textContent = card.dataset.details || "";
    $("#dlg-tags").innerHTML = $(".tags", card).innerHTML;
    const box = $("#dlg-links");
    box.innerHTML = "";
    links.forEach(({ label, url, primary }) => {
      const a = document.createElement("a");
      a.className = `btn btn-small ${primary ? "btn-primary" : "btn-ghost"}`;
      a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = label;
      box.appendChild(a);
    });
    dialog.showModal();
    document.body.classList.add("no-scroll");
  };

  $$(".project-card").forEach((card) => {
    const cfg = CONFIG.projects[card.dataset.project] || {};
    const ghBtn = $('[data-action="github"]', card);
    const demoBtn = $('[data-action="demo"]', card);

    // GitHub: project repo, else your profile, else a friendly message
    const ghUrl = !isPlaceholder(cfg.github) ? cfg.github : (!isPlaceholder(CONFIG.github) ? CONFIG.github : "");
    bindLink(ghBtn, ghUrl, "No GitHub link yet. Add it in js/script.js (CONFIG.projects).");

    const links = [];
    if (ghUrl) links.push({ label: "GitHub", url: ghUrl, primary: false });
    const hasDemo = !isPlaceholder(cfg.demo);
    if (hasDemo) {
      bindLink(demoBtn, cfg.demo);
      links.push({ label: "Live Demo", url: cfg.demo, primary: true });
    } else {
      // No demo yet: the button opens the details dialog instead of a dead link
      demoBtn.textContent = "View Details";
      demoBtn.href = "#";
      demoBtn.removeAttribute("target");
      demoBtn.addEventListener("click", (e) => { e.preventDefault(); openDialog(card, links); });
    }
    $(".project-thumb", card).addEventListener("click", () => openDialog(card, links));
  });

  $("#dlg-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); }); // click on backdrop
  dialog.addEventListener("close", () => document.body.classList.remove("no-scroll"));
}

/* ---------- Count-up numbers in the stats band ---------- */
function setupCounters() {
  const els = $$("[data-count]");
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;
  const run = (el) => {
    const end = parseInt(el.dataset.count, 10), start = performance.now(), dur = 1100;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const obs = new IntersectionObserver((entries, o) => entries.forEach((en) => {
    if (en.isIntersecting) { run(en.target); o.unobserve(en.target); }
  }), { threshold: 0.6 });
  els.forEach((el) => { el.textContent = "0"; obs.observe(el); });
}

/* ---------- Theme toggle (saved in localStorage) ---------- */
function setupTheme() {
  const root = document.documentElement;
  const btn = $("#theme-toggle");
  const meta = $('meta[name="theme-color"]');

  const apply = (theme) => {
    root.setAttribute("data-theme", theme);
    btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    if (meta) meta.content = theme === "dark" ? "#080B12" : "#F8FAFC";
  };

  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }
  const initial = saved || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  apply(initial);

  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
  });
}

/* ---------- Mobile menu ---------- */
function setupMenu() {
  const toggle = $("#menu-toggle");
  const menu = $("#nav-menu");

  const setOpen = (open) => {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  $$(".nav-link").forEach((l) => l.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav")) setOpen(false);
  });
}

/* ---------- Active nav link while scrolling ---------- */
function setupActiveNav() {
  const links = $$(".nav-link");
  const sections = links.map((l) => $(l.getAttribute("href"))).filter(Boolean);
  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => {
        const active = l.getAttribute("href") === `#${entry.target.id}`;
        l.classList.toggle("is-active", active);
        if (active) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" }); // triggers near the middle of the viewport

  sections.forEach((s) => observer.observe(s));
}

/* ---------- Scroll-reveal (with stagger) ---------- */
function setupReveal() {
  // Give siblings in grids/lists a small incremental delay
  $$(".skills-grid, .projects-grid, .contact-list, .about-grid, .contact-grid").forEach((group) => {
    $$(".reveal", group).forEach((el, i) => el.style.setProperty("--d", `${i * 110}ms`));
  });
  const items = $$(".reveal, .timeline");
  if (!("IntersectionObserver" in window)) { items.forEach((i) => i.classList.add("is-visible", "is-done")); return; }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("is-visible");
      // After the entrance ends, let hover/tilt transitions take over
      const delay = parseInt(el.style.getPropertyValue("--d") || "0", 10);
      setTimeout(() => el.classList.add("is-done"), delay + 800);
      obs.unobserve(el);
    });
  }, { threshold: 0.12 });
  items.forEach((i) => observer.observe(i));
}

/* ---------- Hero typewriter (full text stays in aria-label) ---------- */
function setupTypewriter() {
  const el = $("#typed");
  if (!el || prefersReducedMotion()) return;
  const text = el.textContent;
  el.textContent = "";
  let i = 0;
  const tick = () => {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(tick, 70);
  };
  setTimeout(tick, 700); // starts after the hero entrance
}

/* ---------- Scroll progress bar ---------- */
function setupProgress() {
  const bar = $("#scroll-progress");
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : "0";
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* ---------- 3D tilt + glare on project cards (mouse only) ---------- */
function setupTilt() {
  if (prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  $$(".project-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-8px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

/* ---------- Project filter ---------- */
function setupProjectFilter() {
  const chips = $$(".chip");
  const cards = $$(".project-card");
  const empty = $("#projects-empty");

  chips.forEach((chip) => chip.addEventListener("click", () => {
    const filter = chip.dataset.filter;
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", String(on));
    });
    let shown = 0;
    cards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.hidden = !match;
      card.classList.remove("filter-in");
      if (match) {
        shown++;
        card.classList.add("is-visible", "is-done");
        void card.offsetWidth; // restart the animation
        card.classList.add("filter-in");
      }
    });
    empty.hidden = shown > 0;
  }));
}

/* ---------- Back-to-top button + footer year ---------- */
function setupToTop() {
  const btn = $("#to-top");
  const onScroll = () => btn.classList.toggle("show", window.scrollY > 600);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  btn.addEventListener("click", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
}
function setYear() { $("#year").textContent = new Date().getFullYear(); }

/* ---------- Contact form ---------- */
const RULES = {
  name: (v) => (v.trim().length >= 2 ? "" : "Enter your name (at least 2 characters)."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address, like name@example.com."),
  subject: (v) => (v.trim().length >= 3 ? "" : "Enter a subject (at least 3 characters)."),
  message: (v) => (v.trim().length >= 10 ? "" : "Write a message of at least 10 characters."),
};

function validateField(input) {
  const msg = RULES[input.name](input.value);
  const field = input.closest(".field");
  $(`#${input.id}-error`).textContent = msg;
  field.classList.toggle("invalid", Boolean(msg));
  input.setAttribute("aria-invalid", String(Boolean(msg)));
  return !msg;
}

function setStatus(el, text, type) {
  el.textContent = text;
  el.className = `form-status ${type || ""}`;
}

function setupForm() {
  const form = $("#contact-form");
  const status = $("#form-status");
  const btn = $("#send-btn");
  const inputs = $$("input[name], textarea[name]", form).filter((i) => RULES[i.name]);

  inputs.forEach((i) => {
    i.addEventListener("blur", () => validateField(i));
    i.addEventListener("input", () => { if (i.closest(".field").classList.contains("invalid")) validateField(i); });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setStatus(status, "", "");

    const allValid = inputs.map(validateField).every(Boolean); // validate every field
    if (!allValid) {
      setStatus(status, "Please fix the highlighted fields and try again.", "fail");
      const firstBad = inputs.find((i) => i.getAttribute("aria-invalid") === "true");
      if (firstBad) firstBad.focus();
      return;
    }

    // No form service configured: open the visitor's email app with the message
    // prefilled. We never claim the message was sent from this page.
    if (!CONFIG.formEndpoint) {
      if (isPlaceholder(CONFIG.email)) {
        setStatus(status, "The contact email isn't set up yet, so your message was not sent.", "fail");
        return;
      }
      const f = new FormData(form);
      const body = `${f.get("message")}\n\nFrom: ${f.get("name")} (${f.get("email")})`;
      window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(f.get("subject"))}&body=${encodeURIComponent(body)}`;
      setStatus(status, "Your email app should open with the message ready. Press Send there to deliver it. Nothing has been sent from this page yet.", "success");
      return;
    }

    btn.disabled = true;
    btn.textContent = "Sending...";
    try {
      const res = await fetch(CONFIG.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      form.reset();
      inputs.forEach((i) => { i.removeAttribute("aria-invalid"); i.closest(".field").classList.remove("invalid"); });
      setStatus(status, "Message sent. Thank you, I'll reply as soon as I can.", "success");
    } catch (err) {
      setStatus(status, "The message could not be sent. Check your connection and try again, or use the email link.", "fail");
    } finally {
      btn.disabled = false;
      btn.textContent = "Send Message";
    }
  });
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  setupLinks();
  setupProjects();
  setupCounters();
  setupTheme();
  setupMenu();
  setupActiveNav();
  setupReveal();
  setupTypewriter();
  setupProgress();
  setupTilt();
  setupProjectFilter();
  setupToTop();
  setYear();
  setupForm();
});
