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

  function stampNow() {
    return new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  // opts: { code, countryName, holidays, stamp? }
  function buildICS(opts) {
    var stamp = opts.stamp || stampNow();
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//feriados-america//ES",
      "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "X-WR-CALNAME:" + escapeText("Feriados " + opts.countryName)
    ];
    opts.holidays.forEach(function (h) {
      var regional = !h.global;
      var desc = h.name + (regional && h.counties && h.counties.length
        ? "\nRegional: " + h.counties.join(", ") : "");
      lines.push(
        "BEGIN:VEVENT",
        "UID:" + h.date + "-" + opts.code + "-" + slug(h.localName) + "@feriados-america",
        "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + compact(h.date),
        "DTEND;VALUE=DATE:" + nextDay(h.date),
        "SUMMARY:" + escapeText(h.localName + (regional ? " (regional)" : "")),
        "DESCRIPTION:" + escapeText(desc),
        "TRANSP:TRANSPARENT",
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    return lines.map(fold).join("\r\n") + "\r\n";
  }

  var api = { normalize: normalize, buildICS: buildICS, fold: fold, escapeText: escapeText };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CalendarICS = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
