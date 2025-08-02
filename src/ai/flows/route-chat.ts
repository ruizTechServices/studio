// route-chat.ts
'use server';

/**
 * @fileOverview A flow that intelligently routes chat messages to the most appropriate LLM
 * based on the content of the prompt and the user's subscription tier.
 *
 * - routeChat - A function that handles the routing of chat messages to the most suitable LLM.
 * - RouteChatInput - The input type for the routeChat function.
 * - RouteChatOutput - The return type for the routeChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RouteChatInputSchema = z.object({
  message: z.string().describe('The chat message to be routed.'),
  tier: z.enum(['Standard', 'Reasoning']).describe('The subscription tier of the user.'),
});
export type RouteChatInput = z.infer<typeof RouteChatInputSchema>;

const RouteChatOutputSchema = z.object({
  model: z.string().describe('The model to use to respond to the message'),
});
export type RouteChatOutput = z.infer<typeof RouteChatOutputSchema>;

export async function routeChat(input: RouteChatInput): Promise<RouteChatOutput> {
  return routeChatFlow(input);
}

const pickModelTool = ai.defineTool({
  name: 'pickModel',
  description: 'Determines the most suitable LLM model based on the user tier and prompt content.',
  inputSchema: z.object({
    message: z.string().describe('The chat message content.'),
    tier: z.enum(['Standard', 'Reasoning']).describe('The user\u2019s subscription tier.'),
  }),
  outputSchema: z.string().describe('The name of the LLM model to use.'),
}, async (input) => {
  const {
    message,
    tier
  } = input;
  if (tier === 'Reasoning') {
    //For the reasoning tier, choose the best models
    const keywords = ['reasoning', 'complex', 'strategy', 'difficult'];
    if (keywords.some(keyword => message.toLowerCase().includes(keyword))) {
      return 'googleai/gemini-1.5-pro-001';
    } else {
      return 'openai/gpt-4o';
    }
  } else {
    //For the standard tier, choose from distilled models
    return 'googleai/gemini-2.0-flash';
  }
});

const routeChatPrompt = ai.definePrompt({
  name: 'routeChatPrompt',
  tools: [pickModelTool],
  input: {schema: RouteChatInputSchema},
  output: {schema: RouteChatOutputSchema},
  prompt: `Based on the user's tier ({ {{tier}} }) and message ({ {{message}} }), determine the best model to use. Use the pickModel tool to determine which model should be used.
`,
});

const routeChatFlow = ai.defineFlow(
  {
    name: 'routeChatFlow',
    inputSchema: RouteChatInputSchema,
    outputSchema: RouteChatOutputSchema,
  },
  async input => {
    const {output} = await routeChatPrompt(input);
    return output!;
  }
);
