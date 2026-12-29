import React from 'react';
import { Logo } from './Logo';
import { useLanguage } from '../contexts/LanguageContext';

const Preloader: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 z-[999] bg-[#FFFFFF] flex flex-col items-center justify-center overflow-hidden">
      <div className="relative z-10 flex flex-col items-center px-6">
        <div className="relative mb-10 animate-logo-pulse">
          <Logo inverted={false} className="h-20 sm:h-24 w-auto" />
        </div>

        {/* Progress Bar using Innovation Foundation for Democracy brand colors */}
        <div className="flex flex-col items-center space-y-4">
          <div className="w-64 h-[4px] bg-[#F7F8F9] rounded-full overflow-hidden relative border border-[#1E1E1E]/5">
            <div className="h-full bg-gradient-to-r from-[#E6B878] via-[#B3781E] via-[#F2D200] via-[#E63928] to-[#2E5B1A] animate-load-progress" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#4A4A4A]">
            {t("Chargement de la plateforme...", 'Loading platform...')}
          </span>
        </div>
      </div>

      <style>{`
        @keyframes logo-pulse {
          0%, 100% { transform: scale(1); opacity: 0.96; }
          50% { transform: scale(1.03); opacity: 1; }
        }
        @keyframes load-progress {
          0% { width: 0%; }
          35% { width: 50%; }
          75% { width: 82%; }
          100% { width: 100%; }
        }
        .animate-logo-pulse {
          animation: logo-pulse 2.2s ease-in-out infinite;
        }
        .animate-load-progress {
          animation: load-progress 2.2s ease-in-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Preloader;
