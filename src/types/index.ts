export type PageKey =
  | "dashboard"
  | "autel"
  | "dtc"
  | "electrical"
  | "transmission"
  | "liveData"
  | "activeTest"
  | "quiz"
  | "caseHistory"
  | "aiAssistant"
  | "autelReport"
  | "settings";

export type TrainingLevel = "مبتدئ" | "متوسط" | "متقدم";

export type VehicleSystem =
  | "Engine"
  | "Transmission"
  | "ABS"
  | "Airbag"
  | "BCM"
  | "HVAC"
  | "EPS";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TrainingCase {
  code: string;
  system: VehicleSystem;
  titleArabic: string;
  explanation: string;
  severity: 1 | 2 | 3 | 4 | 5;
  commonCauses: string[];
  inspectionSteps: string[];
  liveDataToCheck: string[];
  autelPath: string;
  warnings: string[];
  customerSummary: string;
  quiz: QuizQuestion;
  activeTestUse: string;
  specialFunctionUse: string;
  partsNotToReplaceBeforeInspection: string[];
}

export interface LiveDataScenario {
  id: string;
  name: string;
  description: string;
  values: Record<string, string | number>;
  analysis: string;
  abnormalKeys: string[];
  quiz: QuizQuestion;
}

export interface TransmissionScenario {
  id: string;
  title: string;
  symptoms: string[];
  possibleCodes: string[];
  liveDataRequired: string[];
  mechanicalChecks: string[];
  electricalChecks: string[];
  solenoidChecks: string[];
  fluidChecks: string[];
  pressureChecks: string[];
  valveBodyLikelihood: string;
  clutchPackLikelihood: string;
  decision: "كهربائي" | "ميكانيكي" | "هيدروليكي" | "برمجة";
  orderedChecks: string[];
}

export interface ActiveTestDefinition {
  id: string;
  name: string;
  goal: string;
  beforeTest: string[];
  expectedResult: string;
  defaultResult: string;
  likelyCauses: string[];
  correctCauseIndex: number;
  explanation: string;
}

export interface QuizScore {
  id: string;
  category: string;
  score: number;
  date: string;
}

export interface TrainingProgress {
  autelStep: number;
  completedCases: number;
  dtcTests: number;
  transmissionTests: number;
  scores: QuizScore[];
}

export interface DashboardStats {
  completedCases: number;
  averageScore: number;
  dtcTests: number;
  transmissionTests: number;
  level: TrainingLevel;
}

export interface CaseHistoryRecord {
  id: string;
  date: string;
  employeeName: string;
  vehicle: string;
  system: VehicleSystem;
  code: string;
  diagnosis: string;
  decision: string;
  status: "جديد" | "جاري" | "تم الحل" | "يحتاج مساعدة";
  trainingScore: number;
}

export interface DtcFormInput {
  manufacturer: string;
  model: string;
  year: string;
  engine: string;
  system: VehicleSystem;
  code: string;
  symptoms: string;
  liveData: string;
  notes: string;
}
