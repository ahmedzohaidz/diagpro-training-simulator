import { z } from "zod";

const optionalText = z
  .string()
  .nullish()
  .transform((value) => value ?? undefined);

export const diagnosticAIResultSchema = z.object({
  caseId: optionalText,
  createdAt: z.string(),
  provider: z.enum(["gemini", "openai"]),
  confidence: z.enum(["low", "medium", "high"]),
  needsOfficialDiagram: z.boolean(),
  vehicle: z.object({
    make: optionalText,
    model: optionalText,
    year: optionalText,
    engine: optionalText,
    vin: optionalText,
  }),
  detectedCodes: z.array(
    z.object({
      code: z.string(),
      system: z.string(),
      titleArabic: z.string(),
      titleEnglish: optionalText,
      severity: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
      priority: z.number().int().min(1),
    }),
  ),
  technicianReport: z.object({
    quickSummary: z.string(),
    mostLikelyCauses: z.array(z.string()),
    inspectionPlan: z.array(
      z.object({
        step: z.number().int().min(1),
        title: z.string(),
        details: z.string(),
        tool: z.enum(["Autel MK900", "Multimeter", "Oscilloscope", "Pressure Gauge", "Visual Inspection", "Other"]),
        expectedResult: optionalText,
        nextActionIfFail: optionalText,
      }),
    ),
    liveDataToCheck: z.array(
      z.object({
        name: z.string(),
        normalValue: optionalText,
        currentValue: optionalText,
        interpretation: z.string(),
      }),
    ),
    activeTests: z.array(
      z.object({
        name: z.string(),
        purpose: z.string(),
        expectedResponse: z.string(),
        warning: optionalText,
      }),
    ),
    specialFunctions: z.array(
      z.object({
        name: z.string(),
        whenToUse: z.string(),
        warning: z.string(),
      }),
    ),
    partsNotToReplaceBeforeTesting: z.array(z.string()),
    wiringChecks: z.array(z.string()),
    mechanicalChecks: z.array(z.string()),
    transmissionChecks: z.array(z.string()).optional(),
    warnings: z.array(z.string()),
  }),
  customerSummary: z.object({
    shortExplanation: z.string(),
    recommendedNextStep: z.string(),
    riskIfIgnored: z.string(),
    estimatedComplexity: z.enum(["بسيط", "متوسط", "متقدم"]),
  }),
  trainingQuiz: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      correctIndex: z.number().int().min(0),
      explanation: z.string(),
    }),
  ),
  rawExtractedText: optionalText,
});

const text = { type: "string" };
const optionalString = { type: ["string", "null"] };

export const diagnosticAIJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    createdAt: text,
    provider: { type: "string", enum: ["gemini", "openai"] },
    confidence: { type: "string", enum: ["low", "medium", "high"] },
    needsOfficialDiagram: { type: "boolean" },
    vehicle: {
      type: "object",
      additionalProperties: false,
      properties: { make: optionalString, model: optionalString, year: optionalString, engine: optionalString, vin: optionalString },
      required: ["make", "model", "year", "engine", "vin"],
    },
    detectedCodes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          code: text,
          system: text,
          titleArabic: text,
          titleEnglish: optionalString,
          severity: { type: "integer", minimum: 1, maximum: 5 },
          priority: { type: "integer", minimum: 1 },
        },
        required: ["code", "system", "titleArabic", "titleEnglish", "severity", "priority"],
      },
    },
    technicianReport: {
      type: "object",
      additionalProperties: false,
      properties: {
        quickSummary: text,
        mostLikelyCauses: { type: "array", items: text },
        inspectionPlan: {
          type: "array",
          items: {
          type: "object",
          additionalProperties: false,
          properties: {
              step: { type: "integer" },
              title: text,
              details: text,
              tool: { type: "string", enum: ["Autel MK900", "Multimeter", "Oscilloscope", "Pressure Gauge", "Visual Inspection", "Other"] },
              expectedResult: optionalString,
              nextActionIfFail: optionalString,
            },
            required: ["step", "title", "details", "tool", "expectedResult", "nextActionIfFail"],
          },
        },
        liveDataToCheck: {
          type: "array",
          items: {
          type: "object",
          additionalProperties: false,
          properties: { name: text, normalValue: optionalString, currentValue: optionalString, interpretation: text },
            required: ["name", "normalValue", "currentValue", "interpretation"],
          },
        },
        activeTests: {
          type: "array",
          items: {
          type: "object",
          additionalProperties: false,
          properties: { name: text, purpose: text, expectedResponse: text, warning: optionalString },
            required: ["name", "purpose", "expectedResponse", "warning"],
          },
        },
        specialFunctions: {
          type: "array",
          items: {
          type: "object",
          additionalProperties: false,
          properties: { name: text, whenToUse: text, warning: text },
            required: ["name", "whenToUse", "warning"],
          },
        },
        partsNotToReplaceBeforeTesting: { type: "array", items: text },
        wiringChecks: { type: "array", items: text },
        mechanicalChecks: { type: "array", items: text },
        transmissionChecks: { type: "array", items: text },
        warnings: { type: "array", items: text },
      },
      required: [
        "quickSummary",
        "mostLikelyCauses",
        "inspectionPlan",
        "liveDataToCheck",
        "activeTests",
        "specialFunctions",
        "partsNotToReplaceBeforeTesting",
        "wiringChecks",
        "mechanicalChecks",
        "transmissionChecks",
        "warnings"
      ],
    },
    customerSummary: {
      type: "object",
      additionalProperties: false,
      properties: {
        shortExplanation: text,
        recommendedNextStep: text,
        riskIfIgnored: text,
        estimatedComplexity: { type: "string", enum: ["بسيط", "متوسط", "متقدم"] },
      },
      required: ["shortExplanation", "recommendedNextStep", "riskIfIgnored", "estimatedComplexity"],
    },
    trainingQuiz: {
      type: "array",
      items: {
      type: "object",
      additionalProperties: false,
      properties: { question: text, options: { type: "array", items: text }, correctIndex: { type: "integer" }, explanation: text },
        required: ["question", "options", "correctIndex", "explanation"],
      },
    },
    rawExtractedText: optionalString,
  },
  required: [
    "createdAt",
    "provider",
    "confidence",
    "needsOfficialDiagram",
    "vehicle",
    "detectedCodes",
    "technicianReport",
    "customerSummary",
    "trainingQuiz",
    "rawExtractedText"
  ],
};
