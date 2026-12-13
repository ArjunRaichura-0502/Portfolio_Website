import { BookOpen, Compass, Crown, Headphones, Sparkles, Terminal } from 'lucide-react';
import { useState } from 'react';
import {
  AVATAR_BG_OPTIONS,
  getInitialsFromName,
  resolveAvatarConfig,
  type AvatarIconKey,
} from '../utils/portfolioLogic';

interface UserAvatarProps {
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  photoUrl?: string | null;
  avatarPreset?: string | null;
  avatarBg?: string | null;
  avatarIcon?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function renderMotifIcon(icon: AvatarIconKey, className: string) {
  switch (icon) {
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'crown':
      return <Crown className={className} aria-hidden="true" />;
    case 'headphones':
      return <Headphones className={className} aria-hidden="true" />;
    case 'sparkles':
    default:
      return <Sparkles className={className} aria-hidden="true" />;
  }
}

export function UserAvatar({
  firstName,
  lastName,
  displayName,
  photoUrl,
  avatarPreset,
  avatarBg,
  avatarIcon,
  size = 'sm',
  className = '',
}: UserAvatarProps) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const cfg = resolveAvatarConfig({ avatarPreset, avatarBg, avatarIcon });
  const bgObj =
    AVATAR_BG_OPTIONS.find((item) => item.id === cfg.bg) ?? AVATAR_BG_OPTIONS[0];
  const initials = getInitialsFromName(firstName, lastName, displayName);

  const dims =
    size === 'lg'
      ? 'w-16 h-16 text-lg'
      : size === 'md'
        ? 'w-10 h-10 text-xs'
        : 'w-7 h-7 text-[11px]';

  const iconDims =
    size === 'lg' ? 'w-6 h-6' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  if (cfg.preset === 'oauth' && photoUrl && !photoFailed) {
    return (
      <img
        src={photoUrl}
        alt={displayName || initials}
        referrerPolicy="no-referrer"
        onError={() => setPhotoFailed(true)}
        className={`${dims} rounded-full object-cover ring-2 ${bgObj.ring} shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center rounded-full bg-gradient-to-br ${bgObj.gradient} text-white font-display font-bold tracking-tight ring-2 ${bgObj.ring} overflow-hidden shrink-0 select-none ${dims} ${className}`}
    >
      {cfg.preset === 'orbit' && (
        <span className="absolute inset-1 rounded-full border border-white/45 pointer-events-none" />
      )}
      {cfg.preset === 'crest' && (
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.38),transparent_60%)] pointer-events-none" />
      )}
      {cfg.preset === 'horizon' && (
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/35 to-transparent pointer-events-none" />
      )}
      {cfg.preset === 'initials' ? (
        <span>{initials}</span>
      ) : cfg.preset === 'cosmic' ? (
        <span className="flex items-center gap-0.5">
          {size === 'lg' ? renderMotifIcon(cfg.icon, 'w-5 h-5 mr-0.5') : null}
          <span>{initials}</span>
        </span>
      ) : (
        renderMotifIcon(cfg.icon, iconDims)
      )}
    </span>
  );
}
