import { useAuth } from "@/hooks/useAuth";

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-reverse space-x-4">
            <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-archive text-white text-lg"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">أرشيف مكتب مدير المرور</h1>
              <p className="text-sm text-gray-600">الإسكندرية</p>
            </div>
          </div>
          <div className="flex items-center space-x-reverse space-x-4">
            <div className="relative">
              <button className="bg-gray-100 p-2 rounded-lg hover:bg-gray-200 transition-colors duration-200">
                <i className="fas fa-bell text-gray-600"></i>
              </button>
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">3</span>
            </div>
            <div className="flex items-center space-x-reverse space-x-3">
              <div className="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center">
                {user?.profileImageUrl ? (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <i className="fas fa-user text-gray-600"></i>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user?.fullName || `${user?.firstName} ${user?.lastName}` || user?.username}
                </p>
                <p className="text-xs text-gray-600">
                  {user?.role === 'admin' ? 'مدير النظام' : 'مستخدم'}
                </p>
              </div>
              <button 
                onClick={() => window.location.href = '/api/logout'} 
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fas fa-sign-out-alt"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
