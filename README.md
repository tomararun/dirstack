# ToolVault - AI Tools & SaaS Directory

A modern, production-ready SaaS directory platform built with Next.js 14, TypeScript, and Tailwind CSS. Inspired by the clean, minimal aesthetic of modern tool directories.

## Features

### Core Functionality
- **Homepage** with hero search, featured tools, trending tools, new additions, categories grid, collections, and newsletter
- **AI Tools Directory** with instant search, multi-filter (category, pricing, features), and sort options
- **Tool Detail Pages** with hero, screenshots, description, features, pricing tiers, reviews, FAQ, and similar tools
- **Categories** with grid layout, tool counts, and category detail pages
- **Collections** with curated tool lists and featured/popular collections
- **Submit Tool** form for listing new tools
- **User Dashboard** with saved tools, submissions, profile, and settings
- **Blog** with featured and standard article cards
- **Pricing** page with monthly/yearly toggle
- **Auth** (Login/Signup) with social providers

### Technical Features
- **Next.js 14 App Router** with server components
- **TypeScript** throughout
- **Tailwind CSS** with custom design system (CSS variables for theming)
- **Dark/Light Mode** with next-themes
- **Responsive Design** mobile-first approach
- **SEO Optimized** with dynamic metadata, Open Graph, JSON-LD, sitemap, robots.txt
- **Framer Motion** animations for smooth UX
- **Lucide React** icons
- **Component Architecture** with reusable UI, cards, layout, and section components
- **Mock Database** with realistic tool data
- **Accessibility** with ARIA labels, keyboard navigation, WCAG compliance

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Next.js 14 | React framework with App Router |
| TypeScript | Type safety |
| Tailwind CSS | Utility-first styling |
| next-themes | Dark/light mode |
| Framer Motion | Animations |
| Lucide React | Icons |
| clsx + tailwind-merge | Conditional class merging |
| Geist Font | Typography (Vercel) |

## Project Structure

```
saas-directory/
├── app/
│   ├── (auth)/           # Auth group (login, signup)
│   ├── (main)/           # Main site pages
│   │   ├── tools/        # Tool listing + detail
│   │   ├── categories/   # Category listing + detail
│   │   ├── collections/  # Collection listing + detail
│   │   ├── submit/       # Submit tool form
│   │   ├── blog/         # Blog listing
│   │   └── pricing/      # Pricing page
│   ├── dashboard/        # User dashboard
│   ├── api/              # API routes
│   ├── layout.tsx        # Root layout with fonts & theme
│   ├── page.tsx          # Homepage
│   ├── globals.css       # Global styles + CSS variables
│   ├── not-found.tsx     # 404 page
│   ├── loading.tsx       # Loading state
│   ├── robots.ts         # Robots.txt
│   └── sitemap.ts        # Dynamic sitemap
├── components/
│   ├── ui/               # Reusable UI primitives
│   ├── cards/            # Tool, Category, Collection, Blog cards
│   ├── layout/           # Navbar, Footer, ThemeToggle
│   └── sections/         # Homepage sections
├── lib/
│   ├── db/               # Mock database
│   └── utils/            # Utility functions
├── types/                # TypeScript types
├── public/               # Static assets
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone or extract the project
cd saas-directory

# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

### Build for Production

```bash
npm run build
npm start
```

## Environment Variables

Create a `.env.local` file for production:

```env
NEXT_PUBLIC_SITE_URL=https://toolvault.com
```

## Database Integration

The project currently uses a mock database (`lib/db/mock-db.ts`). To integrate a real database:

1. **Prisma + PostgreSQL**: Add `@prisma/client` and configure schema
2. **Supabase**: Use `@supabase/supabase-js` for PostgreSQL + Auth
3. **MongoDB**: Use `mongoose` for NoSQL approach
4. **PlanetScale**: MySQL-compatible serverless database

Replace the mock data functions in `lib/db/mock-db.ts` with real database queries.

## Authentication

The auth pages are UI-ready. To add real authentication:

1. **NextAuth.js**: Add `next-auth` with providers (GitHub, Google, Email)
2. **Clerk**: Use `@clerk/nextjs` for managed auth
3. **Supabase Auth**: Use `@supabase/auth-helpers-nextjs`

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Other Platforms
- **Netlify**: Connect Git repo, set build command to `npm run build`
- **Railway**: Deploy with Dockerfile or native Next.js support

## Customization

### Adding New Tools
Edit `lib/db/mock-db.ts` and add to the `tools` array following the `Tool` interface.

### Adding Categories
Edit the `categories` array in `lib/db/mock-db.ts`.

### Styling
- Modify CSS variables in `app/globals.css` for theming
- Update `tailwind.config.ts` for custom utilities
- All components use Tailwind with the design system

## License

MIT License - feel free to use for personal or commercial projects.

## Credits

Built with inspiration from modern SaaS directory designs. All content, branding, and code are original implementations.

## Database and local development

The site is a platform of directories (AI Tools, AI Newsletters, Startups, ...) backed by
Postgres through Prisma. The schema is in `prisma/schema.prisma`; all public reads go
through `lib/db/queries.ts`.

```bash
npm install
npm run db:start     # local Postgres (Prisma's built-in dev server) on ports 51214/51215
npm run db:migrate   # apply migrations
npm run db:seed      # starting directories + fictional sample listings
npm run dev
```

- Copy `.env.local.example` to `.env` and fill in `DATABASE_URL` first.
- `SEED_SAMPLES=false npm run db:seed` seeds the directories and categories only. Use this
  for production: the sample listings in `prisma/sample-data.ts` are fictional.
- In production, set `DATABASE_URL` to a hosted Postgres (e.g. Neon) and run
  `npm run db:deploy` to apply migrations.
- Directory URLs are top-level (`/ai-tools`, `/ai-tools/some-listing`). A directory whose
  status is not `PUBLISHED` returns 404 and disappears from navigation, search and the
  sitemap; its data is kept.

## Branches and releases

| Branch | Purpose |
|---|---|
| `staging` | Where all new work lands. Every push is verified and deployed to the staging site for testing. |
| `production` | The live site. Protected: it only changes through a pull request from `staging` whose checks pass. |

To release what is on staging:

```bash
gh pr create --base production --head staging --title "Release" --body "What is in this release"
```

Merge the pull request once the checks are green. The merge triggers the production deploy.

The pipeline (`.github/workflows/pipeline.yml`) verifies every push and pull request against a
fresh Postgres database: migrations, seed, type-check, build and a route smoke test. Deploys
run only when these repository secrets exist:

| Secret | Used for |
|---|---|
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Deploying to Vercel |
| `STAGING_DATABASE_URL` | Migrating the staging database |
| `PRODUCTION_DATABASE_URL` | Migrating the production database |

## Accounts

Sign-up and login use Auth.js with email and password. Google and GitHub sign-in turn on
automatically once their keys are set (see `.env.local.example`).

- **Emails** (confirm address, reset password) are sent through Resend when `RESEND_API_KEY`
  is set. Without it they are printed to the server log, which is how to follow the links
  locally.
- **Admins:** sign up normally, then run `npm run make-admin -- you@example.com`
  (`--remove` to undo). Point `DATABASE_URL` at the production database to do this in
  production. `/admin` is only open to admins.
- **Sessions** are checked against the database on every request, so role changes apply at
  once, and changing or resetting a password signs out every other device.

Each environment needs its own `AUTH_SECRET`. Set it in the Vercel project settings for
staging and production.

## Admin panel

Everything on the site is managed at `/admin` (admins only; see "Accounts" for making one).

| Section | What it does |
|---|---|
| Overview | Counts, shortcuts, and every directory's status. |
| Directories | Create, edit, publish, shut down, reopen and reorder directories; manage each one's categories and custom fields. Only empty directories can be deleted. |
| Listings | Search and filter all listings; create, edit, hide, publish and delete them. |
| Import CSV | Add up to 2,000 listings at once. Download the template for a directory to get its columns. Existing URL names are skipped, never overwritten. |
| Collections | Curated sets of listings from any directory. |
| Blog | Write posts in Markdown, as drafts or published. |
| Users | Search users, grant or remove admin rights, delete accounts. |

Images (logos, screenshots, covers) are entered as https links for now.

## Submissions, bookmarks, reviews and newsletter

- **Submissions** (`/submit`) need an account with a confirmed email; up to 5 a day per person,
  and a website already listed (or waiting) in the same directory is refused. Submissions
  wait in **Admin → Submissions**; approving publishes and emails the submitter, rejecting
  needs a reason, which the submitter sees by email and on their dashboard.
- **Bookmarks** need an account. Saved listings appear on the dashboard.
- **Reviews** need a confirmed email: one per person per listing, editable and deletable, and
  not on a listing you submitted. Admins can remove any review in **Admin → Reviews**. Listing
  ratings and saved counts are recounted on every change, including account deletion.
- **Newsletter** sign-ups are double opt-in: the emailed link opens a page with a confirm
  button (so email scanners can't confirm or unsubscribe anyone). **Admin → Newsletter**
  exports confirmed subscribers as CSV, each with an unsubscribe link for your email tool.
  Sending the newsletter itself is done in that tool.

## Content pages

- **Blog posts** (`/blog/<url-name>`) render the Markdown written in Admin → Blog. Raw HTML and
  `javascript:` links in posts are not rendered. Drafts can be previewed by admins only.
- **About, Contact, Privacy, Terms and Cookies** pages. The legal pages describe what this
  codebase actually does (cookies set, data kept, retention). They are drafts: have them
  reviewed before launch, and update `LEGAL_UPDATED` in `lib/site.ts` when they change.
- Operator details for these pages come from optional environment variables
  (`NEXT_PUBLIC_OPERATOR_NAME`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_GOVERNING_LAW`,
  `NEXT_PUBLIC_SOCIAL_*`); see `.env.local.example`. Contact form messages go to the contact
  address if set, otherwise to every admin, with Reply-To set to the sender.
