import { ArrowRight, Mail } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { CONTACT_INFO, PERSONAL_INFO } from '../data/portfolioData';
import { validateNewsletterEmail, type ThemeMode } from '../utils/portfolioLogic';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';

interface FooterProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSignOut?: () => void;
}

const EDITOR_PANEL_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/5bc1d856-0342-40d4-b7ca-c490ac20624a.png';
const LEFT_HAND_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/4c029f38-d0a0-46d1-9ebc-3edcdaa11fc1.png';
const RIGHT_HAND_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/7eba3f06-a99e-44b8-bd46-7ccfaf6b2363.png';

const NEWSLETTER_KEY = 'arjun_portfolio_newsletter_emails';

export function Footer({ theme, onToggleTheme, onSignOut }: FooterProps) {
  const [email, setEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState('');
  const [editorImgError, setEditorImgError] = useState(false);
  const [leftHandError, setLeftHandError] = useState(false);
  const [rightHandError, setRightHandError] = useState(false);

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault();
    const check = validateNewsletterEmail(email);
    if (!check.isValid) {
      setNewsletterError(check.error || 'Please enter a valid email address.');
      return;
    }

    const normalized = email.trim();
    setNewsletterError('');
    setSubscribedEmail(normalized);
    try {
      const existing: string[] = JSON.parse(localStorage.getItem(NEWSLETTER_KEY) || '[]');
      if (!existing.includes(normalized)) {
        existing.unshift(normalized);
        localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(existing.slice(0, 12)));
      }
    } catch {
      // Ignore storage errors
    }
    setEmail('');
  };

  return (
    <footer className="relative overflow-hidden metallic-divider-top bg-[#050812]/72 backdrop-blur-md text-slate-100">
      <ParallaxHorizon speed={-0.65} className="opacity-45">
        <GlowHorizonFM variant="bottom" />
      </ParallaxHorizon>
      {/* Subtle cobalt-cyan ambient illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_42%_at_76%_14%,rgba(56,189,248,0.14),transparent_68%),radial-gradient(ellipse_55%_40%_at_18%_62%,rgba(37,99,235,0.12),transparent_68%)]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        {/* Part A: Closing CTA Band with Compact Tilted 3D Editor Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-12 sm:pb-16 border-b border-white/10">
          <Reveal variant="up" reverseVariant="drop" className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-sky-400/30 bg-[#0D1529] text-xs font-mono-tabular text-sky-300">
              <span aria-hidden="true">&lt;*/&gt;</span>
              <span>Build &amp; Collaborate</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-[1.08] text-white">
              Your next project
              <br />
              <span className="font-editorial italic font-normal text-sky-300">
                starts right here.
              </span>
            </h2>

            <p className="max-w-lg text-sm sm:text-base leading-relaxed text-slate-300">
              Python analytics pipelines, structured AI prompts, and reliable event operations—ready to ship from notebook prototype to live execution.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <MetallicButton
                href="#contact"
                size="lg"
                active
                label="Get started now"
                icon={<ArrowRight className="w-4 h-4 text-sky-300" aria-hidden="true" />}
              />

              <MetallicButton
                href={CONTACT_INFO.gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
                label="Mail in Gmail"
                icon={<Mail className="w-4 h-4 text-sky-300" aria-hidden="true" />}
              />
            </div>
          </Reveal>

          {/* Right Compact Tilted 3D Dark-Glass Editor Visual */}
          <Reveal
            variant="scale"
            reverseVariant="zoom"
            delayMs={140}
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
          >
            <ParallaxLayer speed={-0.2} rangePx={20} scaleRange={[0.99, 1.015]} className="w-full flex justify-center lg:justify-end">
            {!editorImgError ? (
              <div className="cta-editor-reveal relative w-full max-w-[400px] sm:max-w-[430px] metallic-image-frame">
                <div className="metallic-image-inner p-2">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-4 rounded-3xl bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.22),transparent_70%)]"
                  />
                  <img
                    src={EDITOR_PANEL_URL}
                    alt="Perspective-tilted dark glass code editor displaying modular component hierarchy and syntax highlighting"
                    referrerPolicy="no-referrer"
                    onError={() => setEditorImgError(true)}
                    className="relative w-full h-auto object-contain [filter:hue-rotate(196deg)_saturate(1.18)_brightness(1.06)] [mask-image:linear-gradient(to_bottom,black_76%,transparent_100%)] drop-shadow-[0_18px_36px_rgba(37,99,235,0.26)]"
                  />
                </div>
              </div>
            ) : (
              <div className="cta-editor-reveal w-full max-w-[340px] metallic-frame">
                <div className="metallic-frame-inner p-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                    <span className="font-mono-tabular text-xs text-sky-300">
                      portfolio_pipeline.py
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-400">
                      CSE-DS · 2026
                    </span>
                  </div>
                  <pre className="font-mono-tabular text-xs leading-relaxed text-slate-300 overflow-hidden">
                    <code>
                      <span className="text-sky-400">import</span> pandas{' '}
                      <span className="text-sky-400">as</span> pd{'\n'}
                      <span className="text-sky-400">import</span> numpy{' '}
                      <span className="text-sky-400">as</span> np{'\n\n'}
                      <span className="text-indigo-300">def</span>{' '}
                      <span className="text-cyan-300">build_signal</span>(frame):{'\n'}
                      {'  '}clean = frame.dropna(){'\n'}
                      {'  '}<span className="text-sky-400">return</span> clean.describe()
                    </code>
                  </pre>
                </div>
              </div>
            )}
            </ParallaxLayer>
          </Reveal>
        </div>

        {/* Part B: 4-Part Footer (Brand + 3 Navigation Columns + Newsletter) */}
        <Reveal
          variant="up"
          reverseVariant="drop"
          delayMs={80}
          className="py-14 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8"
        >
          {/* 1. Brand Column */}
          <div className="md:col-span-4 space-y-5">
            <a href="#top" className="inline-flex items-center gap-2.5 group">
              <svg
                viewBox="0 0 32 32"
                className="w-7 h-7 text-[#38BDF8] transition-transform duration-200 group-hover:scale-105"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M16 3L28 25H17.5L16 14.5L10.5 25H4L16 3Z"
                  fill="currentColor"
                />
                <path
                  d="M16 14.5L22 25H13.5L16 14.5Z"
                  fill="#070B14"
                  fillOpacity="0.65"
                />
              </svg>
              <span className="font-display text-xl font-bold tracking-tight text-white">
                arjun raichura
              </span>
            </a>

            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              {PERSONAL_INFO.name} keeps code, prompts, and execution in sync—so ideas move clearly from concept to result.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <MetallicButton
                href={CONTACT_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                ariaLabel="Arjun Raichura on LinkedIn"
                size="icon"
                viewMode="icon"
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 text-sky-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                }
              />
              <MetallicButton
                href={CONTACT_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                ariaLabel="Arjun Raichura on GitHub"
                size="icon"
                viewMode="icon"
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 text-sky-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                    <path d="M9 18c-4.51 2-5-2-7-2" />
                  </svg>
                }
              />
              <MetallicButton
                href={CONTACT_INFO.gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                ariaLabel="Mail Arjun Raichura in Gmail"
                size="icon"
                viewMode="icon"
                icon={<Mail className="w-4 h-4 text-sky-300" aria-hidden="true" />}
              />
            </div>
          </div>

          {/* 2. Navigation Columns */}
          <div className="md:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="space-y-3">
              <p className="kicker-mono text-slate-200">Portfolio</p>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <a href="#personal-info" className="hover:text-sky-300 transition-colors">
                    Personal Info
                  </a>
                </li>
                <li>
                  <a href="#educational" className="hover:text-sky-300 transition-colors">
                    Education
                  </a>
                </li>
                <li>
                  <a href="#certificates" className="hover:text-sky-300 transition-colors">
                    Certificates
                  </a>
                </li>
                <li>
                  <a href="#skills" className="hover:text-sky-300 transition-colors">
                    Tech Skills
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="kicker-mono text-slate-200">Work</p>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <a href="#projects" className="hover:text-sky-300 transition-colors">
                    Projects
                  </a>
                </li>
                <li>
                  <a href="#datasets" className="hover:text-sky-300 transition-colors">
                    Datasets
                  </a>
                </li>
                <li>
                  <a href="#extracurricular" className="hover:text-sky-300 transition-colors">
                    Activities
                  </a>
                </li>
                <li>
                  <a href="#blog" className="hover:text-sky-300 transition-colors">
                    Blog
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3 col-span-2 sm:col-span-1">
              <p className="kicker-mono text-slate-200">Explore</p>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <a href="#hobbies" className="hover:text-sky-300 transition-colors">
                    Hobbies
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-sky-300 transition-colors">
                    Contact
                  </a>
                </li>
                {onSignOut && (
                  <li className="pt-1">
                    <MetallicButton
                      size="xs"
                      onClick={onSignOut}
                      label="Sign Out"
                    />
                  </li>
                )}
                <li className="pt-1">
                  <MetallicButton
                    size="xs"
                    onClick={onToggleTheme}
                    label={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                  />
                </li>
              </ul>
            </div>
          </div>

          {/* 3. Newsletter / Updates Column */}
          <div className="md:col-span-3 space-y-3.5">
            <p className="kicker-mono text-slate-200">Subscribe for updates</p>

            {subscribedEmail ? (
              <div
                role="status"
                className="rounded-xl border border-sky-400/30 bg-[#0D1529] px-4 py-3 text-xs text-sky-200 space-y-1"
              >
                <p className="font-semibold text-white">Subscribed &lt;3</p>
                <p className="text-slate-300 break-words">
                  Added {subscribedEmail} for project &amp; dataset updates.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2">
                <div className="metallic-frame">
                  <div className="metallic-frame-inner flex items-center p-1">
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Email address for portfolio updates
                    </label>
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (newsletterError) setNewsletterError('');
                      }}
                      placeholder="you@portfolio.example"
                      className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                    />
                    <MetallicButton
                      type="submit"
                      size="icon"
                      viewMode="icon"
                      active
                      ariaLabel="Subscribe for updates"
                      icon={<ArrowRight className="w-4 h-4 text-sky-300" aria-hidden="true" />}
                    />
                  </div>
                </div>
                {newsletterError && (
                  <p role="alert" className="text-xs text-rose-400">
                    {newsletterError}
                  </p>
                )}
              </form>
            )}

            <p className="text-xs text-slate-500">
              New projects, datasets &amp; notes. Unsubscribe anytime.
            </p>
          </div>
        </Reveal>
      </div>

      {/* Part C: Reaching Carrara Marble Hands + Centered Copyright + Bottom Wordmark */}
      <div className="relative pt-6 sm:pt-10 overflow-hidden">
        {!leftHandError && (
          <ParallaxLayer
            speed={0.2}
            rangePx={16}
            className="hidden sm:block pointer-events-none select-none absolute left-0 bottom-[clamp(1rem,4vw,3.5rem)] w-[22vw] max-w-[230px]"
          >
            <img
              src={LEFT_HAND_URL}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setLeftHandError(true)}
              className="w-full h-auto object-contain opacity-90 [filter:hue-rotate(196deg)_saturate(0.75)_brightness(1.06)]"
            />
          </ParallaxLayer>
        )}

        {!rightHandError && (
          <ParallaxLayer
            speed={-0.2}
            rangePx={16}
            className="hidden sm:block pointer-events-none select-none absolute right-0 bottom-[clamp(1rem,4vw,3.5rem)] w-[22vw] max-w-[230px]"
          >
            <img
              src={RIGHT_HAND_URL}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setRightHandError(true)}
              className="w-full h-auto object-contain opacity-90 [filter:hue-rotate(196deg)_saturate(0.75)_brightness(1.06)]"
            />
          </ParallaxLayer>
        )}

        <div className="relative z-10 mx-auto max-w-md px-4 flex items-center justify-center min-h-[110px] sm:min-h-[150px]">
          <div className="text-center space-y-1 py-6">
            <p className="font-mono-tabular text-xs text-slate-400">
              © 2026
            </p>
            <p className="font-display text-sm sm:text-base font-semibold text-white">
              {PERSONAL_INFO.name}
            </p>
            <p className="text-xs text-slate-400">
              {PERSONAL_INFO.degree} · Build meaningful systems.
            </p>
          </div>
        </div>

        {/* Giant thin cobalt-slate wordmark sinking gently off the bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none w-full overflow-hidden text-center leading-none pt-1"
        >
          <p className="font-display font-light tracking-[-0.04em] text-[clamp(3.2rem,12.8vw,11.2rem)] leading-[0.82] -mb-[0.18em] bg-gradient-to-b from-[#2E4F8F]/80 via-[#1C325E]/60 to-transparent bg-clip-text text-transparent whitespace-nowrap">
            Arjun Raichura
          </p>
        </div>
      </div>
    </footer>
  );
}
