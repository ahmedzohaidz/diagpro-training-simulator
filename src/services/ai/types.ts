export type AiProviderName = "gemini" | "openai";
export type StorageProviderName = "supabase" | "firebase";

export interface DiagnosticVehicle {
  make?: string;
  model?: string;
  year?: string;
  engine?: string;
  vin?: string;
}

export interface DiagnosticAIInput {
  provider: AiProviderName;
  vehicle: DiagnosticVehicle;
  dtcCodes: string[];
  symptoms: string;
  liveData: string;
  technicianNotes: string;
  system: string;
  technicianName?: string;
  extractedText?: string;
}

export interface AutelPdfInput {
  provider: AiProviderName;
  file: File;
  vehicle?: DiagnosticVehicle;
  technicianName?: string;
  notes?: string;
}

export interface ScreenshotInput {
  provider: AiProviderName;
  file: File;
  vehicle?: DiagnosticVehicle;
  technicianName?: string;
  notes?: string;
}

export interface DiagnosticAIResult {
  caseId?: string;
  createdAt: string;
  provider: AiProviderName;
  confidence: "low" | "medium" | "high";
  needsOfficialDiagram: boolean;
  vehicle: DiagnosticVehicle;
  detectedCodes: Array<{
    code: string;
    system: string;
    titleArabic: string;
    titleEnglish?: string;
    severity: 1 | 2 | 3 | 4 | 5;
    priority: number;
  }>;
  technicianReport: {
    quickSummary: string;
    mostLikelyCauses: string[];
    inspectionPlan: Array<{
      step: number;
      title: string;
      details: string;
      tool: "Autel MK900" | "Multimeter" | "Oscilloscope" | "Pressure Gauge" | "Visual Inspection" | "Other";
      expectedResult?: string;
      nextActionIfFail?: string;
    }>;
    liveDataToCheck: Array<{
      name: string;
      normalValue?: string;
      currentValue?: string;
      interpretation: string;
    }>;
    activeTests: Array<{
      name: string;
      purpose: string;
      expectedResponse: string;
      warning?: string;
    }>;
    specialFunctions: Array<{
      name: string;
      whenToUse: string;
      warning: string;
    }>;
    partsNotToReplaceBeforeTesting: string[];
    wiringChecks: string[];
    mechanicalChecks: string[];
    transmissionChecks?: string[];
    warnings: string[];
  };
  customerSummary: {
    shortExplanation: string;
    recommendedNextStep: string;
    riskIfIgnored: string;
    estimatedComplexity: "بسيط" | "متوسط" | "متقدم";
  };
  trainingQuiz: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  rawExtractedText?: string;
}

export interface AiProvider {
  analyzeDiagnosticCase(input: DiagnosticAIInput): Promise<DiagnosticAIResult>;
  analyzeAutelPdf(input: AutelPdfInput): Promise<DiagnosticAIResult>;
  analyzeScreenshot(input: ScreenshotInput): Promise<DiagnosticAIResult>;
}

export interface ServiceStatus {
  service: "gemini" | "openai" | "supabase" | "firebase";
  configured: boolean;
  connected: boolean;
  message: string;
}
