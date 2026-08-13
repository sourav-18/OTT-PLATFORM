import React, { useState, useEffect, useCallback } from 'react';
import DashboardStatsComponent from './DashboardStatsComponent';
import VideoUploadComponent from './VideoUploadComponent';
import SidebarComponent from './SidebarComponent';

const STATS_DATA = {
  totalVideos: 23,
  storageUsed: '4.2 GB',
  totalViews: '1.8k',
  queueCount: 3,
};

const STATS_CHANGE = {
  totalVideos: '+12%',
  totalViews: '+8%',
};

import { Menu, Bell, CloudUpload } from 'lucide-react';
import ProcessingQueueListComponent from './ProcessingQueueListComponent';

function DashboardComponent() {
  // ---------- SIDEBAR STATE ----------
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [uploadFile, setUploadedFile] = useState(null);

  // ---------- SIDEBAR LOGIC ----------
  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  // Handle resize for responsive
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
      setIsSidebarOpen(window.innerWidth > 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar on mobile overlay click
  const handleOverlayClick = useCallback(() => {
    if (isMobile && isSidebarOpen) {
      setIsSidebarOpen(false);
    }
  }, [isMobile, isSidebarOpen]);

  // ---------- VIDEO UPLOAD HANDLERS ----------
  const handleVideoSelect = (file) => {
    console.log('Video selected:', file.name);
  };

  const handleUploaded = (file) => {
    setUploadedFile(file)
  };

  const getMainContentMargin = () => {
    if (isMobile) return '0';
    return isSidebarOpen ? '280px' : '0';
  };

  // ---------- RENDER ----------
  return (
    <div className="flex min-h-screen">
      {/* Overlay for mobile */}
      <div
        className={`overlay ${isMobile && isSidebarOpen ? 'show' : ''}`}
        onClick={handleOverlayClick}
      />

      {/* Sidebar */}
      <SidebarComponent
        isOpen={isSidebarOpen}
        isMobile={isMobile}
        onToggle={toggleSidebar}
      />

      {/* Main Content */}
      <main
        id="mainContent"
        className="flex-1 min-h-screen content-transition p-4 md:p-6 lg:p-8"
        style={{ marginLeft: getMainContentMargin() }}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="toggle-btn">
              <Menu size={18} />
            </button>
            <div>
              <h2 className="text-white text-xl font-light tracking-tight">Dashboard</h2>
              <p className="text-gray-500 text-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 inline-block"></span>
                welcome back, premium
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5 badge-glow">
              <CloudUpload className="text-indigo-300" size={12} />
              <span className="text-gray-300 text-[11px] font-medium">ready</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/60"></span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#1f2937] border border-white/5 flex items-center justify-center text-gray-300">
              <Bell size={16} />
            </div>
          </div>
        </div>

        {/* Stats */}
        <DashboardStatsComponent stats={STATS_DATA} changes={STATS_CHANGE} />

        {/* Video Upload */}
        <VideoUploadComponent
          onVideoSelect={handleVideoSelect}
          onUploaded={handleUploaded}
        />

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-5 mt-6 pt-3 border-t border-white/5 text-[10px] text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 inline-block"></span> premium
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-indigo-300/50">💾</span> 0 MB used
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-indigo-300/50">🕐</span> live
          </span>
        </div>
        <ProcessingQueueListComponent uploadFile={uploadFile} />
      </main>

      {/* ===== INLINE STYLES (same as before) ===== */}
      <style>{`
        /* premium glass + animations */
        .glass-panel {
          background: rgba(14, 18, 24, 0.82);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255, 255, 255, 0.03);
        }

        .sidebar-glass {
          background: rgba(8, 12, 18, 0.96);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-right: 1px solid rgba(255, 255, 255, 0.04);
          box-shadow: 8px 0 40px rgba(0, 0, 0, 0.7);
          transition: transform 0.35s cubic-bezier(0.2, 0, 0, 1), width 0.35s cubic-bezier(0.2, 0, 0, 1);
          width: 280px;
          overflow: hidden;
          height: 100vh;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 50;
        }

        .sidebar-glass.fully-closed {
          width: 0 !important;
          border-right: none;
          box-shadow: none;
          overflow: hidden;
        }

        .sidebar-glass.fully-closed * {
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s;
        }

        .sidebar-glass .nav-item {
          transition: all 0.2s cubic-bezier(0.2, 0, 0, 1);
          border-radius: 14px;
          padding: 0.65rem 1rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          border: 1px solid transparent;
          white-space: nowrap;
        }

        .sidebar-glass .nav-item:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: rgba(255, 255, 255, 0.06);
        }

        .sidebar-glass .nav-item.active {
          background: rgba(99, 102, 241, 0.12);
          border-color: rgba(99, 102, 241, 0.25);
          box-shadow: 0 0 24px rgba(99, 102, 241, 0.05);
        }

        .sidebar-glass .nav-item.active svg {
          color: #818cf8;
        }

        .sidebar-glass .nav-item.active span {
          color: #eef2f6;
        }

        .sidebar-glass .nav-item svg {
          width: 1.25rem;
          height: 1.25rem;
          flex-shrink: 0;
        }

        .content-transition {
          transition: margin-left 0.35s cubic-bezier(0.2, 0, 0, 1);
        }

        .badge-glow {
          box-shadow: 0 0 24px rgba(99, 102, 241, 0.08);
        }

        .scroll-premium::-webkit-scrollbar {
          width: 4px;
        }
        .scroll-premium::-webkit-scrollbar-track {
          background: #0e121a;
        }
        .scroll-premium::-webkit-scrollbar-thumb {
          background: #2b3444;
          border-radius: 20px;
        }
        .scroll-premium::-webkit-scrollbar-thumb:hover {
          background: #4b5a74;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 1.6rem;
          transition: all 0.2s;
        }

        .stat-card:hover {
          background: rgba(255, 255, 255, 0.035);
          border-color: rgba(255, 255, 255, 0.06);
        }

        .avatar-ring {
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
        }

        .toggle-btn {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.06);
          transition: all 0.2s;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          color: #b0c0d0;
          cursor: pointer;
          flex-shrink: 0;
        }

        .toggle-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(99, 102, 241, 0.3);
          color: white;
        }

        .brand-wrap {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          flex-shrink: 0;
        }

        .user-wrap {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1.25rem;
          border-top: 1px solid rgba(255, 255, 255, 0.04);
          flex-shrink: 0;
        }

        .overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          z-index: 40;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.35s ease;
        }

        .overlay.show {
          opacity: 1;
          pointer-events: auto;
        }

        @media (max-width: 1024px) {
          .sidebar-glass {
            transform: translateX(-100%);
            width: 280px !important;
          }

          .sidebar-glass.mobile-open {
            transform: translateX(0);
          }

          .sidebar-glass.fully-closed {
            transform: translateX(-100%) !important;
            width: 280px !important;
          }

          .sidebar-glass.fully-closed * {
            opacity: 1 !important;
            pointer-events: auto !important;
          }

          #mainContent {
            margin-left: 0 !important;
          }
        }

        @media (min-width: 1024px) {
          .sidebar-glass.fully-closed ~ #mainContent {
            margin-left: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};


export default DashboardComponent