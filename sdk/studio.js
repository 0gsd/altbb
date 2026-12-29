// The Studio. The text in the CSS box is the ALT; every control just edits that text.
import { check, checkThumb, header } from "./check.mjs";
import { altalt, settings, sides, split } from "./altalt.mjs";

const $ = (s) => document.querySelector(s), root = new URL("..", import.meta.url).href;
const COLORS = [["bg", "Page"], ["ink", "Text"], ["surface", "Cards"], ["muted", "Quiet text"], ["line", "Borders"], ["link", "Links"], ["primary", "Buttons"], ["on-primary", "On buttons"], ["secondary", "Notes, code"], ["on-secondary", "On notes"], ["a1", "Accent 1"], ["on-a1", "On accent 1"], ["a2", "Accent 2"], ["on-a2", "On accent 2"], ["a3", "Tags"], ["on-a3", "On tags"]];
const PLAIN = { "System sans": 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif', "System serif": 'Georgia, "Times New Roman", serif', "System mono": "ui-monospace, Menlo, Consolas, monospace" };
const css = $("#css"), thumb = $("#thumb"), view = $("#view");
const get = async (p, as = "text") => { const r = await fetch(root + p); if (!r.ok) throw new Error(p); return r[as](); };
let fonts = [], taken = [], id = "starter", side = null; // side: null is the ALT as made, or "light" or "dark" for its altALT

const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (c) => " ".repeat(c.length));
function find(name) { // where a setting's value sits in the text
  const from = side ? split(css.value)[0].length : 0, text = side ? strip(css.value).slice(from) : strip(split(css.value)[0]);
  const m = new RegExp(`--abb-${name}:\\s*([^;}]*)`).exec(text);
  return m && { start: from + m.index + m[0].length - m[1].length, end: from + m.index + m[0].length, value: m[1].trim() };
}
function put(name, value) {
  const at = find(name), t = css.value;
  if (at) css.value = t.slice(0, at.start) + value + t.slice(at.end);
  else css.value = t.replace(side ? /(html\[data-alt="[^"]*"\]\[data-abb-side="[^"]*"\]\s*\{)/ : /(html\[data-alt="[^"]*"\]\s*\{)/, (m) => `${m}\n  --abb-${name}: ${value};`);
}
function used(name) { // the value the preview is really using, var() and fallbacks included
  const el = view.contentDocument?.documentElement;
  return el ? getComputedStyle(el).getPropertyValue("--abb-" + name).trim() : "";
}
const slug = (t) => t.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^[-0-9]+|-+$/g, "").slice(0, 30);

function rename(to) {
  if (!/^[a-z][a-z0-9-]+$/.test(to) || to === id) return;
  css.value = css.value.replaceAll(`"${id}"`, `"${to}"`).replace(new RegExp(`^(\\s*id:\\s*)${id}\\s*$`, "m"), `$1${to}`)
    .replace(new RegExp(`(@keyframes\\s+|animation(?:-name)?:[^;}]*?\\b)${id}-`, "g"), `$1${to}-`);
  id = to;
}
function line(key, value) {
  value = value.replace(/\*\//g, "").replace(/\s+/g, " ").trim();
  css.value = css.value.replace(new RegExp(`^(\\s*${key}:).*$`, "m"), (_, k) => `${k} ${value}`);
}
function tidyFonts() { // keep the @font-face lines in step with the fonts in use
  const faces = /@font-face\s*\{[^}]*\}\n?/g, own = [];
  let t = css.value.replace(faces, (f) => { if (!fonts.some((x) => f.includes(`"${x.family}"`))) own.push(f); return ""; });
  const need = fonts.filter((f) => new RegExp(`(--abb-[\\w-]*font[\\w-]*|font(-family)?):[^;}]*${f.family}`).test(strip(t))).map((f) => f.css);
  const at = t.indexOf("*/") + 2, block = [...need, ...own.map((f) => f.trim())].join("\n");
  css.value = t.slice(0, at) + "\n" + (block ? block + "\n\n" : "\n") + t.slice(at).replace(/^\s+/, "");
}

const hex = (v) => { // any color to #rrggbb for the pickers, or null when it's see-through
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); c.canvas.width = c.canvas.height = 1;
  c.fillStyle = "#000"; c.fillStyle = v; c.fillRect(0, 0, 1, 1);
  const d = c.getImageData(0, 0, 1, 1).data; return d[3] < 255 ? null : "#" + [...d].slice(0, 3).map((n) => n.toString(16).padStart(2, "0")).join("");
};

function read() { // text to controls
  const h = header(css.value);
  if (h.id) id = h.id;
  for (const k of ["name", "by", "about"]) if (document.activeElement !== $("#" + k)) $("#" + k).value = h[k] || "";
  document.querySelectorAll("[data-color]").forEach((i) => { const v = hex(used(i.dataset.color)); if (v) i.value = v; });
  document.querySelectorAll("[data-set]").forEach((i) => { const v = used(i.dataset.set); i.value = i.type === "range" ? parseFloat(v) || 0 : v || "none"; });
  document.querySelectorAll("[data-font]").forEach((s) => { const v = used(s.dataset.font); const first = v.split(",")[0].replace(/["']/g, "").trim();
    const known = [...s.options].find((o) => o.value === v || o.dataset.family === first); s.value = known ? known.value : ""; });
  $("#border").value = parseFloat(used("border")) || 0;
}
function show() { // text to preview, thumbnail and checks
  const d = view.contentDocument, el = d?.getElementById("alt");
  if (el) { el.textContent = css.value; d.documentElement.dataset.alt = id; d.documentElement.dataset.abbSide = side || sides(css.value).own; }
  $("#thumbpic").src = "data:image/svg+xml," + encodeURIComponent(thumb.value);
  const mine = $("#bird").checked, r = check(css.value, { bird: mine }), bad = [...r.errors, ...checkThumb(thumb.value).errors];
  $("#birdnote").hidden = !mine; $("#submit").hidden = mine; $("#birdline").textContent = `<script src="/altbb/altbb.js" data-state-bird="/looks/${id}.css"></script>`;
  if (taken.includes(id)) bad.unshift(`There's already an ALT called ${id}. Give yours another name.`);
  $("#check").replaceChildren(...(bad.length ? bad.map((t) => ["bad", t]) : [["ok", "Everything checks out."]]).concat(r.warnings.map((t) => ["meh", t])).map(([c, t]) => Object.assign(document.createElement("p"), { className: c, textContent: t })));
  try { sessionStorage.setItem("altbb-draft", JSON.stringify({ css: css.value, thumb: thumb.value, bird: mine })); } catch { /* fine */ }
  return bad;
}
// Light or Dark. The first visit to the other side works one out from the ALT, and then it's yours to change.
function turn(to) {
  const s = sides(css.value);
  if (to !== s.own && !s.alt) css.value = altalt(css.value).css;
  side = to === s.own ? null : to;
  both(); mark();
}
function mark() {
  const at = side || sides(css.value).own;
  document.querySelectorAll("[data-side]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.side === at)));
  $("#again").hidden = !side;
  $("#sidenote").textContent = side ? `You're on its ${side} side. Colors you change now are for this side only.` : "Every ALT has a light side and a dark side. Press the other one to see it.";
}
const both = () => { show(); read(); };

function draw() {
  const own = settings(css.value), c = Object.fromEntries(["bg", "ink", "a1", "a2"].map((n) => [n, own[n] ? "#" + own[n] : "#ffffff"])), r = Math.min(4, parseFloat(used("radius")) / 4 || 0);
  thumb.value = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 24"><path fill="${c.bg}" d="M0 0h36v24H0z"/><rect fill="${c.ink}" x="4" y="4" width="15" height="5" rx="${r}"/><path fill="${c.ink}" d="M4 12h12v1.500H4zM4 15.500h9V17H4z"/><rect fill="${c.a1}" x="21" y="4" width="11" height="16" rx="${r}"/><circle fill="${c.a2}" cx="26.500" cy="12" r="3.500"/></svg>`;
}

async function start(from) {
  const isNew = from === "starter";
  let t = await get(isNew ? "sdk/starter.css" : `alts/${from}.css`);
  thumb.value = await get(isNew ? "sdk/starter.svg" : `alts/${from}.svg`);
  id = from; css.value = t.replace(/^.*url\("art\/.*\n/gm, "").replace(/^(\s*license:).*$/m, "$1 MIT");
  if (!isNew) { rename(`my-${from}`); line("name", "My " + header(t).name); line("by", ""); line("about", ""); }
  side = null; both(); mark();
}

$("#colors").append(...COLORS.map(([n, label]) => { const l = document.createElement("label"), i = document.createElement("input"); i.type = "color"; i.dataset.color = n; l.append(i, label); return l; }));
const main = (fn) => { const was = side; side = null; fn(); side = was; }; // type and shape are the same on both sides
$("#tools").addEventListener("input", (e) => {
  const t = e.target, d = t.dataset;
  if (t.id === "from") return;
  if (t.id === "bird") { show(); return; }
  if (d.color) put(d.color, t.value);
  else if (d.set) main(() => put(d.set, t.value + (t.type === "range" ? d.unit || "" : "")));
  else if ("font" in d) { if (!t.value) return; main(() => put(d.font, t.value)); tidyFonts(); }
  else if (t.id === "border") main(() => put("border", +t.value ? `${t.value}px solid var(--abb-line)` : "0"));
  else if (t.id === "name") { line("name", t.value); const s = slug(t.value); if (s.length > 1) rename(s); }
  else if (t.id === "by" || t.id === "about") line(t.id, t.value);
  show();
  if (t === css) { if (side && !sides(css.value).alt) { side = null; } read(); mark(); }
});
$("#tools").addEventListener("submit", (e) => e.preventDefault());
$("#from").addEventListener("change", (e) => {
  if (!confirm("Start over from this one? What you have now goes away.")) { e.target.value = e.target.dataset.was; return; }
  e.target.dataset.was = e.target.value; start(e.target.value);
});
document.querySelectorAll("[data-side]").forEach((b) => b.addEventListener("click", () => turn(b.dataset.side)));
$("#again").addEventListener("click", () => { css.value = altalt(split(css.value)[0]).css; both(); });
$("#draw").addEventListener("click", () => { draw(); show(); });
const save = (name, text, type) => { const a = Object.assign(document.createElement("a"), { download: name, href: URL.createObjectURL(new Blob([text], { type })) }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
$("#getcss").addEventListener("click", () => save(id + ".css", css.value, "text/css"));
$("#getsvg").addEventListener("click", () => save(id + ".svg", thumb.value, "image/svg+xml"));
document.querySelectorAll("[data-w]").forEach((b) => b.addEventListener("click", () => { document.querySelectorAll("[data-w]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); view.style.width = b.dataset.w ? b.dataset.w + "px" : ""; }));
$("#submit").addEventListener("click", () => {
  if (show().length) { $("#check").scrollIntoView({ block: "nearest" }); $("#check").prepend(Object.assign(document.createElement("p"), { className: "bad", textContent: "Almost. Fix these first:" })); return; }
  if (/(^|\.)altbb\.org$/.test(location.hostname) || document.documentElement.dataset.submit) location.href = "/submit?draft=1"; // the draft rides along in this tab
  else { $("#getcss").click(); setTimeout(() => $("#getsvg").click(), 300); window.open("https://altbb.org/submit", "_blank", "noopener"); }
});

const [list, fontList] = await Promise.all([get("alts/loadout.json", "json"), get("fonts/fonts.json", "json")]);
fonts = fontList; taken = list.map((a) => a.id);
$("#from").append(new Option("A plain starter", "starter"), ...list.map((a) => new Option(a.name, a.id))); $("#from").dataset.was = "starter";
document.querySelectorAll("[data-font]").forEach((s) => s.append(new Option("Something custom", ""), ...Object.entries(PLAIN).map(([n, v]) => new Option(n, v)), ...fonts.map((f) => { const o = new Option(f.family, f.stack); o.dataset.family = f.family; return o; })));
async function open(path) { // the page in the preview
  const page = await get(path);
  await new Promise((done) => {
    view.onload = done;
    view.srcdoc = page.replace(/<script[\s\S]*?<\/script>/g, "").replace(/ onsubmit="[^"]*"/, "").replace(/<head>/, `<head><base href="${root}${path.replace(/[^/]*$/, "")}"><link rel="stylesheet" href="${root}altbb.css">`).replace(/<\/head>/, '<style id="alt"></style></head>');
  });
  view.contentDocument.addEventListener("click", (e) => { if (e.target.closest("a, button")) e.preventDefault(); });
}
await open($("#page").value);
$("#page").addEventListener("change", async (e) => { await open(e.target.value); both(); });
let draft = null; try { draft = JSON.parse(sessionStorage.getItem("altbb-draft")); } catch { /* fine */ }
if (draft?.css) { $("#bird").checked = !!draft.bird; css.value = draft.css; thumb.value = draft.thumb || ""; both(); mark(); } else await start("starter");
