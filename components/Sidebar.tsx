import React, { useState } from 'react';
import { Home, Search, Layout, Download, User, LogOut } from 'lucide-react';
import { Logo } from './Logo';
import { useLanguage } from '../contexts/LanguageContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { tr } = useLanguage();

  const tabs = [
    { id: 'home', label: tr('nav.home'), icon: Home },
    { id: 'search', label: tr('nav.search'), icon: Search },
    { id: 'trail', label: tr('nav.trail'), icon: Layout },
    { id: 'downloads', label: tr('nav.downloads'), icon: Download },
    { id: 'profile', label: tr('nav.profile'), icon: User },
  ];

  return (
    <div
      className={`fixed left-0 top-0 h-full z-[100] flex flex-col transition-all duration-300 ease-in-out group outline-none ${
        isHovered
          ? 'w-[280px] bg-[#070E1A] border-r border-white/10 shadow-2xl'
          : 'w-[100px] bg-[#070E1A] border-r border-white/10'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsHovered(false);
        }
      }}
      tabIndex={0}
    >
      {/* Logo Area */}
      <div className={`h-24 flex items-center ${isHovered ? 'justify-start px-5' : 'justify-center'} transition-all duration-300 border-b border-white/10`}>
        {isHovered ? (
          <Logo inverted={true} className="h-10" />
        ) : (
          <div className="w-12 h-12 rounded-2xl bg-white/10 hover:bg-white/15 border border-[#E6B878]/30 flex items-center justify-center transition-all p-2 shadow-sm">
            <Logo variant="icon-only" className="w-full h-full" />
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 flex flex-col justify-center gap-2 px-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              aria-label={tab.label}
              className={`relative flex items-center gap-4 p-3.5 rounded-xl transition-all duration-200 group/item outline-none cursor-pointer ${
                isActive
                  ? 'text-white bg-[#2E5B1A] shadow-sm'
                  : 'text-white/75 hover:text-white hover:bg-white/10'
              } ${isHovered ? 'justify-start px-4' : 'justify-center'}`}
            >
              <div className="shrink-0">
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              </div>

              <span
                className={`text-sm font-bold tracking-wide whitespace-nowrap overflow-hidden transition-all duration-300 ${
                  isHovered ? 'opacity-100 max-w-[180px] translate-x-0' : 'opacity-0 max-w-0 -translate-x-4'
                }`}
              >
                {tab.label}
              </span>

              {isActive && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#F2D200] rounded-l-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 pb-8 border-t border-white/10">
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            aria-label={tr('nav.logout')}
            className={`flex items-center gap-4 p-3.5 rounded-xl text-white/70 hover:text-[#E63928] hover:bg-[#E63928]/10 transition-all w-full outline-none cursor-pointer ${
              isHovered ? 'justify-start px-4' : 'justify-center'
            }`}
          >
            <LogOut size={22} className="shrink-0" />
            <span
              className={`text-sm font-bold whitespace-nowrap overflow-hidden transition-all duration-300 ${
                isHovered ? 'opacity-100 max-w-[180px]' : 'opacity-0 max-w-0'
              }`}
            >
              {tr('nav.logout')}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
