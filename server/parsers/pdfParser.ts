import pdfParse from "pdf-parse";

export interface ParsedPdf {
  text: string;
  detectedCodes: string[];
  systems: string[];
  weakExtraction: boolean;
}

export async function parseAutelPdf(buffer: Buffer): Promise<ParsedPdf> {
  const parsed = await pdfParse(buffer);
  const text = parsed.text.trim();
  const detectedCodes = Array.from(new Set(text.toUpperCase().match(/\b[PCBU]\d{4}\b/g) ?? []));
  const systems = Array.from(
    new Set(
      ["Engine", "Transmission", "ABS", "Airbag", "BCM", "HVAC", "EPS", "TCM"].filter((system) =>
        text.toLowerCase().includes(system.toLowerCase()),
      ),
    ),
  );

  return {
    text,
    detectedCodes,
    systems,
    weakExtraction: text.length < 80,
  };
}
