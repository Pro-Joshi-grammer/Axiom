import type { Graph, GraphNode, InstructResponse } from './types.js';

const cats = ['compute', 'database', 'storage', 'serverless', 'cdn', 'load_balancer'];
const providers = ['aws', 'azure', 'gcp'];
const tiers = ['small', 'medium', 'large'];

const fallback: Graph = {
  nodes: [
    { id: 'app', category: 'compute', provider: 'aws', tier: 'medium', label: 'App Server' },
    { id: 'db', category: 'database', provider: 'aws', tier: 'small', label: 'Primary Database' },
    { id: 'store', category: 'storage', provider: 'aws', tier: 'small', label: 'Object Storage' },
  ],
  edges: [
    { from: 'app', to: 'db' },
    { from: 'app', to: 'store' },
  ],
};

export const getFallback = () => structuredClone(fallback);

export function valid(x: any): x is Graph {
  return (
    !!x &&
    Array.isArray(x.nodes) &&
    Array.isArray(x.edges) &&
    x.nodes.length >= 3 &&
    x.nodes.length <= 7 &&
    x.nodes.every(
      (n: any) =>
        n &&
        typeof n.id === 'string' &&
        typeof n.label === 'string' &&
        cats.includes(n.category) &&
        providers.includes(n.provider) &&
        tiers.includes(n.tier)
    ) &&
    x.edges.every((e: any) => x.nodes.some((n: GraphNode) => n.id === e.from) && x.nodes.some((n: GraphNode) => n.id === e.to))
  );
}

export function validInstruct(x: any): x is InstructResponse {
  return (
    !!x &&
    typeof x.explanation === 'string' &&
    (!x.graph || valid(x.graph)) &&
    (!x.findings ||
      (Array.isArray(x.findings) &&
        x.findings.every(
          (f: any) =>
            typeof f.severity === 'string' &&
            typeof f.nodeId === 'string' &&
            typeof f.issue === 'string' &&
            typeof f.suggestion === 'string'
        )))
  );
}

export function validReview(x: any): boolean {
  return !!x &&
    typeof x.overallScore === 'number' &&
    Array.isArray(x.scores) &&
    Array.isArray(x.findings) &&
    Array.isArray(x.evolution) &&
    Array.isArray(x.recommendations) &&
    typeof x.assumptions === 'string';
}

// Extract JSON from a response that might be wrapped in markdown code blocks or have preamble text.
// Prefer objects over arrays since our responses are always JSON objects.
function extractJson(text: string): string | null {
  // Try to find JSON inside ```json ... ``` or ``` ... ``` blocks
  const blockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (blockMatch) return blockMatch[1].trim();

  // Try to find the first { ... } balanced block
  const startBrace = text.indexOf('{');
  const startBracket = text.indexOf('[');
  if (startBrace === -1 && startBracket === -1) return null;

  // Prefer object braces over arrays
  let start = -1;
  if (startBrace !== -1 && startBracket !== -1) {
    start = Math.min(startBrace, startBracket);
    // But if both exist, prefer the one that starts the actual JSON
    // If [ comes before {, check if there's a { before the closing ]
    if (startBracket < startBrace) {
      const endBracket = text.indexOf(']', startBracket);
      if (endBracket !== -1 && startBrace > endBracket) {
        // The { is after the array closes, so the array is just preamble
        start = startBrace;
      }
    }
  } else if (startBrace !== -1) {
    start = startBrace;
  } else {
    start = startBracket;
  }

  const endBrace = text.lastIndexOf('}');
  const endBracket = text.lastIndexOf(']');
  if (endBrace === -1 && endBracket === -1) return null;

  const end = Math.max(endBrace, endBracket);
  return text.slice(start, end + 1);
}

export async function callAPI(
  messages: { role: string; content: string }[],
  sessionId: string,
  validate?: (x: any) => boolean
) {
  const provider = process.env.AI_PROVIDER || 'gemini';

  if (provider === 'gemini') {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.log('[ai-contract] No GEMINI_API_KEY, returning fallback');
      return { graph: getFallback(), explanation: 'Offline fallback: no API key configured.' };
    }
    const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

    console.log(`[ai-contract] Calling Gemini with model ${model}, ${messages.length} messages`);

    let retry = '';
    let lastError: string = '';

    for (let i = 0; i < 2; i++) {
      try {
        const systemMessage = messages.find(m => m.role === 'system')?.content || '';
        let userMessage = messages.find(m => m.role === 'user')?.content || '';
        if (retry) {
          userMessage += `\n\nRetry correction: ${retry}`;
        }

        const body = JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: userMessage }]
            }
          ],
          systemInstruction: {
            parts: [{ text: systemMessage }]
          },
          generationConfig: {
            responseMimeType: 'application/json'
          }
        });

        const r = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(sessionId ? { 'X-Session-Id': sessionId } : {}),
          },
          body,
        });

        if (!r.ok) {
          const errText = await r.text();
          const errDetail = `HTTP ${r.status}: ${errText.slice(0, 500)}`;
          console.error(`[ai-contract] Gemini non-OK response: ${errDetail}`);
          lastError = `Gemini returned ${errDetail}`;
          retry = `Gemini returned error: ${errDetail}. Please try again.`;
          continue;
        }

        const data = await r.json() as any;
        const rawContent = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

        let x: any;
        try {
          const jsonText = extractJson(rawContent) || rawContent;
          x = JSON.parse(jsonText);
        } catch (parseErr: any) {
          const preview = rawContent.slice(0, 200);
          lastError = `JSON parse failed: ${parseErr.message}. Preview: ${preview}`;
          retry = `Your previous response was not valid JSON. I got this error: ${parseErr.message}. The content started with: ${preview}. Return valid raw JSON only.`;
          continue;
        }

        if (validate) {
          if (validate(x)) {
            return x;
          }
          const missing = [];
          if (typeof x.overallScore !== 'number') missing.push('overallScore');
          if (!Array.isArray(x.scores)) missing.push('scores');
          if (!Array.isArray(x.findings)) missing.push('findings');
          if (!Array.isArray(x.evolution)) missing.push('evolution');
          if (!Array.isArray(x.recommendations)) missing.push('recommendations');
          if (typeof x.assumptions !== 'string') missing.push('assumptions');
          lastError = `Validation failed. Missing fields: ${missing.join(', ')}`;
          retry = `Your previous response was invalid. It was missing or had invalid fields: ${missing.join(', ')}. Return valid raw JSON only.`;
          continue;
        }

        if (validInstruct(x)) {
          return x;
        }
        if (valid(x)) {
          return { graph: x, explanation: 'Architecture generated.' };
        }

        const missing = [];
        if (!x.explanation) missing.push('explanation');
        if (x.graph && !valid(x.graph)) missing.push('graph (invalid)');
        lastError = `Instruct validation failed. Missing: ${missing.join(', ')}`;
        retry = `Your previous response was invalid. It was missing fields: ${missing.join(', ')}.`;
      } catch (err: any) {
        lastError = `Error: ${err.message}`;
        retry = `Request failed: ${err.message}.`;
      }
    }

    console.error(`[ai-contract] All attempts exhausted. Last error: ${lastError}`);
    throw new Error(`AI response failed after 2 attempts. ${lastError}`);

  } else {
    // NVIDIA NIM (OpenAI compatible)
    const key = process.env.NVIDIA_API_KEY;
    if (!key) {
      console.log('[ai-contract] No NVIDIA_API_KEY, returning fallback');
      return { graph: getFallback(), explanation: 'Offline fallback: no API key configured.' };
    }

    const url = (process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1').replace(/\/$/, '') + '/chat/completions';
    const model = process.env.NVIDIA_MODEL || 'meta/llama-3.1-405b-instruct';

    console.log(`[ai-contract] Calling NVIDIA NIM at ${url} with model ${model}, ${messages.length} messages`);

    let retry = '';
    let lastError: string = '';

    for (let i = 0; i < 2; i++) {
      try {
        const body = JSON.stringify({
          model,
          messages: [...messages, ...(retry ? [{ role: 'user', content: retry }] : [])],
          temperature: 0,
          response_format: { type: 'json_object' },
        });

        const r = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + key,
            ...(sessionId ? { 'X-Session-Id': sessionId } : {}),
            'Content-Type': 'application/json',
          },
          body,
        });

        if (!r.ok) {
          const errText = await r.text();
          const errDetail = `HTTP ${r.status}: ${errText.slice(0, 500)}`;
          console.error(`[ai-contract] NVIDIA NIM non-OK response: ${errDetail}`);
          lastError = `NVIDIA NIM returned ${errDetail}`;
          retry = `NVIDIA NIM returned error: ${errDetail}. Please try again.`;
          continue;
        }

        const rawJson = await r.json() as any;
        const rawContent = rawJson.choices?.[0]?.message?.content || '';

        let x: any;
        try {
          const jsonText = extractJson(rawContent) || rawContent;
          x = JSON.parse(jsonText);
        } catch (parseErr: any) {
          const preview = rawContent.slice(0, 200);
          lastError = `JSON parse failed: ${parseErr.message}. Preview: ${preview}`;
          retry = `Your previous response was not valid JSON. I got this error: ${parseErr.message}. Return valid raw JSON only.`;
          continue;
        }

        if (validate) {
          if (validate(x)) {
            return x;
          }
          const missing = [];
          if (typeof x.overallScore !== 'number') missing.push('overallScore');
          if (!Array.isArray(x.scores)) missing.push('scores');
          if (!Array.isArray(x.findings)) missing.push('findings');
          if (!Array.isArray(x.evolution)) missing.push('evolution');
          if (!Array.isArray(x.recommendations)) missing.push('recommendations');
          if (typeof x.assumptions !== 'string') missing.push('assumptions');
          lastError = `Validation failed. Missing fields: ${missing.join(', ')}`;
          retry = `Your previous response was invalid. It was missing or had invalid fields: ${missing.join(', ')}. Return valid raw JSON only.`;
          continue;
        }

        if (validInstruct(x)) {
          return x;
        }
        if (valid(x)) {
          return { graph: x, explanation: 'Architecture generated.' };
        }

        const missing = [];
        if (!x.explanation) missing.push('explanation');
        if (x.graph && !valid(x.graph)) missing.push('graph (invalid)');
        lastError = `Instruct validation failed. Missing: ${missing.join(', ')}`;
        retry = `Your previous response was invalid. It was missing fields: ${missing.join(', ')}.`;
      } catch (err: any) {
        lastError = `Error: ${err.message}`;
        retry = `Request failed: ${err.message}.`;
      }
    }

    console.error(`[ai-contract] All attempts exhausted. Last error: ${lastError}`);
    throw new Error(`AI response failed after 2 attempts. ${lastError}`);
  }
}
