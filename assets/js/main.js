/* Il Cammino — script del sito: configurazione YouTube, navigazione, galleria, lightbox. */
(function () {
  "use strict";

  var CFG = window.CAMMINO_CONFIG || { siteUrl: "", youtube: {} };
  var YT = CFG.youtube || {};
  var YT_BASE = "https://www.youtube.com/watch?v=";

  function ytUrl(id, t) {
    if (!id) return "";
    return YT_BASE + encodeURIComponent(id) + (t != null ? "&t=" + t + "s" : "");
  }

  /* ---------- link YouTube (trailer, film, cronologico) ---------- */
  var trailerId = YT.trailer || "";
  var filmId = YT.film || "";
  var cronId = YT.cronologico || "";

  document.querySelectorAll(".yt-link").forEach(function (a) {
    var u = ytUrl(trailerId);
    if (u) { a.href = u; a.hidden = false; } else { a.hidden = true; }
  });

  document.querySelectorAll(".btn-yt").forEach(function (a) {
    var key = a.getAttribute("data-yt");
    var id = YT[key] || "";
    var u = ytUrl(id);
    var soon = document.querySelector('[data-soon="' + key + '"]');
    if (u) {
      a.href = u; a.hidden = false;
      if (soon) soon.hidden = true;
    } else {
      a.hidden = true;
      if (soon) soon.hidden = false;
    }
  });

  /* miniature delle card film: se il video non c'è, restano decorative */
  document.querySelectorAll(".film-thumb").forEach(function (a) {
    var key = a.getAttribute("data-yt");
    var u = ytUrl(YT[key] || "");
    if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener"; }
    else { a.removeAttribute("href"); a.style.cursor = "default"; }
  });

  /* ---------- capitoli: link a YouTube col minuto esatto ---------- */
  document.querySelectorAll("a.cap").forEach(function (a) {
    var t = parseInt(a.getAttribute("data-t"), 10) || 0;
    var u = ytUrl(filmId, t);
    if (u) {
      a.href = u; a.target = "_blank"; a.rel = "noopener";
      a.classList.add("is-link");
      a.setAttribute("aria-label", "Guarda il capitolo su YouTube: " + a.querySelector(".cap-k").textContent.trim());
    }
  });

  /* ---------- indirizzo del sito (QR) ---------- */
  var host = "";
  try { host = new URL(CFG.siteUrl).host.replace(/^www\./, ""); } catch (e) { host = CFG.siteUrl || ""; }
  document.querySelectorAll("[data-site-url]").forEach(function (el) {
    if (host) el.textContent = host;
  });

  /* ---------- barra di navigazione ---------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add("scrolled"); else nav.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- comparsa morbida delle sezioni ---------- */
  var reveal = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- galleria: lightbox ---------- */
  var photos = Array.prototype.slice.call(document.querySelectorAll(".photo"));
  var lb = document.getElementById("lightbox");
  if (lb && photos.length) {
    var lbImg = document.getElementById("lb-img");
    var lbText = document.getElementById("lb-text");
    var lbCount = document.getElementById("lb-count");
    var btnClose = document.getElementById("lb-close");
    var btnPrev = document.getElementById("lb-prev");
    var btnNext = document.getElementById("lb-next");
    var current = 0;
    var lastFocus = null;
    var touchX = null;

    function show(i) {
      var n = photos.length;
      current = (i + n) % n;
      var btn = photos[current];
      var img = btn.querySelector("img");
      var cap = btn.closest("figure").querySelector("figcaption").textContent.trim();
      lbImg.src = img.getAttribute("data-full") || img.src;
      lbImg.alt = img.alt;
      lbText.textContent = cap.replace(/^\d+\s*/, "");
      lbCount.textContent = (current + 1) + " / " + n;
      /* prefetch vicini */
      [current + 1, current - 1].forEach(function (j) {
        var nb = photos[(j + n) % n].querySelector("img");
        var pre = new Image(); pre.src = nb.getAttribute("data-full") || nb.src;
      });
    }

    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      lb.hidden = false;
      document.body.classList.add("lb-open");
      btnClose.focus();
    }

    function close() {
      lb.hidden = true;
      document.body.classList.remove("lb-open");
      lbImg.src = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    photos.forEach(function (btn, i) {
      btn.addEventListener("click", function () { open(i); });
    });
    btnClose.addEventListener("click", close);
    btnPrev.addEventListener("click", function () { show(current - 1); });
    btnNext.addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-stage")) close(); });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1); }
      else if (e.key === "Tab") {
        /* focus dentro la lightbox */
        var f = [btnClose, btnPrev, btnNext];
        var idx = f.indexOf(document.activeElement);
        e.preventDefault();
        var next = e.shiftKey ? (idx <= 0 ? f.length - 1 : idx - 1) : (idx === -1 || idx === f.length - 1 ? 0 : idx + 1);
        f[next].focus();
      }
    });

    lb.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 45) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
})();
