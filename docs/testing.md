# Testing

- Run tests: `bun run test` (Vitest). Before handoff: `bun run verify`.
- Never weaken, skip or delete a test, or change its expectation, to make
  code pass. Only change a test if the requested behavior changed or the
  test is provably wrong, and say why.
- Bug fix: add a regression test if the bug is reproducible.
- New or changed behavior in these areas needs a test, including invalid
  input from WordPress:
  src/lib/api, src/lib/wp, src/lib/search, src/lib/utils/wp-paths.ts,
  src/lib/api/ads, SEO metadata and JSON-LD.
- Plain UI changes and refactors: run existing tests, no new test needed.
- Test through the public function or component, not internals.
- Put `foo.test.ts` next to `foo.ts`. Cross-feature tests go in
  tests/integration/, shared helpers in test-utils/.
- Every route in src/app/api must return 401 without its secret;
  tests/integration/api-auth.test.ts checks this automatically.
  Never add to PUBLIC_ROUTES without asking me.
- Never run `bun run test:smoke`: it runs against the deployed site.
