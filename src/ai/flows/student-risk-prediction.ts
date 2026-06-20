'use server';
/**
 * @fileOverview This file contains the Genkit flow for predicting student academic and attendance risk.
 *
 * - predictStudentRisk - A function that analyzes student data to predict academic or attendance risk.
 * - StudentRiskPredictionInput - The input type for the predictStudentRisk function.
 * - StudentRiskPredictionOutput - The return type for the predictStudentRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const StudentRiskPredictionInputSchema = z.object({
  studentId: z.string().describe('The unique identifier for the student.'),
  studentName: z.string().describe('The full name of the student.'),
  grades: z.array(z.object({
    subject: z.string().describe('The subject of the grade (e.g., "Math", "Science").'),
    score: z.number().min(0).max(100).describe('The score received for the assignment/exam (0-100).'),
    gradeType: z.string().describe('The type of grade (e.g., "quiz", "homework", "exam", "project").'),
    date: z.string().datetime().describe('The date the grade was recorded (ISO format).')
  })).describe('A list of academic grades for the student.'),
  attendanceRecords: z.array(z.object({
    date: z.string().datetime().describe('The date of the attendance record (ISO format).'),
    status: z.enum(['present', 'absent', 'late']).describe('The attendance status for the day.')
  })).describe('A list of attendance records for the student.'),
  currentDate: z.string().datetime().describe('The current date, used for temporal context (ISO format).')
});
export type StudentRiskPredictionInput = z.infer<typeof StudentRiskPredictionInputSchema>;

// Output Schema
const StudentRiskPredictionOutputSchema = z.object({
  isAtRisk: z.boolean().describe('True if the student is identified as being at academic or attendance risk.'),
  riskCategory: z.enum(['Academic', 'Attendance', 'Both', 'None']).describe('The primary category of risk.'),
  riskScore: z.number().min(0).max(100).describe('A score indicating the severity or likelihood of risk (0-100, higher is riskier).'),
  reasons: z.array(z.string()).describe('A list of specific reasons identified for the student being at risk.'),
  recommendations: z.array(z.string()).describe('A list of proactive intervention recommendations for the student.')
});
export type StudentRiskPredictionOutput = z.infer<typeof StudentRiskPredictionOutputSchema>;

export async function predictStudentRisk(input: StudentRiskPredictionInput): Promise<StudentRiskPredictionOutput> {
  return studentRiskPredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'studentRiskPredictionPrompt',
  input: { schema: StudentRiskPredictionInputSchema },
  output: { schema: StudentRiskPredictionOutputSchema },
  prompt: `You are an AI assistant specialized in analyzing student academic and attendance data to identify students at risk.
Your goal is to assess the provided student data and determine if the student is at academic risk, attendance risk, both, or neither.
Provide a clear analysis, a risk score (0-100, higher means more risk), specific reasons for the risk, and actionable recommendations for intervention.

Consider the following criteria for risk:
-   **Academic Risk**: Consistently low grades (below 70%), a significant drop in recent grades, failing multiple subjects, or failing key assignments.
-   **Attendance Risk**: High number of unexcused absences, frequent tardiness, or a sudden increase in absences.

Student Name: {{{studentName}}}
Current Date: {{{currentDate}}}

---
Academic Grades:
{{#if grades}}
{{#each grades}}
- Subject: {{{subject}}}, Score: {{{score}}}, Type: {{{gradeType}}}, Date: {{{date}}}
{{/each}}
{{else}}
No academic grades provided.
{{/if}}

---
Attendance Records:
{{#if attendanceRecords}}
{{#each attendanceRecords}}
- Date: {{{date}}}, Status: {{{status}}}
{{/each}}
{{else}}
No attendance records provided.
{{/if}}

---
Based on the provided data, determine the student's risk profile and provide specific recommendations.
Output your response as a JSON object matching the StudentRiskPredictionOutputSchema.
`
});

const studentRiskPredictionFlow = ai.defineFlow(
  {
    name: 'studentRiskPredictionFlow',
    inputSchema: StudentRiskPredictionInputSchema,
    outputSchema: StudentRiskPredictionOutputSchema
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI did not return a valid output for student risk prediction.');
    }
    return output;
  }
);
