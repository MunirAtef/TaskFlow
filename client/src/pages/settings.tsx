import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const [settings, setSettings] = useState({
    applicationName: "أرشيف مكتب مدير المرور - الإسكندرية",
    documentsPath: "C:\\ArchiveAppData\\Documents",
    backupPath: "C:\\ArchiveAppData\\Backup",
    maxFileSize: "10",
    enableAutoBackup: true,
  });

  const [ocrSettings, setOcrSettings] = useState({
    defaultLanguage: "ara",
    defaultQuality: "balanced",
    enableByDefault: true,
    enablePreprocessing: false,
  });

  const [scanSettings, setScanSettings] = useState({
    defaultDPI: "300",
  });

  const [appearance, setAppearance] = useState({
    theme: "light",
    fontSize: "medium",
    fontFamily: "cairo",
    enableAnimations: true,
  });

  const { toast } = useToast();

  const handleSaveSettings = () => {
    toast({
      title: "تم حفظ الإعدادات",
      description: "تم حفظ جميع الإعدادات بنجاح",
    });
  };

  const handleResetSettings = () => {
    toast({
      title: "تم استعادة الإعدادات الافتراضية",
      description: "تم إعادة تعيين جميع الإعدادات للقيم الافتراضية",
    });
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">الإعدادات</h2>
        <p className="text-gray-600">إعدادات النظام والتطبيق</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Settings */}
        <Card>
          <CardHeader>
            <CardTitle>إعدادات النظام</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="applicationName">اسم التطبيق</Label>
              <Input
                id="applicationName"
                className="text-right"
                value={settings.applicationName}
                onChange={(e) => setSettings(prev => ({ ...prev, applicationName: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="documentsPath">مسار حفظ المستندات</Label>
              <div className="flex">
                <Input
                  id="documentsPath"
                  className="flex-1 rounded-l-none text-right"
                  value={settings.documentsPath}
                  onChange={(e) => setSettings(prev => ({ ...prev, documentsPath: e.target.value }))}
                />
                <Button variant="outline" className="rounded-r-none border-r-0">
                  <i className="fas fa-folder-open"></i>
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="backupPath">مسار النسخ الاحتياطي</Label>
              <div className="flex">
                <Input
                  id="backupPath"
                  className="flex-1 rounded-l-none text-right"
                  value={settings.backupPath}
                  onChange={(e) => setSettings(prev => ({ ...prev, backupPath: e.target.value }))}
                />
                <Button variant="outline" className="rounded-r-none border-r-0">
                  <i className="fas fa-folder-open"></i>
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="maxFileSize">الحد الأقصى لحجم الملف (MB)</Label>
              <Input
                id="maxFileSize"
                type="number"
                value={settings.maxFileSize}
                onChange={(e) => setSettings(prev => ({ ...prev, maxFileSize: e.target.value }))}
              />
            </div>

            <div className="flex items-center space-x-reverse space-x-2">
              <Checkbox
                id="enableBackup"
                checked={settings.enableAutoBackup}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, enableAutoBackup: !!checked }))}
              />
              <Label htmlFor="enableBackup">تفعيل النسخ الاحتياطي التلقائي</Label>
            </div>
          </CardContent>
        </Card>

        {/* OCR Settings */}
        <Card>
          <CardHeader>
            <CardTitle>إعدادات OCR</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>اللغة الافتراضية</Label>
              <Select 
                value={ocrSettings.defaultLanguage} 
                onValueChange={(value) => setOcrSettings(prev => ({ ...prev, defaultLanguage: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ara">العربية</SelectItem>
                  <SelectItem value="eng">الإنجليزية</SelectItem>
                  <SelectItem value="ara+eng">العربية + الإنجليزية</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>جودة المعالجة</Label>
              <Select 
                value={ocrSettings.defaultQuality} 
                onValueChange={(value) => setOcrSettings(prev => ({ ...prev, defaultQuality: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fast">سريع</SelectItem>
                  <SelectItem value="balanced">متوازن</SelectItem>
                  <SelectItem value="best">أفضل جودة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>DPI للمسح الضوئي</Label>
              <Select 
                value={scanSettings.defaultDPI} 
                onValueChange={(value) => setScanSettings(prev => ({ ...prev, defaultDPI: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="150">150 DPI</SelectItem>
                  <SelectItem value="300">300 DPI</SelectItem>
                  <SelectItem value="600">600 DPI</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-reverse space-x-2">
              <Checkbox
                id="autoOCR"
                checked={ocrSettings.enableByDefault}
                onCheckedChange={(checked) => setOcrSettings(prev => ({ ...prev, enableByDefault: !!checked }))}
              />
              <Label htmlFor="autoOCR">تفعيل OCR تلقائيًا للمستندات الجديدة</Label>
            </div>

            <div className="flex items-center space-x-reverse space-x-2">
              <Checkbox
                id="ocrPreprocessing"
                checked={ocrSettings.enablePreprocessing}
                onCheckedChange={(checked) => setOcrSettings(prev => ({ ...prev, enablePreprocessing: !!checked }))}
              />
              <Label htmlFor="ocrPreprocessing">تحسين الصورة قبل المعالجة</Label>
            </div>
          </CardContent>
        </Card>

        {/* Appearance Settings */}
        <Card>
          <CardHeader>
            <CardTitle>إعدادات المظهر</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>السمة (Theme)</Label>
              <Select 
                value={appearance.theme} 
                onValueChange={(value) => setAppearance(prev => ({ ...prev, theme: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">فاتح</SelectItem>
                  <SelectItem value="dark">داكن</SelectItem>
                  <SelectItem value="auto">تلقائي</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>حجم الخط</Label>
              <Select 
                value={appearance.fontSize} 
                onValueChange={(value) => setAppearance(prev => ({ ...prev, fontSize: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">صغير</SelectItem>
                  <SelectItem value="medium">متوسط</SelectItem>
                  <SelectItem value="large">كبير</SelectItem>
                  <SelectItem value="extra-large">كبير جداً</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>خط واجهة النظام</Label>
              <Select 
                value={appearance.fontFamily} 
                onValueChange={(value) => setAppearance(prev => ({ ...prev, fontFamily: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cairo">Cairo</SelectItem>
                  <SelectItem value="noto-sans">Noto Sans Arabic</SelectItem>
                  <SelectItem value="amiri">Amiri</SelectItem>
                  <SelectItem value="tajawal">Tajawal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-reverse space-x-2">
              <Checkbox
                id="animations"
                checked={appearance.enableAnimations}
                onCheckedChange={(checked) => setAppearance(prev => ({ ...prev, enableAnimations: !!checked }))}
              />
              <Label htmlFor="animations">تفعيل الحركات والتأثيرات</Label>
            </div>
          </CardContent>
        </Card>

        {/* Device Settings */}
        <Card>
          <CardHeader>
            <CardTitle>الأجهزة المتصلة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">الماسحات الضوئية</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-reverse space-x-2">
                    <i className="fas fa-scanner text-green-600"></i>
                    <span className="text-sm">Canon LiDE 300</span>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">متصل</span>
                  </div>
                  <Button variant="outline" size="sm">تكوين</Button>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">الطابعات</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-reverse space-x-2">
                    <i className="fas fa-print text-blue-600"></i>
                    <span className="text-sm">HP LaserJet Pro</span>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">متصل</span>
                  </div>
                  <Button variant="outline" size="sm">تكوين</Button>
                </div>
              </div>
            </div>

            <Button variant="outline" className="w-full">
              <i className="fas fa-sync-alt ml-2"></i>
              تحديث قائمة الأجهزة
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Save Settings */}
      <div className="mt-6 flex justify-end space-x-reverse space-x-4">
        <Button variant="outline" onClick={handleResetSettings}>
          استعادة الافتراضي
        </Button>
        <Button onClick={handleSaveSettings}>
          <i className="fas fa-save ml-2"></i>
          حفظ الإعدادات
        </Button>
      </div>
    </div>
  );
}
