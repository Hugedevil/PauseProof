import { Logo } from './Logo';

const FOOTER_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#demo-tests', label: 'Demo Tests' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#why-pauseproof', label: 'Privacy' },
  { href: '#about', label: 'Awareness' },
  { href: '#footer-disclaimer', label: 'Disclaimer' },
];

export function Footer() {
  return (
    <footer className="bg-light-primary text-light-on-primary border-t border-light-primary-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <div className="inline-flex items-center gap-2.5">
              <Logo variant="inverted" size={28} />
              <span className="font-headline text-lg font-bold text-light-on-primary tracking-tight">
                PauseProof
              </span>
            </div>
            <p className="text-sm font-medium text-light-on-primary-container">
              Pause. Check. Protect.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-7 gap-y-2.5"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-light-on-primary-container hover:text-light-on-primary transition-colors duration-150 whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div
          id="footer-disclaimer"
          className="border-t border-light-primary-container pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <p className="text-xs sm:text-sm text-light-on-primary-container max-w-3xl leading-relaxed">
            PauseProof is a fraud-awareness tool combining server-side AI language
            analysis with deterministic official domain checks. It does not guarantee
            that a message or website is definitively safe or fraudulent.
          </p>
          <p className="text-xs text-light-on-primary-container/80 whitespace-nowrap">
            © {new Date().getFullYear()} PauseProof
          </p>
        </div>
      </div>
    </footer>
  );
}
