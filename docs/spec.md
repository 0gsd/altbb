# The AltBB spec

This is what AltBB promises, written down so other people can build on it. The guide is friendlier. This page is for when you need the exact answer.

It describes version 1.3. "Must" means it isn't AltBB without it. "Should" means you'll want a good reason.

## Words {#words}

| Word | What it means |
|---|---|
| ALT | An Alternative Look Template: one CSS file and one thumbnail |
| altALT | The same ALT on its other side, light or dark |
| Baluyut Buttons | `+`, `/` and `−`: bigger, back to 100%, smaller |
| The box | The control a visitor uses, `<alt-bb>` |
| Hook | A `data-abb` label that says what a part of a page is |
| Setting | A `--abb-*` CSS property that every ALT provides |
| DeefALT Loadout | The ALTs that come with AltBB. Each is named after a bird. |
| State Bird | A site's own look. It opens first, and it belongs to that one site. |

## A page {#page}

- The script must load in `<head>` without `defer` or `async`, so nothing is drawn in the wrong look first.
- A page should label its parts with the [hooks on the list](hooks.md#list). A part with no hook keeps whatever the page gave it.
- The `art` hook must go on an empty element. While there's no picture to show, the box changes `art` to `art-off` and hides it.
- Taking AltBB off a page must leave the page working.

The box keeps these up to date on `<html>`:

| Attribute | Value |
|---|---|
| `data-alt` | The id of the ALT that's on. Not there when the site's own unsplit design is on. |
| `data-abb-side` | `light` or `dark` |
| `data-abb-state-bird` | There, and empty, while the State Bird is on |
| `data-abb-palette` | The name of a swapped palette. Only there while one is on. |
| `data-abb-size` | The size in percent. Only there when it isn't 100. |

## An ALT {#alt}

- It must be one CSS file named after its id, with an SVG thumbnail of the same name next to it. The id is lowercase letters, numbers and dashes. `own` and `state-bird` are taken.
- It must open with the `AltBB ALT` header. The header must have `id` and `name`. For the Loadout it also needs `by`, `about` and `license`.
- Every rule must sit under `html[data-alt="its-id"]`, so an ALT that's off changes nothing.
- It must not use `!important`. That would beat the layout of the site wearing it.
- It should dress hooks, not bare tags.
- It should say which side it was made on, with `--abb-side`.
- Its altALT is the block under `html[data-alt="its-id"][data-abb-side="dark"]` (or `light`), at the end of the file. If there isn't one, the box works it out.
- Text must have a contrast of at least 4.5 to 1 on both sides.

What the Loadout asks for on top of that is in [Send us your ALT](submit.md#rules).

## A State Bird {#state-bird}

- A site may have one. It declares it with `data-state-bird` on the script tag: the path of an ALT, or `own` for a design that isn't split into an ALT yet, or the id of an ALT from the Loadout.
- It must be first in the menu, marked as the State Bird.
- It must be what a first visit opens in, unless the site sets `data-default`.
- Excluding ALTs must not remove it.
- It belongs to the site. It isn't part of the Loadout, and it needs no bird name and nobody's approval.
- Sides, palettes, Follow System and sizes must work on it as they do on any ALT. With `own`, palettes don't apply, and its second side is up to the site.
- The site's layout must stay the same in every ALT. Layout goes in the site's own CSS. Color, type and trim go in the State Bird.
- That layout CSS should take every color and typeface from the settings.

[State Bird](state-bird.md) shows how to make one.

## The box {#box}

- **Picking an ALT** puts it on in its own colors. A swapped palette doesn't come along.
- **The ring** swaps the palette and stays on the same side. Text stays readable. The R puts the ALT's own colors back. A palette has a name, like `triad-212`, and the same name gives the same colors every time.
- **The square** goes to the other side. From then on, every ALT the visitor tries opens on the side they chose. Until they choose, each ALT opens on the side it was made on.
- **Follow System** uses the side the visitor's system asks for. It and the square never both rule. Pressing the square while Follow System is on turns it off and goes to the other side. Turning it off by itself stays on the side that's showing.
- **Big pictures** from the Loadout must be off unless the site turns them on with `data-art`, or gives its own. A look the site brought itself keeps its picture.
- **The Baluyut Buttons** resize the whole page. At 100% the middle one shows `/`. At any other size it shows the number, and pressing it goes back to 100%.
- All of it must work from a keyboard and be named for screen readers.

## Remembering and privacy {#privacy}

- The box must not store anything unless the site turns that on.
- It must not send anything anywhere. The only things it loads are AltBB's own files and the ALTs the site gave it.
- When it does remember, it keeps one line: `alt~size~side~palette`.

## Versions {#versions}

A new number in the middle (1.1 to 1.2) adds things and breaks nothing. If something ever has to break, the first number goes up. ALTs made for 1.0 still work.
