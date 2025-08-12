import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function UploadDocument() {
  const [document, setDocument] = useState({
    title: "",
    type: "",
    source: "",
    date: "",
    keywords: "",
    folder: "",
  });
  
  const [ocrSettings, setOcrSettings] = useState({
    enabled: true,
    primaryLanguage: "ara",
    quality: "balanced",
  });
  
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: folders } = useQuery({
    queryKey: ["/api/folders"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiRequest("POST", "/api/documents", formData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "تم الرفع بنجاح",
        description: "تم رفع المستند ومعالجته بنجاح",
      });
      // Reset form
      setDocument({
        title: "",
        type: "",
        source: "",
        date: "",
        keywords: "",
        folder: "",
      });
      setSelectedFiles(null);
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "غير مخول",
          description: "تم تسجيل الخروج. جاري إعادة التوجيه...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "خطأ في الرفع",
        description: "فشل في رفع المستند. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedFiles(e.target.files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedFiles || selectedFiles.length === 0) {
      toast({
        title: "لم يتم اختيار ملف",
        description: "يرجى اختيار ملف للرفع",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFiles[0]);
    formData.append("title", document.title);
    formData.append("type", document.type);
    formData.append("source", document.source);
    formData.append("date", document.date);
    formData.append("keywords", document.keywords);
    formData.append("folderId", document.folder === "no-folder" ? "" : document.folder);
    formData.append("enableOCR", ocrSettings.enabled.toString());
    formData.append("ocrLanguage", ocrSettings.primaryLanguage);
    formData.append("ocrQuality", ocrSettings.quality);

    uploadMutation.mutate(formData);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">رفع مستند جديد</h2>
        <p className="text-gray-600">ارفع المستندات من جهازك مباشرة</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Upload Area */}
            <div>
              <Label>اختر الملفات</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary hover:bg-primary/5 transition-colors duration-200 cursor-pointer">
                <div className="space-y-4">
                  <div className="mx-auto h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <i className="fas fa-cloud-upload-alt text-primary text-2xl"></i>
                  </div>
                  <div>
                    <label htmlFor="fileInput" className="cursor-pointer">
                      <p className="text-lg font-medium text-gray-900">اسحب الملفات هنا أو اضغط للاختيار</p>
                      <p className="text-gray-500">يدعم: PDF, JPG, PNG, TIFF (الحد الأقصى: 10MB)</p>
                    </label>
                  </div>
                  {selectedFiles && selectedFiles.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm text-green-600">
                        <i className="fas fa-check ml-1"></i>
                        تم اختيار: {selectedFiles[0].name}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.tiff"
                className="hidden"
                id="fileInput"
                onChange={handleFileSelect}
              />
            </div>

            {/* Document Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="title">عنوان المستند *</Label>
                <Input
                  id="title"
                  type="text"
                  required
                  className="text-right"
                  placeholder="أدخل عنوان المستند"
                  value={document.title}
                  onChange={(e) => setDocument(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="type">نوع المستند *</Label>
                <Select value={document.type} onValueChange={(value) => setDocument(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع المستند" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="license">رخصة قيادة</SelectItem>
                    <SelectItem value="id">بطاقة شخصية</SelectItem>
                    <SelectItem value="birth">شهادة ميلاد</SelectItem>
                    <SelectItem value="passport">جواز سفر</SelectItem>
                    <SelectItem value="other">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="source">المصدر</Label>
                <Input
                  id="source"
                  type="text"
                  className="text-right"
                  placeholder="مصدر المستند"
                  value={document.source}
                  onChange={(e) => setDocument(prev => ({ ...prev, source: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="date">التاريخ</Label>
                <Input
                  id="date"
                  type="date"
                  value={document.date}
                  onChange={(e) => setDocument(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="keywords">الكلمات المفتاحية</Label>
                <Input
                  id="keywords"
                  type="text"
                  className="text-right"
                  placeholder="كلمات مفتاحية مفصولة بفواصل"
                  value={document.keywords}
                  onChange={(e) => setDocument(prev => ({ ...prev, keywords: e.target.value }))}
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="folder">المجلد</Label>
                <Select value={document.folder} onValueChange={(value) => setDocument(prev => ({ ...prev, folder: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المجلد" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="no-folder">بدون مجلد</SelectItem>
                    {folders?.map((folder: any) => (
                      <SelectItem key={folder.id} value={folder.id}>{folder.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* OCR Options */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>خيارات التعرف على النص (OCR)</CardTitle>
                  <div className="flex items-center space-x-reverse space-x-2">
                    <Checkbox
                      id="enableOCRUpload"
                      checked={ocrSettings.enabled}
                      onCheckedChange={(checked) => setOcrSettings(prev => ({ ...prev, enabled: !!checked }))}
                    />
                    <Label htmlFor="enableOCRUpload">تفعيل OCR</Label>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>اللغة الأساسية</Label>
                    <Select 
                      value={ocrSettings.primaryLanguage} 
                      onValueChange={(value) => setOcrSettings(prev => ({ ...prev, primaryLanguage: value }))}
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
                    <Label>جودة التعرف</Label>
                    <Select 
                      value={ocrSettings.quality} 
                      onValueChange={(value) => setOcrSettings(prev => ({ ...prev, quality: value }))}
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
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-reverse space-x-4">
              <Button type="button" variant="outline">
                إلغاء
              </Button>
              <Button type="submit" disabled={uploadMutation.isPending}>
                {uploadMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin ml-2"></i>
                    جاري الرفع...
                  </>
                ) : (
                  <>
                    <i className="fas fa-upload ml-2"></i>
                    رفع ومعالجة
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
