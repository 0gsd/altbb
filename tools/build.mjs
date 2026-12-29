// Rebuild the lists inside altbb.js from the files in alts/ and maps/. Run it after adding, renaming or removing one:
//   node tools/build.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { header } from "../sdk/check.mjs";

const root = new URL("..", import.meta.url).pathname;
const order = JSON.parse(readFileSync(root + "alts/order.json", "utf8"));
const ids = readdirSync(root + "alts").filter((f) => f.endsWith(".css")).map((f) => f.slice(0, -4));
ids.sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999) || a.localeCompare(b));

const list = ids.map((id) => {
  const h = header(readFileSync(`${root}alts/${id}.css`, "utf8"));
  if (h.id !== id) throw new Error(`alts/${id}.css says its id is ${h.id}`);
  if (!existsSync(`${root}alts/${id}.svg`)) throw new Error(`alts/${id}.svg is missing`);
  return { id, name: h.name, by: h.by, about: h.about };
});

const js = readFileSync(root + "altbb.js", "utf8");
const block = `/* loadout:start */\n  var LOADOUT = [\n${list.map((a) => `    ${JSON.stringify([a.id, a.name])}`).join(",\n")}\n  ];\n  /* loadout:end */`;
const maps = readdirSync(root + "maps").filter((f) => f.endsWith(".json")).sort()
  .map((f) => `    ${JSON.stringify(f.slice(0, -5))}: ${JSON.stringify(JSON.parse(readFileSync(root + "maps/" + f, "utf8")))}`);
const mapBlock = `/* maps:start */\n  var MAPS = {\n${maps.join(",\n")}\n  };\n  /* maps:end */`;
writeFileSync(root + "altbb.js", js
  .replace(/\/\* loadout:start \*\/[\s\S]*?\/\* loadout:end \*\//, () => block)
  .replace(/\/\* maps:start \*\/[\s\S]*?\/\* maps:end \*\//, () => mapBlock));
writeFileSync(root + "alts/loadout.json", JSON.stringify(list, null, 1) + "\n");
console.log(`${list.length} ALTs in the loadout`);
