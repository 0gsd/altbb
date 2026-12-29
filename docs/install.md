# Put AltBB on your site

Two steps for almost everybody: put the AltBB folder on your server, then add one line to your pages. It's plain JavaScript and CSS. There's nothing to compile, no account, and no server of ours involved.

If you control the files on your site, use your own copy of the folder. If your site builder won't let you upload a folder (Squarespace, Wix and friends), you make a free copy on GitHub and point at that. Either way the copy is yours.

## Any server or plain HTML site {#html}

1. Clone the repo into the folder your site is served from.

```sh
cd /var/www/example.com
git clone --depth 1 https://github.com/0gsd/altbb.git
```

2. Add this inside `<head>` on every page. Don't add `defer` or `async`, or your visitors will see your page change clothes.

```html
<script src="/altbb/altbb.js"></script>
```

3. Put the box where you want it. Leave this out and it sits in the bottom right corner.

```html
<alt-bb></alt-bb>
```

4. To get newer ALTs later, run `git -C altbb pull`.

If your server shows hidden files, block `/altbb/.git`. Nothing in there is secret, it's just clutter.

## cPanel, FTP or shared hosting {#cpanel}

1. Download the [zip from GitHub](https://github.com/0gsd/altbb/archive/refs/heads/main.zip) and unzip it. Rename the folder from `altbb-main` to `altbb`.
2. Upload the whole folder into `public_html` (or whatever your host calls the folder your site lives in). Keep the folders inside it as they are.
3. Add this inside `<head>` on every page:

```html
<script src="/altbb/altbb.js"></script>
```

4. Put the box where you want it:

```html
<alt-bb></alt-bb>
```

## GitHub Pages {#github-pages}

1. Copy the folder into your site's repo and commit it.

```sh
git clone --depth 1 https://github.com/0gsd/altbb.git && rm -rf altbb/.git
git add altbb && git commit -m "Add AltBB"
```

2. Add this inside `<head>`. If your site lives at `name.github.io/project/`, the path starts with the project's name.

```html
<script src="/altbb/altbb.js"></script>
<!-- or, for a project site: <script src="/project/altbb/altbb.js"></script> -->
```

3. Add `<alt-bb></alt-bb>` where the box should go.

## Netlify, Vercel, Cloudflare Pages {#static-hosts}

1. Put the folder where your static files live. That's usually `public/` or `static/`, or the top of the repo if there's no build step.

```sh
git clone --depth 1 https://github.com/0gsd/altbb.git public/altbb && rm -rf public/altbb/.git
```

2. Add this inside `<head>` in your main template:

```html
<script src="/altbb/altbb.js"></script>
```

3. Add `<alt-bb></alt-bb>` where the box should go, commit, and deploy the way you always do.

## WordPress, on your own hosting {#wordpress}

1. Get the folder into `wp-content/` so it ends up at `wp-content/altbb/`. Use git, FTP, or your host's file manager. Keep it out of your theme's folder, so a theme update can't delete it.
2. Add this to a small plugin, a code snippets plugin, or your child theme's `functions.php`:

```php
add_action( 'wp_head', function () {
	printf(
		'<script src="%s" data-map="wordpress"></script>',
		esc_url( content_url( 'altbb/altbb.js' ) )
	);
}, 1 );
```

3. Add a Custom HTML block containing `<alt-bb></alt-bb>` to your header template, or skip this and use the corner.

`data-map="wordpress"` hooks up the standard blocks. It was written against the Twenty Twenty-Five theme. Other themes will need some tuning: see [Hooks](hooks.md).

Caching and optimizing plugins like to delay scripts. If the page flashes, tell yours to leave `altbb.js` alone.

## WordPress.com {#wordpress-com}

You need a paid plan to add code to the header ([their instructions](https://wordpress.com/support/adding-code-to-headers/)).

1. Make [your own copy on GitHub](#own-copy).
2. Install the WPCode plugin, open Code Snippets, then Header & Footer, and paste this into the Header box:

```html
<script src="https://YOUR-NAME.github.io/altbb/altbb.js" data-map="wordpress"></script>
```

## Ghost {#ghost}

1. If you run Ghost yourself, put the folder in your theme's `assets/` folder and use `/assets/altbb/altbb.js` below. On Ghost(Pro), make [your own copy on GitHub](#own-copy).
2. In Ghost Admin open Settings, then Code injection, and paste this into Site Header:

```html
<script src="https://YOUR-NAME.github.io/altbb/altbb.js" data-map="ghost"></script>
```

The map was written against Ghost's Source theme. Treat it as a head start on any other theme.

## Shopify {#shopify}

Shopify's `assets` folder doesn't allow folders inside it, and AltBB is made of folders. So the files live in your own copy on GitHub.

1. Make [your own copy on GitHub](#own-copy).
2. In Online Store, then Themes, duplicate your theme so you have a spare. Then choose Edit code and open `layout/theme.liquid`.
3. Add this right after `<head>`:

```html
<script src="https://YOUR-NAME.github.io/altbb/altbb.js" data-map="shopify-dawn" data-own="Our look"></script>
```

`data-own` keeps your own design as the starting look, which is probably what you want in a store. The map covers Dawn's product cards, headings and buttons, and leaves its header alone.

## Squarespace {#squarespace}

Code Injection comes with some plans and not others. If you can't find it in your settings, that's why.

1. Make [your own copy on GitHub](#own-copy).
2. Find Code Injection (search for it in your site's settings) and paste this into Header:

```html
<script src="https://YOUR-NAME.github.io/altbb/altbb.js" data-own="Our look"></script>
```

There's no ready-made map for Squarespace, so you'll need to [name your page's parts by selector](hooks.md#by-selector). Without that you still get the box, the sizes, and quiet changes to color and type.

## Wix {#wix}

Wix wants your site published with its own domain connected before it takes custom code ([their instructions](https://support.wix.com/en/article/embedding-custom-code-on-your-site)).

1. Make [your own copy on GitHub](#own-copy).
2. In your dashboard open Settings, then Custom Code, then Add Custom Code. Paste this, choose All pages, and place it in Head:

```html
<script src="https://YOUR-NAME.github.io/altbb/altbb.js" data-own="Our look"></script>
```

Honest warning: Wix positions things very tightly, and its class names aren't meant for people. Changing the size works better there than changing the look.

## Webflow {#webflow}

Custom code needs a paid Site plan or a paid Workspace.

1. Make [your own copy on GitHub](#own-copy).
2. In Site settings open Custom code and paste this into Head code, then publish:

```html
<script src="https://YOUR-NAME.github.io/altbb/altbb.js"></script>
```

3. In the Designer, add hooks as custom attributes: pick an element, open its settings, and add an attribute named `data-abb` with a value like `card`. Webflow is one of the nicest places to do this.

## Framer {#framer}

1. Make [your own copy on GitHub](#own-copy).
2. Open Site Settings, then the custom code section, and paste this at the start of `<head>`. You may need a paid plan for it.

```html
<script src="https://YOUR-NAME.github.io/altbb/altbb.js" data-own="Our look"></script>
```

## Jekyll {#jekyll}

1. Clone into the top of your site's folder and remove the inner git folder.

```sh
git clone --depth 1 https://github.com/0gsd/altbb.git && rm -rf altbb/.git
```

2. Jekyll copies the folder as it is. To keep the readme files out, add this to `_config.yml`:

```yaml
exclude: [altbb/docs, altbb/README.md, altbb/tools]
```

3. Add this inside `<head>` in your layout. With the Minima theme, that's `_includes/head.html`.

```liquid
<script src="{{ '/altbb/altbb.js' | relative_url }}" data-map="jekyll"></script>
```

If you already have an `exclude` list, add to it. The map is for Minima.

## Hugo {#hugo}

1. Clone into `static/`.

```sh
git clone --depth 1 https://github.com/0gsd/altbb.git static/altbb && rm -rf static/altbb/.git
```

2. Add this to your head template. With PaperMod, that's `layouts/partials/extend_head.html`.

```go-html-template
<script src="{{ "altbb/altbb.js" | relURL }}" data-map="hugo-papermod"></script>
```

Drop `data-map` if you use a different theme.

## Eleventy {#eleventy}

1. Clone into your project and remove the inner git folder.

```sh
git clone --depth 1 https://github.com/0gsd/altbb.git && rm -rf altbb/.git
```

2. Tell Eleventy to copy it and not to read it, in `eleventy.config.js`:

```js
eleventyConfig.addPassthroughCopy("altbb");
eleventyConfig.ignores.add("altbb/**");
```

3. Add this inside `<head>` in your base layout:

```html
<script src="/altbb/altbb.js"></script>
```

## Astro {#astro}

1. Clone into `public/`.

```sh
git clone --depth 1 https://github.com/0gsd/altbb.git public/altbb && rm -rf public/altbb/.git
```

2. Add this inside `<head>` in your layout. `is:inline` tells Astro to leave it alone.

```astro
<script is:inline src="/altbb/altbb.js"></script>
```

3. If you use view transitions, put this after it, so the look survives moving between pages:

```astro
<script is:inline>
  document.addEventListener("astro:before-swap", (e) => {
    for (const a of ["data-alt", "data-abb-size", "style"]) {
      const v = document.documentElement.getAttribute(a);
      if (v !== null) e.newDocument.documentElement.setAttribute(a, v);
    }
    document.head.querySelectorAll('link[href*="/altbb/"]').forEach((l) => e.newDocument.head.append(l.cloneNode()));
  });
</script>
```

## Next.js {#nextjs}

1. Clone into `public/`.

```sh
git clone --depth 1 https://github.com/0gsd/altbb.git public/altbb && rm -rf public/altbb/.git
```

2. In the App Router, load it in `app/layout.tsx`. `suppressHydrationWarning` is there because AltBB writes the current look on `<html>` before React wakes up.

```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/altbb/altbb.js" data-place="none" />
      </head>
      <body data-abb="page">{children}</body>
    </html>
  );
}
```

3. Put `<alt-bb />` in your header. For TypeScript, add this once, in a file like `altbb.d.ts`:

```ts
import "react";
declare module "react" {
  namespace JSX { interface IntrinsicElements { "alt-bb": React.HTMLAttributes<HTMLElement>; } }
}
```

Write hooks as `data-abb` attributes in your JSX. Naming them by selector also writes attributes, and React may complain or overwrite them.

## React, Vue or Svelte with Vite {#vite}

1. Clone into `public/`.

```sh
git clone --depth 1 https://github.com/0gsd/altbb.git public/altbb && rm -rf public/altbb/.git
```

2. Add this inside `<head>` in `index.html`:

```html
<script src="/altbb/altbb.js" data-place="none"></script>
```

3. Use `<alt-bb></alt-bb>` in any component. Vue asks you to say it's a custom element, in `vite.config.js`:

```js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === "alt-bb" } } })
```

## Drupal {#drupal}

1. Put the folder in `web/libraries/altbb`.
2. In your theme's `THEME.libraries.yml`:

```yaml
altbb:
  header: true
  js:
    /libraries/altbb/altbb.js: { preprocess: false }
```

3. In `THEME.info.yml`, add the library, then clear the cache:

```yaml
libraries:
  - THEME/altbb
```

Drupal's libraries can carry `attributes: { data-exclude: "teal" }` next to `preprocess`, which is where your settings go.

## Something else {#other}

If you can add a line of HTML to your pages' `<head>`, you can use AltBB.

- If you can upload a folder, follow [Any server or plain HTML site](#html).
- If you can't, make [your own copy on GitHub](#own-copy) and use its address.
- If you can't add scripts at all, you're out of luck here, and we're sorry. Your site builder may have a paid plan that allows it.

# Your own copy on GitHub {#own-copy}

This is for site builders that don't take folders. It's free, and it's yours: we can't change it or turn it off.

1. Sign in to GitHub, open [0gsd/altbb](https://github.com/0gsd/altbb), and press Fork. Keep the name `altbb`.
2. In your fork, open Settings, then Pages. Under Branch choose `main` and `/ (root)`, then Save.
3. Give it a minute. Your copy is now at `https://YOUR-NAME.github.io/altbb/altbb.js`. Open that in a browser. If you see code, it worked.
4. When you want newer ALTs, press Sync fork.

Please use your own copy, and not the one on our site. Ours is there for our own pages and we may move it.

# If something's off {#trouble}

| What you see | What it usually is |
|---|---|
| The page flashes before the look arrives | The script has `defer` or `async`, sits outside `<head>`, or an optimizing plugin moved it. |
| The box works but the page barely changes | It has no hooks yet. See [Hooks](hooks.md). |
| Colors change but the fonts don't | The files are on another domain that doesn't allow font sharing. GitHub Pages does. On your own server, send `Access-Control-Allow-Origin: *` for `.woff2` files. |
| Nothing at all | Open the browser's console. A strict content security policy needs `script-src`, `style-src`, `img-src` and `font-src` to allow wherever the folder is. The box doesn't use inline scripts. |
| Some parts refuse to change | Your own CSS is more specific, or uses `!important`. Add the hook to that part, or loosen your rule. |
