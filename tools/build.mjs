// Rebuild the lists inside altbb.js from the files in alts/ and maps/. Run it after adding, renaming or removing one:
//   node tools/build.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { header } from "../sdk/check.mjs";
import { sides } from "../sdk/altalt.mjs";

const root = new URL("..", import.meta.url).pathname;
const order = JSON.parse(readFileSync(root + "alts/order.json", "utf8"));
const ids = readdirSync(root + "alts").filter((f) => f.endsWith(".css")).map((f) => f.slice(0, -4));
ids.sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999) || a.localeCompare(b));

const list = ids.map((id) => {
  const css = readFileSync(`${root}alts/${id}.css`, "utf8"), h = header(css), s = sides(css);
  if (h.id !== id) throw new Error(`alts/${id}.css says its id is ${h.id}`);
  if (!existsSync(`${root}alts/${id}.svg`)) throw new Error(`alts/${id}.svg is missing`);
  if (!s.alt || !existsSync(`${root}alts/${id}.alt.svg`)) throw new Error(`alts/${id}.css has no ${s.other} side. Run: node sdk/altalt.mjs alts/${id}.css`);
  return { id, name: h.name, side: s.own, by: h.by, about: h.about };
});

const js = readFileSync(root + "altbb.js", "utf8");
const block = `/* loadout:start */\n  var LOADOUT = [\n${list.map((a) => `    ${JSON.stringify([a.id, a.name, a.side])}`).join(",\n")}\n  ];\n  /* loadout:end */`;
const maps = readdirSync(root + "maps").filter((f) => f.endsWith(".json")).sort()
  .map((f) => `    ${JSON.stringify(f.slice(0, -5))}: ${JSON.stringify(JSON.parse(readFileSync(root + "maps/" + f, "utf8")))}`);
const mapBlock = `/* maps:start */\n  var MAPS = {\n${maps.join(",\n")}\n  };\n  /* maps:end */`;
const engine = readFileSync(root + "palette.js", "utf8").replace(/^\/\*![\s\S]*?\*\/\n/, "").replace('(function (scope) {\n  "use strict";', "var P = (function () {")
  .replace("scope.AltBBPalette = {", "return {").replace(/\}\)\(typeof window[^\n]*\n$/, "})();").replace(/^(?=.)/gm, "  ");
writeFileSync(root + "altbb.js", js
  .replace(/\/\* palette:start \*\/[\s\S]*?\/\* palette:end \*\//, () => `/* palette:start */\n${engine}\n  /* palette:end */`)
  .replace(/\/\* loadout:start \*\/[\s\S]*?\/\* loadout:end \*\//, () => block)
  .replace(/\/\* maps:start \*\/[\s\S]*?\/\* maps:end \*\//, () => mapBlock));
writeFileSync(root + "alts/loadout.json", JSON.stringify(list, null, 1) + "\n");
console.log(`${list.length} ALTs in the loadout`);
