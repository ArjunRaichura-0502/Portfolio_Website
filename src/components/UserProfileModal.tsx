import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Lock,
  LogOut,
  MapPin,
  Save,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { authFetch, syncAuroraUserProfile } from '../firebase';
import {
  AVATAR_BG_OPTIONS,
  AVATAR_ICON_OPTIONS,
  AVATAR_PRESET_OPTIONS,
  formatLocationOrigin,
  isValidDateOfBirth,
  resolveAvatarConfig,
  type AvatarBgKey,
  type AvatarIconKey,
  type AvatarPresetKey,
} from '../utils/portfolioLogic';
import {
  GoogleMapsLocationPicker,
  type ResolvedLocationPayload,
} from './GoogleMapsLocationPicker';
import { UserAvatar } from './UserAvatar';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';

export interface UserProfileSnapshot {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  location: ResolvedLocationPayload | null;
  bio: string;
  avatarPreset: AvatarPresetKey;
  avatarBg: AvatarBgKey;
  avatarIcon: AvatarIconKey;
  sharingConsent: boolean;
}

interface UserProfileModalProps {
  open: boolean;
  onClose: () => void;
  user: User;
  profileSnapshot: UserProfileSnapshot;
  onProfileSaved: (next: UserProfileSnapshot) => void;
  onSignOut: () => void;
}

export function UserProfileModal({
  open,
  onClose,
  user,
  profileSnapshot,
  onProfileSaved,
  onSignOut,
}: UserProfileModalProps) {
  const [firstName, setFirstName] = useState(profileSnapshot.firstName);
  const [lastName, setLastName] = useState(profileSnapshot.lastName);
  const [dateOfBirth, setDateOfBirth] = useState(profileSnapshot.dateOfBirth);
  const [location, setLocation] = useState<ResolvedLocationPayload | null>(
    profileSnapshot.location
  );
  const [bio, setBio] = useState(profileSnapshot.bio);
  const [avatarPreset, setAvatarPreset] = useState<AvatarPresetKey>(
    profileSnapshot.avatarPreset
  );
  const [avatarBg, setAvatarBg] = useState<AvatarBgKey>(profileSnapshot.avatarBg);
  const [avatarIcon, setAvatarIcon] = useState<AvatarIconKey>(
    profileSnapshot.avatarIcon
  );
  const [sharingConsent, setSharingConsent] = useState(
    profileSnapshot.sharingConsent
  );
  const [activeTab, setActiveTab] = useState<'details' | 'avatar' | 'privacy'>(
    'details'
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setFirstName(profileSnapshot.firstName);
    setLastName(profileSnapshot.lastName);
    setDateOfBirth(profileSnapshot.dateOfBirth);
    setLocation(profileSnapshot.location);
    setBio(profileSnapshot.bio);
    setAvatarPreset(profileSnapshot.avatarPreset);
    setAvatarBg(profileSnapshot.avatarBg);
    setAvatarIcon(profileSnapshot.avatarIcon);
    setSharingConsent(profileSnapshot.sharingConsent);
  }, [profileSnapshot, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSave = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setNotice('');
      setError('');

      const cleanFirst = firstName.trim();
      const cleanLast = lastName.trim();
      if (!cleanFirst || !cleanLast) {
        setError('Please enter both your first and last name.');
        setActiveTab('details');
        return;
      }

      const dobCheck = isValidDateOfBirth(dateOfBirth);
      if (!dobCheck.isValid) {
        setError(dobCheck.error || 'Please enter a valid date of birth.');
        setActiveTab('details');
        return;
      }

      setSaving(true);
      try {
        const res = await authFetch('/api/profile', {
          method: 'PUT',
          body: JSON.stringify({
            firstName: cleanFirst,
            lastName: cleanLast,
            dateOfBirth: dateOfBirth.trim() || null,
            hometown: location
              ? formatLocationOrigin(
                  location.city,
                  location.region,
                  location.country,
                  location.formattedAddress
                )
              : null,
            locationAddress: location?.formattedAddress ?? null,
            locationCity: location?.city ?? null,
            locationRegion: location?.region ?? null,
            locationCountry: location?.country ?? null,
            locationLat: location?.lat ?? null,
            locationLng: location?.lng ?? null,
            locationPlaceId: location?.placeId ?? null,
            avatarPreset,
            avatarBg,
            avatarIcon,
            bio: bio.trim() || null,
            sharingConsent,
          }),
        });

        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(payload.error || 'Could not save your private profile.');
        }

        const providerRaw = user.providerData?.[0]?.providerId;
        const provider =
          providerRaw === 'google.com'
            ? 'google'
            : providerRaw === 'github.com'
              ? 'github'
              : 'password';

        await syncAuroraUserProfile(user, {
          firstName: cleanFirst,
          lastName: cleanLast,
          dateOfBirth: dateOfBirth.trim(),
          locationAddress: location?.formattedAddress ?? '',
          locationCity: location?.city ?? '',
          locationRegion: location?.region ?? '',
          locationCountry: location?.country ?? '',
          bio: bio.trim(),
          avatarPreset,
          avatarBg,
          avatarIcon,
          sharingConsent,
          provider,
          activePhase: 3,
        });

        onProfileSaved({
          firstName: cleanFirst,
          lastName: cleanLast,
          dateOfBirth: dateOfBirth.trim(),
          location,
          bio: bio.trim(),
          avatarPreset,
          avatarBg,
          avatarIcon,
          sharingConsent,
        });
        setNotice('Private profile saved securely.');
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to save profile details.'
        );
      } finally {
        setSaving(false);
      }
    },
    [
      avatarBg,
      avatarIcon,
      avatarPreset,
      bio,
      dateOfBirth,
      firstName,
      lastName,
      location,
      onProfileSaved,
      sharingConsent,
      user,
    ]
  );

  if (!open || typeof document === 'undefined') return null;

  const fullName = `${firstName} ${lastName}`.trim() || user.displayName || 'Aurora Member';
  const cfg = resolveAvatarConfig({ avatarPreset, avatarBg, avatarIcon });
  const providerId = user.providerData?.[0]?.providerId || 'password';
  const providerLabel =
    providerId === 'google.com'
      ? 'Google OAuth'
      : providerId === 'github.com'
        ? 'GitHub OAuth'
        : 'Email Auth';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="private-profile-modal-title"
      data-testid="user-profile-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] metallic-frame"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full max-h-[calc(90vh-4px)] flex flex-col metallic-frame-inner overflow-hidden">
        {/* Header */}
        <div className="relative overflow-hidden px-5 sm:px-6 py-4 metallic-divider flex items-center justify-between gap-4 bg-slate-50/70 dark:bg-[#050812]/80">
          <GlowHorizonFM variant="top" className="opacity-25 dark:opacity-50" />
          <div className="relative z-10 flex items-center gap-3.5 min-w-0">
            <UserAvatar
              firstName={firstName}
              lastName={lastName}
              displayName={fullName}
              photoUrl={user.photoURL}
              avatarPreset={cfg.preset}
              avatarBg={cfg.bg}
              avatarIcon={cfg.icon}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="private-profile-modal-title"
                  className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
                >
                  {fullName}
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono-tabular text-emerald-600 dark:text-emerald-400">
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  <span>{sharingConsent ? 'Shared (Opt-in)' : 'Private'}</span>
                </span>
              </div>
              <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.email || 'Signed-in Account'} · {providerLabel}
              </p>
            </div>
          </div>

          <div className="relative z-10 shrink-0">
            <MetallicButton
              size="icon"
              viewMode="icon"
              onClick={onClose}
              ariaLabel="Close private profile"
              icon={<X className="w-4 h-4 text-white" />}
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 sm:px-6 pt-3 pb-2.5 border-b border-slate-200 dark:border-white/10 flex items-center gap-2 overflow-x-auto">
          <MetallicButton
            size="xs"
            active={activeTab === 'details'}
            ariaPressed={activeTab === 'details'}
            onClick={() => setActiveTab('details')}
            label="My Details"
            icon={<UserCheck className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
          />
          <MetallicButton
            size="xs"
            active={activeTab === 'avatar'}
            ariaPressed={activeTab === 'avatar'}
            onClick={() => setActiveTab('avatar')}
            label="Create / Select Avatar"
            icon={<Sparkles className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
          />
          <MetallicButton
            size="xs"
            active={activeTab === 'privacy'}
            ariaPressed={activeTab === 'privacy'}
            onClick={() => setActiveTab('privacy')}
            label="Privacy & Permissions"
            icon={<ShieldCheck className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
          />
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {activeTab === 'details' && (
            <div className="space-y-4">
              {/* Stored Summary Snapshot */}
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/75 dark:bg-white/[0.03] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="kicker-mono text-slate-500 dark:text-slate-400 block">
                    Stored Name
                  </span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {fullName}
                  </span>
                </div>
                <div>
                  <span className="kicker-mono text-slate-500 dark:text-slate-400 block">
                    Date of Birth
                  </span>
                  <span className="font-mono-tabular font-medium text-slate-900 dark:text-white">
                    {dateOfBirth || 'Not set'}
                  </span>
                </div>
                <div>
                  <span className="kicker-mono text-slate-500 dark:text-slate-400 block">
                    Account Email
                  </span>
                  <span className="font-mono-tabular font-medium text-slate-900 dark:text-white break-all">
                    {user.email || '—'}
                  </span>
                </div>
                <div>
                  <span className="kicker-mono text-slate-500 dark:text-slate-400 block">
                    Saved Location
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-900 dark:text-white">
                    <MapPin className="w-3 h-3 text-sky-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {location
                        ? formatLocationOrigin(
                            location.city,
                            location.region,
                            location.country,
                            location.formattedAddress
                          )
                        : 'Not set'}
                    </span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profile-first-name"
                    className="block kicker-mono text-slate-600 dark:text-slate-400 mb-1"
                  >
                    First Name
                  </label>
                  <input
                    id="profile-first-name"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#050812]/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-last-name"
                    className="block kicker-mono text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Last Name
                  </label>
                  <input
                    id="profile-last-name"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#050812]/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profile-dob"
                    className="block kicker-mono text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Date of Birth
                  </label>
                  <input
                    id="profile-dob"
                    type="date"
                    value={dateOfBirth}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#050812]/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-email-readonly"
                    className="block kicker-mono text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Email (Verified Account)
                  </label>
                  <input
                    id="profile-email-readonly"
                    type="email"
                    value={user.email || ''}
                    readOnly
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 cursor-not-allowed"
                  />
                </div>
              </div>

              <GoogleMapsLocationPicker
                value={location}
                onChange={setLocation}
                authenticated
                variant="profile"
              />

              <div>
                <label
                  htmlFor="profile-bio"
                  className="block kicker-mono text-slate-600 dark:text-slate-400 mb-1"
                >
                  Personal Bio
                </label>
                <textarea
                  id="profile-bio"
                  rows={3}
                  maxLength={500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell a little about yourself, your discipline, or interests..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#050812]/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>
          )}

          {activeTab === 'avatar' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/75 dark:bg-white/[0.03] p-5 flex items-center gap-5">
                <UserAvatar
                  firstName={firstName}
                  lastName={lastName}
                  displayName={fullName}
                  photoUrl={user.photoURL}
                  avatarPreset={avatarPreset}
                  avatarBg={avatarBg}
                  avatarIcon={avatarIcon}
                  size="lg"
                />
                <div className="space-y-1">
                  <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Live Avatar Preview
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Choose a preset frame, blend colors, and pick your emblem—or use your OAuth photo.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="kicker-mono text-slate-600 dark:text-slate-400">
                  1. Select Style
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {AVATAR_PRESET_OPTIONS.map((opt) => {
                    const active = avatarPreset === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAvatarPreset(opt.id)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#2563EB] dark:border-sky-400 bg-blue-50/70 dark:bg-sky-500/10'
                            : 'border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/[0.05]'
                        }`}
                      >
                        <UserAvatar
                          firstName={firstName}
                          lastName={lastName}
                          displayName={fullName}
                          photoUrl={user.photoURL}
                          avatarPreset={opt.id}
                          avatarBg={avatarBg}
                          avatarIcon={avatarIcon}
                          size="sm"
                        />
                        <span className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="kicker-mono text-slate-600 dark:text-slate-400">
                  2. Backdrop Palette
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {AVATAR_BG_OPTIONS.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setAvatarBg(bg.id)}
                      className={`px-2.5 py-2 rounded-xl border text-center space-y-1.5 cursor-pointer transition-all ${
                        avatarBg === bg.id
                          ? 'border-[#2563EB] dark:border-sky-400 bg-blue-50/60 dark:bg-sky-500/10'
                          : 'border-slate-200 dark:border-white/15'
                      }`}
                    >
                      <span
                        className={`block mx-auto w-6 h-6 rounded-full bg-gradient-to-br ${bg.gradient}`}
                      />
                      <span className="block text-[11px] text-slate-700 dark:text-slate-200 truncate">
                        {bg.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="kicker-mono text-slate-600 dark:text-slate-400">
                  3. Custom Emblem
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {AVATAR_ICON_OPTIONS.map((iconOpt) => (
                    <button
                      key={iconOpt.id}
                      type="button"
                      onClick={() => setAvatarIcon(iconOpt.id)}
                      className={`px-2.5 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                        avatarIcon === iconOpt.id
                          ? 'border-[#2563EB] dark:border-sky-400 bg-blue-50/60 dark:bg-sky-500/10 text-[#2563EB] dark:text-sky-300'
                          : 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {iconOpt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Protected Personal Vault</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  Your name, date of birth, email, location, bio, and avatar remain visible only to you inside this private profile menu. Other visitors can never list, view, or query your account details.
                </p>
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/75 dark:bg-white/[0.03] p-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sharingConsent}
                  onChange={(e) => setSharingConsent(e.target.checked)}
                  data-testid="sharing-consent-checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-sky-400 cursor-pointer"
                />
                <div className="space-y-1">
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                    Allow explicit sharing with portfolio owner
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Disabled by default. Enable only if you wish to share your profile and origin with Arjun Raichura; you can revoke consent anytime.
                  </span>
                </div>
              </label>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Location lookup powered by Google Maps Platform ·{' '}
                <a
                  href="https://maps.google.com/help/terms_maps/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-slate-700 dark:hover:text-slate-200"
                >
                  Terms
                </a>{' '}
                &amp;{' '}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-slate-700 dark:hover:text-slate-200"
                >
                  Privacy
                </a>
              </p>
            </div>
          )}

          {notice && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{notice}</span>
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
            >
              {error}
            </p>
          )}

          <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <MetallicButton
              size="sm"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              label="Sign Out"
              icon={<LogOut className="w-3.5 h-3.5 text-rose-300" aria-hidden="true" />}
            />

            <MetallicButton
              type="submit"
              size="sm"
              active
              disabled={saving}
              dataTestId="save-private-profile-btn"
              label={saving ? 'Saving...' : 'Save Private Profile'}
              icon={<Save className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
            />
          </div>
        </form>
        </div>
      </div>
    </div>,
    document.body
  );
}
