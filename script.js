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
      stepEl.setAttribute("href", REBUILD.stepPages.indexOf(now.step) > -1 ? (document.documentElement.getAttribute("data-root") || "") + "step-" + now.step + "/" : (document.documentElement.getAttribute("data-root") || "./") + "#start");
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

  // ---------------------------------------------------------------
  // FIND YOUR STARTING POINT (Step 0 tool)
  // Waist-to-height ratio (NICE: keep your waist under half your height) and BMI (weight for height)
  // and BMI pick the goal. Nothing typed is sent anywhere: the result is
  // kept only in this visitor's own browser (localStorage).
  // ---------------------------------------------------------------
  window.SYK = window.SYK || {};

  // Days: 3 a week is the ENTRY POINT, not a limit. The number of days is
  // the visitor's wish; experience decides how many to START with.
  var SP_DAY_LISTS = { 2: "Any 2 days", 3: "Mon Wed Fri", 4: "Mon Tue Thu Fri", 5: "Mon Tue Thu Fri Sat" };
  var SP_EXP = {
    never: { max: 3, who: "a complete beginner" },
    some:  { max: 4, who: "someone with under a year of training" },
    lots:  { max: 5, who: "someone with a year or more of training" }
  };

  // Health follow-up: what to take to the doctor. Education only.
  var SP_COND = {
    injury: { label: "Injury or joint pain (back, knee, shoulder...)", tip: "Injury or joint pain: ask your doctor or a physio which moves to avoid. Start light, and stop any move that makes the pain sharper." },
    heart:  { label: "Heart problem or high blood pressure", tip: "Heart or blood pressure: get cleared first, and ask your doctor how hard you can push in a workout." },
    sugar:  { label: "Diabetes or high sugar", tip: "Diabetes: ask your doctor how to time food and medicine around your workouts." },
    breath: { label: "Asthma or a breathing problem", tip: "Asthma or breathing: ask your doctor about your inhaler plan, and warm up slowly." },
    surgery:{ label: "Surgery in the last 6 months", tip: "Recent surgery: wait for your doctor's OK before you lift anything heavy." },
    other:  { label: "Something else, or a doctor told me to be careful", tip: "Show this card to your doctor and ask what to avoid for now." }
  };
  window.SYK.conditions = SP_COND;

  // GOAL FINDER. Waist-to-height (NICE, UK) and BMI pick the goal.
  // Shown to visitors in plain words, never as numbers.
  // Goals in plain words. The eating direction follows the evidence:
  // fat loss = eat less; recomposition = eat slightly less, protein every meal;
  // gain muscle = eat more; lean muscle (healthy waist) = eat just a little more.
  var SP_GOALS = [
    { key: "lose-dr", goal: "Lose fat",          when: "Your waist is high for your height", rate: [-1, -0.5],
      line: "Lift and eat a little less.",
      tip: "3 lifting days are enough while you lose fat. Walk on the other days.",
      means: "Eat a little less and keep lifting, so the weight you lose is fat, not muscle. See a doctor before you start." },
    { key: "lose",    goal: "Lose fat",          when: "Your waist is above the healthy range", rate: [-1, -0.5],
      line: "Lift and eat a little less.",
      tip: "3 lifting days are enough while you lose fat. Walk on the other days.",
      means: "Eat a little less and keep lifting, so the weight you lose is fat, not muscle." },
    { key: "recomp",  goal: "Recomposition",     when: "Your waist is just above healthy and you are new to lifting", rate: null,
      line: "Lift and eat slightly less than now, with protein at every meal.",
      tip: "Your waist goes down while your weight stays about the same. Trust the tape, not just the scale.",
      means: "Lose fat and build muscle at the same time. This works best when you are new to lifting." },
    { key: "light",   goal: "Gain muscle",       when: "You are light for your height", rate: [0.5, 0.75],
      line: "Lift and eat a bit more than now.",
      tip: "Add one extra meal or snack a day, with protein in it.",
      means: "Eat a bit more and lift, so the extra weight goes on as muscle." },
    { key: "gain",    goal: "Gain muscle",       when: "Your waist is slim for your height", rate: [0.5, 0.75],
      line: "Lift and eat a bit more than now.",
      tip: "Add one extra meal or snack a day, with protein in it.",
      means: "Eat a bit more and lift, so the extra weight goes on as muscle." },
    { key: "fit",     goal: "Build lean muscle", when: "Your waist is already in the healthy range", rate: [0.25, 0.5],
      line: "Lift and eat just a little more than now.",
      tip: "Gain slowly, so it stays muscle and not fat.",
      means: "Your waist is already healthy, so no diet and no bulk. Add muscle slowly and stay lean." }
  ];
  window.SYK.goals = SP_GOALS;
  // Fewest days a week for best results, by experience
  var SP_BEST = { never: 3, some: 3, lots: 4 };

  function spPlan(i) {
    var ratio = i.waist / i.h;
    var bmi = i.w / Math.pow(i.h / 100, 2);
    var exp = SP_EXP[i.exp] ? i.exp : "never";
    var newish = exp !== "lots";
    var key;
    if (ratio >= 0.6) key = "lose-dr";
    else if (ratio >= 0.5) key = (ratio < 0.55 && newish) ? "recomp" : "lose";
    else if (bmi < 18.5) key = "light";
    else if (ratio < 0.45) key = "gain";
    else key = "fit";
    var g = SP_GOALS.filter(function (x) { return x.key === key; })[0];
    var doctorRatio = key === "lose-dr";
    var doctor = !!i.health || doctorRatio;

    // Days: the visitor's choice; experience sets the most to START with.
    var wanted = Math.min(Math.max(i.days, 2), 5);
    var start = Math.min(wanted, SP_EXP[exp].max);
    var note = "";
    if (start < wanted) {
      note = "You asked for " + (wanted === 5 ? "5 or more" : wanted) + " days. As " + SP_EXP[exp].who + ", start with " + start +
        " for the first month, then add a day if you feel fine.";
    }
    if (doctor && start > 3) {
      start = 3;
      note = "Once your doctor says it is fine, start with 3 days. Add more later if you feel fine.";
    }
    var best = SP_BEST[exp];
    var bestNote;
    if (start < best) {
      bestNote = start + " days will keep you moving, but for best results " + SP_EXP[exp].who.replace(/^(a|someone)/, function (m) { return m === "a" ? "a" : "someone"; }) +
        " needs at least " + best + " days a week. Add a day as soon as your week allows.";
      bestNote = bestNote.charAt(0).toUpperCase() + bestNote.slice(1);
    } else if (!note) {
      bestNote = start > best ? "Keep at least 2 full rest days a week." : "";
    }

    var line = g.line;
    var r1 = function (n) { return (Math.round(n * 10) / 10).toString(); };
    var expect;
    if (!g.rate) expect = "Weight about the same, waist 1 to 2 cm smaller";
    else {
      var lo = i.w * Math.abs(g.rate[0]) / 100 * 4.3, hi = i.w * Math.abs(g.rate[1]) / 100 * 4.3;
      var a1 = Math.min(lo, hi), b1 = Math.max(lo, hi);
      expect = (g.rate[0] < 0 ? "Down " : "Up ") + r1(a1) + " to " + r1(b1) + " kg";
    }
    var conds = (i.conds || []).filter(function (c) { return SP_COND[c]; });
    return {
      goal: g.goal, key: key, why: g.when, line: line, tip: ((key === "lose" || key === "lose-dr") && start > 3) ? "More lifting days are fine, but 3 are enough while you lose fat. Walking on the other days helps too." : g.tip, expect: expect,
      days: { list: SP_DAY_LISTS[start], count: start, note: note, best: best, bestNote: bestNote },
      doctor: doctor, doctorRatio: doctorRatio, doctorHealth: !!i.health, conds: conds
    };
  }
  window.SYK.plan = spPlan;

  var spRoot = document.querySelector("[data-sp]");
  if (spRoot) {
    var SP_KEY = "syk-start-v1";
    var form = spRoot.querySelector("[data-sp-form]");
    var out = spRoot.querySelector("[data-sp-out]");
    var DAY = 86400000;

    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
    var parse = function (s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
    var addDays = function (d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; };
    var nice = function (d) { return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }); };
    var num = function (n) { return (Math.round(n * 10) / 10).toString(); };
    var signed = function (n) { var r = Math.round(n * 10) / 10; return (r > 0 ? "+" : r < 0 ? "\u2212" : "") + Math.abs(r); };
    var daysBetween = function (a, b) { return Math.round((b - a) / DAY); };

    var el = function (tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    };
    var mem = null; // used for this visit only if the browser will not save
    var load = function () {
      try { var s = JSON.parse(localStorage.getItem(SP_KEY) || "null"); if (s && s.v === 1) return s; } catch (e) { /* fall through */ }
      return mem;
    };
    var save = function (s) {
      mem = s;
      try { localStorage.setItem(SP_KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
    };
    var clear = function () { mem = null; try { localStorage.removeItem(SP_KEY); } catch (e) {} };

    var field = function (id, label, hint, attrs) {
      var wrap = el("div", "sp-field");
      var lab = el("label", null, label); lab.setAttribute("for", id);
      var inp = el("input"); inp.id = id; inp.type = "number"; inp.inputMode = "decimal"; inp.step = "any"; inp.required = true;
      Object.keys(attrs || {}).forEach(function (k) { inp.setAttribute(k, attrs[k]); });
      wrap.appendChild(lab); wrap.appendChild(inp);
      if (hint) { var h = el("p", "sp-hint", hint); h.id = id + "-hint"; inp.setAttribute("aria-describedby", h.id); wrap.appendChild(h); }
      return wrap;
    };

    var card = function (s) {
      var p = spPlan(s);
      var day1 = parse(s.date);
      var due = addDays(parse(s.last || s.date), 30);
      var c = el("div", "sp-card");
      c.appendChild(el("p", "sp-card__label", "Your starting point"));
      c.appendChild(el("p", "sp-card__goal", p.goal));
      c.appendChild(el("p", "sp-card__why", "Why: " + p.why.charAt(0).toLowerCase() + p.why.slice(1) + "."));
      c.appendChild(el("p", "sp-card__line", p.line));
      var dl = el("dl", "sp-card__rows");
      var row = function (k, v) { var d = el("div"); d.appendChild(el("dt", null, k)); d.appendChild(el("dd", null, v)); dl.appendChild(d); };
      row("Days", p.days.list);
      row("Best results", "At least " + p.days.best + " days a week");
      row("By day 30", p.expect);
      row("Day 1", num(s.w) + " kg, waist " + num(s.waist) + " cm");
      if (p.doctor) row("Before day 1", "See a doctor");
      row("Re-check on", nice(due));
      c.appendChild(dl);
      c.appendChild(el("p", "sp-card__foot", "chaostomastery.github.io"));
      return c;
    };

    var banner = function (p) {
      var b = el("div", "sp-banner");
      b.setAttribute("role", "note");
      b.appendChild(el("strong", null, p.doctorHealth ? "See a doctor before day 1." : "See a doctor before you start."));
      var why = [];
      if (p.doctorHealth) why.push("You told us about a health condition, injury or pain.");
      if (p.doctorRatio) why.push("Your waist is in the high-risk range for your height.");
      b.appendChild(el("p", null, why.join(" ") + " Get checked first, then start with the plan below."));
      if (p.conds.length) {
        var ul = el("ul");
        p.conds.forEach(function (c) { ul.appendChild(el("li", null, SP_COND[c].tip)); });
        b.appendChild(ul);
      }
      return b;
    };

    var render = function (focus) {
      out.textContent = "";
      var s = load();
      if (!s) { form.hidden = false; return; }
      form.hidden = true;
      var p = spPlan(s);
      var wrap = el("div", "sp-result");
      wrap.setAttribute("tabindex", "-1");
      if (p.doctor) wrap.appendChild(banner(p));
      wrap.appendChild(card(s));
      if (p.days.note) wrap.appendChild(el("p", "sp-note", p.days.note));
      if (p.days.bestNote) wrap.appendChild(el("p", "sp-note sp-note--best", p.days.bestNote));
      wrap.appendChild(el("p", "sp-note sp-note--best", p.tip));

      // Goal finder: only their own result, in plain words
      var gf = el("div", "sp-finder");
      gf.appendChild(el("h3", null, "How we found your goal"));
      gf.appendChild(el("p", "sp-note", "We used all three numbers: your waist compared to your height, and your weight compared to your height. Together they are the best simple sign of where to start."));
      var mine = SP_GOALS.filter(function (x) { return x.key === p.key; })[0];
      var box = el("div", "sp-finder__mine");
      box.appendChild(el("span", "sp-finder__when", mine.when + (p.key === "light" ? "." : ".")));
      box.appendChild(el("span", "sp-finder__what", "Your goal: " + p.goal));
      box.appendChild(el("span", "sp-finder__means", mine.means));
      gf.appendChild(box);
      wrap.appendChild(gf);
      wrap.appendChild(el("p", "sp-note", "Screenshot this card to keep it. It is saved on this phone only."));

      // Check-ins (day 30, 60, 90 ...)
      var today = parse(iso(new Date()));
      var due = addDays(parse(s.last || s.date), 30);
      var checks = s.checks || [];
      if (checks.length) {
        var t = el("table", "sp-table");
        var cap = el("caption", null, "Your check-ins"); t.appendChild(cap);
        var head = el("tr"); ["", "Weight", "Waist", "Change"].forEach(function (h) { head.appendChild(el("th", null, h)); });
        var thead = el("thead"); thead.appendChild(head); t.appendChild(thead);
        var tb = el("tbody");
        var addRow = function (a, b, c, d) { var r = el("tr"); [a, b, c, d].forEach(function (x, k) { r.appendChild(el(k ? "td" : "th", null, x)); }); tb.appendChild(r); };
        addRow("Day 1", num(s.w) + " kg", num(s.waist) + " cm", "");
        checks.forEach(function (c) {
          var dn = Math.round(daysBetween(parse(s.date), parse(c.date)) / 30) * 30;
          addRow("Day " + dn, num(c.w) + " kg", num(c.waist) + " cm", signed(c.w - s.w) + " kg \u00b7 " + signed(c.waist - s.waist) + " cm");
        });
        t.appendChild(tb); wrap.appendChild(t);
        var lc = checks[checks.length - 1];
        var np = spPlan({ h: s.h, w: lc.w, waist: lc.waist, days: s.days, health: s.health, exp: s.exp, conds: s.conds });
        wrap.appendChild(el("p", "sp-note", "With your latest numbers the tool suggests: " + np.goal.toLowerCase() + ". " + np.line + " Compare your photos too: the mirror and the tape often show change before the scale does."));
      }

      if (today >= addDays(due, -3)) {
        var cf = el("form", "sp-form sp-checkin"); cf.noValidate = true;
        var dn2 = Math.max(30, Math.round(daysBetween(parse(s.date), today) / 30) * 30);
        cf.appendChild(el("h3", null, "Time to re-check: day " + dn2));
        cf.appendChild(el("p", "sp-hint", "Same scale, same tape, same time of day as day 1. Use the Day-1 record guide below."));
        var row2 = el("div", "sp-row");
        row2.appendChild(field("sp-cw", "New weight (kg)", "", { min: 30, max: 250 }));
        row2.appendChild(field("sp-cwaist", "New waist (cm)", "", { min: 40, max: 200 }));
        cf.appendChild(row2);
        var err = el("p", "sp-error"); err.setAttribute("role", "alert"); cf.appendChild(err);
        var bt = el("button", "btn btn--gold", "Save my check-in"); bt.type = "submit"; cf.appendChild(bt);
        cf.addEventListener("submit", function (ev) {
          ev.preventDefault();
          var w = parseFloat(cf.querySelector("#sp-cw").value), wa = parseFloat(cf.querySelector("#sp-cwaist").value);
          if (!(w >= 30 && w <= 250) || !(wa >= 40 && wa <= 200)) { err.textContent = "Enter your weight in kg (30 to 250) and your waist in cm (40 to 200)."; return; }
          s.checks = (s.checks || []).concat([{ date: iso(new Date()), w: w, waist: wa }]);
          s.last = iso(new Date());
          save(s); render(true);
        });
        wrap.appendChild(cf);
      } else {
        wrap.appendChild(el("p", "sp-note", "Come back on " + nice(due) + " to re-check. Your card will ask for your new weight and waist and show the change."));
      }

      var reset = el("button", "btn btn--line sp-reset", "Start again"); reset.type = "button";
      var armed = false;
      reset.addEventListener("click", function () {
        if (!armed) { armed = true; reset.textContent = "Tap again to delete my saved result"; return; }
        clear(); render(true);
      });
      wrap.appendChild(reset);
      wrap.appendChild(el("p", "sp-fine", "A rough starting point, not medical advice. Your goal is based on the NICE (UK) waist guide. If you are unsure, see a doctor."));
      out.appendChild(wrap);
      if (focus) {
        wrap.focus({ preventScroll: true });
        var top = wrap.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top: Math.max(top, 0), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    };

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var g = function (n) { return parseFloat(form.elements[n].value); };
      var h = g("sp-h"), w = g("sp-w"), wa = g("sp-waist");
      var dayEl = form.querySelector("input[name=sp-days]:checked");
      var hlEl = form.querySelector("input[name=sp-health]:checked");
      var exEl = form.querySelector("input[name=sp-exp]:checked");
      var err = form.querySelector(".sp-error");
      var bad = [];
      if (!(h >= 120 && h <= 230)) bad.push("height in cm (120 to 230)");
      if (!(w >= 30 && w <= 250)) bad.push("weight in kg (30 to 250)");
      if (!(wa >= 40 && wa <= 200)) bad.push("waist in cm (40 to 200)");
      if (!dayEl) bad.push("how many days you can come");
      if (!exEl) bad.push("if you have trained before");
      if (!hlEl) bad.push("the injury and health question");
      var conds = [].map.call(form.querySelectorAll("input[name=sp-cond]:checked"), function (x) { return x.value; });
      if (hlEl && hlEl.value === "yes" && !conds.length) bad.push("which health condition you have");
      if (bad.length) { err.textContent = "Check: " + bad.join(", ") + "."; return; }
      err.textContent = "";
      var state = { v: 1, date: iso(new Date()), h: h, w: w, waist: wa, days: +dayEl.value, exp: exEl.value, health: hlEl.value === "yes", conds: hlEl.value === "yes" ? conds : [], checks: [] };
      if (!save(state)) { err.textContent = "Your browser is not letting this page save. Turn off private mode to keep your card."; }
      render(true);
    });

    // Show the condition list only when the health answer is Yes
    var condBox = form.querySelector("[data-sp-conds]");
    form.querySelectorAll("input[name=sp-health]").forEach(function (r) {
      r.addEventListener("change", function () { condBox.hidden = r.value !== "yes" || !r.checked; });
    });

    // keep the form clean when the result is hidden
    render(false);
  }
})();
