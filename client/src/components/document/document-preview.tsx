import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface DocumentPreviewProps {
  document: any;
  onClose: () => void;
}

export default function DocumentPreview({ document, onClose }: DocumentPreviewProps) {
  if (!document) return null;

  const isPDF = document.mimeType?.includes('pdf');
  const isImage = document.mimeType?.startsWith('image/');

  return (
    <Dialog open={!!document} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh]">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>معاينة المستند</DialogTitle>
            <div className="flex space-x-reverse space-x-2">
              <Button variant="outline" size="sm">
                <i className="fas fa-download ml-1"></i>
                تحميل
              </Button>
              <Button variant="outline" size="sm">
                <i className="fas fa-print ml-1"></i>
                طباعة
              </Button>
            </div>
          </div>
        </DialogHeader>
        
        <div className="flex-1 overflow-auto">
          {/* Document Info */}
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900">{document.title}</h3>
            <div className="text-sm text-gray-600 mt-2 grid grid-cols-2 gap-4">
              <p><span className="font-medium">النوع:</span> {document.type}</p>
              <p><span className="font-medium">الحجم:</span> {Math.round(document.fileSize / 1024)} KB</p>
              {document.source && <p><span className="font-medium">المصدر:</span> {document.source}</p>}
              {document.date && <p><span className="font-medium">التاريخ:</span> {new Date(document.date).toLocaleDateString('ar-EG')}</p>}
            </div>
          </div>

          {/* Document Viewer */}
          <div className="bg-gray-100 rounded-lg p-8 text-center h-96 flex items-center justify-center">
            {isPDF ? (
              <div className="space-y-4">
                <i className="fas fa-file-pdf text-red-500 text-6xl"></i>
                <p className="text-gray-600">معاينة PDF</p>
                <p className="text-sm text-gray-500">سيتم تنفيذ عارض PDF هنا</p>
              </div>
            ) : isImage ? (
              <div className="space-y-4">
                <i className="fas fa-file-image text-blue-500 text-6xl"></i>
                <p className="text-gray-600">معاينة الصورة</p>
                <p className="text-sm text-gray-500">سيتم عرض الصورة هنا</p>
              </div>
            ) : (
              <div className="space-y-4">
                <i className="fas fa-file text-gray-400 text-6xl"></i>
                <p className="text-gray-600">معاينة الملف</p>
                <p className="text-sm text-gray-500">نوع الملف غير مدعوم للمعاينة</p>
              </div>
            )}
          </div>

          {/* OCR Text */}
          {document.ocrText && (
            <div className="mt-4">
              <h4 className="font-semibold text-gray-900 mb-2">النص المستخرج (OCR)</h4>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-h-32 overflow-auto">
                <p className="text-sm text-gray-700 text-right leading-relaxed">
                  {document.ocrText}
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
