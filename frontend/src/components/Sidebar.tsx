import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Home, Car, Calendar, Users, BarChart3, LogOut, X } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { icon: Home, label: 'Dashboard', href: '/dashboard' },
    { icon: Car, label: 'Assets', href: '/assets' },
    { icon: Calendar, label: 'Reservations', href: '/reservations' },
  ];

  if (user?.role === 'ADMIN' || user?.role === 'MANAGER') {
    menuItems.push(
      { icon: Users, label: 'Users', href: '/users' },
      { icon: BarChart3, label: 'Reports', href: '/reports' }
    );
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed left-0 top-0 h-full w-64 bg-white border-r border-borderSoft z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-0
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-borderSoft">
            <h1 className="text-2xl font-bold text-primary">FleetOps</h1>
            <p className="text-sm text-gray-600 mt-1">Asset Management</p>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 p-4">
            <ul className="space-y-2">
              {menuItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="flex items-center space-x-3 px-4 py-3 rounded-xl text-textPrimary hover:bg-primarySoft transition-colors duration-200"
                    onClick={onClose}
                  >
                    <item.icon className="h-5 w-5" />
                    <span className="font-medium">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          
          {/* User section */}
          <div className="p-4 border-t border-borderSoft">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-textPrimary truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-600 truncate">
                  {user?.role}
                </p>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors duration-200"
            >
              <LogOut className="h-6 w-6 mr-2" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
