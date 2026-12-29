import { sides, settings, parse } from "./altalt.mjs";

// Check an ALT before you ship or submit it:   node sdk/check.mjs path/to/my-alt.css
// For your own site only:                      add --local, or --state-bird if it's your State Bird
// Check that your site's layout suits ALTs:    node sdk/check.mjs --layout path/to/layout.css
// The same checks run in the browser, on use.altbb.org and on the submission form.

export function header(css) {
  const block = /^\s*\/\*\s*AltBB ALT\b([\s\S]*?)\*\//.exec(css);
  const out = {};
  if (block) for (const line of block[1].split("\n")) {
    const m = /^\s*(id|name|by|about|license|url):\s*(.*?)\s*$/.exec(line);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, " ");

// Returns { errors, warnings, header }. No errors means it can go in.
// bird: it's a site's own State Bird, so it can use that site's own fonts and pictures, and nobody else needs a license.
// strict: rules for the DeefALT Loadout, where a file has to be safe and complete on a stranger's site.
export function check(css, { strict = true, files = [], bird = false } = {}) {
  if (bird) strict = false;
  const errors = [], warnings = [], h = header(css), code = strip(css);
  if (!h.id) errors.push("The file has to start with a header comment: /* AltBB ALT, then id, name, by, about and license.");
  else if (!/^[a-z][a-z0-9-]{1,30}$/.test(h.id) || h.id === "own" || h.id === "state-bird") errors.push(`The id "${h.id}" won't work. Use lowercase letters, digits and hyphens.`);
  for (const k of bird ? ["name"] : ["name", "by", "about", "license"]) if (h.id && !h[k]) (strict ? errors : warnings).push(`The header has no "${k}" line.`);
  if (css.length > 60000) errors.push(`The file is ${Math.round(css.length / 1000)} KB. The limit is 60 KB.`);
  if (/<\/?(style|script)/i.test(css)) errors.push("There's HTML in the file. It should be CSS only.");
  if (/\\(?![0-9a-f]{1,6}\b|["'\\])/i.test(code.replace(/"[^"]*"|'[^']*'/g, '""'))) errors.push("There's a backslash escape outside a string. Write names out plainly.");
  if (/@(import|namespace|charset|document)\b/i.test(code)) errors.push("No @import, @namespace, @charset or @document. Everything has to be in this one file.");
  if (/(expression\s*\(|behavior\s*:|-moz-binding|javascript:)/i.test(code)) errors.push("There's something in here that old browsers would run as code.");
  if (/\b(image-set|image|cross-fade|src)\s*\(/i.test(code)) errors.push("Use url() for pictures, so they can be checked. image-set(), image(), cross-fade() and src() are out.");

  if (/!\s*important/i.test(code.replace(/"[^"]*"|'[^']*'/g, '""'))) errors.push("Take out !important. It would beat the layout of the site wearing it.");

  let opens = 0;
  for (const c of code.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "")) { if (c === "{") opens++; if (c === "}") opens--; if (opens < 0) break; }
  if (opens) errors.push("The curly braces don't match up.");

  for (const m of code.matchAll(/url\(\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^)]*)\s*\)/gi)) {
    const u = m[1].trim().replace(/^["']|["']$/g, "");
    if (/^data:image\/svg\+xml/i.test(u)) {
      if (/(%3C|<)\s*(script|foreignObject|image)|href\s*=\s*["'%]*(?!#|%23)[a-z]+:/i.test(u)) errors.push("One of the drawings has a script, a picture or an outside link in it.");
    } else if (/^data:/i.test(u)) errors.push("Pictures have to be vectors: only data:image/svg+xml is allowed.");
    else if (bird) continue;
    else if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(u)) errors.push(`It loads something from another site: ${u.slice(0, 80)}. An ALT can't phone anywhere.`);
    else if (/\.(png|jpe?g|gif|webp|avif|bmp)([?#]|$)/i.test(u)) errors.push(`${u} is a raster image. ALTs are vectors and text only.`);
    else if (strict && !/^\.\.\/fonts\/[a-z0-9-]+\.woff2$/.test(u) && !files.includes(u)) errors.push(`${u} isn't in the package. Put drawings in the CSS as data:image/svg+xml, and use a font from fonts/.`);
  }

  if (h.id) {
    const scope = `html[data-alt="${h.id}"]`;
    if (!code.includes(scope)) errors.push(`Nothing is scoped to ${scope}, so the ALT would never switch on, or never switch off.`);
    let depth = 0, sel = "", loose = null;
    const flat = code.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (s) => (s === `"${h.id}"` ? s : '""'));
    const walk = (text) => { // every top-level rule (or rule inside @media) has to start with the scope
      depth = 0; sel = "";
      let start = 0;
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (c === "{") { if (depth++ === 0) start = i + 1; }
        else if (c === "}") {
          if (--depth === 0) {
            const s = sel.trim();
            if (/^@(media|supports|container)/i.test(s)) { const keep = [depth, start]; walk(text.slice(start, i)); [depth, start] = keep; }
            else if (/^@layer/i.test(s)) loose ??= "@layer";
            else if (!s.startsWith("@") && s.split(/,(?![^(]*\))/).some((p) => !p.trim().startsWith(scope))) loose ??= s;
            sel = "";
          }
        } else if (depth === 0) { if (c === ";") sel = ""; else sel += c; }
      }
    };
    walk(flat);
    if (loose) errors.push(`"${loose.slice(0, 80)}" isn't scoped. Every rule has to start with ${scope}.`);
    const names = [...code.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]).filter((n) => !n.startsWith(h.id));
    if (names.length) warnings.push(`Start animation names with ${h.id}-, so they don't collide: ${names.join(", ")}.`);
  }

  const two = h.id ? sides(css) : { own: "light", other: "dark", alt: null };
  if (h.id && !two.alt) warnings.push(`It has no ${two.other} side yet, so the box works one out. To pick the colors yourself, press "${two.other === "dark" ? "Dark" : "Light"}" in the Studio, or run sdk/altalt.mjs.`);
  const ours = h.id ? settings(css) : {}, theirs = two.alt ? settings(css, two.alt) : null;
  for (const side of theirs ? [null, two.alt] : [null]) for (const [a, b, what] of [["ink", "bg", "Text on the page"], ["ink", "surface", "Text on cards"], ["muted", "bg", "Quiet text on the page"], ["muted", "surface", "Quiet text on cards"], ["link", "bg", "Links"], ["on-primary", "primary", "Buttons"], ["on-secondary", "secondary", "Notes and code"], ["on-a3", "a3", "Tags"]]) {
    const c = side ? theirs : ours, x = c[a] && "#" + c[a], y = (c[b] || c.bg) && "#" + (c[b] || c.bg);
    if (x && y && contrast(x, y) < 4.5) (strict ? errors : warnings).push(`${side ? `On its ${side} side: ${what[0].toLowerCase() + what.slice(1)}` : what} is hard to read: ${x} on ${y} is ${contrast(x, y).toFixed(1)} to 1. Aim for 4.5 or more.`);
  }
  for (const n of ["bg", "surface", "ink", "primary", "on-primary"]) if (!new RegExp(`--abb-${n}\\s*:`).test(code)) warnings.push(`--abb-${n} isn't set, so it falls back to the plain default.`);
  return { errors: [...new Set(errors)], warnings, header: h };
}

// A site's own layout file: is it ready for every ALT? Colors and typefaces have to come from the settings, and rules have to win.
export function checkLayout(css) {
  const errors = [], warnings = [], loose = [], walk = (r, inside) => {
    for (const d of r.body) {
      if (typeof d !== "string") {
        const at = d.sel.startsWith("@"); if (/^@(font-face|(-webkit-)?keyframes|property|page)/i.test(d.sel)) { if (!/keyframes/i.test(d.sel)) continue; walk(d, true); continue; }
        if (!at && !inside && d.sel.split(/,(?![^(]*\))/).some((s) => !/#[a-z_]/i.test(s) && !/^\s*(:root|html|body|\*)?\s*$/.test(s))) loose.push(d.sel);
        walk(d, inside || !at); continue;
      }
      const m = /^([\w-]+)\s*:\s*([\s\S]*)$/.exec(d); if (!m || m[1].startsWith("--abb-box")) continue;
      const v = m[2].replace(/url\([^)]*\)|"[^"]*"|'[^']*'/g, ""), say = `${r.sel} { ${d.replace(/\s+/g, " ").slice(0, 90)} }`;
      if (/^mask|^-webkit-mask/.test(m[1])) continue; // only the shape counts there
      if (/#[0-9a-f]{3,8}\b|\b(rgb|hsl|hwb|lab|lch|oklab|oklch)a?\(|\b(white|black|red|green|blue|yellow|orange|purple|pink|gr[ae]y|silver|gold|brown|navy|teal|beige|ivory)\b/i.test(v)) errors.push(`A color that no ALT can change: ${say}. Use a setting, like var(--abb-ink).`);
      if (m[1] === "font-family" && !/var\(|inherit/.test(v) || (m[1] === "font" && !/var\(--abb-font|inherit/.test(v))) errors.push(`A typeface that no ALT can change: ${say}. Use var(--abb-font-body), -display or -label.`);
      if (/!\s*important/i.test(v)) warnings.push(`!important is rarely needed in a layout: ${say}`);
    }
  };
  walk(parse(css), false);
  if (loose.length) warnings.push(`${loose.length} rule${loose.length > 1 ? "s don't" : " doesn't"} start from an id, so an ALT might move those parts: ${loose.slice(0, 4).join("; ")}. Put an id on <html> and start from it, like #shop .shelf.`);
  return { errors, warnings };
}

export function checkThumb(svg) {
  const errors = [];
  if (!/^\s*<svg\b[^>]*\bviewBox="0 0 36 24"/.test(svg)) errors.push('The thumbnail has to be an SVG with viewBox="0 0 36 24".');
  if (svg.length > 8000) errors.push("The thumbnail is over 8 KB.");
  if (/<\s*(script|foreignObject|image|iframe|a|style|animate|set)\b|\son[a-z]+\s*=|<!|<\?|&(?!amp;|lt;|gt;|quot;|#39;)/i.test(svg)) errors.push("The thumbnail can only have shapes in it: no scripts, pictures, styles or links.");
  if (/(href|url\()\s*[=]?\s*["']?(?!["']?#)[^\s"')]/i.test(svg.replace(/xmlns(:\w+)?="[^"]*"/g, ""))) errors.push("The thumbnail points at something outside itself.");
  return { errors };
}

export function contrast(a, b) {
  const lum = (h) => {
    h = h.slice(1); if (h.length < 6) h = [...h].map((c) => c + c).join("");
    const [r, g, bl] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

if (typeof process !== "undefined" && process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  const { readFileSync, existsSync } = await import("node:fs");
  const { dirname, join } = await import("node:path");
  let bad = 0;
  const args = process.argv.slice(2), local = args.includes("--local"), bird = args.includes("--state-bird"), layout = args.includes("--layout");
  for (const file of args.filter((a) => !a.startsWith("--"))) {
    if (layout) { const r = checkLayout(readFileSync(file, "utf8")); console.log(`${r.errors.length ? "✗" : "✓"} ${file}`); r.errors.forEach((e) => console.log("  fix:  " + e)); r.warnings.forEach((w) => console.log("  note: " + w)); bad += r.errors.length; continue; }
    const css = readFileSync(file, "utf8"), art = [...css.matchAll(/url\("(art\/[a-z0-9-]+(?:\.alt)?\.svg)"\)/g)].map((m) => m[1]);
    const r = check(css, { strict: !local, bird, files: art.filter((a) => existsSync(join(dirname(file), a))) });
    const thumb = file.replace(/\.css$/, ".svg");
    if (existsSync(thumb)) r.errors.push(...checkThumb(readFileSync(thumb, "utf8")).errors);
    else r.warnings.push(`No thumbnail next to it (${thumb}). The box will show a plain page instead.`);
    console.log(`${r.errors.length ? "✗" : "✓"} ${file}`);
    r.errors.forEach((e) => console.log("  fix:  " + e)); r.warnings.forEach((w) => console.log("  note: " + w));
    bad += r.errors.length;
  }
  process.exit(bad ? 1 : 0);
}
