/*
 * Freight Compare — calculation logic (pure functions, no DOM).
 * Works in the browser (window.FreightCalc) and in Node (module.exports) for tests.
 *
 * Model
 *   real time of a trip = fixed time + distance × pace(weight class)
 *   - fixed time: real seconds that do not depend on distance (leaving the yard, slow city
 *     stretches, parking at the destination)
 *   - pace: real seconds per km, one value per cargo-weight class
 *   - optional distance to the cargo: driven with an empty trailer, so it uses the Light pace
 *
 * The default values below were measured by the author (see README, "Author's reference values").
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FreightCalc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var KM_PER_MILE = 1.609344;
  var LB_PER_TONNE = 2204.62262;

  /** Weight classes, from lightest to heaviest. */
  var CLASSES = ['light', 'medium', 'heavy', 'superheavy'];

  /** Upper limits (exclusive), in metric tonnes, of Light, Medium and Heavy. 40 t or more = Super heavy. */
  var CLASS_LIMITS_T = [15, 25, 40];

  /** Fixed real time per trip, in seconds (author's measurement: about 5 minutes). */
  var DEFAULT_FIXED_SECONDS = 300;

  /** Real seconds per km, per class (author's measurements, fixed time already subtracted). */
  var DEFAULT_PACES = {
    light: 1.54,
    medium: 2.60,
    heavy: 2.94,
    superheavy: 3.11 // not measured: extrapolated from the other three
  };

  /** Classes whose default pace is an estimate rather than a measurement. */
  var ESTIMATED = { superheavy: true };

  /** Parses a number from a string/number. Returns NaN when empty or invalid. */
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    if (typeof v !== 'string') return NaN;
    var s = v.trim().replace(',', '.');
    if (s === '') return NaN;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  /** Like num(), but empty/invalid becomes 0 (used for optional fields). */
  function numOrZero(v) {
    var n = num(v);
    return isNaN(n) ? 0 : n;
  }

  function isImperial(units) { return units === 'imperial'; }

  /** Distance typed by the user (km or mi) to kilometers. */
  function distanceToKm(d, units) {
    return isImperial(units) ? d * KM_PER_MILE : d;
  }

  /** Cargo weight typed by the user (t or lb) to metric tonnes. */
  function weightToTonnes(w, units) {
    return isImperial(units) ? w / LB_PER_TONNE : w;
  }

  /** Weight class for a weight in metric tonnes. Returns null when the weight is not positive. */
  function classify(tonnes) {
    if (!(tonnes > 0)) return null;
    for (var i = 0; i < CLASS_LIMITS_T.length; i++) {
      if (tonnes < CLASS_LIMITS_T[i]) return CLASSES[i];
    }
    return CLASSES[CLASSES.length - 1];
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

  /** Fixed time in seconds from the minutes typed by the user; invalid/negative falls back to the default. */
  function fixedSecondsFrom(fixedMin) {
    var n = num(fixedMin);
    return n >= 0 ? n * 60 : DEFAULT_FIXED_SECONDS;
  }

  /** Pace in real seconds per km  →  minutes per 100 km (or per 100 mi), for display. */
  function paceToDisplay(secPerKm, units) {
    var perUnit = isImperial(units) ? secPerKm * KM_PER_MILE : secPerKm;
    return (perUnit * 100) / 60;
  }

  /** Minutes per 100 km (or per 100 mi)  →  real seconds per km. Inverse of paceToDisplay. */
  function displayToPace(minPer100, units) {
    var perUnit = (minPer100 * 60) / 100;
    return isImperial(units) ? perUnit / KM_PER_MILE : perUnit;
  }

  /**
   * Pace (seconds per km) measured by the player on one trip.
   * Returns null when the measurement is not usable (time not longer than the fixed time, or no distance).
   */
  function calibratePace(realSeconds, fixedSeconds, distanceKm) {
    if (!(distanceKm > 0) || !(realSeconds > fixedSeconds)) return null;
    return (realSeconds - fixedSeconds) / distanceKm;
  }

  function mean(list) {
    if (!list || !list.length) return NaN;
    var sum = 0;
    for (var i = 0; i < list.length; i++) sum += list[i];
    return sum / list.length;
  }

  /**
   * Fuel is considered "filled in" only when both consumption and price are > 0.
   * fuel = { cons, price } (strings or numbers). cons is km/L (metric) or mpg (imperial).
   */
  function hasFuel(fuel) {
    return !!fuel && num(fuel.cons) > 0 && num(fuel.price) > 0;
  }

  /**
   * Calculates all results for one trip.
   * trip:     { distance, freight, weight, pickup }   (strings or numbers; pickup is optional)
   *           distance/pickup in km or mi, weight in t or lb, according to settings.units
   * settings: { units: 'metric' | 'imperial', fixedSeconds, paces: {light, medium, heavy, superheavy} (s/km),
   *             fuel: { cons, price } (for the active unit system) }
   * Returns { valid: false } when a required field is missing.
   */
  function calcTrip(trip, settings) {
    settings = settings || {};
    var units = isImperial(settings.units) ? 'imperial' : 'metric';
    var distance = num(trip.distance);
    var freight = num(trip.freight);
    var weight = num(trip.weight);

    if (!(distance > 0) || !(freight > 0) || !(weight > 0)) {
      return { valid: false };
    }

    var cls = classify(weightToTonnes(weight, units));
    var pickup = Math.max(0, numOrZero(trip.pickup));
    var paces = settings.paces || DEFAULT_PACES;
    var pace = paces[cls] > 0 ? paces[cls] : DEFAULT_PACES[cls];
    var pickupPace = paces.light > 0 ? paces.light : DEFAULT_PACES.light;
    var fixedSeconds = settings.fixedSeconds >= 0 ? settings.fixedSeconds : DEFAULT_FIXED_SECONDS;

    var roadSeconds = distanceToKm(distance, units) * pace + distanceToKm(pickup, units) * pickupPace;
    var realSeconds = fixedSeconds + roadSeconds;
    var realHours = realSeconds / 3600;

    var r = {
      valid: true,
      cls: cls,
      distance: distance,
      freight: freight,
      weight: weight,
      pickup: pickup,
      pace: pace,
      fixedSeconds: fixedSeconds,
      roadSeconds: roadSeconds,
      realSeconds: realSeconds,
      realHours: realHours,
      perDistance: freight / distance,
      perHour: freight / realHours,
      fuelActive: false
    };

    var fuel = settings.fuel;
    if (hasFuel(fuel)) {
      var cons = num(fuel.cons);
      var price = num(fuel.price);
      // metric: cons = km/L, price per liter; imperial: cons = mpg (US), price per US gallon.
      // Fuel is spent on the freight distance plus the drive to the cargo.
      var used = (distance + pickup) / cons;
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
    KM_PER_MILE: KM_PER_MILE,
    LB_PER_TONNE: LB_PER_TONNE,
    CLASSES: CLASSES,
    CLASS_LIMITS_T: CLASS_LIMITS_T,
    DEFAULT_FIXED_SECONDS: DEFAULT_FIXED_SECONDS,
    DEFAULT_PACES: DEFAULT_PACES,
    ESTIMATED: ESTIMATED,
    num: num,
    numOrZero: numOrZero,
    distanceToKm: distanceToKm,
    weightToTonnes: weightToTonnes,
    classify: classify,
    splitSeconds: splitSeconds,
    fixedSecondsFrom: fixedSecondsFrom,
    paceToDisplay: paceToDisplay,
    displayToPace: displayToPace,
    calibratePace: calibratePace,
    mean: mean,
    hasFuel: hasFuel,
    calcTrip: calcTrip,
    rankingKey: rankingKey,
    rankTrips: rankTrips
  };
});
