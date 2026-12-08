import { animate, hover, press } from "https://cdn.jsdelivr.net/npm/motion@12/+esm";

/* ==========================================================================
   WaliGenerasi — Smooth Scroll & Animasi
   Lenis + GSAP + ScrollTrigger
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Jika pengguna memilih mengurangi animasi, biarkan halaman tampil statis.
  // Jika GSAP/ScrollTrigger gagal dimuat, jangan sembunyikan elemen apa pun.
  if (reduceMotion) return;

  /* ----------------------------------------------------------------------
     MICRO-INTERACTIONS DENGAN MOTION (SPRING PHYSICS)
     ---------------------------------------------------------------------- */
  document.querySelectorAll(".btn").forEach(function (btn) {
    hover(btn, function () {
      animate(btn, { scale: 1.03 }, { type: "spring", stiffness: 400, damping: 22 });
      return function () {
        animate(btn, { scale: 1 }, { type: "spring", stiffness: 400, damping: 25 });
      };
    });

    press(btn, function () {
      animate(btn, { scale: 0.96 }, { type: "spring", stiffness: 500, damping: 25 });
      return function () {
        animate(btn, { scale: 1.03 }, { type: "spring", stiffness: 400, damping: 22 });
      };
    });
  });

  document.querySelectorAll(".program-card").forEach(function (card) {
    var pin = card.querySelector(".program-card__pin");
    if (!pin) return;

    hover(card, function () {
      animate(pin, { scale: 1.35 }, { type: "spring", stiffness: 450, damping: 18 });
      return function () {
        animate(pin, { scale: 1 }, { type: "spring", stiffness: 400, damping: 22 });
      };
    });
  });

  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ----------------------------------------------------------------------
     0. SEMBUNYIKAN ELEMEN SEBELUM ANIMASI DIBUAT (ANTI-FOUC)
     Semua target disetel tersembunyi lebih dulu, baru ScrollTrigger dibuat.
     Dengan begitu tidak ada elemen yang sempat terlihat lalu berkedip.
     ---------------------------------------------------------------------- */
  var heroItems = gsap.utils.toArray('.hero__title, .hero__desc, .hero .btn');

  if (heroItems.length) {
    gsap.set(heroItems, { autoAlpha: 0, y: 24 });
  }

  var revealSelector = [
    '.network-cta .section-title',
    '.network-cta .section-lead',
    '.network-cta .btn-row',
    '.about__header .section-title',
    '.about__story p',
    '.metric-item',
    '.programs-overview .section-head',
    '.location .section-title',
    '.location__address-card',
    '.location__info > .btn',
    '.location__frame',
    '.site-footer__main',
    '.site-footer__nav-grid'
  ].join(',');

  var revealElements = gsap.utils.toArray(revealSelector);

  if (revealElements.length) {
    gsap.set(revealElements, { autoAlpha: 0, y: 28 });
  }

  /* ----------------------------------------------------------------------
     1. SMOOTH SCROLLING (LENIS) + SINKRONISASI SCROLLTRIGGER
     ---------------------------------------------------------------------- */
  var lenis = null;

  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
  }

  /* ----------------------------------------------------------------------
     2. ANCHOR LINK → LENIS.SCROLLTO()
     ---------------------------------------------------------------------- */
  function getHeaderOffset() {
    var header = document.querySelector('.site-header');
    return header ? Math.round(header.getBoundingClientRect().height) + 28 : 0;
  }

  if (lenis) {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }

        var hash = link.getAttribute('href');
        var target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;

        // Biarkan browser menangani anchor yang tidak memiliki tujuan valid.
        if (hash !== '#' && !target) return;

        event.preventDefault();

        lenis.scrollTo(target || 0, {
          offset: target ? -getHeaderOffset() : 0,
          duration: 1.1
        });

        // Skip-link tetap memindahkan fokus keyboard ke konten utama.
        if (target && link.classList.contains('skip-link')) {
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }

        if (hash !== '#') {
          try {
            history.pushState(null, '', hash);
          } catch (error) {
            /* Abaikan bila riwayat URL tidak dapat diperbarui (mis. file://). */
          }
        }
      });
    });
  }

  /* ----------------------------------------------------------------------
     3. ENTRANCE ANIMATION — HERO
     ---------------------------------------------------------------------- */
  if (heroItems.length) {
    gsap.to(heroItems, {
      autoAlpha: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.14,
      ease: 'power2.out',
      clearProps: 'transform,opacity,visibility'
    });
  }

  /* ----------------------------------------------------------------------
     4. SCROLL REVEAL — JUDUL SECTION, KARTU, & FOOTER
     gsap.to() dipakai (bukan gsap.from()) agar nilai awal tidak dihitung
     ulang saat trigger aktif, sehingga tidak menimbulkan flash.
     ---------------------------------------------------------------------- */
  revealElements.forEach(function (el) {
    gsap.to(el, {
      autoAlpha: 1,
      y: 0,
      duration: 0.75,
      ease: 'power2.out',
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: {
        trigger: el,
        start: 'top 92%',
        once: true
      }
    });
  });

  /* ----------------------------------------------------------------------
     5. REFRESH SETELAH HALAMAN & FONT SELESAI DIMUAT
     ---------------------------------------------------------------------- */
  var heroImg = document.querySelector(".hero__image");
  if (heroImg) {
    gsap.fromTo(heroImg,
      { scale: 1.22, yPercent: -8 },
      {
        scale: 1.22,
        yPercent: 24,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.4
        }
      }
    );
  }

  var heroContent = document.querySelector(".hero__content");
  if (heroContent) {
    gsap.fromTo(heroContent,
      { y: 0, opacity: 1 },
      {
        y: -55,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.4
        }
      }
    );
  }

  /* ----------------------------------------------------------------------
     4C. FULL-SCREEN PINNED SHOWCASE — RINCIAN PROGRAM (DESKTOP & MOBILE)
     ---------------------------------------------------------------------- */
  var mmDetail = gsap.matchMedia();

  // DESKTOP: 1 section terkunci 100dvh, gambar meluncur horizontal kiri/kanan + teks muncul di samping
  mmDetail.add("(min-width: 769px)", function () {
    var detailSection = document.querySelector(".programs-detail");
    var rows = gsap.utils.toArray(".programs-detail .detail-row");
    if (!detailSection || !rows.length) return;

    rows.forEach(function (row, idx) {
      var media = row.querySelector(".detail-row__media");
      var content = row.querySelector(".detail-row__content");
      var isEven = idx % 2 === 1;

      if (idx === 0) {
        row.classList.add("is-active");
        gsap.set(row, { autoAlpha: 1 });
        gsap.set(media, { xPercent: 0, autoAlpha: 1, scale: 1 });
        gsap.set(content, { x: 0, autoAlpha: 1 });
      } else {
        gsap.set(row, { autoAlpha: 0 });
        gsap.set(media, { xPercent: isEven ? -45 : 45, autoAlpha: 0, scale: 0.94 });
        gsap.set(content, { x: isEven ? 36 : -36, autoAlpha: 0 });
      }
    });

    var masterTl = gsap.timeline({
      scrollTrigger: {
        trigger: detailSection,
        start: "top top",
        end: function () { return "+=" + (rows.length * 105) + "%"; },
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        onUpdate: function (self) {
          var activeIdx = Math.min(rows.length - 1, Math.floor(self.progress * rows.length));
          rows.forEach(function (r, i) {
            r.classList.toggle("is-active", i === activeIdx);
          });
        }
      }
    });

    rows.forEach(function (row, idx) {
      if (idx === 0) {
        masterTl.to({}, { duration: 0.5 });
        return;
      }

      var prevRow = rows[idx - 1];
      var prevMedia = prevRow.querySelector(".detail-row__media");
      var prevContent = prevRow.querySelector(".detail-row__content");
      var prevEven = (idx - 1) % 2 === 1;

      var currMedia = row.querySelector(".detail-row__media");
      var currContent = row.querySelector(".detail-row__content");
      var currEven = idx % 2 === 1;

      var stepLabel = "unit-" + idx;
      masterTl.addLabel(stepLabel);

      // Keluar: gambar slide ke samping berlawanan & teks memudar
      masterTl.to(prevMedia, {
        xPercent: prevEven ? 45 : -45,
        autoAlpha: 0,
        scale: 0.94,
        duration: 0.55,
        ease: "power2.inOut"
      }, stepLabel);

      masterTl.to(prevContent, {
        x: prevEven ? -30 : 30,
        autoAlpha: 0,
        duration: 0.45,
        ease: "power2.in"
      }, stepLabel);

      masterTl.set(prevRow, { autoAlpha: 0 });
      masterTl.set(row, { autoAlpha: 1 }, stepLabel + "+=0.25");

      // Masuk: gambar meluncur horizontal dari samping & teks muncul di sampingnya
      masterTl.fromTo(currMedia,
        { xPercent: currEven ? -50 : 50, autoAlpha: 0, scale: 0.94 },
        { xPercent: 0, autoAlpha: 1, scale: 1, duration: 0.65, ease: "power3.out" },
        stepLabel + "+=0.25"
      );

      masterTl.fromTo(currContent,
        { x: currEven ? 40 : -40, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" },
        stepLabel + "+=0.4"
      );

      // Jeda baca sebelum lanjut ke unit berikutnya
      masterTl.to({}, { duration: 0.55 });
    });
  });

  // MOBILE: 1 unit per layar, foto tampil besar dulu lalu scale-in mengecil & teks muncul di bawah
  mmDetail.add("(max-width: 768px)", function () {
    var rows = gsap.utils.toArray(".programs-detail .detail-row");

    rows.forEach(function (row) {
      var media = row.querySelector(".detail-row__media");
      var content = row.querySelector(".detail-row__content");
      if (!media || !content) return;

      gsap.set(media, { scale: 1.14, y: 28 });
      gsap.set(content, { autoAlpha: 0, y: 28 });

      var mobileTl = gsap.timeline({
        scrollTrigger: {
          trigger: row,
          start: "top top",
          end: "+=95%",
          pin: true,
          scrub: 0.5,
          anticipatePin: 1
        }
      });

      mobileTl
        .to(media, {
          scale: 1,
          y: 0,
          duration: 0.55,
          ease: "power2.out"
        }, 0)
        .to(content, {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          ease: "power2.out"
        }, 0.25)
        .to({}, { duration: 0.25 });
    });
  });

  window.addEventListener('load', function () {
    ScrollTrigger.refresh();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      ScrollTrigger.refresh();
    });
  }
})();
