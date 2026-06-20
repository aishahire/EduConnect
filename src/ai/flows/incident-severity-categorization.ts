'use server';
/**
 * @fileOverview An AI agent for categorizing the severity of disciplinary incidents.
 *
 * - categorizeIncidentSeverity - A function that handles the incident severity categorization process.
 * - IncidentSeverityCategorizationInput - The input type for the categorizeIncidentSeverity function.
 * - IncidentSeverityCategorizationOutput - The return type for the categorizeIncidentSeverity function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IncidentSeverityCategorizationInputSchema = z.object({
  incidentDescription: z
    .string()
    .describe('A detailed description of the disciplinary incident.'),
  studentGradeLevel: z
    .number()
    .int()
    .min(0)
    .max(12)
    .describe('The grade level of the student(s) involved in the incident.'),
  previousIncidents: z
    .string()
    .optional()
    .describe('A brief summary of any relevant previous incidents for the student(s) involved.'),
});
export type IncidentSeverityCategorizationInput = z.infer<
  typeof IncidentSeverityCategorizationInputSchema
>;

const IncidentSeverityCategorizationOutputSchema = z.object({
  severityCategory: z
    .enum(['Low', 'Medium', 'High', 'Critical'])
    .describe("The categorized severity of the incident: 'Low', 'Medium', 'High', or 'Critical'."),
  reasoning: z
    .string()
    .describe('The explanation for the assigned severity category.'),
  suggestedAction: z
    .string()
    .describe('A brief suggestion for administrative follow-up actions.'),
});
export type IncidentSeverityCategorizationOutput = z.infer<
  typeof IncidentSeverityCategorizationOutputSchema
>;

export async function categorizeIncidentSeverity(
  input: IncidentSeverityCategorizationInput
): Promise<IncidentSeverityCategorizationOutput> {
  return incidentSeverityCategorizationFlow(input);
}

const incidentSeverityCategorizationPrompt = ai.definePrompt({
  name: 'incidentSeverityCategorizationPrompt',
  input: { schema: IncidentSeverityCategorizationInputSchema },
  output: { schema: IncidentSeverityCategorizationOutputSchema },
  prompt: `You are an expert school administrator specializing in incident management. Your task is to categorize the severity of a disciplinary incident and suggest appropriate follow-up actions.

Consider the following details:

Incident Description: {{{incidentDescription}}}
Student Grade Level: {{{studentGradeLevel}}}
Previous Incidents (if any): {{{previousIncidents}}}

Based on this information, determine the most appropriate severity category ('Low', 'Medium', 'High', 'Critical'), provide a clear reasoning for your categorization, and suggest a brief administrative follow-up action.`,
});

const incidentSeverityCategorizationFlow = ai.defineFlow(
  {
    name: 'incidentSeverityCategorizationFlow',
    inputSchema: IncidentSeverityCategorizationInputSchema,
    outputSchema: IncidentSeverityCategorizationOutputSchema,
  },
  async (input) => {
    const { output } = await incidentSeverityCategorizationPrompt(input);
    return output!;
  }
);
