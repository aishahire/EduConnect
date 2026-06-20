'use server';
/**
 * @fileOverview A Genkit flow for suggesting administrative follow-up actions based on an incident report.
 *
 * - suggestIncidentFollowUpActions - A function that handles the suggestion process.
 * - SuggestedIncidentFollowUpActionsInput - The input type for the suggestIncidentFollowUpActions function.
 * - SuggestedIncidentFollowUpActionsOutput - The return type for the suggestIncidentFollowUpActions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestedIncidentFollowUpActionsInputSchema = z.object({
  incidentDescription: z
    .string()
    .describe('A detailed description of the incident.'),
  incidentCategory: z
    .string()
    .describe('The categorized type of incident (e.g., "Bullying", "Disruption", "Vandalism").'),
  severityLevel: z
    .enum(['low', 'medium', 'high', 'critical'])
    .describe('The severity level of the incident.'),
  involvedStudents: z
    .array(z.string())
    .describe('A list of students involved in the incident.'),
  involvedStaff: z
    .array(z.string())
    .describe('A list of staff members involved in the incident.'),
  previousIncidentsCount: z
    .number()
    .optional()
    .describe('The number of previous incidents associated with the involved students.'),
});
export type SuggestedIncidentFollowUpActionsInput = z.infer<
  typeof SuggestedIncidentFollowUpActionsInputSchema
>;

const SuggestedIncidentFollowUpActionsOutputSchema = z.object({
  followUpActions: z
    .array(z.string())
    .describe('A list of suggested administrative follow-up actions.'),
  rationale: z
    .string()
    .optional()
    .describe('A brief explanation or reasoning for the suggested actions.'),
  recommendedResources: z
    .array(z.string())
    .optional()
    .describe('Links or names of recommended resources (e.g., counseling services, disciplinary policies).'),
});
export type SuggestedIncidentFollowUpActionsOutput = z.infer<
  typeof SuggestedIncidentFollowUpActionsOutputSchema
>;

export async function suggestIncidentFollowUpActions(
  input: SuggestedIncidentFollowUpActionsInput
): Promise<SuggestedIncidentFollowUpActionsOutput> {
  return suggestedIncidentFollowUpActionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestedIncidentFollowUpActionsPrompt',
  input: {schema: SuggestedIncidentFollowUpActionsInputSchema},
  output: {schema: SuggestedIncidentFollowUpActionsOutputSchema},
  prompt: `You are an experienced school administrator tasked with ensuring consistent and effective responses to school incidents.
Your goal is to suggest appropriate administrative follow-up actions based on the provided incident report.
Consider the incident description, category, severity, and individuals involved to provide actionable and relevant suggestions.

Incident Details:
- Description: {{{incidentDescription}}}
- Category: {{{incidentCategory}}}
- Severity: {{{severityLevel}}}
- Involved Students: {{#if involvedStudents}}{{#each involvedStudents}}- {{{this}}}{{/each}}{{else}}None{{/if}}
- Involved Staff: {{#if involvedStaff}}{{#each involvedStaff}}- {{{this}}}{{/each}}{{else}}None{{/if}}
{{#if previousIncidentsCount}}- Previous Incidents for involved students: {{{previousIncidentsCount}}}{{/if}}

Based on these details, please suggest administrative follow-up actions, provide a brief rationale, and any recommended resources. Ensure the actions are practical and align with typical school disciplinary and support protocols.`,
});

const suggestedIncidentFollowUpActionsFlow = ai.defineFlow(
  {
    name: 'suggestedIncidentFollowUpActionsFlow',
    inputSchema: SuggestedIncidentFollowUpActionsInputSchema,
    outputSchema: SuggestedIncidentFollowUpActionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
