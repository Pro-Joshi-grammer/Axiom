import { callAPI, getFallback, validReview } from './client.js';
import {
  buildSystemPrompt,
  buildReviewPrompt,
  buildArchitectPrompt,
  buildComparisonPrompt,
  buildExplainPrompt,
  isDesignIntent,
  isComparisonIntent,
} from './prompts.js';
import type { Graph, InstructResponse } from './types.js';

const message = (system: string, content: string) => [
  { role: 'system', content: system },
  { role: 'user', content },
];

export async function instruct(
  graph: Graph | undefined,
  instruction: string,
  sessionId: string
): Promise<InstructResponse> {
  // Pick the right prompt based on user intent
  let systemPrompt: string;
  if (isComparisonIntent(instruction)) {
    systemPrompt = buildComparisonPrompt(
      graph ? JSON.stringify(graph) : 'No current architecture. Build a standard architecture to compare.'
    );
  } else if (isDesignIntent(instruction) || !graph) {
    // Use the architect prompt for design/build requests or when no graph exists
    systemPrompt = buildArchitectPrompt();
  } else {
    systemPrompt = buildSystemPrompt();
  }

  const userContent = graph
    ? `Current architecture: ${JSON.stringify(graph)}\n\nInstruction: ${instruction}`
    : instruction;

  return callAPI(message(systemPrompt, userContent), sessionId);
}

export async function review(graph: Graph, sessionId: string): Promise<any> {
  const systemPrompt = buildReviewPrompt(JSON.stringify(graph));
  return callAPI(
    message(systemPrompt, 'Please review the architecture above and return the JSON review.'),
    sessionId,
    validReview
  );
}

export async function explainNode(
  category: string,
  provider: string,
  tier: string,
  label?: string,
  sessionId?: string
): Promise<{ explanation: string }> {
  const systemPrompt = buildExplainPrompt(category, provider, tier, label);
  return callAPI(
    message(systemPrompt, 'Explain why this service was chosen for this architecture.'),
    sessionId || ''
  );
}

export { getFallback };
