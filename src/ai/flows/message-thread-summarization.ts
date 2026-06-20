'use server';
/**
 * @fileOverview A Genkit flow for summarizing message threads.
 *
 * - summarizeMessageThread - A function that handles the message thread summarization process.
 * - MessageThreadSummarizationInput - The input type for the summarizeMessageThread function.
 * - MessageThreadSummarizationOutput - The return type for the summarizeMessageThread function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MessageThreadSummarizationInputSchema = z.object({
  messageThread: z.string().describe('The full message thread to be summarized.'),
});
export type MessageThreadSummarizationInput = z.infer<typeof MessageThreadSummarizationInputSchema>;

const MessageThreadSummarizationOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the message thread.'),
});
export type MessageThreadSummarizationOutput = z.infer<typeof MessageThreadSummarizationOutputSchema>;

export async function summarizeMessageThread(
  input: MessageThreadSummarizationInput
): Promise<MessageThreadSummarizationOutput> {
  return messageThreadSummarizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'messageThreadSummarizationPrompt',
  input: {schema: MessageThreadSummarizationInputSchema},
  output: {schema: MessageThreadSummarizationOutputSchema},
  prompt: `You are an AI assistant tasked with summarizing message threads between teachers, parents, and school staff. Your goal is to extract the key points, main topics, and any action items discussed in the thread.

Summarize the following message thread concisely, focusing on the most important information:

Message Thread:
"""{{{messageThread}}}"""

Summary:`,
});

const messageThreadSummarizationFlow = ai.defineFlow(
  {
    name: 'messageThreadSummarizationFlow',
    inputSchema: MessageThreadSummarizationInputSchema,
    outputSchema: MessageThreadSummarizationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
