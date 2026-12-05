/* Texas District Social Studies Materials — lab app.
   APP_VERSION bumps on every release; each layer and the data model carry their own version. */
(function () {
  "use strict";
  var APP_VERSION = "0.1.0-lab", RELEASED = "5 December 2026", BOUNDARY_VERSION = "1.0";
  var M = window.TX_MAP, DATA = window.TX_DATA, D = DATA.districts;
  var GREY = "#c9ced5", OUT = "#eef0f3";
  var SHORT = {
    "015-901": "Alamo Hts", "015-904": "Harlandale", "015-905": "Edgewood", "015-906": "Randolph", "015-907": "SAISD",
    "015-908": "South San", "015-909": "Somerset", "015-910": "North East", "015-911": "East Central", "015-912": "Southwest",
    "015-913": "Lackland", "015-914": "Fort Sam", "015-915": "Northside", "015-916": "Judson", "015-917": "Southside", "130-901": "Boerne"
  };
  var LPOS = { "015-916": [546, 222], "130-901": [258, 32], "015-908": [355, 417], "015-904": [455, 421] };
  var NOLABEL = { "015-901": 1, "015-906": 1, "015-913": 1, "015-914": 1 };
  var PILOT = Object.keys(D).filter(function (k) { return !D[k].outside; });
  var CLICKABLE = Object.keys(D);

  function mainOf(band) { return function (k) { var d = D[k]; return d && d.main && d.main[band] ? d.main[band] : null; }; }
  var LAYERS = {
    found: { title: "What was found", version: "1.0", note: "Whether a public copy of the district's social studies materials list was found.",
      classes: [
        { key: "full", label: "All grade bands (2025–26 form)", color: "#0072B2" },
        { key: "partial", label: "Some grade bands or an older form", color: "#56B4E9" },
        { key: "none", label: "Not found yet", color: GREY }
      ], value: function (k) { return D[k] ? D[k].status : null; } },
    k5: { title: "Main K–5 material", version: "1.0", note: "Core (full-subject) K–5 social studies material named by the district.",
      classes: [
        { key: "Studies Weekly", label: "Studies Weekly", color: "#E69F00" },
        { key: "Savvas myWorld", label: "Savvas myWorld", color: "#009E73" },
        { key: null, label: "Not found yet", color: GREY }
      ], value: mainOf("k5") },
    g68: { title: "Main 6–8 publisher", version: "1.0", note: "Core grades 6–8 social studies publisher named by the district.",
      classes: [
        { key: "McGraw Hill", label: "McGraw Hill", color: "#CC79A7" },
        { key: "HMH", label: "HMH (Houghton Mifflin Harcourt)", color: "#0072B2" },
        { key: null, label: "Not found yet", color: GREY }
      ], value: mainOf("g68") },
    g912: { title: "Main 9–12 publisher", version: "1.0", note: "Main grades 9–12 social studies publisher(s) named by the district.",
      classes: [
        { key: "McGraw Hill", label: "McGraw Hill", color: "#CC79A7" },
        { key: "McGraw Hill and HMH", label: "McGraw Hill and HMH", color: "#D55E00" },
        { key: null, label: "Not found yet", color: GREY }
      ], value: mainOf("g912") }
  };
  var ORDER = ["found", "k5", "g68", "g912"];
  var state = { layer: "found", selected: null, hl: null };
  var NS = "http://www.w3.org/2000/svg", shapes = {}, labels = {}, ringSel, ringFocus, tipEl;

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (a) {
      if (a === "text") e.textContent = attrs[a]; else if (a.indexOf("on") === 0) e.addEventListener(a.slice(2), attrs[a]); else e.setAttribute(a, attrs[a]);
    });
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function svgEl(tag, attrs) { var e = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (a) { e.setAttribute(a, attrs[a]); }); return e; }
  function link(s) { return el("a", { href: s.url, target: "_blank", rel: "noopener", text: s.label }); }
  function badge(v) { return el("span", { "class": "ver", text: "v" + v }); }
  function nm(k) { return M.districts[k].name; }
  function cls(layer, k) { var L = LAYERS[layer], v = L.value(k); for (var i = 0; i < L.classes.length; i++) if (L.classes[i].key === v) return L.classes[i]; return null; }
  function textOn(hex) { var c = hex.replace("#", ""), r = parseInt(c.substr(0, 2), 16) / 255, g = parseInt(c.substr(2, 2), 16) / 255, b = parseInt(c.substr(4, 2), 16) / 255;
    function f(x) { return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); } var Lm = .2126 * f(r) + .7152 * f(g) + .0722 * f(b); return Lm > .25 ? "#111" : "#fff"; }
  function announce(m) { var a = document.getElementById("live"); a.textContent = ""; setTimeout(function () { a.textContent = m; }, 30); }

  /* ---------- Map ---------- */
  function buildMap() {
    var svg = svgEl("svg", { viewBox: "0 0 " + M.w + " " + M.h, "class": "txmap", role: "group", "aria-label": "Map of school districts in and around Bexar County. Use Tab to move between pilot districts and Enter to choose one." });
    var g = svgEl("g", {}), gl = svgEl("g", { "aria-hidden": "true" });
    var keys = Object.keys(M.districts).sort(function (a, b) { return (D[a] ? 1 : 0) - (D[b] ? 1 : 0); });
    keys.forEach(function (k) {
      var info = M.districts[k], inPilot = !!D[k];
      var p = svgEl("path", { d: info.d, "class": "dist" + (inPilot ? "" : " out"), "data-k": k });
      if (inPilot) {
        p.setAttribute("tabindex", "0"); p.setAttribute("role", "button");
        p.addEventListener("click", function () { select(k, true); });
        p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(k, true); } });
        p.addEventListener("focus", function () { ringFocus.setAttribute("d", info.d); });
        p.addEventListener("blur", function () { ringFocus.setAttribute("d", ""); });
      } else p.setAttribute("aria-hidden", "true");
      p.addEventListener("mousemove", function (e) { tip(k, e); }); p.addEventListener("mouseleave", untip);
      g.appendChild(p); shapes[k] = p;
      if (inPilot && !NOLABEL[k]) { var pos = LPOS[k] || [info.cx, info.cy + 4], t = svgEl("text", { x: pos[0], y: pos[1], "class": "dlab" }); t.textContent = SHORT[k]; gl.appendChild(t); labels[k] = t; }
    });
    svg.appendChild(g);
    svg.appendChild(svgEl("path", { d: M.county, "class": "county", "aria-hidden": "true" }));
    svg.appendChild(gl);
    ringSel = svgEl("path", { "class": "ring r-sel", d: "", "aria-hidden": "true" }); ringFocus = svgEl("path", { "class": "ring r-focus", d: "", "aria-hidden": "true" });
    svg.appendChild(ringSel); svg.appendChild(ringFocus);
    document.getElementById("map").appendChild(svg);
  }
  function paint() {
    var L = LAYERS[state.layer];
    Object.keys(shapes).forEach(function (k) {
      var p = shapes[k];
      if (!D[k]) { p.setAttribute("fill", OUT); return; }
      var c = cls(state.layer, k), col = c ? c.color : GREY;
      p.setAttribute("fill", col);
      p.classList.toggle("dim", !!state.hlSet && (c ? c.key : null) !== state.hl);
      if (labels[k]) { labels[k].setAttribute("fill", textOn(col)); labels[k].setAttribute("stroke", textOn(col) === "#fff" ? "rgba(0,0,0,.45)" : "rgba(255,255,255,.75)"); }
      p.setAttribute("aria-label", nm(k) + (D[k].outside ? " (next to the pilot area)" : "") + ". " + L.title + ": " + (c ? c.label : "Not found yet") + (state.selected === k ? ". Selected." : ""));
    });
    buildLegend();
  }
  function tip(k, e) {
    var c = D[k] ? cls(state.layer, k) : null, box = document.getElementById("map").getBoundingClientRect();
    tipEl.innerHTML = ""; tipEl.appendChild(el("strong", { text: nm(k) }));
    tipEl.appendChild(document.createTextNode(D[k] ? (c ? c.label : "Not found yet") : "Outside the pilot"));
    tipEl.hidden = false; tipEl.style.left = Math.min(e.clientX - box.left + 12, box.width - 230) + "px"; tipEl.style.top = (e.clientY - box.top + 12) + "px";
  }
  function untip() { tipEl.hidden = true; }

  /* ---------- Legend ---------- */
  function buildLegend() {
    var L = LAYERS[state.layer], lg = document.getElementById("legend"); lg.innerHTML = "";
    lg.appendChild(el("div", { "class": "lg-head" }, [el("h2", { id: "legend-title", text: L.title }), badge(L.version)]));
    var ul = el("ul", { "class": "lg-list", "aria-labelledby": "legend-title" });
    L.classes.forEach(function (c) {
      var n = PILOT.filter(function (k) { var x = cls(state.layer, k); return x ? x.key === c.key : c.key === null; }).length;
      var b = el("button", { type: "button", "class": "lg-item", "aria-pressed": String(state.hl === c.key && state.hl !== undefined && state.hlSet === true),
        onclick: function () { if (state.hlSet && state.hl === c.key) { state.hl = null; state.hlSet = false; } else { state.hl = c.key; state.hlSet = true; } paintHl(); announce(state.hlSet ? "Highlighting " + c.label : "Highlight cleared"); } },
        [el("span", { "class": "sw", style: "background:" + c.color, "aria-hidden": "true" }), c.label + " ", el("span", { "class": "lg-n", text: String(n) })]);
      ul.appendChild(el("li", null, [b]));
    });
    lg.appendChild(ul);
    lg.appendChild(el("p", { "class": "lg-note", text: L.note + " Counts are the 15 Bexar County districts. Pale grey districts are outside the pilot; the dashed line is Bexar County." }));
  }
  function paintHl() {
    Object.keys(shapes).forEach(function (k) {
      if (!D[k]) return; var c = cls(state.layer, k), key = c ? c.key : null;
      shapes[k].classList.toggle("dim", !!state.hlSet && key !== state.hl);
    });
    buildLegend();
  }

  /* ---------- Panel ---------- */
  function band(title, b) {
    var w = el("div", { "class": "band" }, [el("h4", { text: title })]);
    if (!b) { w.appendChild(el("p", { "class": "muted small", text: "Not found in the district's public documents." })); return w; }
    if (b.full && b.full.length) { w.appendChild(el("span", { "class": "lbl", text: "Core" })); w.appendChild(el("ul", null, b.full.map(function (x) { return el("li", { text: x }); }))); }
    if (b.supp && b.supp.length) { w.appendChild(el("span", { "class": "lbl", text: "Supplemental" })); w.appendChild(el("ul", null, b.supp.map(function (x) { return el("li", { text: x }); }))); }
    if ((!b.full || !b.full.length) && (!b.supp || !b.supp.length)) w.appendChild(el("p", { "class": "muted small", text: "None listed." }));
    return w;
  }
  function statusText(s) { return s === "full" ? "All grade bands found" : s === "partial" ? "Partly found" : "Not found yet"; }
  function stateCard() {
    var c = el("section", { "class": "card state", "aria-labelledby": "st-h" }, [el("h3", { id: "st-h", text: "Texas context (same for every district)" })]);
    var ul = el("ul", { "class": "bul" });
    DATA.state.forEach(function (s) { ul.appendChild(el("li", null, [s.text + " ", el("span", { "class": "small" }, ["(", link(s.src), ")"])])); });
    c.appendChild(ul); return c;
  }
  function renderPanel(k, focus) {
    var P = document.getElementById("panel-body"); P.innerHTML = "";
    if (!k) {
      P.appendChild(el("div", { "class": "intro" }, [el("h2", { text: "Choose a district" }),
        el("p", { text: "Select a district on the map, from the list, or in the table view to see the social studies materials it names for K–5, 6–8 and 9–12, with the source document." })]));
      P.appendChild(stateCard()); return;
    }
    var d = D[k], h = el("h2", { id: "panel-title", tabindex: "-1", text: nm(k) });
    P.appendChild(h);
    var facts = el("dl", { "class": "facts" }, [el("dt", { text: "TEA district number" }), el("dd", { text: k }),
      el("dt", { text: "Status" }), el("dd", null, [el("span", { "class": "status", text: statusText(d.status) })])]);
    if (d.year) { facts.appendChild(el("dt", { text: "School year" })); facts.appendChild(el("dd", { text: d.year })); }
    if (d.outside) { facts.appendChild(el("dt", { text: "Note" })); facts.appendChild(el("dd", { text: "Next to the pilot area (mostly outside Bexar County)." })); }
    P.appendChild(el("section", { "class": "card" }, [facts]));
    var m = el("section", { "class": "card mat", "aria-labelledby": "mat-h" }, [el("div", { "class": "sec-head" }, [el("h3", { id: "mat-h", text: "Social studies materials" }), badge(DATA.version)])]);
    if (d.status === "none") {
      m.appendChild(el("p", { text: "No public copy of this district's social studies materials list was found yet. The district's board approves one each year, so it can be requested from the district or from TEA." }));
      if (d.board) m.appendChild(el("p", { "class": "small" }, [link({ label: "District board meeting papers", url: d.board })]));
    } else {
      m.appendChild(band("Grades K–5", d.k5)); m.appendChild(band("Grades 6–8", d.g68)); m.appendChild(band("Grades 9–12", d.g912));
      if (d.note) m.appendChild(el("p", { "class": "muted small", text: d.note }));
      var sl = el("ul", { "class": "srclist" }); (d.sources || []).forEach(function (s) { sl.appendChild(el("li", null, [link(s)])); });
      m.appendChild(el("h4", { text: "Source" })); m.appendChild(sl);
    }
    P.appendChild(m);
    P.appendChild(stateCard());
    P.appendChild(el("p", { "class": "muted small", text: "Materials can change during a year and a listed product may not be used in every classroom. Check with the district before relying on a detail. Checked " + DATA.checked + "." }));
    if (focus) h.focus({ preventScroll: true });
  }
  function select(k, fromMap) {
    state.selected = k; document.getElementById("distPick").value = k || "";
    ringSel.setAttribute("d", k ? M.districts[k].d : "");
    try { history.replaceState(null, "", "#" + (k || "") + (state.layer !== "found" ? "&layer=" + state.layer : "")); } catch (e) {}
    paint(); renderPanel(k, fromMap);
    if (k) announce(nm(k) + " selected. " + statusText(D[k].status) + ".");
  }

  /* ---------- Table & About ---------- */
  function joinBand(b) { if (!b) return "Not found"; var a = (b.full || []).join("; "), s = (b.supp || []).join("; "); return (a ? a : "—") + (s ? " | Supplemental: " + s : ""); }
  function buildTable() {
    var t = document.getElementById("allTable");
    t.appendChild(el("thead", null, [el("tr", null, ["District", "Status", "Year", "K–5", "6–8", "9–12"].map(function (x) { return el("th", { scope: "col", text: x }); }))]));
    var tb = el("tbody");
    Object.keys(D).sort(function (a, b) { return nm(a).localeCompare(nm(b)); }).forEach(function (k) {
      var d = D[k];
      tb.appendChild(el("tr", null, [el("th", { scope: "row" }, [el("button", { type: "button", "class": "linkbtn", text: nm(k) + (d.outside ? " (neighbour)" : ""), onclick: function () { closeDialog("tableDlg"); select(k, false); document.getElementById("panel-title").focus(); } })]),
        el("td", { text: statusText(d.status) }), el("td", { text: d.year || "—" }),
        el("td", { text: d.status === "none" ? "Not found" : joinBand(d.k5) }), el("td", { text: d.status === "none" ? "Not found" : joinBand(d.g68) }), el("td", { text: d.status === "none" ? "Not found" : joinBand(d.g912) })]));
    });
    t.appendChild(tb);
  }
  function buildAbout() {
    document.getElementById("appVer").textContent = "v" + APP_VERSION;
    document.getElementById("checked").textContent = DATA.checked;
    var tb = document.getElementById("verBody");
    function row(a, b, c, d) { tb.appendChild(el("tr", null, [el("th", { scope: "row", text: a }), el("td", { text: b }), el("td", null, c), el("td", { text: d })])); }
    row("App", "v" + APP_VERSION, [document.createTextNode("Released " + RELEASED)], "Interface, map and logic");
    row("District social studies materials", "v" + DATA.version, [document.createTextNode("Each district's own documents (linked in its panel)")], "Checked " + DATA.checked);
    ORDER.forEach(function (k) { row("Layer: " + LAYERS[k].title, "v" + LAYERS[k].version, [document.createTextNode("District social studies materials data")], LAYERS[k].note); });
    row("District boundaries", "v" + BOUNDARY_VERSION, [link({ label: "TEA: School Districts 2026 (Texas Legislative Council, 2025–26 school year)", url: "https://www.arcgis.com/home/item.html?id=9b888324392d40999ff63f5790ac8c8c" })], "Simplified for display; not legal boundaries");
    row("Bexar County outline", "v1.0", [link({ label: "TxDOT: Texas County Boundaries", url: "https://www.arcgis.com/home/item.html?id=9b2eb7d232584572ad53bad41c76b04d" })], "Simplified for display");
  }
  var lastFocus = null;
  function openDialog(id) { var d = document.getElementById(id); lastFocus = document.activeElement; if (d.showModal) d.showModal(); else d.setAttribute("open", ""); d.querySelector("h2").focus(); }
  function closeDialog(id) { var d = document.getElementById(id); if (d.close) d.close(); else d.removeAttribute("open"); if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); }

  function setLayer(k) {
    state.layer = k; state.hl = null; state.hlSet = false; document.getElementById("layerPick").value = k;
    try { history.replaceState(null, "", "#" + (state.selected || "") + (k !== "found" ? "&layer=" + k : "")); } catch (e) {}
    paint(); paintHl();
  }
  function init() {
    tipEl = document.getElementById("tip");
    var lp = document.getElementById("layerPick");
    ORDER.forEach(function (k) { lp.appendChild(el("option", { value: k, text: LAYERS[k].title + " (v" + LAYERS[k].version + ")" })); });
    lp.addEventListener("change", function () { setLayer(lp.value); announce("Map now shows: " + LAYERS[lp.value].title); });
    var dp = document.getElementById("distPick");
    CLICKABLE.sort(function (a, b) { return nm(a).localeCompare(nm(b)); }).forEach(function (k) { dp.appendChild(el("option", { value: k, text: nm(k) + (D[k].outside ? " (neighbour)" : "") })); });
    dp.addEventListener("change", function () { select(dp.value || null, false); });
    buildMap(); buildTable(); buildAbout();
    document.getElementById("btnTable").addEventListener("click", function () { openDialog("tableDlg"); });
    document.getElementById("btnAbout").addEventListener("click", function () { openDialog("aboutDlg"); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-close]"), function (b) { b.addEventListener("click", function () { closeDialog(b.getAttribute("data-close")); }); });
    var sel = null;
    (location.hash || "").replace("#", "").split("&").forEach(function (p) { if (D[p]) sel = p; var m = p.match(/^layer=(\w+)$/); if (m && LAYERS[m[1]]) state.layer = m[1]; });
    lp.value = state.layer; paint();
    if (sel) select(sel, false); else renderPanel(null);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
