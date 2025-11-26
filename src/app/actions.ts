'use server';
import { dynamicBookingFieldReasoning, type DynamicBookingFieldReasoningInput } from '@/ai/flows/dynamic-booking-field-reasoning';

export async function checkDynamicFields(input: DynamicBookingFieldReasoningInput) {
  try {
    return await dynamicBookingFieldReasoning(input);
  } catch (error) {
    console.error('Error in GenAI flow:', error);
    // Fallback to a default behavior if AI fails
    return { requiresDynamicFields: false, reasoning: 'AI service unavailable.' };
  }
}
