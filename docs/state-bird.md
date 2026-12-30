# State Bird: your site's own look

A State Bird is the look that belongs to your site. It opens first, it sits at the top of the menu, and every other ALT still works. People can try on Galah for a while and then come home.

You don't have to send it to us, and it doesn't need a bird name. It's yours.

Here's [a made-up lumber shop that has one](https://altbb.org/altbb/demo/state-bird/). Open its box and try a few looks. The rail on the left and the stack of boards stay where they are.

## Two files {#two-files}

The trick is to split your design in half.

| File | What goes in it | When it's on |
|---|---|---|
| Your layout | Where things go: columns, widths, order, what sticks | Always |
| Your State Bird | What things look like: colors, type, borders, art | When it's picked, which is most of the time |

The layout is ordinary CSS that you link the ordinary way. The State Bird is an ALT, made just like [any other ALT](your-own-alt.md), and you hand it to the box:

```html
<html lang="en" id="shop">
<head>
  <link rel="stylesheet" href="/looks/layout.css">
  <script src="/altbb/altbb.js" data-state-bird="/looks/pocket-lumber.css"></script>
</head>
```

That one attribute is the whole declaration. Everything the box does works on a State Bird: light and dark, Follow System, the color ring and its R, and the Baluyut Buttons.

## Make the look {#look}

Use the [Studio](https://use.altbb.org/studio) and tick **This is my site's State Bird**, or copy the starter and do it by hand. Put the CSS and its thumbnail side by side. The file's name is its id, so `pocket-lumber.css` starts with `html[data-alt="pocket-lumber"]`.

Give it [a second side](your-own-alt.md#sides) too, or the box works one out for you:

```sh
node altbb/sdk/altalt.mjs looks/pocket-lumber.css
```

Then check it. A State Bird can use your own fonts and pictures, so this is easier on you than the rules for the Loadout.

```sh
node altbb/sdk/check.mjs --state-bird looks/pocket-lumber.css
```

## Make the layout {#layout}

Label your HTML with [hooks](hooks.md) first. Then write the layout so that it holds still while the clothes change. Four habits do it.

**Start every rule from an id.** Put one on `<html>` and begin with it. An id outranks anything an ALT says, so your columns win without `!important`.

```css
#shop .shelf { display: flex; flex-direction: column; }
```

**Leave colors and typefaces to the settings.** If you need one in the layout, use `var(--abb-ink)` or `var(--abb-font-label)`. A color typed out here is a color no ALT can change.

**Say everything you count on.** Some ALTs center a header or give it a margin. If your rail needs `display: flex` and `margin: 0`, write both down.

**Arrange the inside of a card, not the card.** Many ALTs draw on the card itself: a title bar, a knitted edge, a torn corner. They need its padding for that. Put a plain element inside and lay that out.

```html
<article data-abb="card">
  <div class="plank">
    <p data-abb="tag">Oak</p>
    <h3 data-abb="title">A Beam, Sort Of</h3>
  </div>
</article>
```

```css
#shop .plank { display: grid; grid-template-columns: 5rem 1fr; }
```

There's a check for the layout. It finds colors and typefaces that ALTs can't change, and points out rules an ALT might beat.

```sh
node altbb/sdk/check.mjs --layout looks/layout.css
```

No check replaces looking. Open your page with `?alt=teal`, `?alt=crossbill` and `?alt=robin` on the end. Those three are the hardest on a layout.

## Already have a design? {#existing}

If your site's look is mixed into its own CSS and you don't want to split it yet, make the design you have the State Bird:

```html
<script src="/altbb/altbb.js" data-state-bird="own" data-own="Our look"></script>
```

When it's on, AltBB leaves the page alone. That's the quick version. The color ring can't recolor it, and the dark side is up to you ([data-own-side](settings.md#color)). You'll also need to keep your old colors from showing through the other ALTs. Splitting it in two gets you all of that.

You can also name an ALT from the Loadout, like `data-state-bird="robin"`, if one of ours is already the right look for you.

## Good to know {#details}

- `data-exclude` and `data-alts` never remove the State Bird. You can offer it with two other ALTs, or all of them.
- If your State Bird has a picture in the `art` hook, it always shows. The other ALTs show theirs only if you [turn pictures on](settings.md#picture). When a picture is off, `data-abb="art"` reads `art-off`, so a layout can use `:has(> [data-abb~="art"])` to make room only when there's something to see.
- `data-default` still wins if you set it. Leave it off and visits start on the State Bird.
- A visitor who picked something else keeps it, if you use [data-remember](settings.md#remember).
- `?alt=state-bird` opens any site in its State Bird, whatever that one is called.
- `html[data-abb-state-bird]` matches while it's on, for the odd thing that should only happen at home.
- In JavaScript, `AltBB.stateBird` is its id, and `AltBB.set("state-bird")` goes back to it.
