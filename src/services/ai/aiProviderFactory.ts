import { GeminiClientProvider } from "./geminiProvider";
import { OpenAIClientProvider } from "./openaiProvider";
import type { AiProvider, AiProviderName } from "./types";

export function getAiProvider(provider: AiProviderName): AiProvider {
  return provider === "openai" ? new OpenAIClientProvider() : new GeminiClientProvider();
}
