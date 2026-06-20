'use server';
/**
 * @fileOverview This flow generates homework assignments based on subject, topic, and difficulty.
 *
 * - generateHomeworkAI - A function that returns a generated homework assignment.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const HomeworkGenerationInputSchema = z.object({
  subject: z.string().describe('The academic subject.'),
  topic: z.string().describe('The specific topic for the homework.'),
  gradeLevel: z.string().describe('The target grade level.'),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).describe('The difficulty level.'),
});

const HomeworkGenerationOutputSchema = z.object({
  title: z.string().describe('A catchy and professional title for the homework.'),
  description: z.string().describe('Detailed instructions and background information.'),
  tasks: z.array(z.string()).describe('A list of specific tasks or questions for the student.'),
});

export type HomeworkAIInput = z.infer<typeof HomeworkGenerationInputSchema>;
export type HomeworkAIOutput = z.infer<typeof HomeworkGenerationOutputSchema>;

export async function generateHomeworkAI(input: HomeworkAIInput): Promise<HomeworkAIOutput> {
  return homeworkGenerationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'homeworkGenerationPrompt',
  input: { schema: HomeworkGenerationInputSchema },
  output: { schema: HomeworkGenerationOutputSchema },
  prompt: `You are an expert educator. Generate a high-quality homework assignment for a {{{gradeLevel}}} student in the subject of {{{subject}}}.
  
Topic: {{{topic}}}
Difficulty: {{{difficulty}}}

The assignment should be engaging, pedagogically sound, and include 5-7 clear tasks or questions.`,
});

const homeworkGenerationFlow = ai.defineFlow(
  {
    name: 'homeworkGenerationFlow',
    inputSchema: HomeworkGenerationInputSchema,
    outputSchema: HomeworkGenerationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
