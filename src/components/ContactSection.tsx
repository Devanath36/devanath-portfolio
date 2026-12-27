import {ArrowUpRight, Check, Copy, Mail} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import type {ProfileData, SocialLink} from '../types/portfolio';
import {Reveal, SectionDivider} from './MotionPrimitives';

interface ContactSectionProps {
  profile: ProfileData;
  socialLinks: SocialLink[];
}

export function ContactSection({profile, socialLinks}: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const publicEmail = profile.publicEmail?.trim() || '';

  const handleCopyEmail = async () => {
    if (!publicEmail) return;
    try {
      await navigator.clipboard.writeText(publicEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section
      id="contact"
      className="relative mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32"
    >
      <SectionDivider />

      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal variant="left" className="lg:col-span-5">
          <p className="text-xs font-medium tracking-[0.16em] text-[#D9A0A7]">Connect</p>
          <h2 className="mt-3 font-editorial text-4xl font-semibold tracking-[-0.015em] text-[#F1E5DC] md:text-5xl">
            Let’s build something remarkable.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-[1.72] text-[#B9A9AF]">
            Open to engineering opportunities, AI collaborations, and technical discussions. Reach
            out through the public links below.
          </p>

          <div className="mt-10 border-t border-[#B76E79]/22 pt-6">
            <p className="text-xs tracking-[0.06em] text-[#D9A0A7]">Direct Email</p>
            {publicEmail ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${publicEmail}`}
                  className="inline-flex min-w-0 items-center gap-2 text-base font-medium text-[#F1E5DC] hover:text-[#E7B8A8] transition-colors break-all"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#E7B8A8]" aria-hidden="true" />
                  <span>{publicEmail}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-live="polite"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#B76E79]/35 px-3.5 py-1 text-xs text-[#E7B8A8] hover:border-[#E7B8A8] hover:bg-[#390D20]/60 transition-colors shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#B9A9AF]">
                Public email is not listed yet. Please connect via the social links below.
              </p>
            )}
          </div>

          <div className="mt-8 border-t border-[#B76E79]/22 pt-6">
            <p className="text-xs tracking-[0.06em] text-[#D9A0A7]">Social Links</p>
            {socialLinks.length === 0 ? (
              <p className="mt-3 text-sm text-[#B9A9AF]">No social links published yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[#B76E79]/15">
                {socialLinks.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="flex min-h-[46px] items-center justify-between gap-4 py-2 text-sm text-[#F1E5DC]/90 hover:text-[#E7B8A8] transition-colors group"
                    >
                      <span className="font-medium">{social.label}</span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#D9A0A7] group-hover:text-[#F1E5DC] transition-colors">
                        {social.handle || social.url}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>

        <Reveal variant="right" delayMs={100} className="lg:col-span-7 lg:pl-6">
          <div className="surface-glass rounded-2xl p-6 sm:p-9">
            <h3 className="font-editorial text-2xl font-semibold text-[#F1E5DC]">Send a Message</h3>
            <p className="mt-1.5 text-xs text-[#B9A9AF]">
              Preview form — no email delivery service is connected yet.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-[#B76E79]/35 bg-[#250814]/80 p-6">
                <p className="text-sm font-medium text-[#F1E5DC]">Message validated (Preview)</p>
                <p className="mt-2 text-sm leading-[1.65] text-[#B9A9AF]">
                  No email was transmitted because an external email delivery service is not
                  configured yet.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#B76E79]/40 px-5 py-2 text-xs font-medium text-[#F1E5DC] hover:bg-[#390D20]/70 transition-colors"
                >
                  Write another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium tracking-[0.04em] text-[#E7B8A8]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      className="mt-2 w-full rounded-lg border border-[#B76E79]/28 bg-[#12060C]/85 px-4 py-2.5 text-sm text-[#F1E5DC] placeholder:text-[#8E7A82] focus:border-[#E7B8A8] focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium tracking-[0.04em] text-[#E7B8A8]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-lg border border-[#B76E79]/28 bg-[#12060C]/85 px-4 py-2.5 text-sm text-[#F1E5DC] placeholder:text-[#8E7A82] focus:border-[#E7B8A8] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium tracking-[0.04em] text-[#E7B8A8]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Share details about your project, role, or question."
                    className="mt-2 w-full resize-y rounded-lg border border-[#B76E79]/28 bg-[#12060C]/85 px-4 py-2.5 text-sm text-[#F1E5DC] placeholder:text-[#8E7A82] focus:border-[#E7B8A8] focus:outline-none transition-colors"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs text-[#F2B5BE]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-7 py-2.5 text-sm font-semibold text-[#1A060F] shadow-[0_10px_28px_-10px_rgba(183,110,121,0.55)] hover:brightness-105 transition-all"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
