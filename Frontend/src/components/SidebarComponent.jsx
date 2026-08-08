import React from 'react'
import {
  LayoutDashboard,
  Video,
  TrendingUp,
  Folder,
  Settings,
  HelpCircle,
  LogOut,
  Film,
} from 'lucide-react';

function SidebarComponent({ isOpen, isMobile, onToggle }) {
  const getSidebarClasses = () => {
    let classes = 'sidebar-glass flex flex-col';

    if (isMobile) {
      if (isOpen) {
        classes += ' mobile-open';
      } else {
        classes += ' fully-closed';
      }
    } else {
      if (!isOpen) {
        classes += ' fully-closed';
      }
    }

    return classes;
  };

  return (
    <aside id="sidebar" className={getSidebarClasses()}>
      {/* Brand */}
      <div className="brand-wrap shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 flex-shrink-0">
          <Film className="text-white text-sm" size={18} />
        </div>
        <span className="text-white font-light text-lg tracking-tight whitespace-nowrap">
          Media<span className="font-medium text-indigo-300">·</span>hub
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto scroll-premium">
        <a href="#" className="nav-item active">
          <LayoutDashboard className="text-indigo-300" size={20} />
          <span className="text-gray-200 text-sm font-medium">Dashboard</span>
        </a>
        <a href="#" className="nav-item">
          <Video className="text-gray-400" size={20} />
          <span className="text-gray-400 text-sm font-medium">Uploads</span>
        </a>
        <a href="#" className="nav-item">
          <TrendingUp className="text-gray-400" size={20} />
          <span className="text-gray-400 text-sm font-medium">Analytics</span>
        </a>
        <a href="#" className="nav-item">
          <Folder className="text-gray-400" size={20} />
          <span className="text-gray-400 text-sm font-medium">Library</span>
        </a>
        <a href="#" className="nav-item">
          <Settings className="text-gray-400" size={20} />
          <span className="text-gray-400 text-sm font-medium">Settings</span>
        </a>
        <a href="#" className="nav-item">
          <HelpCircle className="text-gray-400" size={20} />
          <span className="text-gray-400 text-sm font-medium">Help</span>
        </a>
      </nav>

      {/* User */}
      <div className="user-wrap shrink-0">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs avatar-ring flex-shrink-0">
          <span>JD</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-gray-200 text-xs font-medium truncate">John Doe</p>
          <p className="text-gray-500 text-[10px] truncate">john@example.com</p>
        </div>
        <LogOut className="text-gray-500 text-xs ml-auto" size={14} />
      </div>
    </aside>
  );
};

export default SidebarComponent