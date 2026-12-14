import { ArrowUpRight, ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CERTIFICATES, type CertificateItem } from '../data/portfolioData';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';

export function CertificatesSection() {
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  useEffect(() => {
    if (!activeCert) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCert]);

  return (
    <section
      id="certificates"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/92 dark:bg-[#050812]/82"
    >
      <ParallaxHorizon speed={-0.65} className="opacity-20 dark:opacity-40">
        <GlowHorizonFM variant="top" />
      </ParallaxHorizon>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="up" reverseVariant="drop" className="max-w-2xl space-y-1.5 mb-7">
          <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
            Certificates
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Verified Credentials
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Earned credentials with direct verification links. Click any preview to inspect full details.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CERTIFICATES.map((cert, idx) => (
            <ParallaxLayer
              key={cert.id}
              speed={idx === 1 ? 0.14 : -0.1}
              rangePx={16}
              className="h-full"
            >
              <Reveal variant="scale" reverseVariant="flip-top" delayMs={idx * 90} className="h-full">
              <article className="h-full metallic-frame interactive-lift">
                <div className="h-full metallic-frame-inner overflow-hidden flex flex-col justify-between">
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveCert(cert)}
                    aria-label={`Preview ${cert.title} certificate`}
                    className="w-full h-48 sm:h-52 bg-slate-50/95 dark:bg-[#0D162B]/90 border-b border-slate-200/80 dark:border-white/10 overflow-hidden cursor-pointer group block"
                  >
                    <img
                      src={cert.previewImage}
                      alt={`${cert.title} certificate`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-mono-tabular uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        {cert.issuer}
                      </span>
                      <span className="font-mono-tabular">{cert.issuedOn}</span>
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {cert.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {cert.detail}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
                  <MetallicButton
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="xs"
                    active
                    label="Verify here"
                    icon={<ArrowUpRight className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                  />

                  <MetallicButton
                    href={cert.pdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="xs"
                    label="Open PDF"
                  />
                </div>
              </div>
              </article>
              </Reveal>
            </ParallaxLayer>
          ))}
        </div>

        <Reveal variant="up" delayMs={160}>
          <p className="mt-6 caption-editorial text-slate-500 dark:text-slate-400">
            Many more data science and AI certifications will be added soon.
          </p>
        </Reveal>
      </div>

      {activeCert &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
            onClick={() => setActiveCert(null)}
          >
            <div
              className="w-full max-w-3xl max-h-[90vh] metallic-frame"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full max-h-[calc(90vh-4px)] overflow-y-auto metallic-frame-inner p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                      {activeCert.issuer} · {activeCert.issuedOn}
                    </p>
                    <h3
                      id="cert-modal-title"
                      className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100"
                    >
                      {activeCert.title}
                    </h3>
                  </div>
                  <MetallicButton
                    size="icon"
                    viewMode="icon"
                    onClick={() => setActiveCert(null)}
                    ariaLabel="Close certificate preview"
                    icon={<X className="w-4 h-4 text-white" />}
                  />
                </div>

                <div className="metallic-image-frame">
                  <div className="metallic-image-inner max-h-[540px] flex items-center justify-center p-2">
                    <img
                      src={activeCert.previewImage}
                      alt={`${activeCert.title} certificate preview`}
                      referrerPolicy="no-referrer"
                      className="max-h-[500px] w-auto object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <MetallicButton
                    href={activeCert.pdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="sm"
                    label="Open Original PDF"
                    icon={<ExternalLink className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                  />
                  <MetallicButton
                    href={activeCert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="sm"
                    active
                    label={activeCert.verifyLabel}
                    icon={<ArrowUpRight className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                  />
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
