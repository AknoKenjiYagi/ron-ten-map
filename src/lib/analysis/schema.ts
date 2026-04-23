import { z } from "zod";

export const issueAnalysisSchema = z.object({
  title: z.string(),
  summary: z.string(),
  tags: z.array(z.string()).min(1),
  controversyScore: z.number().min(0).max(100),
  keyQuestions: z.array(z.string()).min(1),
  stances: z
    .array(
      z.object({
        name: z.string(),
        summary: z.string(),
        arguments: z.array(z.string()).min(1),
        representativeSourceIds: z.array(z.string()),
        interestScore: z.number().min(0).max(100),
        direction: z.string(),
        relatedTags: z.array(z.string()),
      }),
    )
    .min(1),
  interestAngles: z.array(
    z.object({
      name: z.string(),
      score: z.number().min(0).max(100),
    }),
  ),
  riskFlags: z.array(z.string()),
  confidence: z.number().min(0).max(1),
});

export type IssueAnalysisSchema = z.infer<typeof issueAnalysisSchema>;
