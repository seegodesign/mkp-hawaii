# Agent guide

## Project and tech stack

ManKind Project Hawaii's public community website, with Git-backed content editing through TinaCMS. Read `README.md` for editor workflows, content provenance, and deployment setup.

- **Runtime and package manager:** Node 24 (`.nvmrc`); `package.json` requires Node >=22.23.4. Use npm and commit dependency changes with `package-lock.json`.
- **Framework:** Astro 7 with native `.astro` components and TypeScript 6. `tsconfig.json` extends Astro's strict preset. The site does not currently use a React/Vue/Svelte integration.
- **Content:** TinaCMS 3, `@tinacms/astro`, and the Tina CLI. Markdown/frontmatter and navigation JSON are queried through Tina's generated GraphQL client, rather than Astro content collections.
- **Styles:** Handwritten CSS in `src/styles/`. Shared CSS variables and the screen-reader-only helper live in `globals.css`; shared typography, layout, header, and button rules also live in `home.css`. Page-specific styles include `weekend.css`, `circles.css`, and `custom-page.css`. Tailwind is not used by the site; any Tailwind packages in the lockfile are transitive dependencies of Tina's CLI.
- **Assets:** Locally hosted Inter in `public/fonts/`, images and CMS uploads in `public/uploads/`, custom SVG icon components, vendored Lucide SVGs in `src/assets/icons/lucide/`, and the `@lucide/astro` dependency. Preserve asset licenses and source notes.
- **Hosting:** Cloudflare Workers with `@astrojs/cloudflare` and Wrangler. `astro.config.mjs` configures Node prerendering and compile-time image processing; sessions are disabled. `wrangler.jsonc` defines the Worker entrypoint, `dist/` assets, compatibility flags, and observability.
- **Validation:** `astro check` and focused Node built-in tests. There is no configured lint or formatter script.

Treat `package.json`, `package-lock.json`, and the configuration files as the source of truth for dependency versions and commands.

## Where to work

| Location | Purpose |
| --- | --- |
| `src/pages/` | Six core routes: `/`, `/circles/`, `/weekend/`, `/faq/`, `/contact/`, `/get-involved/`; page metadata and Tina island wrappers. |
| `src/pages/[...slug].astro` | Prerenders CMS-created custom pages using `getStaticPaths()`. |
| `src/components/` | Page content components plus shared `SiteHeader`, `SiteFooter`, `Hero`, and icons. |
| `src/lib/tina/data.ts` | Typed core-page queries and template checks. |
| `src/lib/tina/custom-pages.ts` | Custom-page queries, paginated route enumeration, and navigation queries. |
| `src/lib/tina/islands.ts` | Registry pairing Tina preview fetchers with content components. |
| `src/pages/tina-island/[name].ts` | On-demand live-preview endpoint using Tina's experimental island API. |
| `tina/config.ts` | Core page schemas, editor routing, media settings, and TinaCloud configuration. |
| `tina/custom-pages.ts` | Custom-page section schemas and global navigation schema. |
| `content/pages/*.md` | Six protected core documents; creation and deletion are disabled in the CMS. |
| `content/custom-pages/*.md` | Editor-created pages composed of text, image/text, FAQ, and call-to-action sections. |
| `content/settings/navigation.json` | Shared desktop/mobile header links and footer links. |
| `src/lib/page-paths.ts` | Shared CMS/build slug validation and link validation/sanitization. |
| `scripts/` | Dev server lifecycle, content reload plugin, and focused tests. |

## Development

```sh
nvm use
npm install
npm run dev
```

`npm run dev` starts Astro in background mode with `--host`, then runs Tina's local server in the foreground. Astro normally serves `http://localhost:4321`; use the actual URL printed if that port is busy. The CMS is at `/admin/index.html`. Wait for Tina's ready message before using the editor. Local editing needs no TinaCloud credentials.

Tina uses API port **4002** and datalayer port **9000**. `npm run dev:stop` stops Astro and this checkout's Tina dev process; the stop helper uses `lsof` and `ps`. Stop development before `npm run build:local`, which uses the same Tina ports.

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
- Preserve accessible headings, image alternatives, keyboard controls, focus states, and native FAQ disclosure behavior.
- Some event details and testimonials are placeholders. Do not invent confirmed logistics or approved testimonials; see `README.md` for publication requirements.

## Checks and builds

| Command | Purpose |
| --- | --- |
| `npm run check` | Astro and TypeScript validation. |
| `npm run test:pages` | Custom page slug and CMS link validation tests. |
| `npm run build:local` | Generate Tina assets/client and build against local content without cloud credentials. Stop the dev stack first. |
| `npm run build` | Production TinaCloud build followed by Astro build. |
| `npm run preview` | Preview the completed Astro build. |
| `npm run deploy` | Deploy the built Worker through Wrangler. |

Tina dev/build generates `tina/__generated__/`, including the client and types imported by source files. On a fresh checkout, generate these through the dev or build workflow before expecting `npm run check` to resolve those imports. Do not hand-edit generated code.

Run checks appropriate to the change. For route or link validation changes, run `test:pages`; for content/schema or rendering changes, also validate with `check` and `build:local`. For UI changes, inspect affected routes at desktop and mobile widths and verify Tina editing when relevant.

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

## Design system

**TBD.** The design system has not been formalized yet. Existing styles and components are implementation references, not a finalized design-system specification. Follow the preferences above until the system is defined.
