import { EDUCATIONAL_INFO, EDUCATIONAL_MEDIA } from '../data/portfolioData';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';

export function EducationalSection() {
  return (
    <section
      id="educational"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/80 dark:bg-[#080E1C]/62 backdrop-blur-md"
    >
      <ParallaxHorizon speed={-0.6} className="opacity-15 dark:opacity-35">
        <GlowHorizonFM variant="right" />
      </ParallaxHorizon>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <Reveal variant="blur" reverseVariant="blur-drop" className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
                Educational
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-slate-900 dark:text-slate-100">
                {EDUCATIONAL_INFO.institution}
              </h2>
              <p className="font-editorial italic text-lg text-slate-700 dark:text-slate-200">
                {EDUCATIONAL_INFO.degree}
              </p>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
              {EDUCATIONAL_INFO.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {EDUCATIONAL_INFO.focusAreas.map((area, idx) => (
                <div key={area} className="metallic-frame">
                  <div className="h-full metallic-frame-inner px-4 py-3 space-y-1">
                    <span className="font-mono-tabular text-xs font-medium text-[#2563EB] dark:text-sky-300">
                      0{idx + 1}.
                    </span>
                    <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                      {area}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal
            variant="scale"
            reverseVariant="zoom"
            delayMs={100}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <ParallaxLayer speed={-0.22} rangePx={20} scaleRange={[0.99, 1.015]} className="w-full max-w-[420px]">
              <figure className="metallic-image-frame w-full group">
                <div className="metallic-image-inner">
                  <div className="aspect-4/3 overflow-hidden">
                    <img
                      src={EDUCATIONAL_MEDIA.studying.imageUrl}
                      alt={EDUCATIONAL_MEDIA.studying.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="px-4 py-3 border-t border-slate-200/80 dark:border-white/10 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="caption-editorial text-slate-800 dark:text-slate-100">
                        {EDUCATIONAL_MEDIA.studying.caption}
                      </span>
                      <span className="font-mono-tabular text-[#2563EB] dark:text-sky-300 shrink-0">
                        {EDUCATIONAL_INFO.location}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {EDUCATIONAL_INFO.committee}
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
