import { z } from "zod";

export const truthTableEntrySchema = z.object({
  inputs: z.array(z.number().min(0).max(1)),
  output: z.number().min(0).max(1),
});

export const booleanSimplificationRequestSchema = z.object({
  variables: z.array(z.string().min(1).max(3)).min(2).max(5),
  truthTable: z.array(truthTableEntrySchema).min(4).max(32),
});

export const kmapGroupSchema = z.object({
  id: z.string(),
  cells: z.array(z.number()),
  term: z.string(),
  color: z.string(),
});

export const booleanSimplificationResponseSchema = z.object({
  originalExpression: z.string(),
  simplifiedExpression: z.object({
    sop: z.string(),
    pos: z.string(),
  }),
  kmap: z.object({
    size: z.number(),
    values: z.array(z.number()),
    groups: z.array(kmapGroupSchema),
  }),
  verilogModule: z.string(),
  verilogTestbench: z.string(),
  analysis: z.object({
    totalGates: z.number(),
    literals: z.number(),
    optimizationPercentage: z.number(),
    propagationDelay: z.number(),
    powerConsumption: z.number(),
  }),
  minimizationSteps: z.array(z.object({
    step: z.number(),
    description: z.string(),
    detail: z.string(),
  })),
});

export type TruthTableEntry = z.infer<typeof truthTableEntrySchema>;
export type BooleanSimplificationRequest = z.infer<typeof booleanSimplificationRequestSchema>;
export type BooleanSimplificationResponse = z.infer<typeof booleanSimplificationResponseSchema>;
export type KmapGroup = z.infer<typeof kmapGroupSchema>;
