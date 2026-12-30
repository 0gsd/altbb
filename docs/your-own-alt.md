# Make your own ALT

An ALT is one CSS file and one tiny drawing. If you can change a color in CSS, you can make one. Keep it for your own site, or [send it to us](submit.md) and maybe everybody gets it. If we take it, it gets a bird name, and you pick the bird.

If it's meant to be your site's main look, make it your [State Bird](state-bird.md).

## The quick way {#studio}

Open the [Studio](https://use.altbb.org/studio). Pick an ALT to start from, change the colors and type, watch it happen on a sample page, and download the two files. Nothing you do there leaves your browser until you decide to submit it.

## By hand {#by-hand}

1. Copy the starter. The file's name and the `id` inside it have to match.

```sh
cp altbb/sdk/starter.css looks/heron.css
cp altbb/sdk/starter.svg looks/heron.svg
```

2. Change the header, and change `starter` to your id everywhere in the file:

```css
/* AltBB ALT
   id: heron
   name: Heron
   by: Your Name
   about: One sentence about it.
   license: MIT
*/
html[data-alt="heron"] {
  --abb-bg: #e8edf0;
  --abb-surface: #ffffff;
  --abb-ink: #1c2830;
  /* ...and as many of the others as you like */
}
```

3. Put it on your site:

```html
<script src="/altbb/altbb.js" data-add="/looks/heron.css" data-default="heron"></script>
```

4. Check it. This needs Node, and nothing else.

```sh
node altbb/sdk/check.mjs --local looks/heron.css
```

To see every part at once, open `altbb/demo/` and run `AltBB.add("/looks/heron.css"); AltBB.set("heron")` in the console.

## What you can change {#what}

Start with the settings, since they do most of the work. The [full list](hooks.md#settings-in-css) is in Hooks. Set the ones you care about and the rest fall back to something plain.

Then, if you want more personality, dress the hooks. Write everything inside your one block:

```css
html[data-alt="heron"] {
  /* settings first */
  --abb-radius: 12px;

  /* then anything you like, hook by hook */
  & [data-abb~="card"] { border-top: 6px solid var(--abb-a1); }
  & [data-abb~="title"]::before { content: "≈ "; color: var(--abb-a1); }
}
```

Two rules of thumb. Dress hooks, not tags, because you don't know whose page it'll be on. And don't move things around so much that a page with twice the text falls apart.

## The thumbnail {#thumbnail}

It's an SVG with `viewBox="0 0 36 24"`, next to the CSS, with the same name. People see it about the size of a fingernail, so two or three shapes are plenty.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 24">
  <path fill="#e8edf0" d="M0 0h36v24H0z"/>
  <path fill="#1c2830" d="M5 6h16v4H5z"/>
  <circle fill="#d9822b" cx="28" cy="15" r="4"/>
</svg>
```

## Its other side {#sides}

Every ALT has a light side and a dark side. You make one, and the other is its altALT. If you do nothing, the box works the other side out from your colors, and it's usually decent. To choose it yourself, press Dark (or Light) in the Studio and change what you like. Or, by hand:

```sh
node altbb/sdk/altalt.mjs looks/heron.css
```

That adds a block to the end of your file, and it draws `heron.alt.svg`, the thumbnail for that side:

```css
html[data-alt="heron"][data-abb-side="dark"] {
  --abb-side: dark;
  --abb-bg: #14191d;
  --abb-ink: #e9eff3;
  /* ...and any color you wrote straight into a rule, turned round */
}
```

Edit it all you want. Running the command again starts that block over, so save your changes first. The line `--abb-side: light;` in your main block says which side you made it on.

Palette swaps need nothing from you. They work best when your rules use the settings (`var(--abb-a1)`) and not colors typed out twice.

## Fonts and pictures {#fonts}

- The [fonts folder](https://github.com/0gsd/altbb/tree/main/fonts) has 24 open-licensed typefaces you can use. Copy the `@font-face` lines from any ALT that uses the one you want, and fix the path if your file lives somewhere else.
- For your own site, use any font you have a license for.
- The big picture in the `art` hook only shows on sites that [turn pictures on](settings.md#picture), so your ALT has to look finished without it.
- Pictures are vectors. Put small ones right in the CSS as `url("data:image/svg+xml,...")`.
