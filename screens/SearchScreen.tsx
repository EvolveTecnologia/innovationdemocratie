import React, { useState, useMemo } from 'react';
import { Search, History, TrendingUp, X } from 'lucide-react';
import { Category } from '../types';
import { COURSES } from '../constants';
import CourseCard from '../components/CourseCard';
import { useLanguage } from '../contexts/LanguageContext';

interface SearchScreenProps {
  onCourseClick: (id: string) => void;
}

const SearchScreen: React.FC<SearchScreenProps> = ({ onCourseClick }) => {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');

  const categories = Object.values(Category);

  const filteredCourses = useMemo(() => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return COURSES.filter(
      (course) =>
        course.title.toLowerCase().includes(lowerQuery) ||
        course.category.toLowerCase().includes(lowerQuery) ||
        course.instructor.toLowerCase().includes(lowerQuery)
    );
  }, [query]);

  const trending = [
    t('Gestion de Projet Agile', 'Agile Project Management'),
    t('Intelligence Artificielle & Outils', 'Artificial Intelligence & Tools'),
    t('Leadership & Gouvernance en Afrique', 'Leadership & Governance in Africa'),
    t('Anglais des Affaires Internationales', 'International Business English'),
  ];

  const categoryStyles = [
    'bg-[#122036] border border-white/15 text-white',
    'bg-[#2E5B1A] text-white',
    'bg-[#B3781E] text-white',
    'bg-[#E63928] text-white',
    'bg-[#E6B878] text-[#0B1524]',
    'bg-[#F2D200] text-[#0B1524]',
  ];

  return (
    <div className="min-h-screen bg-[#0B1524] text-white px-6 md:px-14 pt-12 md:pt-16 pb-24 animate-in fade-in duration-500">
      {/* Search Header */}
      <div className="max-w-4xl mx-auto mb-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6B878] mb-2">
          {t('Catalogue IFD', 'IFD Catalog')}
        </p>
        <div className="relative group">
          <Search
            className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#F2D200] transition-colors"
            size={22}
          />
          <input
            type="text"
            placeholder={t("Que souhaitez-vous apprendre aujourd'hui ?", 'What would you like to learn today?')}
            className="w-full bg-[#122036] text-white py-4 md:py-5 pl-14 pr-14 rounded-2xl font-medium placeholder-slate-400 outline-none border border-white/15 focus:border-[#E6B878] focus:bg-[#182A46] transition-all text-base md:text-lg shadow-lg"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button
              type="button"
              aria-label={t('Effacer la recherche', 'Clear search')}
              onClick={() => setQuery('')}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#E63928] cursor-pointer"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {!query ? (
        <div className="max-w-6xl mx-auto space-y-14 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <section className="bg-[#122036] rounded-2xl border border-white/10 p-6 shadow-lg">
              <h2 className="text-xs font-bold text-[#E6B878] uppercase tracking-[0.18em] mb-4 flex items-center gap-2">
                <History size={16} className="text-[#F2D200]" /> {t('Recherches Fréquentes', 'Frequent Searches')}
              </h2>
              <div className="flex flex-wrap gap-2">
                {['durabilité', 'leadership', 'python', 'anglais', 'gestion', 'finance', 'agroalimentaire'].map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="px-4 py-2 bg-[#182A46] border border-white/10 rounded-xl text-xs font-bold text-slate-100 hover:bg-[#2E5B1A] hover:text-white hover:border-[#2E5B1A] transition-colors cursor-pointer capitalize"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-[#122036] rounded-2xl border border-white/10 p-6 shadow-lg">
              <h2 className="text-xs font-bold text-[#E6B878] uppercase tracking-[0.18em] mb-4 flex items-center gap-2">
                <TrendingUp size={16} className="text-[#E63928]" /> {t('Tendances', 'Trending')}
              </h2>
              <div className="space-y-1.5">
                {trending.map((item, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setQuery(item)}
                    className="w-full flex items-center gap-4 py-2.5 px-3 rounded-xl hover:bg-[#182A46] transition-colors group text-left cursor-pointer"
                  >
                    <span className="text-lg font-black text-[#E6B878] group-hover:text-[#F2D200] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-white">{item}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <section>
            <h2 className="text-xs font-bold text-[#E6B878] uppercase tracking-[0.18em] mb-4">
              {t('Explorer par Catégorie', 'Explore by Category')}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {categories.slice(0, 6).map((cat, idx) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setQuery(cat)}
                  className={`aspect-video rounded-2xl p-4 flex items-end text-left cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 shadow-md ${
                    categoryStyles[idx % categoryStyles.length]
                  }`}
                >
                  <span className="text-xs font-extrabold uppercase tracking-wide leading-tight">{cat}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="animate-in fade-in duration-300 max-w-7xl mx-auto">
          <h2 className="text-slate-300 text-xs font-bold uppercase tracking-[0.18em] mb-8 border-b border-white/10 pb-3">
            {t('Résultats pour', 'Results for')}{' '}
            <span className="text-white font-black">"{query}"</span> ({filteredCourses.length})
          </h2>

          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-y-8 gap-x-6">
              {filteredCourses.map((course) => (
                <CourseCard key={course.id} course={course} onClick={onCourseClick} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-[#122036] rounded-3xl border border-white/10">
              <div className="w-16 h-16 bg-[#182A46] rounded-2xl flex items-center justify-center mb-4 text-[#E6B878]">
                <Search size={28} />
              </div>
              <p className="text-lg font-bold text-white mb-1">{t('Aucun résultat trouvé', 'No results found')}</p>
              <p className="text-xs text-slate-300 max-w-sm">
                {t('Essayez des termes plus généraux ou explorez les catégories thématiques.', 'Try broader keywords or explore course categories.')}
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-6 text-white bg-[#2E5B1A] hover:bg-[#376E20] font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                {t('Effacer la recherche', 'Clear Search')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchScreen;
