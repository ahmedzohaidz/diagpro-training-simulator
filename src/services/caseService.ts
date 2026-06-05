import { createId, upsertCaseHistory } from "./storage";
import { getCaseStorageProvider, uploadCaseAttachment, type CaseRecord } from "./storageProvider";
import type { DiagnosticAIResult } from "./ai/types";
import type { CaseHistoryRecord, VehicleSystem } from "../types";

interface SaveAiCaseInput {
  result: DiagnosticAIResult;
  technicianName?: string;
  symptoms?: string;
  liveData?: string;
  technicianNotes?: string;
  sourceType: "dtc" | "pdf" | "screenshot";
  fileName?: string;
  file?: File;
}

function systemForLocal(result: DiagnosticAIResult): VehicleSystem {
  const system = result.detectedCodes[0]?.system;
  const supported: VehicleSystem[] = ["Engine", "Transmission", "ABS", "Airbag", "BCM", "HVAC", "EPS"];
  return supported.includes(system as VehicleSystem) ? (system as VehicleSystem) : "Engine";
}

export async function saveAiDiagnosticCase(input: SaveAiCaseInput): Promise<{ local: true; cloud: boolean; message: string }> {
  const result = input.result;
  const vehicleName = [result.vehicle.make, result.vehicle.model, result.vehicle.year].filter(Boolean).join(" ") || "سيارة غير محددة";
  const localRecord: CaseHistoryRecord = {
    id: createId("ai-case"),
    date: new Date().toISOString().slice(0, 10),
    employeeName: input.technicianName || "فني التشخيص",
    vehicle: vehicleName,
    system: systemForLocal(result),
    code: result.detectedCodes.map((item) => item.code).join(", ") || "بدون كود",
    diagnosis: result.technicianReport.quickSummary,
    decision: result.customerSummary.recommendedNextStep,
    status: "جديد",
    trainingScore: result.confidence === "high" ? 90 : result.confidence === "medium" ? 75 : 50,
  };
  upsertCaseHistory(localRecord);

  const cloudRecord: CaseRecord = {
    technician_name: input.technicianName,
    provider: result.provider,
    vehicle_make: result.vehicle.make,
    vehicle_model: result.vehicle.model,
    vehicle_year: result.vehicle.year,
    vehicle_engine: result.vehicle.engine,
    vin: result.vehicle.vin,
    system: result.detectedCodes[0]?.system || "غير محدد",
    dtc_codes: result.detectedCodes.map((item) => item.code),
    symptoms: input.symptoms,
    live_data: input.liveData ? { text: input.liveData } : {},
    technician_notes: input.technicianNotes,
    ai_result: result,
    customer_summary: result.customerSummary.shortExplanation,
    status: "new",
    source_type: input.sourceType,
    file_url: input.fileName,
  };

  try {
    const saved = await getCaseStorageProvider().createCase(cloudRecord);
    if (input.file && saved.id) {
      try {
        await uploadCaseAttachment(saved.id, input.file);
      } catch {
        return { local: true, cloud: true, message: "تم حفظ الحالة محليًا وسحابيًا، لكن تعذر رفع المرفق." };
      }
    }
    return { local: true, cloud: true, message: "تم حفظ الحالة محليًا وفي التخزين السحابي." };
  } catch {
    return { local: true, cloud: false, message: "تم حفظ الحالة محليًا. التخزين السحابي غير متصل حاليًا." };
  }
}
