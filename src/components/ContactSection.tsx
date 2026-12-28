import {ArrowUpRight, Check, Copy, Mail, MapPin} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import type {ProfileData, SocialLink} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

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
      className="relative mx-auto max-w-6xl px-6 pt-14 pb-12 md:px-10 md:pt-20 md:pb-14"
    >
      <SectionDivider />

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Headline & Premium Glass Contact Cards */}
        <Reveal variant="left" className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
            <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">Connect</p>
          </div>
          <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.35rem]">
            Let’s build something{' '}
            <span className="italic font-medium text-rose-metallic">remarkable.</span>
          </h2>
          <p className="mt-4 max-w-md text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
            Open to engineering opportunities, AI collaborations, and technical discussions. Reach
            out through the public links below.
          </p>

          <div className="mt-7 space-y-3.5">
            {/* Direct Email Glass Card */}
            <TiltCard maxTilt={2.2} className="surface-glass rounded-2xl p-5 hover:border-[#E7B8A8]/48">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D9A0A7]/32 bg-[#390D20]/70 text-[#E7B8A8]">
                  <Mail className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium tracking-[0.05em] text-[#E7B8A8]">
                    Direct Email
                  </p>
                  {publicEmail ? (
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <a
                        href={`mailto:${publicEmail}`}
                        className="text-[16px] font-medium text-[#F4EAE3] hover:text-[#E7B8A8] transition-colors break-all"
                      >
                        {publicEmail}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-live="polite"
                        className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#D9A0A7]/36 px-3 py-1 text-[13px] text-[#E7B8A8] hover:border-[#E7B8A8] hover:bg-[#390D20]/65 transition-colors shrink-0"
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
                    <p className="mt-1.5 text-[15px] leading-[1.6] text-[#CBBAC0]">
                      Public email is not listed yet. Please connect via the social links below.
                    </p>
                  )}
                </div>
              </div>
            </TiltCard>

            {/* Location Glass Card */}
            {profile.location && (
              <TiltCard maxTilt={2.2} className="surface-glass rounded-2xl p-5 hover:border-[#E7B8A8]/48">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D9A0A7]/32 bg-[#390D20]/70 text-[#E7B8A8]">
                    <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium tracking-[0.05em] text-[#E7B8A8]">
                      Location
                    </p>
                    <p className="mt-1 text-[16px] font-medium text-[#F4EAE3]">{profile.location}</p>
                  </div>
                </div>
              </TiltCard>
            )}

            {/* Social Link Glass Cards */}
            {socialLinks.length === 0 ? (
              <p className="pt-2 text-[15px] text-[#CBBAC0]">No social links published yet.</p>
            ) : (
              <div className="space-y-2.5 pt-1">
                {socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="surface-glass group flex min-h-[58px] items-center justify-between gap-4 rounded-2xl px-5 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E7B8A8]/55"
                  >
                    <div>
                      <p className="text-[16px] font-medium text-[#F4EAE3] group-hover:text-[#E7B8A8] transition-colors">
                        {social.label}
                      </p>
                      <p className="text-[13.5px] text-[#CBBAC0]">{social.handle || social.url}</p>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D9A0A7]/30 text-[#E7B8A8] transition-colors group-hover:border-[#E7B8A8] group-hover:bg-[#390D20]/80">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </Reveal>

        {/* Right: Contact Form Glass Surface */}
        <Reveal variant="right" delayMs={80} className="lg:col-span-7">
          <div className="surface-glass relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-9">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/60 to-transparent"
            />
            <h3 className="font-editorial text-[26px] font-semibold text-[#F4EAE3]">
              Send a Message
            </h3>
            <p className="mt-1.5 text-[14px] text-[#CBBAC0]">
              Preview form — no email delivery service is connected yet.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-[#D9A0A7]/35 bg-[#250814]/82 p-6">
                <p className="text-[16px] font-medium text-[#F4EAE3]">
                  Message validated (Preview)
                </p>
                <p className="mt-2 text-[15.5px] leading-[1.68] text-[#CBBAC0]">
                  No email was transmitted because an external email delivery service is not
                  configured yet.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#D9A0A7]/42 px-6 py-2 text-[14px] font-medium text-[#F4EAE3] hover:bg-[#390D20]/70 transition-colors"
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
                      className="block text-[14px] font-medium tracking-[0.02em] text-[#E7B8A8]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      className="mt-2 w-full rounded-xl border border-[#B76E79]/30 bg-[#12060C]/85 px-4 py-3 text-[15.5px] text-[#F1E5DC] placeholder:text-[#9C8890] focus:border-[#E7B8A8] focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[14px] font-medium tracking-[0.02em] text-[#E7B8A8]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-xl border border-[#B76E79]/30 bg-[#12060C]/85 px-4 py-3 text-[15.5px] text-[#F1E5DC] placeholder:text-[#9C8890] focus:border-[#E7B8A8] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[14px] font-medium tracking-[0.02em] text-[#E7B8A8]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Share details about your project, role, or question."
                    className="mt-2 w-full resize-y rounded-xl border border-[#B76E79]/30 bg-[#12060C]/85 px-4 py-3 text-[15.5px] text-[#F1E5DC] placeholder:text-[#9C8890] focus:border-[#E7B8A8] focus:outline-none transition-colors"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-[14px] text-[#F2B5BE]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex min-h-[50px] cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-8 py-3 text-[15px] font-semibold text-[#1A060F] shadow-[0_12px_30px_-10px_rgba(183,110,121,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105"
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
