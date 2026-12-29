import React from 'react';
import { Course } from '../types';
import { Play } from 'lucide-react';

interface CourseCardProps {
  course: Course;
  onClick: (id: string) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onClick }) => {
  return (
    <div
      className="flex-shrink-0 w-full cursor-pointer group/card relative outline-none focus:outline-none z-0 hover:z-20 focus:z-20"
      onClick={() => onClick(course.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(course.id);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={course.title}
    >
      <div className="relative aspect-[16/10] sm:aspect-video rounded-xl md:rounded-2xl overflow-hidden bg-[#122036] border border-white/10 shadow-md transition-all duration-200 ease-out group-hover/card:border-[#E6B878]/70 group-hover/card:shadow-xl">
        <img
          src={course.heroImage || course.thumbnail}
          alt={course.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-300 group-hover/card:scale-105"
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1524]/85 via-transparent to-transparent opacity-70 group-hover/card:opacity-90 transition-opacity duration-200" />

        {/* Play Button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-200 hidden md:flex">
          <div className="w-11 h-11 bg-[#E63928] rounded-full flex items-center justify-center shadow-lg">
            <Play size={18} className="text-white fill-white ml-0.5" />
          </div>
        </div>

        {/* Progress Bar */}
        {course.progress > 0 && (
          <div className="absolute bottom-0 left-0 w-full h-1.5 bg-white/25">
            <div
              className="h-full bg-gradient-to-r from-[#2E5B1A] via-[#F2D200] to-[#E63928]"
              style={{ width: `${course.progress}%` }}
            />
          </div>
        )}
      </div>

      {/* Meta Data */}
      <div className="mt-2.5 px-0.5">
        <p className="text-[11px] text-[#E6B878] font-bold line-clamp-1">
          {course.category}
        </p>
        <h3 className="text-xs sm:text-sm font-bold leading-snug text-white group-hover/card:text-[#F2D200] transition-colors line-clamp-2 mt-0.5">
          {course.title}
        </h3>
      </div>
    </div>
  );
};

export default CourseCard;
