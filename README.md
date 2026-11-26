# MKP Hawaii

Astro with TinaCMS. All four pages live in `content/pages/*.md` under one **Pages** collection. Home, Circles, Weekend, and FAQ each have their own template and editing fields in `tina/config.ts`. The collection links each document to its existing page for visual editing; creating and deleting pages remain disabled because the site uses fixed routes.

## Local editing

Use Node 24 LTS (or Node 22.23.4+) and npm. With nvm installed, `nvm use` selects the project's Node version:

```sh
npm install
npm run dev
```

Open http://localhost:4321/admin/index.html to edit **Pages → Home** (use the port Astro prints if 4321 is busy). The homepage title, heading, hero copy and image, weekend copy and image, upcoming events (date, time, location, description, and contact), text testimonials, and video testimonial links and preview images are editable. Local editing needs no TinaCloud account; saves update the Markdown file on disk. Uploaded media goes into `public/uploads/`.

The homepage uses clearly marked placeholder event details and sample testimonials until confirmed content is available. Circles opens `/circles/`, Weekend and the homepage training button open `/weekend/`, and Get Involved links to the existing Hawaii contact page. Both pages use unconfirmed event placeholders.

The hero photograph is the provided project asset. The logo comes from [ManKind Project USA](https://mkpusa.org/wp-content/uploads/2017/12/MKPUSA_logo_hor.png), the coastal photograph is by [Pascal Debrunner on Unsplash](https://unsplash.com/photos/KFq835juuy4), and the locally hosted [Inter font](https://github.com/rsms/inter) includes its license in `public/fonts/LICENSE.txt`.

`npm run dev` starts Astro in background mode and keeps Tina's local content server running in the terminal. Tina uses API port 4002 and datalayer port 9000 so it can run alongside projects using Tina's default ports. Wait for Tina's ready message before opening the editor. Run `npm run dev:stop` to stop both Astro and this project's Tina dev server. Stop Tina before running a local build, which uses the same ports.

Keep the site open at the local URL printed by Astro while developing. Components, scripts, and styles use Astro's built-in hot module replacement. Saving, adding, or deleting Markdown under `content/` also refreshes open pages automatically, including content saved through TinaCMS. Content refreshes wait briefly for Tina's local index to update. Use the dev server for live updates; `npm run preview` serves a finished build.

```sh
npm run dev:status
npm run dev:logs
npm run dev:stop
```

## Builds

```sh
# Validate and build with local content; no cloud credentials needed.
npm run build:local

# Check Astro and TypeScript source files.
npm run check

# Production build, after configuring TinaCloud below.
npm run build
```

All six public pages are prerendered. Tina's live preview uses a server endpoint, so the project includes the Cloudflare adapter and deploys to **Cloudflare Workers**. Static pages are prerendered in Node during the build; the preview endpoint runs in Workers. Local builds generate a client that talks to localhost and are for validation only; deploy the production build.

## Cloudflare deployment

Astro 7's Cloudflare adapter does not support Pages. Create a Worker connected to this Git repository under **Workers & Pages → Create application → Import a repository**. Keep the existing Pages deployment until the Worker has been verified.

Configure Workers Builds with:

| Setting | Value |
| --- | --- |
| Worker name | `mkp-hawaii` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Deploy command | `npm run deploy` |

Add `PUBLIC_TINA_CLIENT_ID`, `TINA_TOKEN` (as a secret), and `TINA_BRANCH` to the Worker's **build** variables/secrets. Variables previously added to Pages do not transfer to Workers. Set `TINA_BRANCH` to the Git branch connected to TinaCloud. Use Node 24 as specified by `.nvmrc`.

`wrangler.jsonc` defines the Worker entrypoint, static assets, Node compatibility, and logging. There is no Pages output-directory setting or Node server start command. To deploy manually after configuring TinaCloud, run `npm run build` followed by `npm run deploy`.

After deployment, allow the Worker's URL in TinaCloud and test all six public pages, `/admin/index.html`, and visual editing. Add the production domain to the Worker after verification, and allow that origin in TinaCloud too. Saved content must trigger Workers Builds through the connected Git repository.

See the [Astro Cloudflare adapter guide](https://docs.astro.build/en/guides/integrations-guide/cloudflare/) and [Cloudflare deployment guide](https://docs.astro.build/en/guides/deploy/cloudflare/).

## TinaCloud

1. Create a project at https://app.tina.io and connect this Git repository.
2. Copy `.env.example` to `.env`. Set `PUBLIC_TINA_CLIENT_ID` to the project's client ID, `TINA_TOKEN` to a read-only content token, and `TINA_BRANCH` to the connected Git branch (defaults to `main`). Add the same variables to the deployment environment.
3. Configure the deployed site URL as an allowed TinaCloud origin and enable the host's rebuild-on-Git-push workflow so saved content rebuilds the prerendered homepage.
4. Run `npm run build` and deploy. Visit `/admin/index.html` and sign in to edit.

Commit content, uploaded media, schema changes, and `tina/tina-lock.json`. The admin app and `tina/__generated__/` are regenerated by dev/build and ignored by Git. Never commit `.env` or tokens.

See [Tina's Astro guide](https://tina.io/docs/frameworks/astro) for adding more editable regions and [Astro's deployment docs](https://docs.astro.build/en/guides/deploy/) for hosting options.

## Weekend page

Visit `/weekend/`. In TinaCMS, open **Pages → Weekend** to edit the hero, photographs, recognition statements, benefits, participant stories, practical information, FAQs, contact URL, and event dates, venue, price, status, and booking URL. Content is stored in `content/pages/weekend.md`. Both pages share `src/components/SiteHeader.astro`; the Weekend layout and Tailwind/CSS styling live in `src/components/WeekendContent.astro` and `src/styles/weekend.css`.

Leave the registration URL empty until the booking destination is confirmed. The registration button then opens the contact page with an explicit explanation. Before launch, confirm logistical and policy details. Clear individual FAQ confirmation notes after organizational review.

Photographs are hosted locally as optimized WebP files under `public/uploads/weekend/`. `connection.webp` derives from the supplied community photo; `coast.webp` derives from the existing landscape. FAQs use native HTML disclosure controls; page JavaScript handles sharing, alongside the existing Tina editor integration.

The stories section embeds Steve, Matt, and Michael's Vimeo videos from [the original Hawaiʻi NWTA page](https://hawaii.mkpusa.org/new-warrior-training-adventure/). Edit **Pages → Weekend → Stories section heading** and **Video stories** to change the heading, captions, video IDs, and order. Enter only the numeric Vimeo ID. The players load lazily, preserve the source's square proportions, and use Vimeo's `dnt=1` setting.

## Home page community content

Edit **Pages → Home → Upcoming events** to replace each placeholder gathering with confirmed details, including the time zone and contact person. Remove past events from this list. Contact links accept web links, `mailto:` email links, or `tel:` telephone links.

Replace the sample text under **Text testimonials** and add approved video links under **Video testimonials**. An empty video URL displays a noninteractive coming-soon panel; a populated URL opens the video destination. Add an optional preview image through the media picker. Enable **Testimonials are approved for publication** after replacing all sample material with approved stories. Instagram and Facebook links appear in the homepage footer.

## FAQ page

Visit `/faq/`, linked from desktop and mobile navigation and both footers. In TinaCMS, open **Pages → FAQ** to edit the page title, heading, introduction, and **Questions and answers**. Add, remove, or drag entries to reorder them; each entry is labeled with its question. Answers are plain text: put each paragraph on its own line and start bullet lines with `- `. Content is stored in `content/pages/faq.md`, with live visual editing wired through the FAQ Tina island.

The page is seeded with the supplied MKP Hawaii overview and all 19 answers from the attachment. The attachment contained no question headings, so matching questions were inferred. Answers use native HTML details/summary controls, which work with keyboards and without JavaScript; multiple answers can remain open at once.

## Circles page

Visit `/circles/` from desktop or mobile navigation. In TinaCMS, open **Pages → Circles** to edit the introduction, how I-Groups work, meeting rounds, island coordinators, and boundaries. Content lives in `content/pages/circles.md`; live editing uses the Circles Tina island.

Coordinator names, email addresses, and phone numbers were sourced from the public MKP Hawaiʻi island directories on November 22, 2026. Each card links to its source listing. Reconfirm these details with the community as roles change; update the coordinator fields in TinaCMS. Email buttons open a message with an island-specific subject, and phone links open the dialer. General inquiries link to the existing Hawaiʻi contact form and published area email.

The page explains typical meeting frequency and duration, NWTA/PIT prerequisites and visitor options, structured rounds, confidentiality, non-violence, substance-free meetings, and the limits of peer support. Source links include MKP USA’s I-Group overview and lists, the I-Group manual, and MKP Western Australia’s limitations statement.
