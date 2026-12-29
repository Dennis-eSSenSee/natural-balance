// themeToggle.js — the Natural Balance logo with a yin-yang that switches between light and dark
//
// The whole yin-yang is one button: press it and it turns half a circle, and the page switches
// between light and dark. Every page starts light. The choice of the visitor is remembered.
//
// - Home: the logo takes the place of the big logo (.hero_logo).
// - Other pages: the logo is placed at the top center, a bit smaller.
// - When the logo is scrolled away, a small yin-yang without letters appears at the top center.
//
// COLORS are defined ONLY in Webflow (variables collection "Theme", modes Light / Dark).
// This script copies those two modes to every element that follows the page theme.
// Load it on every page (Site settings > Custom code > Footer), BEFORE gradientBackground.js.
(function () {
  const DEFAULT_THEME = "light";
  const STORAGE_KEY = "nb-mode";

  // Elements that got their own Theme mode in Webflow, but should follow the button.
  // Not in this list = always keeps its own look (menu, contact form, prices, loader quote).
  const FOLLOW = [
    ".website", ".hero", ".about_txt", ".section_title", ".section_title_sub",
    ".section_title_01", ".heading-14", ".services_card_content", ".one-pager",
    ".body-2", ".u_theme_dark", ".gradient-bg"
  ];
  // Elements with a fixed text color in Webflow, that should get the text color of the theme.
  const FOLLOW_TEXT = [
    ".nav_but", ".counter_txt_current", ".section_title_line", ".section_intro",
    ".services_card_content_cta", ".cards_arrow:not(:hover)", ".heading_service:not(.outline)",
    ".hero_sub_wrapper", ".service_category_wrapper", ".hero_visual_scroll",
    ".txt_concept_line", ".service_section_txt", ".service_intro_heading", ".body_large.dark", ".website h2:not([class])"
  ];
  // The letters of the logo, drawn in a box of 157 x 100. The circle has its center at 78, 50.
  const LETTERS = [
    "M80.1649 28.325V41.665C80.1649 42.999 80.2799 44.356 81.0159 44.655C81.2459 44.747 81.4989 44.839 81.4989 44.954C81.4989 45.023 81.2229 45.046 81.1079 45.046C80.8319 45.046 79.9809 45 79.3139 45C78.6469 45 77.7959 45.046 77.4049 45.046C76.9909 45.046 76.8989 45.023 76.8989 44.954C76.8989 44.839 77.1979 44.747 77.5199 44.609C78.3479 44.241 78.4629 42.24 78.4629 39.848V31.683C78.4629 29.958 78.2789 29.452 77.6579 29.222C77.4969 29.176 77.4279 29.13 77.4279 29.084C77.4279 29.015 77.5429 28.969 77.6349 28.946L80.1649 28.325Z",
    "M72.6133 38.192H70.9113C68.4733 38.192 65.2303 38.652 65.2303 41.711C65.2303 43.735 66.7943 44.77 68.6573 44.77C72.1073 44.77 72.6133 42.01 72.6133 39.204V38.192ZM74.4533 37.18V41.55C74.4533 42.999 74.6373 44.494 75.2583 44.701C75.3733 44.747 75.4423 44.816 75.4423 44.885C75.4423 44.977 75.3503 45.046 75.2353 45.046C75.1433 45.046 74.5913 45 74.3383 45C74.0393 45 73.7403 45.046 73.4873 45.046C73.3033 45.046 73.2113 44.931 73.2113 44.862C73.2113 44.287 72.8893 43.344 72.8203 42.7H72.7743C71.7853 44.678 70.0373 45.345 67.9213 45.345C65.6903 45.345 63.0223 44.172 63.0223 41.665C63.0223 38.146 68.2663 37.617 70.8653 37.617H72.6133C72.6133 34.926 71.8543 33.27 68.9333 33.27C67.3233 33.27 64.7243 34.144 64.5173 35.961C64.5173 36.03 64.4713 36.053 64.4023 36.053C64.3563 36.053 64.3333 36.053 64.3103 35.984L63.6893 33.799C65.4833 33.017 67.3693 32.695 68.8643 32.695C73.0503 32.695 74.4533 34.512 74.4533 37.18Z",
    "M61.9616 32.695L61.1796 34.995C60.9036 34.765 60.5586 34.397 59.9376 34.397C58.0056 34.397 57.3846 36.72 57.3846 40.354V41.757C57.3846 43.459 57.5916 44.54 58.5116 44.655C58.7646 44.678 58.9026 44.77 58.9026 44.931C58.9026 45.046 58.8336 45.046 58.7186 45.046C58.3276 45.046 57.4766 45 56.6716 45C55.8666 45 55.0156 45.046 54.6246 45.046C54.5096 45.046 54.3486 45 54.3486 44.931C54.3486 44.839 54.5096 44.724 54.7396 44.632C55.4756 44.264 55.6826 43.459 55.6826 41.343V34.673C55.6826 34.213 55.2916 33.914 54.9006 33.776C54.7166 33.73 54.5556 33.638 54.5556 33.592C54.5556 33.546 54.6936 33.5 54.8546 33.454L57.2466 32.81V36.03H57.2926C58.3276 33.776 59.6846 32.695 61.9616 32.695Z",
    "M39.7565 33.753L42.4245 33.04V40.745C42.4245 42.861 43.3905 44.77 46.0355 44.77C48.8875 44.77 50.1525 41.987 50.1525 38.744V36.49C50.1525 34.788 49.9685 34.397 49.4165 34.121C49.2555 34.052 49.0485 34.006 49.0485 33.868C49.0485 33.822 49.0945 33.799 49.2555 33.753L51.8545 33.04V40.745C51.8545 41.849 51.9235 43.988 52.6595 44.632C52.8205 44.793 52.9125 44.839 52.9125 44.908C52.9125 44.977 52.7975 45 52.5445 45H50.8655L50.1755 42.608C48.9565 44.54 47.7145 45.345 45.2535 45.345C42.3095 45.345 40.5845 43.574 40.5845 41.044V35.846C40.5845 34.512 40.3775 34.236 39.9175 34.144C39.6415 34.075 39.5035 34.029 39.5035 33.891C39.5035 33.822 39.6185 33.776 39.7565 33.753Z",
    "M33.9277 34.305H32.5937C32.2717 34.305 32.1567 34.305 32.1567 34.167C32.1567 34.075 32.2257 34.006 32.5247 33.845C33.7437 33.224 34.8707 32.12 35.2617 30.579C35.3077 30.395 35.3997 30.257 35.5147 30.257C35.6067 30.257 35.6297 30.303 35.6297 30.556V33.73H37.6537C37.8837 33.73 37.9757 33.753 37.9757 33.822C37.9757 33.845 37.9527 33.891 37.9527 33.937L37.8837 34.305H35.6297V38.33C35.6297 41.642 35.8367 44.402 37.2627 44.77C37.4007 44.793 37.4237 44.816 37.4237 44.862C37.4237 44.931 37.3317 44.954 37.0327 44.954C36.5497 44.977 36.0667 45 35.5837 45C34.4107 45 33.9277 44.793 33.9277 42.401V34.305Z",
    "M27.8712 38.192H26.1692C23.7312 38.192 20.4882 38.652 20.4882 41.711C20.4882 43.735 22.0522 44.77 23.9152 44.77C27.3652 44.77 27.8712 42.01 27.8712 39.204V38.192ZM29.7112 37.18V41.55C29.7112 42.999 29.8952 44.494 30.5162 44.701C30.6312 44.747 30.7002 44.816 30.7002 44.885C30.7002 44.977 30.6082 45.046 30.4932 45.046C30.4012 45.046 29.8492 45 29.5962 45C29.2972 45 28.9982 45.046 28.7452 45.046C28.5612 45.046 28.4692 44.931 28.4692 44.862C28.4692 44.287 28.1472 43.344 28.0782 42.7H28.0322C27.0432 44.678 25.2952 45.345 23.1792 45.345C20.9482 45.345 18.2802 44.172 18.2802 41.665C18.2802 38.146 23.5242 37.617 26.1232 37.617H27.8712C27.8712 34.926 27.1122 33.27 24.1912 33.27C22.5812 33.27 19.9822 34.144 19.7752 35.961C19.7752 36.03 19.7292 36.053 19.6602 36.053C19.6142 36.053 19.5912 36.053 19.5682 35.984L18.9472 33.799C20.7412 33.017 22.6272 32.695 24.1222 32.695C28.3082 32.695 29.7112 34.512 29.7112 37.18Z",
    "M2.07001 40.837V32.948C2.04701 31.729 1.88601 30.878 0.828011 30.51C0.713011 30.464 0.621011 30.395 0.621011 30.349C0.621011 30.257 0.667011 30.188 0.920011 30.188C1.15001 30.188 2.07001 30.28 2.62201 30.28C3.19701 30.28 3.86401 30.257 4.34701 30.234C5.17501 31.407 6.14101 32.465 7.15301 33.477L14.812 41.642V33.96C14.812 32.005 14.145 31.039 13.524 30.671C13.225 30.51 12.995 30.51 12.995 30.395C12.995 30.28 13.133 30.188 13.386 30.188C13.731 30.188 14.72 30.28 15.18 30.28C15.663 30.28 16.284 30.188 16.767 30.188C17.089 30.188 17.158 30.303 17.158 30.372C17.158 30.441 17.043 30.51 16.79 30.625C16.215 30.855 15.548 31.476 15.548 33.96V43.275C15.548 44.494 15.479 45.46 15.318 45.46H15.272C15.042 45.46 14.766 44.931 13.34 43.298C10.534 40.078 6.39401 35.432 2.80601 31.959V41.32C2.80601 43.666 3.47301 44.356 3.97901 44.655C4.30101 44.862 4.46201 44.862 4.46201 44.977C4.46201 45.046 4.39301 45.069 4.27801 45.069C4.00201 45.069 3.26601 45 2.43801 45C1.95501 45 0.690011 45.069 0.414011 45.069C0.253011 45.069 0.161011 45.046 0.161011 44.977C0.161011 44.839 0.736011 44.747 1.08101 44.448C1.81701 43.804 2.07001 42.884 2.07001 40.837Z",
    "M155.551 60.41H145.27C145.201 60.755 145.132 61.169 145.132 61.537C145.132 64.918 146.397 67.678 150.031 67.678C153.504 67.678 155.16 64.343 155.298 63.584C155.321 63.446 155.413 63.262 155.597 63.262C155.735 63.262 155.781 63.354 155.781 63.469C155.781 63.653 155.735 63.86 155.666 64.044C154.815 66.758 152.216 68.345 149.134 68.345C145.569 68.345 142.924 65.355 142.924 61.859C142.924 58.846 145.385 55.695 149.41 55.695C152.4 55.695 155.275 57.305 155.551 60.41ZM145.316 59.835H153.343C153.343 57.604 151.71 56.27 149.548 56.27C147.11 56.27 145.822 57.604 145.316 59.835Z",
    "M141.228 57.075L140.653 59.03C140.607 59.191 140.561 59.237 140.492 59.237C140.4 59.237 140.285 59.053 139.963 58.317C139.48 56.822 137.387 56.316 136.03 56.27C132.58 56.27 131.499 59.03 131.499 62.135C131.499 65.079 133.017 67.77 136.214 67.77C138.974 67.77 140.561 65.539 140.975 64.918C141.067 64.734 141.159 64.665 141.228 64.665C141.343 64.665 141.412 64.918 141.412 64.987C141.412 65.079 141.366 65.171 141.32 65.24C139.894 67.379 138.146 68.345 135.8 68.345C132.258 68.345 129.291 65.769 129.291 62.112C129.291 58.248 132.189 55.695 136.03 55.695C138.583 55.787 140.699 56.569 141.228 57.075Z",
    "M114.514 56.638L116.837 56.04V58.685H116.906C117.55 56.73 119.574 55.695 121.644 55.695C124.059 55.695 126.658 56.822 126.658 60.134V64.642C126.658 67.172 126.819 67.425 127.394 67.678C127.647 67.793 127.808 67.908 127.808 67.954C127.808 68.023 127.67 68.046 127.578 68.046C127.325 68.046 126.474 68 125.738 68C125.002 68 124.151 68.046 123.829 68.046C123.645 68.046 123.507 68.023 123.507 67.977C123.507 67.839 123.852 67.747 123.967 67.678C124.703 67.264 124.818 66.022 124.818 64.32V61.192C124.818 57.282 123.139 56.27 121.184 56.27C118.723 56.27 117.021 58.524 117.021 61.238V64.78C117.021 66.459 117.136 67.241 117.849 67.701C118.079 67.839 118.263 67.931 118.263 67.977C118.263 68.046 118.194 68.046 118.079 68.046C117.688 68.046 116.837 68 116.17 68C115.503 68 114.652 68.046 114.261 68.046C114.146 68.046 114.054 68.023 114.054 67.931C114.054 67.862 114.261 67.793 114.491 67.655C115.204 67.241 115.319 65.654 115.319 64.366V59.214C115.319 57.466 114.951 57.144 114.537 57.006C114.353 56.96 114.238 56.845 114.238 56.776C114.238 56.684 114.422 56.661 114.514 56.638Z",
    "M109.884 61.192H108.182C105.744 61.192 102.501 61.652 102.501 64.711C102.501 66.735 104.065 67.77 105.928 67.77C109.378 67.77 109.884 65.01 109.884 62.204V61.192ZM111.724 60.18V64.55C111.724 65.999 111.908 67.494 112.529 67.701C112.644 67.747 112.713 67.816 112.713 67.885C112.713 67.977 112.621 68.046 112.506 68.046C112.414 68.046 111.862 68 111.609 68C111.31 68 111.011 68.046 110.758 68.046C110.574 68.046 110.482 67.931 110.482 67.862C110.482 67.287 110.16 66.344 110.091 65.7H110.045C109.056 67.678 107.308 68.345 105.192 68.345C102.961 68.345 100.293 67.172 100.293 64.665C100.293 61.146 105.537 60.617 108.136 60.617H109.884C109.884 57.926 109.125 56.27 106.204 56.27C104.594 56.27 101.995 57.144 101.788 58.961C101.788 59.03 101.742 59.053 101.673 59.053C101.627 59.053 101.604 59.053 101.581 58.984L100.96 56.799C102.754 56.017 104.64 55.695 106.135 55.695C110.321 55.695 111.724 57.512 111.724 60.18Z",
    "M97.4227 51.325V64.665C97.4227 65.999 97.5377 67.356 98.2737 67.655C98.5037 67.747 98.7567 67.839 98.7567 67.954C98.7567 68.023 98.4807 68.046 98.3657 68.046C98.0897 68.046 97.2387 68 96.5717 68C95.9047 68 95.0537 68.046 94.6627 68.046C94.2487 68.046 94.1567 68.023 94.1567 67.954C94.1567 67.839 94.4557 67.747 94.7777 67.609C95.6057 67.241 95.7207 65.24 95.7207 62.848V54.683C95.7207 52.958 95.5367 52.452 94.9157 52.222C94.7547 52.176 94.6857 52.13 94.6857 52.084C94.6857 52.015 94.8007 51.969 94.8927 51.946L97.4227 51.325Z",
    "M89.8713 61.192H88.1693C85.7313 61.192 82.4883 61.652 82.4883 64.711C82.4883 66.735 84.0523 67.77 85.9153 67.77C89.3653 67.77 89.8713 65.01 89.8713 62.204V61.192ZM91.7113 60.18V64.55C91.7113 65.999 91.8953 67.494 92.5163 67.701C92.6313 67.747 92.7003 67.816 92.7003 67.885C92.7003 67.977 92.6083 68.046 92.4933 68.046C92.4013 68.046 91.8493 68 91.5963 68C91.2973 68 90.9983 68.046 90.7453 68.046C90.5613 68.046 90.4693 67.931 90.4693 67.862C90.4693 67.287 90.1473 66.344 90.0783 65.7H90.0323C89.0433 67.678 87.2953 68.345 85.1793 68.345C82.9483 68.345 80.2803 67.172 80.2803 64.665C80.2803 61.146 85.5243 60.617 88.1233 60.617H89.8713C89.8713 57.926 89.1123 56.27 86.1913 56.27C84.5813 56.27 81.9823 57.144 81.7753 58.961C81.7753 59.03 81.7293 59.053 81.6603 59.053C81.6143 59.053 81.5913 59.053 81.5683 58.984L80.9473 56.799C82.7413 56.017 84.6273 55.695 86.1223 55.695C90.3083 55.695 91.7113 57.512 91.7113 60.18Z",
    "M66.0941 53.763V59.812H69.7511C72.0051 59.812 74.8341 59.582 74.8341 56.615C74.8341 54.752 73.2701 53.763 69.7281 53.763H66.0941ZM64.1161 63.722V56.362C64.1161 54.752 64.0931 53.993 63.1731 53.556C62.9891 53.487 62.8971 53.441 62.8971 53.326C62.8971 53.28 63.0121 53.188 63.4031 53.188H68.3021C73.4541 53.188 77.2261 53.648 77.2261 56.661C77.2261 59.237 73.5691 60.065 72.3731 60.065V60.111C74.5581 60.318 78.6291 60.916 78.6291 63.952C78.6291 66.505 75.6161 67.862 73.6151 67.954C72.4881 68.023 71.3611 68.069 70.4411 68.069C70.0731 68.069 69.6591 68.046 69.1991 68.023C68.7391 68.023 68.2331 68 67.7271 68H64.4841C63.9091 68 63.4721 68.023 63.1731 68.023C62.8741 68.046 62.6901 68.069 62.5751 68.069C62.4371 68.069 62.4141 68.023 62.4141 67.977C62.4141 67.908 62.5751 67.839 62.9201 67.724C63.5181 67.517 64.1161 66.574 64.1161 63.722ZM66.0941 60.387V63.446C66.0941 66.666 66.1631 67.425 67.8191 67.425C68.5091 67.425 69.1991 67.494 69.8891 67.494C70.5331 67.494 71.1311 67.471 72.2351 67.402C74.5581 67.264 76.1681 66.252 76.1681 64.044C76.1681 60.387 71.8211 60.387 68.9461 60.387H66.0941Z"
  ].map((d) => `<path d="${d}"/>`).join("");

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

  function startTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (e) { /* private mode */ }
    return DEFAULT_THEME;
  }

  // 2) STYLES
  const follow = `:is(${FOLLOW.join(",")})`;
  const css = document.createElement("style");
  css.textContent = `
    html[data-theme="light"], html[data-theme="light"] ${follow} { ${light} }
    html[data-theme="dark"], html[data-theme="dark"] ${follow} { ${dark} }

    html[data-theme] :is(${FOLLOW_TEXT.join(",")}) { color: var(--_theme---text); }
    html[data-theme] .heading_service.outline { -webkit-text-stroke-color: var(--_theme---text); }
    html[data-theme] .hero_visual_scroll_line { background-color: var(--_theme---text); }
    html[data-theme] .wave path { stroke: var(--_theme---text); }
    html[data-theme="light"] #breathing-rings-3d canvas { filter: invert(1); } /* drawn in white */
    html[data-theme] :is(.nav_but, .cards_arrow, .hero_visual_scroll,
      .services_cta_circ_outer) { border-color: var(--_theme---text); }
    html[data-theme] .services_cta_circ_inner { background-color: var(--_theme---text); }
    html[data-theme="dark"] .services_cta_circ_inner path { stroke: var(--dark); }

    /* Yin-yang */
    .theme_button { cursor: pointer; outline: none; }
    .theme_white { fill: var(--_greyscale---white, #fff); }
    .theme_black { fill: var(--dark, #1a1a1a); }
    .theme_ring { fill: none; stroke: #ac9d74; pointer-events: none; }
    .theme_button:focus-visible .theme_ring { stroke: var(--_theme---text); stroke-width: 4; }
    .theme_spin { transform-origin: 50px 50px; transition: transform .8s cubic-bezier(.65, 0, .35, 1); }
    html[data-theme="dark"] .theme_spin { transform: rotate(180deg); }

    /* Logo: letters are dark on the white half and white on the dark half */
    .theme_logo svg { display: block; width: 100%; height: auto; overflow: visible; }
    .theme_logo { position: relative; z-index: 2; }
    .theme_logo.is-page {
      position: absolute; top: 12px; left: 50%; width: 130px; margin-left: -65px;
    }
    @media (max-width: 479px) { .theme_logo.is-page { width: 110px; margin-left: -55px; } }
    .theme_letters { pointer-events: none; fill: var(--_theme---text); }
    .theme_letters.on-light { fill: var(--dark, #1a1a1a); }
    .theme_letters.on-dark { fill: var(--_greyscale---white, #fff); }

    /* Small one */
    .theme_toggle {
      position: fixed; z-index: 7; left: 50%; margin-left: -24px; /* below the opened menu */
      width: 48px; height: 48px;
    }
    .theme_toggle svg { display: block; width: 100%; height: 100%; overflow: visible; }

    ::view-transition-old(root), ::view-transition-new(root) { animation-duration: .6s; }
    @media (prefers-reduced-motion: reduce) { .theme_spin { transition: none; } }
  `;
  document.head.appendChild(css);

  // 3) DRAW. Both halves are an S shape in a box of 100 x 100.
  const S_LIGHT = "M50 2 A48 48 0 0 0 50 98 A24 24 0 0 0 50 50 A24 24 0 0 1 50 2 Z";
  const S_DARK = "M50 2 A48 48 0 0 1 50 98 A24 24 0 0 0 50 50 A24 24 0 0 1 50 2 Z";
  // dot = distance from the center to each dot, size = radius of the dots
  const yinYang = (dot, size) => `
    <g class="theme_button" role="button" tabindex="0">
      <g class="theme_spin">
        <path class="theme_white" d="${S_LIGHT}"/>
        <path class="theme_black" d="${S_DARK}"/>
        <circle class="theme_black" cx="50" cy="${50 + dot}" r="${size}"/>
        <circle class="theme_white" cx="50" cy="${50 - dot}" r="${size}"/>
      </g>
      <circle class="theme_ring" cx="50" cy="50" r="48.5"/>
    </g>`;

  const toggle = document.createElement("div");
  toggle.className = "theme_toggle";
  toggle.innerHTML = `<svg viewBox="0 0 100 100">${yinYang(24, 7)}</svg>`;
  nav.appendChild(toggle);

  let logo = document.querySelector(".hero_logo");
  if (!logo) {
    logo = document.createElement("div");
    logo.classList.add("is-page");
    document.body.appendChild(logo);
  }
  logo.classList.add("theme_logo");
  const clip = (id, shape) => `<clipPath id="${id}"><path class="theme_spin" d="${shape}"/></clipPath>`;
  // Letters that are only visible on one half: move to the circle, cut, and move back
  const lettersOn = (half) => `
    <g transform="translate(28 0)"><g clip-path="url(#theme_clip_${half})">
      <g transform="translate(-28 0)" class="theme_letters on-${half}">${LETTERS}</g>
    </g></g>`;
  logo.innerHTML = `
    <svg viewBox="0 0 157 100" role="group" aria-label="Natural Balance">
      <defs>${clip("theme_clip_light", S_LIGHT)}${clip("theme_clip_dark", S_DARK)}</defs>
      <g transform="translate(28 0)">${yinYang(29, 5)}</g>
      <g class="theme_letters">${LETTERS}</g>
      ${lettersOn("light")}
      ${lettersOn("dark")}
    </svg>`;
  const logoSvg = logo.querySelector("svg");
  const buttons = [toggle, logo].map((el) => el.querySelector(".theme_button"));

  // 4) SWITCH
  function apply(theme) {
    root.dataset.theme = theme;
    const label = `Switch to ${theme === "light" ? "dark" : "light"} mode`;
    buttons.forEach((button) => button.setAttribute("aria-label", label));
    window.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
  }
  function flip() {
    const theme = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) { /* private mode */ }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !calm) document.startViewTransition(() => apply(theme));
    else apply(theme);
  }
  buttons.forEach((button) => {
    button.addEventListener("click", flip);
    button.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      flip();
    });
  });

  // 5) SMALL ONE: same height as the menu button. It appears together with that button,
  //    but stays away as long as the logo is in view.
  let logoInView = true;
  function place() {
    if (!menuButton) { toggle.style.top = "16px"; return; }
    const box = menuButton.getBoundingClientRect();
    toggle.style.top = `${Math.max(4, box.top + box.height / 2 - 24)}px`;
  }
  function showOrHide() {
    const opacity = logoInView ? "0" : menuButton ? getComputedStyle(menuButton).opacity : "1";
    toggle.style.opacity = opacity;
    toggle.style.visibility = opacity === "0" ? "hidden" : "visible";
    // Not clickable while the intro on Home still hides the logo
    logoSvg.style.visibility = getComputedStyle(logo).opacity === "0" ? "hidden" : "visible";
  }

  apply(startTheme());
  place();
  showOrHide();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  new IntersectionObserver((entries) => {
    logoInView = entries[entries.length - 1].isIntersecting;
    showOrHide();
  }).observe(logo);
  const watch = new MutationObserver(() => { showOrHide(); place(); });
  [logo, menuButton].filter(Boolean).forEach((el) => {
    watch.observe(el, { attributes: true, attributeFilter: ["style", "class"] });
  });
})();
