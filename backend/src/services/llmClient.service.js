
const AppError = require("../utils/AppError");

const NVIDIA_API_URL =
  "https://integrate.api.nvidia.com/v1/chat/completions";

function extractJsonText(rawText) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed) return "";

  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

function createLlmClient({
  fetchImpl = global.fetch,
  apiKey = process.env.NVIDIA_API_KEY,
  defaultModel = process.env.NVIDIA_MODEL,
} = {}) {
  function isConfigured() {
    return Boolean(apiKey && String(apiKey).trim());
  }

  /**
   * Call NVIDIA NIM Chat Completions and parse a strict JSON object.
   */
  async function generateJson({
    systemPrompt,
    userPrompt,
    model = defaultModel,
    temperature = 0.2,
    maxTokens = 1500,
  }) {
    const activeKey = apiKey || process.env.NVIDIA_API_KEY;
    const activeModel = model || process.env.NVIDIA_MODEL;

    if (!activeKey || !String(activeKey).trim()) {
      throw new AppError(
        "NVIDIA_API_KEY is not configured in the environment",
        503
      );
    }

    if (!activeModel) {
      throw new AppError(
        "NVIDIA_MODEL is not configured in the environment",
        503
      );
    }

    const effectiveMaxTokens = Math.max(Number(maxTokens) || 1500, 1500);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetchImpl(NVIDIA_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeKey.trim()}`,
        },
        body: JSON.stringify({
          model: activeModel,
          temperature,
          max_tokens: effectiveMaxTokens,
          chat_template_kwargs: { enable_thinking: false },
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg =
          body?.error?.message ||
          body?.detail ||
          body?.message ||
          `NVIDIA API returned HTTP ${response.status}`;

        throw new AppError(`LLM request failed: ${msg}`, 502);
      }

      const message = body?.choices?.[0]?.message;
      const rawText =
        (typeof message?.content === "string" && message.content.trim()) ||
        (typeof message?.reasoning_content === "string" &&
          message.reasoning_content.trim()) ||
        "";

      if (!rawText) {
        throw new AppError("LLM returned an empty response", 502);
      }

      let parsed;

      try {
        parsed = JSON.parse(extractJsonText(rawText));
      } catch (_parseErr) {
        throw new AppError("LLM returned invalid JSON output", 502);
      }

      return {
        data: parsed,
        usage: {
          promptTokens: body?.usage?.prompt_tokens || 0,
          completionTokens: body?.usage?.completion_tokens || 0,
          totalTokens: body?.usage?.total_tokens || 0,
          model: body?.model || activeModel,
        },
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    isConfigured,
    generateJson,
  };
}

const defaultLlmClient = createLlmClient();

module.exports = {
  createLlmClient,
  ...defaultLlmClient,
};
