import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MapPin,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import type {ProfileData, SocialLink} from '../types/portfolio';
import {Reveal, SectionDivider, TiltCard} from './MotionPrimitives';

interface ContactSectionProps {
  profile: ProfileData;
  socialLinks: SocialLink[];
}

type FieldName = 'name' | 'email' | 'subject' | 'message';

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type FormErrors = Partial<Record<FieldName, string>>;
type TouchedFields = Partial<Record<FieldName, boolean>>;

interface SavedSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
  deliveryStatus?: 'server' | 'local';
}

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

const QUICK_TOPICS = [
  'Project Collaboration',
  'Freelance Inquiry',
  'Internship / Role',
  'General Question',
] as const;

const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 80;
const MAX_SUBJECT_LENGTH = 120;
const MIN_MESSAGE_LENGTH = 15;
const MAX_MESSAGE_LENGTH = 1000;
const STORAGE_KEY = 'devanath-portfolio-contact-submissions';
const TOAST_DURATION_MS = 6500;

function validateField(field: FieldName, rawValue: string): string | undefined {
  const value = rawValue.trim();

  switch (field) {
    case 'name':
      if (!value) return 'Please enter your name.';
      if (value.length < MIN_NAME_LENGTH) {
        return `Name must be at least ${MIN_NAME_LENGTH} characters.`;
      }
      if (value.length > MAX_NAME_LENGTH) {
        return `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
      }
      return undefined;

    case 'email':
      if (!value) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        return 'Please enter a valid email address (e.g., name@example.com).';
      }
      return undefined;

    case 'subject':
      if (!value) return 'Please enter a subject or choose a topic above.';
      if (value.length < 3) return 'Subject must be at least 3 characters.';
      if (value.length > MAX_SUBJECT_LENGTH) {
        return `Subject must be ${MAX_SUBJECT_LENGTH} characters or fewer.`;
      }
      return undefined;

    case 'message':
      if (!value) return 'Please write a brief message.';
      if (value.length < MIN_MESSAGE_LENGTH) {
        return `Please share at least ${MIN_MESSAGE_LENGTH} characters (${MIN_MESSAGE_LENGTH - value.length} more needed).`;
      }
      if (value.length > MAX_MESSAGE_LENGTH) {
        return `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`;
      }
      return undefined;
  }
}

function validateAll(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  (Object.keys(values) as FieldName[]).forEach((field) => {
    const err = validateField(field, values[field]);
    if (err) errors[field] = err;
  });
  return errors;
}

function loadSavedSubmissions(): SavedSubmission[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedSubmission[]) : [];
  } catch {
    return [];
  }
}

function persistSubmission(entry: SavedSubmission): SavedSubmission[] {
  try {
    const safeList = loadSavedSubmissions();
    const updated = [entry, ...safeList].slice(0, 20);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [entry];
  }
}

function clearSavedSubmissions(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function createReferenceId(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `MSG-${stamp}-${rand}`;
}

type FormPhase = 'idle' | 'submitting' | 'fadingOut' | 'confirmed' | 'resetting' | 'entering';

const FADE_OUT_MS = 420;
const CONFIRM_EXIT_MS = 260;

export function ContactSection({profile, socialLinks}: ContactSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [formPhase, setFormPhase] = useState<FormPhase>('idle');
  const [lastSubmission, setLastSubmission] = useState<SavedSubmission | null>(null);
  const [savedHistory, setSavedHistory] = useState<SavedSubmission[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    id: number;
    title: string;
    detail: string;
    referenceId?: string;
  } | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const submitTimerRef = useRef<number>(0);
  const phaseTimerRef = useRef<number>(0);
  const enterRafRef = useRef<number>(0);
  const toastTimerRef = useRef<number>(0);

  const isSubmitting = formPhase === 'submitting' || formPhase === 'fadingOut';
  const isFadingOut = formPhase === 'fadingOut';
  const isEntering = formPhase === 'entering';
  const isResetting = formPhase === 'resetting';

  const publicEmail = profile.publicEmail?.trim() || '';

  useEffect(() => {
    setSavedHistory(loadSavedSubmissions());
    return () => {
      window.clearTimeout(submitTimerRef.current);
      window.clearTimeout(phaseTimerRef.current);
      window.clearTimeout(toastTimerRef.current);
      window.cancelAnimationFrame(enterRafRef.current);
    };
  }, []);

  const showToast = (title: string, detail: string, referenceId?: string) => {
    window.clearTimeout(toastTimerRef.current);
    setToast({id: Date.now(), title, detail, referenceId});
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, TOAST_DURATION_MS);
  };

  const handleCopyEmail = async () => {
    if (!publicEmail) return;
    try {
      await navigator.clipboard.writeText(publicEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopySummary = async () => {
    if (!lastSubmission) return;
    const summaryText = [
      `Reference: ${lastSubmission.id}`,
      `From: ${lastSubmission.name} <${lastSubmission.email}>`,
      `Subject: ${lastSubmission.subject}`,
      '',
      lastSubmission.message,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleFieldChange = (field: FieldName, nextValue: string) => {
    setValues((prev) => ({...prev, [field]: nextValue}));
    if (touched[field]) {
      const nextErr = validateField(field, nextValue);
      setErrors((prev) => {
        if (nextErr) return {...prev, [field]: nextErr};
        const copy = {...prev};
        delete copy[field];
        return copy;
      });
    }
  };

  const handleFieldBlur = (field: FieldName) => {
    setTouched((prev) => ({...prev, [field]: true}));
    const nextErr = validateField(field, values[field]);
    setErrors((prev) => {
      if (nextErr) return {...prev, [field]: nextErr};
      const copy = {...prev};
      delete copy[field];
      return copy;
    });
  };

  const handleTopicPick = (topic: string) => {
    setTouched((prev) => ({...prev, subject: true}));
    setValues((prev) => ({...prev, subject: topic}));
    setErrors((prev) => {
      const copy = {...prev};
      delete copy.subject;
      return copy;
    });
    if (!values.message.trim()) {
      messageRef.current?.focus();
    }
  };

  const focusFirstInvalidField = (validationErrors: FormErrors) => {
    const order: FieldName[] = ['name', 'email', 'subject', 'message'];
    const refMap = {
      name: nameRef,
      email: emailRef,
      subject: subjectRef,
      message: messageRef,
    };
    for (const field of order) {
      if (validationErrors[field]) {
        refMap[field].current?.focus();
        break;
      }
    }
  };

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    const validationErrors = validateAll(values);
    setTouched({name: true, email: true, subject: true, message: true});
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      focusFirstInvalidField(validationErrors);
      return;
    }

    const reducedMotion = prefersReducedMotion();
    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    };

    const finalizeSubmission = (savedEntry: SavedSubmission) => {
      const updatedList = persistSubmission(savedEntry);
      setSavedHistory(updatedList);
      setValues(INITIAL_VALUES);
      setErrors({});
      setTouched({});
      setLastSubmission(savedEntry);
      setFormPhase('confirmed');
      const isServer = savedEntry.deliveryStatus === 'server';
      showToast(
        isServer ? 'Message sent & saved' : 'Message saved locally',
        isServer
          ? `Thank you, ${savedEntry.name}. Your inquiry has been saved on the server.`
          : `Thank you, ${savedEntry.name}. Server storage was unavailable, so a copy was saved in this browser.`,
        savedEntry.id
      );
    };

    setFormPhase('submitting');

    let finalEntry: SavedSubmission = {
      id: createReferenceId(),
      ...payload,
      submittedAt: new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date()),
      deliveryStatus: 'local',
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = (await response.json()) as {id?: string; submittedAt?: string};
        finalEntry = {
          id: data.id || finalEntry.id,
          ...payload,
          submittedAt: data.submittedAt || finalEntry.submittedAt,
          deliveryStatus: 'server',
        };
      } else if (response.status >= 400 && response.status < 500) {
        const errData = (await response.json().catch(() => ({}))) as {error?: string};
        setSubmitError(errData.error || 'Please check your details and try again.');
        setFormPhase('idle');
        return;
      }
    } catch {
      // Network unreachable — fall back cleanly to localStorage copy
    }

    if (reducedMotion) {
      finalizeSubmission(finalEntry);
      return;
    }

    setFormPhase('fadingOut');
    phaseTimerRef.current = window.setTimeout(() => finalizeSubmission(finalEntry), FADE_OUT_MS);
  };

  const handleClearHistory = () => {
    clearSavedSubmissions();
    setSavedHistory([]);
    setHistoryOpen(false);
  };

  const handleResetForm = () => {
    setCopiedSummary(false);

    const mountFreshForm = () => {
      setLastSubmission(null);
      setValues(INITIAL_VALUES);
      setErrors({});
      setTouched({});
      if (prefersReducedMotion()) {
        setFormPhase('idle');
        window.requestAnimationFrame(() => nameRef.current?.focus());
        return;
      }
      setFormPhase('entering');
      enterRafRef.current = window.requestAnimationFrame(() => {
        enterRafRef.current = window.requestAnimationFrame(() => {
          setFormPhase('idle');
          window.setTimeout(() => nameRef.current?.focus(), 220);
        });
      });
    };

    if (prefersReducedMotion()) {
      mountFreshForm();
      return;
    }

    setFormPhase('resetting');
    phaseTimerRef.current = window.setTimeout(mountFreshForm, CONFIRM_EXIT_MS);
  };

  const messageLength = values.message.length;
  const messageNearLimit = messageLength >= MAX_MESSAGE_LENGTH - 80;
  const mailtoHref =
    lastSubmission && publicEmail
      ? `mailto:${publicEmail}?subject=${encodeURIComponent(
          `[Portfolio] ${lastSubmission.subject}`
        )}&body=${encodeURIComponent(
          `Hi ${profile.fullName},\n\n${lastSubmission.message}\n\n— ${lastSubmission.name}\n${lastSubmission.email}`
        )}`
      : '';

  const inputBaseClass =
    'mt-2 w-full rounded-xl border bg-[#12060C]/88 px-4 py-3 text-[15.5px] text-[#F1E5DC] placeholder:text-[#9C8890] focus:outline-none focus:ring-2 transition-all duration-200';
  const getFieldClass = (field: FieldName) =>
    errors[field]
      ? `${inputBaseClass} border-[#E07A8C]/80 focus:border-[#F2A6B3] focus:ring-[#E07A8C]/25`
      : `${inputBaseClass} border-[#B76E79]/30 hover:border-[#D9A0A7]/50 focus:border-[#E7B8A8] focus:ring-[#E7B8A8]/20`;

  return (
    <section
      id="contact"
      className="relative mx-auto max-w-6xl px-6 pt-14 pb-12 md:px-10 md:pt-20 md:pb-14"
    >
      <SectionDivider />

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Headline & Premium Glass Contact Cards */}
        <div className="lg:col-span-5">
          <Reveal variant="up">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#D9A0A7]/70" />
              <p className="text-[13.5px] font-medium tracking-[0.14em] text-[#E7B8A8]">Connect</p>
            </div>
            <h2 className="section-heading-glow mt-3 font-editorial text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#F1E5DC] sm:text-[2.9rem] lg:text-[3.35rem]">
              Let’s build something{' '}
              <span className="italic font-medium text-rose-metallic">remarkable.</span>
            </h2>
            <p className="mt-4 max-w-md text-[17px] leading-[1.7] text-[#CBBAC0] sm:text-[18px]">
              Open to engineering opportunities, AI collaborations, and technical discussions. Send a
              message or reach out through the public links below.
            </p>
          </Reveal>

          <Reveal variant="up" delayMs={100}>
            <div className="mt-7 space-y-3.5">
            {/* Direct Email Glass Card */}
            <TiltCard
              maxTilt={2.2}
              borderGlow
              className="rounded-2xl"
              innerClassName="surface-glass p-5 hover:border-[#E7B8A8]/48"
            >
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
                        {copiedEmail ? (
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
                      Public email is not listed yet. Please use the contact form or connect via
                      social links below.
                    </p>
                  )}
                </div>
              </div>
            </TiltCard>

            {/* Location Glass Card */}
            {profile.location && (
              <TiltCard
                maxTilt={2.2}
                borderGlow
                className="rounded-2xl"
                innerClassName="surface-glass p-5 hover:border-[#E7B8A8]/48"
              >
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
        </div>

        {/* Right: Interactive Contact Form Glass Surface */}
        <Reveal variant="right" delayMs={80} className="lg:col-span-7">
          <div className="surface-glass-strong relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-9 shadow-[0_24px_70px_-28px_rgba(0,0,0,0.78)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/65 to-transparent"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#B76E79]/12 blur-3xl"
            />

            <div className="relative flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-editorial text-[26px] font-semibold text-[#F4EAE3] sm:text-[28px]">
                  Send a Message
                </h3>
                <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[#CBBAC0]">
                  Fill in the details below. Every field is validated before saving.
                </p>
              </div>
              {savedHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistoryOpen((prev) => !prev)}
                  aria-expanded={historyOpen}
                  className="cursor-pointer rounded-full border border-[#D9A0A7]/32 bg-[#220813]/70 px-3 py-1 font-mono text-[12px] tabular-nums text-[#E7B8A8] transition-colors hover:border-[#E7B8A8]/65 hover:text-[#F8EEE7]"
                >
                  {savedHistory.length} saved {savedHistory.length === 1 ? 'inquiry' : 'inquiries'}
                </button>
              )}
            </div>

            {historyOpen && savedHistory.length > 0 && (
              <div className="relative mt-5 rounded-2xl border border-[#B76E79]/28 bg-[#18060E]/88 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 border-b border-[#B76E79]/18 pb-3">
                  <p className="text-[13px] font-medium tracking-[0.04em] text-[#E7B8A8]">
                    Your Saved Inquiries (This Browser)
                  </p>
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-[#CBBAC0] transition-colors hover:text-[#F2B5BE]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
                <ul className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pr-1">
                  {savedHistory.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl border border-[#B76E79]/18 bg-[#240914]/65 px-3.5 py-2.5 text-[13px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-[#F4EAE3] truncate">{item.subject}</span>
                        <span className="font-mono text-[11px] tabular-nums text-[#E7B8A8]">
                          {item.id}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[12.5px] leading-[1.5] text-[#CBBAC0]">
                        {item.message}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[#A8969E]">
                        {item.submittedAt}
                        {item.deliveryStatus === 'server' ? ' · Saved to server' : ' · Local copy'}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {lastSubmission ? (
              <div
                role="status"
                aria-live="polite"
                className={`relative mt-7 rounded-2xl border border-[#E7B8A8]/38 bg-[#240914]/85 p-6 sm:p-7 transition-all duration-300 ease-out motion-reduce:transition-none ${
                  isResetting
                    ? 'opacity-0 -translate-y-2 scale-[0.985]'
                    : 'opacity-100 translate-y-0 scale-100'
                }`}
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#A8DFC1]/35 bg-[#193026]/55 text-[#A8DFC1]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[12px] tracking-[0.08em] text-[#E7B8A8]">
                      {lastSubmission.id}
                    </p>
                    <h4 className="mt-1 font-editorial text-[24px] font-semibold text-[#F4EAE3]">
                      {lastSubmission.deliveryStatus === 'server'
                        ? 'Message sent & saved'
                        : 'Message saved locally'}
                    </h4>
                    <p className="mt-1.5 text-[15px] leading-[1.65] text-[#CBBAC0]">
                      Thank you, <span className="text-[#F4EAE3]">{lastSubmission.name}</span>.{' '}
                      {lastSubmission.deliveryStatus === 'server'
                        ? 'Your inquiry has been validated and persisted on the portfolio server.'
                        : 'The server could not be reached, so your inquiry was safely saved locally in this browser.'}
                    </p>
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-[#B76E79]/22 pt-4 text-[14px] sm:grid-cols-2">
                  <div>
                    <dt className="text-[12px] font-medium tracking-[0.05em] text-[#D9A0A7]">
                      Subject
                    </dt>
                    <dd className="mt-0.5 text-[#F1E5DC] break-words">{lastSubmission.subject}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] font-medium tracking-[0.05em] text-[#D9A0A7]">
                      Reply-To Email
                    </dt>
                    <dd className="mt-0.5 text-[#F1E5DC] break-all">{lastSubmission.email}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[12px] font-medium tracking-[0.05em] text-[#D9A0A7]">
                      Message Preview
                    </dt>
                    <dd className="mt-1 whitespace-pre-wrap text-[#CBBAC0] leading-[1.65] break-words">
                      {lastSubmission.message}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[12px] font-medium tracking-[0.05em] text-[#D9A0A7]">
                      Saved At
                    </dt>
                    <dd className="mt-0.5 font-mono text-[13px] tabular-nums text-[#E7B8A8]">
                      {lastSubmission.submittedAt}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    disabled={isResetting}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-6 py-2.5 text-[14px] font-semibold text-[#1A060F] shadow-[0_10px_26px_-10px_rgba(183,110,121,0.55)] transition-all hover:brightness-105 disabled:opacity-60 whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Send Another Message
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopySummary()}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D9A0A7]/42 bg-[#1D0711]/70 px-5 py-2.5 text-[14px] font-medium text-[#F4EAE3] transition-colors hover:border-[#E7B8A8] hover:bg-[#390D20]/75 whitespace-nowrap"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="h-4 w-4 text-[#A8DFC1]" aria-hidden="true" />
                        Copied Summary
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        Copy Summary
                      </>
                    )}
                  </button>
                  {mailtoHref && (
                    <a
                      href={mailtoHref}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 px-3 py-2 text-[14px] font-medium text-[#E7B8A8] hover:text-[#F8EEE7] transition-colors whitespace-nowrap"
                    >
                      Open in Email App
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={isSubmitting}
                className="relative mt-6 space-y-5"
              >
                <div
                  className={`grid grid-cols-1 gap-5 sm:grid-cols-2 transition-all duration-300 ease-out motion-reduce:transition-none ${
                    isFadingOut
                      ? 'opacity-0 -translate-y-2 scale-[0.985] pointer-events-none'
                      : isEntering
                        ? 'opacity-0 translate-y-2.5'
                        : 'opacity-100 translate-y-0 scale-100'
                  }`}
                >
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="flex items-center justify-between text-[14px] font-medium tracking-[0.02em] text-[#E7B8A8]"
                    >
                      <span>
                        Name <span className="text-[#D9A0A7]/80">*</span>
                      </span>
                    </label>
                    <input
                      ref={nameRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      maxLength={MAX_NAME_LENGTH}
                      value={values.name}
                      onChange={(event) => handleFieldChange('name', event.target.value)}
                      onBlur={() => handleFieldBlur('name')}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="Your full name"
                      className={getFieldClass('name')}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#F2B5BE]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="flex items-center justify-between text-[14px] font-medium tracking-[0.02em] text-[#E7B8A8]"
                    >
                      <span>
                        Email <span className="text-[#D9A0A7]/80">*</span>
                      </span>
                    </label>
                    <input
                      ref={emailRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={(event) => handleFieldChange('email', event.target.value)}
                      onBlur={() => handleFieldBlur('email')}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder="you@example.com"
                      className={getFieldClass('email')}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#F2B5BE]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className={`transition-all duration-300 ease-out motion-reduce:transition-none delay-[45ms] ${
                    isFadingOut
                      ? 'opacity-0 -translate-y-2 scale-[0.985] pointer-events-none'
                      : isEntering
                        ? 'opacity-0 translate-y-2.5'
                        : 'opacity-100 translate-y-0 scale-100'
                  }`}
                >
                  <label
                    htmlFor="contact-subject"
                    className="block text-[14px] font-medium tracking-[0.02em] text-[#E7B8A8]"
                  >
                    Subject <span className="text-[#D9A0A7]/80">*</span>
                  </label>

                  <div
                    className="mt-2.5 flex flex-wrap gap-2"
                    role="group"
                    aria-label="Quick subject suggestions"
                  >
                    {QUICK_TOPICS.map((topic) => {
                      const active = values.subject.trim() === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => handleTopicPick(topic)}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-[12.5px] font-medium transition-all duration-200 disabled:pointer-events-none ${
                            active
                              ? 'border-[#E7B8A8] bg-[#4A142B]/80 text-[#F8EEE7]'
                              : 'border-[#B76E79]/28 bg-[#1A0710]/60 text-[#CBBAC0] hover:border-[#D9A0A7]/65 hover:text-[#F1E5DC]'
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    ref={subjectRef}
                    id="contact-subject"
                    name="subject"
                    type="text"
                    maxLength={MAX_SUBJECT_LENGTH}
                    value={values.subject}
                    onChange={(event) => handleFieldChange('subject', event.target.value)}
                    onBlur={() => handleFieldBlur('subject')}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                    placeholder="What would you like to discuss?"
                    className={getFieldClass('subject')}
                  />
                  {errors.subject && (
                    <p
                      id="contact-subject-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#F2B5BE]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.subject}</span>
                    </p>
                  )}
                </div>

                <div
                  className={`transition-all duration-300 ease-out motion-reduce:transition-none delay-[90ms] ${
                    isFadingOut
                      ? 'opacity-0 -translate-y-2 scale-[0.985] pointer-events-none'
                      : isEntering
                        ? 'opacity-0 translate-y-2.5'
                        : 'opacity-100 translate-y-0 scale-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="contact-message"
                      className="text-[14px] font-medium tracking-[0.02em] text-[#E7B8A8]"
                    >
                      Message <span className="text-[#D9A0A7]/80">*</span>
                    </label>
                    <span
                      className={`font-mono text-[12px] tabular-nums transition-colors ${
                        messageNearLimit ? 'text-[#E7B8A8]' : 'text-[#A8969E]'
                      }`}
                    >
                      {messageLength}/{MAX_MESSAGE_LENGTH}
                    </span>
                  </div>
                  <textarea
                    ref={messageRef}
                    id="contact-message"
                    name="message"
                    rows={5}
                    maxLength={MAX_MESSAGE_LENGTH}
                    value={values.message}
                    onChange={(event) => handleFieldChange('message', event.target.value)}
                    onBlur={() => handleFieldBlur('message')}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    placeholder="Share details about your project, role, timeline, or question."
                    className={`${getFieldClass('message')} resize-y min-h-[126px]`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#F2B5BE]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.message}</span>
                    </p>
                  )}
                </div>

                <div
                  className={`flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between transition-all duration-300 ease-out motion-reduce:transition-none delay-[130ms] ${
                    isFadingOut
                      ? 'opacity-0 -translate-y-1.5 pointer-events-none'
                      : isEntering
                        ? 'opacity-0 translate-y-2'
                        : 'opacity-100 translate-y-0'
                  }`}
                >
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-8 py-3 text-[15px] font-semibold text-[#1A060F] shadow-[0_12px_30px_-10px_rgba(183,110,121,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-wait disabled:opacity-75 disabled:hover:translate-y-0 whitespace-nowrap"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                        {isFadingOut ? 'Saving…' : 'Sending Message…'}
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Send Message
                      </>
                    )}
                  </button>

                  <p className="text-[12.5px] leading-[1.5] text-[#B5A3AA]">
                    Validated &amp; saved persistently to the portfolio server.
                  </p>
                </div>
                {submitError && (
                  <p
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-[#E07A8C]/45 bg-[#3A0E1D]/65 px-4 py-2.5 text-[13px] text-[#F2B5BE]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{submitError}</span>
                  </p>
                )}
              </form>
            )}
          </div>
        </Reveal>
      </div>

      {/* Floating Success Notification Toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 w-[min(calc(100vw-2.5rem),400px)] overflow-hidden rounded-2xl border border-[#E7B8A8]/45 bg-[#1B0710]/96 p-4 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.88)] backdrop-blur-md"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A8DFC1]/70 to-transparent"
          />
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#A8DFC1]/35 bg-[#193026]/65 text-[#A8DFC1]">
              <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-semibold text-[#F4EAE3]">{toast.title}</p>
              <p className="mt-1 text-[13px] leading-[1.55] text-[#CBBAC0]">{toast.detail}</p>
              {toast.referenceId && (
                <p className="mt-1.5 font-mono text-[11.5px] text-[#E7B8A8]">
                  Ref: {toast.referenceId}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#CBBAC0] transition-colors hover:bg-[#390D20]/70 hover:text-[#F4EAE3]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
