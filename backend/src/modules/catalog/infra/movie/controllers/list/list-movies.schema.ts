import { z } from "zod";

export const listMoviesQuerySchema = z.object({
    genre: z.string().optional(),
    isWellRated: z
        .enum(["true", "false"])
        .optional()
        .transform((v) => (v === undefined ? undefined : v === "true")),
});
