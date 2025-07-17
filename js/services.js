// services.js
// ————————————————————————————————
// Wait for WebFonts (if available), then init everything once
;
(document.fonts && document.fonts.ready ?
  document.fonts.ready :
  Promise.resolve()
).then(() => {
    console.log("[services.js] 🔤 fonts loaded — initializing animations");

    //////////////////////
    //// HERO SHRINK ////
    //////////////////////
    const heroService = document.querySelector(".hero.service");
    const heroVisual = document.querySelector(".hero_visual");
    const heroVisualScroll = document.querySelector(".hero_visual_scroll_wrapper");
    if (heroService && heroVisual && heroVisualScroll) {
      gsap.to(heroService, {
        scale: 0.8,
        opacity: 0,
        ease: "power2.in",
        scrollTrigger: {
          trigger: heroVisual,
          start: "top bottom",
          end: "top top",
          scrub: true
        }
      });
    } else {
      console.warn(
        "[services.js] .hero.service or .hero_visual not found — skipping hero shrink"
      );
    }

    /////////////////////////////////////////////////
    //// HERO VISUAL WORD-BY-WORD + OVERLAY FADE ////
    /////////////////////////////////////////////////

    const allContainers = Array.from(document.querySelectorAll(".hero_visual_scroll_container"));
    const visibleContainers = allContainers.filter(c => {
      const s = getComputedStyle(c);
      return s.display !== "none" && s.visibility !== "hidden" && c.clientWidth > 0 && c
        .clientHeight > 0;
    });
    console.log(
      `[services.js] found ${allContainers.length} containers, ` +
      `${visibleContainers.length} visible — animating those`
    );

    visibleContainers.forEach((container, idx) => {
      // 1) find the one .hero_visual_img inside this container that is actually visible
      const imgs = Array.from(container.querySelectorAll(".hero_visual_img"));
      const visibleImg = imgs.find(img =>
        img.offsetParent !== null &&
        getComputedStyle(img).display !== "none"
      );
      if (!visibleImg) {
        console.warn(
          `[services.js] container #${idx} no visible .hero_visual_img — skipping`);
        return;
      }

      const heroTxt = visibleImg.querySelector(".hero_visual_txt");
      const overlay = visibleImg.querySelector(".hero_visual_overlay");
      if (!heroTxt || !overlay) {
        console.warn(`[services.js] container #${idx} missing heroTxt or overlay`);
        return;
      }
      console.log(`[services.js] ▶️ setting up visual container #${idx}`);

      // a) split into words
      const split = new SplitText(heroTxt, {
        type: "words",
        wordsClass: "word"
      });
      console.log(`   → split.words count: ${split.words.length}`);

      // b) wrap each word in a fixed-width mask
      split.words.forEach(word => {
        const mask = document.createElement("div");
        mask.className = "line"; // CSS: overflow:hidden; display:inline-block
        mask.style.display = "inline-block";
        mask.style.overflow = "hidden";
        word.parentNode.insertBefore(mask, word);
        mask.appendChild(word);

        // lock mask width to each word’s natural width
        const w = word.getBoundingClientRect().width;
        mask.style.width = `${w}px`;
      });

      // c) initial states
      gsap.set(split.words, { yPercent: 110 });
      gsap.set(overlay, { opacity: 0 });

      // d) one scrubbed timeline for both words + overlay
      gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top 30%",
            end: "bottom bottom",
            scrub: true
          }
        })
        .to(split.words, {
          yPercent: 0,
          ease: "power2.out",
          stagger: 0.1
        }, 0)
        .to(overlay, {
          opacity: 0.5,
          ease: "none"
        }, 0);

      console.log(`[services.js] ✅ word+overlay timeline for container #${idx}`);
    });

    //////////////////////////////////
    //// CONCEPT TEXT LINE BY LINE ////
    //////////////////////////////////
    // On mobile (≤768px) we disable to avoid jank
    function isMobile() {
      return window.innerWidth <= 768;
    }

    // Store references so we can revert when toggling
    let _conceptSplits = [];

    function initConceptTextAnimations() {
      // If mobile, tear down and exit early
      if (isMobile()) {
        // revert any existing splits
        _conceptSplits.forEach(s => s.revert());
        _conceptSplits = [];
        // kill any triggers
        ScrollTrigger.getAll().forEach(st => {
          if (st.vars.trigger && st.vars.trigger.matches(".service_section_txt")) {
            st.kill();
          }
        });
        console.log("[services.js] Concept text disabled on mobile");
        return;
      }

      // 1) revert old SplitText
      _conceptSplits.forEach(s => s.revert());
      _conceptSplits = [];

      // 2) kill old ScrollTriggers
      ScrollTrigger.getAll().forEach(st => {
        if (st.vars.trigger && st.vars.trigger.matches(".service_section_txt")) {
          st.kill();
        }
      });

      // 3) re-split & animate
      document.querySelectorAll(".service_section_txt").forEach((el, i) => {
        if (el.offsetParent === null) return;
        const split = new SplitText(el, { type: "lines", linesClass: "line" });
        _conceptSplits.push(split);

        gsap.from(split.lines, {
          yPercent: 100,
          opacity: 0,
          duration: 1,
          ease: "power2.out",
          stagger: 0.1,
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            toggleActions: "play none none none"
          }
        });
      });

      // 4) refresh
      ScrollTrigger.refresh();
      console.log("[services.js] 🔄 Concept text built & ScrollTrigger refreshed");
    }

    // initial call
    initConceptTextAnimations();

    // listen for resize changes
    let _conceptResizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(_conceptResizeTimer);
      _conceptResizeTimer = setTimeout(initConceptTextAnimations, 250);
    });

  })
  .catch(err => {
    console.error("[services.js] error initializing animations", err);
  });
