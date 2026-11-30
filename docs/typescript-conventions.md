## TypeScript Conventions

- Keep TypeScript strict and resolve type error instead of weakening compiler options.
- Avoid `any`. Treat data from requests, responses, and other external boundaries as `unknown` until it has been validated or narrowed.
- Derive request and response types from shared Zod schemas when possible so runtime validation and static types stay aligned.
- WordPress data goes through `wpQuery` in `src/lib/wp/client.ts`, with queries written as `graphql()` documents in `src/lib/api/<domain>/queries.ts`. Response and variable types come from GraphQL Codegen: run `bun run codegen` after editing a query and `bun run schema:pull` after changing fields in WordPress. Use Zod for the other boundaries (route and search params, API route input).
- Use `import type` for type-only imports.
- Mark values `readonly` when callers should not mutate them, and avoid mutatuing objects received from another layer.
- Choose descriptive domain names instead of generic names such as `Data`, `Item`, or `Result`.
- **Follow consistent naming conventions.** Use `kebab-case` for folders, routes, and filenames (for example, `user-settings`, `profile-card.tsx`, and `use-user-profile.ts`). Use `PascalCase`
  for React components, types, and classes (`ProfileCard`, `UserProfile`). Use `camelCase` for
  functions, variables, props, and hooks (`formatPhoneNumber`, `isLoading`, `useUserProfile`).
  Keep Next.js special filenames lowercase as required: `page.tsx`, `layout.tsx`, `loading.tsx`,
  `error.tsx`, and `route.ts`.
- **Declare components and top-level functions with `function`, not arrow functions in a `const`.** Write
  `export default async function WineSchools() {}` instead of `const WineSchools = async () => {}` followed by
  `export default WineSchools`. Use the same style for named exports (`export function formatPrice() {}`).
  Keep arrow functions for inline callbacks (`items.map((item) => ...)`), for small local helpers inside a function, and
  where a wrapper needs an expression (`memo(...)`, `forwardRef(...)`). Do not rewrite existing files only to
  change this. Convert a file's declarations when you touch that file for other work.
