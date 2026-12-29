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
| `data-default` | The ALT every visit starts with. It's `kingfisher` unless you say otherwise. |
| `data-exclude` | ALTs to leave out: `data-exclude="teal, coot"` |
| `data-alts` | Only these, in this order: `data-alts="robin, woodpecker, shoebill"` |
| `data-add` | ALTs of your own, by path: `data-add="/looks/my-alt.css"` |
| `data-own` | Adds your site's own design to the menu, under the name you give it: `data-own="Our look"`. It becomes the starting look unless `data-default` says something else. |

New ALTs join the DeefALT Loadout now and then, and they show up when you update your copy. If you'd rather approve each one, use `data-alts`, because it never grows on its own.

The [gallery](https://altbb.org/gallery) will write these lines for you: untick what you don't want and copy the result.

## The box {#box}

| Setting | What it does |
|---|---|
| `data-place` | Where the box goes if there's no `<alt-bb>` in your HTML: a selector like `.site-header`, or `corner`, or `none`. It's `corner` unless you say otherwise. |
| `data-map` | A ready-made [hook map](hooks.md#maps) |

You can restyle the box itself with `--abb-box-bg`, `--abb-box-ink`, `--abb-box-line`, `--abb-box-border`, `--abb-box-rule`, `--abb-box-radius`, `--abb-box-shadow`, `--abb-box-font`, `--abb-box-hot` and `--abb-box-on-hot`. Or reach in with `alt-bb::part(box)`. The parts are `box`, `pick`, `size`, `now` and `menu`.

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

Add `?alt=robin` to any page's address and it opens in that ALT, as long as it's one you offer.
