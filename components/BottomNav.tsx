import React from 'react';
import { Home, Search, Layout, Download, User } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const { tr } = useLanguage();

  const tabs = [
    { id: 'home', label: tr('nav.home'), icon: Home },
    { id: 'search', label: tr('nav.search'), icon: Search },
    { id: 'trail', label: tr('nav.trailShort'), icon: Layout },
    { id: 'downloads', label: tr('nav.downloadsShort'), icon: Download },
    { id: 'profile', label: tr('nav.profileShort'), icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 w-full bg-[#070E1A]/95 backdrop-blur-md border-t border-white/10 z-50 flex justify-around items-center py-2 px-1 safe-area-inset-bottom md:hidden shadow-lg">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            type="button"
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            aria-label={tab.label}
            className={`flex flex-col items-center gap-1 transition-colors duration-200 min-w-0 px-1 cursor-pointer ${
              isActive ? 'text-white' : 'text-white/60'
            }`}
          >
            <Icon size={19} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-[#F2D200]' : ''} />
            <span className={`text-[9px] font-semibold truncate ${isActive ? 'text-white' : 'text-white/60'}`}>
              {tab.label}
            </span>
            {isActive && <div className="w-4 h-0.5 bg-[#E63928] rounded-full mt-0.5" />}
          </button>
        );
      })}
    </div>
  );
};

export default BottomNav;
