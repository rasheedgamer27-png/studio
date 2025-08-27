'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating an interview question.
 *
 * - generateInterviewQuestion - Generates a behavioral interview question.
 * - GenerateInterviewQuestionOutput - The return type for the generateInterviewQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInterviewQuestionOutputSchema = z.object({
  question: z
    .string()
    .describe('The generated behavioral interview question for a software engineering role.'),
});
export type GenerateInterviewQuestionOutput = z.infer<typeof GenerateInterviewQuestionOutputSchema>;

export async function generateInterviewQuestion(): Promise<GenerateInterviewQuestionOutput> {
  return generateInterviewQuestionFlow();
}

const prompt = ai.definePrompt({
  name: 'generateInterviewQuestionPrompt',
  output: {schema: GenerateInterviewQuestionOutputSchema},
  prompt: `You are an expert interviewer. Generate a behavioral interview question for a software engineering role.`,
});

const generateInterviewQuestionFlow = ai.defineFlow(
  {
    name: 'generateInterviewQuestionFlow',
    outputSchema: GenerateInterviewQuestionOutputSchema,
  },
  async () => {
    const {output} = await prompt();
    return output!;
  }
);
