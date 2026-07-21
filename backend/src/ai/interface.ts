export interface AiInstructRequest {
  graph?: any;
  instruction: string;
}

export interface AiInstructResponse {
  explanation: string;
  graph?: any;
  findings?: { issue: string; suggestion: string }[];
}

export interface AiProvider {
  name: string;
  instruct(req: AiInstructRequest): Promise<AiInstructResponse>;
  explainNode(category: string, provider: string, tier: string, label?: string): Promise<{ explanation: string }>;
}
