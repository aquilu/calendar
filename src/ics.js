// Normalización de feriados y generación de archivos iCalendar (RFC 5545).
// Script clásico: window.CalendarICS en el navegador, module.exports en Node.
(function (root) {
  // Une entradas repetidas (misma fecha y mismo nombre local), juntando sus regiones.
  // Un feriado es nacional si alguna de sus entradas lo es.
  function normalize(raw) {
    var byKey = new Map();
    raw.forEach(function (h) {
      var key = h.date + "|" + h.localName;
      var prev = byKey.get(key);
      if (!prev) {
        byKey.set(key, {
          date: h.date, localName: h.localName, name: h.name,
          global: !!h.global, counties: h.global ? null : (h.counties || []).slice(),
          types: (h.types || []).slice()
        });
        return;
      }
      prev.global = prev.global || !!h.global;
      prev.counties = prev.global ? null
        : Array.from(new Set((prev.counties || []).concat(h.counties || []))).sort();
      prev.types = Array.from(new Set(prev.types.concat(h.types || [])));
    });
    return Array.from(byKey.values()).sort(function (a, b) {
      return a.date < b.date ? -1 : a.date > b.date ? 1 : a.localName.localeCompare(b.localName);
    });
  }

  function escapeText(s) {
    return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;")
      .replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }

  function utf8Len(ch) {
    var c = ch.codePointAt(0);
    return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
  }

  // Corta líneas a 75 octetos; las de continuación empiezan con un espacio.
  function fold(line) {
    var out = [], cur = "", len = 0;
    for (var ch of line) {
      var l = utf8Len(ch);
      if (len + l > 75) { out.push(cur); cur = " "; len = 1; }
      cur += ch; len += l;
    }
    out.push(cur);
    return out.join("\r\n");
  }

  function compact(date) { return date.replace(/-/g, ""); }

  function nextDay(date) {
    var p = date.split("-").map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2] + 1)).toISOString().slice(0, 10).replace(/-/g, "");
  }

  function slug(s) {
    return String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  // Zonas sin horario de verano: basta un bloque STANDARD con offset fijo.
  var FIXED_OFFSETS = {
    "America/Mexico_City": "-0600", "America/Bogota": "-0500", "America/Costa_Rica": "-0600",
    "America/Guatemala": "-0600", "America/Tegucigalpa": "-0600", "America/El_Salvador": "-0600",
    "America/Managua": "-0600", "America/Panama": "-0500"
  };
  var CATEGORY_LABELS = { patria: "Fecha patria", religiosa: "Religiosa", civica: "Cívica" };

  function vtimezone(tz) {
    var off = FIXED_OFFSETS[tz];
    return ["BEGIN:VTIMEZONE", "TZID:" + tz, "BEGIN:STANDARD", "DTSTART:19700101T000000",
      "TZOFFSETFROM:" + off, "TZOFFSETTO:" + off, "TZNAME:" + off.slice(0, 3), "END:STANDARD", "END:VTIMEZONE"];
  }

  function stampNow() {
    return new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  // opts: { code, countryName, holidays, tz?, stamp? }
  // Un feriado con from ("12:00") y una zona conocida se escribe con hora; el resto, de día completo.
  function buildICS(opts) {
    return buildCalendar("Feriados " + opts.countryName, [opts], opts.stamp, false);
  }

  // Un solo calendario con varios países; cada título lleva bandera y país.
  // opts: { name, countries: [{ code, countryName, flag?, tz?, holidays }], stamp? }
  function buildCombinedICS(opts) {
    return buildCalendar(opts.name, opts.countries, opts.stamp, true);
  }

  function buildCalendar(calName, groups, stampOpt, prefixed) {
    var stamp = stampOpt || stampNow();
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//feriados-america//ES",
      "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "X-WR-CALNAME:" + escapeText(calName)
    ];
    var events = [];
    groups.forEach(function (g) {
      g.holidays.forEach(function (h) { events.push({ g: g, h: h }); });
    });
    // Con varios países se intercalan por fecha; con uno se respeta el orden recibido.
    if (groups.length > 1) events.sort(function (a, b) { return a.h.date < b.h.date ? -1 : a.h.date > b.h.date ? 1 : 0; });
    var zones = [];
    var body = [];
    events.forEach(function (ev) {
      var h = ev.h, opts = ev.g;
      var prefix = prefixed ? (opts.flag ? opts.flag + " " : "") + opts.countryName + ": " : "";
      var regional = !h.global;
      var desc = h.name + (regional && h.counties && h.counties.length
        ? "\nRegional: " + h.counties.join(", ") : "") +
        (h.calculated ? "\nFecha calculada con las reglas vigentes; pendiente de verificar con fuentes oficiales." : "");
      var timed = h.from && opts.tz && FIXED_OFFSETS[opts.tz];
      var when;
      if (timed) {
        if (zones.indexOf(opts.tz) === -1) zones.push(opts.tz);
        when = ["DTSTART;TZID=" + opts.tz + ":" + compact(h.date) + "T" + h.from.replace(":", "") + "00",
                "DTEND;TZID=" + opts.tz + ":" + nextDay(h.date) + "T000000"];
      } else {
        when = ["DTSTART;VALUE=DATE:" + compact(h.date), "DTEND;VALUE=DATE:" + nextDay(h.date)];
      }
      body.push("BEGIN:VEVENT",
        "UID:" + h.date + "-" + opts.code + "-" + slug(h.localName) + "@feriados-america",
        "DTSTAMP:" + stamp);
      body.push.apply(body, when);
      body.push("SUMMARY:" + escapeText(prefix + h.localName + (regional ? " (regional)" : "")),
        "DESCRIPTION:" + escapeText(desc));
      if (h.category && CATEGORY_LABELS[h.category]) body.push("CATEGORIES:" + escapeText(CATEGORY_LABELS[h.category]));
      body.push("TRANSP:TRANSPARENT", "END:VEVENT");
    });
    zones.forEach(function (tz) { lines.push.apply(lines, vtimezone(tz)); });
    lines.push.apply(lines, body);
    lines.push("END:VCALENDAR");
    return lines.map(fold).join("\r\n") + "\r\n";
  }

  var api = { normalize: normalize, buildICS: buildICS, buildCombinedICS: buildCombinedICS, fold: fold, escapeText: escapeText };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CalendarICS = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
