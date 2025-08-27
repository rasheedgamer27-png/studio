'use server';

/**
 * @fileOverview This file defines a Genkit flow for evaluating an entire interview.
 *
 * - evaluateInterview - Evaluates an interview based on several criteria.
 * - EvaluateInterviewInput - The input type for the evaluateInterview function.
 * - EvaluateInterviewOutput - The return type for the evaluateInterview function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InterviewEntrySchema = z.object({
  question: z.string().describe('The interview question that was asked.'),
  transcript: z
    .string()
    .describe('The transcript of the answer to the question.'),
  videoFrames: z.array(z.string()).describe("A series of video frame snapshots from the user's answer, as data URIs that must include a MIME type and use Base64 encoding. Expected format: 'data:image/jpeg;base64,<encoded_data>'."),
});

const EvaluateInterviewInputSchema = z.object({
  interview: z
    .array(InterviewEntrySchema)
    .describe('An array of question and answer pairs from the interview, including video frames.'),
});
export type EvaluateInterviewInput = z.infer<typeof EvaluateInterviewInputSchema>;

const EvaluateInterviewOutputSchema = z.object({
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
  facialPresence: z.object({
    score: z.number().describe('Score out of 10 for facial presence, confidence, and engagement based on video frames.'),
    improvementTip: z.string().describe('A short tip to improve facial presence.'),
  }),
  overallFeedback: z.string().describe('A summary of the overall performance with actionable feedback.'),
});
export type EvaluateInterviewOutput = z.infer<typeof EvaluateInterviewOutputSchema>;

export async function evaluateInterview(
  input: EvaluateInterviewInput
): Promise<EvaluateInterviewOutput> {
  return evaluateInterviewFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateInterviewPrompt',
  input: {schema: EvaluateInterviewInputSchema},
  output: {schema: EvaluateInterviewOutputSchema},
  prompt: `You are an expert interview evaluator. Evaluate the following interview based on knowledge, logical reasoning, communication clarity, confidence, time management, and facial presence. For facial presence, analyze the provided video frames to assess confidence and engagement. Provide scores (out of 10) and a short improvement tip for each category, as well as overall feedback.

Interview Transcript and Video Frames:
{{#each interview}}
Question: {{{question}}}
Answer: {{{transcript}}}
Video Frames:
{{#each videoFrames}}
{{media url=this}}
{{/each}}
---
{{/each}}

Format your response as a JSON object matching this schema: ${JSON.stringify(
    EvaluateInterviewOutputSchema.describe(
      'The output schema the LLM must adhere to.'
    )
  )}`,
});

const evaluateInterviewFlow = ai.defineFlow(
  {
    name: 'evaluateInterviewFlow',
    inputSchema: EvaluateInterviewInputSchema,
    outputSchema: EvaluateInterviewOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
