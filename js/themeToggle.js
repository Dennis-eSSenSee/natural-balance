// themeToggle.js — yin-yang button that switches the page between light and dark
//
// White half = light, dark half = dark. The half that is switched on is dimmed.
// The choice is remembered for the next page and the next visit.
//
// On a page with the big logo (.hero_logo) the yin-yang is part of that logo. A small one appears
// at the top center as soon as the logo is scrolled away, and on pages without the big logo.
//
// COLORS are defined ONLY in Webflow (variables collection "Theme", modes Light / Dark).
// This script copies those two modes to every element that follows the page theme.
// Load it BEFORE gradientBackground.js, so the background starts in the right color.
(function () {
  // Elements that got their own Theme mode in Webflow, but should follow the button.
  // Not in this list = always keeps its own look (menu, contact form, loader quote).
  const FOLLOW = [
    ".website", ".hero", ".about_txt", ".section_title", ".section_title_sub",
    ".section_title_01", ".heading-14", ".services_card_content", ".one-pager",
    ".body-2", ".u_theme_dark", ".gradient-bg"
  ];
  const INSTRUCTION = "Tap the light or dark side"; // shown below the logo
  const STORAGE_KEY = "nb-theme";
  const root = document.documentElement;
  const nav = document.querySelector(".navigation");
  const menuButton = document.querySelector(".nav_but");
  if (!nav || document.querySelector(".theme_toggle")) return;

  // 1) READ BOTH MODES from the Webflow stylesheet (:root = Light, .u_theme_dark = Dark)
  function readMode(selector) {
    const found = {};
    for (const sheet of document.styleSheets) {
      let rules;
      try { rules = sheet.cssRules; } catch (e) { continue; } // other domain, not readable
      for (const rule of rules) {
        if (rule.selectorText !== selector) continue;
        for (const name of rule.style) {
          if (name.startsWith("--_theme---")) found[name] = rule.style.getPropertyValue(name);
        }
      }
    }
    return Object.entries(found).map(([name, value]) => `${name}:${value};`).join("");
  }
  const light = readMode(":root");
  const dark = readMode(".u_theme_dark");
  if (!light || !dark) {
    console.warn("[theme] Webflow Theme modes not found, the yin-yang button is not shown.");
    return;
  }

  // 2) WHICH THEME DOES THE PAGE HAVE NOW? Compare the background with the Dark mode.
  function pageTheme() {
    const probe = document.createElement("div");
    probe.className = "u_theme_dark";
    probe.hidden = true;
    document.body.appendChild(probe);
    const color = (el) => getComputedStyle(el).getPropertyValue("--_theme---gradient_01").trim();
    const isDark = color(document.querySelector(".gradient-bg") || document.body) === color(probe);
    probe.remove();
    return isDark ? "dark" : "light";
  }
  function savedTheme() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (e) { return null; }
  }

  // 3) STYLES
  const follow = `:is(${FOLLOW.join(",")})`;
  const css = document.createElement("style");
  css.textContent = `
    html[data-theme="light"], html[data-theme="light"] ${follow} { ${light} }
    html[data-theme="dark"], html[data-theme="dark"] ${follow} { ${dark} }

    /* These have a fixed color in Webflow; let them follow the text color of the theme */
    html[data-theme] :is(.hero_logo, .nav_but, .counter_txt_current, .section_title_line,
      .services_card_content_cta, .cards_arrow:not(:hover)) { color: var(--_theme---text); }
    html[data-theme] .hero_logo { -webkit-text-stroke-color: var(--_theme---text); }
    html[data-theme] .hero_logo path[fill="white"] { fill: var(--_theme---text); }
    html[data-theme] .wave path { stroke: var(--_theme---text); }
    html[data-theme="light"] #breathing-rings-3d canvas { filter: invert(1); } /* drawn in white */
    html[data-theme] :is(.nav_but, .cards_arrow, .services_cta_circ_outer) { border-color: var(--_theme---text); }
    html[data-theme] .services_cta_circ_inner { background-color: var(--_theme---text); }
    html[data-theme="dark"] .services_cta_circ_inner path { stroke: var(--dark); }

    .theme_toggle {
      position: fixed; z-index: 7; left: 50%; margin-left: -24px; /* below the opened menu */
      width: 48px; height: 48px;
    }
    .theme_toggle svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .theme_spin { transition: transform .8s cubic-bezier(.65, 0, .35, 1); }
    html[data-theme="dark"] .theme_spin { transform: rotate(180deg); }

    /* The logo: letters are dark on the white half and white on the dark half */
    .hero_logo.has-theme { position: relative; z-index: 2; }
    .hero_logo.has-theme svg { display: block; overflow: visible; }
    .theme_letters { pointer-events: none; }
    html[data-theme] .hero_logo .theme_letters.on-light path { fill: var(--dark, #1a1a1a); }
    html[data-theme] .hero_logo .theme_letters.on-dark path { fill: var(--_greyscale---white, #fff); }
    .theme_hint {
      position: absolute; top: 100%; left: 50%; transform: translateX(-50%);
      margin-top: 10px; white-space: nowrap; pointer-events: none;
      color: var(--_theme---text); -webkit-text-stroke-width: 0;
      font-size: 14px; line-height: 1.2;
    }

    .theme_half { cursor: pointer; outline: none; transition: opacity .4s ease; }
    .theme_half[aria-pressed="true"] { opacity: .35; cursor: default; }
    .theme_half[aria-pressed="false"]:hover { opacity: .8; }
    .theme_white { fill: var(--_greyscale---white, #fff); }
    .theme_black { fill: var(--dark, #1a1a1a); }
    .theme_ring { fill: none; stroke: var(--_theme---text); stroke-width: 2; pointer-events: none; }
    .theme_focus { fill: none; stroke: none; pointer-events: none; }
    .theme_half:focus-visible .theme_focus { stroke: var(--brandcolor, tan); stroke-width: 5; }

    ::view-transition-old(root), ::view-transition-new(root) { animation-duration: .6s; }
    @media (prefers-reduced-motion: reduce) {
      .theme_spin, .theme_half { transition: none; }
    }
  `;

  // 4) THE BUTTON. Each half is the big S shape plus the small dot that lies in the other half.
  const S_LIGHT = "M50 2 A48 48 0 0 0 50 98 A24 24 0 0 0 50 50 A24 24 0 0 1 50 2 Z";
  const S_DARK = "M50 2 A48 48 0 0 1 50 98 A24 24 0 0 0 50 50 A24 24 0 0 1 50 2 Z";
  const LABEL = "Light or dark mode";
  // dot = distance from the center to each dot, size = radius of the dots
  const yinYang = (dot, size) => `
    <g class="theme_spin" style="transform-origin: 50px 50px">
      <g class="theme_half" data-theme-set="light" role="button" tabindex="0" aria-label="Light mode">
        <path class="theme_white" d="${S_LIGHT}"/>
        <circle class="theme_black" cx="50" cy="${50 + dot}" r="${size}"/>
        <path class="theme_focus" d="${S_LIGHT}"/>
      </g>
      <g class="theme_half" data-theme-set="dark" role="button" tabindex="0" aria-label="Dark mode">
        <path class="theme_black" d="${S_DARK}"/>
        <circle class="theme_white" cx="50" cy="${50 - dot}" r="${size}"/>
        <path class="theme_focus" d="${S_DARK}"/>
      </g>
    </g>`;

  // 4a) The small one, always at the top center
  const toggle = document.createElement("div");
  toggle.className = "theme_toggle";
  toggle.setAttribute("role", "group");
  toggle.setAttribute("aria-label", LABEL);
  toggle.innerHTML = `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      ${yinYang(24, 7)}
      <circle class="theme_ring" cx="50" cy="50" r="48"/>
    </svg>`;

  // 4b) The one in the logo: it takes the place of the gold circle, behind the letters
  const logo = document.querySelector(".hero_logo");
  function buildLogo() {
    const svg = logo && logo.querySelector("svg");
    const circle = svg && svg.querySelector("circle");
    if (!circle) return false;
    const letters = [...svg.querySelectorAll('path[fill="white"]')].map((p) => p.outerHTML).join("");
    const gold = circle.getAttribute("stroke");
    // The yin-yang is drawn in a 100 x 100 box; move its center to the center of the circle
    const move = `translate(${circle.getAttribute("cx") - 50} ${circle.getAttribute("cy") - 50})`;
    const clip = (id, shape) => `<clipPath id="${id}"><path class="theme_spin"
      style="transform-origin: 50px 50px" d="${shape}"/></clipPath>`;
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", `Natural Balance. ${LABEL}`);
    svg.innerHTML = `
      <defs>${clip("theme_clip_light", S_LIGHT)}${clip("theme_clip_dark", S_DARK)}</defs>
      <g transform="${move}">
        ${yinYang(29, 5)}
        <circle cx="50" cy="50" r="48.5" stroke="${gold}" pointer-events="none"/>
      </g>
      <g class="theme_letters">${letters}</g>
      <g transform="${move}" class="theme_letters on-light"><g clip-path="url(#theme_clip_light)">
        <g transform="${move.replace(/-?[\d.]+/g, (n) => -n)}">${letters}</g></g></g>
      <g transform="${move}" class="theme_letters on-dark"><g clip-path="url(#theme_clip_dark)">
        <g transform="${move.replace(/-?[\d.]+/g, (n) => -n)}">${letters}</g></g></g>`;
    logo.classList.add("has-theme");
    const hint = document.createElement("div");
    hint.className = "theme_hint";
    hint.textContent = INSTRUCTION;
    logo.appendChild(hint);
    return true;
  }
  const inLogo = buildLogo();
  const halves = [...toggle.querySelectorAll(".theme_half"),
    ...(inLogo ? logo.querySelectorAll(".theme_half") : [])];

  // 5) SWITCH
  function apply(theme) {
    root.dataset.theme = theme;
    halves.forEach((half) => {
      half.setAttribute("aria-pressed", String(half.dataset.themeSet === theme));
    });
    window.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
  }
  function choose(theme) {
    if (theme === root.dataset.theme) return;
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) { /* private mode */ }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !calm) document.startViewTransition(() => apply(theme));
    else apply(theme);
  }
  halves.forEach((half) => {
    half.addEventListener("click", () => choose(half.dataset.themeSet));
    half.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      choose(half.dataset.themeSet);
    });
  });

  // 6) SMALL ONE: same height as the menu button. It appears together with that button,
  //    but stays away as long as the logo with the big yin-yang is in view.
  let logoInView = inLogo;
  function place() {
    if (!menuButton) { toggle.style.top = "16px"; return; }
    const box = menuButton.getBoundingClientRect();
    toggle.style.top = `${Math.max(4, box.top + box.height / 2 - 24)}px`;
  }
  function showOrHide() {
    const opacity = logoInView ? "0" : menuButton ? getComputedStyle(menuButton).opacity : "1";
    toggle.style.opacity = opacity;
    toggle.style.visibility = opacity === "0" ? "hidden" : "visible";
    // Not clickable while the intro still hides the logo
    if (inLogo) {
      logo.querySelector("svg").style.visibility =
        getComputedStyle(logo).opacity === "0" ? "hidden" : "visible";
    }
  }
  if (inLogo) {
    new IntersectionObserver((entries) => {
      logoInView = entries[entries.length - 1].isIntersecting;
      showOrHide();
    }).observe(logo.querySelector("svg"));
    new MutationObserver(showOrHide)
      .observe(logo, { attributes: true, attributeFilter: ["style"] });
  }

  const startTheme = savedTheme() || pageTheme();
  document.head.appendChild(css);
  nav.appendChild(toggle);
  apply(startTheme);
  place();
  showOrHide();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  if (menuButton) {
    new ResizeObserver(place).observe(menuButton);
    new MutationObserver(() => { showOrHide(); place(); })
      .observe(menuButton, { attributes: true, attributeFilter: ["style", "class"] });
  }
})();
