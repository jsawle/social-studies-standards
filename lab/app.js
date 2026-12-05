/* US K-12 Social Studies Standards Explorer
   App version: see APP_VERSION. Each data layer carries its own version (LAYERS[x].version).
   Bump a layer's version when its data or how it is classified changes; bump APP_VERSION on every release. */
(function () {
  "use strict";

  var APP_VERSION = "1.1.0-lab";
  var RELEASED = "4 December 2026";

  var FIPS = { "01":"AL","02":"AK","04":"AZ","05":"AR","06":"CA","08":"CO","09":"CT","10":"DE","11":"DC","12":"FL","13":"GA","15":"HI","16":"ID","17":"IL","18":"IN","19":"IA","20":"KS","21":"KY","22":"LA","23":"ME","24":"MD","25":"MA","26":"MI","27":"MN","28":"MS","29":"MO","30":"MT","31":"NE","32":"NV","33":"NH","34":"NJ","35":"NM","36":"NY","37":"NC","38":"ND","39":"OH","40":"OK","41":"OR","42":"PA","44":"RI","45":"SC","46":"SD","47":"TN","48":"TX","49":"UT","50":"VT","51":"VA","53":"WA","54":"WV","55":"WI","56":"WY" };
  var SMALL = ["VT","NH","MA","RI","CT","NJ","DE","MD","DC"];

  var D = window.SSE_DATA.states;
  var ALL = Object.keys(D).sort(function (a, b) { return D[a].name.localeCompare(D[b].name); });

  /* ---------- Shared, multi-state data sources ---------- */
  var SRC = {
    hoover: { label: "Hoover Institution – State Civics Requirements in 2024 (Craiutu & Ngalande)", url: "https://www.hoover.org/sites/default/files/research/docs/Craiutu-Ngalande_StateCivics_web-241213.pdf" },
    ngpf: { label: "Next Gen Personal Finance – Live U.S. Dashboard (accessed Dec 2026)", url: "https://www.ngpf.org/live-us-dashboard/" },
    gao: { label: "U.S. GAO – K–12 Holocaust Education, GAO-26-108023 (July 2026)", url: "https://www.gao.gov/products/gao-26-108023" },
    gaoFig: { label: "U.S. GAO – accessible version with state-by-state figure", url: "https://www.gao.gov/assets/890/887581.pdf" },
    c100: { label: "Committee of 100 – K–12 AAPI and ethnic studies tracker (July 2026)", url: "https://www.committee100.org/our-work/k-12-asian-american-and-pacific-islander-and-ethnic-studies-in-the-united-states/" },
    csm: { label: "Christian Science Monitor – states requiring Asian American history (Sept 2024)", url: "https://www.csmonitor.com/USA/Education/2024/0904/asian-american-history-schools-curriculum-states" },
    k12dive: { label: "K-12 Dive – seven states require AAPI studies (2022)", url: "https://www.k12dive.com/news/report-7-states-now-require-aapi-studies/626597/" },
    census: { label: "U.S. Census Bureau cartographic boundary files (2017) via us-atlas 3.0.1", url: "https://github.com/topojson/us-atlas" }
  };

  /* ---------- Multi-state tables (from the sources above) ---------- */
  var CIVICS_TEST = {
    pass: ["AL","AZ","AR","FL","ID","KY","LA","MI","MS","MO","NV","NH","ND","OK","TN","TX","UT","VA","WV","WI"],
    take: ["IN","MD","OH","PA","SC","WA"],
    other: ["DE","MT","NE","NY","RI"],
    none: ["AK","CA","CO","CT","DC","GA","HI","IL","IA","KS","ME","MA","MN","NJ","NM","NC","OR","SD","VT","WY"]
  };
  var CIVICS_COURSE = {
    full: ["ID","LA","MD","NM","NC","VA","WV"],
    half: ["AL","AZ","AR","CO","DC","FL","GA","HI","IL","IN","IA","KY","MI","MN","MS","MO","MT","NE","NV","NH","NY","ND","OH","OK","OR","SC","SD","TN","TX","UT","WA"],
    unspecified: ["CT"],
    none: ["AK","CA","DE","KS","ME","MA","NJ","PA","RI","VT","WI","WY"]
  };
  var PF = { AL:"in effect since the class of 2013", CA:"class of 2031", CO:"class of 2030", CT:"class of 2027", DE:"class of 2030", FL:"class of 2027", GA:"class of 2028", IN:"class of 2028", IA:"in effect since 2023 (now allows embedding)", KS:"class of 2027", KY:"class of 2030 (full year)", LA:"class of 2028 (full year)", MI:"class of 2028", MN:"class of 2028", MS:"in effect since the class of 2022", MO:"in effect since the class of 2010", NE:"adopted 2021", NH:"class of 2027", NC:"in effect since the class of 2024", OH:"in effect since the class of 2026", OR:"class of 2027", PA:"class of 2030", RI:"adopted 2021", SC:"class of 2027", TN:"in effect since the class of 2013", TX:"class of 2030", UT:"in effect since the class of 2008", VA:"in effect since the class of 2015", WV:"class of 2028", WI:"class of 2028" };
  var HOLO = {
    both: ["AR","CA","CO","CT","FL","IN","IA","MI","MN","NE","NH","NJ","NY","OK","OR","RI","TX"],
    standards: ["AL","AK","GA","HI","ID","LA","MD","MA","MS","NM","OH","SC","SD","TN","UT","VA","DC","WV"],
    law: ["AZ","DE","IL","KY","ME","MO","NC","WI"],
    neither: ["KS","MT","NV","ND","PA","VT","WA","WY"]
  };
  var AAPI = ["IL","NJ","CT","RI","FL","WI","DE","CO","NV","CA","OR","NE"];

  function inv(table) { var o = {}; Object.keys(table).forEach(function (k) { table[k].forEach(function (s) { o[s] = k; }); }); return o; }
  var civTest = inv(CIVICS_TEST), civCourse = inv(CIVICS_COURSE), holo = inv(HOLO);

  /* Colour palette (colour-blind safe, Okabe–Ito based) */
  var C = { blue: "#0b5fa5", sky: "#56a9de", orange: "#c46a00", green: "#00815c", purple: "#a2467f", yellow: "#e2b100", grey: "#c9ced6", light: "#e8ebef" };

  /* ---------- Data layers ("models") ---------- */
  var LAYERS = {
    year: {
      title: "When standards were last adopted", version: "1.0",
      note: "Most recent adoption or major revision of the state’s K–12 social studies standards, from each state’s own documents.",
      sources: [], perState: true,
      classes: [
        { key: "y22", label: "2022–2026", color: C.blue, phrase: "adopted or revised its standards in 2022 or later" },
        { key: "y17", label: "2017–2021", color: C.sky, phrase: "last adopted its standards between 2017 and 2021" },
        { key: "y16", label: "2016 or earlier", color: C.yellow, phrase: "last adopted its standards in 2016 or earlier" },
        { key: "unk", label: "Not confirmed / in flux", color: C.grey, phrase: null }
      ],
      value: function (s) { var y = D[s].standards.year; if (!y) return "unk"; return y >= 2022 ? "y22" : (y >= 2017 ? "y17" : "y16"); },
      detail: function (s) { return D[s].standards.adopted; }
    },
    civicsTest: {
      title: "Civics test to graduate", version: "1.0",
      note: "As reported for 2024. Some states have changed since; check the state’s own pages.",
      sources: [SRC.hoover],
      classes: [
        { key: "pass", label: "Must pass a civics test", color: C.blue, phrase: "requires students to pass a civics test (or a state test with civics content) to graduate" },
        { key: "take", label: "Must take a test (pass not required)", color: C.sky, phrase: "requires students to take a civics test but not to pass it" },
        { key: "other", label: "Other route (options, seal or project)", color: C.purple, phrase: "uses another route to show civic learning, such as options, a seal or a project" },
        { key: "none", label: "No civics test requirement", color: C.grey, phrase: "has no civics test requirement for graduation" }
      ],
      value: function (s) { return civTest[s]; }
    },
    civicsCourse: {
      title: "Civics / government course to graduate", version: "1.0",
      note: "As reported for 2024 (Massachusetts requires a full-year civics course in middle school).",
      sources: [SRC.hoover],
      classes: [
        { key: "full", label: "Full-year course", color: C.blue, phrase: "requires a full-year civics or government course to graduate" },
        { key: "half", label: "Half-year course", color: C.sky, phrase: "requires a half-year civics or government course to graduate" },
        { key: "unspecified", label: "Course required, length not set", color: C.purple, phrase: "requires a civics or government course without setting its length" },
        { key: "none", label: "No stand-alone course requirement", color: C.grey, phrase: "has no stand-alone high school civics course requirement" }
      ],
      value: function (s) { return civCourse[s]; }
    },
    pf: {
      title: "Personal finance course to graduate", version: "1.0",
      note: "States NGPF lists as guaranteeing a personal finance course of at least a semester (some phase in later). Other states may embed personal finance in other courses.",
      sources: [SRC.ngpf],
      classes: [
        { key: "yes", label: "Required (or phasing in)", color: C.green, phrase: "requires (or is phasing in) a personal finance course for graduation" },
        { key: "no", label: "Not a required stand-alone course", color: C.grey, phrase: null }
      ],
      value: function (s) { return PF[s] ? "yes" : "no"; },
      detail: function (s) { return PF[s] ? "Required – " + PF[s] + "." : "Not on NGPF’s list of states guaranteeing a stand-alone course."; }
    },
    holocaust: {
      title: "Holocaust education", version: "1.0",
      note: "Whether state academic standards and/or state law explicitly require Holocaust education (status as of February 2026).",
      sources: [SRC.gao, SRC.gaoFig],
      classes: [
        { key: "both", label: "Standards and law", color: C.blue, phrase: "requires Holocaust education through both its standards and state law" },
        { key: "standards", label: "Standards only", color: C.sky, phrase: "names the Holocaust in its standards (no specific law)" },
        { key: "law", label: "Law only", color: C.orange, phrase: "requires Holocaust education by law (not named in its standards)" },
        { key: "neither", label: "Neither", color: C.grey, phrase: "neither names the Holocaust in its standards nor requires it by law" }
      ],
      value: function (s) { return holo[s]; }
    },
    stateHistory: {
      title: "Where state history is a focus", version: "1.0",
      note: "Grades where the state’s own documents (or cited reports) show a state-history focus. Grey means we did not find it in our sources, not that it isn’t taught.",
      sources: [], perState: true,
      classes: [
        { key: "g4", label: "Includes grade 4", color: C.blue, phrase: "teaches state history in grade 4" },
        { key: "mid", label: "Middle grades (5–8)", color: C.orange, phrase: "focuses on state history in the middle grades (5–8)" },
        { key: "other", label: "Other grades / high school", color: C.purple, phrase: "focuses state history in other grades or a high school course" },
        { key: "unk", label: "Not identified in our sources", color: C.grey, phrase: null }
      ],
      value: function (s) {
        var h = D[s].stateHistory; if (!h || !h.grades || !h.grades.length) return "unk";
        if (h.grades.indexOf(4) > -1) return "g4";
        if (h.grades.some(function (g) { return typeof g === "number" && g >= 5 && g <= 8; })) return "mid";
        return "other";
      },
      detail: function (s) { return D[s].stateHistory ? D[s].stateHistory.text : "Not identified in our sources."; }
    },
    tribal: {
      title: "Native American / tribal history requirement", version: "1.0",
      note: "Statewide laws or state-adopted frameworks requiring tribal history and sovereignty to be taught, found in state sources. Grey means not identified in our sources.",
      sources: [], perState: true,
      classes: [
        { key: "yes", label: "Statewide requirement or framework", color: C.green, phrase: "has a statewide requirement or framework for teaching Native American / tribal history" },
        { key: "no", label: "Not identified in our sources", color: C.grey, phrase: null }
      ],
      value: function (s) { return D[s].tribal ? "yes" : "no"; },
      detail: function (s) { return D[s].tribal || "Not identified in our sources."; }
    },
    aapi: {
      title: "Asian American history law", version: "1.0",
      note: "Committee of 100 counts 13 states with statutes (July 2026); the 12 shown are those named in the cited reports.",
      sources: [SRC.c100, SRC.csm, SRC.k12dive],
      classes: [
        { key: "yes", label: "State law requires it", color: C.purple, phrase: "has a state law requiring Asian American history" },
        { key: "no", label: "Not identified in our sources", color: C.grey, phrase: null }
      ],
      value: function (s) { return AAPI.indexOf(s) > -1 ? "yes" : "no"; }
    },
    ethnic: {
      title: "Ethnic studies in state standards or law", version: "1.0",
      note: "States where ethnic studies is part of the state standards or required by law. California’s 2021 requirement is on hold because it was not funded.",
      sources: [], perState: true,
      classes: [
        { key: "yes", label: "In standards or law", color: C.orange, phrase: "includes ethnic studies in its state standards or law" },
        { key: "hold", label: "Enacted but on hold", color: C.yellow, phrase: null },
        { key: "no", label: "Not identified in our sources", color: C.grey, phrase: null }
      ],
      value: function (s) { if (D[s].ethnic) return "yes"; return s === "CA" ? "hold" : "no"; },
      detail: function (s) { if (D[s].ethnic) return D[s].ethnic; return s === "CA" ? "A 2021 graduation requirement (AB 101) is not in effect because it was not funded." : "Not identified in our sources."; }
    }
  };
  var LAYER_ORDER = ["year", "civicsTest", "civicsCourse", "pf", "holocaust", "stateHistory", "tribal", "aapi", "ethnic"];
  var BOUNDARY_VERSION = "1.0";

  function cls(layerKey, s) { var L = LAYERS[layerKey], v = L.value(s); for (var i = 0; i < L.classes.length; i++) if (L.classes[i].key === v) return L.classes[i]; return null; }
  function members(layerKey, v) { return ALL.filter(function (s) { return LAYERS[layerKey].value(s) === v; }); }

  /* ---------- DOM helpers ---------- */
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function svgEl(tag, attrs) { var e = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  function link(src) { return el("a", { href: src.url, target: "_blank", rel: "noopener", text: src.label }); }
  function badge(v) { return el("span", { "class": "ver", title: "Data version", text: "v" + v }); }

  /* ---------- State ---------- */
  var state = { layer: "year", selected: null, highlight: null };

  /* ---------- Map ---------- */
  var svg, shapes = {}, labels = {}, selRing, focusRing;
  function ring(r, p) { r.setAttribute("d", p ? p.getAttribute("d") : ""); }
  function buildMap() {
    var M = window.SSE_MAP, wrap = document.getElementById("map");
    svg = svgEl("svg", { viewBox: "0 0 975 610", role: "group", "aria-label": "Map of U.S. states. Use Tab to move between states and Enter to choose one.", "class": "usmap" });
    var gStates = svgEl("g", { "class": "states" }), gLab = svgEl("g", { "class": "labels", "aria-hidden": "true" });
    var abbrs = [];
    Object.keys(M.states).forEach(function (f) {
      var s = FIPS[f]; if (!s || !D[s]) return;
      var p = svgEl("path", { d: M.states[f].d, "class": "st", tabindex: "-1", "data-s": s });
      shapes[s] = p; abbrs.push({ s: s, c: [M.states[f].cx, M.states[f].cy] });
      gStates.appendChild(p);
    });
    // keyboard order: alphabetical by name
    ALL.forEach(function (s) {
      var p = shapes[s]; if (!p) return;
      if (SMALL.indexOf(s) > -1) { p.setAttribute("aria-hidden", "true"); } // keyboard users use the labelled box instead
      else { p.setAttribute("tabindex", "0"); p.setAttribute("role", "button"); }
      gStates.appendChild(p); // re-append to set DOM (tab) order
      p.addEventListener("click", function () { select(s, true); });
      p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(s, true); } });
      p.addEventListener("mouseenter", function (e) { tip(s, e); });
      p.addEventListener("mousemove", function (e) { tip(s, e); });
      p.addEventListener("mouseleave", untip);
      p.addEventListener("focus", function () { ring(focusRing, p); });
      p.addEventListener("blur", function () { focusRing.setAttribute("d", ""); });
    });
    var nudge = { FL: [12, 6], LA: [-8, 0], MI: [10, 18], KY: [6, 2], ID: [0, 18], HI: [16, 8], CA: [-8, 0], WV: [-3, 4], MN: [-6, 8] };
    abbrs.forEach(function (a) {
      if (SMALL.indexOf(a.s) > -1) return;
      var n = nudge[a.s] || [0, 0];
      var t = svgEl("text", { x: a.c[0] + n[0], y: a.c[1] + n[1] + 4, "class": "lab" }); t.textContent = a.s; labels[a.s] = t; gLab.appendChild(t);
    });
    // Boxes for small eastern states
    var gBox = svgEl("g", { "class": "boxes" });
    SMALL.forEach(function (s, i) {
      var y = 200 + i * 29, g = svgEl("g", { "class": "box", tabindex: "0", role: "button", "data-s": s });
      var r = svgEl("rect", { x: 930, y: y, width: 40, height: 23, rx: 4 }); var t = svgEl("text", { x: 950, y: y + 16, "class": "boxlab" }); t.textContent = s;
      g.appendChild(r); g.appendChild(t); gBox.appendChild(g);
      shapes[s + "_box"] = r; labels[s + "_box"] = t;
      g.addEventListener("click", function () { select(s, true); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(s, true); } });
      g.addEventListener("mouseenter", function (e) { tip(s, e); }); g.addEventListener("mousemove", function (e) { tip(s, e); }); g.addEventListener("mouseleave", untip);
    });
    var gTop = svgEl("g", { "class": "rings", "aria-hidden": "true" });
    selRing = svgEl("path", { "class": "ring sel-ring", d: "" }); focusRing = svgEl("path", { "class": "ring focus-ring", d: "" });
    gTop.appendChild(selRing); gTop.appendChild(focusRing);
    svg.appendChild(gStates); svg.appendChild(gTop); svg.appendChild(gLab); svg.appendChild(gBox);
    wrap.appendChild(svg);
  }

  function paint() {
    var L = LAYERS[state.layer];
    ALL.forEach(function (s) {
      var c = cls(state.layer, s), col = c ? c.color : C.light;
      [shapes[s], shapes[s + "_box"]].forEach(function (p) {
        if (!p) return;
        p.style.fill = col;
        var dim = state.highlight && state.highlight.indexOf(s) === -1;
        p.classList.toggle("dim", !!dim);
        p.classList.toggle("sel", state.selected === s);
        p.classList.toggle("hl", !!(state.highlight && state.highlight.indexOf(s) > -1 && state.selected !== s));
      });
      [labels[s], labels[s + "_box"]].forEach(function (t) { if (t) t.setAttribute("fill", textOn(col)); });
      var g = shapes[s].getAttribute("role") ? shapes[s] : null;
      var label = D[s].name + ". " + L.title + ": " + (c ? c.label : "no data") + (state.selected === s ? ". Selected." : "");
      if (g) g.setAttribute("aria-label", label);
      if (shapes[s + "_box"]) shapes[s + "_box"].parentNode.setAttribute("aria-label", s + " – " + label);
    });
    ring(selRing, state.selected ? shapes[state.selected] : null);
    buildLegend();
  }
  function textOn(hex) { var r = parseInt(hex.substr(1, 2), 16), g = parseInt(hex.substr(3, 2), 16), b = parseInt(hex.substr(5, 2), 16); return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#1b1f24" : "#ffffff"; }

  /* Tooltip */
  var tipEl;
  function tip(s, e) {
    var c = cls(state.layer, s), box = document.getElementById("map").getBoundingClientRect();
    tipEl.innerHTML = ""; tipEl.appendChild(el("strong", { text: D[s].name })); tipEl.appendChild(el("span", { text: c ? c.label : "" }));
    tipEl.hidden = false;
    var x = e.clientX - box.left + 14, y = e.clientY - box.top + 14;
    if (x > box.width - 220) x = e.clientX - box.left - 220;
    tipEl.style.left = x + "px"; tipEl.style.top = y + "px";
  }
  function untip() { tipEl.hidden = true; }

  /* Legend */
  function buildLegend() {
    var L = LAYERS[state.layer], lg = document.getElementById("legend"); lg.innerHTML = "";
    var h = el("div", { "class": "lg-head" }, [el("h2", { id: "legend-title", text: L.title }), badge(L.version)]);
    lg.appendChild(h);
    var ul = el("ul", { "class": "lg-list", "aria-labelledby": "legend-title" });
    L.classes.forEach(function (c) {
      var n = members(state.layer, c.key).length; if (!n) return;
      var btn = el("button", { type: "button", "class": "lg-item", "aria-pressed": state.highlightKey === c.key ? "true" : "false",
        onclick: function () { toggleHighlight(c.key); } }, [el("span", { "class": "sw", style: "background:" + c.color, "aria-hidden": "true" }), el("span", { "class": "lg-lab", text: c.label }), el("span", { "class": "lg-n", text: String(n) })]);
      btn.setAttribute("title", "Highlight these " + n + " on the map");
      ul.appendChild(el("li", null, [btn]));
    });
    lg.appendChild(ul);
    var note = el("p", { "class": "lg-note", text: L.note });
    lg.appendChild(note);
    var srcs = L.sources.length ? L.sources : [{ label: "Each state’s own documents (see the state panel)", url: "#about" }];
    var sp = el("p", { "class": "lg-src" }, ["Source: "]);
    srcs.forEach(function (s, i) { if (i) sp.appendChild(document.createTextNode("; ")); sp.appendChild(s.url === "#about" ? el("span", { text: s.label }) : link(s)); });
    lg.appendChild(sp);
    if (state.highlight) lg.appendChild(el("button", { type: "button", "class": "linkbtn", text: "Clear highlight", onclick: clearHighlight }));
  }
  function toggleHighlight(key) {
    if (state.highlightKey === key && state.highlightLayer === state.layer) { clearHighlight(); return; }
    state.highlightKey = key; state.highlightLayer = state.layer; state.highlight = members(state.layer, key);
    paint(); announce(state.highlight.length + " highlighted: " + state.highlight.map(function (s) { return D[s].name; }).join(", "));
  }
  function clearHighlight() { state.highlight = null; state.highlightKey = null; state.highlightLayer = null; paint(); announce("Highlight cleared"); }

  /* ---------- Panel ---------- */
  var THRESHOLD = 5; // a trait shared by this many places or fewer counts as distinctive

  function select(s, fromMap) {
    state.selected = s; state.highlight = null; state.highlightKey = null;
    document.getElementById("statePick").value = s;
    try { history.replaceState(null, "", "#" + s + (state.layer !== "year" ? "&layer=" + state.layer : "")); } catch (e) {}
    paint(); renderPanel(s, true);
    announce(D[s].name + " selected");
    if (fromMap && window.matchMedia("(max-width: 900px)").matches) document.getElementById("panel").scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth" });
  }
  function prefersReduced() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function stateChip(s) { return el("button", { type: "button", "class": "chip", text: D[s].name, onclick: function () { select(s, false); document.getElementById("panel-title").focus(); } }); }

  function renderPanel(s, focus) {
    var d = D[s], P = document.getElementById("panel-body"); P.innerHTML = "";
    var title = el("h2", { id: "panel-title", tabindex: "-1", text: d.name });
    P.appendChild(title);

    // Standards card
    var sd = d.standards;
    var card = el("section", { "class": "card std", "aria-labelledby": "std-h" }, [
      el("div", { "class": "sec-head" }, [el("h3", { id: "std-h", text: "Social studies standards" }), badge(LAYERS.year.version)]),
      el("p", { "class": "std-title" }, [el("a", { href: sd.url, target: "_blank", rel: "noopener", text: sd.title })]),
      el("dl", { "class": "facts" }, [
        el("dt", { text: "Adopted" }), el("dd", { text: sd.adopted }),
        el("dt", { text: "Status" }), el("dd", { text: sd.status })
      ])
    ]);
    P.appendChild(card);

    // Compute traits
    var distinct = [], shared = [];
    LAYER_ORDER.forEach(function (k) {
      var c = cls(k, s); if (!c || !c.phrase) return;
      var m = members(k, c.key), others = m.filter(function (x) { return x !== s; });
      var item = { layer: k, cls: c, others: others, n: m.length };
      (m.length <= THRESHOLD ? distinct : shared).push(item);
    });

    // Distinctive
    var uq = el("section", { "class": "card uniq", "aria-labelledby": "uq-h" }, [el("div", { "class": "sec-head" }, [el("h3", { id: "uq-h", text: "What stands out in " + d.name })])]);
    var ul = el("ul", { "class": "bul" });
    (d.unique || []).forEach(function (u) { ul.appendChild(el("li", { text: u })); });
    distinct.forEach(function (it) {
      var txt = it.n === 1 ? "The only place in this map that " + it.cls.phrase + "." : "One of only " + it.n + " that " + it.cls.phrase + ".";
      var li = el("li", null, [txt + " ", badge(LAYERS[it.layer].version)]);
      if (it.others.length) { var w = el("span", { "class": "also" }, [" Also: "]); it.others.forEach(function (o, i) { if (i) w.appendChild(document.createTextNode(" ")); w.appendChild(stateChip(o)); }); li.appendChild(w); }
      ul.appendChild(li);
    });
    if (d.stateHistory && d.stateHistory.text) ul.appendChild(el("li", null, [el("strong", { text: "State history: " }), d.stateHistory.text]));
    if (d.tribal) ul.appendChild(el("li", null, [el("strong", { text: "Native American / tribal history: " }), d.tribal]));
    if (d.ethnic) ul.appendChild(el("li", null, [el("strong", { text: "Ethnic studies: " }), d.ethnic]));
    uq.appendChild(ul); P.appendChild(uq);

    // Shared
    var sh = el("section", { "class": "card shared", "aria-labelledby": "sh-h" }, [el("div", { "class": "sec-head" }, [el("h3", { id: "sh-h", text: "What " + d.name + " shares with other states" })])]);
    if (!shared.length) sh.appendChild(el("p", { text: "No widely shared traits in the layers shown." }));
    shared.forEach(function (it) {
      var det = el("details", { "class": "share" });
      var sum = el("summary", null, [el("span", { "class": "sw", style: "background:" + it.cls.color, "aria-hidden": "true" }), el("span", { "class": "sh-txt", text: cap(it.cls.phrase) }), el("span", { "class": "sh-n", text: "+" + it.others.length + " others" })]);
      det.appendChild(sum);
      var inner = el("div", { "class": "sh-inner" });
      var row = el("p", { "class": "chips" }); it.others.forEach(function (o) { row.appendChild(stateChip(o)); }); inner.appendChild(row);
      inner.appendChild(el("p", { "class": "sh-meta" }, [el("span", { text: LAYERS[it.layer].title + " " }), badge(LAYERS[it.layer].version), " ",
        el("button", { type: "button", "class": "linkbtn", text: "Show on map", onclick: function () { setLayer(it.layer); toggleHighlight(it.cls.key); document.getElementById("map").scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth" }); } })]));
      det.appendChild(inner); sh.appendChild(det);
    });
    P.appendChild(sh);

    // MapMaker maps aligned to this state's standards (lab, pilot states only)
    P.appendChild(mapmakerSection(s, d));

    // At a glance table
    var tb = el("table", { "class": "glance" }, [el("caption", { text: d.name + " at a glance" })]);
    var tbody = el("tbody");
    LAYER_ORDER.forEach(function (k) {
      var L = LAYERS[k], c = cls(k, s);
      var val = L.detail ? L.detail(s) : (c ? c.label : "—");
      tbody.appendChild(el("tr", null, [el("th", { scope: "row" }, [L.title + " ", badge(L.version)]), el("td", { text: val })]));
    });
    tb.appendChild(tbody);
    P.appendChild(el("section", { "class": "card" }, [tb]));

    // Sources
    var srcSec = el("section", { "class": "card srcs", "aria-labelledby": "src-h" }, [el("h3", { id: "src-h", text: "Sources for " + d.name })]);
    var ol = el("ul", { "class": "srclist" });
    d.sources.forEach(function (x) { ol.appendChild(el("li", null, [link(x)])); });
    ol.appendChild(el("li", { "class": "muted", text: "Multi-state layers: see the source under the map legend and in About." }));
    srcSec.appendChild(ol);
    srcSec.appendChild(el("p", { "class": "muted small", text: "Standards and laws change often. Check the state’s official page before relying on a detail. Data checked " + window.SSE_DATA.checked + "." }));
    P.appendChild(srcSec);

    if (focus) title.focus({ preventScroll: true });
  }
  function mapmakerSection(s, d) {
    var MM = window.SSE_MM, st = MM && MM.states[s];
    var sec = el("section", { "class": "card mm", "aria-labelledby": "mm-h" }, [el("div", { "class": "sec-head" }, [el("h3", { id: "mm-h", text: "MapMaker maps for " + d.name + "’s standards" }), badge(MM ? MM.version : "—")])]);
    if (!st) {
      var names = MM ? Object.keys(MM.states).map(function (k) { return D[k].name; }).sort().join(", ") : "";
      sec.appendChild(el("p", { "class": "muted", text: "Not reviewed yet. This lab pilot covers " + names + "." }));
      return sec;
    }
    sec.appendChild(el("p", { "class": "muted small", text: st.items.length + " standards matched by reading each one against the MapMaker maps. A map supports the standard; it doesn’t cover all of it. Summaries are paraphrased — check the source for exact wording." }));
    var groups = [], byG = {};
    st.items.forEach(function (it) { if (!byG[it.grade]) { byG[it.grade] = []; groups.push(it.grade); } byG[it.grade].push(it); });
    groups.forEach(function (g) {
      var det = el("details", { "class": "mm-grade" });
      det.appendChild(el("summary", null, [el("span", { text: (/^\d/.test(g) ? "Grade " : "") + g }), el("span", { "class": "sh-n", text: byG[g].length + (byG[g].length === 1 ? " standard" : " standards") })]));
      var ul = el("ul", { "class": "mm-list" });
      byG[g].forEach(function (it) {
        var maps = el("ul", { "class": "mm-maps" });
        it.maps.forEach(function (id) {
          maps.appendChild(el("li", null, [el("a", { href: MM.appBase + id, target: "_blank", rel: "noopener", text: MM.maps[id] }), el("span", { "class": "sr-only", text: " (opens MapMaker in a new tab)" })]));
        });
        ul.appendChild(el("li", null, [el("span", { "class": "mm-code", text: it.code }), " ", it.text, maps]));
      });
      det.appendChild(ul); sec.appendChild(det);
    });
    var src = el("p", { "class": "muted small" }, ["Standards source: "]);
    st.sources.forEach(function (x, i) { if (i) src.appendChild(document.createTextNode("; ")); src.appendChild(link(x)); });
    src.appendChild(document.createTextNode(". Alignments checked " + MM.checked + "."));
    sec.appendChild(src);
    return sec;
  }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---------- Table view ---------- */
  function buildTable() {
    var t = document.getElementById("allTable");
    var head = el("tr", null, [el("th", { scope: "col", text: "State" }), el("th", { scope: "col", text: "Standards (last adopted)" })]);
    LAYER_ORDER.slice(1).forEach(function (k) { head.appendChild(el("th", { scope: "col" }, [LAYERS[k].title + " ", badge(LAYERS[k].version)])); });
    t.appendChild(el("thead", null, [head]));
    var tb = el("tbody");
    ALL.forEach(function (s) {
      var tr = el("tr", null, [el("th", { scope: "row" }, [el("button", { type: "button", "class": "linkbtn", text: D[s].name, onclick: function () { closeDialog("tableDlg"); select(s, false); } })]),
        el("td", { text: (D[s].standards.year || "Not confirmed") + " – " + D[s].standards.title })]);
      LAYER_ORDER.slice(1).forEach(function (k) { var c = cls(k, s); tr.appendChild(el("td", { text: c ? c.label : "—" })); });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
  }

  /* ---------- About / versions ---------- */
  function buildAbout() {
    document.getElementById("appVer").textContent = "v" + APP_VERSION;
    var tb = document.getElementById("verBody");
    function row(a, b, c, d) { tb.appendChild(el("tr", null, [el("th", { scope: "row", text: a }), el("td", { text: b }), el("td", null, c), el("td", { text: d })])); }
    row("App", "v" + APP_VERSION, [document.createTextNode("Released " + RELEASED)], "Interface, map and logic");
    LAYER_ORDER.forEach(function (k) {
      var L = LAYERS[k], cell = [];
      (L.sources.length ? L.sources : [{ label: "Each state’s own documents (listed in every state panel)", url: null }]).forEach(function (s, i) { if (i) cell.push(document.createTextNode("; ")); cell.push(s.url ? link(s) : document.createTextNode(s.label)); });
      row(L.title, "v" + L.version, cell, "Checked " + window.SSE_DATA.checked);
    });
    if (window.SSE_MM) row("MapMaker alignments (pilot)", "v" + window.SSE_MM.version, [link({ label: "National Geographic MapMaker", url: "https://www.arcgis.com/apps/instant/atlas/index.html?appid=0cd1cdee853c413a84bfe4b9a6931f0d" }), document.createTextNode("; each state’s standards documents (listed in its panel)")], "Checked " + window.SSE_MM.checked + "; pilot states only");
    row("State boundaries", "v" + BOUNDARY_VERSION, [link(SRC.census)], "Public-domain Census geography; us-atlas is ISC-licensed");
  }

  /* ---------- Dialogs ---------- */
  var lastFocus = null;
  function openDialog(id) { var d = document.getElementById(id); lastFocus = document.activeElement; if (d.showModal) d.showModal(); else d.setAttribute("open", ""); d.querySelector("h2").focus(); }
  function closeDialog(id) { var d = document.getElementById(id); if (d.close) d.close(); else d.removeAttribute("open"); if (lastFocus) lastFocus.focus(); }

  /* ---------- Live region ---------- */
  function announce(msg) { var a = document.getElementById("live"); a.textContent = ""; setTimeout(function () { a.textContent = msg; }, 30); }

  /* ---------- Layer select ---------- */
  function setLayer(k) {
    state.layer = k; document.getElementById("layerPick").value = k; state.highlight = null; state.highlightKey = null;
    try { history.replaceState(null, "", "#" + (state.selected || "") + (k !== "year" ? "&layer=" + k : "")); } catch (e) {}
    paint(); if (state.selected) renderPanel(state.selected);
  }

  /* ---------- Init ---------- */
  function init() {
    tipEl = document.getElementById("tip");
    var lp = document.getElementById("layerPick");
    LAYER_ORDER.forEach(function (k) { lp.appendChild(el("option", { value: k, text: LAYERS[k].title + " (v" + LAYERS[k].version + ")" })); });
    lp.addEventListener("change", function () { setLayer(lp.value); announce("Map now shows: " + LAYERS[lp.value].title); });
    var sp = document.getElementById("statePick");
    ALL.forEach(function (s) { sp.appendChild(el("option", { value: s, text: D[s].name })); });
    sp.addEventListener("change", function () { if (sp.value) select(sp.value, false); });

    buildMap(); buildTable(); buildAbout();

    document.getElementById("btnTable").addEventListener("click", function () { openDialog("tableDlg"); });
    document.getElementById("btnAbout").addEventListener("click", function () { openDialog("aboutDlg"); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-close]"), function (b) { b.addEventListener("click", function () { closeDialog(b.getAttribute("data-close")); }); });

    var h = (location.hash || "").replace("#", "").split("&"), sel = null;
    h.forEach(function (part) { if (D[part]) sel = part; var m = part.match(/^layer=(\w+)$/); if (m && LAYERS[m[1]]) state.layer = m[1]; });
    lp.value = state.layer;
    paint();
    if (sel) select(sel, false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
