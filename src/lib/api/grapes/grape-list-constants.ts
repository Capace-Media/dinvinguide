// Kept apart from `grape-list-params.ts` on purpose: that file imports zod, and
// the client list imports these values. Importing them from the params file
// would put zod in a client bundle.

export const GRAPES_PER_PAGE = 16;

// The grape types the list can be narrowed to, by their WordPress slug. The
// client sends one of these, never a free value.
export const GRAPE_TYPES = ["grona-druvsorter", "bla-druvsorter"] as const;
export type GrapeType = (typeof GRAPE_TYPES)[number];
