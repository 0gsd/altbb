/*! AltBB's color engine: swaps palettes, and turns a light ALT dark or a dark one light. MIT license.
    tools/build.mjs copies this file into altbb.js. It has no page in it, so the SDK runs the same code in Node. */
(function (scope) {
  "use strict";

  // colors --------------------------------------------------------------------
  // Worked out in OKLCH (lightness, strength, hue), where equal lightness looks equally light whatever the hue.

  function linear(L, C, h) {
    var a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    var m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    var s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }

  // The nearest color a screen can show, as "rrggbb": same lightness and hue, less strength.
  function toHex(c) {
    var C = c.C, out = linear(c.L, C, c.h), tries = 0;
    while (tries++ < 80 && out.some(function (x) { return x < -0.0005 || x > 1.0005; })) { C *= 0.94; out = linear(c.L, C, c.h); }
    return out.map(function (x) {
      x = Math.min(1, Math.max(0, x));
      return two((x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055) * 255);
    }).join("");
  }
  function two(n) { return ("0" + Math.round(n).toString(16)).slice(-2); }
  function channels(hex) {
    return [0, 2, 4].map(function (i) {
      var v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
  }
  function fromHex(hex) {
    var c = channels(hex);
    var l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]);
    var m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]);
    var s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
    var a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, b = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return { L: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, C: Math.hypot(a, b), a: a, b: b, h: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 };
  }
  function contrast(x, y) {
    function lum(hex) { var c = channels(hex); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
    var a = lum(x), b = lum(y);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  // #hex, rgb(), hsl(), black or white, as { hex: "rrggbb", alpha: "" or "80" }. Null for anything else, or see-through.
  function read(text) {
    text = String(text || "").trim().toLowerCase();
    if (text === "white") return { hex: "ffffff", alpha: "" };
    if (text === "black") return { hex: "000000", alpha: "" };
    var m = /^#([0-9a-f]{3,8})$/.exec(text), hex, a = 1;
    if (m) {
      hex = m[1];
      if (hex.length < 5) hex = hex.replace(/./g, "$&$&");
      if (hex.length !== 6 && hex.length !== 8) return null;
      return hex.slice(6) === "00" ? null : { hex: hex.slice(0, 6), alpha: hex.slice(6) === "ff" ? "" : hex.slice(6) };
    }
    m = /^(rgb|hsl)a?\(([^)]*)\)$/.exec(text);
    if (!m) return null;
    var n = m[2].split(/[\s,\/]+/).filter(Boolean), v = n.map(parseFloat);
    if (v.length < 3 || v.some(isNaN)) return null;
    if (v.length > 3) a = /%$/.test(n[3]) ? v[3] / 100 : v[3];
    if (m[1] === "rgb") hex = v.slice(0, 3).map(function (x, i) { return two(Math.min(255, Math.max(0, /%$/.test(n[i]) ? x * 2.55 : x))); }).join("");
    else {
      var s = v[1] / 100, l = v[2] / 100;
      hex = [0, 8, 4].map(function (k) { k = (k + v[0] / 30 + 12) % 12; return two(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }).join("");
    }
    return a <= 0 ? null : { hex: hex, alpha: a >= 1 ? "" : two(a * 255) };
  }

  // an ALT's color settings -------------------------------------------------------

  // In order of say: when two settings share a color, the first one here decides what it becomes.
  var ROLES = ["bg", "ink", "primary", "surface", "a2", "a1", "a3", "secondary", "muted", "link", "line", "on-primary", "on-secondary", "on-a1", "on-a2", "on-a3"];
  // What has to be readable on what, and how readable (or as readable as the ALT made it, if that's less).
  var PAIRS = [["ink", "bg", 7], ["ink", "surface", 7], ["muted", "bg", 4.5], ["muted", "surface", 4.5], ["link", "bg", 4.5], ["link", "surface", 4.5],
    ["on-primary", "primary", 4.5], ["on-secondary", "secondary", 4.5], ["on-a1", "a1", 4.5], ["on-a2", "a2", 4.5], ["on-a3", "a3", 4.5]];

  function sideOf(set) { return set.bg && fromHex(set.bg).L < 0.6 && !(set.ink && fromHex(set.ink).L < fromHex(set.bg).L) ? "dark" : "light"; }

  // swapping ------------------------------------------------------------------------

  // Black, white and gray have no hue to change, so each job gets a little strength of its own.
  var LEAST = { bg: 0.04, surface: 0.018, ink: 0.035, muted: 0.04, primary: 0.13, secondary: 0.07, a1: 0.13, a2: 0.15, a3: 0.12, link: 0.1, line: 0.04 };
  // How far round the color wheel each job sits from the background, for each kind of harmony.
  var HARMONY = {
    triad: { primary: 120, secondary: 240, a1: 60, a2: 180, a3: 300 },
    complement: { primary: 180, secondary: 25, a1: 150, a2: 210, a3: 40 },
    analog: { primary: 45, secondary: -45, a1: 20, a2: 180, a3: -25 },
    split: { primary: 150, secondary: 210, a1: 90, a2: 180, a3: 270 },
    tetrad: { primary: 90, secondary: 270, a1: 180, a2: 45, a3: 225 }
  };

  // A palette's name, like "triad-212", is all there is to it: the same name always gives an ALT the same colors.
  function harmony(set, name) {
    var m = /^([a-z]+)-(\d{1,3})$/.exec(name || ""), turn = m && HARMONY[m[1]], made = {};
    if (!turn) return null;
    var base = +m[2] % 360, seed = base * 7 + m[1].length * 31 + 1;
    function wobble() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 * 16 - 8; }
    ROLES.forEach(function (role) {
      var was = set[role], off = wobble();
      if (!was || made[was]) return;
      var c = fromHex(was), on = role.indexOf("on-") === 0, job = on ? role.slice(3) : role;
      if (role === "link") job = "primary";
      if ((role === "ink" || role === "line" || role === "muted") && c.C > 0.07) job = "secondary"; // a colored ink
      var next = { L: c.L, C: Math.max(c.C, on ? 0.012 : LEAST[role]), h: (base + (turn[job] || 0) + off + 720) % 360 };
      if (c.C < 0.03 && !on) { // room for a tint: nothing can be tinted at pure white or pure black
        if (role === "bg") next.L = Math.min(0.955, Math.max(0.17, c.L));
        if (role === "surface") next.L = Math.min(0.985, Math.max(0.2, c.L));
        if (/^(primary|secondary|a[123])$/.test(role)) next.L = Math.min(0.9, Math.max(0.36, c.L));
      }
      made[was] = next;
    });
    if (!settle(PAIRS, function (p) {
      var fg = set[p[0]], bg = set[p[1]] || set.bg;
      return fg && bg && fg !== bg ? [made[fg], made[bg], Math.min(p[2], contrast(fg, bg) - 0.05)] : null;
    })) return null;
    var map = {};
    Object.keys(made).forEach(function (hex) { map[hex] = toHex(made[hex]); });
    return map;
  }

  // Nudge whatever carries text away from what's behind it until every pair reads. Two nudges can pull against
  // each other, so go round a few times. False means it never worked out.
  function settle(pairs, look) {
    for (var round = 0; round < 60; round++) {
      var bad = 0;
      pairs.forEach(function (p) {
        var it = look(p);
        if (!it || contrast(toHex(it[0]), toHex(it[1])) >= it[2]) return;
        bad++;
        var text = it[0], back = it[1], way = text.L >= back.L ? 1 : -1;
        if (text.L + way * 0.012 > 0.995 || text.L + way * 0.012 < 0.08) back.L -= way * 0.012; else text.L += way * 0.012;
      });
      if (!bad) return true;
    }
    return false;
  }

  function pick(set) { // the name of a palette that works for these colors
    var kinds = Object.keys(HARMONY);
    for (var i = 0; i < 60; i++) {
      var name = kinds[Math.floor(Math.random() * kinds.length)] + "-" + Math.floor(Math.random() * 360);
      if (harmony(set, name)) return name;
    }
    return null;
  }

  // the other side --------------------------------------------------------------------

  // A guess at an altALT: the same hues with the light turned round. Returns { set, map }: the new settings by job,
  // and what each old color became, for the colors written straight into an ALT's rules and drawings.
  function flip(set, side) {
    var dark = side === "dark", out = {}, map = {}, bg0 = fromHex(set.bg || (dark ? "ffffff" : "111111")), ink0 = fromHex(set.ink || (dark ? "111111" : "ffffff"));
    var tint = bg0.C > 0.02 ? bg0 : ink0;
    var bg = { L: dark ? (bg0.C > 0.06 ? 0.25 : 0.2) : 0.965, C: Math.min(tint.C, dark ? 0.06 : 0.03), h: tint.h };
    out.bg = bg;
    if (set.surface) out.surface = set.surface === set.bg ? { L: bg.L, C: bg.C, h: bg.h } : { L: dark ? bg.L + 0.06 : 0.995, C: bg.C, h: bg.h };
    if (set.ink) out.ink = { L: dark ? 0.955 : 0.22, C: Math.min(ink0.C, dark ? 0.04 : 0.09), h: ink0.h };
    if (set.muted) { var mu = fromHex(set.muted); out.muted = { L: dark ? 0.8 : 0.45, C: Math.min(mu.C, 0.1), h: mu.h }; }
    if (set.line) { var li = fromHex(set.line); out.line = set.line === set.ink ? { L: dark ? 0.88 : 0.26, C: out.ink ? out.ink.C : 0, h: li.h } : { L: dark ? 0.5 : 0.7, C: li.C, h: li.h }; }
    if (set.link) { var lk = fromHex(set.link); out.link = { L: dark ? Math.max(lk.L, 0.76) : Math.min(lk.L, 0.5), C: lk.C, h: lk.h }; }
    ["primary", "secondary", "a1", "a2", "a3"].forEach(function (r) {
      if (!set[r]) { // a see-through one: its text sits on the page
        if (set["on-" + r]) { var o = fromHex(set["on-" + r]); out["on-" + r] = { L: dark ? Math.max(o.L, 0.76) : Math.min(o.L, 0.5), C: o.C, h: o.h }; }
        return;
      }
      var c = fromHex(set[r]), seen = contrast(set[r], toHex(bg)), n = { L: c.L, C: c.C, h: c.h };
      if (r === "secondary" && c.C < 0.12) n.L = dark ? 0.34 : 0.9; // notes and code sit quietly
      else if (seen < 2.4) n.L = dark ? 0.8 : 0.45;
      else if (dark && c.L > 0.93 && c.C < 0.05) n.L = 0.34;
      out[r] = n;
      var on = "on-" + r;
      if (!set[on]) return;
      var t = fromHex(set[on]), light = { L: 0.98, C: Math.min(t.C, 0.02), h: t.h }, deep = { L: 0.2, C: Math.min(t.C, 0.08), h: t.h };
      out[on] = contrast(set[on], toHex(n)) >= 4.5 ? t : contrast(toHex(light), toHex(n)) >= contrast(toHex(deep), toHex(n)) ? light : deep;
    });
    settle(PAIRS, function (p) { return out[p[0]] ? [out[p[0]], out[p[1]] || out.bg, p[2]] : null; });
    var hexes = {};
    ROLES.forEach(function (r) { if (out[r]) { hexes[r] = toHex(out[r]); if (!map[set[r]]) map[set[r]] = hexes[r]; } });
    return { set: hexes, map: map };
  }

  // translating a stylesheet or a drawing ------------------------------------------------

  // A color that isn't one of the settings moves the way its nearest neighbor among them did.
  function translator(map) {
    var known = Object.keys(map).map(function (hex) { return { from: fromHex(hex), to: fromHex(map[hex]) }; }), done = {};
    return function (hex) {
      if (map[hex]) return map[hex];
      if (done[hex]) return done[hex];
      var c = fromHex(hex), best = null, least = Infinity;
      known.forEach(function (k) {
        var d = Math.hypot((c.L - k.from.L) * 0.6, c.a - k.from.a, c.b - k.from.b);
        if (d < least) { least = d; best = k; }
      });
      if (!best) return hex;
      var gray = c.C < 0.03 || best.from.C < 0.03;
      return (done[hex] = toHex({
        L: Math.min(0.995, Math.max(0.05, c.L + (best.to.L - best.from.L) * (c.L > 0.99 && best.to.L > 0.6 ? 0.3 : 1))),
        C: c.C < 0.03 ? Math.min(0.03, best.to.C) : c.C,
        h: gray ? best.to.h : (best.to.h + c.h - best.from.h + 720) % 360
      }));
    };
  }

  function translate(text, swap) {
    return text.replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(url\(\s*["']?)?(#|%23)([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi, function (all, inUrl, mark, hex) {
        if (inUrl) return all; // url(#name) points at a part of a drawing
        var c = read("#" + hex);
        return c ? mark + swap(c.hex) + c.alpha : all;
      })
      .replace(/\b(?:rgb|hsl)a?\([\d\s.,%/a-z]+\)/gi, function (all) { var c = read(all); return c ? "#" + swap(c.hex) + c.alpha : all; });
  }
  function drawing(svg, swap) { // a shape that names no color is black, so say so where it can be translated
    return translate(svg.replace(/<svg\b(?![^>]*\sfill=)/, '<svg fill="#000000"'), swap);
  }

  scope.AltBBPalette = { ROLES: ROLES, PAIRS: PAIRS, read: read, contrast: contrast, toHex: toHex, fromHex: fromHex, sideOf: sideOf, harmony: harmony, pick: pick, flip: flip, translator: translator, translate: translate, drawing: drawing };
})(typeof window === "undefined" ? globalThis : window);
