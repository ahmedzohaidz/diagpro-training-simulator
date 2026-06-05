import type { AiProviderName } from "../../src/services/ai/types";
import { GeminiServerProvider } from "./gemini";
import { OpenAIServerProvider } from "./openai";
import type { ServerAiProvider } from "./types";

export function getServerAiProvider(provider: AiProviderName): ServerAiProvider {
  return provider === "openai" ? new OpenAIServerProvider() : new GeminiServerProvider();
}
