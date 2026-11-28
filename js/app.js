/*
 * Freight Compare — user interface.
 * Plain JavaScript, no framework, no build step. All data stays on the device (localStorage).
 */
(function () {
  'use strict';

  var C = window.FreightCalc;
  var LOCALES = window.LOCALES || {};
  var SUPPORTED = ['pt-BR', 'en-US', 'es'];
  var STORAGE_KEY = 'freightCompare.v1';
  var MAX_TRIPS = 5;
  var DESKTOP_QUERY = '(min-width: 900px)';

  /* ---------------------------------------------------------------- state */

  var idCounter = 0;
  function newTrip() {
    idCounter += 1;
    return {
      id: Date.now().toString(36) + idCounter + Math.random().toString(36).slice(2, 6),
      distance: '', freight: '', h: '', m: '', ph: '', pm: ''
    };
  }

  function detectLang() {
    var nav = String(navigator.language || (navigator.languages && navigator.languages[0]) || '').toLowerCase();
    if (nav.indexOf('pt') === 0) return 'pt-BR';
    if (nav.indexOf('es') === 0) return 'es';
    return 'en-US'; // English, or any other device language
  }

  function defaultSettings() {
    return {
      lang: detectLang(),
      scale: String(C.DEFAULT_SCALE),
      units: 'metric',
      currency: 'EUR',
      fuel: {
        metric: { cons: '', price: '' },
        imperial: { cons: '', price: '' }
      }
    };
  }

  function str(v) {
    return v == null ? '' : String(v).slice(0, 20);
  }

  function sanitizeTrip(raw) {
    var t = newTrip();
    if (raw && typeof raw === 'object') {
      ['distance', 'freight', 'h', 'm', 'ph', 'pm'].forEach(function (k) { t[k] = str(raw[k]); });
    }
    return t;
  }

  var hadSavedData = false;

  function load() {
    var settings = defaultSettings();
    var trips = [newTrip()];
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var data = JSON.parse(raw);
        if (data && data.settings) {
          hadSavedData = true;
          var s = data.settings;
          if (SUPPORTED.indexOf(s.lang) >= 0) settings.lang = s.lang;
          if (s.scale != null) settings.scale = str(s.scale);
          if (s.units === 'imperial') settings.units = 'imperial';
          if (s.currency === 'USD') settings.currency = 'USD';
          if (s.fuel) {
            ['metric', 'imperial'].forEach(function (u) {
              if (s.fuel[u]) {
                settings.fuel[u].cons = str(s.fuel[u].cons);
                settings.fuel[u].price = str(s.fuel[u].price);
              }
            });
          }
        }
        if (data && Array.isArray(data.trips) && data.trips.length) {
          trips = data.trips.slice(0, MAX_TRIPS).map(sanitizeTrip);
        }
      }
    } catch (e) { /* storage unavailable or corrupted: start fresh */ }
    return { settings: settings, trips: trips };
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, settings: state.settings, trips: state.trips }));
    } catch (e) { /* ignore (private mode, quota, ...) */ }
  }

  var state = load();

  /* ----------------------------------------------------------------- i18n */

  function t(key, vars) {
    var dict = LOCALES[state.settings.lang] || LOCALES['en-US'] || {};
    var s = dict[key];
    if (s == null) s = (LOCALES['en-US'] || {})[key];
    if (s == null) return key;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    }
    return s;
  }

  var formatters = {};
  function fmtNumber(n, digits) {
    var k = state.settings.lang + '|' + digits;
    if (!formatters[k]) {
      formatters[k] = new Intl.NumberFormat(state.settings.lang, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
      });
    }
    return formatters[k].format(n);
  }

  function currencySymbol() { return state.settings.currency === 'USD' ? 'US$' : '€'; }
  function distUnit() { return state.settings.units === 'imperial' ? 'mi' : 'km'; }
  function volUnit() { return state.settings.units === 'imperial' ? 'gal' : 'L'; }

  function fmtMoney(n) {
    var negative = n < 0 && Math.round(Math.abs(n) * 100) > 0;
    return (negative ? '−' : '') + currencySymbol() + ' ' + fmtNumber(Math.abs(n), 2);
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function fmtDuration(seconds) {
    var p = C.splitSeconds(seconds);
    if (p.h > 0) return p.h + ' ' + t('hoursShort') + ' ' + pad2(p.m) + ' ' + t('minutesShort');
    if (p.m > 0) return p.m + ' ' + t('minutesShort') + ' ' + pad2(p.s) + ' ' + t('secondsShort');
    return p.s + ' ' + t('secondsShort');
  }

  /* ------------------------------------------------------------- DOM utils */

  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  /* ---------------------------------------------------------- static texts */

  function applyStaticTexts() {
    var s = state.settings;
    document.documentElement.lang = s.lang;
    document.title = t('appTitle') + ' — ETS2 & ATS';

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    var imperial = s.units === 'imperial';
    $('lblFuelCons').textContent = t(imperial ? 'consumptionImperial' : 'consumptionMetric');
    $('lblFuelPrice').textContent = t(imperial ? 'priceImperial' : 'priceMetric');
  }

  function syncSettingsInputs() {
    var s = state.settings;
    var fuel = s.fuel[s.units];
    $('setLang').value = s.lang;
    $('setScale').value = s.scale;
    $('setUnits').value = s.units;
    $('setCurrency').value = s.currency;
    $('setFuelCons').value = fuel.cons;
    $('setFuelPrice').value = fuel.price;
    validateScaleField();
  }

  function validateScaleField() {
    var v = $('setScale').value;
    var bad = v.trim() !== '' && !(C.num(v) > 0);
    $('setScale').classList.toggle('invalid', bad);
  }

  /* ----------------------------------------------------------- trip cards */

  function numberField(trip, field, labelText, suffixText) {
    var wrap = el('div', 'field');
    var id = 'trip-' + trip.id + '-' + field;
    var label = el('label', null, labelText);
    label.htmlFor = id;
    var input = el('input');
    input.type = 'number';
    input.id = id;
    input.setAttribute('inputmode', 'decimal');
    input.step = 'any';
    input.min = '0';
    input.value = trip[field];
    input.setAttribute('data-field', field);
    var box = el('div', 'input-suffix');
    box.appendChild(input);
    box.appendChild(el('span', null, suffixText));
    wrap.appendChild(label);
    wrap.appendChild(box);
    return wrap;
  }

  function timeGroup(trip, hField, mField, legendText, optional) {
    var fs = el('fieldset', 'time-group');
    var legend = el('legend', null, legendText);
    if (optional) {
      legend.appendChild(document.createTextNode(' '));
      legend.appendChild(el('span', 'tag', t('optional')));
    }
    fs.appendChild(legend);

    var row = el('div', 'time-row');
    [[hField, 'hoursLabel', 'hoursShort'], [mField, 'minutesLabel', 'minutesShort']].forEach(function (cfg) {
      var box = el('div', 'input-suffix');
      var input = el('input');
      input.type = 'number';
      input.id = 'trip-' + trip.id + '-' + cfg[0];
      input.setAttribute('inputmode', 'numeric');
      input.step = '1';
      input.min = '0';
      input.placeholder = '0';
      input.value = trip[cfg[0]];
      input.setAttribute('data-field', cfg[0]);
      input.setAttribute('aria-label', legendText + ' — ' + t(cfg[1]));
      box.appendChild(input);
      box.appendChild(el('span', null, t(cfg[2])));
      row.appendChild(box);
    });
    fs.appendChild(row);
    return fs;
  }

  function buildCard(trip, index) {
    var card = el('article', 'trip');
    card.setAttribute('data-id', trip.id);

    var head = el('div', 'trip-head');
    head.appendChild(el('h3', 'trip-title', t('tripN', { n: index + 1 })));
    head.appendChild(el('div', 'badges'));
    var remove = el('button', 'btn btn-ghost btn-small', t('removeTrip'));
    remove.type = 'button';
    remove.setAttribute('data-action', 'remove');
    remove.setAttribute('aria-label', t('removeTripLabel', { n: index + 1 }));
    remove.disabled = state.trips.length <= 1;
    head.appendChild(remove);
    card.appendChild(head);

    var fields = el('div', 'trip-fields');
    fields.appendChild(numberField(trip, 'distance', t('distance', { unit: distUnit() }), distUnit()));
    fields.appendChild(numberField(trip, 'freight', t('freight', { currency: currencySymbol() }), currencySymbol()));
    fields.appendChild(timeGroup(trip, 'h', 'm', t('travelTime'), false));
    fields.appendChild(timeGroup(trip, 'ph', 'pm', t('pickupTime'), true));
    card.appendChild(fields);

    card.appendChild(el('div', 'result'));
    return card;
  }

  function renderTrips() {
    var box = $('trips');
    clear(box);
    state.trips.forEach(function (trip, i) { box.appendChild(buildCard(trip, i)); });
    $('btnAdd').disabled = state.trips.length >= MAX_TRIPS;
    updateAll();
  }

  /* -------------------------------------------------------------- results */

  function calcSettings() {
    var s = state.settings;
    return { scale: s.scale, units: s.units, fuel: s.fuel[s.units] };
  }

  function metricRow(label, value, extraClass) {
    var row = el('div', 'metric' + (extraClass ? ' ' + extraClass : ''));
    row.appendChild(el('dt', null, label));
    row.appendChild(el('dd', null, value));
    return row;
  }

  function renderResult(card, r, rank, index, multi) {
    var badges = card.querySelector('.badges');
    var box = card.querySelector('.result');
    clear(badges);
    clear(box);

    var isBest = multi && r.valid && rank.rankOf[index] === 1;
    card.classList.toggle('is-best', isBest);

    if (!r.valid) {
      box.appendChild(el('p', 'hint', t('fillRequired')));
      return;
    }

    if (multi) {
      badges.appendChild(el('span', 'badge badge-rank', t('rankBadge', { n: rank.rankOf[index] })));
      if (isBest) badges.appendChild(el('span', 'badge badge-best', t('badgeBest')));
    }

    var perH = '/' + t('hoursShort');
    var primaryKey = C.rankingKey(r.fuelActive);
    var primary = el('div', 'primary' + (r[primaryKey] < 0 ? ' neg' : ''));
    primary.appendChild(el('div', 'primary-label', t(r.fuelActive ? 'profitPerHour' : 'perHour')));
    primary.appendChild(el('div', 'primary-value', fmtMoney(r[primaryKey]) + perH));
    box.appendChild(primary);

    var list = el('dl', 'metrics');
    list.appendChild(metricRow(t('realTime'), fmtDuration(r.realSeconds)));
    list.appendChild(metricRow(t('perDistance', { unit: distUnit() }), fmtMoney(r.perDistance) + '/' + distUnit()));
    if (r.fuelActive) {
      list.appendChild(metricRow(t('perHour'), fmtMoney(r.perHour) + perH));
      list.appendChild(metricRow(t('fuelUsed'), fmtNumber(r.fuelUsed, 1) + ' ' + volUnit()));
      list.appendChild(metricRow(t('fuelCost'), fmtMoney(r.fuelCost)));
      list.appendChild(metricRow(t('profit'), fmtMoney(r.profit), r.profit < 0 ? 'neg' : ''));
      list.appendChild(metricRow(t('profitPerDistance', { unit: distUnit() }),
        fmtMoney(r.profitPerDistance) + '/' + distUnit(), r.profitPerDistance < 0 ? 'neg' : ''));
    }
    box.appendChild(list);
  }

  function renderRanking(results, rank, multi) {
    var section = $('ranking');
    var list = $('rankingList');
    clear(list);
    if (!multi) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    $('rankingBy').textContent = t(rank.key === 'profitPerHour' ? 'rankingByProfit' : 'rankingByValue');

    var bestValue = results[rank.order[0]][rank.key];
    var perH = '/' + t('hoursShort');

    rank.order.forEach(function (idx) {
      var value = results[idx][rank.key];
      var li = el('li', 'rank-item' + (rank.rankOf[idx] === 1 ? ' is-best' : ''));
      li.appendChild(el('span', 'rank-pos', String(rank.rankOf[idx])));

      var body = el('div', 'rank-body');
      var line = el('div', 'rank-line');
      line.appendChild(el('span', 'rank-name', t('tripN', { n: idx + 1 })));
      line.appendChild(el('span', 'rank-value' + (value < 0 ? ' neg' : ''), fmtMoney(value) + perH));
      body.appendChild(line);

      if (bestValue > 0) {
        var pct = Math.max(0, Math.min(100, (value / bestValue) * 100));
        var bar = el('div', 'bar');
        var fill = el('span');
        fill.style.width = pct.toFixed(1) + '%';
        bar.appendChild(fill);
        body.appendChild(bar);
        body.appendChild(el('small', 'rank-note',
          rank.rankOf[idx] === 1 ? t('bestLabel') : t('percentOfBest', { p: fmtNumber(pct, 0) })));
      }
      li.appendChild(body);
      list.appendChild(li);
    });
  }

  function updateAll() {
    var settings = calcSettings();
    var results = state.trips.map(function (trip) { return C.calcTrip(trip, settings); });
    var rank = C.rankTrips(results);
    var multi = rank.order.length >= 2;
    var cards = $('trips').querySelectorAll('.trip');
    for (var i = 0; i < cards.length; i++) {
      renderResult(cards[i], results[i], rank, i, multi);
    }
    renderRanking(results, rank, multi);
  }

  function renderAll() {
    applyStaticTexts();
    syncSettingsInputs();
    renderTrips();
  }

  /* --------------------------------------------------------------- events */

  function findTrip(id) {
    for (var i = 0; i < state.trips.length; i++) {
      if (state.trips[i].id === id) return i;
    }
    return -1;
  }

  $('trips').addEventListener('input', function (e) {
    var input = e.target;
    var field = input.getAttribute && input.getAttribute('data-field');
    if (!field) return;
    var card = input.closest('.trip');
    var idx = card ? findTrip(card.getAttribute('data-id')) : -1;
    if (idx < 0) return;
    state.trips[idx][field] = str(input.value);
    save();
    updateAll();
  });

  $('trips').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action="remove"]');
    if (!btn || state.trips.length <= 1) return;
    var card = btn.closest('.trip');
    var idx = findTrip(card.getAttribute('data-id'));
    if (idx < 0) return;
    state.trips.splice(idx, 1);
    save();
    renderTrips();
  });

  $('btnAdd').addEventListener('click', function () {
    if (state.trips.length >= MAX_TRIPS) return;
    var trip = newTrip();
    state.trips.push(trip);
    save();
    renderTrips();
    var input = $('trip-' + trip.id + '-distance');
    if (input) {
      input.focus();
      input.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  });

  $('btnClear').addEventListener('click', function () {
    if (!window.confirm(t('clearConfirm'))) return;
    state.trips = [newTrip()];
    save();
    renderTrips();
  });

  $('setLang').addEventListener('change', function (e) {
    state.settings.lang = e.target.value;
    save();
    renderAll();
  });

  $('setUnits').addEventListener('change', function (e) {
    state.settings.units = e.target.value === 'imperial' ? 'imperial' : 'metric';
    save();
    renderAll();
  });

  $('setCurrency').addEventListener('change', function (e) {
    state.settings.currency = e.target.value === 'USD' ? 'USD' : 'EUR';
    save();
    renderAll();
  });

  $('setScale').addEventListener('input', function (e) {
    state.settings.scale = str(e.target.value);
    validateScaleField();
    save();
    updateAll();
  });

  $('setFuelCons').addEventListener('input', function (e) {
    state.settings.fuel[state.settings.units].cons = str(e.target.value);
    save();
    updateAll();
  });

  $('setFuelPrice').addEventListener('input', function (e) {
    state.settings.fuel[state.settings.units].price = str(e.target.value);
    save();
    updateAll();
  });

  /* The settings panel is always open on wide screens and collapsible on phones. */
  var desktop = window.matchMedia(DESKTOP_QUERY);
  function syncSettingsOpen() {
    if (desktop.matches) $('settings').open = true;
  }
  if (desktop.addEventListener) desktop.addEventListener('change', syncSettingsOpen);
  else if (desktop.addListener) desktop.addListener(syncSettingsOpen);

  /* ----------------------------------------------------------------- init */

  renderAll();
  $('settings').open = desktop.matches || !hadSavedData; // phones: collapsed once the user has set things up

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline mode unavailable */ });
    });
  }
})();
