'use server';
/**
 * @fileOverview An AI-powered school assistant capable of answering stakeholder questions.
 *
 * - schoolAssistantChat - A function that processes user messages and returns AI responses.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const SchoolAssistantInputSchema = z.object({
  history: z.array(ChatMessageSchema),
  message: z.string(),
  userRole: z.string(),
  userName: z.string().optional(),
});

export async function schoolAssistantChat(input: z.infer<typeof SchoolAssistantInputSchema>) {
  return schoolAssistantFlow(input);
}

const schoolAssistantFlow = ai.defineFlow(
  {
    name: 'schoolAssistantFlow',
    inputSchema: SchoolAssistantInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const { text } = await ai.generate({
      system: `You are the EduConnect AI Assistant, a helpful and professional companion for the school management system.
      Current User: ${input.userName || 'User'} (${input.userRole})
      
      Your goal is to assist students, teachers, and parents with information regarding school schedules, performance trends, and policies.
      Be concise, polite, and academic in tone. If you don't know an answer, direct them to the appropriate school administrator.`,
      prompt: input.message,
      messages: input.history.map(h => ({
        role: h.role,
        content: [{ text: h.content }]
      })),
    });
    
    return text;
  }
);
