import { User } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CERTIFICATES, EDUCATIONAL_MEDIA, HERO_MEDIA } from '../data/portfolioData';
import type {
  AvatarBgKey,
  AvatarIconKey,
  AvatarPresetKey,
  ThemeMode,
} from '../utils/portfolioLogic';
import { MetallicButton } from './ui/metallic-button';
import { UserAvatar } from './UserAvatar';

export interface NavbarProfileBadge {
  firstName: string;
  lastName: string;
  displayName: string;
  photoUrl?: string | null;
  avatarPreset: AvatarPresetKey;
  avatarBg: AvatarBgKey;
  avatarIcon: AvatarIconKey;
}

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  profileBadge?: NavbarProfileBadge;
  onOpenProfile?: () => void;
}

type MenuId = 'discover' | 'showcase' | 'sections';

const MENU_ORDER: MenuId[] = ['discover', 'showcase', 'sections'];
const PAD = 20;

const DISCOVER_ROWS = [
  {
    idx: 0,
    title: 'Profile & Bio',
    desc: 'Identity, academic record, and instant resume access.',
    href: '#personal-info',
    img: HERO_MEDIA.imageUrl,
  },
  {
    idx: 1,
    title: 'Education',
    desc: 'Computer Engineering (CSE-DS) at D.J. Sanghvi.',
    href: '#educational',
    img: EDUCATIONAL_MEDIA.studying.imageUrl,
  },
  {
    idx: 2,
    title: 'Core Stack',
    desc: 'Python, Pandas, NumPy, Java, and AI prompting.',
    href: '#skills',
    img: EDUCATIONAL_MEDIA.discussing.imageUrl,
  },
  {
    idx: 3,
    title: 'Credentials',
    desc: 'Verified certificates from IBM, Nvidia, and LIBF.',
    href: '#certificates',
    img: CERTIFICATES[0].previewImage,
  },
];

const SHOWCASE_CARDS = [
  {
    title: 'Projects & Code',
    desc: 'Featured Python workflows and live web systems.',
    href: '#projects',
    img: HERO_MEDIA.imageUrl,
    alt: 'Engineering workspace showcasing code and analytics',
  },
  {
    title: 'Datasets & Lab',
    desc: 'Curated student datasets, cleaning pipelines, and notes.',
    href: '#datasets',
    img: EDUCATIONAL_MEDIA.enjoying.imageUrl,
    alt: 'Students collaborating across campus and analytics workflows',
  },
];

const SECTION_LINKS = [
  { label: 'Welcome & Gratitude', href: '#welcome-gratitude' },
  { label: '3D Cylinder Reel', href: '#cylinder-carousel' },
  { label: 'Datasets', href: '#datasets' },
  { label: 'Activities & Ops', href: '#extracurricular' },
  { label: 'Hobbies', href: '#hobbies' },
];

export function Navbar({
  theme,
  onToggleTheme,
  profileBadge,
  onOpenProfile,
}: NavbarProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeDiscoverIdx, setActiveDiscoverIdx] = useState(0);

  const headerRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const ddRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef<Record<MenuId, HTMLButtonElement | null>>({
    discover: null,
    showcase: null,
    sections: null,
  });
  const panelRefs = useRef<Record<MenuId, HTMLDivElement | null>>({
    discover: null,
    showcase: null,
    sections: null,
  });
  const currentMenuRef = useRef<MenuId | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const pointerOpenedAtRef = useRef<number>(0);

  useEffect(() => {
    let rafId = 0;
    let docHeight = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const refreshDocHeight = () => {
      docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const updateProgress = () => {
      rafId = 0;
      const ratio = Math.min(1, Math.max(0, window.scrollY / docHeight));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(updateProgress);
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(refreshDocHeight)
        : null;
    ro?.observe(document.documentElement);

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', refreshDocHeight, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', refreshDocHeight);
    };
  }, []);

  const setTriggerExpanded = useCallback((activeId: MenuId | null) => {
    for (const id of MENU_ORDER) {
      const btn = triggerRefs.current[id];
      if (btn) {
        btn.setAttribute('aria-expanded', id === activeId ? 'true' : 'false');
      }
    }
  }, []);

  const placeDropdown = useCallback((id: MenuId) => {
    const header = headerRef.current;
    const dd = ddRef.current;
    const panel = panelRefs.current[id];
    const trigger = triggerRefs.current[id];
    if (!header || !dd || !panel || !trigger) return;

    const w = panel.offsetWidth;
    const h = panel.offsetHeight;
    const headerRect = header.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    const parentRect = ((dd.offsetParent as HTMLElement | null) || header).getBoundingClientRect();

    const rawX = triggerRect.left - PAD;
    const clampedViewportX = Math.max(
      headerRect.left + 12,
      Math.min(rawX, headerRect.right - w - 12)
    );
    const relativeX = clampedViewportX - parentRect.left;

    dd.style.setProperty('--x', `${relativeX}px`);
    dd.style.setProperty('--w', `${w}px`);
    dd.style.setProperty('--h', `${h}px`);
  }, []);

  const closeDropdown = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const dd = ddRef.current;
    const currentId = currentMenuRef.current;
    if (dd) dd.classList.remove('open');
    if (currentId) {
      panelRefs.current[currentId]?.removeAttribute('data-state');
    }
    setTriggerExpanded(null);
    currentMenuRef.current = null;
  }, [setTriggerExpanded]);

  const scheduleClose = useCallback(
    (ms = 140) => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = window.setTimeout(() => {
        closeDropdown();
      }, ms);
    },
    [closeDropdown]
  );

  const openDropdown = useCallback(
    (id: MenuId) => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      const dd = ddRef.current;
      const nextPanel = panelRefs.current[id];
      if (!dd || !nextPanel) return;

      const prevId = currentMenuRef.current;
      if (prevId === id) return;

      if (!prevId) {
        dd.classList.add('instant', 'snap');
        for (const pid of MENU_ORDER) {
          const p = panelRefs.current[pid];
          if (p) {
            p.classList.add('snap');
            p.removeAttribute('data-state');
          }
        }
        placeDropdown(id);
        void dd.offsetWidth;
        dd.classList.remove('snap');
        for (const pid of MENU_ORDER) {
          panelRefs.current[pid]?.classList.remove('snap');
        }
        dd.classList.add('open');
        window.requestAnimationFrame(() => {
          dd.classList.remove('instant');
        });
      } else {
        const dir = MENU_ORDER.indexOf(id) > MENU_ORDER.indexOf(prevId) ? 1 : -1;
        const oldPanel = panelRefs.current[prevId];
        if (oldPanel) {
          oldPanel.setAttribute('data-state', dir > 0 ? 'exit-left' : 'exit-right');
        }
        nextPanel.classList.add('snap');
        nextPanel.setAttribute('data-state', dir > 0 ? 'exit-right' : 'exit-left');
        void dd.offsetWidth;
        nextPanel.classList.remove('snap');
        placeDropdown(id);
      }

      nextPanel.setAttribute('data-state', 'active');
      setTriggerExpanded(id);
      currentMenuRef.current = id;
    },
    [placeDropdown, setTriggerExpanded]
  );

  useEffect(() => {
    const onResize = () => {
      if (currentMenuRef.current) {
        placeDropdown(currentMenuRef.current);
      }
      if (window.innerWidth >= 861) {
        setSheetOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const prevOpen = currentMenuRef.current;
      if (prevOpen) {
        closeDropdown();
        triggerRefs.current[prevOpen]?.focus();
      }
      setSheetOpen(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (navRef.current && !navRef.current.contains(target)) {
        closeDropdown();
      }
      if (headerRef.current && !headerRef.current.contains(target)) {
        setSheetOpen(false);
      }
    };

    window.addEventListener('resize', onResize);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, [closeDropdown, placeDropdown]);

  return (
    <header
      ref={headerRef}
      id="header"
      className="nav-font fixed top-0 left-0 right-0 z-50 metallic-divider bg-white/97 dark:bg-[#04060B]/96 transition-colors duration-200"
    >
      <div className="nav-bar gap-4 min-[861px]:gap-8">
        {/* Zone 1: Minimal Cosmic-Peak Brand Emblem & Wordmark */}
        <a
          href="#top"
          aria-label="Arjun Raichura home"
          className="nav-anim-logo justify-self-start inline-flex items-center gap-2.5 text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sky-400"
        >
          <svg
            width="30"
            height="26"
            viewBox="0 0 30 26"
            fill="currentColor"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              fillRule="evenodd"
              d="M3.2 19.6C.4 15.8 1.3 8.6 6.6 4.7 11.3 1.2 18.9.9 23.9 4.1c4.7 3 6.3 9 3.6 13.9-2.9 5.3-9.4 7.7-15.4 7-3.8-.4-6.9-2.4-8.9-5.4ZM9.5 17.2l4.3-6.4 2.6 3.6 1.7-2.2 3.4 5z"
            />
          </svg>
          <span className="font-display text-[15px] sm:text-[17px] font-bold tracking-tight whitespace-nowrap">
            Arjun Raichura
          </span>
        </a>

        {/* Zone 2: Centered Morphing Nav Bar (>= 861px, opacity-only entrance, zero transforms) */}
        <nav
          ref={navRef}
          id="nav"
          aria-label="Main"
          className="nav-anim-center hidden min-[861px]:block"
          onPointerEnter={() => {
            if (closeTimerRef.current !== null) {
              window.clearTimeout(closeTimerRef.current);
              closeTimerRef.current = null;
            }
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') {
              scheduleClose(140);
            }
          }}
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null;
            if (!next || !navRef.current?.contains(next)) {
              scheduleClose(0);
            }
          }}
        >
          <ul className="flex items-center gap-[26px] list-none m-0 p-0">
            <li>
              <button
                ref={(el) => {
                  triggerRefs.current.discover = el;
                }}
                type="button"
                className="nav-trigger"
                data-menu="discover"
                aria-expanded="false"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') {
                    pointerOpenedAtRef.current = Date.now();
                    openDropdown('discover');
                  }
                }}
                onClick={(e) => {
                  const justOpenedByHover =
                    e.detail > 0 && Date.now() - pointerOpenedAtRef.current < 350;
                  if (currentMenuRef.current === 'discover' && !justOpenedByHover) {
                    closeDropdown();
                  } else {
                    openDropdown('discover');
                  }
                }}
              >
                <span>Discover</span>
                <svg
                  className="nav-chevron"
                  width="8"
                  height="5"
                  viewBox="0 0 8 5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M1 1l3 3 3-3"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </li>

            <li>
              <button
                ref={(el) => {
                  triggerRefs.current.showcase = el;
                }}
                type="button"
                className="nav-trigger"
                data-menu="showcase"
                aria-expanded="false"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') {
                    pointerOpenedAtRef.current = Date.now();
                    openDropdown('showcase');
                  }
                }}
                onClick={(e) => {
                  const justOpenedByHover =
                    e.detail > 0 && Date.now() - pointerOpenedAtRef.current < 350;
                  if (currentMenuRef.current === 'showcase' && !justOpenedByHover) {
                    closeDropdown();
                  } else {
                    openDropdown('showcase');
                  }
                }}
              >
                <span>Showcase</span>
                <svg
                  className="nav-chevron"
                  width="8"
                  height="5"
                  viewBox="0 0 8 5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M1 1l3 3 3-3"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </li>

            <li>
              <button
                ref={(el) => {
                  triggerRefs.current.sections = el;
                }}
                type="button"
                className="nav-trigger"
                data-menu="sections"
                aria-expanded="false"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') {
                    pointerOpenedAtRef.current = Date.now();
                    openDropdown('sections');
                  }
                }}
                onClick={(e) => {
                  const justOpenedByHover =
                    e.detail > 0 && Date.now() - pointerOpenedAtRef.current < 350;
                  if (currentMenuRef.current === 'sections' && !justOpenedByHover) {
                    closeDropdown();
                  } else {
                    openDropdown('sections');
                  }
                }}
              >
                <span>Explore</span>
                <svg
                  className="nav-chevron"
                  width="8"
                  height="5"
                  viewBox="0 0 8 5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M1 1l3 3 3-3"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </li>

            <li>
              <a
                id="story-link"
                href="#blog"
                className="nav-plain-link"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') scheduleClose(60);
                }}
              >
                Field Notes
              </a>
            </li>
          </ul>

          {/* Shared Morphing Dropdown Container */}
          <div ref={ddRef} className="dd" id="dd">
            {/* Panel A: Discover */}
            <div
              ref={(el) => {
                panelRefs.current.discover = el;
              }}
              className="dd-panel"
              id="p-discover"
              data-panel="discover"
            >
              <div className="d-list">
                {DISCOVER_ROWS.map((row) => {
                  const isActive = activeDiscoverIdx === row.idx;
                  return (
                    <a
                      key={row.href}
                      href={row.href}
                      data-img={row.idx}
                      onPointerEnter={() => setActiveDiscoverIdx(row.idx)}
                      onFocus={() => setActiveDiscoverIdx(row.idx)}
                      onClick={closeDropdown}
                      className={`d-item ${isActive ? 'is-active' : ''}`}
                    >
                      <strong>{row.title}</strong>
                      <span>{row.desc}</span>
                    </a>
                  );
                })}
              </div>
              <div className="d-media" aria-hidden="true">
                {DISCOVER_ROWS.map((row) => (
                  <img
                    key={row.idx}
                    src={row.img}
                    alt=""
                    referrerPolicy="no-referrer"
                    className={activeDiscoverIdx === row.idx ? 'is-active' : ''}
                  />
                ))}
              </div>
            </div>

            {/* Panel B: Showcase */}
            <div
              ref={(el) => {
                panelRefs.current.showcase = el;
              }}
              className="dd-panel"
              id="p-showcase"
              data-panel="showcase"
            >
              {SHOWCASE_CARDS.map((card) => (
                <a
                  key={card.href}
                  href={card.href}
                  onClick={closeDropdown}
                  className="dd-card"
                >
                  <img src={card.img} alt={card.alt} referrerPolicy="no-referrer" />
                  <strong>{card.title}</strong>
                  <span>{card.desc}</span>
                </a>
              ))}
            </div>

            {/* Panel C: Explore Sections */}
            <div
              ref={(el) => {
                panelRefs.current.sections = el;
              }}
              className="dd-panel"
              id="p-sections"
              data-panel="sections"
            >
              {SECTION_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeDropdown}
                  className="dd-r-link"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </nav>

        {/* Zone 3: Clear Private Profile Button + Single Primary CTA / Mobile Sheet Trigger */}
        <div className="nav-anim-actions justify-self-end flex items-center gap-2.5 sm:gap-3 shrink-0">
          {profileBadge && onOpenProfile && (
            <MetallicButton
              type="button"
              size="sm"
              active
              onClick={onOpenProfile}
              dataTestId="navbar-profile-btn"
              ariaLabel="Open my private user profile, location, and avatar"
              title="My Private Profile, Google Maps Location & Avatar"
              label={
                profileBadge.firstName
                  ? `${profileBadge.firstName} · Profile`
                  : 'My Profile'
              }
              sheenColor="#c4b5fd"
            >
              <UserAvatar
                firstName={profileBadge.firstName}
                lastName={profileBadge.lastName}
                displayName={profileBadge.displayName}
                photoUrl={profileBadge.photoUrl}
                avatarPreset={profileBadge.avatarPreset}
                avatarBg={profileBadge.avatarBg}
                avatarIcon={profileBadge.avatarIcon}
                size="sm"
              />
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-white whitespace-nowrap">
                <span className="hidden sm:inline truncate max-w-[92px]">
                  {profileBadge.firstName || 'User'}
                </span>
                <span className="hidden sm:inline text-white/50" aria-hidden="true">·</span>
                <span>Profile</span>
                <User className="w-3 h-3 text-sky-300 hidden md:inline" aria-hidden="true" />
              </span>
            </MetallicButton>
          )}

          <div className="hidden min-[861px]:inline-flex">
            <MetallicButton
              href="#contact"
              size="sm"
              label="Contact Me"
              sheenColor="#38bdf8"
            />
          </div>

          <div className="min-[861px]:hidden inline-flex">
            <MetallicButton
              type="button"
              size="icon"
              viewMode="icon"
              onClick={() => setSheetOpen((prev) => !prev)}
              ariaLabel={sheetOpen ? 'Close menu' : 'Open menu'}
              ariaExpanded={sheetOpen}
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M2 5.5h12M2 10.5h12"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    className="text-white"
                  />
                </svg>
              }
            />
          </div>
        </div>
      </div>

      {/* Smooth compositor-only reading scroll progress hairline */}
      <div aria-hidden="true" className="h-[2px] w-full bg-transparent overflow-hidden">
        <div
          ref={progressBarRef}
          className="h-full w-full bg-[#2563EB] dark:bg-sky-300/80 origin-left will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Mobile Glass Sheet (<= 860px) */}
      <div
        id="sheet"
        className={`nav-sheet text-slate-900 dark:text-white ${sheetOpen ? 'open' : ''}`}
      >
        <h3>Discover</h3>
        {DISCOVER_ROWS.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setSheetOpen(false)}>
            {item.title}
          </a>
        ))}

        <h3>Showcase</h3>
        {SHOWCASE_CARDS.map((card) => (
          <a key={card.href} href={card.href} onClick={() => setSheetOpen(false)}>
            {card.title}
          </a>
        ))}

        <h3>Explore</h3>
        {SECTION_LINKS.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setSheetOpen(false)}>
            {item.label}
          </a>
        ))}

        <h3>Account &amp; Connect</h3>
        {onOpenProfile && (
          <div className="px-2 py-1.5">
            <MetallicButton
              type="button"
              fullWidth
              size="sm"
              onClick={() => {
                setSheetOpen(false);
                onOpenProfile();
              }}
              label="My Profile & Avatar"
            />
          </div>
        )}
        <a href="#blog" onClick={() => setSheetOpen(false)}>
          Field Notes
        </a>
        <a href="#contact" onClick={() => setSheetOpen(false)}>
          Contact Me
        </a>

        <div className="mt-3 pt-3 px-2 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between">
          <span className="text-xs text-slate-600 dark:text-white/60">Appearance</span>
          <MetallicButton
            type="button"
            size="xs"
            onClick={onToggleTheme}
            label={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
          />
        </div>
      </div>
    </header>
  );
}
