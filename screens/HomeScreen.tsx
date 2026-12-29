import React, { useState, useEffect, useRef } from 'react';
import { COURSES } from '../constants';
import { Category } from '../types';
import CourseCard from '../components/CourseCard';
import { GraduationCap, Leaf, Cpu, Utensils, Briefcase, Globe, Check, Plus, Play } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useLanguage } from '../contexts/LanguageContext';

interface HomeScreenProps {
  onCourseClick: (id: string) => void;
  onCategoryClick: (category: Category) => void;
  myListIds?: string[];
  onToggleMyList?: (id: string) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onCourseClick, onCategoryClick, myListIds = [], onToggleMyList }) => {
  const { tr, t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const slides = [
    {
      id: 'formation-adultes-francais-maths',
      title: t('Renouveau Démocratique & Leadership', 'Democratic Renewal & Leadership'),
      subtitle: t('À la une', 'Featured'),
      description: t(
        'Développez les compétences analytiques, civiques et numériques clés pour conduire le changement en Afrique.',
        'Develop key analytical, civic, and digital skills to drive change across Africa.'
      ),
      image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1200&auto=format&fit=crop',
      category: t('Innovation Foundation for Democracy', 'Innovation Foundation for Democracy'),
    },
    {
      id: 'anglais-industrie-commerce',
      title: t('Anglais Professionnel & Diplomatie', 'Business English & Diplomacy'),
      subtitle: t('Langues', 'Languages'),
      description: t(
        'La langue internationale des affaires, de la recherche et du dialogue panafricain.',
        'The international language of business, research, and pan-African dialogue.'
      ),
      image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=1200&auto=format&fit=crop',
      category: t('Langues & Affaires', 'Languages & Business'),
    },
    {
      id: 'industrie-40-iot',
      title: t('Innovation Numérique & IA', 'Digital Innovation & AI'),
      subtitle: t('Technologie', 'Technology'),
      description: t(
        'Maîtrisez les outils numériques, la data et les technologies civiques de demain.',
        'Master digital tools, data, and the civic technologies of tomorrow.'
      ),
      image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1200&auto=format&fit=crop',
      category: t('Innovation Technologique', 'Technological Innovation'),
    },
    {
      id: 'gestion-environnementale-industrie',
      title: t('Environnement, Climat & RSE', 'Environment, Climate & CSR'),
      subtitle: t('Durabilité', 'Sustainability'),
      description: t(
        'Comprenez les normes écologiques, la transition énergétique et l\'impact socio-environnemental.',
        'Understand environmental standards, energy transition, and socio-environmental impact.'
      ),
      image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=1200&auto=format&fit=crop',
      category: t('Développement Durable', 'Sustainable Development'),
    },
  ];

  const categories = [
    { id: Category.Educacao, label: tr('home.cat.edu'), icon: GraduationCap, bg: 'bg-[#122036] hover:bg-[#182A46] border border-white/15', iconColor: 'text-[#E6B878]', textColor: 'text-white' },
    { id: Category.Idiomas, label: tr('home.cat.lang'), icon: Globe, bg: 'bg-[#B3781E] hover:bg-[#9E6818]', iconColor: 'text-white', textColor: 'text-white' },
    { id: Category.Sustentabilidade, label: tr('home.cat.sust'), icon: Leaf, bg: 'bg-[#2E5B1A] hover:bg-[#234714]', iconColor: 'text-[#F2D200]', textColor: 'text-white' },
    { id: Category.Tecnologia, label: tr('home.cat.tech'), icon: Cpu, bg: 'bg-[#E63928] hover:bg-[#C92F20]', iconColor: 'text-white', textColor: 'text-white' },
    { id: Category.Alimentos, label: tr('home.cat.food'), icon: Utensils, bg: 'bg-[#E6B878] hover:bg-[#D9A760]', iconColor: 'text-[#0B1524]', textColor: 'text-[#0B1524]' },
    { id: Category.Gestao, label: tr('home.cat.mgmt'), icon: Briefcase, bg: 'bg-[#F2D200] hover:bg-[#DEC100]', iconColor: 'text-[#0B1524]', textColor: 'text-[#0B1524]' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      } else {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
      }
    }
    touchStartX.current = null;
  };

  const CONTENT_PADDING = 'px-4 sm:px-6 md:px-10';

  const SectionRow = ({ title, category }: { title: string; category: Category }) => {
    const courses = COURSES.filter((c) => c.category === category);
    if (courses.length === 0) return null;

    return (
      <section className="group/section animate-in fade-in slide-in-from-bottom-4 duration-700 mb-6 md:mb-8">
        <div className={`flex items-center justify-between mb-3 ${CONTENT_PADDING}`}>
          <h2 className="text-sm md:text-base font-extrabold text-white tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => onCategoryClick(category)}
            className="text-xs font-bold text-[#E6B878] hover:text-[#F2D200] transition-colors cursor-pointer"
          >
            {t('Voir tout', 'See all')}
          </button>
        </div>
        <div className="relative">
          <div className={`flex gap-3 md:gap-5 overflow-x-auto hide-scrollbar py-2 ${CONTENT_PADDING} scroll-smooth items-start`}>
            {courses.map((course) => (
              <div key={course.id} className="w-44 sm:w-52 md:w-64 flex-shrink-0">
                <CourseCard course={course} onClick={onCourseClick} />
              </div>
            ))}
            <div className="w-4 flex-shrink-0" />
          </div>
          <div className="absolute top-0 right-0 h-full w-16 bg-gradient-to-l from-[#0B1524] to-transparent pointer-events-none hidden md:block z-10" />
        </div>
      </section>
    );
  };

  return (
    <div className="pb-24 bg-[#0B1524] min-h-screen font-sans relative text-white">
      {/* Mobile Logo Header */}
      <div className="fixed top-0 left-0 w-full z-50 px-4 py-2.5 flex justify-start items-center md:hidden bg-[#070E1A]/95 backdrop-blur-md border-b border-white/10 pointer-events-none">
        <div className="pointer-events-auto">
          <Logo inverted={true} className="h-8 w-auto" />
        </div>
      </div>

      {/* Hero Banner Area */}
      <div
        className="relative w-full h-[54vh] sm:h-[60vh] md:h-[66vh] overflow-hidden bg-[#070E1A] mb-6 md:mb-8"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {slides.map((slide, index) => {
          const isInList = myListIds.includes(slide.id);

          return (
            <div
              key={`${slide.id}-${index}`}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <div className="absolute inset-0">
                <img
                  src={slide.image}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover select-none"
                  alt={slide.title}
                  draggable={false}
                  onClick={() => onCourseClick(slide.id)}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B1524]/95 via-[#0B1524]/75 to-transparent w-full md:w-4/5 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1524] via-transparent to-[#070E1A]/40 pointer-events-none" />
              </div>

              <div className={`absolute bottom-12 md:top-0 md:bottom-0 left-0 w-full md:w-[60%] flex flex-col justify-end md:justify-center z-20 ${CONTENT_PADDING}`}>
                <div className="space-y-3 md:space-y-4">
                  <p className="text-xs font-bold text-[#F2D200] uppercase tracking-[0.18em]">
                    {slide.subtitle} · {slide.category}
                  </p>

                  <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.08] max-w-xl [text-wrap:balance]">
                    {slide.title}
                  </h2>

                  <p className="text-xs sm:text-sm md:text-base text-white/85 font-medium max-w-md leading-relaxed line-clamp-2 md:line-clamp-3">
                    {slide.description}
                  </p>

                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onCourseClick(slide.id)}
                      className="flex items-center gap-2 bg-[#E63928] hover:bg-[#C92F20] text-white px-5 sm:px-6 py-2.5 rounded-xl font-bold transition-all uppercase tracking-wider text-xs cursor-pointer shadow-md"
                    >
                      <Play size={14} className="fill-white" /> {tr('home.watch')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleMyList && onToggleMyList(slide.id)}
                      className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white border border-[#E6B878]/50 px-4 sm:px-5 py-2.5 rounded-xl font-bold transition-all uppercase tracking-wider text-xs cursor-pointer"
                    >
                      {isInList ? <Check size={14} /> : <Plus size={14} />}
                      {isInList ? tr('home.inMyList') : tr('home.myList')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Slide Indicators */}
        <div className="absolute bottom-6 right-6 z-20 flex gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide(i);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                i === currentSlide ? 'w-8 bg-[#F2D200]' : 'w-2.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Categories Row */}
      <div className={`mb-8 md:mb-10 relative z-20 ${CONTENT_PADDING}`}>
        <h3 className="text-xs font-bold text-[#E6B878] mb-3 uppercase tracking-[0.18em]">
          {tr('home.browseCategories')}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3 md:gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => onCategoryClick(cat.id)}
                className={`relative h-16 sm:h-20 md:h-24 ${cat.bg} ${cat.textColor} rounded-2xl transition-transform duration-200 hover:-translate-y-0.5 shadow-sm flex items-center justify-center w-full cursor-pointer px-2`}
              >
                <div className="z-10 flex flex-col items-center gap-1.5">
                  <Icon size={20} className={cat.iconColor} aria-hidden="true" />
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-center leading-tight">
                    {cat.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Rows */}
      <div className="space-y-4">
        <SectionRow title={tr('home.row.edu')} category={Category.Educacao} />
        <SectionRow title={tr('home.row.tech')} category={Category.Tecnologia} />
        <SectionRow title={tr('home.row.lang')} category={Category.Idiomas} />
        <SectionRow title={tr('home.row.sust')} category={Category.Sustentabilidade} />
        <SectionRow title={tr('home.row.food')} category={Category.Alimentos} />
        <SectionRow title={tr('home.row.mgmt')} category={Category.Gestao} />
      </div>
    </div>
  );
};

export default HomeScreen;
