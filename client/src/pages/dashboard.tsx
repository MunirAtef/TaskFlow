import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

type Statistics = {
  totalDocuments: number;
  todayScanned: number;
  ocrProcessed: number;
  activeUsers: number;
};

type Document = {
  id: string;
  title: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
};

type AuditLogEntry = {
  id: string;
  action: string;
  targetType: string;
  details: string;
  createdAt: string;
};

export default function Dashboard() {
  const { user } = useAuth();
  
  const { data: stats } = useQuery<Statistics>({
    queryKey: ["/api/statistics"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: recentDocuments } = useQuery<Document[]>({
    queryKey: ["/api/documents?limit=5"],
  });

  const { data: auditLog } = useQuery<AuditLogEntry[]>({
    queryKey: ["/api/audit-log?limit=5"],
  });

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">لوحة التحكم</h2>
        <p className="text-gray-600">نظرة عامة على النظام والمستندات</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-file-alt text-blue-600 text-xl"></i>
                </div>
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">إجمالي المستندات</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalDocuments || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-scanner text-green-600 text-xl"></i>
                </div>
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">تم مسحها اليوم</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.todayScanned || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-eye text-yellow-600 text-xl"></i>
                </div>
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">تمت معالجة OCR</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.ocrProcessed || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-users text-red-600 text-xl"></i>
                </div>
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">المستخدمين النشطين</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.activeUsers || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle>النشاطات الأخيرة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {auditLog?.map((activity, index) => (
                <div key={index} className="flex items-center space-x-reverse space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-upload text-blue-600 text-sm"></i>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.details}</p>
                    <p className="text-sm text-gray-500">{activity.action} - {activity.targetType}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(activity.createdAt).toLocaleDateString('ar-EG')}
                  </div>
                </div>
              )) || (
                <div className="text-center py-4 text-gray-500">
                  <i className="fas fa-inbox text-2xl mb-2"></i>
                  <p>لا توجد أنشطة حديثة</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle>المستندات الأحدث</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentDocuments?.map((document) => (
                <div key={document.id} className="flex items-center space-x-reverse space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <i className={`fas ${document.mimeType?.includes('pdf') ? 'fa-file-pdf' : 'fa-file-image'} text-red-600`}></i>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{document.title}</p>
                    <p className="text-sm text-gray-500">{document.mimeType?.toUpperCase()} - {Math.round(document.fileSize / 1024)} KB</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(document.createdAt).toLocaleDateString('ar-EG')}
                  </div>
                </div>
              )) || (
                <div className="text-center py-4 text-gray-500">
                  <i className="fas fa-folder-open text-2xl mb-2"></i>
                  <p>لا توجد مستندات</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
