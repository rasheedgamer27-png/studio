'use server';

/**
 * @fileOverview This file defines a Genkit flow for evaluating interview answers.
 *
 * - evaluateInterviewAnswer - Evaluates an interview answer based on several criteria.
 * - EvaluateInterviewAnswerInput - The input type for the evaluateInterviewAnswer function.
 * - EvaluateInterviewAnswerOutput - The return type for the evaluateInterviewAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateInterviewAnswerInputSchema = z.object({
  transcript: z
    .string()
    .describe('The transcript of the interview answer to evaluate.'),
});
export type EvaluateInterviewAnswerInput = z.infer<typeof EvaluateInterviewAnswerInputSchema>;

const EvaluateInterviewAnswerOutputSchema = z.object({
  knowledge: z.object({
    score: z.number().describe('Score out of 10 for knowledge.'),
    improvementTip: z.string().describe('A short tip to improve knowledge.'),
  }),
  logicalReasoning: z.object({
    score: z.number().describe('Score out of 10 for logical reasoning.'),
    improvementTip: z.string().describe('A short tip to improve logical reasoning.'),
  }),
  communicationClarity: z.object({
    score: z.number().describe('Score out of 10 for communication clarity.'),
    improvementTip: z.string().describe('A short tip to improve communication clarity.'),
  }),
  confidence: z.object({
    score: z.number().describe('Score out of 10 for confidence.'),
    improvementTip: z.string().describe('A short tip to improve confidence.'),
  }),
  timeManagement: z.object({
    score: z.number().describe('Score out of 10 for time management.'),
    improvementTip: z.string().describe('A short tip to improve time management.'),
  }),
});
export type EvaluateInterviewAnswerOutput = z.infer<typeof EvaluateInterviewAnswerOutputSchema>;

export async function evaluateInterviewAnswer(
  input: EvaluateInterviewAnswerInput
): Promise<EvaluateInterviewAnswerOutput> {
  return evaluateInterviewAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateInterviewAnswerPrompt',
  input: {schema: EvaluateInterviewAnswerInputSchema},
  output: {schema: EvaluateInterviewAnswerOutputSchema},
  prompt: `You are an expert interview evaluator. Evaluate the following interview answer based on knowledge, logical reasoning, communication clarity, confidence, and time management. Provide scores (out of 10) and a short improvement tip for each.

Transcript: {{{transcript}}}

Format your response as a JSON object matching this schema: ${JSON.stringify(
    EvaluateInterviewAnswerOutputSchema.describe(
      'The output schema the LLM must adhere to.'
    )
  )}`,
});

const evaluateInterviewAnswerFlow = ai.defineFlow(
  {
    name: 'evaluateInterviewAnswerFlow',
    inputSchema: EvaluateInterviewAnswerInputSchema,
    outputSchema: EvaluateInterviewAnswerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
