import type {SocialLink} from '../types/portfolio';
import {BrandLogo} from './BrandLogo';

interface FooterProps {
  copyrightLabel: string;
  socialLinks: SocialLink[];
}

export function Footer({copyrightLabel, socialLinks}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-[#B76E79]/24 bg-[#12050B]/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-6 py-8 text-[14px] text-[#CBBAC0] sm:flex-row sm:items-center sm:justify-between md:px-10">
        <div className="flex flex-col gap-2">
          <a
            href="#home"
            aria-label={`${copyrightLabel} — Back to top`}
            className="w-fit rounded-full focus-visible:outline-offset-4"
          >
            <BrandLogo label={copyrightLabel} variant="full" size="md" />
          </a>
          <p className="text-[13.5px] pl-0.5">
            <span className="font-mono tabular-nums">© {year}</span> {copyrightLabel}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-3"
        >
          <a
            href="#home"
            className="hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
          >
            Home
          </a>
          <a
            href="#projects"
            className="hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
          >
            Projects
          </a>
          <a
            href="#certificates"
            className="hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
          >
            Certificates
          </a>
          <a
            href="#resume"
            className="hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
          >
            Resume
          </a>
          {socialLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noreferrer noopener"
              className="hover:text-[#E7B8A8] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
