# AltBB Hooks

An ALT doesn't know what your page looks like. Hooks tell it: this is a card, this is a headline, this is a button. You can do that four ways, and mix them.

## 1. Do nothing {#nothing}

With no hooks, an ALT changes the background, the text color, the fonts and the links, and stays out of the way of anything your CSS already sets. It's a quick look, not the whole outfit.

## 2. Label your HTML {#in-html}

Add `data-abb` to the parts you want dressed. This is the sturdiest way.

```html
<body data-abb="page">
  <header data-abb="mast">
    <a data-abb="brand" href="/">Pocket Lumber</a>
    <nav data-abb="nav"><ul><li><a href="/shelf">Shelf</a></li></ul></nav>
    <alt-bb></alt-bb>
  </header>
  <section data-abb="hero">
    <div>
      <h1 data-abb="headline">Very small planks</h1>
      <p data-abb="lede">For very small plans.</p>
      <a data-abb="button" href="/shelf">See the shelf</a>
    </div>
    <div data-abb="art" aria-hidden="true"></div>
  </section>
</body>
```

One element can have two: `data-abb="button quiet"`.

## 3. Name parts by selector {#by-selector}

Can't touch the HTML? Say which selector is which part. Do it before the script, and parts that show up later get dressed too.

```html
<script>
  window.AltBBHooks = {
    page: "body",
    mast: ".site-header",
    brand: ".site-title",
    card: ".post, .product",
    title: ".post h2",
    button: ["button", ".btn"]
  };
</script>
<script src="/altbb/altbb.js"></script>
```

To leave one element out, give it `data-abb="none"`.

## 4. Use a ready-made map {#maps}

For a few common themes we wrote the selectors down already. Add `data-map` to the script tag.

| Map | Written against |
|---|---|
| `wordpress` | WordPress block themes (Twenty Twenty-Five) |
| `ghost` | Ghost's Source theme |
| `shopify-dawn` | Shopify's Dawn theme, except its header |
| `jekyll` | Jekyll's Minima theme |
| `hugo-papermod` | Hugo's PaperMod theme |

These are a head start, not a finished job. A theme has opinions of its own, and some of them will show through. Use your own `AltBBHooks` next to a map to add to it.

# Every hook {#list}

| Hook | Put it on |
|---|---|
| `page` | `<body>`, or the outermost wrapper |
| `mast` | the header: name, navigation, the box |
| `brand` | your name or logo text |
| `tagline` | the line under your name |
| `nav` | a `<nav>` with a list of links in it |
| `main` | the main part of the page |
| `aside` | a sidebar |
| `foot` | the footer |
| `hero` | the opening block |
| `headline` | the biggest words on the page, once |
| `lede` | the sentence under the headline |
| `art` | an empty box for the ALT's big picture. It stays hidden until you [turn pictures on](settings.md#picture). |
| `section` | each stretch of the page |
| `heading` | a section's title |
| `list` | what holds the cards |
| `card` | one item: a post, a product, a person |
| `title` | a card's title |
| `text` | a card's words |
| `meta` | small print: dates, prices, bylines |
| `tag` | a category label |
| `media` | an image, video or `<figure>` |
| `button` | a button, or a link that acts like one |
| `quiet` | goes with `button`, for the less important one |
| `label` | a form label |
| `field` | an input, select or textarea |
| `prose` | long text, like an article. Plain tags inside it are dressed for you. |
| `quote` | a pulled quote |
| `code` | a block of code |
| `note` | a callout |
| `table` | a table |
| `rule` | a dividing line |

# Use an ALT's settings in your own CSS {#settings-in-css}

Every ALT sets the same list of properties, so your own parts can match without knowing which ALT is on.

```css
.price {
  color: var(--abb-a2, crimson);
  font-family: var(--abb-font-display, inherit);
  border: var(--abb-border, 1px solid #ccc);
}
```

The second value is what you get when no ALT is on. You can also aim at one ALT:

```css
html[data-alt="nightjar"] .price { text-shadow: 0 0 8px currentColor; }
```

Or at one side: `html[data-abb-side="dark"]`. Or at a size, if something needs help when it's big: `html[data-abb-size="150"]`. That attribute is only there when the size isn't 100%. `html[data-abb-state-bird]` is there while your [State Bird](state-bird.md) is on.

| Property | What it is |
|---|---|
| `--abb-bg`, `--abb-surface` | the page and the cards |
| `--abb-ink`, `--abb-muted`, `--abb-line`, `--abb-link` | text, quiet text, borders, links |
| `--abb-primary`, `--abb-on-primary` | buttons, and the text on them |
| `--abb-secondary`, `--abb-on-secondary` | notes and code, and their text |
| `--abb-a1`, `--abb-a2`, `--abb-a3` | three accents. Each has an `--abb-on-` partner that's readable on it. |
| `--abb-font-body`, `-display`, `-label`, `-code` | typefaces |
| `--abb-weight-display`, `--abb-tracking-display`, `--abb-leading-display`, `--abb-case-display` | how big type is set |
| `--abb-weight-label`, `--abb-tracking-label`, `--abb-case-label` | how small labels are set |
| `--abb-size-body`, `-label`, `-headline`, `-heading`, `-title` | type sizes |
| `--abb-leading` | line height for running text |
| `--abb-border`, `--abb-radius`, `--abb-shadow` | edges |
| `--abb-width`, `--abb-measure`, `--abb-gutter`, `--abb-gap`, `--abb-rhythm`, `--abb-card-pad`, `--abb-card-min` | widths and spacing |
| `--abb-size` | the Baluyut Buttons' size, as a number: `0.95`, `1`, `1.2` |

# Use it from JavaScript {#javascript}

`window.AltBB` is there as soon as the script has run.

```js
AltBB.alt;                       // "kingfisher"
AltBB.size;                      // 100
AltBB.side;                      // "light" or "dark"
AltBB.system;                    // true while it follows the visitor's system
AltBB.palette;                   // "" or the name of a swapped palette, like "triad-212"
AltBB.alts;                      // [{ id, name, side, stateBird, css, thumb }, ...]
AltBB.stateBird;                 // the id of your State Bird, or ""

AltBB.set("state-bird");         // back to your own look
AltBB.set("nightjar");           // a promise. It settles once the ALT is loaded and on.
AltBB.resize(120);
AltBB.reset();                   // back to 100%

AltBB.flip();                    // to the other side
AltBB.setSide("system");         // or "light", "dark", or "" for the side each ALT was made on
AltBB.swap();                    // a new palette. AltBB.swap("triad-212") for that one again
AltBB.unswap();                  // back to the ALT's own colors

AltBB.token("a2");               // "#f04e12": read any --abb-* setting
AltBB.hooks({ card: ".tile" });  // add hooks later
AltBB.add("/looks/my-alt.css");  // add one of your own
AltBB.remove("teal");            // take one off the menu

AltBB.on(({ what, alt, name, size, side, system, palette }) => {
  // what is "alt", "side", "palette" or "size"
  if (what !== "size") redrawTheChart(AltBB.token("a1"));
});
```

The same news goes out as an `altbb:change` event on `document`.
