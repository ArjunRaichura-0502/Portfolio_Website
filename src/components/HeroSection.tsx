import { ArrowRight, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { HERO_MEDIA, KEY_METRICS, PERSONAL_INFO } from '../data/portfolioData';
import type { ThemeMode } from '../utils/portfolioLogic';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';

interface HeroSectionProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function HeroSection({ theme, onToggleTheme }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-x-clip pt-6 pb-10 sm:pt-8 sm:pb-12 metallic-divider bg-white/80 dark:bg-[#050812]/58 backdrop-blur-md bg-hero-glow"
    >
      <ParallaxHorizon speed={-0.65} className="opacity-20 dark:opacity-45">
        <GlowHorizonFM variant="top" />
      </ParallaxHorizon>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 metallic-divider">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-0.5 sm:gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <span className="font-medium text-slate-900 dark:text-white">
              {PERSONAL_INFO.degree}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>{PERSONAL_INFO.college}</span>
          </div>

          <MetallicButton
            size="sm"
            onClick={onToggleTheme}
            ariaLabel={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            dataTestId="theme-toggle"
            label={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            icon={
              theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
              )
            }
          />
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="hero-animate kicker-mono text-[#2563EB] dark:text-sky-300">
                {PERSONAL_INFO.name} · {PERSONAL_INFO.committeeRole}
              </p>

              <h1 className="hero-animate-delay-1 font-display text-2xl sm:text-3xl lg:text-[2rem] font-bold tracking-tight leading-[1.22] text-slate-900 dark:text-slate-50">
                {PERSONAL_INFO.headline}
              </h1>

              <p className="hero-animate-delay-2 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {PERSONAL_INFO.bio}
              </p>
            </div>

            <div className="hero-animate-delay-3 flex flex-wrap items-center gap-3.5 pt-1">
              <MetallicButton
                href="#certificates"
                size="md"
                active
                label="View Certificates"
                icon={<ArrowRight className="w-4 h-4 text-sky-300" aria-hidden="true" />}
              />
              <MetallicButton
                href="#projects"
                size="md"
                label="Explore Projects"
              />
            </div>
          </div>

          <div className="lg:col-span-5 hero-animate-delay-2 flex justify-center lg:justify-end">
            <ParallaxLayer speed={-0.22} rangePx={20} scaleRange={[0.99, 1.015]} className="w-full max-w-[420px]">
              <figure className="metallic-image-frame w-full group">
                <div className="metallic-image-inner">
                  <div className="aspect-4/3 overflow-hidden">
                    {!imgError ? (
                      <img
                        src={HERO_MEDIA.imageUrl}
                        alt={HERO_MEDIA.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center bg-gradient-to-br from-slate-100/80 to-slate-200/80 dark:from-[#0A1122]/80 dark:to-[#131C31]/80">
                        <p className="font-display text-base font-semibold text-slate-800 dark:text-slate-100">
                          {PERSONAL_INFO.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {PERSONAL_INFO.degree}
                        </p>
                      </div>
                    )}
                  </div>
                  <figcaption className="px-4 py-3 border-t border-slate-200/80 dark:border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                      <span className="font-semibold text-slate-900 dark:text-white truncate">
                        {PERSONAL_INFO.name} · CSE-DS
                      </span>
                      <span className="text-[#2563EB] dark:text-sky-300 shrink-0">Mumbai</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Python · Pandas · NumPy · Java · Prompt Engineering
                    </p>
                  </figcaption>
                </div>
              </figure>
            </ParallaxLayer>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-6 border-t border-slate-200 dark:border-slate-800">
          {KEY_METRICS.map((item) => (
            <div key={item.label} className="space-y-0.5">
              <p className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-slate-900 dark:text-slate-100">
                {item.value}
              </p>
              <p className="kicker-mono text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
