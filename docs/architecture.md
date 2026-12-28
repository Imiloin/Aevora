# Architecture

## Content System

Single Astro content collection (`blog`) defined in `src/content.config.ts`. Uses glob loader for `**/*.md` files with `deferRender: true`. Rendering during the page build avoids retaining bibliography output in the content store between builds.

Zod validates the following frontmatter fields.

| Field | Type | Required | Purpose |
| --- | --- | --- | --- |
| `title` | `string` | Yes | Names the article in its heading, post cards, and RSS entry. |
| `description` | `string` | Yes | Provides a short summary for post listings, page metadata, and RSS. |
| `pubDate` | `date` | Yes | Sets the publication date. Blog listings show the newest posts first, and series archives show the oldest first. |
| `heroImage` | `image()` | Yes | Supplies the cover image for the article, post cards, and social sharing previews. |
| `updatedDate` | `date` | No | Shows the last revision date beside the publication date. |
| `bibliography` | `string` | No | Points to the BibTeX file used for citations and the reference list. Relative paths resolve from the article's Markdown file. |
| `series` | `string[]` | No | Groups a listed post into one or more named series and links the article to each series archive. |
| `unlisted` | `boolean` (default `false`) | No | Set to `true` to keep the post readable by direct link while excluding it from blog and series listings, RSS, the sitemap, and site search. The page also carries a robots `noindex` directive, as in the [Unlisted Post example](../src/content/blog/examples/unlisted-post.md). |

## Page Routing

| Route | Purpose |
| --- | --- |
| `src/pages/index.astro` | Minimal homepage with a generative canvas cover and navigation index |
| `src/pages/blog/[...slug].astro` | Individual blog posts |
| `src/pages/blog/index.astro` | Blog listing (first page) |
| `src/pages/blog/page/[page].astro` | Paginated blog listing |
| `src/pages/series/[series].astro` | Archive pages by series tag |
| `src/pages/about.astro` | About page |
| `src/pages/search.astro` | Pagefind search page |
| `src/pages/rss.xml.ts` | RSS feed |
| `src/pages/404.astro` | Custom 404 page |

Pagination: first page shows 5 posts, subsequent pages show 6 (configured in `src/configs/blog.json`).

Blog routes list entries in `getStaticPaths()` and call `render(post)` in the page body. During development, opening an article renders only that entry, avoiding compilation of the entire collection on the first article request.

### Homepage

`HomeHero.astro` fills the first screen with the existing CuboidalQuantum canvas. The homepage header is positioned at the top of the document; other pages retain the shared fixed header behavior.

`HomeIndex.astro` provides a second section at least one viewport tall, with Blog, About, and Search links and the shared footer in its dark theme. `HomeBackdrop.astro` displays the selected static decorative background with centered `object-fit: cover` cropping on desktop and mobile.

## Markdown Pipeline

Processing chain configured in `astro.config.mjs` through the `satteri()` processor from `@astrojs/markdown-satteri`. Satteri is Astro v7's default processor; this project explicitly enables math and directive parsing. GFM and smart punctuation use Astro's defaults.

**MDAST plugins** (operate on Markdown nodes):

See [Custom Markdown Plugins](plugins.md) for the purpose and design of the local plugins.

- `src/plugins/bare-text-directives.ts` — restores bare single-colon directives to text before directive handlers run
- `src/plugins/citations.ts` — handles `:cite[key]` and `::nocite[*]` directives, keeps a per-article numbering map, and appends the references heading and bibliography
- `src/plugins/mathjax.ts` — renders inline and display math to SVG with MathJax 4
- `satteri-emoji` — GitHub emoji shortcodes

**HAST plugins** (operate on HTML nodes):

- `satteri-callouts` — GitHub-style alert blocks, with the theme stylesheet imported through `prose.css` and border-box sizing to keep padding within the article width
- `astro-expressive-code` injects its Satteri code-block renderer
- Astro collects images and headings for asset processing and the table of contents

**Bibliography formatting:**

`src/utils/bibliography.ts` loads BibTeX through Citation.js and formats entries with `src/csl/biblatex-numeric.csl`. The citation plugin creates matching numbered links and a `References` heading before Astro collects headings. See the [citation plugin](plugins.md#citations) for numbering, style, and bibliography updates.

**Code blocks:**

- `astro-expressive-code` with `github-light` theme, configured in `ec.config.mjs`
- Optional line numbers via `@expressive-code/plugin-line-numbers`
- Code blocks use a soft gray background and plain filename captions. Terminal frames show a small icon and a custom title or `Terminal` by default. Caption layout and copy-button positioning are defined in `src/styles/prose.css`.

## Styling

- **Tailwind CSS v4** — via `@tailwindcss/vite` plugin, configured in `src/styles/tailwind.css`
  - Preflight (base reset) is intentionally excluded to avoid conflicts with existing `global.css`
  - Standardized breakpoints: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1400px
  - Use `max-sm:`, `max-md:`, `max-lg:`, `max-xl:`, `max-2xl:` variants — no arbitrary breakpoints
  - Use canonical classes:
    - Spacing: `p-4` (16px), `m-6` (24px), etc. — no arbitrary values like `p-[18px]`
    - Vars: `text-(--text-secondary)` — no arbitrary values like `text-[var(--text-secondary)]`
    - Sizes: `m-[0.5rem_0_1.5rem_0]` — no arbitrary values like `[margin:0.5rem_0_1.5rem_0]`
    - etc.
  - Font tokens mapped to existing design tokens (`--font-sans`, `--font-mono`)
  - Scoped `<style>` blocks in Astro components need `@reference` to access Tailwind theme variables
- Color system: Radix Colors and semantic CSS custom properties defined in `src/styles/color.css`
- Fonts: Uncut Sans (body), Cascadia Mono (inline code at `0.875em`, weight `375`), Cascadia Code (code blocks at `0.8rem`), HarmonyOS Sans (CJK fallback). Inline code inherits the surrounding weight in headings, bold text, and table headers.
- Font loading: `BaseHead.astro` preloads Uncut Sans Regular across the site. `BlogPost.astro` adds a Semibold preload for article titles through the head slot. Other font variants load when used through the existing `@font-face` declarations.
- Blog content typography: `src/styles/prose.css` — scoped under `.prose` to prevent leaking into UI components (headings, links, paragraphs, images, tables, code, blockquotes, etc.).
- Figure captions are numbered automatically; Expressive Code frame captions are excluded from the figure counter. See `src/content/blog/examples/markdown-extensions.md` for source and rendered examples of the article extensions.
- All styles are plain CSS (no SCSS preprocessor)
- Print stylesheet: `src/styles/print.css`

### Colors

`src/styles/color.css` imports the color scales from `@radix-ui/colors`. Radix supplies the color values, including Display P3 variants on supported displays.

`color.css` defines shared UI roles, coordinated states, color mixtures, and third-party theme hooks. Components can use Radix scales directly for simple local choices. Use local CSS variables for component-specific effects, and add global semantic variables when uses need coordinated changes.

Code syntax highlighting uses the `github-light` theme. Image assets and the CuboidalQuantum illustration retain their own colors.

## Icons

Two separate icon directories serve different purposes:

- `src/icons/` — raw SVG files imported as image assets (e.g., `logo-badge.svg`, `logo-text.svg`)
- `src/components/icons/` — Astro components wrapping inline SVGs, accepting `class?` and `size?` props

## Path Aliases

Directory aliases are defined in `tsconfig.json` and resolved by Astro. `vite.config.js` also defines `@` for `src/`.

| Alias | Maps to |
| --- | --- |
| `@components/*` | `src/components/` |
| `@configs/*` | `src/configs/` |
| `@icons/*` | `src/icons/` |
| `@layouts/*` | `src/layouts/` |
| `@plugins/*` | `src/plugins/` |
| `@styles/*` | `src/styles/` |
| `@scripts/*` | `src/scripts/` |
| `@utils/*` | `src/utils/` |

## Key Config Files

| File | Purpose |
| --- | --- |
| `astro.config.mjs` | Site URL, integrations, Satteri features and plugins |
| `ec.config.mjs` | Expressive Code theme and styling |
| `vite.config.js` | Tailwind plugin, path aliases |
| `src/configs/site.json` | Site title and description |
| `src/configs/blog.json` | Pagination, layout, hero image, TOC settings |
| `src/configs/about.json` | Author info for about page |
| `src/configs/home.json` | Homepage generative canvas configuration |
| `src/configs/index.ts` | Typed barrel re-export for all configs |
| `pagefind.yml` | Search indexing configuration |
| `netlify.toml` | Netlify build and deploy settings |
| `.prettierrc.mjs` | Code formatting rules |
| `.markdownlint.json` | Selected Markdown rules and warning levels |
| `.markdownlint-cli2.jsonc` | Markdown file exclusions shared by the CLI and VS Code |
