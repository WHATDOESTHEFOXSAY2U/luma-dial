// Luma Dial site — scroll reveals plus the movement demo.
// Each demo dial shows a seconds hand driven by the app's exact quantization.
(function () {
  "use strict";

  // reveal styles are scoped to html.js so content is visible without JS
  document.documentElement.classList.add("js");

  // nav elevation: the glass bar casts a shadow once content slides under it
  var nav = document.querySelector(".nav");
  if (nav) {
    var elevate = function () {
      nav.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", elevate, { passive: true });
    elevate();
  }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // footer year
  document.querySelectorAll("#year").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // smooth-scroll in-page nav clicks (CSS scroll-behavior would also
  // animate on-load anchor jumps, crawling the page on shared #links)
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth" });
      history.pushState(null, "", a.getAttribute("href"));
    });
  });

  // FAQ: close siblings when one opens
  var faqs = document.querySelectorAll(".faq details");
  faqs.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      faqs.forEach(function (other) { if (other !== d) other.open = false; });
    });
  });

  // scroll reveals — stagger siblings inside [data-stagger] containers
  var revealEls = document.querySelectorAll("[data-reveal]");
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    var children = group.querySelectorAll("[data-reveal]");
    children.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i * 90, 450) + "ms";
    });
  });
  if ("IntersectionObserver" in window && !reduced.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  // movement demo dials (200px face: ticks pivot about its 100px center)
  var dials = document.querySelectorAll(".demo-dial");
  var traces = document.querySelectorAll(".demo-trace");
  if (!dials.length) return;

  dials.forEach(function (dial) {
    for (var i = 0; i < 4; i++) {
      var tick = document.createElement("span");
      tick.className = "tick";
      tick.style.transformOrigin = "50% 96px";
      tick.style.top = "4px";
      tick.style.transform = "translateX(-50%) rotate(" + i * 90 + "deg)";
      dial.appendChild(tick);
    }
    var hand = document.createElement("span");
    hand.className = "hand";
    dial.appendChild(hand);
    var pivot = document.createElement("span");
    pivot.className = "pivot";
    dial.appendChild(pivot);
  });

  // magnified trace: the needle crosses the strip once every 5 seconds,
  // so the three quantizations become visibly different at reading size
  traces.forEach(function (trace) {
    var needle = document.createElement("span");
    needle.className = "needle";
    trace.appendChild(needle);
  });

  // the app's Movement.displayedSeconds(), verbatim
  var quantize = {
    quartz: function (s) { return Math.floor(s); },
    mechanical: function (s) { return Math.floor(s * 8) / 8; },
    digital: function (s) { return s; }
  };

  function setAngles(seconds) {
    dials.forEach(function (dial) {
      var mode = dial.getAttribute("data-movement");
      var s = quantize[mode] ? quantize[mode](seconds) : seconds;
      dial.querySelector(".hand").style.transform = "rotate(" + s * 6 + "deg)";
    });
    traces.forEach(function (trace) {
      var mode = trace.getAttribute("data-movement");
      var s = quantize[mode] ? quantize[mode](seconds) : seconds;
      trace.querySelector(".needle").style.left = ((s % 5) / 5) * 100 + "%";
    });
  }

  if (reduced.matches) {
    // rest at the renderer's canonical 10:09:36 pose
    setAngles(36);
    return;
  }

  function frame() {
    var now = new Date();
    var s = now.getSeconds() + now.getMilliseconds() / 1000;
    setAngles(s);
    requestAnimationFrame(frame);
  }
  // paint the current pose immediately — rAF only fires once the tab is
  // visible, and the first frame shouldn't wait for it either
  var now0 = new Date();
  setAngles(now0.getSeconds() + now0.getMilliseconds() / 1000);
  requestAnimationFrame(frame);
})();
