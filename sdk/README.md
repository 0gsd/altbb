# The AltBB SDK

- `starter.css` and `starter.svg`: copy these to begin. Every setting is in there with a comment.
- `check.mjs`: finds problems before your visitors do. `node sdk/check.mjs --local path/to/your-alt.css`. Leave off `--local` to check against the rules for the DeefALT Loadout.
  Two more: `--state-bird` checks a site's own look, and `--layout path/to/layout.css` checks that a site's layout will hold still in every ALT.
- `altalt.mjs`: gives an ALT its other side, dark for a light one and light for a dark one. `node sdk/altalt.mjs path/to/your-alt.css`.
- `studio.html`: the same thing with buttons. It's at [use.altbb.org/studio](https://use.altbb.org/studio), or serve this repo yourself (`python3 -m http.server`) and open `/sdk/studio.html`.

To start a site with its own layout and its own State Bird, copy `../demo/state-bird/`. The how-to is in [docs/state-bird.md](../docs/state-bird.md).

The walkthrough for ALTs is in [docs/your-own-alt.md](../docs/your-own-alt.md).
