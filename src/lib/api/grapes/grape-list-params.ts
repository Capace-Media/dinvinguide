import { z } from "zod";
import { listParamsSchema } from "@/lib/api/list-params";
import { GRAPE_TYPES } from "./grape-list-constants";

// The query string of `/api/grapes`; parse it with `parseListParams`.
export const grapeListParamsSchema = listParamsSchema.extend({
  type: z.enum(GRAPE_TYPES).optional(),
});

export type GrapeListParams = z.output<typeof grapeListParamsSchema>;
