import React, { useState } from 'react';
import { ChevronLeft, Download, CheckCircle, FileText, Loader2, Sparkles } from 'lucide-react';
import { Material } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import VirtualTutorAssistant from '../components/VirtualTutorAssistant';

interface PdfViewerScreenProps {
  material: Material;
  isDownloaded: boolean;
  onDownloadToggle: () => void;
  onBack: () => void;
}

const PdfViewerScreen: React.FC<PdfViewerScreenProps> = ({ material, isDownloaded, onDownloadToggle, onBack }) => {
  const { t } = useLanguage();
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showAiTutor, setShowAiTutor] = useState(false);

  const viewerUrl = `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(material.url)}`;

  const handleDownload = () => {
    if (isDownloaded) return;

    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      onDownloadToggle();
      
      const link = document.createElement('a');
      link.href = material.url;
      link.download = material.title;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#0B1524] flex flex-col animate-in slide-in-from-right duration-300">
      
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2 p-4 border-b border-white/10 bg-[#070E1A]/95 backdrop-blur-xl">
        <div className="flex items-center gap-3.5 overflow-hidden">
          <button 
            type="button"
            onClick={onBack}
            className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-all cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col overflow-hidden">
            <h1 className="text-xs md:text-sm font-bold text-white truncate pr-4 leading-none mb-1">{material.title}</h1>
            <span className="text-[9px] text-[#E6B878] font-bold uppercase tracking-wider">
              {t('Lecture et étude hors-ligne', 'Offline reading & study')}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAiTutor((prev) => !prev)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider bg-[#2E5B1A] hover:bg-[#376E20] text-white border border-[#E6B878]/40 transition-all cursor-pointer"
          >
            <Sparkles size={13} className="text-[#F2D200]" />
            <span className="hidden sm:inline">{t('Assistante IA', 'AI Assistant')}</span>
          </button>

          <button 
            type="button"
            onClick={handleDownload}
            disabled={isDownloading || isDownloaded}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              isDownloaded 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                : 'bg-[#E63928] text-white hover:bg-[#C92F20] shadow-lg'
            }`}
          >
            {isDownloading ? (
              <Loader2 size={13} className="animate-spin" />
            ) : isDownloaded ? (
              <>
                <CheckCircle size={13} /> 
                <span>{t('Enregistré', 'Saved')}</span>
              </>
            ) : (
              <>
                <Download size={13} /> 
                <span>{t('Télécharger', 'Download')}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* PDF Viewer */}
      <div className="flex-1 bg-[#122036] relative overflow-hidden">
        {!isIframeLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B1524] z-20">
            <div className="relative mb-4">
              <div className="w-14 h-14 border-2 border-[#2E5B1A]/20 rounded-full" />
              <div className="absolute inset-0 w-14 h-14 border-t-2 border-[#2E5B1A] rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <FileText size={18} className="text-[#E6B878]" />
              </div>
            </div>
            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest animate-pulse">
              {t('Chargement du support pédagogique...', 'Loading study material...')}
            </p>
          </div>
        )}
        
        <iframe 
          src={viewerUrl}
          className={`w-full h-full transition-opacity duration-500 ${isIframeLoaded ? 'opacity-100' : 'opacity-0'}`}
          title={material.title}
          frameBorder="0"
          onLoad={() => setIsIframeLoaded(true)}
        />

        {showAiTutor && (
          <div className="absolute inset-y-0 right-0 z-40 w-full sm:w-[440px] max-w-full bg-[#0B1524] border-l border-white/15 shadow-2xl p-3 animate-in slide-in-from-right duration-200">
            <VirtualTutorAssistant isFloating={true} onClose={() => setShowAiTutor(false)} />
          </div>
        )}
      </div>
      
      {isDownloaded && (
        <div className="bg-emerald-600 p-2 text-center">
          <p className="text-[10px] text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2">
            <CheckCircle size={12} />
            {t('Disponible hors-ligne dans vos téléchargements Innovation Foundation for Democracy', 'Available offline in your Innovation Foundation for Democracy downloads')}
          </p>
        </div>
      )}
    </div>
  );
};

export default PdfViewerScreen;
