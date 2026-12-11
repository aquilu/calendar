(function () {
  "use strict";
  var DATA = window.HOLIDAY_DATA, C = window.Countries, ICS = window.CalendarICS, CAT = window.HolidayCategories, LW = window.LongWeekends;
  var TYPE_ORDER = ["patria", "religiosa", "civica", "otro"];
  var TYPE_INFO = {
    patria: { icon: "🏛", label: "Fecha patria", plural: "Patrias" },
    religiosa: { icon: "✝", label: "Religiosa", plural: "Religiosas" },
    civica: { icon: "", label: "Cívica", plural: "Cívicas y sociales" },
    otro: { icon: "", label: "Sin clasificar", plural: "Otras" }
  };
  function typeOf(h) { return h.category || "otro"; }
  var STORE = "feriados-america:v2";
  var PALETTE = ["#0b8043", "#d50000", "#3f51b5", "#f4511e", "#8e24aa", "#039be5", "#e4c441",
                 "#e67c73", "#33b679", "#616161", "#7986cb", "#795548", "#f6bf26", "#009688"];
  var MONTHS = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  var DOW_HEAD = ["LUN","MAR","MIÉ","JUE","VIE","SÁB","DOM"];
  var DOW_MINI = ["L","M","M","J","V","S","D"];
  var DOW_LONG = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  var TYPE_ES = { Public: "oficial", Bank: "bancario", School: "escolar", Authorities: "gobierno", Optional: "opcional", Observance: "conmemorativo" };
  var VIEWS = { mes: true, ano: true, agenda: true };
  var YEARS = DATA.years, MIN = YEARS[0], MAX = YEARS[YEARS.length - 1];
  var VERIFIED = DATA.verified || YEARS;
  var CALC_TEXT = "fechas calculadas con las reglas vigentes de cada país; pendientes de verificar con fuentes oficiales.";
  var HOSTED = /^https?:$/.test(location.protocol);
  var SVG_KEBAB = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/></svg>';
  var SVG_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var SVG_LEFT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
  var SVG_RIGHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';

  // ---------- utilidades ----------
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function btn(cls, text, label) {
    var b = el("button", cls, text); b.type = "button";
    if (label) b.setAttribute("aria-label", label);
    return b;
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function iso(y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); }
  function isoOf(dt) { return iso(dt.getFullYear(), dt.getMonth(), dt.getDate()); }
  function parse(date) { var p = date.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function longDate(date) { var d = parse(date); return cap(DOW_LONG[d.getDay()]) + ", " + d.getDate() + " de " + MONTHS[d.getMonth()] + " de " + d.getFullYear(); }
  function textOn(hex) {
    var n = parseInt(hex.slice(1), 16);
    var lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return lum > 0.6 ? "#202124" : "#ffffff";
  }
  function setColor(node, color) { node.style.setProperty("--c", color); node.style.setProperty("--on", textOn(color)); }
  var now = new Date();
  var TODAY = isoOf(now);
  function has(code) { return !!DATA.countries[code]; }
  function cname(code) { return DATA.countries[code].name; }
  function isOfficial(h) { return h.global && h.types.indexOf("Public") !== -1; }
  function labelFor(h) {
    if (isOfficial(h)) return null;
    if (!h.global) return "regional" + (h.counties && h.counties.length ? ": " + h.counties.map(function (c) { return c.replace(/^[A-Z]{2}-/, ""); }).join(", ") : "");
    return h.types.map(function (t) { return TYPE_ES[t] || t; }).join(", ");
  }

  // ---------- estado ----------
  function freeColor(layers) {
    var used = layers.map(function (l) { return l.color.toLowerCase(); });
    for (var i = 0; i < PALETTE.length; i++) if (used.indexOf(PALETTE[i]) === -1) return PALETTE[i];
    return PALETTE[layers.length % PALETTE.length];
  }
  function defaultLayers(codes) {
    // Colores fijos para los 7 originales (no cambian a quien ya los conoce); los demás toman los libres.
    var fixed = { MX: "#0b8043", CO: "#d50000", CR: "#3f51b5", GT: "#f4511e", US: "#8e24aa", NI: "#039be5", PA: "#e4c441" };
    var out = [];
    codes.filter(has).forEach(function (c) { out.push({ code: c, color: fixed[c] || "", visible: true }); });
    out.forEach(function (l) { if (!l.color) l.color = freeColor(out.filter(function (x) { return x.color; })); });
    return out;
  }
  function currentPeriod() {
    var y = now.getFullYear();
    if (y < MIN || y > MAX) return { year: MIN, month: 0 };
    return { year: y, month: now.getMonth() };
  }
  function clamp(st) {
    if (!(st.month >= 0 && st.month <= 11)) st.month = 0;
    if (st.year < MIN) { st.year = MIN; st.month = 0; }
    if (st.year > MAX) { st.year = MAX; st.month = 11; }
  }
  function applyHash(st, hash) {
    var parts = hash.replace(/^#\/?/, "").split("/");
    if (VIEWS[parts[0]]) st.view = parts[0];
    var m = /^(\d{4})-(\d{2})$/.exec(parts[1] || "");
    if (m) { st.year = +m[1]; st.month = +m[2] - 1; }
    if (parts[2]) {
      var codes = parts[2].split(",").map(function (c) { return c.toUpperCase(); }).filter(has);
      if (codes.length) {
        var prev = {};
        st.layers.forEach(function (l) { prev[l.code] = l; });
        var hidden = st.layers.filter(function (l) { return codes.indexOf(l.code) === -1; })
          .map(function (l) { return { code: l.code, color: l.color, visible: false }; });
        st.layers = codes.map(function (c, i) {
          return { code: c, color: prev[c] ? prev[c].color : PALETTE[i % PALETTE.length], visible: true };
        }).concat(hidden);
      }
    }
    clamp(st);
  }
  function load() {
    var p = currentPeriod();
    var st = { view: "mes", year: p.year, month: p.month, showAll: false, layers: defaultLayers(C.DEFAULT_LAYERS),
      types: { patria: true, religiosa: true, civica: true, otro: true }, breaks: true };
    try {
      var s = JSON.parse(localStorage.getItem(STORE));
      if (s && Array.isArray(s.layers)) {
        st.layers = s.layers.filter(function (l) { return l && has(l.code) && /^#[0-9a-f]{6}$/i.test(l.color); });
        // Países que se volvieron base después de la última visita: se agregan una vez.
        var seenBase = Array.isArray(s.base) ? s.base : ["MX", "CO", "CR", "GT", "US", "NI", "PA"];
        C.DEFAULT_LAYERS.forEach(function (code) {
          if (seenBase.indexOf(code) === -1 && has(code) && !st.layers.some(function (l) { return l.code === code; })) {
            st.layers.push({ code: code, color: freeColor(st.layers), visible: true });
          }
        });
        st.showAll = !!s.showAll;
        if (s.types && typeof s.types === "object") TYPE_ORDER.forEach(function (t) { st.types[t] = s.types[t] !== false; });
        if (VIEWS[s.view]) st.view = s.view;
        st.breaks = s.breaks !== false;
      }
    } catch (e) { /* sin estado guardado: se usan los valores de fábrica */ }
    applyHash(st, location.hash);
    return st;
  }
  var state = load();
  function hashFor() {
    return "#/" + state.view + "/" + state.year + "-" + pad(state.month + 1) + "/" +
      state.layers.filter(function (l) { return l.visible; }).map(function (l) { return l.code; }).join(",");
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify({ view: state.view, showAll: state.showAll, layers: state.layers, types: state.types, breaks: state.breaks, base: C.DEFAULT_LAYERS })); } catch (e) {}
    var h = hashFor();
    if (location.hash !== h) history.replaceState(null, "", h);
  }
  function nextColor() { return freeColor(state.layers); }

  // ---------- datos ----------
  function holidaysOf(code, year) {
    var p = String(year);
    return DATA.countries[code].holidays.filter(function (h) {
      return (year == null || h.date.slice(0, 4) === p) && (state.showAll || isOfficial(h)) && state.types[typeOf(h)];
    });
  }
  function buildIndex() {
    var map = {};
    state.layers.forEach(function (l) {
      if (!l.visible) return;
      holidaysOf(l.code, null).forEach(function (h) { (map[h.date] = map[h.date] || []).push({ layer: l, h: h }); });
    });
    Object.keys(map).forEach(function (k) {
      map[k].sort(function (a, b) { return isOfficial(b.h) - isOfficial(a.h); });
    });
    return map;
  }
  // Fines de semana largos y puentes de las capas visibles. Se calculan con todos los
  // feriados oficiales del país, sin importar los filtros: un día libre es libre aunque se oculte.
  var breaksCache = {};
  function breaksOf(code) {
    if (!breaksCache[code]) breaksCache[code] = LW.analyze(DATA.countries[code].holidays.filter(isOfficial));
    return breaksCache[code];
  }
  function eachDay(start, end, fn) {
    for (var d = parse(start); isoOf(d) <= end; d.setDate(d.getDate() + 1)) fn(isoOf(d));
  }
  function buildBreaks() {
    var out = { long: {}, bridge: {} };
    if (!state.breaks || !LW) return out;
    state.layers.forEach(function (l) {
      if (!l.visible) return;
      var r = breaksOf(l.code);
      r.longWeekends.forEach(function (w) {
        eachDay(w.start, w.end, function (date) { (out.long[date] = out.long[date] || []).push({ layer: l, run: w }); });
      });
      r.bridges.forEach(function (b) { (out.bridge[b.date] = out.bridge[b.date] || []).push({ layer: l, bridge: b }); });
    });
    return out;
  }
  function shortDate(date) { var d = parse(date); return DOW_LONG[d.getDay()] + " " + d.getDate() + " de " + MONTHS[d.getMonth()]; }
  function rangeText(start, end) { return "del " + shortDate(start) + " al " + shortDate(end); }
  function longText(w) { return "Fin de semana largo de " + w.days + " días, " + rangeText(w.start, w.end); }
  function bridgeText(b) { return "Puente: si tomas el " + shortDate(b.date) + ", descansas " + b.days + " días, " + rangeText(b.start, b.end); }
  function breakNotes(code, date) {
    if (!state.breaks || !LW) return [];
    var r = breaksOf(code), out = [];
    r.longWeekends.forEach(function (w) { if (w.start <= date && date <= w.end) out.push({ icon: "🏖", text: longText(w) }); });
    r.bridges.forEach(function (b) { if (b.start <= date && date <= b.end) out.push({ icon: "🌉", text: bridgeText(b) }); });
    return out;
  }
  function bridgeChip(list, date) {
    var b = btn("bridge-chip");
    b.append(el("span", "chip-type", "🌉"), el("span", "chip-text", "Puente " + list.map(function (x) { return C.flag(x.layer.code); }).join("")));
    var names = list.map(function (x) { return cname(x.layer.code); }).join(", ");
    b.setAttribute("aria-label", "Puente en " + names + ", " + longDate(date));
    b.title = "Puente en " + names;
    b.addEventListener("click", function (e) { e.stopPropagation(); openBridge(b, list, date); });
    return b;
  }
  function openBridge(anchor, list, date) {
    var box = el("div", "ev");
    box.append(closeBtn());
    var r1 = el("div", "ev-row");
    var t = el("div");
    t.append(el("h3", "ev-title", "Puente"), el("p", "ev-date", longDate(date)));
    r1.append(el("span", "ev-icon", "🌉"), t);
    box.append(r1);
    list.forEach(function (x) {
      var r = el("div", "ev-row");
      var sq = el("span", "ev-color"); setColor(sq, x.layer.color);
      r.append(sq, el("span", null, C.flag(x.layer.code) + " " + cname(x.layer.code) + ": día hábil entre feriado y fin de semana. Si lo tomas, descansas " +
        x.bridge.days + " días, " + rangeText(x.bridge.start, x.bridge.end) + "."));
      box.append(r);
    });
    openPopover(anchor, box, "Puente");
  }
  function subUrl(code) { return new URL("ics/" + code + ".ics", location.href.split("#")[0]).href; }
  function gcalUrl(code) { return "https://calendar.google.com/calendar/render?cid=" + encodeURIComponent(subUrl(code).replace(/^https?:\/\//, "webcal://")); }

  // ---------- aviso y copiar ----------
  var toastTimer;
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function copy(text, okMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, function () { window.prompt("Copia el enlace:", text); });
    } else {
      window.prompt("Copia el enlace:", text);
    }
  }

  // ---------- popover ----------
  var pop = $("popover"), popAnchor = null;
  function openPopover(anchor, content, label) {
    closePopover(true);
    pop.textContent = "";
    pop.append(content);
    pop.setAttribute("aria-label", label || "");
    pop.hidden = false;
    popAnchor = anchor;
    if (anchor.hasAttribute("aria-expanded")) anchor.setAttribute("aria-expanded", "true");
    var r = anchor.getBoundingClientRect();
    var w = pop.offsetWidth, h = pop.offsetHeight;
    var left = r.left;
    if (left + w > window.innerWidth - 8) left = Math.max(8, window.innerWidth - w - 8);
    var top = r.bottom + 4;
    if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 4);
    pop.style.left = left + "px"; pop.style.top = top + "px";
    var f = pop.querySelector("button, a, input, select");
    if (f) f.focus();
  }
  function closePopover(silent) {
    if (pop.hidden) return;
    pop.hidden = true;
    var a = popAnchor; popAnchor = null;
    if (a && a.hasAttribute("aria-expanded")) a.setAttribute("aria-expanded", "false");
    if (!silent && a && document.contains(a)) a.focus();
  }
  function closeBtn() {
    var b = btn("icon-btn pop-close", null, "Cerrar");
    b.innerHTML = SVG_CLOSE;
    b.addEventListener("click", function () { closePopover(); });
    return b;
  }
  document.addEventListener("mousedown", function (e) {
    if (!pop.hidden && !pop.contains(e.target) && !(popAnchor && popAnchor.contains(e.target))) closePopover(true);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closePopover(); document.body.classList.remove("nav-open"); $("scrim").hidden = true; }
  });
  var resizeTimer;
  window.addEventListener("resize", function () {
    closePopover(true);
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { if (state.view === "mes") update(); else renderHeader(); }, 150);
  });

  function openEvent(anchor, it, date) {
    var h = it.h, l = it.layer;
    var box = el("div", "ev");
    box.append(closeBtn());
    var r1 = el("div", "ev-row");
    var sq = el("span", "ev-color"); setColor(sq, l.color);
    var t = el("div");
    t.append(el("h3", "ev-title", h.localName), el("p", "ev-date", longDate(date)));
    if (h.name && h.name !== h.localName) t.append(el("div", "ev-sub", h.name));
    r1.append(sq, t);
    var r2 = el("div", "ev-row");
    r2.append(el("span", "ev-icon", C.flag(l.code)), el("span", null, cname(l.code)));
    var r3 = el("div", "ev-row");
    var lab = labelFor(h);
    r3.append(el("span", "ev-icon", "•"), el("span", "tag" + (lab ? "" : " ok"), lab ? "No oficial · " + lab : "Feriado oficial"));
    var info = TYPE_INFO[typeOf(h)];
    var r4 = el("div", "ev-row");
    r4.append(el("span", "ev-icon", info.icon || "◦"), el("span", null, "Tipo: " + info.label));
    var r5 = el("div", "ev-row");
    var tz = C.TZ && C.TZ[l.code];
    var zoneText = h.from ? "Desde las " + h.from + " (hora de " + cname(l.code) + (tz ? ", " + tz : "") + ")"
      : "Todo el día" + (tz ? " · zona " + tz : l.code === "US" ? " · varias zonas horarias" : "");
    r5.append(el("span", "ev-icon", "🕒"), el("span", null, zoneText));
    box.append(r1, r2, r3, r4, r5);
    breakNotes(l.code, date).forEach(function (n) {
      var rb = el("div", "ev-row");
      rb.append(el("span", "ev-icon", n.icon), el("span", null, n.text));
      box.append(rb);
    });
    if (h.calculated) {
      var r6 = el("div", "ev-row");
      r6.append(el("span", "ev-icon", "ⓘ"), el("span", "ev-sub", "Fecha calculada: " + CALC_TEXT.replace(/^fechas calculadas /, "")));
      box.append(r6);
    }
    openPopover(anchor, box, h.localName);
  }
  function openDay(anchor, date, items) {
    var d = parse(date);
    var box = el("div", "day-pop");
    box.append(closeBtn());
    box.append(el("h3", null, DOW_LONG[d.getDay()].slice(0, 3)), el("div", "big", String(d.getDate())));
    if (!items || !items.length) box.append(el("p", "empty", "Sin feriados en las capas visibles"));
    (items || []).forEach(function (it) { box.append(chip(it, date)); });
    openPopover(anchor, box, longDate(date));
  }
  function openLayerMenu(anchor, l) {
    var box = el("div", "menu");
    var sw = el("div", "menu-sw");
    PALETTE.forEach(function (c) {
      var b = btn("sw" + (c.toLowerCase() === l.color.toLowerCase() ? " sel" : ""), null, "Color " + c);
      setColor(b, c);
      b.addEventListener("click", function () { l.color = c; closePopover(); update(); });
      sw.append(b);
    });
    var custom = el("input", "sw-custom"); custom.type = "color"; custom.value = l.color;
    custom.setAttribute("aria-label", "Otro color"); custom.title = "Otro color";
    custom.addEventListener("change", function () { l.color = custom.value; closePopover(); update(); });
    sw.append(custom);
    box.append(sw);
    function item(text, fn) {
      var b = btn("menu-item", text);
      b.addEventListener("click", function () { closePopover(); fn(); });
      box.append(b);
    }
    item("Mostrar solo esta capa", function () { state.layers.forEach(function (x) { x.visible = x === l; }); update(); });
    item("Descargar .ics (" + MIN + "–" + MAX + ")", function () { downloadICS(l.code); });
    box.append(el("div", "menu-sep"));
    if (HOSTED) {
      item("Copiar enlace de suscripción", function () { copy(subUrl(l.code), "Enlace de suscripción copiado"); });
      var a = el("a", "menu-item", "Agregar a Google Calendar");
      a.href = gcalUrl(l.code); a.target = "_blank"; a.rel = "noopener";
      a.addEventListener("click", function () { closePopover(true); });
      box.append(a);
      box.append(el("p", "menu-note", "La suscripción trae los feriados oficiales y se actualiza sola cuando cambian los datos."));
    } else {
      box.append(el("p", "menu-note", "Los enlaces de suscripción funcionan cuando la página está publicada."));
    }
    box.append(el("div", "menu-sep"));
    item("Quitar capa", function () { state.layers.splice(state.layers.indexOf(l), 1); update(); });
    openPopover(anchor, box, "Opciones de " + cname(l.code));
  }
  function openSubscribeAll(anchor) {
    var box = el("div", "menu");
    var base = C.DEFAULT_LAYERS.filter(has);
    box.append(el("p", "menu-note", "Un solo calendario con los feriados oficiales de " +
      base.map(cname).join(", ") + ". Cada evento lleva la bandera y el país en el título."));
    function item(text, fn) {
      var b = btn("menu-item", text);
      b.addEventListener("click", function () { closePopover(); fn(); });
      box.append(b);
    }
    function link(text, href, blank) {
      var a = el("a", "menu-item", text); a.href = href;
      if (blank) { a.target = "_blank"; a.rel = "noopener"; }
      a.addEventListener("click", function () { closePopover(true); });
      box.append(a);
    }
    if (HOSTED) {
      link("Agregar a Google Calendar", gcalUrl("todos"), true);
      link("Abrir en Apple Calendar u Outlook", subUrl("todos").replace(/^https?:\/\//, "webcal://"));
      item("Copiar enlace de suscripción", function () { copy(subUrl("todos"), "Enlace de suscripción copiado"); });
    } else {
      box.append(el("p", "menu-note", "Los enlaces de suscripción funcionan cuando la página está publicada."));
    }
    box.append(el("div", "menu-sep"));
    item("Descargar .ics de las capas visibles", downloadVisible);
    box.append(el("p", "menu-note", "Si prefieres colores distintos por país, suscríbete a cada capa desde su menú ⋮."));
    openPopover(anchor, box, "Suscribirse a todos");
  }
  function downloadVisible() {
    var vis = state.layers.filter(function (l) { return l.visible; });
    if (!vis.length) { toast("No hay capas visibles"); return; }
    var text = ICS.buildCombinedICS({
      name: "Feriados de América",
      countries: vis.map(function (l) { return { code: l.code, countryName: cname(l.code), flag: C.flag(l.code), tz: C.TZ[l.code], holidays: holidaysOf(l.code, null) }; })
    });
    saveFile(text, "feriados-america-" + MIN + "-" + MAX + ".ics");
  }
  function saveFile(text, name) {
    var a = el("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function downloadICS(code) {
    saveFile(ICS.buildICS({ code: code, countryName: cname(code), tz: C.TZ[code], holidays: holidaysOf(code, null) }),
      "feriados-" + code + "-" + MIN + "-" + MAX + ".ics");
  }

  // ---------- piezas ----------
  function chip(it, date) {
    var off = !isOfficial(it.h);
    var b = btn("chip" + (off ? " off" : ""));
    setColor(b, it.layer.color);
    b.append(el("span", "chip-flag", C.flag(it.layer.code)));
    var ti = TYPE_INFO[typeOf(it.h)];
    if (ti.icon) b.append(el("span", "chip-type", ti.icon));
    b.append(el("span", "chip-text", it.h.localName));
    b.setAttribute("aria-label", cname(it.layer.code) + ": " + it.h.localName + (off ? " (no oficial)" : "") + ", " + longDate(date));
    b.title = cname(it.layer.code) + " · " + it.h.localName + " · " + ti.label;
    b.addEventListener("click", function (e) { e.stopPropagation(); openEvent(b, it, date); });
    return b;
  }
  function paintDay(node, items) {
    var colors = items.map(function (it) { return it.layer.color; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
    var official = items.some(function (it) { return isOfficial(it.h); });
    setColor(node, colors[0]);
    if (!official) { node.classList.add("off"); return; }
    if (colors.length === 1) { node.style.background = colors[0]; return; }
    var step = 100 / colors.length;
    node.style.background = "conic-gradient(" + colors.map(function (c, i) { return c + " " + (i * step) + "% " + ((i + 1) * step) + "%"; }).join(",") + ")";
    node.style.color = "#fff";
    node.style.textShadow = "0 0 2px rgba(0,0,0,.6)";
  }
  function monthDates(y, m, full) {
    var first = new Date(y, m, 1);
    var offset = (first.getDay() + 6) % 7;
    var days = new Date(y, m + 1, 0).getDate();
    var cells = full ? 42 : Math.ceil((offset + days) / 7) * 7;
    var out = [];
    for (var i = 0; i < cells; i++) out.push(new Date(y, m, 1 - offset + i));
    return out;
  }

  // ---------- encabezado ----------
  function renderHeader() {
    var label = state.view === "mes" ? MONTHS[state.month] + " de " + state.year : String(state.year);
    $("period").textContent = state.view === "mes" && window.matchMedia("(max-width: 560px)").matches ? MONTHS[state.month].slice(0, 3) + " " + state.year : label;
    document.title = cap(label) + " · Feriados de América";
    var atStart = state.view === "mes" ? (state.year === MIN && state.month === 0) : state.year === MIN;
    var atEnd = state.view === "mes" ? (state.year === MAX && state.month === 11) : state.year === MAX;
    $("prev").disabled = atStart; $("next").disabled = atEnd;
    var unit = state.view === "mes" ? "mes" : "año";
    $("prev").setAttribute("aria-label", unit === "mes" ? "Mes anterior" : "Año anterior");
    $("next").setAttribute("aria-label", unit === "mes" ? "Mes siguiente" : "Año siguiente");
    document.querySelectorAll(".views button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === state.view)); });
    $("view-select").value = state.view;
    $("show-all").checked = state.showAll;
    $("breaks").checked = state.breaks;
  }

  // ---------- mini calendario ----------
  var mini = { year: state.year, month: state.month };
  function renderMini(idx) {
    var box = $("mini"); box.textContent = "";
    var head = el("div", "mini-head");
    head.append(el("span", "mini-title", MONTHS[mini.month] + " de " + mini.year));
    var nav = el("div");
    var p = btn("icon-btn", null, "Mes anterior del mini calendario"); p.innerHTML = SVG_LEFT;
    var n = btn("icon-btn", null, "Mes siguiente del mini calendario"); n.innerHTML = SVG_RIGHT;
    p.disabled = mini.year === MIN && mini.month === 0;
    n.disabled = mini.year === MAX && mini.month === 11;
    p.addEventListener("click", function () { shiftMini(-1); });
    n.addEventListener("click", function () { shiftMini(1); });
    nav.style.display = "flex"; nav.append(p, n);
    head.append(nav);
    var grid = el("div", "mini-grid");
    DOW_MINI.forEach(function (d) { grid.append(el("span", "mini-dow", d)); });
    monthDates(mini.year, mini.month, true).forEach(function (dt) {
      var date = isoOf(dt), items = idx[date];
      var b = btn("mini-day" + (dt.getMonth() !== mini.month ? " out" : "") + (date === TODAY ? " today" : "") +
        (items ? " hol" : ""), String(dt.getDate()), longDate(date) + (items ? ", " + items.length + " feriado(s)" : ""));
      if (items) setColor(b, items[0].layer.color);
      b.addEventListener("click", function () {
        var y = dt.getFullYear();
        if (y < MIN || y > MAX) return;
        state.year = y; state.month = dt.getMonth();
        if (state.view !== "mes") state.view = "mes";
        update();
      });
      grid.append(b);
    });
    box.append(head, grid);
  }
  function shiftMini(d) {
    var m = mini.month + d, y = mini.year;
    if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
    if (y < MIN || y > MAX) return;
    mini.year = y; mini.month = m; renderMini(buildIndex());
  }

  // ---------- capas ----------
  function renderLayers() {
    var ul = $("layer-list"); ul.textContent = "";
    state.layers.forEach(function (l) {
      var li = el("li", "layer");
      var lab = el("label", "layer-label");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = l.visible;
      cb.addEventListener("change", function () { l.visible = cb.checked; update(); });
      var box = el("span", "box"); setColor(box, l.color);
      lab.append(cb, box, el("span", "lname", C.flag(l.code) + " " + cname(l.code)));
      var count = el("span", "lcount", String(holidaysOf(l.code, state.year).length));
      count.title = "Feriados en " + state.year;
      var k = btn("icon-btn kebab", null, "Opciones de " + cname(l.code));
      k.setAttribute("aria-haspopup", "dialog"); k.setAttribute("aria-expanded", "false");
      k.innerHTML = SVG_KEBAB;
      k.addEventListener("click", function () { openLayerMenu(k, l); });
      li.append(lab, count, k);
      ul.append(li);
    });
    var sel = $("add-country"); sel.textContent = "";
    var first = el("option", null, "+ Agregar país"); first.value = ""; sel.append(first);
    var inUse = state.layers.map(function (l) { return l.code; });
    Object.keys(DATA.countries).filter(function (c) { return inUse.indexOf(c) === -1; })
      .sort(function (a, b) { return cname(a).localeCompare(cname(b), "es"); })
      .forEach(function (c) { var o = el("option", null, C.flag(c) + " " + cname(c)); o.value = c; sel.append(o); });
    sel.disabled = sel.options.length === 1;
  }

  function renderTypes() {
    var ul = $("type-list"); ul.textContent = "";
    var visible = state.layers.filter(function (l) { return l.visible; });
    var hasOther = visible.some(function (l) {
      return DATA.countries[l.code].holidays.some(function (h) { return !h.category && (state.showAll || isOfficial(h)); });
    });
    TYPE_ORDER.forEach(function (t) {
      if (t === "otro" && !hasOther) return;
      var li = el("li", "layer");
      var lab = el("label", "layer-label");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = state.types[t];
      cb.addEventListener("change", function () { state.types[t] = cb.checked; update(); });
      var box = el("span", "box"); setColor(box, "#5f6368");
      lab.append(cb, box, el("span", "type-icon", TYPE_INFO[t].icon), el("span", "lname", TYPE_INFO[t].plural));
      li.append(lab);
      ul.append(li);
    });
  }

  // ---------- vistas ----------
  function renderMonth(view, idx, br) {
    view.className = "view view-mes";
    var head = el("div", "mhead");
    DOW_HEAD.forEach(function (d) { head.append(el("div", null, d)); });
    var dates = monthDates(state.year, state.month, false);
    var grid = el("div", "mgrid");
    var weeks = dates.length / 7;
    grid.style.gridTemplateRows = "repeat(" + weeks + ", minmax(112px, 1fr))";
    // cuántos feriados caben por celda: alto de la fila menos el número del día, a 24 px por feriado
    var rowH = Math.max(112, ((view.clientHeight || 700) - 28) / weeks);
    var maxChips = Math.max(2, Math.floor((rowH - 34) / 24));
    dates.forEach(function (dt) {
      var date = isoOf(dt), items = idx[date] || [];
      var lw = br.long[date], bridge = br.bridge[date];
      var cell = el("div", "mcell" + (dt.getMonth() !== state.month ? " out" : "") + (lw ? " lw" : "") + (bridge ? " bridge" : ""));
      var extra = (lw ? ", fin de semana largo en " + lw.map(function (x) { return cname(x.layer.code); }).join(", ") : "") +
        (bridge ? ", puente en " + bridge.map(function (x) { return cname(x.layer.code); }).join(", ") : "");
      var num = btn("mday" + (date === TODAY ? " today" : ""), dt.getDate() === 1 ? dt.getDate() + " " + MONTHS[dt.getMonth()].slice(0, 3) : String(dt.getDate()),
        longDate(date) + (items.length ? ", " + items.length + " feriado(s)" : "") + extra);
      num.addEventListener("click", function () { openDay(num, date, items); });
      if (lw) {
        var bar = el("div", "lw-bar");
        bar.title = lw.map(function (x) { return cname(x.layer.code) + ": " + longText(x.run); }).join("\n");
        lw.forEach(function (x) { var s = el("span"); setColor(s, x.layer.color); bar.append(s); });
        cell.append(bar);
      }
      cell.append(num);
      if (bridge) cell.append(bridgeChip(bridge, date));
      var shown = items.length > maxChips ? maxChips - 1 : maxChips;
      items.slice(0, shown).forEach(function (it) { cell.append(chip(it, date)); });
      if (items.length > shown) {
        var more = btn("more", (items.length - shown) + " más", "Ver los " + items.length + " feriados del " + longDate(date));
        more.addEventListener("click", function () { openDay(more, date, items); });
        cell.append(more);
      }
      grid.append(cell);
    });
    view.append(head, grid);
  }
  function renderYear(view, idx, br) {
    view.className = "view view-ano";
    var grid = el("div", "ygrid");
    for (var m = 0; m < 12; m++) (function (m) {
      var box = el("section");
      var title = btn("ymonth-title", MONTHS[m], "Ver " + MONTHS[m] + " de " + state.year);
      title.addEventListener("click", function () { state.month = m; state.view = "mes"; update(); });
      var days = el("div", "ydays");
      DOW_MINI.forEach(function (d) { days.append(el("span", "ydow", d)); });
      var offset = (new Date(state.year, m, 1).getDay() + 6) % 7;
      for (var i = 0; i < offset; i++) days.append(el("span"));
      var n = new Date(state.year, m + 1, 0).getDate();
      for (var d = 1; d <= n; d++) (function (d) {
        var date = iso(state.year, m, d), items = idx[date];
        var cell;
        if (items) {
          cell = btn("yday", String(d), longDate(date) + ": " + items.map(function (it) { return cname(it.layer.code) + ", " + it.h.localName; }).join("; "));
          paintDay(cell, items);
          cell.addEventListener("click", function () { openDay(cell, date, items); });
        } else {
          cell = el("span", "yday", String(d));
        }
        if (date === TODAY) cell.classList.add("today");
        if (br.long[date]) { cell.classList.add("lw"); if (!items) cell.title = "Fin de semana largo en " + br.long[date].map(function (x) { return cname(x.layer.code); }).join(", "); }
        if (br.bridge[date]) {
          cell.classList.add("bridge");
          if (!items) {
            var bl = br.bridge[date];
            var bc = btn("yday bridge", String(d), longDate(date) + ": puente en " + bl.map(function (x) { return cname(x.layer.code); }).join(", "));
            bc.addEventListener("click", function () { openBridge(bc, bl, date); });
            if (date === TODAY) bc.classList.add("today");
            if (br.long[date]) bc.classList.add("lw");
            cell = bc;
          }
        }
        days.append(cell);
      })(d);
      box.append(title, days);
      grid.append(box);
    })(m);
    view.append(grid);
  }
  function renderAgenda(view, idx, br) {
    view.className = "view view-agenda";
    var dates = Object.keys(idx).concat(Object.keys(br.bridge).filter(function (d) { return !idx[d]; }))
      .filter(function (d) { return d.slice(0, 4) === String(state.year); }).sort();
    if (!dates.length) { view.append(el("p", "empty", "No hay feriados en las capas visibles para " + state.year + ".")); return; }
    var lastMonth = -1;
    dates.forEach(function (date) {
      var dt = parse(date);
      if (dt.getMonth() !== lastMonth) { lastMonth = dt.getMonth(); view.append(el("h2", "ag-month", MONTHS[lastMonth] + " " + state.year)); }
      var row = el("div", "ag-row");
      var d = el("div", "ag-date" + (date === TODAY ? " today" : ""));
      d.append(el("span", "ag-num", String(dt.getDate())), el("span", "ag-dow", MONTHS[dt.getMonth()].slice(0, 3) + ", " + DOW_LONG[dt.getDay()].slice(0, 3)));
      var list = el("div", "ag-items");
      (br.bridge[date] || []).forEach(function (x) {
        var b = btn("ag-item ag-bridge");
        var dot = el("span", "ag-dot"); setColor(dot, x.layer.color);
        b.append(dot, el("span", "ag-title", "🌉 Puente: " + x.bridge.days + " días de descanso"),
          el("span", "ag-meta", C.flag(x.layer.code) + " " + cname(x.layer.code) + " · " + rangeText(x.bridge.start, x.bridge.end)));
        b.addEventListener("click", function () { openBridge(b, [x], date); });
        list.append(b);
      });
      (idx[date] || []).forEach(function (it) {
        var b = btn("ag-item" + (isOfficial(it.h) ? "" : " off"));
        var dot = el("span", "ag-dot"); setColor(dot, it.layer.color);
        var lab = labelFor(it.h);
        var tinfo = TYPE_INFO[typeOf(it.h)];
        b.append(dot, el("span", "ag-title", (tinfo.icon ? tinfo.icon + " " : "") + it.h.localName + (it.h.from ? " · desde " + it.h.from : "")),
          el("span", "ag-meta", C.flag(it.layer.code) + " " + cname(it.layer.code) + " · " + tinfo.label + (lab ? " · " + lab : "") +
            ((br.long[date] || []).some(function (x) { return x.layer === it.layer; }) ? " · 🏖 " + (br.long[date].filter(function (x) { return x.layer === it.layer; })[0].run.days) + " días" : "")));
        b.addEventListener("click", function () { openEvent(b, it, date); });
        list.append(b);
      });
      row.append(d, list);
      view.append(row);
    });
  }

  // ---------- ciclo de render ----------
  var lastPeriod = "";
  function update() {
    clamp(state);
    save();
    var period = state.year + "-" + state.month;
    if (period !== lastPeriod) { mini.year = state.year; mini.month = state.month; lastPeriod = period; }
    var idx = buildIndex(), br = buildBreaks();
    renderHeader();
    renderLayers();
    renderTypes();
    renderMini(idx);
    var view = $("view"); view.textContent = "";
    if (state.view === "ano") renderYear(view, idx, br);
    else if (state.view === "agenda") renderAgenda(view, idx, br);
    else renderMonth(view, idx, br);
    if (VERIFIED.indexOf(state.year) === -1) {
      var note = el("div", "notice");
      note.setAttribute("role", "note");
      note.append(el("span", "notice-icon", "ⓘ"), el("span", null, state.year + ": " + CALC_TEXT));
      view.prepend(note);
    }
  }

  // ---------- controles ----------
  function step(d) {
    if (state.view === "mes") {
      var m = state.month + d, y = state.year;
      if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
      if (y < MIN || y > MAX) return;
      state.year = y; state.month = m;
    } else {
      state.year = Math.min(MAX, Math.max(MIN, state.year + d));
    }
    update();
  }
  $("prev").addEventListener("click", function () { step(-1); });
  $("next").addEventListener("click", function () { step(1); });
  $("today").addEventListener("click", function () { var p = currentPeriod(); state.year = p.year; state.month = p.month; update(); });
  $("today").title = TODAY.slice(0, 4) >= MIN && TODAY.slice(0, 4) <= MAX ? "Ir a hoy" : "Hoy está fuera de " + MIN + "–" + MAX + ": va al primer mes con datos";
  document.querySelectorAll(".views button").forEach(function (b) {
    b.addEventListener("click", function () { state.view = b.dataset.view; update(); });
  });
  $("sub-all").addEventListener("click", function () { openSubscribeAll($("sub-all")); });
  $("view-select").addEventListener("change", function (e) { state.view = e.target.value; update(); });
  $("share").addEventListener("click", function () { save(); copy(location.href, "Enlace de esta vista copiado"); });
  $("show-all").addEventListener("change", function (e) { state.showAll = e.target.checked; update(); });
  $("breaks").addEventListener("change", function (e) { state.breaks = e.target.checked; update(); });
  $("add-country").addEventListener("change", function (e) {
    var code = e.target.value; if (!code) return;
    state.layers.push({ code: code, color: nextColor(), visible: true });
    update();
    toast(cname(code) + " agregado");
  });
  var narrow = window.matchMedia("(max-width: 900px)");
  $("menu").addEventListener("click", function () {
    var open;
    if (narrow.matches) { open = document.body.classList.toggle("nav-open"); $("scrim").hidden = !open; }
    else { open = !document.body.classList.toggle("nav-closed"); }
    $("menu").setAttribute("aria-expanded", String(open));
  });
  $("scrim").addEventListener("click", function () { document.body.classList.remove("nav-open"); $("scrim").hidden = true; $("menu").setAttribute("aria-expanded", "false"); });
  if (narrow.matches) $("menu").setAttribute("aria-expanded", "false");
  window.addEventListener("hashchange", function () { applyHash(state, location.hash); update(); });
  document.addEventListener("keydown", function (e) {
    if (e.target.closest("input, select, textarea") || e.metaKey || e.ctrlKey || e.altKey || !pop.hidden) return;
    var k = e.key.toLowerCase();
    if (k === "t") $("today").click();
    else if (k === "m") { state.view = "mes"; update(); }
    else if (k === "y") { state.view = "ano"; update(); }
    else if (k === "a") { state.view = "agenda"; update(); }
    else if (k === "j" || k === "n") step(1);
    else if (k === "k" || k === "p") step(-1);
  });
  var src = $("source");
  src.append("Datos: ");
  var a = el("a", null, "Nager.Date"); a.href = "https://date.nager.at"; a.rel = "noopener";
  src.append(a, " con correcciones verificadas en fuentes oficiales. Años " + MIN + "–" + MAX + ". Actualizado " + DATA.generated.slice(0, 10) + ".");
  src.append(el("br"), "Atajos: T hoy · M mes · Y año · A agenda · J/K avanzar/retroceder.");

  update();
})();
