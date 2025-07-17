// core.js

// 1) Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, CustomEase, SplitText);

console.log("[core.js] ▶️ Script start");

///////////////////
// CUSTOM CURSOR //
///////////////////

// 1) Auto-add .link-hover-std to **all** <a> elements
function initLinkHoverStd() {
  // apply to every link on the page
  document.querySelectorAll('a').forEach(el => el.classList.add('link-hover-std'));

  if (typeof gsap === 'undefined') {
    console.warn('GSAP not found—hover animation skipped');
    return;
  }

  // grab your custom cursor
  const getCursor = () => document.querySelector('.cursor-out');

  // delegated hover-in
  document.addEventListener('mouseover', e => {
    if (!e.target.closest('.link-hover-std')) return;
    const cursor = getCursor();
    if (cursor) {
      gsap.to(cursor, { width: 64, height: 64, duration: 0.3, ease: 'power2.out' });
    }
  });

  // delegated hover-out
  document.addEventListener('mouseout', e => {
    if (!e.target.closest('.link-hover-std')) return;
    const cursor = getCursor();
    if (cursor) {
      gsap.to(cursor, { width: 24, height: 24, duration: 0.3, ease: 'power2.out' });
    }
  });
}

// run immediately (Slater will inject it at the right time)
initLinkHoverStd();

// ===== custom cursor follow =====
;
(function () {
  const cursorIn = document.querySelector('.cursor-in');
  const cursorOut = document.querySelector('.cursor-out');
  if (!cursorIn || !cursorOut) return;

  // reparent to body so they're never clipped
  //document.body.appendChild(cursorIn);
  //document.body.appendChild(cursorOut);

  let mouseX = 0,
    mouseY = 0;
  let outX = 0,
    outY = 0;
  const lag = 0.2; // smaller = tighter following

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    // position the inner dot instantly:
    cursorIn.style.left = `${mouseX}px`;
    cursorIn.style.top = `${mouseY}px`;
  });

  function animate() {
    // ease the outer circle toward the pointer
    outX += (mouseX - outX) * lag;
    outY += (mouseY - outY) * lag;
    cursorOut.style.left = `${outX}px`;
    cursorOut.style.top = `${outY}px`;
    requestAnimationFrame(animate);
  }
  animate();
})();

//////////////////
// DATA ATT ANI //
//////////////////

// 2) Prevent flicker on ALL [data-prevent-flicker='true']
const flickerEls = document.querySelectorAll("[data-prevent-flicker='true']");
console.log(`[core.js] Found ${flickerEls.length} flicker elements`);
flickerEls.forEach(el => {
  el.style.setProperty("visibility", "hidden", "important");
});

// stash for later scroll-reveal
const scrollRevealItems = [];

// 3) fonts → prime loader quote + collect other reveals
;
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve())
.then(() => {
    // 3a) Immediate loader-quote reveal
    const loaderEl = document.querySelector(".loader_quote[data-word-reveal='true']");
    if (loaderEl) {
      console.log("[core.js] ▶️ Priming loader_quote reveal");
      loaderEl.style.setProperty("visibility", "visible", "important");

      // keep words intact
      const wordSplit = new SplitText(loaderEl, { type: "words", wordsClass: "word" });
      wordSplit.words.forEach(w => {
        const wrap = document.createElement("div");
        wrap.style.display = "inline-block";
        wrap.style.overflow = "hidden";
        w.parentNode.insertBefore(wrap, w);
        wrap.appendChild(w);
      });

      // split into chars & animate immediately
      const charSplit = new SplitText(loaderEl, { type: "chars", charsClass: "char" });
      gsap.from(charSplit.chars, {
        yPercent: 110,
        opacity: 0,
        duration: 1,
        ease: "power2.out",
        stagger: { amount: 0.35 }
      });
    }

    // 3b) Prime all other [data-word-reveal]
    document
      .querySelectorAll("[data-word-reveal='true']:not(.loader_quote)")
      .forEach(el => {
        el.style.removeProperty("visibility");
        el.style.setProperty("visibility", "hidden", "important");

        const split = SplitText.create(el, {
          type: "words, chars",
          mask: "words",
          wordsClass: "word",
          charsClass: "char"
        });
        gsap.set(split.chars, { yPercent: 110 });
        scrollRevealItems.push({ text: el, chars: split.chars });
      });

    console.log(`[core.js] Primed scrollRevealItems: ${scrollRevealItems.length}`);
  })
  .catch(err => {
    console.error("core.js → error priming reveals:", err);
  });

// 4) Build & fire scroll-reveals only after loader
function initScrollReveals() {
  console.log("[core.js] ▶️ initScrollReveals, items:", scrollRevealItems.length);
  scrollRevealItems.forEach(({ text, chars }) => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: text,
        start: "top bottom",
        end: "top 80%",
        toggleActions: "play none none none"
      }
    });
    tl.call(() => text.style.setProperty("visibility", "visible", "important"));
    tl.to(chars, {
      yPercent: 0,
      duration: 1.2,
      ease: "power2.out",
      stagger: { amount: 0.35 }
    });
  });

  ScrollTrigger.refresh();
}

// 7) Transition settings (used below & for fallback delay)
const introDurationMS = 5000; // <-- match this to your loader “in” length

// fire on your custom event…
window.addEventListener("pageTransitionComplete", () => {
  console.log("[core.js] 🔔 caught pageTransitionComplete");
  initScrollReveals();
});

// …or fallback after the loader has had time to finish
setTimeout(() => {
  console.log("[core.js] ⏱ fallback initScrollReveals");
  initScrollReveals();
}, introDurationMS);

// ──────────────────────────────────
// 5) Connect-Form Quotes (SplitType)
// ──────────────────────────────────
function quotesText() {
  if (typeof SplitType === "undefined") return;
  new SplitType(".quote_txt, .quote_name", {
    types: "lines, words",
    tagName: "span"
  });
  if (typeof $ === "function") {
    $(".quote_txt .word, .quote_name .word").wrap("<div class='line_mask'></div>");
  }
}
if (document.querySelector(".quote_txt")) quotesText();
window.addEventListener("resize", () => {
  if (window.innerWidth > 768) quotesText();
});

// ──────────────────────────────────
// 6) Quotes Carousel
// ──────────────────────────────────
const quotes = Array.from(document.querySelectorAll(".quote_wrapper"));
let currentIndex = 0;
quotes.forEach((q, i) => gsap.set(q, { autoAlpha: i === 0 ? 1 : 0 }));

function animateQuote(dir) {
  const n = quotes.length;
  if (!n) return;
  const next = (currentIndex + dir + n) % n;
  const cur = quotes[currentIndex],
    nxt = quotes[next];
  gsap.to(cur.querySelectorAll(".quote_txt .word"), {
    yPercent: -110,
    stagger: 0.025,
    duration: 0.5,
    ease: "power2.out"
  });
  gsap.to(cur.querySelectorAll(".quote_name .word"), {
    yPercent: -110,
    stagger: 0.025,
    duration: 0.5,
    ease: "power2.out",
    onComplete: () => gsap.set(cur, { autoAlpha: 0 })
  });
  gsap.fromTo(nxt.querySelectorAll(".quote_txt .word"), { yPercent: 110 }, {
    yPercent: 0,
    stagger: 0.025,
    duration: 0.5,
    ease: "power2.out",
    onStart: () => gsap.set(
      nxt, { autoAlpha: 1 })
  });
  gsap.fromTo(nxt.querySelectorAll(".quote_name .word"), { yPercent: 110 }, {
    yPercent: 0,
    stagger: 0.025,
    duration: 0.5,
    ease: "power2.out",
    delay: 0.5
  });
  currentIndex = next;
}
document.querySelector(".next-arrow")?.addEventListener("click", () => animateQuote(1));
document.querySelector(".prev-arrow")?.addEventListener("click", () => animateQuote(-1));

function setContainerHeight() {
  const ct = document.querySelector(".quotes_container");
  if (!ct) return;
  let mh = 0;
  quotes.forEach(q => mh = Math.max(mh, q.offsetHeight));
  ct.style.height = `${mh}px`;
}
setContainerHeight();
window.addEventListener("resize", setContainerHeight);
document.querySelector(".cta_form.open-form")?.addEventListener("click", () => setTimeout(
  setContainerHeight, 50));

// ──────────────────────────────────
// 8) Navigation Animation
// ──────────────────────────────────
function naviText() {
  if (typeof SplitType === "undefined") return;
  new SplitType(".nav_item_txt", { types: "words, chars", tagName: "span" });
  if (typeof $ === "function") $(".nav_item_txt .word").wrap("<div class='line_mask'></div>");
}
naviText();
window.addEventListener("resize", () => { if (window.innerWidth > 768) naviText(); });
document.querySelector(".nav_but")?.addEventListener("click", () => {
  gsap.set(".nav_item_txt .char", { y: "110%" });
  gsap.delayedCall(1, () => gsap.timeline().to(".nav_item_txt .char", {
    y: "0%",
    ease: "circ.out",
    duration: 0.3,
    stagger: 0.01
  }));
});
document.querySelector(".nav_close")?.addEventListener("click", () => {
  gsap.set(".nav_item_txt .char", { y: "110%" });
});

// ──────────────────────────────────
// 9) Page Loader & Transition
// ──────────────────────────────────
const quotesLoader = [
  "Breath is the bridge which connects life to consciousness.",
  "In stillness, the whole universe surrenders.",
  "Yoga is the journey of the self.",
  "Inhale the future, exhale the past.",
  "Balance is not something you find, it’s something you create.",
  "The breath is the finest gift of nature.",
  "Peace comes from within. Do not seek it without.",
  "Wherever you are, be there totally.",
  "The body benefits from movement, and the mind benefits from stillness.",
  "Your breath is a constant companion."
];
(function () {
  const idx = Math.floor(Math.random() * quotesLoader.length),
    el = document.querySelector(".loader_quote");
  if (el) el.textContent = quotesLoader[idx];
})();
const exitDurationMS = 1000,
  excludedClass = "no-transition",
  triggerBtn = document.querySelector(".transition_trigger");

function showTransition() {
  document.querySelector(".transition")?.classList.remove("hidden");
  document.body.classList.add("no-scroll-transition");
  setTimeout(() => {
    document.body.classList.remove("no-scroll-transition");
    document.querySelector(".transition")?.classList.add("hidden");
    window.dispatchEvent(new Event("pageTransitionComplete"));
  }, introDurationMS);
}
if (triggerBtn) {
  Webflow.push(() => {
    showTransition();
    triggerBtn.click();
  });
} else {
  console.warn("core.js ▶️ No .transition_trigger found");
}
document.querySelectorAll("a").forEach(a => {
  a.addEventListener("click", e => {
    const href = a.getAttribute("href") || "";
    if (
      a.hostname === window.location.hostname &&
      !href.startsWith("#") &&
      !a.classList.contains(excludedClass) &&
      a.target !== "_blank" &&
      triggerBtn
    ) {
      e.preventDefault();
      showTransition();
      triggerBtn.click();
      setTimeout(() => window.location.href = href, exitDurationMS);
    }
  });
});
window.addEventListener("pageshow", ev => {
  if (ev.persisted) window.location.reload();
});

console.log("[core.js] ✅ Script loaded");
