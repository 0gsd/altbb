/*! AltBB: Alternative Look Templates and Baluyut Buttons. A free CompelX thing. MIT license. https://altbb.org
    Load it in <head>, without defer or async, so the first look is in place before anything is drawn.
    It sends nothing anywhere, and it stores nothing unless you ask it to with data-remember. */
(function () {
  "use strict";
  if (window.AltBB) return;

  // The DeefALT Loadout. tools/build.mjs writes this list from the files in alts/.
  /* loadout:start */
  var LOADOUT = [
    ["kingfisher","Kingfisher"],
    ["budgie","Budgie"],
    ["nightjar","Nightjar"],
    ["fruit-dove","Fruit Dove"],
    ["cockatoo","Cockatoo"],
    ["zebra-finch","Zebra Finch"],
    ["crossbill","Crossbill"],
    ["tropicbird","Tropicbird"],
    ["hummingbird","Hummingbird"],
    ["quetzal","Quetzal"],
    ["indigo-bunting","Indigo Bunting"],
    ["coot","Coot"],
    ["shoebill","Shoebill"],
    ["lorikeet","Lorikeet"],
    ["woodpecker","Woodpecker"],
    ["greenfinch","Greenfinch"],
    ["robin","Robin"],
    ["bowerbird","Bowerbird"],
    ["magpie","Magpie"],
    ["swallow","Swallow"],
    ["teal","Teal"],
    ["galah","Galah"]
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

  var alts = [];

  function find(id) { for (var i = 0; i < alts.length; i++) if (alts[i].id === id) return alts[i]; return null; }
  function title(id) { return id.split("-").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }

  function fromFile(path) {
    var url = new URL(path, doc.baseURI).href, id = url.split(/[?#]/)[0].split("/").pop().replace(/\.css$/i, "");
    return { id: id, name: title(id), css: url, thumb: url.replace(/\.css(?=$|[?#])/i, ".svg") };
  }

  (function () {
    var only = words(opt("alts", "")), not = words(opt("exclude", ""));
    var all = LOADOUT.map(function (a) {
      return { id: a[0], name: a[1], css: base + "alts/" + a[0] + ".css", thumb: base + "alts/" + a[0] + ".svg" };
    });
    if (only.length) {
      all = only.map(function (id) { return all.filter(function (a) { return a.id === id; })[0]; }).filter(Boolean);
    }
    alts = all.filter(function (a) { return not.indexOf(a.id) < 0; });
    words(opt("add", "")).forEach(function (path) { alts.push(fromFile(path)); });
    var own = opt("own", null);
    if (own !== null || opt("default", "") === OWN) alts.unshift({ id: OWN, name: own || "Original", css: null, thumb: null });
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
    return { alt: parts[0] || "", size: parseInt(parts[1], 10) || 100 };
  }

  function keep() {
    var text = state.alt + "~" + state.size;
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

  var state = { alt: "", size: 100 }, boxes = [], turn = 0;

  function clamp(n) { n = Math.round(Number(n)); return isNaN(n) ? 100 : Math.min(max, Math.max(min, n)); }

  function wear(id) {
    if (id === OWN) root.removeAttribute("data-alt"); else root.setAttribute("data-alt", id);
    state.alt = id;
  }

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
    doc.dispatchEvent(new CustomEvent("altbb:change", { detail: { what: what, alt: state.alt, name: a && a.name, size: state.size } }));
  }

  function setAlt(id) {
    var a = find(id), mine = ++turn;
    if (!a) return Promise.reject(new Error("AltBB has no ALT called " + id));
    if (id === state.alt) return Promise.resolve(id);
    return load(a).then(function () {
      if (mine === turn) { wear(id); tell("alt"); } // a slower, older pick never overrules a newer one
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

  var maps = [], waiting = false;

  function stamp() {
    waiting = false;
    maps.forEach(function (map) {
      Object.keys(map).forEach(function (role) {
        doc.querySelectorAll(map[role]).forEach(function (el) {
          var has = words(el.getAttribute("data-abb"));
          if (has.indexOf(role) < 0 && has.indexOf("none") < 0) el.setAttribute("data-abb", has.concat(role).join(" "));
        });
      });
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
    if (maps.length === 1) {
      new MutationObserver(function () { // parts of the page that arrive later
        if (doc.readyState === "loading") stamp();
        else if (!waiting) { waiting = true; requestAnimationFrame(stamp); }
      }).observe(root, { childList: true, subtree: true });
    }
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
    ".menu{all:unset;box-sizing:border-box;display:none;position:fixed;margin:0;z-index:2147483001;overflow:auto;overscroll-behavior:contain;color:var(--ink);background:var(--bg);",
    "border:var(--abb-box-border,1.5px solid var(--line));border-radius:min(var(--r),14px);box-shadow:0 10px 30px rgba(0,0,0,.28);padding:6px;font:var(--abb-box-font,600 14px/1 ui-monospace,Menlo,Consolas,monospace);line-height:1.15}",
    ".menu.open{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:2px}",
    "[role=option]{display:flex;align-items:center;gap:9px;padding:6px 8px;min-height:36px;cursor:pointer;border-radius:min(var(--r),9px);outline:0}",
    "[role=option]>span{overflow-wrap:anywhere}",
    "[role=option] img{flex:none}",
    "[role=option]:hover,[role=option][aria-selected=true]{background:var(--hot);color:var(--on-hot)}",
    "[role=option][aria-selected=true]::after{content:'\\2713';margin-left:auto}",
    ".say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}",
    "@media(pointer:coarse){.box{height:44px}.sz{min-width:42px}.now{min-width:30px}[role=option]{min-height:44px}}",
    "@media print{:host{display:none}}"
  ].join("");

  function make(tag, attrs, parent) {
    var el = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === "text") el.textContent = attrs[k]; else el.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(el);
    return el;
  }

  function picture(alt, parent) {
    var img = make("img", { alt: "", width: 33, height: 22 }, parent);
    img.onerror = function () { img.onerror = null; img.src = BLANK; };
    img.src = (alt && alt.thumb) || BLANK;
    return img;
  }

  function build(host) {
    var shade = host.attachShadow({ mode: "open" });
    try { var s = new CSSStyleSheet(); s.replaceSync(STYLE); shade.adoptedStyleSheets = [s]; } // allowed under a strict style-src
    catch (e) { make("style", { text: STYLE }, shade); }

    var box = make("div", { "class": "box", part: "box", role: "group", "aria-label": "Look and size" }, shade);
    var pick = make("button", { type: "button", "class": "pick", part: "pick", "aria-haspopup": "listbox", "aria-expanded": "false" }, box);
    var thumb = picture(null, pick);
    pick.insertAdjacentHTML("beforeend", "<svg class='arrow' viewBox='0 0 9 6' aria-hidden='true'><path d='M0 0h9L4.500 6z'/></svg>");
    var plus = make("button", { type: "button", "class": "sz", part: "size", "aria-label": "Bigger", title: "Bigger", text: "+" }, box);
    var now = make("button", { type: "button", "class": "now", part: "now" }, box);
    var minus = make("button", { type: "button", "class": "sz", part: "size", "aria-label": "Smaller", title: "Smaller", text: "\u2212" }, box);
    var menu = make("div", { "class": "menu", part: "menu", role: "listbox", "aria-label": "Looks" }, shade);
    var say = make("span", { "class": "say", "aria-live": "polite" }, shade);
    var lift = typeof menu.showPopover === "function";
    if (lift) menu.setAttribute("popover", "manual");
    var open = false, typed = "", typedAt = 0, cols = 1;

    function options() { return [].slice.call(menu.children); }

    function fill() {
      menu.textContent = "";
      alts.forEach(function (a) {
        var o = make("div", { role: "option", tabindex: "-1", "data-id": a.id, "aria-selected": String(a.id === state.alt) }, menu);
        picture(a, o);
        make("span", { text: a.name }, o);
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
      menu.style.maxHeight = Math.max(120, Math.min(470, below ? under : over)) + "px";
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
      var at = options().filter(function (o) { return o.getAttribute("aria-selected") === "true"; })[0] || menu.firstChild;
      if (at) { at.focus({ preventScroll: true }); menu.scrollTop = at.offsetTop - menu.clientHeight / 2; }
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
    menu.addEventListener("focusout", function (e) { if (open && !(e.relatedTarget && shade.contains(e.relatedTarget)) && doc.hasFocus()) hide(false); });
    menu.addEventListener("keydown", function (e) {
      var list = options(), i = list.indexOf(shade.activeElement), to = -1;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return hide(true); }
      if (e.key === "Tab") return hide(true);
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i >= 0) choose(list[i]); return; }
      if (e.key === "ArrowDown") to = Math.min(list.length - 1, i + cols);
      else if (e.key === "ArrowUp") to = Math.max(0, i - cols);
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
    plus.addEventListener("click", function () { setSize(state.size + step); });
    minus.addEventListener("click", function () { setSize(state.size - step); });
    now.addEventListener("click", function () { setSize(100); });

    host.sync = function (what) {
      var a = find(state.alt), plain = state.size === 100;
      thumb.onerror = function () { thumb.onerror = null; thumb.src = BLANK; };
      var src = (a && a.thumb) || BLANK;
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
    var asked = "";
    try { asked = new URLSearchParams(location.search).get("alt") || ""; } catch (e) { /* no matter */ }
    var kept = remember === "off" ? { alt: "", size: 100 } : recall();
    var first = [asked, kept.alt, opt("default", ""), root.getAttribute("data-alt") || ""].map(find).filter(Boolean)[0] || alts[0];
    resize(kept.size);
    if (first) {
      wear(first.id);
      load(first, true).catch(function (e) { console.warn(e.message); });
    }
    words(opt("map", "")).forEach(function (m) {
      if (MAPS[m]) hooks(MAPS[m]); else console.warn("AltBB has no map called " + m + ". It has: " + Object.keys(MAPS).join(", "));
    });
    if (window.AltBBHooks) hooks(window.AltBBHooks);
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
    version: "1.0.0",
    get alt() { return state.alt; },
    get size() { return state.size; },
    get alts() { return alts.map(function (a) { return { id: a.id, name: a.name, css: a.css, thumb: a.thumb }; }); },
    set: setAlt,
    resize: setSize,
    reset: function () { return setSize(100); },
    hooks: hooks,
    add: function (a) { // {id, name, css, thumb} or just the path of a .css file
      var it = typeof a === "string" ? fromFile(a) : { id: a.id, name: a.name || title(a.id), css: new URL(a.css, doc.baseURI).href, thumb: a.thumb ? new URL(a.thumb, doc.baseURI).href : null };
      if (!/^[a-z0-9-]+$/.test(it.id) || it.id === OWN) throw new Error("AltBB: an ALT's id is lowercase letters, digits and hyphens");
      if (find(it.id)) alts[alts.indexOf(find(it.id))] = it; else alts.push(it);
      return it.id;
    },
    remove: function (id) { alts = alts.filter(function (a) { return a.id !== id || a.id === state.alt; }); },
    token: function (name) { return getComputedStyle(root).getPropertyValue("--abb-" + name).trim(); },
    on: function (fn) { doc.addEventListener("altbb:change", function (e) { fn(e.detail); }); }
  };
})();
