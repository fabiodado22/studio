// src/ai/flows/dynamic-booking-field-reasoning.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow to determine if dynamic booking fields (number of guests, desired time) are required for an event.
 *
 * - `dynamicBookingFieldReasoning`:  A function that takes event details and booking information and returns a boolean indicating if dynamic fields are required.
 * - `DynamicBookingFieldReasoningInput`: The input type for the dynamicBookingFieldReasoning function.
 * - `DynamicBookingFieldReasoningOutput`: The return type for the dynamicBookingFieldReasoning function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DynamicBookingFieldReasoningInputSchema = z.object({
  eventDescription: z.string().describe('The description of the event.'),
  eventName: z.string().describe('The name of the event.'),
});

export type DynamicBookingFieldReasoningInput = z.infer<
  typeof DynamicBookingFieldReasoningInputSchema
>;

const DynamicBookingFieldReasoningOutputSchema = z.object({
  requiresDynamicFields: z
    .boolean()
    .describe(
      'Whether the event requires dynamic booking fields such as number of guests or desired time.'
    ),
  reasoning: z
    .string()
    .optional()
    .describe('The reasoning behind the decision.'),
});

export type DynamicBookingFieldReasoningOutput = z.infer<
  typeof DynamicBookingFieldReasoningOutputSchema
>;

export async function dynamicBookingFieldReasoning(
  input: DynamicBookingFieldReasoningInput
): Promise<DynamicBookingFieldReasoningOutput> {
  return dynamicBookingFieldReasoningFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dynamicBookingFieldReasoningPrompt',
  input: {schema: DynamicBookingFieldReasoningInputSchema},
  output: {schema: DynamicBookingFieldReasoningOutputSchema},
  prompt: `You are an AI assistant that helps determine if an event requires dynamic booking fields.

  Based on the event description and name, determine if the event requires additional information such as the number of guests or desired time.

  Event Name: {{eventName}}
  Event Description: {{eventDescription}}

  Return a JSON object with a boolean value for requiresDynamicFields and the reasoning behind the decision.
  Be brief.
  `,
});

const dynamicBookingFieldReasoningFlow = ai.defineFlow(
  {
    name: 'dynamicBookingFieldReasoningFlow',
    inputSchema: DynamicBookingFieldReasoningInputSchema,
    outputSchema: DynamicBookingFieldReasoningOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
