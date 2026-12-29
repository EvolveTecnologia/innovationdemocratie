import React, { useEffect, useRef, useState } from 'react';

interface ParallaxBackdropProps {
  imageUrl: string;
  imageAlt: string;
  overlayClassName?: string;
  speed?: number; // 0.08 to 0.25 recommended for smooth subtlety
  className?: string;
  children: React.ReactNode;
  id?: string;
}

/**
 * Full-bleed section with compositor-only scroll-linked parallax background image.
 * Automatically disables motion when user prefers reduced motion.
 */
export const ParallaxBackdrop: React.FC<ParallaxBackdropProps> = ({
  imageUrl,
  imageAlt,
  overlayClassName = 'bg-gradient-to-b from-[#1E1E1E]/80 via-[#1E1E1E]/70 to-[#1E1E1E]/90',
  speed = 0.14,
  className = '',
  children,
  id,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const section = sectionRef.current;
      const img = bgRef.current;
      if (!section || !img) return;
      const rect = section.getBoundingClientRect();
      const viewportH = window.innerHeight || 900;
      // Offset relative to viewport center
      const centerDelta = rect.top + rect.height / 2 - viewportH / 2;
      const clamped = Math.max(-70, Math.min(70, -centerDelta * speed));
      img.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0) scale(1.14)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [speed]);

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`relative overflow-hidden ${className}`}
    >
      <img
        ref={bgRef}
        src={imageUrl}
        alt={imageAlt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.14)' }}
      />
      <div className={`absolute inset-0 pointer-events-none ${overlayClassName}`} aria-hidden="true" />
      <div className="relative z-10">{children}</div>
    </section>
  );
};

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Progressive reveal wrapper triggered once when entering the viewport.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`ifd-reveal ${visible ? 'ifd-reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

interface ReadingProgressBarProps {
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * Thin top reading progress indicator (works for window or an inner scrollable reader).
 */
export const ReadingProgressBar: React.FC<ReadingProgressBarProps> = ({
  scrollContainerRef,
  className = '',
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const target = scrollContainerRef?.current;

    const update = () => {
      if (target) {
        const total = target.scrollHeight - target.clientHeight;
        setProgress(total > 0 ? Math.min(100, Math.max(0, (target.scrollTop / total) * 100)) : 0);
      } else {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
      }
    };

    update();
    const listenTarget: EventTarget = target || window;
    listenTarget.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      listenTarget.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [scrollContainerRef]);

  return (
    <div className={`w-full h-1 bg-[#1E1E1E]/10 overflow-hidden ${className}`} aria-hidden="true">
      <div
        className="h-full bg-[#E63928] origin-left transition-transform duration-150"
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  );
};

interface AnimatedCounterProps {
  /** Target string such as "6", "16", "10+", "15", "100%" */
  value: string;
  durationMs?: number;
  className?: string;
}

export function parseMetricValue(raw: string): { prefix: string; target: number; suffix: string } {
  const match = String(raw).trim().match(/^([^0-9]*)([0-9]+(?:[.,][0-9]+)?)(.*)$/);
  if (!match) return { prefix: '', target: 0, suffix: raw };
  const target = Number(match[2].replace(',', '.'));
  return {
    prefix: match[1] || '',
    target: Number.isFinite(target) ? target : 0,
    suffix: match[3] || '',
  };
}

/**
 * Counts up smoothly from 0 to target number once scrolled into the viewport.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  durationMs = 1500,
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const { prefix, target, suffix } = parseMetricValue(value);
  const [displayValue, setDisplayValue] = useState<number>(0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimatedRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setDisplayValue(target);
      hasAnimatedRef.current = true;
      return;
    }

    let rafId = 0;

    const runAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        // Ease-out cubic for natural deceleration
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(eased * target);
        setDisplayValue(current);
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplayValue(target);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            runAnimation();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`} aria-label={value}>
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
};

