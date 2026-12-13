import { TECHNICAL_SKILLS } from '../data/portfolioData';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';

export function TechnicalSkillsSection() {
  return (
    <section
      id="skills"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/80 dark:bg-[#080E1C]/62 backdrop-blur-md bg-arch-diagonal"
    >
      <ParallaxHorizon speed={-0.6} className="opacity-15 dark:opacity-35">
        <GlowHorizonFM variant="left" />
      </ParallaxHorizon>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="left" reverseVariant="right-top" className="max-w-2xl space-y-1.5 mb-7">
          <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
            Technical Skills
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Core Stack
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TECHNICAL_SKILLS.map((skill, idx) => (
            <ParallaxLayer
              key={skill.index}
              speed={idx === 1 ? 0.14 : -0.1}
              rangePx={16}
              className="h-full"
            >
              <Reveal
                variant={idx === 0 ? 'left' : idx === 2 ? 'right' : 'up'}
                reverseVariant={idx === 0 ? 'right-top' : idx === 2 ? 'left-top' : 'skew'}
                delayMs={idx * 90}
                className="h-full"
              >
                <div className="metallic-frame h-full interactive-lift">
                  <div className="h-full metallic-frame-inner p-6 space-y-3">
                    <span className="block font-editorial italic text-3xl leading-none text-[#2563EB] dark:text-sky-300">
                      {skill.index}.
                    </span>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                      {skill.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {skill.detail}
                    </p>
                  </div>
                </div>
              </Reveal>
            </ParallaxLayer>
          ))}
        </div>
      </div>
    </section>
  );
}
