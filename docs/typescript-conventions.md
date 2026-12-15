## TypeScript

- Data from requests, responses and other external boundaries is `unknown`
  until validated. Use Zod for route params, search params and API input;
  derive types from the schema.
- WordPress data goes through `wpQuery` (src/lib/wp/client.ts), with
  `graphql()` queries in src/lib/api/<domain>/queries.ts. Types come from
  codegen: run `bun run codegen` after editing a query, and
  `bun run schema:pull` after WordPress fields change.
- Mark values `readonly` when callers shouldn't mutate them. Never mutate
  objects received from another layer.
- Use descriptive domain names, not `Data`, `Item` or `Result`.
- Declare components and top-level functions with `function`, not
  `const` + arrow. Arrows are fine for inline callbacks, small local
  helpers and wrappers like memo(). Icons in src/components/icons are exempt.
- Ask me before changing tsconfig or Biome rules.
