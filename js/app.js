(function () {
  var H = window.HORMIGUITA;
  var CHECK_KEY = "hormiguita-check-v1";
  var FUM_KEY = "hormiguita-fum-v1";
  var SALUD_KEY = "hormiguita-salud-v1";
  var THEME_KEY = "hormiguita-theme-v1";
  var CLINIC_KEY = "hormiguita-clinica-v1";
  var GASTOS_KEY = "hormiguita-gastos-v1";
  var MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var RING = 2 * Math.PI * 50;
  var TABS = ["inicio", "semana", "citas", "salud", "mas"];
  var SEED_COLORS = ["#7ec83f", "#f3a6c8", "#7eb6f0", "#f0c14a", "#e36b8a", "#8fd0a4"];

  var state = {
    browse: null,
    checks: loadChecks(),
    salud: loadSalud(),
    gastos: loadJson(GASTOS_KEY, []),
    popped: false
  };

  var els = {
    pill: document.getElementById("ejemplo-pill"),
    kickerInicio: document.getElementById("kicker-inicio"),
    titleInicio: document.getElementById("title-inicio"),
    weekExtra: document.getElementById("week-extra"),
    bubbleInicio: document.getElementById("bubble-inicio-text"),
    bubbleInicioBtn: document.getElementById("bubble-inicio"),
    bubbleSemana: document.getElementById("bubble-semana-text"),
    bubbleSemanaBtn: document.getElementById("bubble-semana"),
    sizeInicio: document.getElementById("size-inicio"),
    sizeSemana: document.getElementById("size-semana"),
    nota: document.getElementById("nota"),
    statFpp: document.getElementById("stat-fpp"),
    statDays: document.getElementById("stat-days"),
    statTri: document.getElementById("stat-tri"),
    labelFpp: document.getElementById("label-fpp"),
    labelDays: document.getElementById("label-days"),
    statNote: document.getElementById("stat-note"),
    ring: document.getElementById("ring-arc"),
    ringFruit: document.getElementById("ring-fruit"),
    storyFruit: document.getElementById("story-fruit"),
    storyWeek: document.getElementById("story-week"),
    storyText: document.getElementById("story-text"),
    kickerSemana: document.getElementById("kicker-semana"),
    kickerSalud: document.getElementById("kicker-salud"),
    strip: document.getElementById("week-strip"),
    mascotInicio: document.getElementById("mascot-inicio"),
    mascotSemana: document.getElementById("mascot-semana"),
    folic: document.getElementById("folic"),
    sintomasTitle: document.getElementById("sintomas-title"),
    sintomasEjemplo: document.getElementById("sintomas-ejemplo"),
    sintomasReales: document.getElementById("sintomas-reales"),
    pesoTitle: document.getElementById("peso-title"),
    pesoHelp: document.getElementById("peso-help"),
    pesoEjemplo: document.getElementById("peso-ejemplo"),
    pesoReales: document.getElementById("peso-reales"),
    gastoList: document.getElementById("gasto-list"),
    clinica: document.getElementById("clinica"),
    fumInput: document.getElementById("fum-input"),
    fumError: document.getElementById("fum-error"),
    fumResult: document.getElementById("fum-result"),
    fumClear: document.getElementById("fum-clear"),
    sheet: document.getElementById("sheet"),
    sheetForm: document.getElementById("sheet-form"),
    sheetTitle: document.getElementById("sheet-title"),
    sheetFields: document.getElementById("sheet-fields"),
    sheetError: document.getElementById("sheet-error"),
    toast: document.getElementById("toast")
  };

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function loadChecks() {
    var base = { sangre: false, cita: false, fum: false, vitaminas: false };
    var saved = loadJson(CHECK_KEY, {});
    Object.keys(base).forEach(function (key) {
      base[key] = Boolean(saved[key]);
    });
    return base;
  }

  function loadSalud() {
    var saved = loadJson(SALUD_KEY, {});
    return {
      folic: Boolean(saved.folic),
      symptoms: Array.isArray(saved.symptoms) ? saved.symptoms : [],
      weights: Array.isArray(saved.weights) ? saved.weights : []
    };
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function parseIso(iso) {
    var parts = String(iso || "").split("-");
    if (parts.length !== 3) return null;
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    var d = Number(parts[2]);
    if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
    var utc = Date.UTC(y, m - 1, d);
    var dt = new Date(utc);
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return utc;
  }

  function formatIso(utc) {
    var dt = new Date(utc);
    return dt.getUTCFullYear() + "-" + pad(dt.getUTCMonth() + 1) + "-" + pad(dt.getUTCDate());
  }

  function addDays(iso, days) {
    return formatIso(parseIso(iso) + days * 86400000);
  }

  function diffDays(fromIso, toIso) {
    return Math.round((parseIso(toIso) - parseIso(fromIso)) / 86400000);
  }

  function chicagoToday() {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    var bag = {};
    parts.forEach(function (part) { bag[part.type] = part.value; });
    return bag.year + "-" + bag.month + "-" + bag.day;
  }

  function formatShort(iso) {
    var bits = iso.split("-");
    return Number(bits[2]) + " " + MONTHS[Number(bits[1]) - 1] + " " + bits[0];
  }

  function formatDay(iso) {
    var bits = iso.split("-");
    return Number(bits[2]) + " " + MONTHS[Number(bits[1]) - 1];
  }

  function storedFum() {
    var value = localStorage.getItem(FUM_KEY);
    return parseIso(value) ? value : null;
  }

  function configFum() {
    return parseIso(H.FUM_CONFIG) ? H.FUM_CONFIG : null;
  }

  function effectiveFum() {
    return storedFum() || configFum();
  }

  function gestation(fum, today) {
    var days = diffDays(fum, today);
    if (days < 0) return null;
    var week = Math.floor(days / 7);
    var extra = days % 7;
    var fpp = addDays(fum, 280);
    var left = diffDays(today, fpp);
    var tri = week >= 28 ? 3 : week >= 14 ? 2 : 1;
    return { days: days, week: week, extra: extra, fpp: fpp, left: left, tri: tri };
  }

  function weekByNumber(n) {
    var found = null;
    H.WEEKS.forEach(function (week) {
      if (week.semana === n) found = week;
    });
    if (found) return found;
    var clamp = Math.min(40, Math.max(4, n));
    H.WEEKS.forEach(function (week) {
      if (week.semana === clamp) found = week;
    });
    return found || H.WEEKS[0];
  }

  function sizeHtml(compare) {
    return "Hormiguita es del tamaño de <em>" + esc(compare) + "</em>";
  }

  function tabFromHash() {
    var hash = (location.hash || "").replace("#", "");
    if (hash === "splash") return "splash";
    return TABS.indexOf(hash) >= 0 ? hash : "inicio";
  }

  function go(tab, anchor) {
    if (location.hash !== "#" + tab) location.hash = tab;
    else render();
    if (anchor) {
      window.setTimeout(function () {
        var node = document.getElementById(anchor);
        if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 40);
    } else {
      window.scrollTo(0, 0);
    }
  }

  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    window.clearTimeout(toast._t);
    toast._t = window.setTimeout(function () {
      els.toast.classList.remove("show");
    }, 1600);
  }

  function popBubble(button, mascot) {
    if (!button) return;
    button.classList.remove("is-pop");
    void button.offsetWidth;
    button.classList.add("is-pop");
    if (mascot) {
      mascot.classList.remove("is-wiggle");
      void mascot.offsetWidth;
      mascot.classList.add("is-wiggle");
    }
    for (var i = 0; i < 6; i += 1) {
      (function (index) {
        var seed = document.createElement("i");
        seed.className = "seed";
        var angle = (Math.PI * 2 * index) / 6 - Math.PI / 2;
        var dist = 28 + (index % 3) * 10;
        seed.style.setProperty("--x", Math.cos(angle) * dist + "px");
        seed.style.setProperty("--y", Math.sin(angle) * dist + "px");
        seed.style.setProperty("--c", SEED_COLORS[index % SEED_COLORS.length]);
        button.appendChild(seed);
        seed.addEventListener("animationend", function () { seed.remove(); });
      })(i);
    }
  }

  function paintChecks() {
    document.querySelectorAll("[data-check]").forEach(function (input) {
      input.checked = Boolean(state.checks[input.getAttribute("data-check")]);
    });
  }

  function paintSalud() {
    var realSymptoms = state.salud.symptoms.length > 0;
    var realWeights = state.salud.weights.length > 0;
    els.folic.checked = state.salud.folic;
    els.kickerSalud.textContent = realSymptoms || realWeights
      ? "Salud de Aylin · Registros en este teléfono"
      : "Salud de Aylin · Registros de ejemplo";
    els.sintomasTitle.textContent = realSymptoms ? "Síntomas" : "Síntomas (ejemplo)";
    els.sintomasEjemplo.hidden = realSymptoms;
    els.sintomasReales.hidden = !realSymptoms;
    els.sintomasReales.innerHTML = state.salud.symptoms.map(function (item) {
      return (
        '<p class="symptom-line"><strong>' + esc(formatDay(item.date)) + "</strong> · " +
        esc(item.text) + ' <button type="button" class="ghost-link" data-del-sintoma="' +
        esc(item.id) + '">Quitar</button></p>'
      );
    }).join("");
    els.pesoTitle.textContent = realWeights ? "Peso" : "Peso (ejemplo)";
    els.pesoHelp.hidden = realWeights;
    els.pesoEjemplo.hidden = realWeights;
    els.pesoReales.hidden = !realWeights;
    var max = 1;
    state.salud.weights.forEach(function (item) {
      max = Math.max(max, Number(item.value) || 0);
    });
    els.pesoReales.innerHTML = state.salud.weights.map(function (item) {
      var width = Math.max(12, Math.round((Number(item.value) / max) * 100));
      return (
        '<div class="bar-row"><span>' + esc(formatDay(item.date)) + '</span><span class="bar"><i style="--w:' +
        width + '%"></i></span><strong>' + esc(item.value) + " " + esc(item.unit) +
        '</strong><button type="button" class="ghost-link" data-del-peso="' + esc(item.id) +
        '">Quitar</button></div>'
      );
    }).join("");
  }

  function paintGastos() {
    if (!state.gastos.length) {
      els.gastoList.innerHTML = "";
      return;
    }
    var total = state.gastos.reduce(function (sum, item) { return sum + Number(item.usd); }, 0);
    els.gastoList.innerHTML =
      state.gastos.map(function (item) {
        return (
          '<div class="symptom-row"><strong>' + esc(item.name) + "</strong><span>" +
          esc(formatMoney(item.usd)) + ' USD</span><button type="button" class="ghost-link" data-del-gasto="' +
          esc(item.id) + '">Quitar</button></div>'
        );
      }).join("") +
      '<p class="help" style="margin-top:8px"><strong>Total anotado: ' + esc(formatMoney(total)) +
      " USD.</strong> Solo lo que ustedes escribieron.</p>";
  }

  function formatMoney(value) {
    var n = Number(value);
    if (Number.isInteger(n)) return String(n);
    return n.toFixed(2);
  }

  function paintFumField(model) {
    var stored = storedFum();
    var config = configFum();
    var value = stored || config || "";
    if (document.activeElement !== els.fumInput) els.fumInput.value = value;
    els.fumClear.hidden = !value;
    if (!model.fum) {
      els.fumResult.textContent = "Sin fecha guardada. Arriba, en Inicio, la semana y la FPP son un ejemplo.";
      return;
    }
    var where = stored ? "Guardada en este teléfono." : "Viene de la configuración de la app.";
    els.fumResult.textContent =
      where + " Con esta fecha: semana " + model.gest.week +
      (model.gest.extra ? " y " + model.gest.extra + (model.gest.extra === 1 ? " día" : " días") : "") +
      ", FPP " + formatShort(model.gest.fpp) + ".";
  }

  function model() {
    var today = chicagoToday();
    var fum = effectiveFum();
    var gest = fum ? gestation(fum, today) : null;
    var example = !gest;
    var currentWeek = example ? H.EXAMPLE.week : gest.week;
    var homeInfo = weekByNumber(currentWeek);
    var selected = state.browse == null ? currentWeek : state.browse;
    var storyInfo = weekByNumber(selected);
    return {
      today: today,
      fum: fum,
      gest: gest,
      example: example,
      currentWeek: currentWeek,
      homeInfo: homeInfo,
      selected: selected,
      storyInfo: storyInfo
    };
  }

  function render(options) {
    options = options || {};
    var tab = tabFromHash();
    document.body.classList.toggle("is-splash", tab === "splash");
    if (tab !== "splash") document.body.dataset.tab = tab;
    document.querySelectorAll(".tabbar button").forEach(function (button) {
      var on = button.getAttribute("data-tab") === tab;
      if (on) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (tab === "splash") return;

    var data = model();
    var home = data.homeInfo;
    var story = data.storyInfo;
    els.pill.hidden = !data.example;
    els.titleInicio.textContent = "Semana " + data.currentWeek;
    els.weekExtra.textContent = !data.example && data.gest.extra
      ? "y " + data.gest.extra + (data.gest.extra === 1 ? " día" : " días")
      : "";
    els.bubbleInicio.textContent = home.phrase;
    els.sizeInicio.innerHTML = sizeHtml(home.compare);
    els.nota.textContent = home.nota;
    els.ringFruit.src = home.icon;
    els.ringFruit.alt = "";
    var progressWeek = data.example ? H.EXAMPLE.week : Math.max(0, data.gest.week);
    var dash = Math.max(0.01, Math.min(1, progressWeek / 40)) * RING;
    if (options.animateRing) {
      els.ring.style.strokeDasharray = "0 " + RING;
      requestAnimationFrame(function () {
        els.ring.style.strokeDasharray = dash + " " + RING;
      });
    } else {
      els.ring.style.strokeDasharray = dash + " " + RING;
    }

    if (data.example) {
      els.labelFpp.textContent = "FPP";
      els.labelDays.textContent = "Faltan";
      els.statFpp.textContent = formatShort(H.EXAMPLE.fpp);
      els.statDays.textContent = H.EXAMPLE.daysLeft + " días";
      els.statTri.textContent = String(H.EXAMPLE.trimester);
      els.statNote.hidden = data.selected === data.currentWeek;
      els.statNote.textContent = "La fecha de arriba es el ejemplo fijo. En Semana pueden mirar otros tamaños, también de ejemplo.";
      els.kickerSemana.textContent = "Semana a semana · Contenido de ejemplo";
    } else {
      els.labelFpp.textContent = "FPP";
      els.statFpp.textContent = formatShort(data.gest.fpp);
      if (data.gest.left >= 0) {
        els.labelDays.textContent = "Faltan";
        els.statDays.textContent = data.gest.left + " días";
      } else {
        els.labelDays.textContent = "Pasaron";
        els.statDays.textContent = Math.abs(data.gest.left) + " días";
      }
      els.statTri.textContent = String(data.gest.tri);
      els.statNote.hidden = false;
      els.statNote.textContent = "Estimada con la FUM + 280 días. Una ecografía puede ajustarla. Información general: consulten siempre al médico.";
      els.kickerSemana.textContent = "Semana a semana · Según la FUM";
    }

    var weeks = data.example ? H.WEEKS.filter(function (week) { return week.featured; }) : H.WEEKS;
    els.strip.innerHTML = weeks.map(function (week) {
      var on = week.semana === story.semana;
      return (
        '<button type="button" class="week-chip' + (on ? " is-on" : "") + '" data-week="' + week.semana +
        '" role="option" aria-selected="' + (on ? "true" : "false") + '" aria-label="Semana ' + week.semana + '">' +
        '<img src="' + esc(week.icon) + '" alt=""><span>Sem.</span><strong>' + week.semana + "</strong></button>"
      );
    }).join("");
    var currentChip = els.strip.querySelector(".is-on");
    if (currentChip && !data.example) {
      currentChip.scrollIntoView({ inline: "center", block: "nearest" });
    }

    els.bubbleSemana.textContent = story.phrase;
    els.storyFruit.src = story.icon;
    var shownWeek = data.browse == null ? data.currentWeek : data.selected;
    els.storyWeek.textContent = "Semana " + shownWeek;
    els.sizeSemana.innerHTML = sizeHtml(story.compare);
    var storyText = story.text;
    if (!data.example && data.selected !== data.currentWeek) {
      storyText += " La semana de Aylin, según la FUM, es la " + data.currentWeek + ".";
    }
    if (data.selected < 4 || data.selected > 40) {
      storyText += " Esta imagen es la comparación más cercana del jardín.";
    }
    els.storyText.textContent = storyText;

    paintChecks();
    paintSalud();
    paintGastos();
    paintFumField(data);
    paintTheme();

    if (options.pop === "inicio" || (options.pop === true && tab === "inicio")) {
      popBubble(els.bubbleInicioBtn, els.mascotInicio);
    }
    if (options.pop === "semana") popBubble(els.bubbleSemanaBtn, els.mascotSemana);
  }

  function paintTheme() {
    var theme = document.documentElement.getAttribute("data-theme");
    document.getElementById("theme-light").classList.toggle("primary", theme !== "dark");
    document.getElementById("theme-dark").classList.toggle("primary", theme === "dark");
  }

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#10241c" : "#e5f3e2");
    paintTheme();
  }

  function saveChecks() {
    saveJson(CHECK_KEY, state.checks);
  }

  function saveSalud() {
    saveJson(SALUD_KEY, state.salud);
  }

  function uid() {
    return String(Date.now()) + Math.random().toString(16).slice(2, 6);
  }

  function openSheet(kind) {
    els.sheetError.hidden = true;
    els.sheet.dataset.kind = kind;
    var today = chicagoToday();
    if (kind === "sintoma") {
      els.sheetTitle.textContent = "Añadir síntoma";
      els.sheetFields.innerHTML =
        '<label class="field">Fecha<input type="date" name="fecha" required value="' + today + '"></label>' +
        '<label class="field">Cómo se siente<textarea name="texto" maxlength="240" required placeholder="Con sus palabras"></textarea></label>';
    } else {
      els.sheetTitle.textContent = "Añadir peso";
      els.sheetFields.innerHTML =
        '<label class="field">Fecha<input type="date" name="fecha" required value="' + today + '"></label>' +
        '<label class="field">Peso<input name="peso" inputmode="decimal" required placeholder="El número que usen"></label>' +
        '<label class="field">Unidad<select name="unidad"><option value="lb">lb</option><option value="kg">kg</option></select></label>';
    }
    if (typeof els.sheet.showModal === "function") els.sheet.showModal();
    else els.sheet.setAttribute("open", "");
  }

  function closeSheet() {
    if (typeof els.sheet.close === "function") els.sheet.close();
    else els.sheet.removeAttribute("open");
  }

  document.querySelectorAll(".tabbar button").forEach(function (button) {
    button.addEventListener("click", function () {
      go(button.getAttribute("data-tab"));
    });
  });

  els.pill.addEventListener("click", function () { go("mas", "fum-card"); });
  document.getElementById("go-sintoma").addEventListener("click", function () {
    go("salud", "card-sintomas");
    openSheet("sintoma");
  });
  document.getElementById("go-vitamina").addEventListener("click", function () { go("salud", "card-vitaminas"); });
  document.getElementById("go-peso").addEventListener("click", function () {
    go("salud", "card-peso");
    openSheet("peso");
  });
  document.getElementById("add-sintoma").addEventListener("click", function () { openSheet("sintoma"); });
  document.getElementById("add-peso").addEventListener("click", function () { openSheet("peso"); });

  els.bubbleInicioBtn.addEventListener("click", function () {
    popBubble(els.bubbleInicioBtn, els.mascotInicio);
  });
  els.bubbleSemanaBtn.addEventListener("click", function () {
    popBubble(els.bubbleSemanaBtn, els.mascotSemana);
  });

  els.strip.addEventListener("click", function (event) {
    var button = event.target.closest("[data-week]");
    if (!button) return;
    state.browse = Number(button.getAttribute("data-week"));
    render({ pop: "semana" });
  });

  document.querySelectorAll("[data-check]").forEach(function (input) {
    input.addEventListener("change", function () {
      var key = input.getAttribute("data-check");
      state.checks[key] = input.checked;
      if (key === "fum" && input.checked) go("mas", "fum-card");
      saveChecks();
      toast("Guardado en este teléfono");
    });
  });

  els.folic.addEventListener("change", function () {
    state.salud.folic = els.folic.checked;
    saveSalud();
    toast("Guardado en este teléfono");
  });

  document.getElementById("view-salud").addEventListener("click", function (event) {
    var sintoma = event.target.closest("[data-del-sintoma]");
    var peso = event.target.closest("[data-del-peso]");
    if (sintoma) {
      state.salud.symptoms = state.salud.symptoms.filter(function (item) {
        return item.id !== sintoma.getAttribute("data-del-sintoma");
      });
      saveSalud();
      render();
    }
    if (peso) {
      state.salud.weights = state.salud.weights.filter(function (item) {
        return item.id !== peso.getAttribute("data-del-peso");
      });
      saveSalud();
      render();
    }
  });

  els.sheetForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var kind = els.sheet.dataset.kind;
    var data = new FormData(els.sheetForm);
    var fecha = String(data.get("fecha") || "");
    if (!parseIso(fecha)) {
      els.sheetError.hidden = false;
      els.sheetError.textContent = "Elige una fecha válida.";
      return;
    }
    if (kind === "sintoma") {
      var texto = String(data.get("texto") || "").trim();
      if (!texto) {
        els.sheetError.hidden = false;
        els.sheetError.textContent = "Escribe una nota breve.";
        return;
      }
      state.salud.symptoms.unshift({ id: uid(), date: fecha, text: texto });
      saveSalud();
    } else {
      var raw = String(data.get("peso") || "").trim().replace(",", ".");
      var value = Number(raw);
      if (!raw || Number.isNaN(value) || value <= 0 || value > 500) {
        els.sheetError.hidden = false;
        els.sheetError.textContent = "Escribe el peso como un número.";
        return;
      }
      state.salud.weights.unshift({
        id: uid(),
        date: fecha,
        value: raw,
        unit: String(data.get("unidad") || "lb")
      });
      saveSalud();
    }
    closeSheet();
    render();
    toast("Guardado en este teléfono");
  });

  document.getElementById("sheet-cancel").addEventListener("click", closeSheet);

  document.getElementById("gasto-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var data = new FormData(event.target);
    var name = String(data.get("item") || "").trim();
    var raw = String(data.get("usd") || "").trim().replace(",", ".");
    var usd = Number(raw);
    if (!name || raw === "" || Number.isNaN(usd) || usd < 0 || usd > 100000) {
      toast("Anota el nombre y un precio en USD");
      return;
    }
    state.gastos.push({ id: uid(), name: name, usd: usd });
    saveJson(GASTOS_KEY, state.gastos);
    event.target.reset();
    render();
    toast("Guardado en este teléfono");
  });

  els.gastoList.addEventListener("click", function (event) {
    var button = event.target.closest("[data-del-gasto]");
    if (!button) return;
    state.gastos = state.gastos.filter(function (item) {
      return item.id !== button.getAttribute("data-del-gasto");
    });
    saveJson(GASTOS_KEY, state.gastos);
    render();
  });

  els.clinica.value = localStorage.getItem(CLINIC_KEY) || "";
  els.clinica.addEventListener("change", function () {
    var value = els.clinica.value.trim();
    if (value) localStorage.setItem(CLINIC_KEY, value);
    else localStorage.removeItem(CLINIC_KEY);
    toast("Guardado en este teléfono");
  });

  els.fumInput.addEventListener("change", function () {
    var value = els.fumInput.value;
    els.fumError.hidden = true;
    if (!value) {
      localStorage.removeItem(FUM_KEY);
      state.checks.fum = false;
      saveChecks();
      state.browse = null;
      render();
      return;
    }
    if (!parseIso(value)) {
      els.fumError.hidden = false;
      els.fumError.textContent = "Usa una fecha real. La FUM es el primer día de la última menstruación.";
      return;
    }
    if (value > chicagoToday()) {
      els.fumError.hidden = false;
      els.fumError.textContent = "Esa fecha todavía no llega.";
      return;
    }
    localStorage.setItem(FUM_KEY, value);
    state.checks.fum = true;
    saveChecks();
    state.browse = null;
    render({ pop: "inicio" });
    toast("Guardado en este teléfono");
  });

  els.fumClear.addEventListener("click", function () {
    localStorage.removeItem(FUM_KEY);
    state.checks.fum = false;
    saveChecks();
    state.browse = null;
    els.fumInput.value = configFum() || "";
    render();
    toast("Listo. Volvemos al ejemplo si no hay otra fecha.");
  });

  document.getElementById("theme-light").addEventListener("click", function () { setTheme("light"); });
  document.getElementById("theme-dark").addEventListener("click", function () { setTheme("dark"); });

  window.addEventListener("hashchange", function () { render(); });

  if (!location.hash) {
    window.setTimeout(function () {
      history.replaceState(null, "", "#inicio");
      document.body.classList.remove("is-splash");
      render({ pop: "inicio", animateRing: true });
    }, 1400);
  } else if (location.hash === "#splash") {
    document.body.classList.add("is-splash");
  } else {
    render({ pop: tabFromHash() === "inicio" ? "inicio" : false, animateRing: true });
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      var base = new URL("./", document.baseURI);
      navigator.serviceWorker.register(new URL("sw.js", base).href, { scope: base.href }).catch(function () {});
    });
  }
})();
