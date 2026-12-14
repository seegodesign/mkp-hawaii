# MKP Hawaii

Astro with TinaCMS. The five core pages live in `content/pages/*.md` under the protected **Pages** collection, with their own templates and editing fields in `tina/config.ts`. Clients can create additional pages in **Custom Pages** using reusable sections, and manage header and footer links through **Navigation**. Each page supports visual editing.

## Local editing

Use Node 24 LTS (or Node 22.23.4+) and npm. With nvm installed, `nvm use` selects the project's Node version:

```sh
npm install
npm run dev
```

Open http://localhost:4321/admin/index.html to edit **Pages → Home** (use the port Astro prints if 4321 is busy). The homepage title, heading, hero copy and image, Men’s Circles and weekend copy and images, upcoming events (date, time, location, description, and contact), text testimonials, and video testimonial links and preview images are editable. Local editing needs no TinaCloud account; saves update the Markdown file on disk. Uploaded media goes into `public/uploads/`.

The homepage uses clearly marked placeholder event details and sample testimonials until confirmed content is available. Circles opens `/circles/`, Weekend and the homepage training button open `/weekend/`, and Get Involved opens the combined Contact & Get Involved page at `/contact/`. Both pages use unconfirmed event placeholders.

The hero photograph is the provided project asset. The logo comes from [ManKind Project USA](https://mkpusa.org/wp-content/uploads/2017/12/MKPUSA_logo_hor.png), the coastal photograph is by [Pascal Debrunner on Unsplash](https://unsplash.com/photos/KFq835juuy4), and the locally hosted [Inter font](https://github.com/rsms/inter) includes its license in `public/fonts/LICENSE.txt`.

`npm run dev` starts Astro in background mode and keeps Tina's local content server running in the terminal. Tina uses API port 4002 and datalayer port 9000 so it can run alongside projects using Tina's default ports. Wait for Tina's ready message before opening the editor. Run `npm run dev:stop` to stop both Astro and this project's Tina dev server. Stop Tina before running a local build, which uses the same ports.

Keep the site open at the local URL printed by Astro while developing. Components, scripts, and styles use Astro's built-in hot module replacement. Saving, adding, or deleting Markdown or navigation JSON under `content/` also refreshes open pages automatically, including content saved through TinaCMS. Content refreshes wait briefly for Tina's local index to update. Use the dev server for live updates; `npm run preview` serves a finished build.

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

# Check custom page URL and CMS link validation.
npm run test:pages

# Production build, after configuring TinaCloud below.
npm run build
```

The five core pages and all CMS-created custom pages are prerendered. Tina's live preview uses a server endpoint, so the project includes the Cloudflare adapter and deploys to **Cloudflare Workers**. Static pages are prerendered in Node during the build; the preview endpoint runs in Workers. Local builds generate a client that talks to localhost and are for validation only; deploy the production build.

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

After deployment, allow the Worker's URL in TinaCloud and test all five public pages, `/admin/index.html`, and visual editing. Add the production domain to the Worker after verification, and allow that origin in TinaCloud too. Saved content must trigger Workers Builds through the connected Git repository.

See the [Astro Cloudflare adapter guide](https://docs.astro.build/en/guides/integrations-guide/cloudflare/) and [Cloudflare deployment guide](https://docs.astro.build/en/guides/deploy/cloudflare/).

## TinaCloud

1. Create a project at https://app.tina.io and connect this Git repository.
2. Copy `.env.example` to `.env`. Set `PUBLIC_TINA_CLIENT_ID` to the project's client ID, `TINA_TOKEN` to a read-only content token, and `TINA_BRANCH` to the connected Git branch (defaults to `main`). Add the same variables to the deployment environment.
3. Configure the deployed site URL as an allowed TinaCloud origin and enable the host's rebuild-on-Git-push workflow so saved content rebuilds the prerendered homepage.
4. Run `npm run build` and deploy. Visit `/admin/index.html` and sign in to edit.

Commit content, uploaded media, schema changes, and `tina/tina-lock.json`. The admin app and `tina/__generated__/` are regenerated by dev/build and ignored by Git. Never commit `.env` or tokens.

See [Tina's Astro guide](https://tina.io/docs/frameworks/astro) for adding more editable regions and [Astro's deployment docs](https://docs.astro.build/en/guides/deploy/) for hosting options.

## Weekend page

Visit `/weekend/`. In TinaCMS, open **Pages → Weekend** to edit the hero, photographs, two-column introduction (about the weekend and weekends in Hawaii/around the world), What to expect highlights (duration, leadership and staff, investment), participant stories, contact URL, and event dates, venue, price, status, and booking URL. Content is stored in `content/pages/weekend.md`. Both pages share `src/components/SiteHeader.astro`; the Weekend layout and plain CSS styling live in `src/components/WeekendContent.astro` and `src/styles/weekend.css`.

The event strip after **What to expect** uses the existing weekend dates, location, cost, registration status, and booking URL. Its enrollment team uses **Weekend contacts**, displaying first names with clickable email and phone links.

Leave the registration URL empty until the booking destination is confirmed. The registration button then opens the contact page with an explicit explanation. Before launch, confirm logistical and policy details.

Photographs are hosted locally as optimized WebP files under `public/uploads/weekend/`. `connection.webp` derives from the supplied community photo; `coast.webp` derives from the existing landscape.

The stories section embeds Steve, Matt, and Michael's Vimeo videos from [the original Hawaii NWTA page](https://hawaii.mkpusa.org/new-warrior-training-adventure/). Edit **Pages → Weekend → Stories section heading** and **Video stories** to change the heading, captions, video IDs, and order. Enter only the numeric Vimeo ID. The players load lazily, preserve the source's square proportions, and use Vimeo's `dnt=1` setting.

## Home page community content

Edit **Pages → Home → Upcoming events** to replace each placeholder gathering with confirmed details, including the time zone and contact person. Remove past events from this list. Contact links accept web links, `mailto:` email links, or `tel:` telephone links.

Replace the sample text under **Text testimonials** and add approved video links under **Video testimonials**. An empty video URL displays a noninteractive coming-soon panel; a populated URL opens the video destination. Add an optional preview image through the media picker. Enable **Testimonials are approved for publication** after replacing all sample material with approved stories. Instagram and Facebook links appear in the homepage footer.

## FAQ page

Visit `/faq/`, linked from desktop and mobile navigation and both footers. In TinaCMS, open **Pages → FAQ** to edit the page title, heading, introduction, and **Questions and answers**. Add, remove, or drag entries to reorder them; each entry is labeled with its question. Answers are plain text: put each paragraph on its own line and start bullet lines with `- `. Content is stored in `content/pages/faq.md`, with live visual editing wired through the FAQ Tina island.

The page is seeded with the supplied MKP Hawaii overview and all 19 answers from the attachment. The attachment contained no question headings, so matching questions were inferred. Answers use native HTML details/summary controls, which work with keyboards and without JavaScript; multiple answers can remain open at once.

## Circles page

Visit `/circles/` from desktop or mobile navigation. In TinaCMS, open **Pages → Circles** to edit the hero, how circles work (including icons and Open Circle / I-Group descriptions), and Open Circle listings. Content lives in `content/pages/circles.md`; live editing uses the Circles Tina island.

Coordinator names, email addresses, and phone numbers were sourced from the public MKP Hawaii island directories on November 22, 2026. Public source listings remain in the shared CMS records; Circles hides these links. Reconfirm these details with the community as roles change; update **Community Coordinators** in TinaCMS. Email buttons open a message with an island-specific subject, and phone links open the dialer. General inquiries link to the existing Hawaii contact form and published area email.

The **Open Circles section** fields control the introduction, Hawaii and national group listings (host, day, schedule, format, registration notes, and registration URL), and national directory description/link. The initial Hawaii online listing and registration URL were supplied by the site owner; the every-four-weeks Sunday schedule, 6:30–8:30 am HT, also appears in [MKP USA’s directory](https://mkpusa.org/mens-group/). The national online group meets Tuesdays, 7:30–9 pm Eastern Time, with advance registration recommended; its direct registration URL was also supplied by the site owner. Keep schedules current and include the time zone. Open Circle listings are separate from the island directory’s unconfirmed circle counts.

The island directory replaces the interactive map. Each entry in the shared **Community Coordinators** collection has optional **Active circle count** and **General circle locations** fields. Leave both blank until confirmed: an absent count stays hidden, and absent locations show “Contact the island coordinator for current circle locations.” Enter locations as place names; the page supplies “Active circles in …”. Count circles separately from locations, and use zero only when confirmed. These fields and coordinator details support Tina click-to-edit and live previews.

The page explains typical meeting frequency and duration and the difference between Open Circles and I-Groups. Open Circles welcome men without prior training; I-Group membership and visitor agreements vary. This distinction follows [MKP USA’s men’s group overview](https://mkpusa.org/mens-group/) and the [MKP men’s group / I-Group toolkit](https://www.wvmkp.org/wp-content/uploads/2022/04/Mens-Group-and-I-Group-Tool-Kit-2021-DH.pdf).

The Circles island directory also shows **Named circles and schedules**, editable under **Community Coordinators**. Six named I-Groups and their schedules were transcribed from the site owner's screenshot of the previous directory on December 12, 2026. These historical listings do not establish current active-circle counts. Their schedules are marked unconfirmed until **Schedule confirmed as current** is enabled after coordinator confirmation. Times are shown in Hawaii Standard Time. The screenshot lists three named Maui groups; the separately confirmed total of four and Upcountry location remain intact. The Contact page keeps the shorter coordinator directory without named schedules.

## Creating pages in the CMS

Open `/admin/index.html`, choose **Custom Pages**, and click **Create New**. Enter the page title and check **Filename**: `our-mission` creates `/our-mission/`. Use lowercase letters, numbers, and hyphens. Existing site URLs and system paths are reserved. The filename is the URL; changing the title later keeps the URL stable. Each filename must be unique. Nested folders are disabled for this collection.

Add a search/sharing description, main heading, introduction, and an optional hero photograph. Use **Page sections** to add and reorder **Text**, **Image with text**, **Questions and answers**, and **Call to action** sections. Text and answers support rich text. Add descriptive alternative text for photographs. Save the page, then open it from the collection to edit with a live preview. New pages appear on the deployed site after the Git-triggered production build finishes; the production preview URL for a newly created page also needs that first build.

Open **Navigation** in the CMS to add, remove, or reorder header and footer links. Use a path such as `/our-mission/` for a new page. Header links are shared by desktop and mobile navigation; enable **Display as a button** for a highlighted link. Navigation changes also publish through the normal build. Creating a page does not automatically add it to navigation. When deleting a custom page, remove any navigation links to it as well.

The five existing pages remain in **Pages**, with creation and deletion disabled. Custom pages are stored in `content/custom-pages/*.md`; navigation is stored in `content/settings/navigation.json`. `src/pages/[...slug].astro` builds all custom page routes, including collections larger than one API response. The CMS validates filenames before saving, and the build independently rejects reserved or malformed URLs, including nested paths. Keep published filenames stable; a URL rename requires updating inbound links and adding a redirect in code.

Custom pages use the existing Tina island preview endpoint. Navigation can be edited in its global form or selected through its links in a page preview. Deploy using the existing production build workflow (`npm run build`); local builds point at the local Tina server and must not be deployed. No new hosting services or credentials are needed.

## Shared design rules

`src/styles/globals.css` defines the palette, semantic color roles, type scale, spacing scale, and layout tokens. `src/styles/system.css` defines Lato fonts, base styles, keyboard focus, buttons, text links, and FAQ disclosures. The shared header imports both; homepage CSS contains only homepage presentation. Use Lato's supplied 400 and 700 weights.

Use `--text-body` for regular copy, `--text-lead` for introductions, `--text-caption` for secondary labels (14px minimum), `--text-section` for section headings, and `--text-hero` for page titles. The FAQ title is an intentional display exception. Use `--space-*` for repeated spacing and `--section-space` for section padding. Wide sections use `--layout-wide`; long answers use `--layout-reading`. Both use `--layout-gutter`, which switches from 40px to 24px at 700px. Content layouts generally stack at 700px; keep specialized hero and navigation breakpoints where their content requires them.

Use `.button` for primary actions, `.button.button-navy` for secondary actions, and `.text-link` for underlined actions. `.nw-button` and `.nw-text-link` are compatibility aliases using the same shared definitions. Change a button label size through `--button-font-size` rather than redefining its padding or interaction states. Set native `disabled` on disabled buttons; an anchor with `aria-disabled` also needs its navigation prevented by the caller. Use `<details class="disclosure"><summary>Question</summary>…</details>` for FAQs; the shared CSS supplies the open/closed indicator. Keep Tina field annotations on the editable question and answer.

Use semantic text colors, especially `--color-text-emphasis` for gold-colored copy; decorative `--gold` is too light for body text on white. Keep square corners and avoid eyebrow headings. `Icon` and `WeekendIcon` use the installed Lucide library with a 24px grid and 2px stroke. Photographs, paper seams, and special display compositions remain page-specific.

After UI changes, use `npm run check`, relevant existing tests, and the running dev server to review desktop/mobile layouts and keyboard states. Do not rebuild or stop/restart development after routine edits. Follow the build policy in `AGENTS.md`; defer builds that would interrupt the running dev stack until explicitly requested. Local builds are for validation and must not be deployed.

## Contact & Get Involved

`/contact/` combines the team email and ways to join a circle, explore the weekend, or volunteer. Edit **Pages → Contact & Get Involved** for the introduction, contact copy, email address, and community paths. The former `/get-involved/` URL permanently redirects to `/contact/`; keep its slug reserved. Navigation has one entry for the combined page. The removed “A little curious?” strip remains absent.

## Shared community coordinators

Edit **Community Coordinators** in TinaCMS to manage the island contacts used on both Circles and Contact. The single protected settings document is `content/settings/community-coordinators.json`; coordinator records no longer live in `content/pages/circles.md`. Names, islands, email addresses, phone numbers, public source links, and optional circle counts/locations are shared. `CommunityCoordinators.astro` renders the directory on both pages and registers its shared query with Tina for click-to-edit and live previews. Future pages can reuse the component or `getCommunityCoordinators()` from `src/lib/tina/community-coordinators.ts`. Production saves publish through the existing Git-triggered build.
