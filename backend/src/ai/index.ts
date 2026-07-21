import type { AiProvider, AiInstructRequest, AiInstructResponse } from './interface.js';

export * from './interface.js';

export class GeminiProvider implements AiProvider {
  name = 'gemini';
  async instruct(req: AiInstructRequest): Promise<AiInstructResponse> {
    return {
      explanation: `AI recommendation (Gemini) for prompt: "${req.instruction}".`,
      graph: req.graph || undefined,
      findings: [{ issue: 'Optimized', suggestion: 'Workload optimized.' }],
    };
  }
  async explainNode(category: string, provider: string, tier: string, label?: string): Promise<{ explanation: string }> {
    return {
      explanation: `${label || category} (Gemini) running on ${provider.toUpperCase()} (${tier} tier).`,
    };
  }
}

export class NvidiaProvider implements AiProvider {
  name = 'nvidia';
  async instruct(req: AiInstructRequest): Promise<AiInstructResponse> {
    return {
      explanation: `AI recommendation (NVIDIA NIM) for prompt: "${req.instruction}".`,
      graph: req.graph || undefined,
      findings: [{ issue: 'Optimized', suggestion: 'Workload optimized.' }],
    };
  }
  async explainNode(category: string, provider: string, tier: string, label?: string): Promise<{ explanation: string }> {
    return {
      explanation: `${label || category} (NVIDIA NIM) running on ${provider.toUpperCase()} (${tier} tier).`,
    };
  }
}

const providerName = process.env.AI_PROVIDER || 'gemini';
let currentProvider: AiProvider =
  providerName === 'nvidia' || providerName === 'nvidia_nim' ? new NvidiaProvider() : new GeminiProvider();

export function getAiProvider(): AiProvider {
  return currentProvider;
}

export function setAiProvider(provider: AiProvider) {
  currentProvider = provider;
}
