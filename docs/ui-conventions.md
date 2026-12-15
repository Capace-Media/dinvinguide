## UI

- Styling: Tailwind CSS. Icons: Lucide.
- Need a component? In this order: reuse one in the repo →
  `bunx shadcn@latest add <name>` → build it from Base UI primitives.
- Show shadcn/ui skeletons while data-driven UI is loading.
- Use theme utilities, not arbitrary values, when one exists
  (`min-h-136`, not `min-h-[34rem]`).
- No `!important` or Tailwind `!` modifier. Only exception:
  src/app/styles/globals.css, for markup we can't add classes to
  (Google Translate widget, parsed WordPress content), with a comment
  explaining why on each rule.
