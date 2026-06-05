import type { QuizScore, TrainingLevel } from "../types";

export function getLevel(score: number): TrainingLevel {
  if (score <= 50) return "مبتدئ";
  if (score <= 80) return "متوسط";
  return "متقدم";
}

export function getAverageScore(scores: QuizScore[]): number {
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((sum, item) => sum + item.score, 0) / scores.length);
}

export function scoreQuiz(correctAnswers: number, totalQuestions: number): number {
  if (totalQuestions === 0) return 0;
  return Math.round((correctAnswers / totalQuestions) * 100);
}

export function getStrongWeakAreas(scores: QuizScore[]): { strongest: string; weakest: string } {
  if (scores.length === 0) {
    return { strongest: "لا توجد بيانات", weakest: "لا توجد بيانات" };
  }

  const grouped = scores.reduce<Record<string, { total: number; count: number }>>((acc, score) => {
    acc[score.category] ??= { total: 0, count: 0 };
    acc[score.category].total += score.score;
    acc[score.category].count += 1;
    return acc;
  }, {});

  const ranked = Object.entries(grouped)
    .map(([category, value]) => ({
      category,
      average: value.total / value.count,
    }))
    .sort((a, b) => b.average - a.average);

  return {
    strongest: ranked[0]?.category ?? "لا توجد بيانات",
    weakest: ranked[ranked.length - 1]?.category ?? "لا توجد بيانات",
  };
}
