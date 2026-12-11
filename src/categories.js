// Tipo de feriado: "patria", "religiosa" o "civica".
// Reglas por el nombre en inglés que normaliza Nager.Date (campo name); los casos
// ambiguos se fijan por país en data/overrides.json -> category: { localName: tipo }.
// Script clásico: window.HolidayCategories en el navegador, module.exports en Node.
(function (root) {
  var LABELS = { patria: "Fecha patria", religiosa: "Religiosa", civica: "Cívica" };
  // El orden importa: la primera regla que coincide gana.
  var RULES = [
    ["patria", /Morazán/i],
    ["civica", /Juneteenth|New Year|Labou?r|Workers|Mother|Father|Thanksgiving|Martin Luther King|Memorial|Veterans|Columbus|America's Day|Carnival|Black Person|Reconciliation|Transmission|Inauguration|Presidents|Rubén Darío|Army Abolition|Cultural Diversity|August (Monday|Thursday)|Kadooment|Agrarian|Armistice|Remembrance Day|Boxing Day|Emancipation|Abolition|Carnaval/i],
    ["religiosa", /Good Friday|Maundy|Holy (Thursday|Saturday)|Easter|Christmas|Immaculate|Assumption|Corpus Christi|Sacred Heart|Saint|All Saints|All Souls|Our Lady|Divine Savio(u)?r|Epiphany|Ascension|Virgin|Whit Monday|Pentecost|St\. |Prayer|Holy Week|Shrove|Ash Wednesday|Guadalupe|Mercy|Rosary|Patron/i],
    ["patria", /Independence|Revolution|Battle|Army|Soldier|Sovereignty|Constitution|Martyrs|Separation|Liberation|Shout in|Juárez|Sandino|Fonseca|Santamaría|Annexation|Cartagena|Mourning|Declaration|Heroes|National Day|Flag|Anthem|Victory|Güemes|Truth and Justice|Croes|Barrow|Webster|Anguilla Day|Bermuda Day|Discovery|Republic|Liberator|Bolívar|Restoration|Duarte|Malvinas|San Martín|Belgrano|Navy|Glories|Tiradentes|Proclamation|Patriot|Bastille|Commonwealth/i]
  ];

  function categorize(h, byLocalName) {
    if (byLocalName && byLocalName[h.localName]) return byLocalName[h.localName];
    for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(h.name || "")) return RULES[i][0];
    return null;
  }

  var api = { categorize: categorize, LABELS: LABELS, TYPES: ["patria", "religiosa", "civica"] };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.HolidayCategories = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
