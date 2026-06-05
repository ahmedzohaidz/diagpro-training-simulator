import type { CaseHistoryRecord, DashboardStats, QuizScore, TrainingProgress } from "../types";
import { getAverageScore, getLevel } from "./scoring";

const PROGRESS_KEY = "diagpro.training.progress";
const CASES_KEY = "diagpro.training.caseHistory";

const defaultProgress: TrainingProgress = {
  autelStep: 0,
  completedCases: 0,
  dtcTests: 0,
  transmissionTests: 0,
  scores: [],
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getTrainingProgress(): TrainingProgress {
  return readJson<TrainingProgress>(PROGRESS_KEY, defaultProgress);
}

export function saveTrainingProgress(progress: TrainingProgress): void {
  writeJson(PROGRESS_KEY, progress);
}

export function updateTrainingProgress(update: Partial<TrainingProgress>): TrainingProgress {
  const next = { ...getTrainingProgress(), ...update };
  saveTrainingProgress(next);
  return next;
}

export function incrementProgressCounter(counter: "completedCases" | "dtcTests" | "transmissionTests"): void {
  const progress = getTrainingProgress();
  updateTrainingProgress({ [counter]: progress[counter] + 1 });
}

export function saveQuizScore(category: string, score: number): QuizScore {
  const progress = getTrainingProgress();
  const quizScore: QuizScore = {
    id: createId("score"),
    category,
    score,
    date: new Date().toISOString(),
  };
  updateTrainingProgress({
    scores: [quizScore, ...progress.scores].slice(0, 30),
  });
  return quizScore;
}

export function getDashboardStats(): DashboardStats {
  const progress = getTrainingProgress();
  const averageScore = getAverageScore(progress.scores);

  return {
    completedCases: progress.completedCases,
    averageScore,
    dtcTests: progress.dtcTests,
    transmissionTests: progress.transmissionTests,
    level: getLevel(averageScore),
  };
}

export function getCaseHistory(): CaseHistoryRecord[] {
  return readJson<CaseHistoryRecord[]>(CASES_KEY, []);
}

export function saveCaseHistory(records: CaseHistoryRecord[]): void {
  writeJson(CASES_KEY, records);
}

export function upsertCaseHistory(record: CaseHistoryRecord): CaseHistoryRecord[] {
  const records = getCaseHistory();
  const exists = records.some((item) => item.id === record.id);
  const next = exists
    ? records.map((item) => (item.id === record.id ? record : item))
    : [record, ...records];
  saveCaseHistory(next);
  return next;
}

export function deleteCaseHistory(id: string): CaseHistoryRecord[] {
  const next = getCaseHistory().filter((item) => item.id !== id);
  saveCaseHistory(next);
  return next;
}
