// ===== Disable scroll on load =====
document.body.classList.add("no-scroll");

function preventScroll(e) { e.preventDefault(); }
window.addEventListener("wheel", preventScroll, { passive: false });
window.addEventListener("touchmove", preventScroll, { passive: false });

console.log("[home.js] Script loaded");

// —————————————————————————————
// CONFIGURE YOUR INTRO DURATION
// (match your loader/page‐transition length)
// —————————————————————————————

// Ensure we only init once
let homeAnimationsStarted = false;

function startHomeAnimations() {
  if (homeAnimationsStarted) return;
  homeAnimationsStarted = true;
  console.log("[home.js] Starting home animations");
  initHomeAnimations();
}

// If your loader fires this when it’s done…
window.addEventListener("pageTransitionComplete", startHomeAnimations);

// *Optional* fallback if that never fires:
{
  // if introDurationMS exists, use it, otherwise fall back to 0
  const delayMS = Math.max(
    (typeof introDurationMS !== "undefined" ? introDurationMS : 0),
    2000
  );

  setTimeout(() => {
    if (!homeAnimationsStarted) {
      console.log(
        "[home.js] Fallback: pageTransitionComplete never fired, starting anyway"
      );
      startHomeAnimations();
    }
  }, delayMS);
}

function initHomeAnimations() {
  console.log("[home.js] initHomeAnimations started");

  // If user prefers reduced motion, just reveal and skip everything
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.classList.remove("no-scroll");
    return;
  }

  /////////////////////////
  //// BREATHING TIMER ////
  /////////////////////////
  function breathingTimer() {
    const inhaleExhaleText = document.querySelector(".counter_state_txt.inhale_exhale");
    const roundText = document.querySelector(".counter_txt_current");
    const progressBar = document.querySelector(".counter_progress_wrapper");
    if (!inhaleExhaleText || !roundText || !progressBar) {
      console.warn("[breathingTimer] Missing required elements");
      return gsap.timeline();
    }

    const rounds = 3;
    const breathDuration = 4;
    const getReadyDuration = 4;
    const tl = gsap.timeline();

    tl.set(inhaleExhaleText, { textContent: "get ready", opacity: 1 })
      .to(inhaleExhaleText, {
        opacity: 0,
        duration: 1,
        delay: getReadyDuration - 1
      })
      .set(progressBar, { "--p": "0%" });

    for (let i = 1; i <= rounds; i++) {
      tl.set(inhaleExhaleText, { textContent: "inhale", opacity: 1 })
        .to(progressBar, {
          "--p": "100%",
          duration: breathDuration,
          ease: "quad.inOut"
        })
        .to(inhaleExhaleText, {
          opacity: 0,
          duration: breathDuration,
          ease: "linear"
        }, "<");
      tl.set(inhaleExhaleText, { textContent: "exhale", opacity: 1 })
        .to(progressBar, {
          "--p": "0%",
          duration: breathDuration,
          ease: "quad.inOut"
        })
        .to(inhaleExhaleText, {
          opacity: 0,
          duration: breathDuration,
          ease: "linear"
        }, "<");
      if (i < rounds) {
        tl.call(() => {
          roundText.textContent = String(i + 1).padStart(2, "0");
        });
      }
    }

    tl.set(inhaleExhaleText, { textContent: "DONE", opacity: 1 });
    return tl;
  }

  const breathTL = breathingTimer();

  //////////////////////////
  //// 3D BREATHING RINGS //
  //////////////////////////
  (function () {
    const container = document.getElementById("breathing-rings-3d");
    if (!container) return;

    const scene = new THREE.Scene();
    const numRings = 5;
    const baseRadius = 1.0;
    const baseSpacing = 0.3;
    const spacingIncrement = 0.1;
    let radii = [],
      curR = baseRadius,
      gap = baseSpacing;
    for (let i = 0; i < numRings; i++) {
      radii.push(curR);
      gap += spacingIncrement;
      curR += gap;
    }
    const maxR = radii[radii.length - 1];

    const fovDeg = 45;
    const aspect = container.clientWidth / container.clientHeight;
    const vFOV = THREE.MathUtils.degToRad(fovDeg);
    const hFOV = 2 * Math.atan(Math.tan(vFOV / 2) * aspect);

    const scaleFactor = 1.2;
    const effR = maxR * scaleFactor;
    const distV = effR / Math.tan(vFOV / 2);
    const distH = effR / Math.tan(hFOV / 2);
    const cameraZ = Math.max(distV, distH);

    const camera = new THREE.PerspectiveCamera(fovDeg, aspect, 0.1, 1000);
    camera.position.set(0, 0, cameraZ);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const matBase = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0
    });
    const rings = radii.map(r => {
      const geo = new THREE.TorusGeometry(r, 0.005, 16, 100);
      const mesh = new THREE.Mesh(geo, matBase.clone());
      scene.add(mesh);
      return mesh;
    });

    const ringTL = gsap.timeline({ paused: true, repeat: -1, yoyo: true });
    rings.forEach(ring => {
      ringTL.to(ring.scale, {
        x: scaleFactor,
        y: scaleFactor,
        z: scaleFactor,
        duration: 4,
        ease: "power1.inOut"
      }, 0);
      ringTL.to(ring.material, {
        opacity: 0.2,
        duration: 4,
        ease: "power1.inOut"
      }, 0);
    });

    breathTL.call(() => ringTL.play(), null, 4);

    (function animate() {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    })();

    window.addEventListener("resize", () => {
      const w = container.clientWidth,
        h = container.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
  })();

  //////////////////////
  //// HOME INTRO //////
  //////////////////////
  if (typeof SplitText !== "undefined") {
    const heroSub = document.querySelector(".hero_txt_sub");
    const heroMainEls = document.querySelectorAll(".hero_txt_main");
    const heroSplines = document.querySelectorAll(".hero_spline_wrapper");
    const heroLogo = document.querySelector(".hero_logo");
    const navButton = document.querySelector(".nav_but");
    const waveMask = document.querySelector(".wave_mask");
    const ctaButton = document.querySelector(".cta");

    const subSplit = new SplitText(heroSub, { type: "words" });
    gsap.set(heroSub, { visibility: "visible" });
    gsap.set(subSplit.words, { visibility: "hidden", opacity: 0, y: 20 });

    const tl2 = gsap.timeline();
    const wordTimings = [0, 0.3, 0.5, 0.8, 1.0, 2];
    subSplit.words.forEach((w, i) => {
      tl2.to(w, {
        visibility: "visible",
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out"
      }, wordTimings[i]);
    });

    const lastStart = wordTimings[wordTimings.length - 1] || 0;
    const mainStart = lastStart + 0.5;
    heroMainEls.forEach((el, i) => {
      const ms = new SplitText(el, { type: "chars" });
      gsap.set(el, { visibility: "visible" });
      gsap.set(ms.chars, { visibility: "hidden", opacity: 0, y: 20 });
      tl2.to(ms.chars, {
        visibility: "visible",
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.04
      }, mainStart + i * 0.1);
    });

    if (heroSplines.length) {
      gsap.set(heroSplines, { yPercent: 50, opacity: 0 });
      tl2.to(heroSplines, {
        yPercent: 0,
        opacity: 1,
        duration: 2,
        ease: "circ.out",
        stagger: 0.1
      }, mainStart);
    }

    [{ el: heroLogo, delay: 0 }, { el: navButton, delay: 0.15 }, { el: waveMask, delay: 0.3 }]
    .forEach(({ el, delay }) => {
      if (!el) return;
      gsap.set(el, { opacity: 0 });
      tl2.to(el, {
        opacity: 1,
        duration: 1.5,
        ease: "circ.out"
      }, mainStart + delay);
    });

    if (ctaButton) {
      gsap.set(ctaButton, { opacity: 0, yPercent: 100 });
      tl2.to(ctaButton, {
        opacity: 1,
        yPercent: 0,
        duration: 1,
        ease: "power2.out"
      }, mainStart + 0.5);
    }

    console.log("[hero] Home intro animation triggered");
  } else {
    console.warn("SplitText not loaded.");
  }

  //////////////////////
  //// ABOUT SCROLL ////
  //////////////////////
  const aboutSection = document.querySelector(".about");
  if (!aboutSection) console.warn("[home.js] .about section not found");

  CustomEase.create("easeAboutIn", "M0,0 C0.303,0 0.474,0.532 1,1");
  CustomEase.create("easeAboutOut", "M0,0 C0.751,0.861 0.801,1 1,1");

  let autoScroll = false,
    scrollTimeout;

  function startAutoScroll() {
    if (autoScroll || !aboutSection) return;
    autoScroll = true;
    const bottom = aboutSection.getBoundingClientRect().bottom + window.scrollY - window
      .innerHeight / 2;
    const dist = Math.abs(window.scrollY - bottom);
    gsap.to(window, {
      scrollTo: { y: bottom, autoKill: false },
      duration: dist / 100,
      ease: "easeAboutOut",
      onComplete: () => autoScroll = false
    });
  }

  function pauseAutoScroll() {
    if (autoScroll) {
      gsap.killTweensOf(window);
      autoScroll = false;
    }
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      const trig = ScrollTrigger.getById("sectionAboutScrollTrigger");
      if (trig && trig.isActive && !autoScroll) startAutoScroll();
    }, 2000);
  }
  document.querySelector(".cta")?.addEventListener("click", () => {
    const top = aboutSection ? aboutSection.offsetTop : 0;
    gsap.to(window, {
      scrollTo: top,
      duration: 12,
      ease: "easeAboutIn",
      onComplete: startAutoScroll
    });
  });
  if (aboutSection) {
    ScrollTrigger.create({
      trigger: aboutSection,
      start: "top 50%",
      end: "bottom 50%",
      id: "sectionAboutScrollTrigger",
      onEnter: startAutoScroll,
      onLeave: () => gsap.killTweensOf(window),
      onLeaveBack: () => gsap.killTweensOf(window)
    });
    ScrollTrigger.create({
      trigger: aboutSection,
      start: "top bottom",
      once: true,
      onEnter: () => {
        document.body.classList.remove("no-scroll");
        window.removeEventListener("wheel", preventScroll);
        window.removeEventListener("touchmove", preventScroll);
      }
    });
  }
  window.addEventListener("wheel", pauseAutoScroll);
  window.addEventListener("touchmove", pauseAutoScroll);

  ///////////////////////
  //// ABOUT TXT ANI ////
  ///////////////////////
  function aboutText() {
    new SplitType(".about_txt", { types: "lines, words", tagName: "span" });
  }
  aboutText();
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) aboutText();
  });
  document.querySelectorAll(".about_txt .line").forEach(line => {
    gsap.timeline({
      scrollTrigger: { trigger: line, start: "top bottom", scrub: 1 }
    }).from(line, { yPercent: 300, ease: "circ.out", duration: 1 });
    gsap.timeline({
      scrollTrigger: { trigger: line, start: "top bottom", end: "top 50%", scrub: 1 }
    }).from(line.querySelectorAll(".word"), {
      opacity: 0.1,
      stagger: { amount: 0.5 },
      duration: 2
    });
  });

  ///////////////////////
  //// SERVICES BLUR ////
  ///////////////////////
  const blurOverlay = document.querySelector(".blur-overlay");
  const cardsContainer = document.querySelector(".services_cards_container");
  let blurRaf = false;

  function updateBlurOverlay() {
    if (blurOverlay && cardsContainer) {
      const r = cardsContainer.getBoundingClientRect();
      blurOverlay.style.top = `${r.top  + window.scrollY}px`;
      blurOverlay.style.left = `${r.left + window.scrollX}px`;
      blurOverlay.style.width = `${r.width}px`;
      blurOverlay.style.height = `${r.height}px`;
    }
    blurRaf = false;
  }

  function scheduleBlur() {
    if (!blurRaf) {
      blurRaf = true;
      requestAnimationFrame(updateBlurOverlay);
    }
  }
  if (blurOverlay && cardsContainer) {
    updateBlurOverlay();
    window.addEventListener("resize", scheduleBlur);
    window.addEventListener("scroll", scheduleBlur);
  }

  //////////////////////
  //// CONNECT FORM ////
  //////////////////////
  function quotesText() {
    new SplitType(".quote_txt, .quote_name", {
      types: "lines, words",
      tagName: "span"
    });
    if (typeof $ === "function") {
      $(".quote_txt .word, .quote_name .word")
        .wrap("<div class='line_mask'></div>");
    }
  }
  quotesText();
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) quotesText();
  });

  let currentIndex = 0;
  const quotes = document.querySelectorAll(".quote_wrapper");
  const numQuotes = quotes.length;
  quotes.forEach((q, i) => gsap.set(q, { autoAlpha: i === 0 ? 1 : 0 }));

  function animateQuote(dir) {
    const next = (currentIndex + dir + numQuotes) % numQuotes;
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
      onStart: () => gsap.set(nxt, { autoAlpha: 1 })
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
    let mh = 0;
    quotes.forEach(q => mh = Math.max(mh, q.offsetHeight));
    const ct = document.querySelector(".quotes_container");
    if (ct) ct.style.height = `${mh}px`;
  }
  setContainerHeight();
  window.addEventListener("resize", setContainerHeight);

}
