import { NavLink, useNavigate } from 'react-router-dom';
import {
  GraduationCap, LayoutDashboard, Users, Shield, UserCog,
  FolderKanban, CheckSquare, Star, BarChart2, User, LogOut, X,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_CONFIG = {
  Admin: [
    {
      section: 'Overview',
      items: [{ label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' }],
    },
    {
      section: 'Administration',
      items: [
        { label: 'Manage Roles',    icon: Shield,   to: '/admin/roles' },
        { label: 'Manage Users',    icon: Users,    to: '/admin/users' },
        { label: 'Role Assignment', icon: UserCog,  to: '/admin/role-users' },
      ],
    },
    {
      section: 'Project Management',
      items: [
        { label: 'Projects', icon: FolderKanban, to: '/projects' },
        { label: 'Tasks',    icon: CheckSquare,  to: '/tasks' },
        { label: 'Scores',   icon: Star,         to: '/scores' },
        { label: 'Reports',  icon: BarChart2,    to: '/reports' },
      ],
    },
    {
      section: 'Account',
      items: [{ label: 'Profile', icon: User, to: '/profile' }],
    },
  ],
  Faculty: [
    {
      section: 'Overview',
      items: [{ label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' }],
    },
    {
      section: 'Project Management',
      items: [
        { label: 'My Projects', icon: FolderKanban, to: '/projects' },
        { label: 'Tasks',       icon: CheckSquare,  to: '/tasks' },
        { label: 'Scores & Remarks', icon: Star,    to: '/scores' },
        { label: 'Reports',     icon: BarChart2,    to: '/reports' },
      ],
    },
    {
      section: 'Account',
      items: [{ label: 'Profile', icon: User, to: '/profile' }],
    },
  ],
  Student: [
    {
      section: 'Overview',
      items: [{ label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' }],
    },
    {
      section: 'My Work',
      items: [
        { label: 'My Tasks',  icon: CheckSquare,  to: '/tasks' },
        { label: 'Scores',    icon: Star,         to: '/scores' },
      ],
    },
    {
      section: 'Account',
      items: [{ label: 'Profile', icon: User, to: '/profile' }],
    },
  ],
};

export default function Sidebar({ onClose }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const sections = NAV_CONFIG[role] ?? [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="h-full flex flex-col bg-indigo-950 text-white select-none">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-indigo-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center shadow-lg">
            <GraduationCap size={20} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white tracking-wide">SPMS</p>
            <p className="text-[10px] font-medium text-indigo-400 uppercase tracking-widest">
              {role} Panel
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1 rounded-md text-indigo-400 hover:text-white hover:bg-indigo-800 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-b border-indigo-800/60">
        <div className="flex items-center gap-3">
          <img
            src={user?.profilePicturePath}
            alt={user?.fullName}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
            <p className="text-[11px] text-indigo-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Nav sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {sections.map((section) => (
          <div key={section.section}>
            <p className="text-[10px] font-semibold text-indigo-500 uppercase tracking-widest px-2 mb-1.5">
              {section.section}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/dashboard'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `sidebar-item ${isActive ? 'sidebar-item-active' : 'sidebar-item-inactive'}`
                    }
                  >
                    <item.icon size={16} className="shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    <ChevronRight size={14} className="opacity-40" />
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-indigo-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-red-400
                     hover:bg-red-500/10 hover:text-red-300 transition-all duration-150"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
