// themeToggle.js — yin-yang button that switches the page between light and dark
//
// White half = light, dark half = dark. The half that is switched on is dimmed.
// The choice is remembered for the next page and the next visit.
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
      position: fixed; z-index: 11; top: 0; right: 0;
      width: 48px; height: 48px;
      transition: transform .8s cubic-bezier(.65, 0, .35, 1);
    }
    .theme_toggle svg { display: block; width: 100%; height: 100%; overflow: visible; }
    html[data-theme="dark"] .theme_toggle { transform: rotate(180deg); }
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
      .theme_toggle, .theme_half { transition: none; }
    }
  `;

  // 4) THE BUTTON. Each half is the big S shape plus the small dot that lies in the other half.
  const S_LIGHT = "M50 2 A48 48 0 0 0 50 98 A24 24 0 0 0 50 50 A24 24 0 0 1 50 2 Z";
  const S_DARK = "M50 2 A48 48 0 0 1 50 98 A24 24 0 0 0 50 50 A24 24 0 0 1 50 2 Z";
  const toggle = document.createElement("div");
  toggle.className = "theme_toggle";
  toggle.setAttribute("role", "group");
  toggle.setAttribute("aria-label", "Light or dark mode");
  toggle.innerHTML = `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g class="theme_half" data-theme-set="light" role="button" tabindex="0" aria-label="Light mode">
        <path class="theme_white" d="${S_LIGHT}"/>
        <circle class="theme_black" cx="50" cy="74" r="7"/>
        <path class="theme_focus" d="${S_LIGHT}"/>
      </g>
      <g class="theme_half" data-theme-set="dark" role="button" tabindex="0" aria-label="Dark mode">
        <path class="theme_black" d="${S_DARK}"/>
        <circle class="theme_white" cx="50" cy="26" r="7"/>
        <path class="theme_focus" d="${S_DARK}"/>
      </g>
      <circle class="theme_ring" cx="50" cy="50" r="48"/>
    </svg>`;
  const halves = toggle.querySelectorAll(".theme_half");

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

  // 6) PLACE IT next to the menu button (on phones: top left, because the logo is in between),
  //    and let it appear together with that button
  function place() {
    if (!menuButton) return;
    const box = menuButton.getBoundingClientRect();
    const right = root.clientWidth - box.right;
    toggle.style.right = window.innerWidth < 768
      ? `${root.clientWidth - right - 48}px`
      : `${right + box.width + 12}px`;
    toggle.style.top = `${box.top + box.height / 2 - 24}px`;
  }
  function followMenuButton() {
    const opacity = menuButton ? getComputedStyle(menuButton).opacity : "1";
    toggle.style.opacity = opacity;
    toggle.style.visibility = opacity === "0" ? "hidden" : "visible";
  }

  const startTheme = savedTheme() || pageTheme();
  document.head.appendChild(css);
  nav.appendChild(toggle);
  apply(startTheme);
  place();
  followMenuButton();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  if (menuButton) {
    new ResizeObserver(place).observe(menuButton);
    new MutationObserver(() => { followMenuButton(); place(); })
      .observe(menuButton, { attributes: true, attributeFilter: ["style", "class"] });
  }
})();
