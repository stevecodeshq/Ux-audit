import { env } from "@/lib/env";
import { getZeroGptRuntimeSettings } from "@/lib/repositories/settings";

type ZeroGptResponse = {
  success?: boolean;
  data?: {
    is_ai_generated?: boolean;
    ai_percentage?: number;
    confidence_score?: number;
    detected_model?: string;
    isAI?: boolean;
    aiPercentage?: number;
    confidence?: number | string;
    detectedModels?: string[];
  };
  error?: string;
};

export type ZeroGptResult = {
  status: "skipped" | "completed" | "failed";
  probability: number | null;
  confidence: number | null;
  label: string | null;
  raw: unknown;
  error?: string;
};

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeConfidence(value: number | string | undefined) {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const lower = value.toLowerCase();
    if (lower === "high") {
      return 0.9;
    }
    if (lower === "medium") {
      return 0.6;
    }
    if (lower === "low") {
      return 0.3;
    }
  }

  return null;
}

export async function detectAiProbability(text: string): Promise<ZeroGptResult> {
  const settings = await getZeroGptRuntimeSettings();
  const apiKey = env.zeroGptApiKey || settings.decryptedKey;

  if (!settings.enabled || !apiKey || !text.trim()) {
    return {
      status: "skipped",
      probability: null,
      confidence: null,
      label: null,
      raw: null,
      error: !apiKey ? "ZeroGPT API key is not configured." : undefined
    };
  }

  let lastError = "ZeroGPT request failed.";

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(env.zeroGptApiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text,
          include_sentence_analysis: true
        }),
        cache: "no-store"
      });

      const json = (await response.json()) as ZeroGptResponse;

      if (!response.ok || json.success === false) {
        lastError = json.error || `ZeroGPT returned HTTP ${response.status}.`;
        throw new Error(lastError);
      }

      const data = json.data ?? {};
      const probability =
        typeof data.ai_percentage === "number"
          ? data.ai_percentage
          : typeof data.aiPercentage === "number"
            ? data.aiPercentage
            : null;
      const confidence = normalizeConfidence(
        typeof data.confidence_score === "number"
          ? data.confidence_score
          : data.confidence
      );
      const label =
        data.detected_model ||
        data.detectedModels?.[0] ||
        (typeof probability === "number"
          ? probability >= 50
            ? "Likely AI-assisted"
            : "Likely human-edited"
          : null);

      return {
        status: "completed",
        probability,
        confidence,
        label,
        raw: json
      };
    } catch (error) {
      lastError =
        error instanceof Error ? error.message : "Unknown ZeroGPT request error.";

      if (attempt < 3) {
        await sleep(attempt * 350);
      }
    }
  }

  return {
    status: "failed",
    probability: null,
    confidence: null,
    label: null,
    raw: null,
    error: lastError
  };
}
