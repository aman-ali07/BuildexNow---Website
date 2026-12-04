import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Mail,
  MapPin,
  X,
} from 'lucide-react';
import { CONTACT_EMAIL, MEETING_URL, OWNER } from '../data/site';
import {
  BRANDING_PROJECTS,
  GOOGLE_ADS,
  META_ADS,
  MOBILE_APPS,
  SEO_SHOTS,
  SOCIAL_CREATIVES,
  SOCIAL_PROFILES,
  UGC_VIDEOS,
  WEB_PROJECTS,
  WORK_TABS,
} from '../data/work';
import type { UgcVideo, WorkShot, WorkTabId } from '../data/work';

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const PLAY_ICON = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.8c0-.8.9-1.3 1.6-.9l10 6.2c.7.4.7 1.4 0 1.8l-10 6.2c-.7.4-1.6-.1-1.6-.9V5.8z" />
  </svg>
);

type LightboxItem = { src: string; alt: string; width?: number; height?: number };
type LightboxState = { items: LightboxItem[]; index: number } | null;

const FOCUSABLE =
  'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

/**
 * Focus contract for the page modals: move focus into the dialog on open,
 * keep Tab cycling inside it, and hand focus back to the opener on close.
 */
function useDialogFocus(open: boolean) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const node = dialogRef.current;

    const visibleFocusables = () =>
      Array.from(node?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        // offsetParent is null for fixed-position controls, so test for paint instead.
        (el) => el.getClientRects().length > 0,
      );

    node?.focus();

    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = visibleFocusables();
      if (!items.length) {
        event.preventDefault();
        node?.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (!node?.contains(active)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      // Restore after the dialog's DOM is gone, and only if no other dialog
      // took over in the meantime (e.g. lightbox -> UGC player).
      window.setTimeout(() => {
        if (!document.querySelector('[role="dialog"][aria-modal="true"]')) opener?.focus?.();
      }, 0);
    };
  }, [open]);

  return dialogRef;
}

function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

function SectionHeading({
  eyebrow,
  title,
  description,
  accent,
}: {
  eyebrow: string;
  title: string;
  description: string;
  accent?: ReactNode;
}) {
  return (
    <div className="work-heading">
      <span className="work-eyebrow">{eyebrow}</span>
      <h2>
        {title}
        {accent}
      </h2>
      <p>{description}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Lightbox — image viewer for the social / ads / SEO galleries        */
/* ------------------------------------------------------------------ */

function Lightbox({
  state,
  onClose,
  onNavigate,
}: {
  state: LightboxState;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const open = Boolean(state);
  const dialogRef = useDialogFocus(open);
  useScrollLock(open);

  const count = state?.items.length ?? 0;
  const index = state?.index ?? 0;
  const canNavigate = count > 1;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
      if (event.key === 'ArrowRight' && canNavigate) {
        onNavigate((index + 1) % count);
      }
      if (event.key === 'ArrowLeft' && canNavigate) {
        onNavigate((index - 1 + count) % count);
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, index, count, canNavigate, onClose, onNavigate]);

  if (!state) return null;
  const item = state.items[index];

  return (
    <div
      ref={dialogRef}
      className="work-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.alt}
      tabIndex={-1}
    >
      <div className="work-lightbox-backdrop" aria-hidden="true" onClick={onClose} />
      <figure className="work-lightbox-inner">
        <img src={item.src} alt={item.alt} width={item.width} height={item.height} />
        <figcaption className="work-lightbox-caption">
          {item.alt}
          {canNavigate && (
            <span aria-live="polite">
              {' '}
              — {index + 1} / {count}
            </span>
          )}
        </figcaption>
      </figure>
      <button className="work-lightbox-close" type="button" aria-label="Close image" onClick={onClose}>
        <X size={20} />
      </button>
      {canNavigate && (
        <>
          <button
            className="work-lightbox-nav work-lightbox-nav--prev"
            type="button"
            aria-label="Previous image"
            onClick={() => onNavigate((index - 1 + count) % count)}
          >
            <ArrowLeft size={20} />
          </button>
          <button
            className="work-lightbox-nav work-lightbox-nav--next"
            type="button"
            aria-label="Next image"
            onClick={() => onNavigate((index + 1) % count)}
          >
            <ArrowRight size={20} />
          </button>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UGC video player                                                    */
/* ------------------------------------------------------------------ */

function UgcModal({ video, onClose }: { video: UgcVideo | null; onClose: () => void }) {
  const open = Boolean(video);
  const dialogRef = useDialogFocus(open);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!video) return null;

  return (
    <div
      ref={dialogRef}
      className="work-ugc-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${video.brand} — ${video.category} video`}
      tabIndex={-1}
    >
      <div className="work-ugc-backdrop" aria-hidden="true" onClick={onClose} />
      <div className="work-ugc-player">
        <video
          key={video.video}
          src={video.video}
          poster={video.poster}
          controls
          autoPlay
          muted
          playsInline
        />
        <p className="work-ugc-player-caption">
          <strong>{video.brand}</strong>
          <span>{video.category}</span>
        </p>
      </div>
      <button className="work-ugc-close" type="button" aria-label="Close video" onClick={onClose}>
        <X size={20} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Galleries                                                           */
/* ------------------------------------------------------------------ */

function WebGallery() {
  return (
    <div className="work-web-grid">
      {WEB_PROJECTS.map((project) => (
        <a
          className="work-web-card"
          href={project.href}
          target="_blank"
          rel="noopener noreferrer"
          key={project.title}
        >
          <img className="work-web-image" src={project.image} alt={project.title} loading="lazy" />
          <span className="work-web-content">
            <span className="work-web-title">{project.title}</span>
            <span className="work-web-subtitle">{project.subtitle}</span>
          </span>
          <span className="work-web-cta" aria-hidden="true">
            <span className="work-web-cta-arrow">↗</span>
            <span className="work-web-cta-label">View Full Project</span>
          </span>
        </a>
      ))}
    </div>
  );
}

function ShotGallery({
  shots,
  label,
  onOpen,
}: {
  shots: WorkShot[];
  label: string;
  onOpen: (index: number) => void;
}) {
  return (
    <div className="work-shot-grid">
      {shots.map((shot, index) => (
        <button
          className="work-shot"
          type="button"
          key={shot.image}
          onClick={() => onOpen(index)}
          aria-label={`Open ${label.toLowerCase()} ${index + 1} of ${shots.length}`}
        >
          <img
            src={shot.image}
            alt={`${label} ${index + 1} of ${shots.length}`}
            width={shot.width}
            height={shot.height}
            loading="lazy"
          />
        </button>
      ))}
    </div>
  );
}

function CreativeGallery({ onOpen }: { onOpen: (index: number) => void }) {
  const total = SOCIAL_CREATIVES.length;
  return (
    <div className="work-creative-grid">
      {SOCIAL_CREATIVES.map((creative, index) => (
        <button
          className="work-creative"
          type="button"
          key={creative.image}
          onClick={() => onOpen(index)}
          aria-label={`Open social media creative ${index + 1} of ${total}`}
        >
          <img
            src={creative.image}
            alt={`Social media creative ${index + 1} of ${total}`}
            width={creative.width}
            height={creative.height}
            loading="lazy"
          />
        </button>
      ))}
    </div>
  );
}

function ProfileGallery() {
  return (
    <div className="work-profile-grid">
      {SOCIAL_PROFILES.map((profile) => (
        <figure
          className="work-profile-card"
          key={profile.image}
          tabIndex={0}
          aria-label={`${profile.alt} — focus or hover to scroll the full profile`}
        >
          <img src={profile.image} alt={profile.alt} loading="lazy" />
          <figcaption className="work-profile-hint">
            <span aria-hidden="true" /> Hover or focus to explore
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function BrandingGallery({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div className="work-branding-inner">
      <div className="work-branding-grid">
        {BRANDING_PROJECTS.map((project) => (
          <article className="work-branding-card" key={project.title}>
            <div className="work-branding-media">
              {project.video ? (
                <video
                  src={project.video}
                  poster={project.poster}
                  autoPlay={!reduceMotion}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={`${project.title} brand identity motion`}
                />
              ) : (
                <img src={project.image} alt={`${project.title} brand identity`} loading="lazy" />
              )}
            </div>
            <div className="work-branding-info">
              <h3>{project.title}</h3>
              <p>{project.desc}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function MobileGallery() {
  return (
    <div className="work-web-grid">
      {MOBILE_APPS.map((app) => (
        <div className="work-web-card work-web-card--static" key={app.title}>
          <img className="work-web-image" src={app.image} alt={app.title} loading="lazy" />
          <span className="work-web-content">
            <span className="work-web-title">{app.title}</span>
            <span className="work-web-subtitle">{app.desc}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function UgcSection({ onPlay }: { onPlay: (video: UgcVideo) => void }) {
  return (
    <section className="work-ugc">
      <div className="work-heading work-heading--ugc">
        <span className="work-ugc-eyebrow">
          <i aria-hidden="true" /> OUR CREATIVE WORK <i aria-hidden="true" />
        </span>
        <h2>
          UGC That Brings Brands <span>to Life.</span>
        </h2>
        <p>
          From scroll-stopping visuals to engaging brand stories, explore the UGC content we&apos;ve
          created for brands.
        </p>
      </div>
      <div className="work-ugc-grid">
        {UGC_VIDEOS.map((video) => (
          <button
            className="work-ugc-card"
            type="button"
            key={video.video}
            onClick={() => onPlay(video)}
            aria-label={`Play ${video.brand} video`}
          >
            <video src={video.video} poster={video.poster} muted playsInline preload="metadata" />
            <span className="work-ugc-top">{video.category}</span>
            <span className="work-ugc-play" aria-hidden="true">
              {PLAY_ICON}
            </span>
            <span className="work-ugc-bottom">
              <span className="work-ugc-brand">{video.brand}</span>
              <span className="work-ugc-category">UGC • {video.category}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const PANELS: {
  id: WorkTabId;
  eyebrow: string;
  title: string;
  description: string;
  bare?: boolean;
  render: (ctx: {
    openShots: (items: WorkShot[], index: number, label: string) => void;
    openUgc: (video: UgcVideo) => void;
    reduceMotion: boolean;
  }) => ReactNode;
}[] = [
  {
    id: 'web-design',
    eyebrow: 'Selected Website Projects',
    title: 'Websites That Make an Impression.',
    description:
      "A showcase of digital experiences we've designed and developed for ambitious brands — combining thoughtful design, seamless functionality and purposeful user experiences.",
    render: () => <WebGallery />,
  },
  {
    id: 'social-media',
    eyebrow: 'Our Social Media Portfolio',
    title: 'A Portfolio of Social Profiles',
    description: 'A closer look at the brands building their digital presence with BuildexNow.',
    bare: true,
    render: ({ openShots, openUgc }) => (
      <>
        <UgcSection onPlay={openUgc} />
        <section className="work-social-portfolio">
          <SectionHeading
            eyebrow="Our Social Media Portfolio"
            title="A Portfolio of Social Profiles"
            description="A closer look at the brands building their digital presence with BuildexNow."
          />
          <ProfileGallery />
        </section>
        <section className="work-creatives">
          <SectionHeading
            eyebrow="Social Media Creatives"
            title="Visuals That Make Brands Stand Out."
            description="From engaging promotional graphics to scroll-stopping social media designs, we create visuals that capture attention, communicate your brand identity and make every post count."
          />
          <CreativeGallery
            onOpen={(index) => openShots(SOCIAL_CREATIVES, index, 'Social media creative')}
          />
        </section>
      </>
    ),
  },
  {
    id: 'meta-ads',
    eyebrow: 'Meta Ads Campaign Portfolio',
    title: 'Turning Ad Spend Into Brand Growth.',
    description:
      "Explore the Meta advertising campaigns we've created and managed across Facebook and Instagram — combining compelling creatives, precise audience targeting and strategic optimisation.",
    render: ({ openShots }) => (
      <ShotGallery
        shots={META_ADS}
        label="Meta Ads campaign screenshot"
        onOpen={(index) => openShots(META_ADS, index, 'Meta Ads campaign screenshot')}
      />
    ),
  },
  {
    id: 'google-ads',
    eyebrow: 'Google Ads Campaign Portfolio',
    title: 'Campaigns Built to Drive Results.',
    description:
      "Explore the Google Ads campaigns we've managed for brands — combining audience targeting, strategic optimisation and performance-focused advertising to drive meaningful growth.",
    render: ({ openShots }) => (
      <ShotGallery
        shots={GOOGLE_ADS}
        label="Google Ads campaign screenshot"
        onOpen={(index) => openShots(GOOGLE_ADS, index, 'Google Ads campaign screenshot')}
      />
    ),
  },
  {
    id: 'seo',
    eyebrow: 'SEO Portfolio',
    title: 'Making Brands More Visible on Search.',
    description:
      'Explore our SEO work across different industries — from technical optimisation and keyword strategy to content improvements designed to strengthen organic search visibility.',
    render: ({ openShots }) => (
      <ShotGallery
        shots={SEO_SHOTS}
        label="SEO performance report"
        onOpen={(index) => openShots(SEO_SHOTS, index, 'SEO performance report')}
      />
    ),
  },
  {
    id: 'branding',
    eyebrow: 'Brand Identity Portfolio',
    title: 'Building Brands with a Distinct Identity.',
    description:
      'Explore our branding projects — from logo design and visual identities to cohesive brand systems crafted to give businesses a memorable and recognisable presence.',
    render: ({ reduceMotion }) => <BrandingGallery reduceMotion={reduceMotion} />,
  },
  {
    id: 'mobile-app',
    eyebrow: 'Mobile App Portfolio',
    title: 'Apps Designed for Better Experiences.',
    description:
      'Explore our mobile app projects — combining intuitive interfaces, thoughtful user journeys and functional design to create seamless digital experiences across devices.',
    render: () => <MobileGallery />,
  },
];

function ContactSection() {
  return (
    <section className="work-contact">
      <div className="shell">
        <div className="work-contact-panel">
          <div className="work-contact-copy">
            <span className="work-eyebrow">Let&apos;s work together</span>
            <h2>
              Have a project in mind? <span className="serif-accent">Let&apos;s make it happen.</span>
            </h2>
            <p>
              Tell us what you are planning. We will help you find the right shape for the idea — and
              the right way to build it.
            </p>
            <div className="work-contact-actions">
              <a className="btn btn--primary" href={MEETING_URL} target="_blank" rel="noopener noreferrer">
                <CalendarDays size={16} aria-hidden="true" /> Book a meeting
              </a>
              <a className="btn btn--ghost" href={`mailto:${CONTACT_EMAIL}`}>
                <Mail size={16} aria-hidden="true" /> {CONTACT_EMAIL}
              </a>
            </div>
          </div>
          <aside className="work-owner" aria-label="Studio contact">
            <span className="work-owner-avatar" aria-hidden="true">AA</span>
            <p className="work-owner-name">{OWNER.name}</p>
            <p className="work-owner-role">{OWNER.role}</p>
            <ul className="work-owner-list">
              <li>
                <MapPin size={14} aria-hidden="true" /> {OWNER.location}
              </li>
              <li>
                <Mail size={14} aria-hidden="true" />
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </li>
              <li>
                <CalendarDays size={14} aria-hidden="true" />
                <a href={MEETING_URL} target="_blank" rel="noopener noreferrer">
                  cal.id/buildexnow <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default function WorkPage() {
  const [tab, setTab] = useState<WorkTabId>('web-design');
  const [lightbox, setLightbox] = useState<LightboxState>(null);
  const [ugc, setUgc] = useState<UgcVideo | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduceMotion = useReducedMotion() ?? false;

  const openShots = useCallback((items: WorkShot[], index: number, label: string) => {
    setLightbox({
      items: items.map((item, i) => ({
        src: item.image,
        alt: `${label} ${i + 1} of ${items.length}`,
        width: item.width,
        height: item.height,
      })),
      index,
    });
  }, []);

  const navigateLightbox = useCallback((index: number) => {
    setLightbox((current) => (current ? { ...current, index } : current));
  }, []);

  const closeLightbox = useCallback(() => setLightbox(null), []);
  const closeUgc = useCallback(() => setUgc(null), []);

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = -1;
    if (event.key === 'ArrowRight') next = (index + 1) % WORK_TABS.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + WORK_TABS.length) % WORK_TABS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = WORK_TABS.length - 1;
    if (next < 0) return;
    event.preventDefault();
    setTab(WORK_TABS[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="work-page">
      <header className="work-hero">
        <div className="page-hero-orbs" aria-hidden="true">
          <i className="orb orb--one" />
          <i className="orb orb--two" />
        </div>
        <div className="shell work-hero-inner">
          <div className="work-hero-copy">
            <h1>What We&rsquo;re Most Proud Of</h1>
            <p>
              No need to juggle multiple agencies for your website, mobile app, branding, SaaS
              product design, or web development. Our global team handles it all under one roof with
              expertise.
            </p>
            <div className="work-hero-actions">
              <a className="work-hire" href="/contact/">
                Hire Us <span aria-hidden="true">↗</span>
              </a>
              <span className="work-hero-divider" aria-hidden="true" />
              <div className="work-stat">
                <strong>500+</strong>
                <span>Projects Done</span>
              </div>
            </div>
          </div>
          <div className="work-hero-media">
            <video
              src="/assets/work/video/hero.mp4"
              poster="/assets/work/posters/hero.webp"
              autoPlay={!reduceMotion}
              muted
              loop
              playsInline
              controls
              controlsList="nodownload"
              preload="metadata"
              aria-label="BuildexNow work showreel"
            />
          </div>
        </div>
      </header>

      <div className="shell work-tabs">
        <div className="work-tabs-nav" role="tablist" aria-label="Portfolio categories">
          {WORK_TABS.map((entry, index) => {
            const active = entry.id === tab;
            return (
              <button
                key={entry.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                id={`work-tab-${entry.id}`}
                className={active ? 'work-tab is-active' : 'work-tab'}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`work-panel-${entry.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setTab(entry.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                {entry.label}
              </button>
            );
          })}
        </div>

        {PANELS.map((panel) => (
          <section
            key={panel.id}
            id={`work-panel-${panel.id}`}
            className="work-panel"
            role="tabpanel"
            aria-labelledby={`work-tab-${panel.id}`}
            hidden={panel.id !== tab}
            tabIndex={0}
          >
            {panel.id === tab ? (
              <>
                {panel.bare ? null : (
                  <SectionHeading
                    eyebrow={panel.eyebrow}
                    title={panel.title}
                    description={panel.description}
                  />
                )}
                {panel.render({ openShots, openUgc: setUgc, reduceMotion })}
              </>
            ) : null}
          </section>
        ))}
      </div>

      <ContactSection />

      <Lightbox state={lightbox} onClose={closeLightbox} onNavigate={navigateLightbox} />
      <UgcModal video={ugc} onClose={closeUgc} />
    </div>
  );
}
