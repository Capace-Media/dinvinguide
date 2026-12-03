// Kept apart from `guide-list-params.ts` on purpose: that file imports zod, and
// the client list imports these values. Importing them from the params file
// would put zod in a client bundle that pages load (and prefetch) for nothing.

export const GUIDES_PER_PAGE = 16;

// Guides are addressed by key so the client never sends a WordPress page id.
export const GUIDE_KEYS = ["atlas", "school"] as const;
export type GuideKey = (typeof GUIDE_KEYS)[number];
