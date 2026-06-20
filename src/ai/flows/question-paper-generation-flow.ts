'use server';
/**
 * @fileOverview This flow generates examination question papers and answer keys.
 *
 * - generateQuestionPaperAI - A function that returns a full exam paper.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const QuestionPaperInputSchema = z.object({
  subject: z.string().describe('The academic subject.'),
  grade: z.string().describe('The grade level.'),
  examType: z.string().describe('e.g., Midterm, Final, Quiz.'),
  difficulty: z.enum(['Standard', 'Challenging', 'Rigorous']).describe('Difficulty level.'),
  topics: z.string().describe('Topics to be covered in the exam.'),
});

const QuestionPaperOutputSchema = z.object({
  title: z.string().describe('The official title of the exam paper.'),
  sections: z.array(z.object({
    sectionName: z.string(),
    questions: z.array(z.object({
      questionText: z.string(),
      marks: z.number(),
    })),
  })),
  answerKey: z.string().describe('A detailed answer key or grading rubric for the teacher.'),
});

export type QuestionPaperAIInput = z.infer<typeof QuestionPaperInputSchema>;
export type QuestionPaperAIOutput = z.infer<typeof QuestionPaperOutputSchema>;

export async function generateQuestionPaperAI(input: QuestionPaperAIInput): Promise<QuestionPaperAIOutput> {
  return questionPaperGenerationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'questionPaperGenerationPrompt',
  input: { schema: QuestionPaperInputSchema },
  output: { schema: QuestionPaperOutputSchema },
  prompt: `Generate a professional and comprehensive examination paper for {{{grade}}} {{{subject}}} {{{examType}}}.
  
Topics to cover: {{{topics}}}
Difficulty Level: {{{difficulty}}}

Include sections like "Multiple Choice", "Short Answer", and "Long Answer". Ensure marks are allocated appropriately. Also, provide a concise answer key at the end.`,
});

const questionPaperGenerationFlow = ai.defineFlow(
  {
    name: 'questionPaperGenerationFlow',
    inputSchema: QuestionPaperInputSchema,
    outputSchema: QuestionPaperOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
