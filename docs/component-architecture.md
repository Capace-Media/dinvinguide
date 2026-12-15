# Component Architecture

Default: fewer files. Keep code together until a rule below says to split.
A reader should be able to follow a page by opening as few files as possible.

## Route files (page.tsx, layout.tsx)

- Contain: params, data loading, metadata, and the top-level layout of the page.
- Simple markup is fine in the route file. Move a section out only when one
  of the split rules below applies.

## When to split into a new file

Only when at least one is true:

- It has its own state, effects, queries, mutations or event handlers.
- It's used in more than one place.
- The file passes ~200 lines.

Otherwise, keep it in the same file. For readability, a small helper
component can live in the same file, below the main one, not exported.

Never create a component that only wraps another component or passes props
through. Never split a component into pieces that are each under ~30 lines
and used once.

## Where files go

- Used by one feature: src/components/features/<feature>/
- Used by several features: src/components/shared/
- Keep feature folders flat. Add one subfolder only when a feature has
  more than ~8 files. Never nest deeper than features/<feature>/<subfolder>/.
- Follow the existing folders when adding to a feature; don't reorganize them.

## Before finishing

For every new file you created, check: does it meet a split rule above?
If not, merge it back.
