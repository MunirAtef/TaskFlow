import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

export default function ScanDocument() {
  const [scanSettings, setScanSettings] = useState({
    scanner: "Canon LiDE 300 (USB)",
    dpi: "300",
    colorMode: "color",
    pageSize: "a4",
    enableOCR: true,
    multiPage: false,
  });
  
  const [isScanning, setIsScanning] = useState(false);
  const [scannedPages, setScannedPages] = useState<string[]>([]);
  const { toast } = useToast();

  const handleStartScan = async () => {
    setIsScanning(true);
    
    // Simulate scanning process
    toast({
      title: "بدء المسح",
      description: "جاري المسح الضوئي...",
    });
    
    setTimeout(() => {
      setIsScanning(false);
      setScannedPages(["page1.jpg"]);
      toast({
        title: "تم المسح بنجاح",
        description: "تم مسح الصفحة بنجاح",
      });
    }, 3000);
  };

  const handleProcessScan = () => {
    toast({
      title: "معالجة المسح",
      description: "تم حفظ المستند بنجاح",
    });
    setScannedPages([]);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">مسح مستند جديد</h2>
        <p className="text-gray-600">امسح مستندات جديدة باستخدام الماسح الضوئي المتصل</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scanner Settings */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات المسح</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الماسح الضوئي</label>
                <Select value={scanSettings.scanner} onValueChange={(value) => setScanSettings(prev => ({ ...prev, scanner: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Canon LiDE 300 (USB)">Canon LiDE 300 (USB)</SelectItem>
                    <SelectItem value="HP ScanJet Pro 2500">HP ScanJet Pro 2500</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الدقة (DPI)</label>
                <Select value={scanSettings.dpi} onValueChange={(value) => setScanSettings(prev => ({ ...prev, dpi: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="150">150 DPI - جودة عادية</SelectItem>
                    <SelectItem value="300">300 DPI - جودة عالية</SelectItem>
                    <SelectItem value="600">600 DPI - جودة فائقة</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">نوع الألوان</label>
                <Select value={scanSettings.colorMode} onValueChange={(value) => setScanSettings(prev => ({ ...prev, colorMode: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="color">ملون</SelectItem>
                    <SelectItem value="grayscale">رمادي</SelectItem>
                    <SelectItem value="bw">أبيض وأسود</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الحجم</label>
                <Select value={scanSettings.pageSize} onValueChange={(value) => setScanSettings(prev => ({ ...prev, pageSize: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a4">A4</SelectItem>
                    <SelectItem value="letter">Letter</SelectItem>
                    <SelectItem value="auto">تحديد تلقائي</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-reverse space-x-2">
                <Checkbox 
                  id="enableOCR" 
                  checked={scanSettings.enableOCR}
                  onCheckedChange={(checked) => setScanSettings(prev => ({ ...prev, enableOCR: !!checked }))}
                />
                <label htmlFor="enableOCR" className="text-sm font-medium text-gray-700">تفعيل التعرف على النص (OCR)</label>
              </div>

              <div className="flex items-center space-x-reverse space-x-2">
                <Checkbox 
                  id="multiPage" 
                  checked={scanSettings.multiPage}
                  onCheckedChange={(checked) => setScanSettings(prev => ({ ...prev, multiPage: !!checked }))}
                />
                <label htmlFor="multiPage" className="text-sm font-medium text-gray-700">مسح متعدد الصفحات</label>
              </div>

              <Button className="w-full" onClick={handleStartScan} disabled={isScanning}>
                <i className="fas fa-scanner ml-2"></i>
                {isScanning ? "جاري المسح..." : "بدء المسح"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Preview Area */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>معاينة المسح</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center min-h-96">
                {isScanning ? (
                  <div className="space-y-4">
                    <div className="mx-auto h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-spinner fa-spin text-blue-600 text-2xl"></i>
                    </div>
                    <div>
                      <p className="text-lg font-medium text-gray-900">جاري المسح...</p>
                      <p className="text-gray-500">يرجى الانتظار</p>
                    </div>
                  </div>
                ) : scannedPages.length === 0 ? (
                  <div className="space-y-4">
                    <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-scanner text-gray-400 text-2xl"></i>
                    </div>
                    <div>
                      <p className="text-lg font-medium text-gray-900">جاهز للمسح</p>
                      <p className="text-gray-500">اضغط "بدء المسح" لبدء عملية المسح الضوئي</p>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[3/4] bg-gray-200 rounded flex items-center justify-center">
                    <i className="fas fa-file-image text-gray-400 text-4xl"></i>
                  </div>
                )}
              </div>

              {/* Scanned Pages Management */}
              {scannedPages.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-3">الصفحات الممسوحة</h4>
                  <div className="grid grid-cols-4 gap-4">
                    {scannedPages.map((page, index) => (
                      <div key={index} className="relative border border-gray-200 rounded-lg p-2">
                        <div className="aspect-[3/4] bg-gray-100 rounded flex items-center justify-center mb-2">
                          <i className="fas fa-file-image text-gray-400 text-lg"></i>
                        </div>
                        <p className="text-xs text-center text-gray-600">صفحة {index + 1}</p>
                        <div className="absolute top-1 left-1 flex space-x-1">
                          <button className="h-6 w-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600">
                            <i className="fas fa-times"></i>
                          </button>
                          <button className="h-6 w-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-blue-600">
                            <i className="fas fa-redo"></i>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-4 flex justify-between">
                    <Button variant="outline" onClick={handleStartScan}>
                      <i className="fas fa-plus ml-2"></i>
                      مسح صفحة أخرى
                    </Button>
                    <Button onClick={handleProcessScan}>
                      <i className="fas fa-check ml-2"></i>
                      معالجة ومتابعة
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
