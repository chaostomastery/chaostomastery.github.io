/* SYK · CHAOSTOMASTERY — shared site script. Plain JS, no frameworks.
   Nothing a visitor does is sent anywhere. Ticks are kept only in this
   visitor's own browser (localStorage). */

/* ---------------------------------------------------------------
   REBUILD SETTINGS: "Where I am now" works itself out from the date.
   Change these only when the plan changes.
   - start: gym day 1 (Week 1 starts here)
   - phases: from notes/rebuild-plan.md (weeks 1-36)
   - steps: the date each website step starts, from
     notes/website-reel-queue.md (one reel a week, Step 0 to 7).
     If a week is skipped, move the later dates down by 7 days.
   --------------------------------------------------------------- */
var REBUILD = {
  start: "2026-11-30",
  totalWeeks: 36,
  phases: [
    { n: 0, from: 1,  to: 4,  name: "Phase 0: bulking to my base weight" },
    { n: 1, from: 5,  to: 20, name: "Phase 1: lean recomp" },
    { n: 2, from: 21, to: 28, name: "Phase 2: muscle refinement" },
    { n: 3, from: 29, to: 36, name: "Phase 3: the fighter cut" }
  ],
  steps: [
    { from: "2026-11-30", step: 0 },
    { from: "2026-12-14", step: 1 },
    { from: "2026-12-28", step: 2 },
    { from: "2027-01-04", step: 3 },
    { from: "2027-01-18", step: 4 },
    { from: "2027-02-15", step: 5 },
    { from: "2027-03-15", step: 6 },
    { from: "2027-03-22", step: 7 }
  ],
  // step pages that exist; other steps link to the path on Home
  stepPages: [0]
};

function rebuildNow(today) {
  function day(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  var days = Math.round((t - day(REBUILD.start)) / 86400000);
  if (days < 0) return null;
  var week = Math.floor(days / 7) + 1;
  var step = 0;
  REBUILD.steps.forEach(function (s) { if (t >= day(s.from)) step = s.step; });
  var phase = "", phaseN = -1;
  REBUILD.phases.forEach(function (p) { if (week >= p.from && week <= p.to) { phase = p.name; phaseN = p.n; } });
  return { week: week, month: Math.ceil(week / 4), step: step, phase: phase, phaseN: phaseN, done: week > REBUILD.totalWeeks };
}

(function () {
  // Draft view: add ?draft to the address to see every placeholder in pink
  if (/[?&]draft\b/.test(location.search)) document.documentElement.classList.add("show-todo");

  // Where I am now (Home + Rebuild page)
  var now = rebuildNow(new Date());
  document.querySelectorAll("[data-rebuild-now]").forEach(function (box) {
    if (!now) return;
    var stepEl = box.querySelector("[data-now-step]");
    var subEl = box.querySelector("[data-now-sub]");
    if (now.done) {
      stepEl.textContent = "The 36 weeks are done";
      subEl.textContent = "See every month on the Rebuild page.";
    } else {
      stepEl.textContent = "Step " + now.step + " · Week " + now.week;
      stepEl.setAttribute("href", REBUILD.stepPages.indexOf(now.step) > -1 ? "step-" + now.step + ".html" : "index.html#start");
      subEl.textContent = "Month " + now.month + ", " + now.phase + ". Updates every Monday.";
    }
  });

  // Rebuild page: mark the current phase and month
  if (now && !now.done) {
    document.querySelectorAll("[data-phase]").forEach(function (el) {
      if (+el.getAttribute("data-phase") === now.phaseN) el.classList.add("is-now");
    });
    document.querySelectorAll("[data-month]").forEach(function (el) {
      var m = +el.getAttribute("data-month");
      if (m === now.month) el.classList.add("is-now");
      else if (m > now.month) el.classList.add("is-later");
    });
  }

  // Carousels: move by themselves every 3.5 s; pause on touch, hover,
  // keyboard focus or the pause button; no auto-move if reduced motion is on.
  document.querySelectorAll("[data-carousel]").forEach(function (box) {
    var track = box.querySelector(".carousel__track");
    var slides = track.querySelectorAll(".carousel__slide");
    var dotsWrap = box.querySelector(".carousel__dots");
    var pauseBtn = box.querySelector("[data-pause]");
    var n = slides.length, i = 0, timer = null, userPaused = false, hold = false;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (n < 2) { box.querySelector(".carousel__controls").hidden = true; return; }
    var dots = [];
    for (var k = 0; k < n; k++) {
      var d = document.createElement("button");
      d.type = "button";
      d.setAttribute("aria-label", "Photo " + (k + 1) + " of " + n);
      (function (k) { d.addEventListener("click", function () { go(k); }); })(k);
      dotsWrap.appendChild(d); dots.push(d);
    }
    function mark() { dots.forEach(function (d, k) { d.setAttribute("aria-current", k === i ? "true" : "false"); }); }
    function go(k) { i = (k + n) % n; track.scrollTo({ left: i * track.clientWidth }); mark(); }
    function tick() { if (!hold && !userPaused && !document.hidden) go(i + 1); }
    function start() { if (!reduce && !timer) timer = setInterval(tick, 3500); }
    function stop() { clearInterval(timer); timer = null; }
    track.addEventListener("scroll", function () {
      var k = Math.round(track.scrollLeft / track.clientWidth);
      if (k !== i) { i = k; mark(); }
    }, { passive: true });
    box.addEventListener("mouseenter", function () { hold = true; });
    box.addEventListener("mouseleave", function () { hold = false; });
    box.addEventListener("focusin", function () { hold = true; });
    box.addEventListener("focusout", function () { hold = false; });
    track.addEventListener("touchstart", function () { userPaused = true; setPause(); }, { passive: true });
    box.querySelector("[data-prev]").addEventListener("click", function () { go(i - 1); });
    box.querySelector("[data-next]").addEventListener("click", function () { go(i + 1); });
    function setPause() {
      if (!pauseBtn) return;
      var off = userPaused || reduce;
      pauseBtn.textContent = off ? "\u25B6" : "\u275A\u275A";
      pauseBtn.setAttribute("aria-label", off ? "Play photos" : "Pause photos");
    }
    if (pauseBtn) pauseBtn.addEventListener("click", function () {
      if (reduce) { reduce = false; userPaused = false; start(); }
      else userPaused = !userPaused;
      setPause();
    });
    mark(); setPause(); start();
  });

  // Mobile menu
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
      }
    });
  }

  // Year in footer
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();

  // Step checklists: remember ticks on this phone only
  document.querySelectorAll("[data-checklist]").forEach(function (list) {
    var key = "syk-" + list.getAttribute("data-checklist");
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { saved = {}; }
    list.querySelectorAll("input[type=checkbox]").forEach(function (box) {
      if (saved[box.id]) box.checked = true;
      box.addEventListener("change", function () {
        saved[box.id] = box.checked;
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) { /* storage off: ticks just won't be kept */ }
      });
    });
  });
})();
