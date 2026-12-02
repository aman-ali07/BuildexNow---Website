import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download } from 'lucide-react';
import { PageHero, CtaBand } from '../components/PageShell';
import { Eyebrow, SectionHeading } from '../components/ui/Primitives';
import '../styles/brand-kit.css';

const CORE_COLOURS = [
  { name: 'Canvas', hex: '#111111', role: 'Foundation / dark surfaces', dark: true },
  { name: 'Signal', hex: '#C8FF4D', role: 'Primary action & emphasis', dark: false },
  { name: 'Paper', hex: '#FDFCF7', role: 'Light interludes', dark: false },
];

const SUPPORT_COLOURS = [
  { name: 'Surface', hex: '#1A1A1A' },
  { name: 'Line', hex: '#2B2B2B' },
  { name: 'Text dim', hex: '#A0A0A0' },
  { name: 'Accent bright', hex: '#D3FF70' },
  { name: 'Accent deep', hex: '#B7FF17' },
  { name: 'Accent ink', hex: '#4A6B00' },
];

const TYPE_SCALE = [
  { label: 'Display', sample: 'Build what comes next.', spec: 'Inter Bold · 64 / 68 · −2%', size: 'var(--bk-display)' },
  { label: 'Heading 1', sample: 'Design with intent.', spec: 'Inter Bold · 48 / 56 · −1.5%', size: 'var(--bk-h1)' },
  { label: 'Heading 2', sample: 'Clarity at every scale.', spec: 'Inter SemiBold · 32 / 40', size: 'var(--bk-h2)' },
  { label: 'Body', sample: 'Good typography gets out of the way and lets the idea speak.', spec: 'Inter Regular · 16 / 26', size: 'var(--bk-body)' },
  { label: 'Caption', sample: 'Small text, same care.', spec: 'Inter Regular · 12 / 18 · 2% tracking', size: 'var(--bk-caption)' },
];

const BOARDS = [
  { file: '01-cover.png', label: 'Cover' },
  { file: '02-logo.png', label: 'Logo' },
  { file: '03-colour.png', label: 'Colour' },
  { file: '04-type.png', label: 'Type' },
  { file: '05-interface.png', label: 'Interface' },
  { file: '06-in-use.png', label: 'In use' },
];

function ColourChip({ hex }: { hex: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button className="bk-chip" type="button" onClick={copy} aria-label={`Copy ${hex}`}>
      <span className="bk-chip__swatch" style={{ background: hex }} aria-hidden="true" />
      <span className="bk-chip__hex">{hex}</span>
      {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
    </button>
  );
}

export default function BrandKitPage() {
  return (
    <>
      <PageHero
        eyebrow="Brand kit"
        title="One signal. Everything else is support."
        description="The BuildexNow identity in one place — mark, colour, type and interface rules. Built in FigCraft, mirrored here for everyday use."
        accent={
          <div className="bk-hero-actions">
            <a className="btn btn--primary" href="/brand-kit/BuildexNow-Brand-Kit.figcraft" download>
              <Download size={15} aria-hidden="true" /> Download source .figcraft
            </a>
            <a className="btn btn--ghost" href="#boards">Browse the boards</a>
          </div>
        }
      />

      <section className="section section--tight">
        <div className="shell">
          <SectionHeading
            eyebrow="01 / Identity"
            title="The mark & the lockup"
            description="Use the full lockup where the brand is introduced. Use the symbol alone where recognition is already established."
          />
          <div className="bk-logo-grid">
            <figure className="bk-logo-card bk-logo-card--dark">
              <figcaption>Primary lockup · dark</figcaption>
              <img src="/assets/brand/buildexnow-lockup.png" alt="BuildexNow lockup in white and lime on dark" width={1766} height={349} />
            </figure>
            <figure className="bk-logo-card bk-logo-card--dark">
              <figcaption>Symbol</figcaption>
              <img className="bk-logo-card__mark" src="/assets/brand/buildexnow-mark.png" alt="BuildexNow lime geometric symbol" width={480} height={297} />
            </figure>
            <figure className="bk-logo-card bk-logo-card--paper">
              <figcaption>On paper · ink version</figcaption>
              <img src="/assets/brand/buildexnow-lockup-ink.png" alt="BuildexNow lockup in ink and dark lime on paper" width={1766} height={349} />
            </figure>
          </div>
          <div className="bk-rules">
            <div><strong>Clear space</strong><span>At least one mark-height of empty space on every side.</span></div>
            <div><strong>Minimum size</strong><span>24 px digital · 12 mm print for the symbol.</span></div>
            <div><strong>Do not</strong><span>Stretch, rotate, recolor or place on low-contrast backgrounds.</span></div>
          </div>
        </div>
      </section>

      <section className="section section--tight bk-band">
        <div className="shell">
          <SectionHeading
            eyebrow="02 / Colour"
            title="One signal. Everything else is support."
            description="Charcoal holds the stage; neon lime marks the action. Paper lightens the pauses. Click a swatch to copy its hex."
          />
          <div className="bk-core-grid">
            {CORE_COLOURS.map((colour) => (
              <div
                className={`bk-core ${colour.dark ? 'bk-core--outlined' : ''}`}
                key={colour.name}
                style={{ background: colour.hex, color: colour.dark ? '#FFFFFF' : colour.name === 'Paper' ? '#17171A' : '#111111' }}
              >
                <span className="bk-core__name">{colour.name}</span>
                <strong>{colour.hex}</strong>
                <span className="bk-core__role">{colour.role}</span>
              </div>
            ))}
          </div>
          <div className="bk-chips">
            {SUPPORT_COLOURS.map((colour) => <ColourChip hex={colour.hex} key={colour.hex} />)}
          </div>
          <p className="bk-note">On paper, swap Signal for Accent ink (#4A6B00) to keep text at AA contrast.</p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <SectionHeading
            eyebrow="03 / Type"
            title="Inter leads. Serif adds emphasis."
            description="A restrained pairing: Inter for everything functional, Instrument Serif italic for the one line that should slow the reader down."
          />
          <div className="bk-type">
            {TYPE_SCALE.map((row) => (
              <div className="bk-type__row" key={row.label}>
                <span className="bk-type__label">{row.label}</span>
                <span className="bk-type__sample" style={{ fontSize: row.size }}>{row.sample}</span>
                <span className="bk-type__spec">{row.spec}</span>
              </div>
            ))}
          </div>
          <p className="bk-serif">Make it matter. <span>— Instrument Serif Italic</span></p>
        </div>
      </section>

      <section className="section section--tight bk-band" id="boards">
        <div className="shell">
          <SectionHeading
            eyebrow="04 / The source file"
            title="Six boards, one editable system."
            description="The complete kit is a native FigCraft document with shared paint styles. Download it, or preview each board below."
          />
          <div className="bk-download">
            <div>
              <Eyebrow>Source</Eyebrow>
              <h3>BuildexNow Brand Kit</h3>
              <p>FigCraft document · 6 pages · shared brand styles · 346 KB</p>
            </div>
            <a className="btn btn--primary" href="/brand-kit/BuildexNow-Brand-Kit.figcraft" download>
              <Download size={15} aria-hidden="true" /> Download .figcraft
            </a>
          </div>
          <div className="bk-boards">
            {BOARDS.map((board, index) => (
              <a className="bk-board" href={`/brand-kit/${board.file}`} key={board.file}>
                <img src={`/brand-kit/${board.file}`} alt={`${board.label} board from the BuildexNow brand kit`} width={1600} height={1000} loading="lazy" />
                <span><em>{String(index + 1).padStart(2, '0')}</em>{board.label}<ArrowUpRight size={14} aria-hidden="true" /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
