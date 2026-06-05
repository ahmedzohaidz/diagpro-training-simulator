import type { AiProviderName, StorageProviderName } from "./ai/types";

export interface AppSettings {
  aiProvider: AiProviderName;
  storageProvider: StorageProviderName;
}

const SETTINGS_KEY = "diagpro.phase2.settings";

export function getAppSettings(): AppSettings {
  const defaults: AppSettings = {
    aiProvider: import.meta.env.VITE_AI_PROVIDER === "openai" ? "openai" : "gemini",
    storageProvider: import.meta.env.VITE_STORAGE_PROVIDER === "firebase" ? "firebase" : "supabase",
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...defaults, ...(JSON.parse(raw) as Partial<AppSettings>) } : defaults;
  } catch {
    return defaults;
  }
}

export function saveAppSettings(settings: AppSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
