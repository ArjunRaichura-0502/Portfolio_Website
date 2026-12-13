import { ArrowUpRight, Clock, Code2 } from 'lucide-react';
import { PORTFOLIO_PROJECT } from '../data/portfolioData';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/80 dark:bg-[#050812]/58 backdrop-blur-md"
    >
      <ParallaxHorizon speed={-0.6} className="opacity-20 dark:opacity-40">
        <GlowHorizonFM variant="bottom" />
      </ParallaxHorizon>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="up" reverseVariant="drop" className="max-w-2xl space-y-1.5 mb-7">
          <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
            Projects
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Featured &amp; Upcoming
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Portfolio Website + Developer Details */}
          <ParallaxLayer speed={0.12} rangePx={16} className="lg:col-span-7 h-full">
            <Reveal variant="tilt" reverseVariant="flip-top" className="h-full">
            <article className="h-full metallic-frame interactive-lift">
              <div className="h-full metallic-frame-inner p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 kicker-mono text-[#2563EB] dark:text-sky-300">
                    <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Live Showcase</span>
                  </span>
                  <span className="font-mono-tabular">{PORTFOLIO_PROJECT.year}</span>
                </div>

                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {PORTFOLIO_PROJECT.title}
                </h3>

                <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {PORTFOLIO_PROJECT.summary}
                </p>

                <div className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-1">
                  <p className="kicker-mono text-slate-500 dark:text-slate-400">
                    Developer Details
                  </p>
                  <p className="font-editorial text-xl text-slate-900 dark:text-slate-100">
                    Developer: {PORTFOLIO_PROJECT.developer}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                  {PORTFOLIO_PROJECT.stack}
                </span>
                <MetallicButton
                  href={PORTFOLIO_PROJECT.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="sm"
                  label="GitHub"
                  icon={<ArrowUpRight className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                />
              </div>
              </div>
            </article>
            </Reveal>
          </ParallaxLayer>

          {/* Upcoming Soon */}
          <ParallaxLayer speed={-0.18} rangePx={18} className="lg:col-span-5 h-full">
            <Reveal variant="scale" reverseVariant="zoom" delayMs={100} className="h-full">
            <div className="h-full metallic-frame">
              <div className="h-full metallic-frame-inner p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 kicker-mono text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pipeline</span>
                </div>
                <h3 className="font-editorial italic text-3xl sm:text-4xl font-normal text-slate-900 dark:text-slate-100">
                  Upcoming Soon
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  New Python, data science, prompt engineering, and Java projects are currently in development.
                </p>
              </div>

              <p className="kicker-mono text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200/80 dark:border-white/10">
                Stay tuned via GitHub &amp; LinkedIn
              </p>
              </div>
            </div>
            </Reveal>
          </ParallaxLayer>
        </div>
      </div>
    </section>
  );
}
