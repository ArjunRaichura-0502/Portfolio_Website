import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { Circle, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import {
  type ChangeEvent,
  type ComponentType,
  type FormEvent,
  type ReactNode,
  useEffect,
  useState,
} from 'react';
import { BackgroundCircle } from './components/BackgroundCircle';
import { ClipPathReveal } from './components/ClipPathReveal';
import { BlogSection } from './components/BlogSection';
import { CertificatesSection } from './components/CertificatesSection';
import { ContactSection } from './components/ContactSection';
import { CylinderCarouselSection } from './components/CylinderCarouselSection';
import { DatasetsSection } from './components/DatasetsSection';
import { EducationalSection } from './components/EducationalSection';
import {
  ExtracurricularSection,
  HobbiesSection,
} from './components/ExtracurricularAndHobbiesSection';
import { Footer } from './components/Footer';
import {
  GoogleMapsLocationPicker,
  type ResolvedLocationPayload,
} from './components/GoogleMapsLocationPicker';
import { HeroSection } from './components/HeroSection';
import { Navbar, type NavbarProfileBadge } from './components/Navbar';
import { PersonalInfoSection } from './components/PersonalInfoSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ParallaxHorizon, ParallaxLayer } from './components/ParallaxLayer';
import { ScrollDirectionProvider } from './components/Reveal';
import { TechnicalSkillsSection } from './components/TechnicalSkillsSection';
import {
  UserProfileModal,
  type UserProfileSnapshot,
} from './components/UserProfileModal';
import GlowHorizonFM from './components/ui/glow-horizon';
import { MetallicButton } from './components/ui/metallic-button';
import { UPLOADED_BG_VIDEO_SRC, VideoBackground } from './components/VideoBackground';
import { WelcomePage } from './components/WelcomePage';
import { WelcomeTopSection } from './components/WelcomeTopSection';
import {
  auth,
  authFetch,
  githubProvider,
  googleProvider,
  syncAuroraUserProfile,
  syncUserToCloudSql,
} from './firebase';
import {
  formatLocationOrigin,
  getNextTheme,
  resolveAvatarConfig,
  sanitizeSharingConsent,
  type PortfolioStage,
  type ThemeMode,
} from './utils/portfolioLogic';

const EMPTY_PROFILE_SNAPSHOT: UserProfileSnapshot = {
  firstName: 'Aurora',
  lastName: 'Member',
  dateOfBirth: '',
  location: null,
  bio: '',
  avatarPreset: 'cosmic',
  avatarBg: 'cobalt',
  avatarIcon: 'sparkles',
  sharingConsent: false,
};

const THEME_STORAGE_KEY = 'arjun_portfolio_theme';

const heroContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const heroChildVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

function ChromeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="4" />
      <line x1="21.17" x2="12" y1="8" y2="8" />
      <line x1="3.95" x2="8.54" y1="6.06" y2="14" />
      <line x1="10.88" x2="15.46" y1="21.94" y2="14" />
    </svg>
  );
}

function GithubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return 'This sign-in provider is not enabled yet in Firebase Console (Authentication -> Sign-in method). Try Google Sign-In or enable Email/Password in Firebase Console.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Click Log in below to sign in.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/weak-password':
      return 'Password requires at least 8 symbols.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before finishing.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups for this site.';
    default:
      return error instanceof Error
        ? error.message
        : 'Authentication failed. Please try again.';
  }
}

function MapsQuotaBanner() {
  return (
    <div
      role="status"
      className="sticky top-0 z-50 bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs text-center"
    >
      Google Maps API quota reached — map tiles or place search may pause until quota resets.{' '}
      <a
        href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
        target="_blank"
        rel="noopener noreferrer"
        className="underline font-medium"
      >
        Quota details
      </a>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [stage, setStage] = useState<PortfolioStage>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'portfolio';
      }
    }
    return 'welcome';
  });
  const [isOwner, setIsOwner] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [signupLocation, setSignupLocation] = useState<ResolvedLocationPayload | null>(
    null
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileSnapshot, setProfileSnapshot] = useState<UserProfileSnapshot>(
    EMPTY_PROFILE_SNAPSHOT
  );

  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'dark';
  });

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const refreshPrivateProfile = async (currentUser: User) => {
    const displayParts = (currentUser.displayName || 'Aurora Member')
      .trim()
      .split(/\s+/);
    const fallbackFirst = displayParts[0] || 'Aurora';
    const fallbackLast = displayParts.slice(1).join(' ') || 'Member';
    try {
      const res = await authFetch('/api/profile');
      if (!res.ok) return;
      const data = (await res.json()) as {
        user?: { firstName?: string; lastName?: string } | null;
        profile?: {
          dateOfBirth?: string | null;
          locationAddress?: string | null;
          locationCity?: string | null;
          locationRegion?: string | null;
          locationCountry?: string | null;
          locationLat?: number | null;
          locationLng?: number | null;
          locationPlaceId?: string | null;
          bio?: string | null;
          avatarPreset?: string | null;
          avatarBg?: string | null;
          avatarIcon?: string | null;
          sharingConsent?: boolean | null;
        } | null;
        isOwner?: boolean;
      };
      if (typeof data.isOwner === 'boolean') {
        setIsOwner(data.isOwner);
      }
      const p = data.profile;
      const cfg = resolveAvatarConfig({
        avatarPreset: p?.avatarPreset,
        avatarBg: p?.avatarBg,
        avatarIcon: p?.avatarIcon,
      });
      const resolvedLocation: ResolvedLocationPayload | null =
        p && (p.locationAddress || p.locationCity || p.locationCountry)
          ? {
              formattedAddress:
                p.locationAddress ||
                formatLocationOrigin(
                  p.locationCity,
                  p.locationRegion,
                  p.locationCountry,
                  ''
                ),
              city: p.locationCity ?? null,
              region: p.locationRegion ?? null,
              country: p.locationCountry ?? null,
              lat: typeof p.locationLat === 'number' ? p.locationLat : null,
              lng: typeof p.locationLng === 'number' ? p.locationLng : null,
              placeId: p.locationPlaceId ?? null,
              captureMethod: 'address_search',
            }
          : null;

      setProfileSnapshot({
        firstName: data.user?.firstName || fallbackFirst,
        lastName: data.user?.lastName || fallbackLast,
        dateOfBirth: p?.dateOfBirth || '',
        location: resolvedLocation,
        bio: p?.bio || '',
        avatarPreset: cfg.preset,
        avatarBg: cfg.bg,
        avatarIcon: cfg.icon,
        sharingConsent: sanitizeSharingConsent(p?.sharingConsent),
      });
    } catch {
      setProfileSnapshot((prev) => ({
        ...prev,
        firstName: fallbackFirst,
        lastName: fallbackLast,
      }));
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        window.scrollTo({ top: 0 });
        void syncUserToCloudSql()
          .then(({ isOwner: ownerStatus }) => {
            setIsOwner(ownerStatus);
          })
          .then(() => refreshPrivateProfile(currentUser));
      } else {
        setIsOwner(false);
        setProfileModalOpen(false);
        setProfileSnapshot(EMPTY_PROFILE_SNAPSHOT);
        setStage('welcome');
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => getNextTheme(prev));
  };

  const persistSignupLocationIfProvided = async (
    signedInUser: User,
    rawLoc: ResolvedLocationPayload | null,
    parsedFirst: string,
    parsedLast: string,
    provider: 'google' | 'github' | 'password'
  ) => {
    if (!rawLoc) return;
    let finalLoc = rawLoc;

    if (
      rawLoc.captureMethod === 'browser_gps' &&
      rawLoc.lat !== null &&
      rawLoc.lng !== null &&
      !rawLoc.city
    ) {
      try {
        const geoRes = await authFetch('/api/geocode/reverse', {
          method: 'POST',
          body: JSON.stringify({ latitude: rawLoc.lat, longitude: rawLoc.lng }),
        });
        if (geoRes.ok) {
          const geo = (await geoRes.json()) as {
            formattedAddress?: string;
            city?: string | null;
            region?: string | null;
            country?: string | null;
            placeId?: string | null;
          };
          finalLoc = {
            ...rawLoc,
            formattedAddress:
              geo.formattedAddress || `${rawLoc.lat.toFixed(4)}, ${rawLoc.lng.toFixed(4)}`,
            city: geo.city ?? null,
            region: geo.region ?? null,
            country: geo.country ?? null,
            placeId: geo.placeId ?? null,
          };
        }
      } catch {
        // Keep raw GPS coordinates if reverse geocoding unavailable
      }
    }

    const originLabel = formatLocationOrigin(
      finalLoc.city,
      finalLoc.region,
      finalLoc.country,
      finalLoc.formattedAddress
    );

    const tasks: Promise<unknown>[] = [
      authFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          firstName: parsedFirst,
          lastName: parsedLast,
          hometown: originLabel,
          locationAddress: finalLoc.formattedAddress,
          locationCity: finalLoc.city,
          locationRegion: finalLoc.region,
          locationCountry: finalLoc.country,
          locationLat: finalLoc.lat,
          locationLng: finalLoc.lng,
          locationPlaceId: finalLoc.placeId,
          sharingConsent: false,
        }),
      }),
      syncAuroraUserProfile(signedInUser, {
        firstName: parsedFirst,
        lastName: parsedLast,
        locationAddress: finalLoc.formattedAddress,
        locationCity: finalLoc.city ?? '',
        locationRegion: finalLoc.region ?? '',
        locationCountry: finalLoc.country ?? '',
        sharingConsent: false,
        provider,
        activePhase: 3,
      }),
    ];

    if (finalLoc.lat !== null && finalLoc.lng !== null) {
      tasks.push(
        authFetch('/api/locations', {
          method: 'POST',
          body: JSON.stringify({
            latitude: finalLoc.lat,
            longitude: finalLoc.lng,
            formattedAddress: finalLoc.formattedAddress,
            city: finalLoc.city,
            region: finalLoc.region,
            country: finalLoc.country,
            placeId: finalLoc.placeId,
            captureMethod: finalLoc.captureMethod,
          }),
        })
      );
    }

    await Promise.allSettled(tasks);
    setSignupLocation(null);
  };

  const handleOAuth = async (providerName: 'google' | 'github') => {
    setAuthError('');
    setSubmitting(true);
    try {
      const provider = providerName === 'google' ? googleProvider : githubProvider;
      const result = await signInWithPopup(auth, provider);
      const displayParts = (result.user.displayName || 'Aurora Member').trim().split(/\s+/);
      const parsedFirst = displayParts[0] || 'Aurora';
      const parsedLast = displayParts.slice(1).join(' ') || 'Member';
      await Promise.all([
        syncAuroraUserProfile(result.user, {
          firstName: parsedFirst,
          lastName: parsedLast,
          provider: providerName,
          activePhase: 3,
        }),
        syncUserToCloudSql({
          firstName: parsedFirst,
          lastName: parsedLast,
          provider: providerName,
        }).then(({ isOwner: ownerStatus }) => {
          setIsOwner(ownerStatus);
        }),
      ]);
      await persistSignupLocationIfProvided(
        result.user,
        signupLocation,
        parsedFirst,
        parsedLast,
        providerName
      );
      await refreshPrivateProfile(result.user);
    } catch (error) {
      setAuthError(formatFirebaseAuthError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError('');

    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!isLoginMode && firstName.trim().length < 1) {
      setAuthError('Please enter your first name.');
      return;
    }
    if (!isLoginMode && lastName.trim().length < 1) {
      setAuthError('Please enter your last name.');
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setAuthError('Password requires at least 8 symbols.');
      return;
    }

    setSubmitting(true);
    try {
      if (isLoginMode) {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        const displayParts = (cred.user.displayName || 'Aurora Member').trim().split(/\s+/);
        const parsedFirst = displayParts[0] || 'Aurora';
        const parsedLast = displayParts.slice(1).join(' ') || 'Member';
        await Promise.all([
          syncAuroraUserProfile(cred.user, {
            firstName: parsedFirst,
            lastName: parsedLast,
            provider: 'password',
            activePhase: 3,
          }),
          syncUserToCloudSql({
            firstName: parsedFirst,
            lastName: parsedLast,
            provider: 'password',
          }).then(({ isOwner: ownerStatus }) => {
            setIsOwner(ownerStatus);
          }),
        ]);
        await refreshPrivateProfile(cred.user);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(cred.user, {
          displayName: `${firstName.trim()} ${lastName.trim()}`,
        });
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Email verification dispatch is best-effort
        }
        await Promise.all([
          syncAuroraUserProfile(cred.user, {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            provider: 'password',
            activePhase: 3,
          }),
          syncUserToCloudSql({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            provider: 'password',
          }).then(({ isOwner: ownerStatus }) => {
            setIsOwner(ownerStatus);
          }),
        ]);
        await persistSignupLocationIfProvided(
          cred.user,
          signupLocation,
          firstName.trim(),
          lastName.trim(),
          'password'
        );
        await refreshPrivateProfile(cred.user);
      }
    } catch (error) {
      setAuthError(formatFirebaseAuthError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsOwner(false);
      setStage('welcome');
      window.scrollTo({ top: 0 });
    } catch {
      // Ignore sign-out errors
    }
  };

  // Page 1: Aurora Sign Up & OAuth Authentication over Uploaded Full-Viewport MP4 + GlowHorizon
  if (!user) {
    return (
      <div className="relative min-h-screen w-full overflow-x-clip text-white">
        <VideoBackground />
        <ParallaxHorizon speed={-0.6} className="fixed z-[1] opacity-60">
          <GlowHorizonFM variant="top" />
        </ParallaxHorizon>
        {gmpQuotaExceeded && <MapsQuotaBanner />}

        <main
          data-testid="aurora-auth-page"
          className="relative z-10 flex min-h-screen w-full bg-transparent selection:bg-white/30 p-2 transition-all duration-500 lg:h-screen lg:overflow-hidden lg:p-4 gap-2 lg:gap-4"
        >
          {/* Left Column: Pure Video Hero with Liquid Metallic Chrome Border */}
          <section className="hidden lg:flex w-[52%] h-full metallic-frame">
            <div className="relative w-full h-full flex flex-col items-center justify-end pb-32 px-12 rounded-[14px] overflow-hidden bg-black">
            <video
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover scale-[1.04]"
            >
              <source src={UPLOADED_BG_VIDEO_SRC} type="video/mp4" />
            </video>

            <ParallaxLayer speed={0.22} rangePx={20} className="z-10 w-full max-w-xs">
              <motion.div
                variants={heroContainerVariants}
                initial="hidden"
                animate="visible"
                className="w-full space-y-8"
              >
                <motion.div variants={heroChildVariants} className="flex items-center gap-2.5">
                  <Circle className="w-5 h-5 fill-white text-white" aria-hidden="true" />
                  <span className="text-xl font-semibold tracking-tight text-white">Aurora</span>
                </motion.div>

                <motion.div variants={heroChildVariants} className="space-y-2 text-center">
                  <h1 className="font-sans text-4xl font-medium tracking-tight whitespace-nowrap text-white">
                    Join Aurora
                  </h1>
                  <p className="text-white/70 text-sm leading-relaxed px-4">
                    Follow these 3 quick phases to activate your space.
                  </p>
                </motion.div>

                <motion.div variants={heroChildVariants} className="space-y-3">
                  <StepItem number={1} text="Register your identity" active />
                  <StepItem number={2} text="Configure your studio" />
                  <StepItem number={3} text="Finalize your profile" />
                </motion.div>
              </motion.div>
            </ParallaxLayer>
            </div>
          </section>

          {/* Right Column: Translucent Sign Up / OAuth Form with Liquid Metallic Border */}
          <section className="flex-1 flex metallic-frame overflow-hidden">
            <div className="relative w-full h-full flex flex-col items-center justify-center py-8 lg:py-6 px-4 sm:px-10 lg:px-12 xl:px-16 overflow-y-auto rounded-[14px] bg-[#04070E]/86">
            <ParallaxHorizon speed={-0.5} className="opacity-35">
              <GlowHorizonFM variant="bottom" />
            </ParallaxHorizon>

            <ParallaxLayer speed={0.18} rangePx={24} className="relative z-10 w-full max-w-xl my-auto">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="w-full space-y-5 lg:space-y-4"
              >
              <div className="space-y-1.5">
                <h2 className="font-sans text-3xl font-medium tracking-tight text-white">
                  {isLoginMode ? 'Log In' : 'Create New Profile'}
                </h2>
                <p className="text-white/55 text-sm">
                  {isLoginMode
                    ? 'Enter your credentials to open Arjun Raichura portfolio.'
                    : 'Input your basic details to begin the journey.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <SocialButton
                  icon={ChromeIcon}
                  label="Google"
                  onClick={() => void handleOAuth('google')}
                  disabled={submitting}
                />
                <SocialButton
                  icon={GithubIcon}
                  label="GitHub"
                  onClick={() => void handleOAuth('github')}
                  disabled={submitting}
                />
              </div>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-white/15" />
                <span className="px-4 text-xs font-medium text-white/50 uppercase tracking-widest shrink-0">
                  Or
                </span>
                <div className="w-full border-t border-white/15" />
              </div>

              <form onSubmit={handleAuthSubmit} noValidate className="space-y-3.5">
                {!isLoginMode && (
                  <div className="grid grid-cols-2 gap-4">
                    <InputGroup
                      id="aurora-first-name"
                      label="First Name"
                      placeholder="Arjun"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      autoComplete="given-name"
                    />
                    <InputGroup
                      id="aurora-last-name"
                      label="Last Name"
                      placeholder="Raichura"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      autoComplete="family-name"
                    />
                  </div>
                )}

                <InputGroup
                  id="aurora-email"
                  label="Email"
                  placeholder="you@example.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />

                {!isLoginMode && (
                  <GoogleMapsLocationPicker
                    variant="signup"
                    authenticated={false}
                    value={signupLocation}
                    onChange={setSignupLocation}
                  />
                )}

                <div className="space-y-1.5">
                  <InputGroup
                    id="aurora-password"
                    label="Password"
                    placeholder="••••••••"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={isLoginMode ? 'current-password' : 'new-password'}
                    rightElement={
                      <div className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 scale-[0.82] origin-right">
                        <MetallicButton
                          type="button"
                          size="icon"
                          viewMode="icon"
                          onClick={() => setShowPassword((prev) => !prev)}
                          ariaLabel={showPassword ? 'Hide password' : 'Show password'}
                          icon={
                            showPassword ? (
                              <EyeOff className="w-4 h-4 text-white" aria-hidden="true" />
                            ) : (
                              <Eye className="w-4 h-4 text-white" aria-hidden="true" />
                            )
                          }
                        />
                      </div>
                    }
                  />
                  <p className="text-xs text-white/45">Requires at least 8 symbols.</p>
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300"
                  >
                    {authError}
                  </p>
                )}

                <div className="pt-2">
                  <MetallicButton
                    type="submit"
                    fullWidth
                    size="lg"
                    disabled={submitting}
                    dataTestId="aurora-submit-btn"
                    label={
                      submitting
                        ? 'Please wait...'
                        : isLoginMode
                          ? 'Log In'
                          : 'Create Account'
                    }
                    sheenColor="#a558fb"
                  />
                </div>
              </form>

              <div className="flex items-center justify-center gap-2.5 text-sm text-white/60">
                <span>{isLoginMode ? 'Need a new profile?' : 'Member of the team?'}</span>
                <MetallicButton
                  type="button"
                  size="xs"
                  dataTestId="toggle-auth-mode-btn"
                  onClick={() => {
                    setIsLoginMode((prev) => !prev);
                    setAuthError('');
                  }}
                  label={isLoginMode ? 'Create Account' : 'Log in'}
                />
              </div>
              </motion.div>
            </ParallaxLayer>
            </div>
          </section>
        </main>
      </div>
    );
  }

  // Page 2: Welcome & Gratitude Gate over Uploaded Full-Viewport MP4 Background
  if (stage === 'welcome') {
    return (
      <div className="relative min-h-screen w-full text-white">
        <VideoBackground />
        {gmpQuotaExceeded && <MapsQuotaBanner />}
        <WelcomePage
          user={user}
          isOwner={isOwner}
          onEnterPortfolio={() => {
            setStage('portfolio');
            window.scrollTo({ top: 0 });
          }}
          onSignOut={() => void handleSignOut()}
        />
      </div>
    );
  }

  const profileBadge: NavbarProfileBadge = {
    firstName: profileSnapshot.firstName,
    lastName: profileSnapshot.lastName,
    displayName:
      `${profileSnapshot.firstName} ${profileSnapshot.lastName}`.trim() ||
      user.displayName ||
      'Aurora Visitor',
    photoUrl: user.photoURL,
    avatarPreset: profileSnapshot.avatarPreset,
    avatarBg: profileSnapshot.avatarBg,
    avatarIcon: profileSnapshot.avatarIcon,
  };

  // Page 3: Main Portfolio Details + Welcome/Gratitude Top Section + Private Navbar Profile + Footer over MP4 Background + GlowHorizon
  return (
    <ScrollDirectionProvider>
      <div className="relative min-h-screen w-full overflow-x-clip flex flex-col bg-[#04060B] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-200">
        <VideoBackground />
        {gmpQuotaExceeded && <MapsQuotaBanner />}

        <ClipPathReveal className="relative z-10 flex-1 flex flex-col">
          <BackgroundCircle />

          <Navbar
            theme={theme}
            onToggleTheme={handleToggleTheme}
            profileBadge={profileBadge}
            onOpenProfile={() => setProfileModalOpen(true)}
          />

          <div className="relative z-10 flex-1 flex flex-col pt-[78px]">
            <main id="main" className="flex-1 overflow-x-clip">
                {/* Top Welcome & Gratitude Quote + Private Session Card */}
                <WelcomeTopSection
                  user={user}
                  isOwner={isOwner}
                  onGoogleOAuthSwitch={() => void handleOAuth('google')}
                  onSignOut={() => void handleSignOut()}
                  oauthBusy={submitting}
                  profileBadge={profileBadge}
                  onOpenProfile={() => setProfileModalOpen(true)}
                />
                {/* 1. Hero / Personal Overview */}
                <HeroSection theme={theme} onToggleTheme={handleToggleTheme} />
                {/* 2. Personal Info & Resume */}
                <PersonalInfoSection />
                {/* 3. Academic Foundation */}
                <EducationalSection />
                {/* 4. Technical Stack */}
                <TechnicalSkillsSection />
                {/* 5. Verified Credentials */}
                <CertificatesSection />
                {/* 6. Engineering Projects */}
                <ProjectsSection />
                {/* 6b. 3D Tilted Cylinder Carousel */}
                <CylinderCarouselSection theme={theme} />
                {/* 7. Datasets & Analytics */}
                <DatasetsSection />
                {/* 8. Campus Leadership & Personal Skills */}
                <ExtracurricularSection />
                {/* 9. Hobbies & Interests */}
                <HobbiesSection />
                {/* 10. Writing & Blogs */}
                <BlogSection />
                {/* 11. Contact Me */}
                <ContactSection />
              </main>
              <Footer
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onSignOut={() => void handleSignOut()}
              />
          </div>
        </ClipPathReveal>

        <UserProfileModal
          open={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          user={user}
          profileSnapshot={profileSnapshot}
          onProfileSaved={(next) => setProfileSnapshot(next)}
          onSignOut={() => void handleSignOut()}
        />
      </div>
    </ScrollDirectionProvider>
  );
}

interface StepItemProps {
  number: number;
  text: string;
  active?: boolean;
}

function StepItem({ number, text, active = false }: StepItemProps) {
  return (
    <div
      className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-colors ${
        active
          ? 'bg-white text-black border border-white'
          : 'bg-[#090F1E]/80 text-white border border-white/15'
      }`}
    >
      <span
        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
          active ? 'bg-black text-white' : 'bg-white/15 text-white/60'
        }`}
      >
        {number}
      </span>
      <span className="text-sm font-medium">{text}</span>
    </div>
  );
}

interface SocialButtonProps {
  icon: ComponentType<{ className?: string }>;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}

function SocialButton({ icon: Icon, label, onClick, disabled }: SocialButtonProps) {
  return (
    <MetallicButton
      type="button"
      fullWidth
      size="md"
      onClick={onClick}
      disabled={disabled}
      label={label}
      icon={<Icon className="w-4 h-4 text-white" />}
      sheenColor="#c4b5fd"
    />
  );
}

interface InputGroupProps {
  id?: string;
  label: string;
  placeholder: string;
  type?: string;
  value?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: string;
  rightElement?: ReactNode;
}

function InputGroup({
  id,
  label,
  placeholder,
  type = 'text',
  value,
  onChange,
  autoComplete,
  rightElement,
}: InputGroupProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-white">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`w-full bg-white/[0.07] border border-white/15 rounded-xl h-11 px-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-sky-300/35 focus:border-sky-300/50 ${
            rightElement ? 'pr-11' : ''
          }`}
        />
        {rightElement}
      </div>
    </div>
  );
}
