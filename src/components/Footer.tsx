import type {SocialLink} from '../types/portfolio';

interface FooterProps {
  copyrightLabel: string;
  socialLinks: SocialLink[];
}

export function Footer({copyrightLabel, socialLinks}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#B76E79]/22 bg-[#14050B]/75">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 text-xs text-[#B9A9AF] sm:flex-row sm:items-center sm:justify-between md:px-10">
        <div className="flex flex-col gap-1">
          <a
            href="#home"
            className="font-editorial text-lg font-semibold text-[#F1E5DC] hover:text-[#E7B8A8] transition-colors w-fit"
          >
            {copyrightLabel}
          </a>
          <p>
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
