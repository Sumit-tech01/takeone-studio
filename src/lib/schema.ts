import { z } from "zod";

export type ReleaseType = "song" | "film";

export const GenerateRequestSchema = z.object({
  releaseType: z.enum(["song", "film"]),
  topic: z.string().trim().min(1, "A creative brief is required.").max(500, "Brief must be under 500 characters."),
  tone: z.string().trim().max(100).optional(),
  language: z.string().trim().max(60).optional(),
});

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

// Strict schema matching the product contract: 5 titles, one description, 12-15 hashtags.
export const GenerateResponseSchema = z.object({
  titles: z.array(z.string().min(1).max(120)).length(5),
  description: z.string().min(1).max(2500),
  hashtags: z.array(z.string().regex(/^#\S+$/)).min(12).max(15),
});

export type GenerateResponse = z.infer<typeof GenerateResponseSchema>;
