import { lazy, Suspense, useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  Mail,
  Moon,
  PlusSquare,
  Share2,
  Sun,
} from 'lucide-react';
import { useTheme } from './context/theme';
import { BUILDX_DATA, type BuildXLinkItem } from './data/buildXData';
import { GithubIcon, InstagramIcon, LinkedinIcon, TwitterIcon } from './components/Icons';
import { PixelBorder } from './components/PixelBorder';
import { PixelWordmarkFooter } from './components/PixelWordmarkFooter';
import { Tilt3D } from './components/Tilt3D';
import { assetUrl } from './utils/assetUrl';

const ThreeBackdrop = lazy(() =>
  import('./components/ThreeBackdrop').then((m) => ({ default: m.ThreeBackdrop }))
);

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { brand, links } = BUILDX_DATA;
  const [copiedLink, setCopiedLink] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / h) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleShare = () => {
    const url = typeof window !== 'undefined' ? window.location.href : brand.githubUrl;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const renderIcon = (kind: BuildXLinkItem['kind']) => {
    switch (kind) {
      case 'projects':
        return <Layers className="w-4 h-4 text-[var(--accent)]" />;
      case 'submit':
        return <PlusSquare className="w-4 h-4 text-[var(--accent)]" />;
      case 'founder':
        return (
          <img
            src={assetUrl('/hero_avatar.png')}
            alt="pr4xh4r"
            className="w-full h-full object-cover object-top scale-110 select-none"
          />
        );
      case 'github':
        return <GithubIcon className="w-4 h-4 text-[var(--accent)]" />;
      case 'twitter':
        return <TwitterIcon className="w-4 h-4 text-[var(--accent)]" />;
      case 'linkedin':
        return <LinkedinIcon className="w-4 h-4 text-[var(--accent)]" />;
      case 'instagram':
        return <InstagramIcon className="w-4 h-4 text-[var(--accent)]" />;
      case 'email':
        return <Mail className="w-4 h-4 text-[var(--accent)]" />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--text-body)] ascii-grid-bg flex flex-col justify-between overflow-x-hidden transition-colors duration-200">
      {/* Live 3D Flight Camera Starfield & Orbital Rings */}
      <Suspense fallback={null}>
        <ThreeBackdrop />
      </Suspense>

      {/* Top 2px Live Accent Progress Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] bg-[var(--border-muted)] z-30 pointer-events-none"
      >
        <div
          className="h-full bg-[var(--accent-fill)] transition-[width] duration-75"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* Top-Right ASCII Utility Controls */}
      <div className="relative z-10 w-full max-w-[560px] mx-auto px-4 sm:px-5 pt-6 flex items-center justify-end gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            aria-label="Copy Build x link"
            title="Copy Build x link"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-surface-alpha)] font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[var(--accent)]" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'COPIED' : 'SHARE'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="p-2 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-surface-alpha)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Centered ASCII / TUI Linktree Stack */}
      <main className="relative z-10 w-full max-w-[560px] mx-auto px-4 sm:px-5 py-6 flex flex-col items-center space-y-6">
        {/* Brand Header Card with Single-Pixel Series Border */}
        <Tilt3D maxTilt={3} scale={1.01} className="w-full rounded-none hero-enter-center">
          <div className="relative w-full rounded-none bg-[var(--bg-surface-alpha)] border border-[var(--border-subtle)] hover:border-[var(--accent-border)] shadow-[var(--shadow-card)] px-6 py-7 flex flex-col items-center text-center transition-colors">
            <PixelBorder rings={1} step={5} pixelSize={3} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[10px] border border-[var(--border-muted)] rounded-none"
            />

            <div className="relative z-10 flex flex-col items-center">
              <div className="w-24 h-24 rounded-none overflow-hidden border-2 border-[var(--accent-border)] bg-[var(--bg-elevated)] shadow-md mb-4 flex items-center justify-center p-4">
                <img
                  src={assetUrl('/logos/buildx.svg')}
                  alt={brand.name}
                  className="w-full h-full object-contain select-none"
                />
              </div>

              <h1 className="text-2xl sm:text-3xl font-pixel-head font-bold tracking-tight text-[var(--text-heading)]">
                {brand.handle}
              </h1>

              <p className="font-mono text-[11px] sm:text-xs font-medium text-[var(--accent)] mt-1.5 tracking-wide">
                {brand.role}
              </p>

              <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-sm mt-2 leading-relaxed">
                {brand.bio}
              </p>

              {/* Compact ASCII-bordered Social Row */}
              <div className="flex items-center gap-2 mt-4">
                <a
                  href={brand.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="p-2 rounded-none border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <GithubIcon className="w-4 h-4" />
                </a>
                <a
                  href={brand.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="p-2 rounded-none border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <LinkedinIcon className="w-4 h-4" />
                </a>
                <a
                  href={brand.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X (Twitter)"
                  className="p-2 rounded-none border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <TwitterIcon className="w-4 h-4" />
                </a>
                <a
                  href={brand.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="p-2 rounded-none border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Copy link"
                  title="Copy link"
                  className="p-2 rounded-none border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-[var(--accent)]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </Tilt3D>

        {/* Clean Linktree Card Stack (no numbers) */}
        <div className="w-full space-y-2.5">
          {links.map((item, idx) => {
            const isExternal = item.href.startsWith('http');
            return (
              <div
                key={item.id}
                className="hero-enter-card"
                style={{ animationDelay: `${120 + idx * 55}ms` }}
              >
                <Tilt3D maxTilt={2.5} scale={1.01} className="rounded-none">
                  <a
                    href={item.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="group dev-card w-full rounded-none px-4 py-3 flex items-center justify-between gap-3.5"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-9 h-9 rounded-none overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-subtle)] group-hover:border-[var(--accent-border)] flex items-center justify-center shrink-0 transition-colors">
                        {renderIcon(item.kind)}
                      </span>
                      <div className="min-w-0 text-left">
                        <div className="text-sm font-bold text-[var(--text-heading)] group-hover:text-[var(--accent)] transition-colors truncate">
                          {item.label}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-dim)] truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[var(--text-dim)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </a>
                </Tilt3D>
              </div>
            );
          })}
        </div>
      </main>

      {/* Animated Green Pixel Matrix Wordmark Footer */}
      <div className="relative z-10 mt-6">
        <PixelWordmarkFooter />
      </div>
    </div>
  );
}

export default App;
