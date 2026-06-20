'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating an AI-powered summary report of a student's academic performance and attendance trends.
 *
 * - generateStudentAcademicInsight - A function that handles the generation of student academic insights.
 * - StudentAcademicInsightInput - The input type for the generateStudentAcademicInsight function.
 * - StudentAcademicInsightOutput - The return type for the generateStudentAcademicInsight function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StudentAcademicInsightInputSchema = z.object({
  studentId: z.string().describe('The unique identifier for the student.'),
  studentName: z.string().describe('The full name of the student.'),
  grades: z.array(
    z.object({
      subject: z.string().describe('The name of the academic subject.'),
      grade: z.number().describe('The numeric grade received in the subject.'),
      timestamp: z.string().describe('The date and time when the grade was recorded, in ISO format.'),
    })
  ).describe('An array of the student\'s academic grades.'),
  attendanceRecords: z.array(
    z.object({
      date: z.string().describe('The date of the attendance record, in ISO format.'),
      status: z.enum(['present', 'absent', 'late']).describe('The attendance status for the student on the given date.'),
    })
  ).describe('An array of the student\'s attendance records.'),
});
export type StudentAcademicInsightInput = z.infer<typeof StudentAcademicInsightInputSchema>;

const StudentAcademicInsightOutputSchema = z.object({
  summaryReport: z.string().describe('A comprehensive summary of the student\'s academic performance and attendance trends.'),
  performanceInsights: z.array(z.string()).describe('Specific insights regarding the student\'s academic performance, including strengths, weaknesses, and trends.'),
  attendanceInsights: z.array(z.string()).describe('Specific insights regarding the student\'s attendance patterns, including punctuality and consistency.'),
  potentialIssues: z.array(z.string()).describe('Any identified potential academic or attendance-related issues that require attention.'),
  recommendations: z.array(z.string()).describe('Actionable recommendations for teachers, parents, or the student to improve performance or attendance.'),
});
export type StudentAcademicInsightOutput = z.infer<typeof StudentAcademicInsightOutputSchema>;

export async function generateStudentAcademicInsight(input: StudentAcademicInsightInput): Promise<StudentAcademicInsightOutput> {
  return studentAcademicInsightGenerationFlow(input);
}

const studentAcademicInsightPrompt = ai.definePrompt({
  name: 'studentAcademicInsightPrompt',
  input: { schema: StudentAcademicInsightInputSchema },
  output: { schema: StudentAcademicInsightOutputSchema },
  prompt: `You are an AI academic analyst for EduConnect AI. Your task is to analyze a student's academic performance and attendance data to generate a comprehensive report.

Student Name: {{{studentName}}}
Student ID: {{{studentId}}}

Academic Performance:
{{#if grades}}
  {{#each grades}}
    Subject: {{this.subject}}, Grade: {{this.grade}}, Date: {{this.timestamp}}
  {{/each}}
{{else}}
  No grade data available for this student.
{{/if}}

Attendance Records:
{{#if attendanceRecords}}
  {{#each attendanceRecords}}
    Date: {{this.date}}, Status: {{this.status}}
  {{/each}}
{{else}}
  No attendance data available for this student.
{{/if}}

Based on the provided data, generate a detailed report with the following sections:
1.  **summaryReport**: A holistic overview of the student's academic and attendance standing.
2.  **performanceInsights**: Detailed analysis of academic strengths, areas for improvement, grade trends, and subject-specific observations.
3.  **attendanceInsights**: Analysis of attendance patterns, frequency of absences/lateness, and any notable trends.
4.  **potentialIssues**: Identification of any academic risks, attendance problems, or other concerns based on the data.
5.  **recommendations**: Specific, actionable recommendations for educators, parents, and the student to address identified issues and foster improvement.

Ensure your analysis is thorough and provides actionable intelligence for improving student outcomes.`,
});

const studentAcademicInsightGenerationFlow = ai.defineFlow(
  {
    name: 'studentAcademicInsightGenerationFlow',
    inputSchema: StudentAcademicInsightInputSchema,
    outputSchema: StudentAcademicInsightOutputSchema,
  },
  async (input) => {
    const { output } = await studentAcademicInsightPrompt(input);
    if (!output) {
      throw new Error('Failed to generate student academic insight report.');
    }
    return output;
  }
);
