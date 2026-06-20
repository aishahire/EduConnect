'use server';
/**
 * @fileOverview This file provides an AI-powered reply suggestion tool for chat conversations.
 *
 * - aiPoweredReplySuggestions - A function that generates quick and relevant reply suggestions.
 * - ReplySuggestionInput - The input type for the aiPoweredReplySuggestions function.
 * - ReplySuggestionOutput - The return type for the aiPoweredReplySuggestions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ReplySuggestionInputSchema = z.object({
  conversationHistory: z.array(
    z.object({
      role: z.string().describe('The role of the speaker (e.g., "Teacher", "Parent", "Student").'),
      message: z.string().describe('The message content.'),
    })
  ).describe('The historical messages in the conversation, ordered from oldest to newest.'),
  latestMessage: z.string().describe('The most recent message in the conversation to which a reply is needed.'),
  userRole: z.enum(['Teacher', 'Parent']).describe('The role of the user requesting the suggestions.'),
});
export type ReplySuggestionInput = z.infer<typeof ReplySuggestionInputSchema>;

const ReplySuggestionOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of quick, concise, and relevant reply suggestions.'),
});
export type ReplySuggestionOutput = z.infer<typeof ReplySuggestionOutputSchema>;

export async function aiPoweredReplySuggestions(input: ReplySuggestionInput): Promise<ReplySuggestionOutput> {
  return aiPoweredReplySuggestionsFlow(input);
}

const replySuggestionPrompt = ai.definePrompt({
  name: 'replySuggestionPrompt',
  input: { schema: ReplySuggestionInputSchema },
  output: { schema: ReplySuggestionOutputSchema },
  prompt: `You are an AI assistant specialized in generating quick, relevant, and professional reply suggestions for chat conversations in a school management system. Your goal is to help a {{{userRole}}} communicate more efficiently.

Consider the following conversation history and the latest message to generate 3-5 concise reply suggestions. The suggestions should be polite, professional, and directly address the latest message in the context of the ongoing conversation.

Conversation History:
{{#each conversationHistory}}
  {{this.role}}: {{this.message}}
{{/each}}

Latest Message: "{{{latestMessage}}}"

Generate reply suggestions suitable for a {{{userRole}}} in a professional academic setting.`,
});

const aiPoweredReplySuggestionsFlow = ai.defineFlow(
  {
    name: 'aiPoweredReplySuggestionsFlow',
    inputSchema: ReplySuggestionInputSchema,
    outputSchema: ReplySuggestionOutputSchema,
  },
  async (input) => {
    const { output } = await replySuggestionPrompt(input);
    return output!;
  }
);
