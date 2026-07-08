/* ============================================================
   Elegans Tel Çit — main.js
   Mobil menü · sticky header · lightbox · FAQ · form validasyonu
   Saf JavaScript, harici bağımlılık yok.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 1. Mobil Menü ---------- */
  var hamburger = document.querySelector(".hamburger");
  var nav = document.querySelector(".nav");
  var overlay = document.querySelector(".nav-overlay");

  function setMenu(open) {
    if (!nav) return;
    nav.classList.toggle("open", open);
    if (hamburger) {
      hamburger.classList.toggle("open", open);
      hamburger.setAttribute("aria-expanded", open ? "true" : "false");
    }
    if (overlay) overlay.classList.toggle("open", open);
    document.body.classList.toggle("nav-open", open);
  }

  if (hamburger && nav) {
    hamburger.addEventListener("click", function () {
      setMenu(!nav.classList.contains("open"));
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
  }
  if (overlay) overlay.addEventListener("click", function () { setMenu(false); });

  // Masaüstüne geçince menüyü sıfırla
  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (window.innerWidth > 992) setMenu(false);
    }, 150);
  });

  /* ---------- 2. Sticky Header Gölge ---------- */
  var header = document.querySelector(".header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 3. SSS Akordeon ---------- */
  document.querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var answer = item.querySelector(".faq-a");
      var isOpen = item.classList.toggle("open");
      answer.style.maxHeight = isOpen ? answer.scrollHeight + "px" : null;
    });
  });

  /* ---------- 4. Galeri Lightbox ---------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  var lightbox = document.querySelector(".lightbox");

  if (galleryItems.length && lightbox) {
    var lbBox = lightbox.querySelector(".lightbox__img");
    var btnClose = lightbox.querySelector(".lightbox__close");
    var btnPrev = lightbox.querySelector(".lightbox__prev");
    var btnNext = lightbox.querySelector(".lightbox__next");
    var current = 0;

    function renderLightbox(index) {
      current = (index + galleryItems.length) % galleryItems.length;
      var item = galleryItems[current];
      var img = item.querySelector("img");
      var label = item.getAttribute("data-label") || "Görsel";
      lbBox.innerHTML = "";
      if (img && img.getAttribute("src")) {
        var clone = document.createElement("img");
        clone.src = img.getAttribute("src");
        clone.alt = img.getAttribute("alt") || label;
        clone.onerror = function () { lbBox.textContent = label; };
        lbBox.appendChild(clone);
      } else {
        lbBox.textContent = label;
      }
    }
    function openLightbox(index) {
      renderLightbox(index);
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function closeLightbox() {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    }

    galleryItems.forEach(function (item, i) {
      item.addEventListener("click", function () { openLightbox(i); });
    });
    if (btnClose) btnClose.addEventListener("click", closeLightbox);
    if (btnPrev) btnPrev.addEventListener("click", function () { renderLightbox(current - 1); });
    if (btnNext) btnNext.addEventListener("click", function () { renderLightbox(current + 1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") renderLightbox(current - 1);
      else if (e.key === "ArrowRight") renderLightbox(current + 1);
    });
  }

  /* ---------- 5. Escape ile mobil menüyü kapat ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav && nav.classList.contains("open")) setMenu(false);
  });

  /* ---------- 6. İletişim Formu Validasyonu ---------- */
  var form = document.querySelector("#iletisim-form");
  if (form) {
    var successBox = document.querySelector(".form-success");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;

      form.querySelectorAll("[data-required]").forEach(function (field) {
        var group = field.closest(".form-group");
        var value = field.value.trim();
        var ok = value.length > 0;
        if (ok && field.type === "tel") {
          ok = value.replace(/[^0-9]/g, "").length >= 7;
        }
        group.classList.toggle("error", !ok);
        if (!ok) valid = false;
      });

      if (valid) {
        form.reset();
        if (successBox) {
          successBox.classList.add("show");
          successBox.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(function () { successBox.classList.remove("show"); }, 8000);
        }
      } else {
        var firstError = form.querySelector(".form-group.error");
        if (firstError) firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });

    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      field.addEventListener("input", function () {
        field.closest(".form-group").classList.remove("error");
      });
    });
  }

  /* ---------- 7. Footer Yılı ---------- */
  var yearEl = document.querySelector("#yil");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 7b. Hero Slider ---------- */
  (function heroSlider() {
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero__slide"));
    var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero__dot"));
    if (slides.length < 2) return;

    var index = 0;
    var timer = null;
    var DURATION = 5500;

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle("is-active", n === index); });
      dots.forEach(function (d, n) { d.classList.toggle("is-active", n === index); });
    }
    function next() { go(index + 1); }
    function prev() { go(index - 1); }

    function start() {
      stop();
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = setInterval(next, DURATION);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() { stop(); start(); }

    dots.forEach(function (d, n) {
      d.addEventListener("click", function () { go(n); restart(); });
    });
    var btnPrev = hero.querySelector(".hero__arrow--prev");
    var btnNext = hero.querySelector(".hero__arrow--next");
    if (btnPrev) btnPrev.addEventListener("click", function () { prev(); restart(); });
    if (btnNext) btnNext.addEventListener("click", function () { next(); restart(); });

    // Fareyle üzerine gelince durdur
    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);

    // Dokunmatik kaydırma
    var x0 = null;
    hero.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) { if (dx < 0) next(); else prev(); restart(); }
      x0 = null;
    }, { passive: true });

    // Sekme arka plandayken gereksiz dönmeyi durdur
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });

    start();
  })();

  /* ---------- 8. Scroll Reveal (aşağı indikçe yumuşak giriş) ----------
     Animasyon sınıfları yalnızca JS + IntersectionObserver destekliyse
     ve kullanıcı hareket azaltma istemiyorsa eklenir. Aksi halde içerik
     hiç dokunulmadan, tam görünür kalır (SEO / erişilebilirlik güvenli). */
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("IntersectionObserver" in window && !reduceMotion) {
    // Hangi ögeler nasıl belirsin: yön + satır içi kademeli gecikme (ms)
    var revealGroups = [
      { sel: ".section-head",     dir: "",              stagger: 0   },
      { sel: ".production__text", dir: "reveal--left",  stagger: 0   },
      { sel: ".production__media",dir: "reveal--right", stagger: 0   },
      { sel: ".card",         dir: "reveal--right", stagger: 90  },
      { sel: ".feature",      dir: "reveal--right", stagger: 80  },
      { sel: ".pill",         dir: "",              stagger: 55  },
      { sel: ".step",         dir: "",              stagger: 70  },
      { sel: ".chip",         dir: "",              stagger: 40  },
      { sel: ".bolge-col",    dir: "reveal--right", stagger: 120 },
      { sel: ".gallery-item", dir: "reveal--zoom",  stagger: 65  },
      { sel: ".review",       dir: "reveal--right", stagger: 90  },
      { sel: ".faq-item",     dir: "",              stagger: 50  },
      { sel: ".cta-band",     dir: "reveal--zoom",  stagger: 0   },
      { sel: ".stat-card",    dir: "",              stagger: 0   } // hero'da kendi animasyonu var
    ];

    var revealed = [];

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    var parentCounters = []; // [{ parent, count }] — gecikmeyi satır/grup bazında say

    function delayFor(el, stagger) {
      if (!stagger) return 0;
      var parent = el.parentNode;
      var rec = null;
      for (var i = 0; i < parentCounters.length; i++) {
        if (parentCounters[i].parent === parent) { rec = parentCounters[i]; break; }
      }
      if (!rec) { rec = { parent: parent, count: 0 }; parentCounters.push(rec); }
      var d = rec.count * stagger;
      rec.count++;
      return Math.min(d, 420); // gecikmeyi sınırla
    }

    revealGroups.forEach(function (g) {
      // Hero içindeki stat-card'lar hariç (kendi CSS animasyonları var)
      document.querySelectorAll(g.sel).forEach(function (el) {
        if (el.closest && el.closest(".hero")) return;
        el.classList.add("reveal");
        if (g.dir) el.classList.add(g.dir);
        var d = delayFor(el, g.stagger);
        if (d) el.style.setProperty("--reveal-delay", d + "ms");
        revealed.push(el);
        observer.observe(el);
      });
    });

    // Güvenlik ağı: IntersectionObserver herhangi bir nedenle tetiklenmezse
    // içerik görünmez kalmasın diye 3.5 sn sonra kalan öğeleri görünür yap.
    setTimeout(function () {
      revealed.forEach(function (el) {
        if (!el.classList.contains("is-visible")) el.classList.add("is-visible");
      });
    }, 3500);
  }

})();
