import { Link, useLocation } from "wouter";

const menuItems = [
  {
    path: "/",
    icon: "fas fa-tachometer-alt",
    label: "لوحة التحكم",
  },
  {
    path: "/scan",
    icon: "fas fa-scanner",
    label: "مسح مستند",
  },
  {
    path: "/upload",
    icon: "fas fa-upload",
    label: "رفع مستند",
  },
  {
    path: "/search",
    icon: "fas fa-search",
    label: "البحث المتقدم",
  },
  {
    path: "/folders",
    icon: "fas fa-folder-open",
    label: "إدارة المجلدات",
  },
  {
    path: "/users",
    icon: "fas fa-users",
    label: "إدارة المستخدمين",
  },
  {
    path: "/reports",
    icon: "fas fa-chart-bar",
    label: "التقارير",
  },
  {
    path: "/settings",
    icon: "fas fa-cog",
    label: "الإعدادات",
  },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <nav className="w-64 bg-white shadow-sm border-l border-gray-200 min-h-screen">
      <div className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location === item.path;
            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={`flex items-center space-x-reverse space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <i className={`${item.icon} w-5`}></i>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
