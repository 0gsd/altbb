# Make your own ALT

An ALT is one CSS file and one tiny drawing. If you can change a color in CSS, you can make one. Keep it for your own site, or [send it to us](submit.md) and maybe everybody gets it. If we take it, it gets a bird name, and you pick the bird.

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

## Fonts and pictures {#fonts}

- The [fonts folder](https://github.com/0gsd/altbb/tree/main/fonts) has 24 open-licensed typefaces you can use. Copy the `@font-face` lines from any ALT that uses the one you want, and fix the path if your file lives somewhere else.
- For your own site, use any font you have a license for.
- Pictures are vectors. Put small ones right in the CSS as `url("data:image/svg+xml,...")`.
