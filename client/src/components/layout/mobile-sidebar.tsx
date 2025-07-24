import { Link, useLocation } from "wouter";
import { AuthUser } from "../../types";
import { useState } from "react";
import { Menu, X } from "lucide-react";

interface MobileSidebarProps {
  user: AuthUser;
  onLogout: () => void;
}

export function MobileSidebar({ user, onLogout }: MobileSidebarProps) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    {
      path: "/",
      label: "Global Overview",
      icon: "fas fa-tachometer-alt",
      exact: true,
    },
    {
      path: "/sites",
      label: "Site Details", 
      icon: "fas fa-building",
    },
    {
      path: "/alerts",
      label: "Alerts",
      icon: "fas fa-bell",
    },
    {
      path: "/analytics",
      label: "Analytics",
      icon: "fas fa-chart-bar",
    },
  ];

  const dashboardItems = [
    {
      path: "/ceo/graphs",
      label: "CEO",
      icon: "fas fa-crown",
    },
    {
      path: "/director/overview",
      label: "Directeur",
      icon: "fas fa-building",
    },
    {
      path: "/dashboard/finance",
      label: "Finance",
      icon: "fas fa-dollar-sign",
    },
    {
      path: "/dashboard/production",
      label: "Production", 
      icon: "fas fa-users",
    },
    {
      path: "/dashboard/hr",
      label: "Ressources Humaines",
      icon: "fas fa-user-friends",
    },
  ];

  const isActive = (path: string, exact = false) => {
    if (exact) {
      return location === path;
    }
    return location.startsWith(path);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggleMobileMenu}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg border border-gray-200"
      >
        {isMobileMenuOpen ? (
          <X className="h-6 w-6 text-gray-600" />
        ) : (
          <Menu className="h-6 w-6 text-gray-600" />
        )}
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        w-64 bg-white shadow-lg border-r border-gray-200 fixed h-full z-40 transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-10
      `}>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-chart-line text-white text-lg"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">SHIVA</h1>
              <p className="text-xs text-gray-500">KPI Dashboard</p>
            </div>
          </div>
        </div>
        
        <nav className="mt-6">
          <div className="px-6 mb-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              DASHBOARDS
            </h3>
          </div>
          
          <ul className="space-y-1 px-3">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link href={item.path}>
                  <a
                    onClick={closeMobileMenu}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActive(item.path, item.exact)
                        ? "bg-primary text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <i className={`${item.icon} mr-3`}></i>
                    {item.label}
                  </a>
                </Link>
              </li>
            ))}
          </ul>

          <div className="px-6 mt-8 mb-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              DASHBOARDS SPÉCIALISÉS
            </h3>
          </div>
          
          <ul className="space-y-1 px-3">
            {dashboardItems.map((item) => (
              <li key={item.path}>
                <Link href={item.path}>
                  <a
                    onClick={closeMobileMenu}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActive(item.path)
                        ? "bg-primary text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <i className={`${item.icon} mr-3`}></i>
                    {item.label}
                  </a>
                </Link>
              </li>
            ))}
          </ul>

          <div className="px-6 mt-8 mb-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              SETTINGS
            </h3>
          </div>
          
          <ul className="space-y-1 px-3">
            <li>
              <button className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-100">
                <i className="fas fa-cog mr-3"></i>
                Configuration
              </button>
            </li>
            <li>
              <button className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-100">
                <i className="fas fa-users mr-3"></i>
                User Management
              </button>
            </li>
          </ul>
        </nav>

        {/* User Profile */}
        <div className="absolute bottom-0 w-full p-6 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <i className="fas fa-user text-white text-sm"></i>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{user.username}</p>
                <p className="text-xs text-gray-500">{user.role}</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Logout"
            >
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}