# DVG - DinVinguide

DinVinguide is a Swedish food and drink blog focused on wine, with over 19,000
posts: wine articles, exclusive wines, recipes and guides. Next.js frontend,
headless WordPress backend.

## Commands

- Use Bun for everything. Never npm, pnpm or Yarn.
- `bun run verify`: format check, lint, typecheck and tests. Same four checks
  as the required `ci` check in CI.
- `bun run fmt`: fix formatting. Use this instead of formatting by hand.
- `bun run ready`: verify plus `next build`.

## Done means prove

- A task is only done when `bun run verify` passes.
- Changes to data fetching, routing or generateStaticParams: also run
  `bun run ready`.
- End every task with:
  - **Proof:** the commands you ran and their output; for UI changes, a screenshot.
  - **Tests:** what you added, or why no test was needed.
  - **Commit message:** one line, e.g. `feat: add recipe form`.
- If you couldn't check something, write UNVERIFIED and why.

## Use it like a real person

- After any UI change: start the dev server, open the affected pages with
  playwright-cli like a reader (click from the home page, don't jump to URLs),
  check desktop and mobile (390x844), check the console and failed requests,
  take a screenshot.
- Article or template changes: check a normal article, one without a featured
  image, and a long one.
- SEO changes: check `<title>`, meta description, og:image and canonical.
- Only use localhost.

## Never

- Never weaken, skip or delete a test, or change its expectation, to make code
  pass. See docs/testing.md.
- Never use a workaround to get around a rule, a test, a review step or an
  approval in this file.
- Never create Git commits or push. The repository owner does that.
- Never add `.env` files, credentials or secrets to Git. Never print secrets
  from `.env` files.
- WordPress is read-only: never create, edit, publish or delete content, never
  log in to wp-admin, never trigger revalidation, cache purges or deploys.
- Never use a Server Action to read data (lists, pagination, "Ladda fler",
  search, filters). Read in a Server Component, or in a Route Handler under
  `src/app/api` when a client component needs it. Server Actions are only for
  mutations and form submissions, and need the same input validation and
  authorization as a route.
- Never read `searchParams` for list pagination, search or filters. It makes
  the page dynamic and breaks 404s. See docs/list-queries.md.
- Never add new code to legacy folders: `src/components/Blocks`, `Layout`,
  `Pagination`, `SEO`, `graphic`, and `src/shared`. Move code out when you
  touch it.

## Ask first

Stop and ask before:

- Adding a route to `PUBLIC_ROUTES` in `tests/integration/api-auth.test.ts`.
  Every route under `src/app/api` is protected by its secret
  (`src/lib/auth/secret.ts`) unless it's listed there. Don't switch to a Server
  Action or another design just to avoid this approval.
- Changing tsconfig, Biome rules or the verify script.
- Following a rule here or in docs/ when it conflicts with the best-practice
  design. Explain the conflict and the options, and recommend one.

## Planning and handoff

- When asked to plan implementation work, first ask whether to continue on the
  current branch or create a new one from the latest `main`
  (e.g. `feat/profile-form`, `fix/checkout-validation`).
- For a feature or a bug fix, bump `version` in `package.json`.
- Bug fixes: when the bug is reproducible, write a regression test first and
  confirm it fails for the expected reason before fixing it.

## Repository layout

- `src/app`: Next.js routes
- `src/components/features/<feature>`: components used by one feature
- `src/components/shared`: components shared across features
- `src/components/ui`: shadcn/ui components
- `src/components/icons`: generated SVG icons
- `src/hooks`: custom hooks
- `src/lib`: utils, queries and fetchers
- Don't read or change `node_modules/` or generated folders, except the
  Next.js docs in `node_modules/next/dist/docs/`.

## Read before you work

Read only what's relevant to the task:

- TypeScript code: `docs/typescript-conventions.md`
- Routes and React components: `docs/component-architecture.md`
- UI, styles, icons, loading states: `docs/ui-conventions.md`
- Forms: `docs/form-conventions.md`
- Tests: `docs/testing.md`
- Lists with search, filters, pagination or "Ladda fler": `docs/list-queries.md`
- Follow any more specific `AGENTS.md` in the folders you change.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
