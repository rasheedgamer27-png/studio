'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating interview questions.
 *
 * - generateInterviewQuestions - Generates 5 behavioral interview questions.
 * - GenerateInterviewQuestionsOutput - The return type for the generateInterviewQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInterviewQuestionsOutputSchema = z.object({
  questions: z
    .array(z.string())
    .length(5)
    .describe('An array of 5 behavioral interview questions for a software engineering role.'),
});
export type GenerateInterviewQuestionsOutput = z.infer<typeof GenerateInterviewQuestionsOutputSchema>;

export async function generateInterviewQuestions(): Promise<GenerateInterviewQuestionsOutput> {
  return generateInterviewQuestionsFlow();
}

const prompt = ai.definePrompt({
  name: 'generateInterviewQuestionsPrompt',
  output: {schema: GenerateInterviewQuestionsOutputSchema},
  prompt: `You are an expert interviewer. Generate 5 unique behavioral interview questions for a software engineering role.`,
});

const generateInterviewQuestionsFlow = ai.defineFlow(
  {
    name: 'generateInterviewQuestionsFlow',
    outputSchema: GenerateInterviewQuestionsOutputSchema,
  },
  async () => {
    const {output} = await prompt();
    return output!;
  }
);
