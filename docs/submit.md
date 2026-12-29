# Send us your ALT

The ALTs that come with AltBB are called the DeefALT Loadout. Everybody who installs AltBB gets them. If you made one that you think belongs there, we'd like to see it.

If we take yours, it gets a bird name, and you pick the bird.

## Two ways {#how}

- [The form](https://altbb.org/submit). Paste your CSS and your thumbnail, or press Submit in the Studio. No account.
- A pull request to [0gsd/altbb](https://github.com/0gsd/altbb). Add `alts/your-id.css` and `alts/your-id.svg`, run `node sdk/altalt.mjs alts/your-id.css` if it has no other side yet, then `node tools/build.mjs`, and open it.

A person looks at every one. Nothing joins the Loadout by itself. We might say no to something good because we already have three like it, and we might ask you to change something.

## What it needs {#rules}

The form checks most of this for you.

- Text, CSS and vectors only. No photos or other raster images.
- Everything in the one CSS file (60 KB at most) and one SVG thumbnail (8 KB at most). It can't load anything from another site.
- Fonts come from the `fonts/` folder, or from what people already have. If yours needs a font that isn't there, tell us which. It has to have an open license.
- Text you can read: a contrast of at least 4.5 to 1.
- Two sides, light and dark. If yours only has one, we work out the other and check it. [Making your own](your-own-alt.md#sides) is better.
- An id nobody has taken. It's a working title, because the [bird name](#bird-name) replaces it.
- It's yours to give away. ALTs in the Loadout are MIT licensed, so anybody can use and change them, including for money. You keep the credit on the "by" line.
- Don't copy a company's branding closely enough that somebody would think it's theirs.

## If we take it, it gets a bird name {#bird-name}

Every ALT in the Loadout is named after a bird. Yours will be too, and it's your call which one.

1. We come up with three birds that suit it.
2. We email you a private link with the three on it, so leave your email on the form. On a pull request, we'll put the three in a comment.
3. You have 7 days to pick one. Then you have 24 hours to come back and change your mind, and each change gets you another 24. After that the link stops working and the name sticks.

If the 7 days get away from you, write us and we'll send it again. If we don't hear from you, or you didn't leave an email, we'll pick one so your ALT isn't stuck. Already named yours after a bird? If we can, we'll make that one of the three.

The bird replaces the id and the name in your file. The "by" line stays yours.
