import type { User } from 'firebase/auth';
import { LogOut, RefreshCw, ShieldCheck, UserCog } from 'lucide-react';
import type { NavbarProfileBadge } from './Navbar';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';
import { UserAvatar } from './UserAvatar';

interface WelcomeTopSectionProps {
  user: User;
  isOwner: boolean;
  onGoogleOAuthSwitch: () => void;
  onSignOut: () => void;
  oauthBusy: boolean;
  profileBadge?: NavbarProfileBadge;
  onOpenProfile?: () => void;
}

export function WelcomeTopSection({
  user,
  isOwner,
  onGoogleOAuthSwitch,
  onSignOut,
  oauthBusy,
  profileBadge,
  onOpenProfile,
}: WelcomeTopSectionProps) {
  const providerId = user.providerData?.[0]?.providerId || 'password';
  const providerLabel =
    providerId === 'google.com'
      ? 'Google OAuth'
      : providerId === 'github.com'
        ? 'GitHub OAuth'
        : 'Email & Password';

  return (
    <section
      id="welcome-gratitude"
      className="relative overflow-hidden pt-6 pb-8 sm:pt-8 sm:pb-10 metallic-divider bg-white/92 dark:bg-[#050812]/84"
    >
      <ParallaxHorizon speed={-0.65} className="opacity-25 dark:opacity-55">
        <GlowHorizonFM variant="top" />
      </ParallaxHorizon>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="hero-animate metallic-frame">
          <div className="metallic-frame-inner p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
                Welcome &amp; Gratitude
              </p>

              <h2 className="font-editorial italic text-2xl sm:text-4xl font-normal leading-[1.2] text-slate-900 dark:text-white">
                &ldquo;Every line of code begins with curiosity; every build begins with gratitude for those who explore it.&rdquo;
              </h2>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
                Thank you for visiting Arjun Raichura&apos;s portfolio. Manage your Name, Date of Birth, Bio, Google Maps Location, and Custom Avatar privately in your top-right Profile menu—never shared with others unless you explicitly allow it.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {onOpenProfile && (
                  <MetallicButton
                    type="button"
                    size="sm"
                    onClick={onOpenProfile}
                    dataTestId="welcome-open-profile-btn"
                    label="My Profile & Avatar"
                    sheenColor="#a558fb"
                    icon={<UserCog className="w-3.5 h-3.5 text-white" aria-hidden="true" />}
                  />
                )}
                <MetallicButton
                  href="#personal-info"
                  size="sm"
                  label="Explore Portfolio Details"
                />
              </div>
            </div>

            {/* OAuth Session & Account Verification Card */}
            <ParallaxLayer speed={0.18} rangePx={18} className="lg:col-span-5">
              <div className="metallic-frame">
                <div className="metallic-frame-inner p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {profileBadge && (
                        <UserAvatar
                          firstName={profileBadge.firstName}
                          lastName={profileBadge.lastName}
                          displayName={profileBadge.displayName}
                          photoUrl={profileBadge.photoUrl}
                          avatarPreset={profileBadge.avatarPreset}
                          avatarBg={profileBadge.avatarBg}
                          avatarIcon={profileBadge.avatarIcon}
                          size="md"
                        />
                      )}
                      <div className="space-y-0.5 min-w-0">
                        <p className="kicker-mono text-slate-500 dark:text-slate-400">
                          Private Session
                        </p>
                        <p className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
                          {profileBadge?.displayName || user.displayName || 'Aurora Visitor'}
                        </p>
                        <p className="font-mono-tabular text-xs text-slate-600 dark:text-slate-300 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <ShieldCheck
                      className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-white/10 pt-3">
                    <span>Provider: {providerLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>Private Vault Active</span>
                    {isOwner && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#2563EB] dark:text-sky-300 font-semibold">
                          Portfolio Owner
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <MetallicButton
                      type="button"
                      size="xs"
                      disabled={oauthBusy}
                      onClick={onGoogleOAuthSwitch}
                      label={oauthBusy ? 'Connecting...' : 'Re-verify Google OAuth'}
                      icon={<RefreshCw className="w-3.5 h-3.5 text-white" aria-hidden="true" />}
                    />
                    <MetallicButton
                      type="button"
                      size="xs"
                      onClick={onSignOut}
                      label="Sign Out"
                      icon={<LogOut className="w-3.5 h-3.5 text-white" aria-hidden="true" />}
                    />
                  </div>
                </div>
              </div>
            </ParallaxLayer>
          </div>
        </div>
      </div>
    </section>
  );
}
