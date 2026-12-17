# Team RoboManipal Website (`RMWebsite-v2`)

Official website for **Team RoboManipal**, the robotics team of MAHE, Manipal. Built with Next.js 13 (App Router), TypeScript (`strict`), Tailwind CSS, Radix UI, Sanity v3 CMS (`/studio`), and Vercel Web Analytics / Speed Insights.

---

## Tech Stack

- **Framework**: Next.js 13 (`app/` router) + React 18 + TypeScript
- **Styling & UI**: Tailwind CSS, Radix UI primitives, Lucide React, `framer-motion`
- **CMS**: Sanity v3 (`next-sanity`, embedded Studio at `/studio`)
- **Validation & Security**: Zod (`src/lib/contactSchema.ts`, `src/lib/security.ts`) + Server Actions (`src/app/actions/sendMessage.ts`)
- **Testing & Quality**: Mocha (`ts-node`), NYC coverage, ESLint (`@typescript-eslint/strict`), Prettier

---

## Prerequisites

- **Node.js** `20.x` or `22.x` (CI runs on Node `22.x`)
- **npm** (`legacy-peer-deps=true` is preconfigured in `.npmrc` for Sanity v3 peer compatibility)
- **Git**

---

## Local Setup

1. **Fork & clone the repository**

   ```bash
   git clone https://github.com/Team-RoboManipal-RoboCup/RMWebsite-v2.git
   cd RMWebsite-v2
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

   *(Uses `.npmrc` `legacy-peer-deps=true`; in CI or environments overriding `.npmrc`, run `npm install --legacy-peer-deps`.)*

3. **Configure environment variables**

   Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   Fill in `.env.local` as needed:

   | Variable | Required | Description |
   | --- | --- | --- |
   | `NEXT_PUBLIC_BASE_URL` | Recommended | Base URL (`http://localhost:3000` locally) |
   | `NEXT_PUBLIC_SANITY_PROJECT_ID` | For live CMS & `/studio` | Sanity project ID |
   | `NEXT_PUBLIC_SANITY_DATASET` | For live CMS & `/studio` | Sanity dataset name (typically `production`) |
   | `SANITY_API_TOKEN` | Server / scripts only | Sanity read/editor token (never prefix with `NEXT_PUBLIC_`) |
   | `NEXT_PUBLIC_SANITY_USE_CDN` | Optional | Set `false` during local editing (`true` for cached reads) |
   | `NEXT_PUBLIC_SANITY_PREVIEW` | Optional | Set `true` only to preview unpublished Sanity drafts |
   | `NEXT_PUBLIC_CONTACT_NUMBER` | Optional | Public team contact phone number |
   | `DISCORD_WEBHOOK_URL` | Contact form only | Discord webhook notified on contact form submission |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_TO` | Contact form only | SMTP credentials & recipient for contact form emails |

   > **Tip**: Never commit `.env.local` or `.env.production.local` (both are gitignored). UI-only contributions can run without SMTP/Discord secrets, and you only need Sanity credentials if editing or testing CMS-backed data / `/studio`.

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server on `localhost:3000` |
| `npm run build` | Compile production bundle (outputs to `dist/`) |
| `npm run start` | Serve production build locally |
| `npm run test` | Run Mocha unit tests in `tests/` |
| `npm run coverage` | Run Mocha tests with `nyc` code coverage |
| `npm run lint` | Run ESLint (`--ext .ts src`) |
| `npm run lint:fix` | Run ESLint and auto-fix issues |
| `npm run prettier` | Check formatting across the repository |
| `npm run prettier:fix` | Auto-format all tracked source files |

### Utility Scripts (`scripts/`)

- `scripts/copy-members-next-year.js` — Duplicate active-year `teamMember` entries to the next academic year in Sanity.
- `scripts/migrate-team-year.js` — Helper to migrate `teamMember` year fields in Sanity.
- `scripts/upload-hero-media.js` — Upload local hero MP4/poster assets to Sanity `heroMedia` singleton.

---

## App Routes & Directory Structure

- **Pages (`src/app/`)**:
  - `/` — Landing page (KARMA showcase hero video, hardware ticker, about section, subsystem explorer, honors, sponsors, FAQ, contact form)
  - `/team`, `/team/current`, `/team/alumni` — Subsystem & year-filtered team directories
  - `/competitions` — Competitions showcase & KARMA scroll sequence (`/robocup` redirects here)
  - `/research` — Research projects, papers & patents (`/work` redirects here)
  - `/achievements` — Team awards & milestones
  - `/gallery` — Photo gallery
  - `/studio` — Embedded Sanity v3 CMS studio
- **Components (`src/components/`)**: Feature modules grouped by route, plus shared primitives under `src/components/ui/`.
- **Sanity & Utilities (`src/lib/`)**: Schemas (`src/lib/schemas/`), Sanity hooks (`src/lib/hooks/`), security & contact validation (`src/lib/security.ts`, `src/lib/contactSchema.ts`).
- **Static Assets (`public/`)**: Optimized hero video (`public/videos/hero.mp4` + `hero-poster.jpg`), icons, sponsor logos, and TDPs.

---

## Making Pull Requests

1. Create a feature branch from `master`:

   ```bash
   git checkout -b feat/your-change
   ```

2. Make focused changes and follow existing TypeScript strict rules (explicit return types, no `any`, no unescaped user input).
3. Run the same checks enforced by `.github/workflows/lint.yml` and `.pre-commit-config.yaml` before committing:

   ```bash
   npm run prettier:fix
   npm run lint
   npm run test
   npm run coverage
   npm run build
   ```

4. Commit cleanly (do not commit `.env*`, CAD/Blender files, `dist/`, or `coverage/`) and open a Pull Request against `master` with screenshots for any UI changes.

---

## License

MIT — see [LICENSE](LICENSE).
