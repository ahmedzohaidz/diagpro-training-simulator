import type { StorageProviderName } from "../../src/services/ai/types";
import { FirebaseCaseStorage } from "./firebase";
import { SupabaseCaseStorage } from "./supabase";
import type { ServerCaseStorageProvider } from "./types";

export function getServerCaseStorage(provider?: StorageProviderName): ServerCaseStorageProvider {
  const selected = provider ?? (process.env.VITE_STORAGE_PROVIDER as StorageProviderName | undefined) ?? "supabase";
  return selected === "firebase" ? new FirebaseCaseStorage() : new SupabaseCaseStorage();
}
