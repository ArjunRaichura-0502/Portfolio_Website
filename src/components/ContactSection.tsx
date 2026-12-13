import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { CONTACT_INFO } from '../data/portfolioData';
import { authFetch } from '../firebase';
import {
  validateContactForm,
  type ContactFormValues,
} from '../utils/portfolioLogic';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';

const INITIAL_FORM: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactSection() {
  const [formValues, setFormValues] = useState<ContactFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submittedRecord, setSubmittedRecord] = useState<ContactFormValues | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_INFO.email);
      }
    } catch {
      // Clipboard fallback silently handled
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateContactForm(formValues);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const payload = { ...formValues };
    setErrors({});
    setSubmittedRecord(payload);
    try {
      const existing = JSON.parse(localStorage.getItem('arjun_portfolio_inquiries') || '[]');
      existing.unshift({ ...payload, sentAt: new Date().toISOString() });
      localStorage.setItem('arjun_portfolio_inquiries', JSON.stringify(existing.slice(0, 10)));
    } catch {
      // Ignore storage errors
    }
    void authFetch('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).catch(() => {
      // Local inquiry fallback already saved above
    });
    setFormValues(INITIAL_FORM);
  };

  return (
    <section
      id="contact"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/80 dark:bg-[#050812]/60 backdrop-blur-md bg-contact-wash"
    >
      <ParallaxHorizon speed={-0.6} className="opacity-20 dark:opacity-45">
        <GlowHorizonFM variant="bottom" />
      </ParallaxHorizon>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Direct Contact Details */}
          <Reveal variant="left" reverseVariant="right-top" className="lg:col-span-5 space-y-5">
            <div className="space-y-1.5">
              <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
                Contact Me
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Let&apos;s Connect
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Open to internships, AI collaborations, and event operations.
              </p>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-b border-slate-200/80 dark:border-white/10">
              <div className="py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="kicker-mono text-slate-500 dark:text-slate-400 mb-0.5">Gmail</p>
                  <a
                    href={CONTACT_INFO.gmailComposeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Compose email to ${CONTACT_INFO.email} in Gmail`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] dark:text-sky-300 underline decoration-[#2563EB]/40 dark:decoration-sky-300/40 underline-offset-4 hover:decoration-[#2563EB] dark:hover:decoration-sky-300 break-words"
                  >
                    <span>{CONTACT_INFO.email}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
                <MetallicButton
                  size="xs"
                  onClick={handleCopyEmail}
                  ariaLabel="Copy arjunraichura0502@gmail.com to clipboard"
                  label={copiedEmail ? 'Copied' : 'Copy'}
                  icon={
                    copiedEmail ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-sky-300" />
                    )
                  }
                />
              </div>

              <div className="py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="kicker-mono text-slate-500 dark:text-slate-400 mb-0.5">LinkedIn</p>
                  <a
                    href={CONTACT_INFO.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-[#2563EB] dark:hover:text-sky-300 break-words"
                  >
                    {CONTACT_INFO.linkedinDisplay}
                  </a>
                </div>
                <MetallicButton
                  href={CONTACT_INFO.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  ariaLabel="Open Arjun Raichura LinkedIn profile"
                  size="xs"
                  label="Profile"
                  icon={<ArrowUpRight className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                />
              </div>

              <div className="py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="kicker-mono text-slate-500 dark:text-slate-400 mb-0.5">GitHub</p>
                  <a
                    href={CONTACT_INFO.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-[#2563EB] dark:hover:text-sky-300 break-words"
                  >
                    {CONTACT_INFO.githubDisplay}
                  </a>
                </div>
                <MetallicButton
                  href={CONTACT_INFO.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  ariaLabel="Open Arjun Raichura GitHub profile"
                  size="xs"
                  label="GitHub"
                  icon={<ArrowUpRight className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                />
              </div>
            </div>
          </Reveal>

          {/* Right Column: Validated Message Form */}
          <ParallaxLayer speed={0.14} rangePx={16} className="lg:col-span-7">
            <Reveal
              variant="scale"
              reverseVariant="flip-top"
              delayMs={100}
              className="metallic-frame"
            >
              <div className="metallic-frame-inner p-6 sm:p-8">
            {submittedRecord ? (
              <div className="py-8 space-y-4" role="status">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Message recorded for Arjun Raichura</span>
                </div>
                <h3 className="font-editorial text-3xl font-normal text-slate-900 dark:text-slate-100">
                  Thank you, {submittedRecord.name}.
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                  Your note regarding &ldquo;{submittedRecord.subject}&rdquo; has been saved. You can also mail me directly in Gmail at{' '}
                  <a
                    href={`${CONTACT_INFO.gmailComposeUrl}&su=${encodeURIComponent(submittedRecord.subject)}&body=${encodeURIComponent(submittedRecord.message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#2563EB] dark:text-[#60A5FA] underline underline-offset-4"
                  >
                    {CONTACT_INFO.email}
                  </a>
                  .
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <MetallicButton
                    href={`${CONTACT_INFO.gmailComposeUrl}&su=${encodeURIComponent(submittedRecord.subject)}&body=${encodeURIComponent(submittedRecord.message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="sm"
                    active
                    label="Open in Gmail"
                    icon={<ArrowUpRight className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                  />
                  <MetallicButton
                    size="sm"
                    onClick={() => setSubmittedRecord(null)}
                    label="Send Another Message"
                  />
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block kicker-mono text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={formValues.name}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#090B10] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block kicker-mono text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={formValues.email}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#090B10] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block kicker-mono text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={formValues.subject}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    placeholder="Internship, project, or collaboration"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#090B10] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                  />
                  {errors.subject && (
                    <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block kicker-mono text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={formValues.message}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Write a short note..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#090B10] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {errors.message}
                    </p>
                  )}
                </div>

                <MetallicButton
                  type="submit"
                  size="md"
                  active
                  label="Send Message"
                />
              </form>
            )}
              </div>
            </Reveal>
          </ParallaxLayer>
        </div>
      </div>
    </section>
  );
}
