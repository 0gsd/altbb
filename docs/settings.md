# Settings

Settings are attributes on the script tag. All of them are optional.

```html
<script src="/altbb/altbb.js"
        data-default="robin"
        data-exclude="teal, coot"
        data-remember="local"></script>
```

## Which ALTs people can pick {#which}

| Setting | What it does |
|---|---|
| `data-default` | The ALT every visit starts with. Without it, that's your State Bird, or `kingfisher` if you don't have one. |
| `data-state-bird` | Your site's own look, by path: `data-state-bird="/looks/our-look.css"`. It goes first in the menu and every visit starts there. [How to make one](state-bird.md). |
| `data-state-bird-name` | What the menu calls it. Without this, `our-look.css` is "Our Look". |
| `data-exclude` | ALTs to leave out: `data-exclude="teal, coot"` |
| `data-alts` | Only these, in this order: `data-alts="robin, woodpecker, shoebill"` |
| `data-add` | ALTs of your own, by path: `data-add="/looks/my-alt.css"` |
| `data-own` | Adds your site's own design to the menu, under the name you give it: `data-own="Our look"`. It becomes the starting look unless `data-default` or a State Bird says something else. |

New ALTs join the DeefALT Loadout now and then, and they show up when you update your copy. If you'd rather approve each one, use `data-alts`, because it never grows on its own.

The [gallery](https://altbb.org/gallery) will write these lines for you: untick what you don't want and copy the result.

## The box {#box}

| Setting | What it does |
|---|---|
| `data-place` | Where the box goes if there's no `<alt-bb>` in your HTML: a selector like `.site-header`, or `corner`, or `none`. It's `corner` unless you say otherwise. |
| `data-map` | A ready-made [hook map](hooks.md#maps) |
| `data-hide` | Color controls to leave out of the menu: `palette`, `side` or `system`. `data-hide="palette, side"` takes out the whole row, because Follow System goes with `side`. |

You can restyle the box itself with `--abb-box-bg`, `--abb-box-ink`, `--abb-box-line`, `--abb-box-border`, `--abb-box-rule`, `--abb-box-radius`, `--abb-box-shadow`, `--abb-box-font`, `--abb-box-hot` and `--abb-box-on-hot`. Or reach in with `alt-bb::part(box)`. The parts are `box`, `pick`, `size`, `now`, `menu` and `tint` (the row of color controls).

## The big picture {#picture}

Every ALT in the Loadout can draw one big picture, like Galah's sunglasses. It goes wherever your page has [the `art` hook](hooks.md#list). It's off unless you ask for it, because it's fun once and then you see it on every site.

| Setting | What it does |
|---|---|
| `data-art="on"` | Shows each ALT's own picture |
| `data-art="/pictures/{alt}.svg"` | Shows yours. `{alt}` turns into the ALT's id, so Galah gets `/pictures/galah.svg` and Robin gets `/pictures/robin.svg`. |

Your pictures can be any kind of image. You don't have to make 22: an ALT without one just goes without. Add `{side}` if you have a light and a dark version, like `/pictures/{alt}-{side}.svg`. The color ring doesn't recolor pictures of yours. Leave `{alt}` out and every ALT gets the same one.

When there's no picture, the hook takes up no room and the words get the whole width. Your [State Bird](state-bird.md) keeps its own picture either way, and so does anything you add with `data-add`.

## Color: palettes, light and dark {#color}

Open the box and there's a row of controls above the looks. They're the same in every ALT.

- **The ring** swaps the ALT's palette for a new one. Light stays light, dark stays dark, and the text stays readable. The **R** in the middle puts the ALT's own colors back. Picking another ALT does too.
- **The black and white square** switches between light and dark. Every ALT was made on one side and has an altALT for the other. Once somebody picks a side, every ALT they try opens on that side.
- **The computer** (it's a phone on phones) follows the visitor's system setting. While it's on, the square rests. Pressing the square still works: it stops following and switches.

| Setting | What it does |
|---|---|
| `data-side` | The side every visit starts on: `light`, `dark` or `system`. Leave it out and each ALT opens on the side it was made on. |
| `data-own-side` | If your own design (`data-own`) has a dark version too, say which side it normally is: `data-own-side="light"`. Then the square works there. Write the other side under `html:not([data-alt])[data-abb-side="dark"]`. |

To recolor an ALT, the box reads that ALT's file again. If you keep AltBB on another domain, that domain has to allow it (CORS), and a strict content policy needs `connect-src` to include it. If it can't read the file, the main colors change and the drawings don't.

## The Baluyut Buttons {#size}

`+` and `−` change the size of everything. While the size isn't 100%, the `/` between them turns into the number. Click the number to go back to 100%.

| Setting | What it does |
|---|---|
| `data-step` | How much one press changes. It's `5` (percent). |
| `data-min`, `data-max` | The limits. They're `70` and `180`. |
| `data-size` | `zoom` scales everything and is the usual choice. `text` changes the root font size, for sites built in `rem`. `off` changes nothing and only sets `--abb-size`, so your own CSS can decide. |

## Remembering {#remember}

Out of the box, AltBB remembers nothing. Every page load starts at the default ALT and 100%. It sets no cookies, and it never sends anything anywhere.

| Setting | What it does |
|---|---|
| `data-remember="session"` | Keeps the choice until the tab closes |
| `data-remember="local"` | Keeps it on that browser |
| `data-remember="cookie"` | Keeps it in a cookie named `altbb`, for a year. Use this if your server wants to know the look too. |
| `data-cookie-domain` | Share the cookie between subdomains: `example.com` |

If your site needs people's consent before storing things, that's yours to handle.

## Links that arrive dressed {#links}

Add `?alt=robin` to any page's address and it opens in that ALT, as long as it's one you offer. `?alt=state-bird` is your own look, whatever it's called. `?side=dark` picks the side, and `?alt=robin&side=dark` does both.
