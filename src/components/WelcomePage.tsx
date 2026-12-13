import type { User } from 'firebase/auth';
import { ArrowRight, LogOut, ShieldCheck, Terminal } from 'lucide-react';
import { motion } from 'motion/react';
import { WELCOME_GATE_CONTENT } from '../data/portfolioData';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';

interface WelcomePageProps {
  user: User;
  isOwner: boolean;
  onEnterPortfolio: () => void;
  onSignOut: () => void;
}

export function WelcomePage({
  user,
  isOwner,
  onEnterPortfolio,
  onSignOut,
}: WelcomePageProps) {
  const providerId = user.providerData?.[0]?.providerId || 'password';
  const providerLabel =
    providerId === 'google.com'
      ? 'Google OAuth'
      : providerId === 'github.com'
        ? 'GitHub OAuth'
        : 'Email Auth';

  return (
    <main
      data-testid="welcome-page"
      className="relative z-10 min-h-screen w-full overflow-hidden flex items-center justify-center p-4 sm:p-8"
    >
      <ParallaxHorizon speed={-0.65} className="fixed opacity-60">
        <GlowHorizonFM variant="top" />
      </ParallaxHorizon>
      <ParallaxHorizon speed={0.55} className="fixed opacity-45">
        <GlowHorizonFM variant="bottom" />
      </ParallaxHorizon>

      <ParallaxLayer speed={0.24} rangePx={30} className="relative z-10 w-full max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="w-full rounded-3xl border border-white/15 bg-[#050811]/68 backdrop-blur-xl p-7 sm:p-11 shadow-2xl space-y-8"
        >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10">
          <div className="inline-flex items-center gap-2 font-mono-tabular text-xs tracking-wider text-sky-300">
            <Terminal className="w-4 h-4" aria-hidden="true" />
            <span>{WELCOME_GATE_CONTENT.eyebrow}</span>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-mono-tabular text-slate-300">
            <ShieldCheck className="w-4 h-4 text-sky-300" aria-hidden="true" />
            <span>
              {providerLabel}
              {isOwner ? ' · Owner' : ''}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-sky-300/90">
            Welcome, {user.displayName || user.email || 'Explorer'}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-white">
            {WELCOME_GATE_CONTENT.title}
          </h1>
          <blockquote className="font-editorial italic text-xl sm:text-2xl text-slate-200 leading-snug pt-1">
            &ldquo;{WELCOME_GATE_CONTENT.quote}&rdquo;
          </blockquote>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-xs sm:text-sm font-mono-tabular text-slate-300 space-y-1">
          <p>
            <span className="text-sky-300">def</span>{' '}
            <span className="text-white">welcome_visitor</span>(guest=
            <span className="text-emerald-300">
              &quot;{(user.displayName || user.email || 'Guest').split(' ')[0]}&quot;
            </span>
            ):
          </p>
          <p className="pl-4 text-slate-300">
            gratitude ={' '}
            <span className="text-amber-200">
              &quot;Thank you for stepping into my craft.&quot;
            </span>
          </p>
          <p className="pl-4 text-slate-300">
            <span className="text-sky-300">return</span> portfolio_details
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <MetallicButton
            type="button"
            size="lg"
            dataTestId="enter-portfolio-btn"
            onClick={onEnterPortfolio}
            sheenColor="#a558fb"
            label={WELCOME_GATE_CONTENT.ctaLabel}
          >
            <span className="font-mono-tabular text-xs sm:text-sm font-semibold text-white">
              {WELCOME_GATE_CONTENT.ctaLabel}
            </span>
            <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
          </MetallicButton>

          <MetallicButton
            type="button"
            size="md"
            onClick={onSignOut}
            label="Switch Account / Sign Out"
            icon={<LogOut className="w-3.5 h-3.5 text-slate-200" aria-hidden="true" />}
          />
        </div>
        </motion.div>
      </ParallaxLayer>
    </main>
  );
}
