/*! AltBB: Alternative Look Templates and Baluyut Buttons. A free CompelX thing. MIT license. https://altbb.org
    Load it in <head>, without defer or async, so the first look is in place before anything is drawn.
    It sends nothing anywhere, and it stores nothing unless you ask it to with data-remember. */
(function () {
  "use strict";
  if (window.AltBB) return;

  // The DeefALT Loadout. tools/build.mjs writes this list from the files in alts/.
  /* loadout:start */
  var LOADOUT = [
    ["kingfisher","Kingfisher","light"],
    ["budgie","Budgie","light"],
    ["nightjar","Nightjar","dark"],
    ["fruit-dove","Fruit Dove","dark"],
    ["cockatoo","Cockatoo","light"],
    ["zebra-finch","Zebra Finch","light"],
    ["crossbill","Crossbill","light"],
    ["tropicbird","Tropicbird","light"],
    ["hummingbird","Hummingbird","dark"],
    ["quetzal","Quetzal","dark"],
    ["indigo-bunting","Indigo Bunting","dark"],
    ["coot","Coot","light"],
    ["shoebill","Shoebill","light"],
    ["lorikeet","Lorikeet","light"],
    ["woodpecker","Woodpecker","light"],
    ["greenfinch","Greenfinch","light"],
    ["robin","Robin","light"],
    ["bowerbird","Bowerbird","light"],
    ["magpie","Magpie","light"],
    ["swallow","Swallow","light"],
    ["teal","Teal","light"],
    ["galah","Galah","light"]
  ];
  /* loadout:end */

  // Ready-made hook maps for common themes, from the files in maps/. Pick one with data-map.
  /* maps:start */
  var MAPS = {
    "ghost": {"page":"body","mast":".gh-navigation","brand":".gh-navigation-logo","nav":".gh-navigation-menu","main":".gh-main","hero":".gh-header-inner","headline":".gh-header-title, .gh-article-title","lede":".gh-article-excerpt","heading":".gh-container-title","list":".gh-feed","title":".gh-card-title","text":".gh-card-excerpt","meta":".gh-card-meta, .gh-article-meta","button":".gh-button","field":".gh-form-input","prose":".gh-content","foot":".gh-footer"},
    "hugo-papermod": {"page":"body","mast":".header .nav","brand":".logo a","nav":"#menu","main":".main","hero":".home-info","headline":".home-info h1, .post-title, .page-header h1","lede":".home-info .entry-content","card":".post-entry","title":".post-entry .entry-header h2","text":".post-entry .entry-content","meta":".entry-footer, .post-meta","prose":".post-content","foot":".footer"},
    "jekyll": {"page":"body","mast":".site-header","brand":".site-title","nav":".site-nav .nav-items","main":".page-content","section":".page-content > .wrapper","headline":".post-title, .page-heading","heading":".post-list-heading","list":".post-list","card":".post-list > li","title":".post-list h3","meta":".post-meta","prose":".post-content","foot":".site-footer .wrapper"},
    "shopify-dawn": {"page":"body","main":"#MainContent","headline":".banner__heading","lede":".banner__text","heading":".title, .main-page-title","list":".product-grid, .grid--peek","card":".card-wrapper","title":".card__heading","meta":".price","tag":".badge","button":".button","field":".field__input","prose":".rte","foot":".footer"},
    "wordpress": {"page":"body","mast":"header.wp-block-template-part","brand":".wp-block-site-title a","tagline":".wp-block-site-tagline","nav":".wp-block-navigation","main":"main","section":"main > .wp-block-group, main > .wp-block-query","headline":"h1.wp-block-post-title, main h1.wp-block-heading:first-of-type","heading":".wp-block-query-title, h2.wp-block-heading.has-large-font-size","list":".wp-block-post-template","card":".wp-block-post-template > .wp-block-post","title":".wp-block-post-template .wp-block-post-title","text":".wp-block-post-excerpt","meta":".wp-block-post-date, .wp-block-post-author-name","tag":".wp-block-post-template .wp-block-post-terms","prose":".wp-block-post-content:not(.wp-block-post *)","button":".wp-block-button__link, .wp-block-search__button","field":".wp-block-search__input","quote":".wp-block-quote","code":"pre.wp-block-code","foot":"footer.wp-block-template-part"}
  };
  /* maps:end */

  // The color engine, copied in from palette.js.
  /* palette:start */
  var P = (function () {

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

    return { ROLES: ROLES, PAIRS: PAIRS, read: read, contrast: contrast, toHex: toHex, fromHex: fromHex, sideOf: sideOf, harmony: harmony, pick: pick, flip: flip, translator: translator, translate: translate, drawing: drawing };
  })();
  /* palette:end */

  var doc = document, root = doc.documentElement;
  var me = doc.currentScript || doc.querySelector("script[src*='altbb.js']");
  var base = new URL(".", me ? me.src : location.href).href;

  function opt(name, fallback) {
    var v = me && me.getAttribute("data-" + name);
    return v === null || v === undefined ? fallback : v.trim();
  }
  function words(text) { return (text || "").split(/[\s,]+/).filter(Boolean); }
  function num(name, fallback) { var n = parseInt(opt(name, ""), 10); return isNaN(n) ? fallback : n; }

  var OWN = "own", KEY = "altbb";
  var step = Math.max(1, num("step", 5)), min = Math.min(100, num("min", 70)), max = Math.max(100, num("max", 180));
  var remember = opt("remember", "off");
  var sizing = opt("size", "zoom");
  if (sizing === "zoom" && !(window.CSS && CSS.supports && CSS.supports("zoom", "1.1"))) sizing = "text";

  // which ALTs are on offer --------------------------------------------------

  var alts = [], home = ""; // home is the State Bird: this site's own look, if it has one

  function aSide(text) { return text === "dark" || text === "light" ? text : ""; }
  function find(id) {
    if (id === "state-bird") id = home; // so ?alt=state-bird works on any site with one
    for (var i = 0; i < alts.length; i++) if (alts[i].id === id) return alts[i]; return null; }
  function title(id) { return id.split("-").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }

  function fromFile(path) {
    var url = new URL(path, doc.baseURI).href, id = url.split(/[?#]/)[0].split("/").pop().replace(/\.css$/i, "");
    return { id: id, name: title(id), css: url, thumb: url.replace(/\.css(?=$|[?#])/i, ".svg") };
  }

  (function () {
    var only = words(opt("alts", "")), not = words(opt("exclude", ""));
    var all = LOADOUT.map(function (a) {
      var at = base + "alts/" + a[0];
      return { id: a[0], name: a[1], side: a[2], ours: true, css: at + ".css", thumb: at + ".svg", altThumb: at + ".alt.svg" };
    });
    if (only.length) {
      all = only.map(function (id) { return all.filter(function (a) { return a.id === id; })[0]; }).filter(Boolean);
    }
    alts = all.filter(function (a) { return not.indexOf(a.id) < 0; });
    words(opt("add", "")).forEach(function (path) { alts.push(fromFile(path)); });
    var own = opt("own", null);
    var bird = opt("state-bird", "");
    if (own !== null || opt("default", "") === OWN || bird === OWN) alts.unshift({ id: OWN, name: own || "Original", css: null, thumb: null, side: aSide(opt("own-side", "")) });
    if (bird) { // it comes first, and data-alts and data-exclude don't touch it
      var it = bird === OWN ? alts.shift() : all.filter(function (a) { return a.id === bird; })[0] || fromFile(bird); // your file, "own", or one from the loadout
      it.name = opt("state-bird-name", "") || it.name;
      it.stateBird = true;
      home = it.id;
      alts = [it].concat(alts.filter(function (a) { return a.id !== it.id; }));
    }
  })();

  // remembering, only if asked ------------------------------------------------

  function recall() {
    var raw = null;
    try {
      if (remember === "session") raw = sessionStorage.getItem(KEY);
      else if (remember === "local") raw = localStorage.getItem(KEY);
      else if (remember === "cookie") raw = (/(?:^|; )altbb=([^;]*)/.exec(doc.cookie) || [])[1];
    } catch (e) { /* storage is blocked */ }
    var parts = (raw || "").split("~");
    return { alt: parts[0] || "", size: parseInt(parts[1], 10) || 100, side: parts[2] || "", palette: parts[3] || "" };
  }

  function keep() {
    var text = [state.alt, state.size, state.follow ? "system" : state.pref, state.palette].join("~");
    try {
      if (remember === "session") sessionStorage.setItem(KEY, text);
      else if (remember === "local") localStorage.setItem(KEY, text);
      else if (remember === "cookie") {
        var where = opt("cookie-domain", "");
        doc.cookie = "altbb=" + text + "; path=/; max-age=31536000; SameSite=Lax" +
          (where ? "; domain=" + where : "") + (location.protocol === "https:" ? "; Secure" : "");
      }
    } catch (e) { /* storage is blocked */ }
  }

  // stylesheets ---------------------------------------------------------------

  var sheets = {};

  function sheet(href, first) {
    if (sheets[href]) return sheets[href];
    var there = [].filter.call(doc.querySelectorAll("link[rel~='stylesheet']"), function (l) { return l.href === href; })[0];
    if (there) return (sheets[href] = Promise.resolve());
    return (sheets[href] = new Promise(function (done, fail) {
      var l = doc.createElement("link");
      l.rel = "stylesheet"; l.href = href;
      if (first) l.setAttribute("blocking", "render"); // browsers that know this word wait for it before drawing
      l.onload = function () { done(); };
      l.onerror = function () { delete sheets[href]; l.remove(); fail(new Error("AltBB could not load " + href)); };
      (doc.head || root).appendChild(l);
    }));
  }

  function load(alt, first) {
    if (!alt.css) return Promise.resolve();
    return Promise.all([sheet(base + "altbb.css", first), sheet(alt.css, first)]);
  }

  // state ----------------------------------------------------------------------

  // side is what's showing. pref is the side the visitor picked, if they did. palette is a name, like "triad-212".
  var state = { alt: "", size: 100, side: "", pref: "", follow: false, palette: "" }, boxes = [], turn = 0;
  var night = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : { matches: false };

  function clamp(n) { n = Math.round(Number(n)); return isNaN(n) ? 100 : Math.min(max, Math.max(min, n)); }

  function wear(id) {
    if (id === OWN) root.removeAttribute("data-alt"); else root.setAttribute("data-alt", id);
    if (home && id === home) root.setAttribute("data-abb-state-bird", ""); else root.removeAttribute("data-abb-state-bird");
    state.alt = id;
    face(find(id));
  }

  // Which side shows: the system's if we're following it, or else the visitor's pick, or else the ALT's own.
  function face(a) {
    var home = a && a.side, two = a && (a.id !== OWN || a.side);
    state.side = !two ? "" : state.follow ? (night.matches ? "dark" : "light") : state.pref || home || "";
    if (state.side) root.setAttribute("data-abb-side", state.side); else root.removeAttribute("data-abb-side");
    hang();
  }

  // colors: the other side, and swapped palettes ----------------------------------

  // An ALT with an altALT in its file only needs the data-abb-side attribute. When there isn't one, and for a swapped
  // palette, the box works out new settings, then lays a recolored copy of the ALT's stylesheet and drawings on top.
  var layer = null, coat = null;
  try { coat = new CSSStyleSheet(); } catch (e) { /* an older browser gets the settings changed and no more */ }

  function token(name) { return getComputedStyle(root).getPropertyValue("--abb-" + name).trim(); }
  function settings() {
    var css = getComputedStyle(root), set = {};
    P.ROLES.forEach(function (role) {
      var c = P.read(css.getPropertyValue("--abb-" + role));
      if (c && !c.alpha) set[role] = c.hex;
    });
    return set;
  }

  function undress() {
    if (!layer) return;
    layer = null;
    P.ROLES.forEach(function (role) { root.style.removeProperty("--abb-" + role); });
    root.style.removeProperty("--abb-box-ink");
    root.style.removeProperty("--abb-box-on-hot");
    if (coat) coat.replaceSync("");
    root.removeAttribute("data-abb-palette");
  }

  // Call it once the ALT's stylesheet is in. Puts on whatever the state asks for.
  function fit() {
    var a = find(state.alt);
    undress();
    if (!a) return;
    if (!a.side && a.css) { // not one of ours: ask its file, or look at its colors
      root.removeAttribute("data-abb-side");
      a.side = aSide(token("side")) || P.sideOf(settings());
    }
    face(a);
    if (!a.css) { state.palette = ""; return; }
    var set = settings(), now = {}, map = {}, role;
    for (role in set) now[role] = set[role];
    if (state.side !== a.side && token("side") !== state.side) now = P.flip(set, state.side).set;
    else if (!state.palette) return;
    if (state.palette) {
      var swapped = P.harmony(now, state.palette);
      if (swapped) for (role in now) now[role] = swapped[now[role]]; else state.palette = "";
    }
    P.ROLES.forEach(function (r) {
      if (!set[r] || !now[r]) return;
      if (!map[set[r]]) map[set[r]] = now[r];
      root.style.setProperty("--abb-" + r, "#" + now[r]);
    });
    if (state.palette) root.setAttribute("data-abb-palette", state.palette);
    var mine = layer = {};
    if (coat) recolor(a, map).then(function (css) {
      if (layer !== mine) return; // something else was picked while this was loading
      coat.replaceSync(css);
      readable();
      if (doc.adoptedStyleSheets.indexOf(coat) < 0) doc.adoptedStyleSheets = doc.adoptedStyleSheets.concat(coat);
    }).catch(function (e) { console.warn("AltBB changed the main colors only. " + e.message); });
  }

  // After a recolor, the box's own text still has to read on it.
  function readable() {
    [["bg", "ink", "surface", "ink"], ["hot", "on-hot", "ink", "surface"]].forEach(function (p) {
      var under = P.read(token("box-" + p[0]) || token(p[2])), over = P.read(token("box-" + p[1]) || token(p[3]));
      if (!under || !over || P.contrast(under.hex, over.hex) >= 4.5) return;
      root.style.setProperty("--abb-box-" + p[1], P.contrast(under.hex, "0b0a09") > P.contrast(under.hex, "ffffff") ? "#0b0a09" : "#ffffff");
    });
  }

  var files = {};
  function get(url) {
    return files[url] || (files[url] = fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ": " + r.status);
      return r.text();
    }).catch(function (e) { delete files[url]; throw e; }));
  }

  function recolor(a, map) {
    var swap = P.translator(map);
    return get(a.css).then(function (css) {
      css = P.translate(css, swap).replace(/@font-face\s*\{[^}]*\}/g, "").replace(/@import[^;]*;/g, "");
      var paths = {};
      css.replace(/url\(\s*["']?(?!data:|#|[a-z]+:|\/)([^"')]+)["']?\s*\)/g, function (all, path) { paths[path] = new URL(path, a.css).href; });
      return Promise.all(Object.keys(paths).map(function (path) {
        var url = paths[path];
        if (!/\.svg$/i.test(url)) return [path, url];
        return get(url).then(function (svg) { return [path, "data:image/svg+xml," + encodeURIComponent(P.drawing(svg, swap)).replace(/'/g, "%27")]; },
          function () { return [path, url]; });
      })).then(function (list) {
        list.forEach(function (it) {
          ['"' + it[0] + '"', "'" + it[0] + "'", it[0]].forEach(function (w) { css = css.split("url(" + w + ")").join('url("' + it[1] + '")'); });
        });
        return css;
      });
    });
  }

  // "light", "dark", "system", or "" for whichever side each ALT was made on
  function setSide(want) {
    state.follow = want === "system";
    if (!state.follow) state.pref = aSide(want);
    fit();
    tell("side");
    return state.side;
  }
  function flip() { return state.side ? setSide(state.side === "dark" ? "light" : "dark") : ""; }

  // A new palette, or one by name. Gives back its name, or "" when this look has no colors to swap.
  function swap(name) {
    var a = find(state.alt), was = state.palette;
    if (!a || !a.css) return "";
    state.palette = "";
    fit();
    state.palette = name ? String(name) : P.pick(settings()) || "";
    if (state.palette) fit();
    if (state.palette || was) tell("palette");
    return state.palette;
  }
  function unswap() {
    if (!state.palette) return;
    state.palette = "";
    fit();
    tell("palette");
  }
  if (night.addEventListener) night.addEventListener("change", function () { if (state.follow) { fit(); tell("side"); } });

  function resize(size) {
    state.size = clamp(size);
    var k = state.size / 100, plain = state.size === 100;
    root.style.setProperty("--abb-size", String(k));
    root.style.setProperty("--abb-unzoom", String(sizing === "zoom" ? 1 / k : 1));
    if (sizing === "zoom") root.style.zoom = plain ? "" : String(k);
    if (sizing === "text") root.style.fontSize = plain ? "" : state.size + "%";
    if (plain) root.removeAttribute("data-abb-size"); else root.setAttribute("data-abb-size", state.size);
  }

  function tell(what) {
    boxes.forEach(function (b) { b.sync(what); });
    keep();
    var a = find(state.alt);
    doc.dispatchEvent(new CustomEvent("altbb:change", { detail: { what: what, alt: state.alt, name: a && a.name, size: state.size, side: state.side, system: state.follow, palette: state.palette } }));
  }

  function setAlt(id) {
    var a = find(id), mine = ++turn;
    if (!a) return Promise.reject(new Error("AltBB has no ALT called " + id));
    id = a.id;
    if (id === state.alt) return Promise.resolve(id);
    return load(a).then(function () {
      if (mine === turn) { undress(); state.palette = ""; wear(id); fit(); tell("alt"); } // a slower, older pick never overrules a newer one
      return state.alt;
    });
  }

  function setSize(size) {
    var was = state.size;
    resize(size);
    if (state.size !== was) tell("size");
    return state.size;
  }

  // hooks: name parts of a page by selector instead of editing its HTML ---------

  var maps = [], waiting = false, watching = false;

  function stamp() {
    waiting = false;
    maps.forEach(function (map) {
      Object.keys(map).forEach(function (role) {
        doc.querySelectorAll(map[role]).forEach(function (el) {
          var has = words(el.getAttribute("data-abb"));
          if (has.indexOf(role) < 0 && has.indexOf("none") < 0 && !(role === "art" && has.indexOf("art-off") >= 0)) el.setAttribute("data-abb", has.concat(role).join(" "));
        });
      });
    });
    hang();
  }

  function watch() { // parts of the page that arrive later
    if (watching) return;
    watching = true;
    new MutationObserver(function () {
      if (doc.readyState === "loading") stamp();
      else if (!waiting) { waiting = true; requestAnimationFrame(stamp); }
    }).observe(root, { childList: true, subtree: true });
  }

  // the big picture ----------------------------------------------------------------

  // Every ALT in the loadout has one, and it's off unless data-art says "on" or gives a path to pictures of your own,
  // like "/pictures/{alt}.svg". A look of the site's own always keeps the picture it came with.
  // Off means the hook reads "art-off", so every rule about art, in any ALT or on any page, lets go at once.
  var art = opt("art", "off"), seen = {};

  function hang() {
    var a = find(state.alt), ours = !!(a && a.ours), url = "", on = !ours || art === "on";
    if (ours && !on && art !== "off" && art) {
      url = new URL(art.replace(/\{alt\}/g, a.id).replace(/\{side\}/g, state.side || "light"), doc.baseURI).href;
      if (!(url in seen)) { // show it once it's here. If there isn't one, that ALT goes without.
        seen[url] = false;
        var pic = new Image();
        pic.onload = function () { seen[url] = true; hang(); };
        pic.src = url;
      }
      on = seen[url];
    }
    doc.querySelectorAll("[data-abb~='art'], [data-abb~='art-off']").forEach(function (el) {
      if (el.firstElementChild) return; // somebody put something in it, so it isn't ours to hide
      var want = on ? "art" : "art-off", has = words(el.getAttribute("data-abb"));
      if (has.indexOf(want) < 0) el.setAttribute("data-abb", has.map(function (w) { return w === "art" || w === "art-off" ? want : w; }).join(" "));
      var back = on && url ? "url(\"" + url + "\")" : "";
      if (back || el.altbbArt) { el.style.backgroundImage = back; el.altbbArt = !!back; }
    });
  }

  function hooks(map) {
    var ok = {};
    Object.keys(map || {}).forEach(function (role) {
      var sel = [].concat(map[role]).join(", ");
      try { doc.createDocumentFragment().querySelector(sel); ok[role] = sel; }
      catch (e) { console.warn("AltBB skipped the hook \"" + role + "\": not a valid selector: " + sel); }
    });
    maps.push(ok);
    stamp();
    watch();
  }

  // the box -----------------------------------------------------------------------

  var BLANK = "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 24'>" +
    "<path fill='#fff' d='M0 0h36v24H0z'/><path fill='#777' d='M4 4h13v4H4zM4 11h28v1.500H4zM4 14.500h28V16H4zM4 18h19v1.500H4z'/></svg>");

  var STYLE = [
    ":host{display:inline-block;vertical-align:middle;zoom:var(--abb-unzoom,1);line-height:1;text-align:left;letter-spacing:normal;text-transform:none;",
    "--ink:var(--abb-box-ink,var(--abb-ink,#111));--bg:var(--abb-box-bg,var(--abb-surface,#fff));--line:var(--abb-box-line,var(--ink));",
    "--hot:var(--abb-box-hot,var(--ink));--on-hot:var(--abb-box-on-hot,var(--bg));--r:var(--abb-box-radius,0px)}",
    ":host([hidden]){display:none}",
    ":host([data-corner]){position:fixed;z-index:2147483000;right:calc(12px + env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px))}",
    "*{box-sizing:border-box}",
    ".box{display:inline-flex;align-items:stretch;height:34px;color:var(--ink);background:var(--bg);border:var(--abb-box-border,1.5px solid var(--line));",
    "border-radius:var(--r);box-shadow:var(--abb-box-shadow,none);font:var(--abb-box-font,600 14px/1 ui-monospace,Menlo,Consolas,monospace);white-space:nowrap}",
    "button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}",
    ".pick{gap:6px;padding:0 8px 0 5px;border-right:var(--abb-box-rule,1.5px solid var(--line));border-radius:var(--r) 0 0 var(--r)}",
    ".sz{min-width:30px;font-size:17px}.sz:last-of-type{border-radius:0 var(--r) var(--r) 0}",
    ".now{min-width:16px;font-variant-numeric:tabular-nums}.now[aria-disabled=true]{cursor:default}",
    "img{display:block;width:33px;height:22px;object-fit:cover;box-shadow:0 0 0 1px color-mix(in srgb,var(--ink) 35%,transparent)}",
    ".arrow{width:9px;height:6px;fill:currentColor}",
    "@media(hover:hover){.sz:not([aria-disabled=true]):hover,.pick:hover,.now:not([aria-disabled=true]):hover{background:var(--hot);color:var(--on-hot)}}",
    ".sz[aria-disabled=true]{opacity:.4;cursor:default}",
    "button:focus-visible,[role=option]:focus-visible{outline:2px solid var(--ink);outline-offset:-3px;box-shadow:inset 0 0 0 1px var(--bg)}",
    ".menu{all:unset;box-sizing:border-box;display:none;position:fixed;margin:0;z-index:2147483001;overflow:hidden;color:var(--ink);background:var(--bg);",
    "border:var(--abb-box-border,1.5px solid var(--line));border-radius:min(var(--r),14px);box-shadow:0 10px 30px rgba(0,0,0,.28);font:var(--abb-box-font,600 14px/1 ui-monospace,Menlo,Consolas,monospace);line-height:1.15}",
    ".menu.open{display:flex;flex-direction:column}",
    ".list{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:2px;padding:6px;overflow:auto;overscroll-behavior:contain}",
    // The color controls look the same in every ALT, so people learn them once.
    ".tint{flex:none;display:flex;align-items:center;gap:12px;padding:9px 11px;border-bottom:var(--abb-box-rule,1.5px solid var(--line))}.tint:empty,.tint[hidden],.tint [hidden]{display:none}",
    ".ring{position:relative;flex:none;width:44px;height:44px}.ring button{position:absolute;border:2px solid #0b0a09;border-radius:50%}",
    ".swap{inset:0;box-shadow:0 0 0 1.5px #fff;background:conic-gradient(#ff3b30,#ff9500,#ffd60a,#34c759,#00c7be,#0a84ff,#af52de,#ff2d86,#ff3b30);transition:rotate .5s ease}",
    ".back{inset:9px;background:#fff;color:#0b0a09;font:900 13px/1 system-ui,-apple-system,'Segoe UI',Arial,sans-serif}.back[aria-disabled=true]{cursor:default;color:#6b6a68}",
    ".sq{flex:none;width:36px;height:36px;border:2px solid #0b0a09;background:#fff;color:#0b0a09;box-shadow:0 0 0 1.5px #fff}.sq svg{display:block;width:100%;height:100%}",
    ".sq.on{box-shadow:0 0 0 2px var(--bg),0 0 0 4.5px var(--ink)}.sq:not(.on) svg{opacity:.62}",
    ".side svg{transition:rotate .3s ease}.side.dark svg{rotate:180deg}.phone{display:none!important}",
    ".tint[aria-disabled=true]{opacity:.45}.tint[aria-disabled=true] button{cursor:default}",
    ".tint button:focus-visible{outline:3px solid var(--ink);outline-offset:4px;box-shadow:0 0 0 4px var(--bg)}.tint .back:focus-visible{outline:3px solid #0a4bff;outline-offset:-1px;box-shadow:none}",
    "@media(hover:hover){.swap:hover{rotate:200deg}.back:not([aria-disabled=true]):hover{background:#0b0a09;color:#fff}.sq:hover svg{opacity:1}}",
    "@media(prefers-reduced-motion:reduce){.swap,.side svg{transition:none}}",
    "[role=option]{display:flex;align-items:center;gap:9px;padding:6px 8px;min-height:36px;cursor:pointer;border-radius:min(var(--r),9px);outline:0}",
    "[role=option]>span{overflow-wrap:anywhere}",
    // the State Bird gets the whole first row
    ".home{grid-column:1/-1;margin-bottom:4px}.home small{font-size:.8em;font-weight:inherit;white-space:nowrap}[role=option].home:not([aria-selected=true]):not(:hover){box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 45%,transparent)}",
    "[role=option].home:focus-visible{box-shadow:inset 0 0 0 1px var(--bg)}",
    "[role=option] img{flex:none}",
    "[role=option]:hover,[role=option][aria-selected=true]{background:var(--hot);color:var(--on-hot)}",
    "[role=option][aria-selected=true]::after{content:'\\2713';margin-left:auto}",
    ".say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}",
    "@media(pointer:coarse){.box{height:44px}.sz{min-width:42px}.now{min-width:30px}[role=option]{min-height:44px}.ring{width:52px;height:52px}.back{inset:11px;font-size:15px}.sq{width:44px;height:44px}.desk{display:none!important}.phone{display:block!important}}",
    "@media print{:host{display:none}}"
  ].join("");

  function make(tag, attrs, parent) {
    var el = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === "text") el.textContent = attrs[k]; else el.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(el);
    return el;
  }

  // the thumbnail for the side it would open on
  function thumbOf(a) {
    if (!a) return BLANK;
    var want = a.id === state.alt ? state.side : state.follow ? (night.matches ? "dark" : "light") : state.pref;
    return (want && a.side && want !== a.side && a.altThumb) || a.thumb || BLANK;
  }

  function picture(alt, parent) {
    var img = make("img", { alt: "", width: 33, height: 22 }, parent);
    img.onerror = function () { img.onerror = null; img.src = BLANK; };
    img.src = thumbOf(alt);
    return img;
  }

  function build(host) {
    var shade = host.attachShadow({ mode: "open" });
    try { var s = new CSSStyleSheet(); s.replaceSync(STYLE); shade.adoptedStyleSheets = [s]; } // allowed under a strict style-src
    catch (e) { make("style", { text: STYLE }, shade); }

    var box = make("div", { "class": "box", part: "box", role: "group", "aria-label": "Look and size" }, shade);
    var pick = make("button", { type: "button", "class": "pick", part: "pick", "aria-haspopup": "dialog", "aria-expanded": "false" }, box);
    var thumb = picture(null, pick);
    pick.insertAdjacentHTML("beforeend", "<svg class='arrow' viewBox='0 0 9 6' aria-hidden='true'><path d='M0 0h9L4.500 6z'/></svg>");
    var plus = make("button", { type: "button", "class": "sz", part: "size", "aria-label": "Bigger", title: "Bigger", text: "+" }, box);
    var now = make("button", { type: "button", "class": "now", part: "now" }, box);
    var minus = make("button", { type: "button", "class": "sz", part: "size", "aria-label": "Smaller", title: "Smaller", text: "\u2212" }, box);
    var menu = make("div", { "class": "menu", part: "menu", role: "dialog", "aria-label": "Look" }, shade);
    var tint = make("div", { "class": "tint", part: "tint", role: "group", "aria-label": "Colors" }, menu);
    var off = words(opt("hide", ""));
    var ring = make("div", { "class": "ring" }, tint);
    var turnIt = make("button", { type: "button", "class": "swap", title: "Swap the palette", "aria-label": "Swap the palette" }, ring);
    var back = make("button", { type: "button", "class": "back", title: "Back to this look's own colors", "aria-label": "Back to this look's own colors", text: "R" }, ring);
    var other = make("button", { type: "button", "class": "sq side" }, tint);
    other.innerHTML = "<svg viewBox='0 0 24 24' aria-hidden='true'><path fill='#fff' d='M0 0h24v24H0z'/><path fill='#0b0a09' d='M24 0v24H0z'/></svg>";
    var sys = make("button", { type: "button", "class": "sq sys", title: "Follow this device's light or dark setting", "aria-label": "Follow system" }, tint);
    sys.innerHTML = "<svg class='desk' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='2'><path d='M4 5h16v11H4zM12 16v4M8 20h8'/></svg>" +
      "<svg class='phone' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='2'><rect x='7' y='3' width='10' height='18' rx='2'/><path d='M11 18h2'/></svg>";
    ring.hidden = off.indexOf("palette") >= 0;
    other.hidden = off.indexOf("side") >= 0;
    sys.hidden = other.hidden || off.indexOf("system") >= 0;
    tint.hidden = ring.hidden && other.hidden;
    var list = make("div", { "class": "list", role: "listbox", "aria-label": "Looks" }, menu);
    var say = make("span", { "class": "say", "aria-live": "polite" }, shade);
    var lift = typeof menu.showPopover === "function";
    if (lift) menu.setAttribute("popover", "manual");
    var open = false, typed = "", typedAt = 0, cols = 1;

    function options() { return [].slice.call(list.children); }

    function fill() {
      list.textContent = "";
      alts.forEach(function (a) {
        var o = make("div", { role: "option", tabindex: "-1", "data-id": a.id, "aria-selected": String(a.id === state.alt) }, list);
        picture(a, o);
        make("span", { text: a.name }, o);
        if (a.stateBird) { o.className = "home"; make("small", { text: "State Bird" }, o); }
      });
    }

    function place() {
      var r = box.getBoundingClientRect(), W = root.clientWidth, H = window.innerHeight;
      // some browsers report root-zoomed boxes and window sizes in different units; the box is always 34 or 44 tall
      var k = r.height / box.offsetHeight || 1;
      if (sizing === "zoom" && state.size !== 100) W = window.innerWidth;
      var w = Math.min(cols === 2 ? 390 : 230, W / k - 16), under = H / k - r.bottom / k - 14, over = r.top / k - 14;
      var below = under >= 260 || under >= over;
      menu.style.width = w + "px";
      menu.style.left = Math.max(8, Math.min(r.left / k, W / k - w - 8)) + "px";
      menu.style.right = "auto";
      menu.style.maxHeight = Math.max(120, Math.min(540, below ? under : over)) + "px";
      menu.style.top = below ? r.bottom / k + 6 + "px" : "auto";
      menu.style.bottom = below ? "auto" : H / k - r.top / k + 6 + "px";
    }

    function show() {
      if (open) return;
      open = true;
      cols = alts.length > 8 && window.innerWidth > 420 ? 2 : 1;
      menu.style.setProperty("--cols", cols);
      fill();
      menu.classList.add("open");
      if (lift) menu.showPopover();
      place();
      pick.setAttribute("aria-expanded", "true");
      var at = options().filter(function (o) { return o.getAttribute("aria-selected") === "true"; })[0] || list.firstChild;
      if (at) { at.focus({ preventScroll: true }); list.scrollTop = at.offsetTop - list.offsetTop - list.clientHeight / 2; }
      doc.addEventListener("pointerdown", outside, true);
      window.addEventListener("scroll", place, true);
      window.addEventListener("resize", place);
    }

    function hide(refocus) {
      if (!open) return;
      open = false;
      menu.classList.remove("open");
      if (lift && menu.matches(":popover-open")) menu.hidePopover();
      pick.setAttribute("aria-expanded", "false");
      doc.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      if (refocus) pick.focus();
    }

    function outside(e) { if (e.composedPath().indexOf(host) < 0) hide(false); }

    function choose(o) {
      hide(true);
      setAlt(o.getAttribute("data-id")).catch(function (e) { say.textContent = "That look did not load."; console.warn(e.message); });
    }

    pick.addEventListener("click", function () { if (open) hide(true); else show(); });
    pick.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } });
    menu.addEventListener("click", function (e) { var o = e.target.closest("[role=option]"); if (o) choose(o); });
    menu.addEventListener("focusout", function (e) { if (open && e.relatedTarget && !shade.contains(e.relatedTarget)) hide(false); }); // Safari gives a pressed button no focus, so nothing isn't somewhere else
    function stops() { // where Tab goes: the color controls, then the list
      return [turnIt, back, other, sys].filter(function (b) { return b.offsetParent || b.getClientRects().length; })
        .concat(options().filter(function (o) { return o.getAttribute("aria-selected") === "true"; })[0] || list.firstChild || []);
    }
    menu.addEventListener("keydown", function (e) {
      var list = options(), i = list.indexOf(shade.activeElement), to = -1;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return hide(true); }
      if (e.key === "Tab") {
        var all = stops(), at = i >= 0 ? all.length - 1 : all.indexOf(shade.activeElement);
        e.preventDefault();
        return all[(at + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
      }
      if (i < 0) return; // the color controls are plain buttons
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i >= 0) choose(list[i]); return; }
      var top = list[0] && list[0].className === "home" ? 1 : 0; // a first row with one look in it
      if (e.key === "ArrowDown") to = i < top ? Math.min(list.length - 1, 1) : Math.min(list.length - 1, i + cols);
      else if (e.key === "ArrowUp") to = i - cols < top ? (top ? 0 : Math.max(0, i - cols)) : i - cols;
      else if (e.key === "ArrowRight") to = Math.min(list.length - 1, i + 1);
      else if (e.key === "ArrowLeft") to = Math.max(0, i - 1);
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = list.length - 1;
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        typed = (Date.now() - typedAt < 700 ? typed : "") + e.key.toLowerCase(); typedAt = Date.now();
        to = list.findIndex(function (o) { return o.textContent.toLowerCase().indexOf(typed) === 0; });
      }
      if (to >= 0) { e.preventDefault(); list[to].focus(); }
    });
    tint.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) b.focus({ preventScroll: true }); }); // so Escape and Tab carry on from here in Safari
    turnIt.addEventListener("click", function () { say.textContent = swap() ? "New palette" : "This look has no palette to swap"; });
    back.addEventListener("click", function () { if (state.palette) { unswap(); say.textContent = "Original colors"; } });
    other.addEventListener("click", function () { if (flip()) say.textContent = state.side === "dark" ? "Dark" : "Light"; });
    sys.addEventListener("click", function () { // letting go keeps the side it was on
      setSide(state.follow ? state.side : "system");
      say.textContent = state.follow ? "Following your system: " + state.side : "Not following your system";
    });
    plus.addEventListener("click", function () { setSize(state.size + step); });
    minus.addEventListener("click", function () { setSize(state.size - step); });
    now.addEventListener("click", function () { setSize(100); });

    host.sync = function (what) {
      var a = find(state.alt), plain = state.size === 100;
      thumb.onerror = function () { thumb.onerror = null; thumb.src = BLANK; };
      var src = thumbOf(a);
      if (thumb.src !== src) thumb.src = src;
      pick.setAttribute("aria-label", "Look: " + (a ? a.name : "none") + ". Change it");
      pick.title = a ? a.name : "";
      now.textContent = plain ? "/" : state.size + "%";
      now.setAttribute("aria-disabled", String(plain));
      now.setAttribute("aria-label", plain ? "Size is 100%" : "Size is " + state.size + "%. Go back to 100%");
      now.title = plain ? "" : "Back to 100%";
      now.tabIndex = plain && shade.activeElement !== now ? -1 : 0; // keep focus in place when a click resets it
      plus.setAttribute("aria-disabled", String(state.size >= max));
      minus.setAttribute("aria-disabled", String(state.size <= min));
      back.setAttribute("aria-disabled", String(!state.palette));
      tint.setAttribute("aria-disabled", String(!state.side));
      other.className = "sq side" + (state.side === "dark" ? " dark" : "") + (state.side && !state.follow ? " on" : "");
      other.title = state.side === "dark" ? "Switch to light" : "Switch to dark";
      other.setAttribute("aria-label", other.title);
      sys.className = "sq sys" + (state.follow ? " on" : "");
      sys.setAttribute("aria-pressed", String(state.follow));
      if (open && (what === "side" || what === "alt")) options().forEach(function (o) {
        var img = o.querySelector("img"), to = thumbOf(find(o.getAttribute("data-id")));
        if (img.src !== to) { img.onerror = function () { img.onerror = null; img.src = BLANK; }; img.src = to; }
      });
      if (what === "size") say.textContent = "Size " + state.size + "%";
      if (what === "alt") say.textContent = "Look: " + (a ? a.name : "");
      if (open) place();
    };
    host.close = hide;
    host.sync();
  }

  if (window.customElements && !customElements.get("alt-bb")) {
    customElements.define("alt-bb", class extends HTMLElement {
      connectedCallback() {
        if (!this.shadowRoot) build(this);
        if (boxes.indexOf(this) < 0) boxes.push(this);
        this.sync();
      }
      disconnectedCallback() { this.close(false); var i = boxes.indexOf(this); if (i >= 0) boxes.splice(i, 1); }
    });
  }

  // first look ---------------------------------------------------------------------

  (function () {
    var asked = "", side = "";
    try { var q = new URLSearchParams(location.search); asked = q.get("alt") || ""; side = q.get("side") || ""; } catch (e) { /* no matter */ }
    var kept = remember === "off" ? { alt: "", size: 100, side: "", palette: "" } : recall();
    side = side || kept.side || opt("side", "");
    state.follow = side === "system";
    state.pref = aSide(side);
    var first = [asked, kept.alt, opt("default", ""), root.getAttribute("data-alt") || ""].map(find).filter(Boolean)[0] || alts[0];
    resize(kept.size);
    if (first) {
      wear(first.id);
      if (first.id === kept.alt) state.palette = kept.palette;
      load(first, true).then(function () {
        if (state.alt !== first.id) return;
        fit();
        boxes.forEach(function (b) { b.sync(); });
      }).catch(function (e) { console.warn(e.message); });
    }
    words(opt("map", "")).forEach(function (m) {
      if (MAPS[m]) hooks(MAPS[m]); else console.warn("AltBB has no map called " + m + ". It has: " + Object.keys(MAPS).join(", "));
    });
    if (window.AltBBHooks) hooks(window.AltBBHooks);
    watch();
  })();

  function settle() {
    // no <alt-bb> on the page? Put one where data-place says, or in the bottom corner.
    var where = opt("place", "corner");
    if (where !== "none" && !doc.querySelector("alt-bb")) {
      var spot = null;
      if (where !== "corner") { try { spot = doc.querySelector(where); } catch (e) { /* bad selector */ } }
      var el = doc.createElement("alt-bb");
      if (!spot) el.setAttribute("data-corner", "");
      (spot || doc.body).appendChild(el);
    }
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", settle); else settle();

  window.AltBB = {
    version: "1.3.0",
    get alt() { return state.alt; },
    get size() { return state.size; },
    get side() { return state.side; },         // "light" or "dark", or "" when the look only has one
    get system() { return state.follow; },
    get palette() { return state.palette; },   // "" when the ALT is in its own colors
    get stateBird() { return home; },          // the id of this site's own look, or ""
    get alts() { return alts.map(function (a) { return { id: a.id, name: a.name, side: a.side || "", stateBird: !!a.stateBird, css: a.css, thumb: a.thumb }; }); },
    set: setAlt,
    resize: setSize,
    reset: function () { return setSize(100); },
    setSide: setSide,
    flip: flip,
    swap: swap,
    unswap: unswap,
    hooks: hooks,
    add: function (a) { // {id, name, css, thumb} or just the path of a .css file
      var it = typeof a === "string" ? fromFile(a) : { id: a.id, name: a.name || title(a.id), css: new URL(a.css, doc.baseURI).href, thumb: a.thumb ? new URL(a.thumb, doc.baseURI).href : null };
      if (!/^[a-z0-9-]+$/.test(it.id) || it.id === OWN || it.id === "state-bird") throw new Error("AltBB: an ALT's id is lowercase letters, digits and hyphens");
      if (find(it.id)) alts[alts.indexOf(find(it.id))] = it; else alts.push(it);
      return it.id;
    },
    remove: function (id) { alts = alts.filter(function (a) { return a.id !== id || a.id === state.alt || a.stateBird; }); },
    token: token,
    on: function (fn) { doc.addEventListener("altbb:change", function (e) { fn(e.detail); }); }
  };
})();
