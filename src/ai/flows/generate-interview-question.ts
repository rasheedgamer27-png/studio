'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating interview questions.
 *
 * - generateInterviewQuestions - Generates 5 interview questions based on type and role.
 * - GenerateInterviewQuestionsInput - The input type for the generateInterviewQuestions function.
 * - GenerateInterviewQuestionsOutput - The return type for the generateInterviewQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInterviewQuestionsInputSchema = z.object({
  interviewType: z.enum(['hr', 'technical', 'company']).describe('The type of interview.'),
  jobRole: z.string().optional().describe('The job role for technical or company interviews.'),
  companyName: z.string().optional().describe('The company name for company-based interviews.'),
});
export type GenerateInterviewQuestionsInput = z.infer<typeof GenerateInterviewQuestionsInputSchema>;


const GenerateInterviewQuestionsOutputSchema = z.object({
  questions: z
    .array(z.string())
    .length(5)
    .describe('An array of 5 interview questions.'),
});
export type GenerateInterviewQuestionsOutput = z.infer<typeof GenerateInterviewQuestionsOutputSchema>;

export async function generateInterviewQuestions(input: GenerateInterviewQuestionsInput): Promise<GenerateInterviewQuestionsOutput> {
  return generateInterviewQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInterviewQuestionsPrompt',
  input: {schema: GenerateInterviewQuestionsInputSchema},
  output: {schema: GenerateInterviewQuestionsOutputSchema},
  prompt: `You are an expert interviewer. Generate 5 unique interview questions.
  {{#if isHr}}
  Generate 5 unique behavioral interview questions.
  {{/if}}
  {{#if isTechnical}}
  Generate 5 unique technical interview questions for a {{jobRole}} role.
  {{/if}}
  {{#if isCompany}}
  Generate 5 unique interview questions for a {{jobRole}} role at {{companyName}}. These questions should be a mix of behavioral and technical questions that are commonly asked at this company for this specific role.
  {{/if}}`,
});

const generateInterviewQuestionsFlow = ai.defineFlow(
  {
    name: 'generateInterviewQuestionsFlow',
    inputSchema: GenerateInterviewQuestionsInputSchema,
    outputSchema: GenerateInterviewQuestionsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt({
      ...input,
      // Create boolean flags for Handlebars
      isHr: input.interviewType === 'hr',
      isTechnical: input.interviewType === 'technical',
      isCompany: input.interviewType === 'company',
    });
    return output!;
  }
);
