import { config } from 'dotenv';
config();

import '@/ai/flows/message-thread-summarization.ts';
import '@/ai/flows/suggested-incident-follow-up-actions.ts';
import '@/ai/flows/ai-powered-reply-suggestions.ts';
import '@/ai/flows/student-academic-insight-generation.ts';
import '@/ai/flows/incident-severity-categorization.ts';
import '@/ai/flows/student-risk-prediction.ts';
import '@/ai/flows/homework-generation-flow.ts';
import '@/ai/flows/question-paper-generation-flow.ts';
import '@/ai/flows/school-assistant-flow.ts';
