# AltBB

**Alternative Look Templates and Baluyut Buttons.** A small box for your website. Visitors use it to pick a different look and make everything bigger or smaller.

```
[ (thumbnail) ▾ | + / − ]
```

- **ALTs** are the looks. There are 22 to start with, all text, CSS and vectors, each named after a bird.
- **Baluyut Buttons** are the `+` and `−`. When the size isn't 100%, the `/` turns into the number. Click the number and it's 100% again.

Open the menu and there's more: a color ring that swaps the palette, a light/dark button, and one that follows the visitor's system. Every ALT has a side for each.

It runs from your own server. It has no dependencies, needs no account, sets no cookies unless you ask it to, and sends nothing to anybody. Free, MIT licensed, made by CompelX.

See it at **[altbb.org](https://altbb.org)**, and read the whole guide at **[use.altbb.org](https://use.altbb.org)**.

## Install

Clone it into the folder your site is served from:

```sh
git clone --depth 1 https://github.com/0gsd/altbb.git
```

Add one line inside `<head>`, without `defer` or `async`:

```html
<script src="/altbb/altbb.js"></script>
```

Put the box where you want it, or leave this out and it sits in the corner:

```html
<alt-bb></alt-bb>
```

Then tell it which parts of your page are which:

```html
<article data-abb="card"><h3 data-abb="title">A small plank</h3></article>
```

WordPress, Shopify, Squarespace, Next.js and the rest are in [docs/install.md](docs/install.md).

## Docs

| | |
|---|---|
| [Install](docs/install.md) | Steps for about twenty kinds of hosting |
| [Hooks](docs/hooks.md) | Connect ALTs to your page: attributes, selectors, CSS, JavaScript |
| [Settings](docs/settings.md) | Starting look, leaving ALTs out, light and dark, sizes, remembering |
| [State Bird](docs/state-bird.md) | Your site's own look, with every ALT still working |
| [Make your own ALT](docs/your-own-alt.md) | The SDK: a starter, a checker and a Studio |
| [Send us your ALT](docs/submit.md) | How one gets into the DeefALT Loadout |
| [The spec](docs/spec.md) | What AltBB promises, exactly |

## The big pictures

Each ALT can draw one big picture. They're off by default. `data-art="on"` shows them, and `data-art="/pictures/{alt}.svg"` shows yours.

## Keeping your own look

Make your design an ALT, tell AltBB it's your State Bird, and it's the one people land on:

```html
<script src="/altbb/altbb.js" data-state-bird="/looks/our-look.css"></script>
```

There's a whole sample in `demo/state-bird/`.

## Leaving ALTs out

```html
<script src="/altbb/altbb.js" data-exclude="teal, coot"></script>
```

## Browsers

It's made for current Chrome, Edge, Safari and Firefox. In browsers without CSS nesting (roughly, before 2024) the box still works and the looks come out plainer.

## What's in here

`altbb.js` is the box. `palette.js` is the part that works out palettes and dark sides, and `tools/build.mjs` copies it into `altbb.js`. `altbb.css` turns settings into a design for the hooks. `alts/` has the looks, `fonts/` the typefaces they use, `maps/` the hook maps for common themes, `demo/` two sample pages, and `sdk/` the tools for making your own. `tools/build.mjs` rewrites the lists inside `altbb.js` after you add or remove an ALT.

The code and the ALTs are [MIT](LICENSE). The fonts have [their own open licenses](fonts/README.md).
