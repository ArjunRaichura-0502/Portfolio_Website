import {
  EDUCATIONAL_MEDIA,
  EXTRACURRICULAR_ACTIVITIES,
  HOBBIES_AND_INTERESTS,
  PERSONAL_SKILLS,
} from '../data/portfolioData';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';

export function ExtracurricularSection() {
  return (
    <section
      id="extracurricular"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/80 dark:bg-[#050812]/58 backdrop-blur-md bg-hero-glow"
    >
      <ParallaxHorizon speed={-0.6} className="opacity-15 dark:opacity-35">
        <GlowHorizonFM variant="left" />
      </ParallaxHorizon>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <Reveal variant="left" reverseVariant="right-top" className="lg:col-span-5 space-y-5">
            <div className="space-y-1.5">
              <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
                Extra Curricular &amp; Personal Skills
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Collaboration &amp; Ops
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Leading peers and coordinating real-world event floors.
              </p>
            </div>

            <ParallaxLayer speed={-0.2} rangePx={18} scaleRange={[0.99, 1.015]} className="w-full max-w-[420px]">
              <figure className="metallic-image-frame w-full group">
                <div className="metallic-image-inner">
                  <div className="aspect-4/3 overflow-hidden">
                    <img
                      src={EDUCATIONAL_MEDIA.discussing.imageUrl}
                      alt={EDUCATIONAL_MEDIA.discussing.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="px-4 py-3 border-t border-slate-200/80 dark:border-white/10 space-y-2">
                    <p className="caption-editorial text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                      {EDUCATIONAL_MEDIA.discussing.caption}
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/70 dark:border-white/10 text-[11px] text-slate-600 dark:text-slate-300">
                      <div>
                        <span className="font-mono-tabular uppercase text-[#2563EB] dark:text-sky-300 block">
                          Floor Ops
                        </span>
                        <span>LIBF Expo · Jio World</span>
                      </div>
                      <div>
                        <span className="font-mono-tabular uppercase text-[#2563EB] dark:text-sky-300 block">
                          Committee
                        </span>
                        <span>DJSCE COMPUTE Team</span>
                      </div>
                    </div>
                  </figcaption>
                </div>
              </figure>
            </ParallaxLayer>
          </Reveal>

          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {EXTRACURRICULAR_ACTIVITIES.map((activity, idx) => (
                <Reveal key={activity.id} variant="right" reverseVariant="left-top" delayMs={idx * 90}>
                  <article className="h-full metallic-frame interactive-lift">
                    <div className="h-full metallic-frame-inner p-5 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono-tabular text-[#2563EB] dark:text-sky-300">
                          {activity.role}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{activity.timeframe}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                        {activity.organization}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        {activity.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal variant="up" reverseVariant="drop" delayMs={120}>
              <div id="personal-skills" className="space-y-3">
                <h3 className="kicker-mono text-slate-900 dark:text-slate-100">
                  Personal Skills
                </h3>
                <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-b border-slate-200/80 dark:border-white/10">
                  {PERSONAL_SKILLS.map((item) => (
                    <div
                      key={item.name}
                      className="py-3 sm:grid sm:grid-cols-12 sm:gap-4 sm:items-baseline"
                    >
                      <p className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 sm:col-span-4">
                        {item.name}
                      </p>
                      <p className="mt-1 sm:mt-0 text-xs sm:text-sm text-slate-600 dark:text-slate-300 sm:col-span-8">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HobbiesSection() {
  return (
    <section
      id="hobbies"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/80 dark:bg-[#080E1C]/62 backdrop-blur-md"
    >
      <ParallaxHorizon speed={-0.6} className="opacity-15 dark:opacity-35">
        <GlowHorizonFM variant="right" />
      </ParallaxHorizon>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5 order-2 lg:order-1">
            <Reveal variant="blur" reverseVariant="blur-drop" className="space-y-1.5">
              <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
                Hobbies &amp; Interests
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-slate-900 dark:text-slate-100">
                Off the Screen
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Balancing analytical coursework with competitive sports, strategic games, and travel.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {HOBBIES_AND_INTERESTS.map((hobby, idx) => (
                <Reveal key={hobby.title} variant="scale" reverseVariant="zoom" delayMs={idx * 90}>
                  <div className="h-full metallic-frame interactive-lift">
                    <div className="h-full metallic-frame-inner p-5 space-y-2">
                      <p className="kicker-mono text-slate-500 dark:text-slate-400">
                        {hobby.category}
                      </p>
                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                        {hobby.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {hobby.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal
            variant="scale"
            reverseVariant="flip-top"
            delayMs={100}
            className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end"
          >
            <ParallaxLayer speed={-0.2} rangePx={18} scaleRange={[0.99, 1.015]} className="w-full max-w-[420px]">
              <figure className="metallic-image-frame w-full group">
                <div className="metallic-image-inner">
                  <div className="aspect-4/3 overflow-hidden">
                    <img
                      src={EDUCATIONAL_MEDIA.enjoying.imageUrl}
                      alt={EDUCATIONAL_MEDIA.enjoying.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="px-4 py-3 border-t border-slate-200/80 dark:border-white/10 space-y-1">
                    <p className="caption-editorial text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                      {EDUCATIONAL_MEDIA.enjoying.caption}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Campus football sessions · Strategy chess · Cultural travel
                    </p>
                  </figcaption>
                </div>
              </figure>
            </ParallaxLayer>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
