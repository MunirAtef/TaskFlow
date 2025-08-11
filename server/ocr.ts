// Mock OCR service for MVP
// In production, this would integrate with Tesseract.js or a real OCR service

export interface OCROptions {
  language: 'ara' | 'eng' | 'ara+eng';
  quality: 'fast' | 'balanced' | 'best';
}

export interface OCRResult {
  text: string;
  confidence: number;
  processingTime: number;
}

// Mock Arabic text samples for demonstration
const mockArabicTexts = [
  "جمهورية مصر العربية - وزارة الداخلية - رخصة قيادة مركبات آلية - الاسم: أحمد محمد عبد الله - الرقم القومي: 29012345678901 - تاريخ الانتهاء: 2025/12/31",
  "جمهورية مصر العربية - مصلحة الأحوال المدنية - بطاقة شخصية - الاسم: فاطمة أحمد محمد - الرقم القومي: 29508247800154 - العنوان: الإسكندرية",
  "شهادة ميلاد - اسم المولود: محمد أحمد علي - تاريخ الميلاد: 1990/05/15 - محل الميلاد: الإسكندرية - اسم الأب: أحمد علي محمد",
  "جواز سفر مصري - الاسم: سارة محمد حسن - رقم الجواز: A12345678 - تاريخ الإصدار: 2020/01/15 - تاريخ الانتهاء: 2025/01/14",
];

export async function processOCR(
  filePath: string, 
  options: OCROptions = { language: 'ara', quality: 'balanced' }
): Promise<OCRResult> {
  // Simulate processing time based on quality setting
  const processingTime = options.quality === 'fast' ? 1000 : 
                        options.quality === 'balanced' ? 2000 : 3000;
  
  await new Promise(resolve => setTimeout(resolve, processingTime));
  
  // Return mock Arabic text based on file type/name
  const randomText = mockArabicTexts[Math.floor(Math.random() * mockArabicTexts.length)];
  
  // Simulate confidence based on quality setting
  const baseConfidence = options.quality === 'fast' ? 0.75 : 
                        options.quality === 'balanced' ? 0.85 : 0.92;
  const confidence = baseConfidence + (Math.random() * 0.1 - 0.05); // ±5% variation
  
  return {
    text: randomText,
    confidence: Math.round(confidence * 100) / 100,
    processingTime
  };
}

export function isOCREnabled(): boolean {
  // In production, this would check if Tesseract or OCR service is available
  return true;
}

export async function preprocessImage(filePath: string): Promise<string> {
  // In production, this would enhance image quality for better OCR
  // For now, just return the original path
  return filePath;
}
