export interface ParsedImage {
  mimeType: string;
  base64: string;
  fileName: string;
}

export function prepareImage(file: Express.Multer.File): ParsedImage {
  return {
    mimeType: file.mimetype,
    base64: file.buffer.toString("base64"),
    fileName: file.originalname,
  };
}
