import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import DocumentPreview from "@/components/document/document-preview";

export default function Search() {
  const [searchFilters, setSearchFilters] = useState({
    textQuery: "",
    documentType: "",
    dateFrom: "",
    dateTo: "",
    source: "",
    keywords: "",
    folder: "",
    includeOCRText: true,
  });

  const [showPreview, setShowPreview] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);

  const { data: folders } = useQuery({
    queryKey: ["/api/folders"],
  });

  const { data: searchResults, refetch, isLoading } = useQuery({
    queryKey: ["/api/documents/search", searchFilters],
    enabled: false, // Don't run automatically
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    refetch();
  };

  const handlePreviewDocument = (document: any) => {
    setSelectedDocument(document);
    setShowPreview(true);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">البحث المتقدم</h2>
        <p className="text-gray-600">ابحث في جميع المستندات والنصوص المستخرجة</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Search Filters */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>فلاتر البحث</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <Label htmlFor="textQuery">البحث في النص</Label>
                  <Input
                    id="textQuery"
                    type="text"
                    className="text-right"
                    placeholder="ابحث في العناوين والمحتوى..."
                    value={searchFilters.textQuery}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, textQuery: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="documentType">نوع المستند</Label>
                  <Select 
                    value={searchFilters.documentType} 
                    onValueChange={(value) => setSearchFilters(prev => ({ ...prev, documentType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="جميع الأنواع" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-types">جميع الأنواع</SelectItem>
                      <SelectItem value="license">رخصة قيادة</SelectItem>
                      <SelectItem value="id">بطاقة شخصية</SelectItem>
                      <SelectItem value="birth">شهادة ميلاد</SelectItem>
                      <SelectItem value="passport">جواز سفر</SelectItem>
                      <SelectItem value="other">أخرى</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="dateFrom">من تاريخ</Label>
                  <Input
                    id="dateFrom"
                    type="date"
                    value={searchFilters.dateFrom}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="dateTo">إلى تاريخ</Label>
                  <Input
                    id="dateTo"
                    type="date"
                    value={searchFilters.dateTo}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="source">المصدر</Label>
                  <Input
                    id="source"
                    type="text"
                    className="text-right"
                    placeholder="مصدر المستند"
                    value={searchFilters.source}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, source: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="keywords">الكلمات المفتاحية</Label>
                  <Input
                    id="keywords"
                    type="text"
                    className="text-right"
                    placeholder="كلمات مفتاحية"
                    value={searchFilters.keywords}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, keywords: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="folder">المجلد</Label>
                  <Select 
                    value={searchFilters.folder} 
                    onValueChange={(value) => setSearchFilters(prev => ({ ...prev, folder: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="جميع المجلدات" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-folders">جميع المجلدات</SelectItem>
                      {folders?.map((folder: any) => (
                        <SelectItem key={folder.id} value={folder.id}>{folder.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-reverse space-x-2">
                  <Checkbox
                    id="includeOCR"
                    checked={searchFilters.includeOCRText}
                    onCheckedChange={(checked) => setSearchFilters(prev => ({ ...prev, includeOCRText: !!checked }))}
                  />
                  <Label htmlFor="includeOCR">البحث في النص المستخرج</Label>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <i className="fas fa-spinner fa-spin ml-2"></i>
                      جاري البحث...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-search ml-2"></i>
                      بحث
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Search Results */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>نتائج البحث</CardTitle>
                <div className="flex items-center space-x-reverse space-x-4">
                  <span className="text-sm text-gray-500">
                    {searchResults?.length || 0} نتيجة
                  </span>
                  <Select>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="الأحدث أولاً" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">الأحدث أولاً</SelectItem>
                      <SelectItem value="oldest">الأقدم أولاً</SelectItem>
                      <SelectItem value="name">حسب الاسم</SelectItem>
                      <SelectItem value="type">حسب النوع</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {searchResults?.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <i className="fas fa-search text-4xl mb-4"></i>
                    <p className="text-lg">لا توجد نتائج للبحث</p>
                    <p>جرب تعديل فلاتر البحث</p>
                  </div>
                )}
                
                {searchResults?.map((result: any) => (
                  <Card key={result.id} className="hover:bg-gray-50 cursor-pointer transition-colors duration-200">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-reverse space-x-2 mb-2">
                            <h4 className="text-lg font-semibold text-gray-900">{result.title}</h4>
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                              {result.type === 'license' ? 'رخصة قيادة' : 
                               result.type === 'id' ? 'بطاقة شخصية' : 
                               result.type === 'birth' ? 'شهادة ميلاد' : 
                               result.type === 'passport' ? 'جواز سفر' : 'أخرى'}
                            </span>
                          </div>
                          {result.source && (
                            <p className="text-gray-600 mb-2">المصدر: {result.source}</p>
                          )}
                          <p className="text-gray-500 text-sm mb-3">
                            التاريخ: {result.date ? new Date(result.date).toLocaleDateString('ar-EG') : 'غير محدد'} 
                            {result.keywords && ` | الكلمات المفتاحية: ${result.keywords}`}
                          </p>
                          
                          {/* OCR Text Preview with Highlighting */}
                          {result.ocrText && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                              <p className="text-sm text-gray-700">
                                <span className="font-medium">النص المستخرج:</span>
                                {` ${result.ocrText.substring(0, 150)}...`}
                              </p>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-reverse space-x-2 mr-4">
                          <div className="h-16 w-16 bg-red-100 rounded-lg flex items-center justify-center">
                            <i className={`fas ${result.mimeType?.includes('pdf') ? 'fa-file-pdf' : 'fa-file-image'} text-red-600 text-xl`}></i>
                          </div>
                          <div className="text-right text-sm text-gray-500">
                            <p>{result.mimeType?.split('/')[1]?.toUpperCase() || 'FILE'}</p>
                            <p>{Math.round(result.fileSize / 1024)} KB</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 flex justify-end space-x-reverse space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handlePreviewDocument(result)}>
                          <i className="fas fa-eye ml-1"></i>
                          معاينة
                        </Button>
                        <Button variant="outline" size="sm">
                          <i className="fas fa-download ml-1"></i>
                          تحميل
                        </Button>
                        <Button variant="outline" size="sm">
                          <i className="fas fa-print ml-1"></i>
                          طباعة
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Document Preview Modal */}
      {showPreview && (
        <DocumentPreview 
          document={selectedDocument} 
          onClose={() => setShowPreview(false)} 
        />
      )}
    </div>
  );
}
