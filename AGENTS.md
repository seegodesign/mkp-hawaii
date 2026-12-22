# Agent guide

## Project and tech stack

ManKind Project Hawaii's public community website, with Git-backed content editing through TinaCMS. Read `README.md` for editor workflows, content provenance, and deployment setup.

- **Runtime and package manager:** Node 24 (`.nvmrc`); `package.json` requires Node >=22.23.4. Use npm and commit dependency changes with `package-lock.json`.
- **Framework:** Astro 7 with native `.astro` components and TypeScript 6. `tsconfig.json` extends Astro's strict preset. The site does not currently use a React/Vue/Svelte integration.
- **Content:** TinaCMS 3, `@tinacms/astro`, and the Tina CLI. Markdown/frontmatter and navigation JSON are queried through Tina's generated GraphQL client, rather than Astro content collections.
- **Styles:** Handwritten CSS in `src/styles/`. Shared CSS variables and the screen-reader-only helper live in `globals.css`; shared typography, focus, button, text-link, and disclosure rules live in `system.css`. `home.css` contains homepage presentation. Page-specific styles include `weekend.css`, `circles.css`, and `custom-page.css`. Tailwind is not used by the site; any Tailwind packages in the lockfile are transitive dependencies of Tina's CLI.
- **Assets:** Locally hosted Lato in `public/fonts/`, images and CMS uploads in `public/uploads/`, custom SVG icon components, vendored Lucide SVGs in `src/assets/icons/lucide/`, and the `@lucide/astro` dependency. Preserve asset licenses and source notes.
- **Hosting:** Cloudflare Workers with `@astrojs/cloudflare` and Wrangler. `astro.config.mjs` configures Node prerendering and compile-time image processing; sessions are disabled. `wrangler.jsonc` defines the Worker entrypoint, `dist/` assets, compatibility flags, and observability.
- **Validation:** `astro check` and focused Node built-in tests. There is no configured lint or formatter script.

Treat `package.json`, `package-lock.json`, and the configuration files as the source of truth for dependency versions and commands.

## Where to work

| Location | Purpose |
| --- | --- |
| `src/pages/` | Five core routes: `/`, `/circles/`, `/weekend/`, `/faq/`, `/contact/`; `/get-involved/` redirects to `/contact/`; page metadata and Tina island wrappers. |
| `src/pages/[...slug].astro` | Prerenders CMS-created custom pages using `getStaticPaths()`. |
| `src/components/` | Page content components plus shared `SiteHeader`, `SiteFooter`, `Hero`, and icons. |
| `src/lib/tina/data.ts` | Typed core-page queries and template checks. |
| `src/lib/tina/custom-pages.ts` | Custom-page queries, paginated route enumeration, and navigation queries. |
| `src/lib/tina/islands.ts` | Registry pairing Tina preview fetchers with content components. |
| `src/pages/tina-island/[name].ts` | On-demand live-preview endpoint using Tina's experimental island API. |
| `tina/config.ts` | Collection registration, media settings, and TinaCloud configuration. |
| `tina/core-pages.ts` | Protected core page schemas, editor routing, and reorderable page section templates. |
| `tina/sections.ts` | Shared block schemas, visual picker previews, and defaults for Custom Pages and Contact. |
| `tina/custom-pages.ts` | Custom-page collection, URL validation, and global navigation schema. |
| `src/components/PageSections.astro` | Shared section renderer for Custom Pages and Contact; typed block components live in `src/components/sections/`. |
| `content/pages/*.md` | Five protected core documents; creation and deletion are disabled in the CMS. |
| `content/custom-pages/*.md` | Editor-created pages composed of text, image/text, FAQ, and call-to-action sections. |
| `content/settings/navigation.json` | Shared desktop/mobile header links and footer links. |
| `content/settings/community-coordinators.json` | Shared island coordinator contacts and optional circle details, used on Contact and Circles. |
| `src/lib/page-paths.ts` | Shared CMS/build slug validation and link validation/sanitization. |
| `scripts/` | Dev server lifecycle, content reload plugin, and focused tests. |

## Development

```sh
nvm use
npm install
npm run dev
```

`npm run dev` starts Astro in background mode with `--host`, then runs Tina's local server in the foreground. Astro normally serves `http://localhost:4321`; use the actual URL printed if that port is busy. The CMS is at `/admin/index.html`. Wait for Tina's ready message before using the editor. Local editing needs no TinaCloud credentials.

Tina uses API port **4002** and datalayer port **9000**. `npm run dev:stop` stops Astro and this checkout's Tina dev process; the stop helper uses `lsof` and `ps`. `npm run build:local` uses the same Tina ports and cannot run alongside development. Do not stop or restart a running dev stack just to validate edits; defer the build until the user explicitly requests a build or shutdown.

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

The npm wrappers are `npm run dev:stop`, `npm run dev:status`, and `npm run dev:logs`. The direct Astro commands only manage Astro; prefer `dev:stop` when shutting down the complete local stack.

Astro handles component/style hot reload. `scripts/content-reload.mjs` watches Markdown and JSON under `content/` and refreshes pages after a short delay for Tina indexing. Use development for live updates; `npm run preview` serves a completed build.

## Content and visual editing conventions

- Keep editor-managed copy in `content/` and uploaded media in `public/uploads/`, with corresponding fields in the Tina schemas. Update schema, content, queries/types, and rendering together when changing the content model.
- Preserve `TinaIsland` wrappers, registry entries, and `data-tina-field={tinaField(...)}` annotations so click-to-edit and live previews keep working. Use `TinaMarkdown` for Tina rich-text fields.
- Tina preview replaces rendered content. For interactive components, follow existing custom-element lifecycle patterns so behavior initializes after preview updates and cleans up listeners/observers when disconnected.
- Tina's live-preview resolver reserves the field name `values`; the homepage uses `valueItems` instead.
- Custom page filenames define stable, single-segment URLs. Keep the reserved routes in `src/lib/page-paths.ts` in sync when adding core routes. Preserve validation in both the CMS and build, and use `safeLink` when rendering CMS-managed links.
- Creating a custom page does not add it to navigation. Update navigation separately; remove links when deleting a page. URL changes require updating inbound links and adding redirects.
- External HTTP(S) links must open in a new tab/window with `target="_blank"` and `rel="noopener noreferrer"`. Use `externalLinkAttributes` from `src/lib/link-attributes.ts` for dynamic URLs; keep internal, fragment, `mailto:`, and `tel:` links in their current context. Pass `MarkdownLink.astro` as the `a` override to `TinaMarkdown` so CMS rich-text links follow the same rule.
- Preserve accessible headings, image alternatives, keyboard controls, focus states, and native FAQ disclosure behavior.
- Some event details and testimonials are placeholders. Do not invent confirmed logistics or approved testimonials; see `README.md` for publication requirements.

## Checks and builds

| Command | Purpose |
| --- | --- |
| `npm run check` | Astro and TypeScript validation. |
| `npm run test:pages` | Custom page slug and CMS link validation tests. |
| `npm run test:sections` | Section fragment IDs, shared block defaults, preview assets, and editor field validation. |
| `npm run test:sections:preview` | Unsaved preview integration tests against the running Astro/Tina stack. |
| `npm run build:local` | Generate Tina assets/client and build against local content without cloud credentials. Stop the dev stack first. |
| `npm run build` | Production TinaCloud build followed by Astro build. |
| `npm run preview` | Preview the completed Astro build. |
| `npm run deploy` | Deploy the built Worker through Wrangler. |

Tina dev/build generates `tina/__generated__/`, including the client and types imported by source files. On a fresh checkout, generate these through the dev or build workflow before expecting `npm run check` to resolve those imports. Do not hand-edit generated code.

Run checks appropriate to the change. For route or link validation changes, run `test:pages`; for content/schema or rendering changes, use `check` and the running dev server. For UI changes, inspect affected routes at desktop and mobile widths and verify Tina editing when relevant. Do not run a full build after routine content, style, image, or component edits. Reserve builds for an explicit user request or build/deployment-specific validation; if the dev stack is running, defer any build that would interrupt it until the user explicitly requests the interruption. Do not repeatedly ask to stop the server during routine editing.

## Deployment and generated files

Public pages are prerendered; the Tina preview endpoint runs on demand in Workers (`prerender = false`). Preserve this split. This project targets **Cloudflare Workers**, not Cloudflare Pages.

Production builds require `PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN`. Set `TINA_BRANCH` to the connected TinaCloud branch; it falls back to CI branch variables, then `main` (see `tina/config.ts` and `.env.example`). Configure Workers **build** variables/secrets as well as the local environment when needed. Keep tokens private and never commit `.env` files.

Use `npm run build` before deployment. **Do not deploy `build:local` output**: its generated client points at the local Tina server. Production content saves need Git-triggered Workers Builds to publish prerendered changes. The deployed origin must be allowed in TinaCloud.

Commit content, uploaded media, schemas, and `tina/tina-lock.json`. Generated/ignored outputs include `tina/__generated__/`, `public/admin/`, `.tina/`, `.astro/`, `.wrangler/`, `dist/`, and `worker-configuration.d.ts`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Preferences

Do not use kickers/eyebrows. Do not use rounded corners.

Keep the development server running during iterative work. Prefer hot reload, `npm run check`, and focused existing tests. Do not stop, restart, or replace the dev stack for routine validation. Full builds are not required after every change; follow the checks-and-builds policy above.

## Design system

Read `README.md` under **Shared design rules** before changing the UI. The implemented foundations are:

- **Tokens:** `src/styles/globals.css` owns the palette, semantic color roles, typography, spacing, layout, and motion tokens. Reuse or extend these shared definitions instead of introducing repeated values in page styles.
- **Shared patterns:** `src/styles/system.css` owns font loading, base styles, keyboard focus, buttons, text links, and FAQ disclosures. `SiteHeader.astro` imports both shared stylesheets. Keep homepage presentation in `home.css` and other page-specific compositions in their respective stylesheets.
- **Typography:** Use locally hosted Lato at weights 400 and 700. Use `--text-body` for regular copy, `--text-lead` for introductions, `--text-caption` for secondary labels, `--text-section` for section headings, and `--text-hero` for page titles. Keep body text at least 16px and secondary text at least 14px at the default browser font size; retain `rem` units so browser font preferences work. Preserve the intentional oversized FAQ title and “Men like us” heading.
- **Spacing and layout:** Use `--space-*` for repeated spacing and `--section-space` for section padding. Use `--layout-wide` for wide content and `--layout-reading` for long answers, with `--layout-gutter` on both sides. The shared gutter is 40px on desktop and 24px at widths of 700px or less. Content layouts generally stack at 700px; retain specialized hero and navigation breakpoints when their content requires them.
- **Color:** Use semantic `--color-*` roles for shared UI. Use `--color-text-emphasis` for gold-colored text; `--gold` is decorative and has insufficient contrast for body text on white. Preserve the navy/yellow identity, readable text on each surface, and visible keyboard focus.
- **Actions:** Use `.button` for primary actions, `.button.button-navy` for secondary actions, and `.text-link` for underlined actions. `.nw-button` and `.nw-text-link` are compatibility aliases, not separate systems. Set `--button-font-size` when a context requires a different label size; keep shared padding and interaction behavior. Use native `disabled` for buttons. `aria-disabled` on an anchor does not prevent navigation; the caller must handle that behavior.
- **Disclosures:** Use native `<details class="disclosure"><summary>Question</summary>…</details>` for FAQs. Shared CSS supplies the plus/minus indicator; do not add a second toggle icon. Preserve keyboard behavior and Tina field annotations on editable questions and answers.
- **Icons:** `Icon.astro` and `WeekendIcon.astro` use `@lucide/astro` with a 24px grid and 2px stroke. Reuse this library and these conventions for new UI icons. Keep decorative icons hidden from assistive technology and give icon-only controls accessible names.
- **Visual treatment:** Use square corners and no kickers/eyebrows. Keep photography, paper seams, and intentional display compositions as page-specific treatments. Use the shared `--seam-depth` token for paper seams and preserve reduced-motion handling for animations and parallax.

Validate UI changes with `npm run check`, relevant existing tests, and the running dev server. Full builds follow the policy above and must not interrupt development without an explicit user request. Review affected routes at desktop and mobile widths, including keyboard focus, open/closed disclosures, and Tina editing where relevant. Report any visual checks that could not be completed. Do not deploy local-build output.
