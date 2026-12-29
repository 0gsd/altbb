// Give an ALT its altALT: the same look on the other side, dark for a light one and light for a dark one.
//   node sdk/altalt.mjs path/to/my-alt.css       writes the block at the end of the file. Then change what you like.
import "../palette.js";
export const P = globalThis.AltBBPalette;
const START = "/* altALT:start", END = "/* altALT:end */";

const quiet = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (c) => " ".repeat(c.length));
export const idOf = (css) => (/html\[data-alt="([^"]+)"\]/.exec(quiet(css)) || [])[1];
export function split(css) { // [the ALT itself, its altALT block or ""]
  const a = css.indexOf(START), b = css.indexOf(END);
  return a < 0 || b < 0 ? [css, ""] : [css.slice(0, a).trimEnd() + "\n", css.slice(a, b + END.length)];
}

// A small reader for CSS: rules inside rules, declarations, and nothing cleverer.
export function parse(text) {
  const root = { sel: "", body: [] }, stack = [root]; let buf = "", quote = "", depth = 0;
  const t = text.replace(/\/\*[\s\S]*?\*\//g, " "), flush = () => { const d = buf.trim(); buf = ""; if (d) stack.at(-1).body.push(d); };
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quote) { buf += c; if (c === "\\") buf += t[++i]; else if (c === quote) quote = ""; continue; }
    if (c === '"' || c === "'") { quote = c; buf += c; } else if (c === "(") { depth++; buf += c; } else if (c === ")") { depth--; buf += c; }
    else if (depth) buf += c;
    else if (c === ";") flush();
    else if (c === "{") { const r = { sel: buf.trim().replace(/\s+/g, " "), body: [] }; buf = ""; stack.at(-1).body.push(r); stack.push(r); }
    else if (c === "}") { flush(); if (stack.length > 1) stack.pop(); }
    else buf += c;
  }
  flush(); return root;
}
const COLOR = /#[0-9a-f]{3,8}\b|%23[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(|\bart\//i;
const paint = (decl) => { const m = /^(--)?([\w-]+)\s*:\s*([\s\S]*)$/.exec(decl); return m && [(m[1] || "") + m[2], m[3]]; };

// Settings by job, as "rrggbb". With a side, the altALT's block counts too.
export function settings(css, side) {
  const id = idOf(css), scope = `html[data-alt="${id}"]`, out = {};
  const take = (r) => r.body.forEach((d) => { if (typeof d !== "string") return; const p = paint(d); if (p && p[0].startsWith("--abb-") && P.ROLES.includes(p[0].slice(6))) { const c = P.read(p[1]); if (c && !c.alpha) out[p[0].slice(6)] = c.hex; else delete out[p[0].slice(6)]; } });
  const rules = parse(css).body.filter((r) => r.sel);
  rules.filter((r) => r.sel === scope).forEach(take);
  if (side) rules.filter((r) => r.sel === `${scope}[data-abb-side="${side}"]`).forEach(take);
  return out;
}
export function sides(css) { // { own: "light", alt: "dark" or null when there's no altALT block }
  const own = (/--abb-side:\s*(light|dark)/.exec(quiet(split(css)[0])) || [])[1] || P.sideOf(settings(css)), other = own === "dark" ? "light" : "dark";
  return { own, other, alt: quiet(css).includes(`html[data-alt="${idOf(css)}"][data-abb-side="${other}"]`) ? other : null };
}

// by: { set: {job: "#hex"}, map: {"#old": "#new"}, extra: "more rules" }. Anything it leaves out is worked out.
export function altalt(css, by = {}) {
  const [base] = split(css), id = idOf(base), { own, other } = sides(base), was = settings(base), hex = (o = {}) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace("#", ""), v.replace("#", "")]));
  const made = P.flip(was, other), set = { ...made.set, ...hex(by.set) }, map = {};
  for (const r of P.ROLES) if (was[r] && !map[was[r]]) map[was[r]] = set[r];
  const roles = { ...map }; Object.assign(map, hex(by.map));
  const swap = P.translator(map), art = [];
  const walk = (r, top) => { // only what names a color: everything else carries over from the ALT
    const body = [], short = [];
    for (const d of r.body) {
      if (typeof d !== "string") { const k = walk(d); if (k) body.push(k); continue; }
      const p = paint(d); if (p && short.some((s) => p[0].replace(/^-webkit-/, "").startsWith(s + "-")) && !COLOR.test(p[1])) { body.push(`${p[0]}: ${p[1]};`); continue; } // a new background undoes background-clip, so say it again
      if (!p || !COLOR.test(p[1]) || (top && P.ROLES.includes(p[0].replace("--abb-", "")))) continue;
      let v = P.translate(p[1], swap); if (!by.keepArt) v = v.replace(/art\/([\w-]+?)(?:\.alt)?\.svg/g, (_, n) => { art.push(n); return `art/${n}.alt.svg`; });
      if (v !== p[1] && !p[0].startsWith("--") && /^(background|border|font|mask|outline)$/.test(p[0])) short.push(p[0]);
      if (v !== p[1]) body.push(`${p[0]}: ${v.replace(/\s+/g, " ")};`);
    }
    return body.length ? (top ? body.join("\n  ") : `${r.sel} { ${body.join(" ")} }`) : "";
  };
  const lines = parse(base).body.filter((r) => r.sel === `html[data-alt="${id}"]`).map((r) => walk(r, true)).filter(Boolean);
  const colors = P.ROLES.filter((r) => set[r]).map((r) => `--abb-${r}: #${set[r]};`), rows = []; while (colors.length) rows.push(colors.splice(0, 4).join(" "));
  // the box: its text has to read on it, whatever its colors turned into
  const own1 = (n) => { const m = new RegExp(`--abb-box-${n}:\\s*([^;}]*)`).exec([...lines, by.extra || ""].join("\n").split("&")[0]) || new RegExp(`--abb-box-${n}:\\s*([^;}]*)`).exec(quiet(base)); return m && (P.read(m[1]) || {}).hex; };
  const boxBg = own1("bg") || set.surface || set.bg, boxInk = own1("ink") || set.ink, hot = own1("hot"), onHot = own1("on-hot"), best = (b) => [set.ink, set.bg, "0b0a09", "ffffff"].find((c) => c && P.contrast(c, b) >= 4.5), fix = [];
  if (P.contrast(boxInk, boxBg) < 4.5) fix.push(`--abb-box-ink: #${best(boxBg)};`);
  if (hot && onHot && P.contrast(hot, onHot) < 4.5) fix.push(`--abb-box-on-hot: #${best(hot)};`);
  if (fix.length) lines.push(fix.join(" "));
  const block = `${START}. The same look on its ${other} side. */\nhtml[data-alt="${id}"][data-abb-side="${other}"] {\n  --abb-side: ${other};\n  ${rows.join("\n  ")}\n${lines.length ? "  " + lines.join("\n  ") + "\n" : ""}${by.extra ? "  " + by.extra.trim() + "\n" : ""}}\n${END}`;
  let first = base; if (!/--abb-side:/.test(quiet(base))) first = base.replace(`html[data-alt="${id}"] {`, `html[data-alt="${id}"] {\n  --abb-side: ${own};`);
  return { css: first.trimEnd() + "\n\n" + block + "\n", own, other, map, roles, art: [...new Set(art)] };
}
// An ALT's thumbnail in the colors of its other side.
export function otherThumb(css, svg) {
  const s = sides(css), a = settings(css), b = s.alt ? settings(css, s.alt) : P.flip(a, s.other).set, map = {};
  for (const r of P.ROLES) if (a[r] && b[r] && !map[a[r]]) map[a[r]] = b[r];
  return redraw(svg, map);
}
export const redraw = (svg, map) => P.drawing(svg, P.translator(map));

if (typeof process !== "undefined" && process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  const { readFileSync, writeFileSync, existsSync } = await import("node:fs");
  for (const file of process.argv.slice(2)) {
    const r = altalt(readFileSync(file, "utf8")), thumb = file.replace(/\.css$/, ".svg"), dir = file.replace(/[^/]*$/, "");
    writeFileSync(file, r.css); console.log(`${file}: it's a ${r.own} one, and now it has a ${r.other} side.`);
    for (const [from, to] of [[thumb, thumb.replace(/\.svg$/, ".alt.svg")], ...r.art.map((n) => [`${dir}art/${n}.svg`, `${dir}art/${n}.alt.svg`])]) if (existsSync(from)) writeFileSync(to, redraw(readFileSync(from, "utf8"), r.map));
  }
}
