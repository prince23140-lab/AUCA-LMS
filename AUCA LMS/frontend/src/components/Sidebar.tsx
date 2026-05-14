import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Book as BookIcon, 
  Users, 
  CheckCircle, 
  Clock,
  User as UserIcon,
  LayoutDashboard,
  Settings,
  Building2
} from 'lucide-react';

interface SidebarProps {
  role: 'ADMIN' | 'LIBRARIAN' | 'STUDENT';
}

/**
 * SIDEBAR COMPONENT
 * Provides the main navigation menu for the application.
 * Items are filtered based on the user's role (ADMIN, LIBRARIAN, STUDENT).
 */
const Sidebar: React.FC<SidebarProps> = ({ role }) => {
  const location = useLocation(); // Used to highlight the active menu item

  /**
   * NAVIGATION CONFIGURATION
   * Each item defines its name, route, icon, and visibility condition.
   */
  const menuItems = [
    { name: 'Dashboard', path: `/${role.toLowerCase()}`, icon: LayoutDashboard, show: true },
    { name: 'Books Catalog', path: `/${role.toLowerCase()}/books`, icon: BookIcon, show: true },
    { name: 'Manage Departments', path: '/admin/departments', icon: Building2, show: role === 'ADMIN' },
    { name: 'My Requests', path: '/student/my-requests', icon: Clock, show: role === 'STUDENT' },
    { name: 'Manage Requests', path: `/${role.toLowerCase()}/requests`, icon: CheckCircle, show: role !== 'STUDENT' },
    { name: 'Manage Students', path: `/${role.toLowerCase()}/students`, icon: Users, show: role !== 'STUDENT' },
    { name: 'Manage Librarians', path: '/admin/librarians', icon: UserIcon, show: role === 'ADMIN' },
    { name: 'Settings', path: `/${role.toLowerCase()}/settings`, icon: Settings, show: true },
  ];

  return (
    <aside className="w-72 bg-primary-dark flex flex-col fixed h-full z-20 shadow-2xl">
      {/* 1. SIDEBAR HEADER: Branding & Portal Badge */}
      <div className="p-8 border-b border-white/10 flex flex-col items-center bg-primary-dark/50 backdrop-blur-md">
        <div className="p-2 bg-white rounded-2xl mb-4 shadow-xl shadow-black/20">
          <img src="/logo.jpg" alt="Logo" className="h-16" />
        </div>
        <div className="text-center">
          <h2 className="font-bold text-white leading-tight text-lg">AUCA Library</h2>
          <span className="text-[10px] font-bold px-3 py-1 bg-white/10 text-white border border-white/20 rounded-full uppercase tracking-widest mt-2 inline-block">
            {role} Portal
          </span>
        </div>
      </div>

      {/* 2. NAVIGATION MENU: Dynamic links based on roles */}
      <nav className="flex-1 p-6 space-y-2 overflow-y-auto mt-4">
        {menuItems.filter(item => item.show).map((item) => (
          <Link 
            key={item.name}
            to={item.path}
            className={`flex items-center space-x-3 px-5 py-3.5 rounded-2xl transition-all group ${
              location.pathname === item.path 
              ? 'bg-white text-primary shadow-xl shadow-black/10 scale-105' // Active State
              : 'text-blue-100 hover:bg-white/10 hover:text-white'        // Idle State
            }`}
          >
            <item.icon size={20} className={location.pathname === item.path ? 'text-primary' : 'text-blue-300 group-hover:text-white'} />
            <span className="font-bold tracking-tight text-sm">{item.name}</span>
          </Link>
        ))}
      </nav>

      {/* 3. SIDEBAR FOOTER: Version info */}
      <div className="p-6">
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-center">
          <p className="text-[10px] text-blue-300 font-bold uppercase tracking-widest mb-1">AUCA LMS v1.0</p>
          <p className="text-[10px] text-blue-400">© 2024 AUCA Rwanda</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
