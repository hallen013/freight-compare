/*
 * Freight Compare — calculation logic (pure functions, no DOM).
 * Works in the browser (window.FreightCalc) and in Node (module.exports) for tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FreightCalc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULT_SCALE = 4; // real seconds per 1 game minute

  /** Parses a number from a string/number. Returns NaN when empty or invalid. */
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    if (typeof v !== 'string') return NaN;
    var s = v.trim().replace(',', '.');
    if (s === '') return NaN;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  /** Like num(), but empty/invalid becomes 0 (used for optional time fields). */
  function numOrZero(v) {
    var n = num(v);
    return isNaN(n) ? 0 : n;
  }

  /** Converts hours + minutes (strings or numbers) to total minutes. */
  function toMinutes(h, m) {
    return Math.max(0, numOrZero(h)) * 60 + Math.max(0, numOrZero(m));
  }

  /** Splits a number of seconds into whole hours/minutes/seconds. */
  function splitSeconds(totalSeconds) {
    var t = Math.max(0, Math.round(totalSeconds));
    return {
      h: Math.floor(t / 3600),
      m: Math.floor((t % 3600) / 60),
      s: t % 60
    };
  }

  /** Returns the time scale (real seconds per game minute), falling back to the default. */
  function getScale(settings) {
    var s = num(settings && settings.scale);
    return s > 0 ? s : DEFAULT_SCALE;
  }

  /**
   * Fuel is considered "filled in" only when both consumption and price are > 0.
   * fuel = { cons, price } (strings or numbers)
   */
  function hasFuel(fuel) {
    return !!fuel && num(fuel.cons) > 0 && num(fuel.price) > 0;
  }

  /**
   * Calculates all results for one trip.
   * trip:     { distance, freight, h, m, ph, pm }  (strings or numbers; ph/pm = optional pickup time)
   * settings: { scale, units: 'metric' | 'imperial', fuel: { cons, price } }  (fuel already for the active unit system)
   * Returns { valid: false } when required fields are missing.
   */
  function calcTrip(trip, settings) {
    var distance = num(trip.distance);
    var freight = num(trip.freight);
    var driveMin = toMinutes(trip.h, trip.m);

    if (!(distance > 0) || !(freight > 0) || !(driveMin > 0)) {
      return { valid: false };
    }

    var pickupMin = toMinutes(trip.ph, trip.pm);
    var realSeconds = (driveMin + pickupMin) * getScale(settings);
    var realHours = realSeconds / 3600;

    var r = {
      valid: true,
      distance: distance,
      freight: freight,
      realSeconds: realSeconds,
      realHours: realHours,
      perDistance: freight / distance,
      perHour: freight / realHours,
      fuelActive: false
    };

    var fuel = settings && settings.fuel;
    if (hasFuel(fuel)) {
      var cons = num(fuel.cons);
      var price = num(fuel.price);
      // metric: cons = L/100 km, price per liter; imperial: cons = mpg (US), price per US gallon
      var used = settings.units === 'imperial' ? distance / cons : (distance / 100) * cons;
      var cost = used * price;
      var profit = freight - cost;
      r.fuelActive = true;
      r.fuelUsed = used;
      r.fuelCost = cost;
      r.profit = profit;
      r.profitPerDistance = profit / distance;
      r.profitPerHour = profit / realHours;
    }
    return r;
  }

  /** The metric used to rank trips. */
  function rankingKey(fuelActive) {
    return fuelActive ? 'profitPerHour' : 'perHour';
  }

  /**
   * Ranks calculated trips (array of calcTrip results, in input order).
   * Returns { key, order: [indexes best→worst], best: [indexes tied for best], rankOf: {index: position (1-based)} }
   * Invalid trips are ignored. Equal values share the same position.
   */
  function rankTrips(results) {
    var valid = [];
    for (var i = 0; i < results.length; i++) {
      if (results[i] && results[i].valid) valid.push(i);
    }
    var fuelActive = valid.length > 0 && results[valid[0]].fuelActive;
    var key = rankingKey(fuelActive);

    var order = valid.slice().sort(function (a, b) {
      var d = results[b][key] - results[a][key];
      return d !== 0 ? d : a - b;
    });

    var rankOf = {};
    var best = [];
    var EPS = 1e-9;
    for (var p = 0; p < order.length; p++) {
      var idx = order[p];
      if (p > 0 && Math.abs(results[idx][key] - results[order[p - 1]][key]) <= EPS) {
        rankOf[idx] = rankOf[order[p - 1]];
      } else {
        rankOf[idx] = p + 1;
      }
      if (rankOf[idx] === 1) best.push(idx);
    }
    return { key: key, order: order, best: best, rankOf: rankOf };
  }

  return {
    DEFAULT_SCALE: DEFAULT_SCALE,
    num: num,
    numOrZero: numOrZero,
    toMinutes: toMinutes,
    splitSeconds: splitSeconds,
    getScale: getScale,
    hasFuel: hasFuel,
    calcTrip: calcTrip,
    rankingKey: rankingKey,
    rankTrips: rankTrips
  };
});
