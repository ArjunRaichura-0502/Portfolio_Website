import { Database } from 'lucide-react';
import { ParallaxHorizon } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';

export function DatasetsSection() {
  return (
    <section
      id="datasets"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/80 dark:bg-[#080E1C]/62 backdrop-blur-md bg-arch-grid"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="scale" reverseVariant="skew">
          <div className="metallic-frame">
            <div className="relative overflow-hidden metallic-frame-inner px-6 py-8 sm:px-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <ParallaxHorizon speed={-0.55} className="opacity-20 dark:opacity-45">
                <GlowHorizonFM variant="bottom" />
              </ParallaxHorizon>
              <div className="relative z-10 max-w-xl space-y-2">
                <div className="inline-flex items-center gap-2 kicker-mono text-[#2563EB] dark:text-sky-300">
                  <Database className="w-4 h-4" aria-hidden="true" />
                  <span>Datasets</span>
                </div>
                <h2 className="font-editorial italic text-3xl font-normal tracking-tight text-slate-900 dark:text-slate-100">
                  Upcoming Soon
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Curated CSVs, cleaned analytical benchmarks, and Pandas notebooks will be published here soon.
                </p>
              </div>

              <p className="relative z-10 kicker-mono text-slate-500 dark:text-slate-400 shrink-0">
                CSE-DS Data Repository · Coming Soon
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
