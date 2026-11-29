/*
 * Freight Compare — user interface.
 * Plain JavaScript, no framework, no build step. All data stays on the device (localStorage).
 */
(function () {
  'use strict';

  var C = window.FreightCalc;
  var LOCALES = window.LOCALES || {};
  var SUPPORTED = ['pt-BR', 'en-US', 'es'];
  var STORAGE_KEY = 'freightCompare.v1'; // same key as v1.0x: old data is migrated on load
  var DATA_VERSION = 2;
  var MAX_TRIPS = 5;
  var MAX_SAMPLES = 20;
  var DESKTOP_QUERY = '(min-width: 900px)';
  var UPDATE_CHECK_MS = 60 * 60 * 1000;
  var CLASS_LABEL_KEYS = { light: 'classLight', medium: 'classMedium', heavy: 'classHeavy', superheavy: 'classSuperHeavy' };

  /* ---------------------------------------------------------------- state */

  var idCounter = 0;
  function newTrip() {
    idCounter += 1;
    return {
      id: Date.now().toString(36) + idCounter + Math.random().toString(36).slice(2, 6),
      distance: '', freight: '', weight: '', pickup: ''
    };
  }

  function detectLang() {
    var nav = String(navigator.language || (navigator.languages && navigator.languages[0]) || '').toLowerCase();
    if (nav.indexOf('pt') === 0) return 'pt-BR';
    if (nav.indexOf('es') === 0) return 'es';
    return 'en-US'; // English, or any other device language
  }

  function defaultPaces() {
    var p = {};
    C.CLASSES.forEach(function (c) { p[c] = { manual: null, samples: [] }; });
    return p;
  }

  function defaultSettings() {
    return {
      lang: detectLang(),
      units: 'metric',
      currency: 'EUR',
      fixedMin: String(C.DEFAULT_FIXED_SECONDS / 60),
      paces: defaultPaces(),
      fuel: {
        metric: { cons: '', price: '' },
        imperial: { cons: '', price: '' }
      }
    };
  }

  function str(v) {
    return v == null ? '' : String(v).slice(0, 20);
  }

  function goodPace(n) {
    return typeof n === 'number' && isFinite(n) && n > 0 && n < 1000;
  }

  function sanitizeTrip(raw) {
    var t = newTrip();
    if (raw && typeof raw === 'object') {
      ['distance', 'freight', 'weight', 'pickup'].forEach(function (k) { t[k] = str(raw[k]); });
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
          if (s.units === 'imperial') settings.units = 'imperial';
          if (s.currency === 'USD') settings.currency = 'USD';
          if (s.fixedMin != null && data.v >= 2) settings.fixedMin = str(s.fixedMin);
          if (s.paces && typeof s.paces === 'object') {
            C.CLASSES.forEach(function (c) {
              var p = s.paces[c];
              if (!p || typeof p !== 'object') return;
              if (goodPace(p.manual)) settings.paces[c].manual = p.manual;
              if (Array.isArray(p.samples)) {
                settings.paces[c].samples = p.samples.filter(goodPace).slice(-MAX_SAMPLES);
              }
            });
          }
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
          // v1 trips only carry distance and freight; the weight is filled in again by the user
          trips = data.trips.slice(0, MAX_TRIPS).map(sanitizeTrip);
        }
      }
    } catch (e) { /* storage unavailable or corrupted: start fresh */ }
    return { settings: settings, trips: trips };
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: DATA_VERSION, settings: state.settings, trips: state.trips }));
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

  function imperial() { return state.settings.units === 'imperial'; }
  function currencySymbol() { return state.settings.currency === 'USD' ? 'US$' : '€'; }
  function distUnit() { return imperial() ? 'mi' : 'km'; }
  function volUnit() { return imperial() ? 'gal' : 'L'; }
  function weightUnit() { return imperial() ? 'lb' : 't'; }

  function fmtMoney(n) {
    var negative = n < 0 && Math.round(Math.abs(n) * 100) > 0;
    return (negative ? '−' : '') + currencySymbol() + ' ' + fmtNumber(Math.abs(n), 2);
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function fmtDuration(seconds) {
    var p = C.splitSeconds(seconds);
    if (p.h > 0) return p.h + ' ' + t('hoursShort') + ' ' + pad2(p.m) + ' ' + t('minutesShort');
    if (p.m > 0) return p.m + ' ' + t('minutesShort') + ' ' + pad2(p.s) + ' ' + t('secondsShort');
    return p.s + ' ' + t('secondsShort');
  }

  /** Pace (s/km) as text: "2,57 min/100 km". */
  function fmtPace(secPerKm) {
    return fmtNumber(C.paceToDisplay(secPerKm, state.settings.units), 2) + ' ' + t('minutesShort') + '/100 ' + distUnit();
  }

  function className(cls) { return t(CLASS_LABEL_KEYS[cls]); }

  /** Weight range text of a class in the active unit system. */
  function rangeText(i) {
    var limits = C.CLASS_LIMITS_T.map(function (x) {
      var v = imperial() ? Math.round(x * C.LB_PER_TONNE) : x;
      return fmtNumber(v, 0) + ' ' + weightUnit();
    });
    if (i === 0) return t('rangeUnder', { n: limits[0] });
    if (i === C.CLASSES.length - 1) return t('rangeFrom', { n: limits[limits.length - 1] });
    return t('rangeBetween', { a: limits[i - 1], b: limits[i] });
  }

  /* ----------------------------------------------------------------- paces */

  /** Effective pace (s/km) of a class: the player's own edit, else the mean of calibrations, else the author's value. */
  function effectivePace(cls) {
    var p = state.settings.paces[cls];
    if (p.manual > 0) return p.manual;
    if (p.samples.length) return C.mean(p.samples);
    return C.DEFAULT_PACES[cls];
  }

  function paceSource(cls) {
    var p = state.settings.paces[cls];
    if (p.manual > 0) return t('sourceManual');
    if (p.samples.length) return t('sourceYours', { n: p.samples.length });
    return t(C.ESTIMATED[cls] ? 'sourceEstimated' : 'sourceAuthor');
  }

  function paceIsCustom(cls) {
    var p = state.settings.paces[cls];
    return p.manual > 0 || p.samples.length > 0;
  }

  function allPaces() {
    var o = {};
    C.CLASSES.forEach(function (c) { o[c] = effectivePace(c); });
    return o;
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
    $('lblFuelCons').textContent = t(imperial() ? 'consumptionImperial' : 'consumptionMetric');
    $('lblFuelPrice').textContent = t(imperial() ? 'priceImperial' : 'priceMetric');
    $('paceHint').textContent = t('paceHint', { unit: distUnit() });
  }

  function validateFixedField() {
    var v = $('setFixed').value;
    var bad = v.trim() !== '' && !(C.num(v) >= 0);
    $('setFixed').classList.toggle('invalid', bad);
  }

  function syncSettingsInputs() {
    var s = state.settings;
    var fuel = s.fuel[s.units];
    $('setLang').value = s.lang;
    $('setUnits').value = s.units;
    $('setCurrency').value = s.currency;
    $('setFuelCons').value = fuel.cons;
    $('setFuelPrice').value = fuel.price;
    $('setFixed').value = s.fixedMin;
    validateFixedField();
    renderPaceRows();
  }

  /* ------------------------------------------------------------ pace rows */

  var paceRefs = {};

  function renderPaceRows() {
    var box = $('paceRows');
    clear(box);
    paceRefs = {};
    C.CLASSES.forEach(function (cls, i) {
      var row = el('div', 'pace-row');
      var id = 'pace-' + cls;

      var head = el('div', 'pace-head');
      var label = el('label', 'pace-name', className(cls));
      label.htmlFor = id;
      head.appendChild(label);
      head.appendChild(el('span', 'pace-range', rangeText(i)));
      row.appendChild(head);

      var line = el('div', 'pace-line');
      var input = el('input');
      input.type = 'number';
      input.id = id;
      input.setAttribute('inputmode', 'decimal');
      input.step = 'any';
      input.min = '0';
      input.setAttribute('data-class', cls);
      var box2 = el('div', 'input-suffix');
      box2.appendChild(input);
      box2.appendChild(el('span', null, t('minutesShort') + '/100 ' + distUnit()));
      line.appendChild(box2);

      var restore = el('button', 'btn btn-ghost btn-small', t('restore'));
      restore.type = 'button';
      restore.setAttribute('data-class', cls);
      restore.setAttribute('aria-label', t('restoreLabel', { 'class': className(cls) }));
      line.appendChild(restore);
      row.appendChild(line);

      var tag = el('small', 'pace-source');
      row.appendChild(tag);

      box.appendChild(row);
      paceRefs[cls] = { input: input, tag: tag, restore: restore };
      refreshPaceRow(cls, true);
    });
  }

  function refreshPaceRow(cls, writeInput) {
    var ref = paceRefs[cls];
    if (!ref) return;
    if (writeInput) {
      ref.input.value = String(Math.round(C.paceToDisplay(effectivePace(cls), state.settings.units) * 100) / 100);
    }
    ref.input.classList.remove('invalid');
    ref.tag.textContent = paceSource(cls);
    ref.tag.classList.toggle('is-custom', paceIsCustom(cls));
    ref.restore.disabled = !paceIsCustom(cls);
  }

  /* ----------------------------------------------------------- trip cards */

  function numberField(trip, field, labelText, suffixText, optional) {
    var wrap = el('div', 'field');
    var id = 'trip-' + trip.id + '-' + field;
    var label = el('label', null, labelText);
    label.htmlFor = id;
    if (optional) {
      label.appendChild(document.createTextNode(' '));
      label.appendChild(el('span', 'tag', t('optional')));
    }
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

  function buildCalibration(trip) {
    var area = el('div', 'calib-area');

    var toggle = el('button', 'btn btn-ghost btn-small', t('calibrate'));
    toggle.type = 'button';
    toggle.setAttribute('data-action', 'calib-toggle');
    toggle.setAttribute('aria-expanded', 'false');
    area.appendChild(toggle);

    var panel = el('div', 'calib-panel');
    panel.hidden = true;
    panel.appendChild(el('p', 'hint', t('calibrateHelp')));

    var row = el('div', 'time-row');
    [['calMin', 'calibrateMinutes'], ['calSec', 'calibrateSeconds']].forEach(function (cfg) {
      var f = el('div', 'field');
      var lab = el('label', null, t(cfg[1]));
      var input = el('input');
      input.type = 'number';
      input.id = 'trip-' + trip.id + '-' + cfg[0];
      lab.htmlFor = input.id;
      input.setAttribute('inputmode', 'numeric');
      input.step = '1';
      input.min = '0';
      input.placeholder = '0';
      input.setAttribute('data-cal', cfg[0]);
      f.appendChild(lab);
      f.appendChild(input);
      row.appendChild(f);
    });
    panel.appendChild(row);

    var actions = el('div', 'calib-actions');
    var saveBtn = el('button', 'btn btn-primary btn-small', t('calibrateSave'));
    saveBtn.type = 'button';
    saveBtn.setAttribute('data-action', 'calib-save');
    var closeBtn = el('button', 'btn btn-ghost btn-small', t('calibrateCancel'));
    closeBtn.type = 'button';
    closeBtn.setAttribute('data-action', 'calib-close');
    actions.appendChild(saveBtn);
    actions.appendChild(closeBtn);
    panel.appendChild(actions);

    var msg = el('p', 'calib-msg');
    msg.setAttribute('role', 'status');
    panel.appendChild(msg);

    area.appendChild(panel);
    return area;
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
    fields.appendChild(numberField(trip, 'weight', t('weight', { unit: weightUnit() }), weightUnit()));
    fields.appendChild(numberField(trip, 'pickup', t('pickupDistance', { unit: distUnit() }), distUnit(), true));
    card.appendChild(fields);

    card.appendChild(el('div', 'result'));
    card.appendChild(buildCalibration(trip));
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
    return {
      units: s.units,
      fixedSeconds: C.fixedSecondsFrom(s.fixedMin),
      paces: allPaces(),
      fuel: s.fuel[s.units]
    };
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
    var clsText = className(r.cls) + (C.ESTIMATED[r.cls] && !paceIsCustom(r.cls) ? ' · ' + t('sourceEstimated') : '');
    badges.appendChild(el('span', 'badge badge-class', clsText));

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
      list.appendChild(metricRow(t('fuelUsed'), fmtNumber(r.fuelUsed, 1) + ' ' + volUnit()));
      list.appendChild(metricRow(t('fuelCost'), fmtMoney(r.fuelCost)));
      list.appendChild(metricRow(t('profit'), fmtMoney(r.profit), r.profit < 0 ? 'neg' : ''));
      list.appendChild(metricRow(t('profitPerDistance', { unit: distUnit() }),
        fmtMoney(r.profitPerDistance) + '/' + distUnit(), r.profitPerDistance < 0 ? 'neg' : ''));
    }
    box.appendChild(list);

    box.appendChild(el('p', 'detail', t('realTimeBreakdown', {
      fixed: fmtDuration(r.fixedSeconds),
      road: fmtDuration(r.roadSeconds)
    })));
    box.appendChild(el('p', 'detail', t('paceUsed', { pace: fmtPace(r.pace), source: paceSource(r.cls) })));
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

  /* ---------------------------------------------------------- calibration */

  function calibrateFromCard(card) {
    var idx = findTrip(card.getAttribute('data-id'));
    var msg = card.querySelector('.calib-msg');
    msg.classList.remove('ok');
    if (idx < 0) return;
    var trip = state.trips[idx];

    var distance = C.num(trip.distance);
    var weight = C.num(trip.weight);
    var cls = C.classify(C.weightToTonnes(weight, state.settings.units));
    if (!(distance > 0) || !cls) {
      msg.textContent = t('calibrateNeed');
      return;
    }

    var mins = C.numOrZero(card.querySelector('[data-cal="calMin"]').value);
    var secs = C.numOrZero(card.querySelector('[data-cal="calSec"]').value);
    var real = Math.max(0, mins) * 60 + Math.max(0, secs);
    if (!(real > 0)) {
      msg.textContent = t('calibrateEnterTime');
      return;
    }

    var fixed = C.fixedSecondsFrom(state.settings.fixedMin);
    var pace = C.calibratePace(real, fixed, C.distanceToKm(distance, state.settings.units));
    if (pace === null || !goodPace(pace)) {
      msg.textContent = t('calibrateTooShort', { fixed: fmtDuration(fixed) });
      return;
    }

    var p = state.settings.paces[cls];
    p.samples.push(pace);
    if (p.samples.length > MAX_SAMPLES) p.samples = p.samples.slice(-MAX_SAMPLES);
    p.manual = null; // the new measurement takes over from a typed value
    save();
    refreshPaceRow(cls, true);
    updateAll();

    // updateAll() does not rebuild the card, so the message element is still the same one
    msg.textContent = t('calibrateSaved', { pace: fmtPace(effectivePace(cls)), 'class': className(cls), n: p.samples.length });
    msg.classList.add('ok');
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
    var btn = e.target.closest && e.target.closest('[data-action]');
    if (!btn) return;
    var card = btn.closest('.trip');
    if (!card) return;
    var action = btn.getAttribute('data-action');

    if (action === 'remove') {
      if (state.trips.length <= 1) return;
      var idx = findTrip(card.getAttribute('data-id'));
      if (idx < 0) return;
      state.trips.splice(idx, 1);
      save();
      renderTrips();
    } else if (action === 'calib-toggle') {
      var panel = card.querySelector('.calib-panel');
      panel.hidden = !panel.hidden;
      btn.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
      card.querySelector('.calib-msg').textContent = '';
    } else if (action === 'calib-close') {
      card.querySelector('.calib-panel').hidden = true;
      card.querySelector('[data-action="calib-toggle"]').setAttribute('aria-expanded', 'false');
    } else if (action === 'calib-save') {
      calibrateFromCard(card);
    }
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

  $('setFixed').addEventListener('input', function (e) {
    state.settings.fixedMin = str(e.target.value);
    validateFixedField();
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

  /* Pace inputs: a typed value overrides the author's/calibrated one; empty falls back to it. */
  $('paceRows').addEventListener('input', function (e) {
    var cls = e.target.getAttribute && e.target.getAttribute('data-class');
    if (!cls || !state.settings.paces[cls] || e.target.tagName !== 'INPUT') return;
    var raw = e.target.value;
    var p = state.settings.paces[cls];
    if (raw.trim() === '') {
      p.manual = null;
      e.target.classList.remove('invalid');
    } else {
      var n = C.num(raw);
      if (!(n > 0)) {
        e.target.classList.add('invalid');
        return;
      }
      var pace = C.displayToPace(n, state.settings.units);
      if (!goodPace(pace)) {
        e.target.classList.add('invalid');
        return;
      }
      p.manual = pace;
      e.target.classList.remove('invalid');
    }
    save();
    refreshPaceRow(cls, false);
    updateAll();
  });

  /* When the field loses focus, show the value actually in use. */
  $('paceRows').addEventListener('change', function (e) {
    var cls = e.target.getAttribute && e.target.getAttribute('data-class');
    if (cls && paceRefs[cls] && e.target.tagName === 'INPUT') refreshPaceRow(cls, true);
  });

  $('paceRows').addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button[data-class]');
    if (!btn) return;
    var cls = btn.getAttribute('data-class');
    if (!state.settings.paces[cls]) return;
    state.settings.paces[cls] = { manual: null, samples: [] };
    save();
    refreshPaceRow(cls, true);
    updateAll();
  });

  /* The settings panel is always open on wide screens and collapsible on phones. */
  var desktop = window.matchMedia(DESKTOP_QUERY);
  function syncSettingsOpen() {
    if (desktop.matches) $('settings').open = true;
  }
  if (desktop.addEventListener) desktop.addEventListener('change', syncSettingsOpen);
  else if (desktop.addListener) desktop.addListener(syncSettingsOpen);

  /* ------------------------------------------------- offline + new version */

  function showUpdateBanner() {
    $('updateBanner').hidden = false;
  }

  $('btnUpdate').addEventListener('click', function () { window.location.reload(); });

  function setupServiceWorker() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;

    // A controller at load time means this is not the first visit: a later change of controller is a new version.
    // (On the very first visit the worker also takes control, and that must not show the banner.)
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController) showUpdateBanner();
    });

    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        function check() { reg.update().catch(function () { /* offline */ }); }
        setInterval(check, UPDATE_CHECK_MS);
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'visible') check();
        });
      }).catch(function () { /* offline mode unavailable */ });
    });
  }

  /* ----------------------------------------------------------------- init */

  renderAll();
  $('settings').open = desktop.matches || !hadSavedData; // phones: collapsed once the user has set things up
  setupServiceWorker();
})();
