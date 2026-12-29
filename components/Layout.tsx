import React, { ReactNode, useState } from 'react';
import { LogOut } from 'lucide-react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import { NotificationCenter } from './NotificationCenter';
import { useLanguage } from '../contexts/LanguageContext';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout?: () => void;
  isMobile: boolean;
  hideNav?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onLogout, isMobile, hideNav }) => {
  const { tr } = useLanguage();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleSidebarLogoutRequest = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    onLogout?.();
  };

  const logoutModal = showLogoutConfirm ? (
    <div className="fixed inset-0 z-[240] flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#122036] border border-white/10 p-8 rounded-3xl w-full max-w-sm space-y-5 text-center shadow-2xl text-white">
        <div className="w-14 h-14 bg-[#E63928]/15 text-[#E63928] rounded-full flex items-center justify-center mx-auto border border-[#E63928]/30">
          <LogOut size={26} />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold uppercase tracking-tight">{tr('profile.logoutTitle')}</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {tr('profile.logoutDesc')}
          </p>
        </div>
        <div className="flex flex-col gap-2.5 pt-2">
          <button
            type="button"
            onClick={confirmLogout}
            className="w-full py-3.5 bg-[#E63928] hover:bg-[#C92F20] text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer"
          >
            {tr('profile.confirmLogout')}
          </button>
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(false)}
            className="w-full py-3.5 bg-[#182A46] hover:bg-white/15 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border border-white/10"
          >
            {tr('profile.cancel')}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (hideNav) return <>{children}</>;

  if (isMobile) {
    return (
      <div className="min-h-screen bg-[#0B1524] text-white pb-20">
        <div className="fixed top-3 right-3 z-[80]">
          <NotificationCenter />
        </div>
        {children}
        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
        {logoutModal}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1524] text-white flex overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={onLogout ? handleSidebarLogoutRequest : undefined}
      />

      <main className="flex-1 md:pl-[100px] transition-all duration-300 w-full relative z-0 overflow-y-auto h-screen hide-scrollbar bg-[#0B1524]">
        <div className="fixed top-4 right-5 z-[80]">
          <NotificationCenter />
        </div>
        {children}
      </main>
      {logoutModal}
    </div>
  );
};

export default Layout;
