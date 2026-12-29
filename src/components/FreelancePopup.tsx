import {Minus, SendHorizontal, X} from 'lucide-react';
import {
  type CSSProperties,
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import botMascotImg from '../assets/images/portfolio_bot_mascot_1798570624952.jpg';
import type {SiteSettings} from '../types/portfolio';
import {
  NEXORA_LABS_URL,
  QUICK_REPLY_OPTIONS,
  WELCOME_MESSAGE,
  getQuickReplyResponse,
  getTypedMessageResponse,
  type BotActionLink,
} from './portfolioBotData';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  links?: BotActionLink[];
}

function sanitizeExternalUrl(raw: string | undefined): string {
  const candidate = (raw ?? '').trim();
  if (!candidate) return NEXORA_LABS_URL;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return NEXORA_LABS_URL;
  } catch {
    return NEXORA_LABS_URL;
  }
}

const NUDGE_MESSAGES = [
  'Hey! Need any help?',
  'Ask about my projects!',
  'Explore my skills & resume',
];

const PARTICLES: Array<{style: CSSProperties; className: string}> = [
  {
    className: 'h-1.5 w-1.5 -top-1 left-2',
    style: {'--px': '-4px', '--py': '-9px', animationDelay: '0s'} as CSSProperties,
  },
  {
    className: 'h-1 w-1 top-2 -right-1.5',
    style: {'--px': '6px', '--py': '-6px', animationDelay: '0.9s'} as CSSProperties,
  },
  {
    className: 'h-1.5 w-1.5 bottom-2 -left-1.5',
    style: {'--px': '-7px', '--py': '4px', animationDelay: '1.6s'} as CSSProperties,
  },
  {
    className: 'h-1 w-1 -bottom-0.5 right-3',
    style: {'--px': '5px', '--py': '-5px', animationDelay: '2.2s'} as CSSProperties,
  },
];

function MascotAvatar({sizeClass = 'h-full w-full'}: {sizeClass?: string}) {
  return (
    <span className={`relative block overflow-hidden rounded-full bg-[#14040C] ${sizeClass}`}>
      <img
        src={botMascotImg}
        alt=""
        aria-hidden="true"
        className="h-full w-full scale-[1.1] object-cover object-center"
      />
      {/* Subtle visor-matched eyelid blink across the mascot eye plane */}
      <span
        aria-hidden="true"
        className="animate-bot-blink pointer-events-none absolute left-[38%] top-[36%] h-[13%] w-[36%] -rotate-[4deg] rounded-full bg-[#120F18]"
      />
    </span>
  );
}

interface FreelancePopupProps {
  settings: SiteSettings;
}

export function FreelancePopup({settings}: FreelancePopupProps) {
  const enabled = settings.freelanceEnabled !== false;
  const freelancingUrl = useMemo(
    () => sanitizeExternalUrl(settings.freelanceUrl ?? NEXORA_LABS_URL),
    [settings.freelanceUrl]
  );

  // Never auto-open chat window on page load
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [showNudge, setShowNudge] = useState(false);
  const [nudgeIndex, setNudgeIndex] = useState(0);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'bot',
      text: WELCOME_MESSAGE,
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const typingTimerRef = useRef<number>(0);

  // Occasional gentle notification bubble while chat is closed
  useEffect(() => {
    if (!enabled || isOpen || isMinimized || nudgeDismissed) {
      setShowNudge(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const initialTimer = window.setTimeout(() => {
      setShowNudge(true);
    }, 4500);

    const cycleTimer = window.setInterval(() => {
      setShowNudge((prev) => {
        if (prev) return false;
        setNudgeIndex((idx) => (idx + 1) % NUDGE_MESSAGES.length);
        return true;
      });
    }, 9000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(cycleTimer);
    };
  }, [enabled, isOpen, isMinimized, nudgeDismissed]);

  // Auto-scroll chat feed when messages or typing state changes
  useEffect(() => {
    if (!isOpen || isMinimized) return;
    scrollEndRef.current?.scrollIntoView({behavior: 'smooth', block: 'end'});
  }, [messages, isTyping, isOpen, isMinimized]);

  // Cleanup pending typing timer on unmount
  useEffect(() => {
    return () => {
      window.clearTimeout(typingTimerRef.current);
    };
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setIsMinimized(false);
    window.requestAnimationFrame(() => {
      toggleBtnRef.current?.focus();
    });
  }, []);

  const handleMinimize = useCallback(() => {
    setIsMinimized(true);
  }, []);

  const handleRestore = useCallback(() => {
    setIsOpen(true);
    setIsMinimized(false);
    setShowNudge(false);
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  const handleToggle = useCallback(() => {
    setShowNudge(false);
    if (isOpen && !isMinimized) {
      setIsOpen(false);
    } else {
      setIsOpen(true);
      setIsMinimized(false);
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [isOpen, isMinimized]);

  // Escape closes open chat window cleanly
  useEffect(() => {
    if (!isOpen || isMinimized) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isMinimized, handleClose]);

  const queueBotReply = useCallback(
    (userText: string, resolveReply: () => ReturnType<typeof getQuickReplyResponse>) => {
      window.clearTimeout(typingTimerRef.current);
      setMessages((prev) => [
        ...prev,
        {id: `user-${Date.now()}`, sender: 'user', text: userText},
      ]);
      setIsTyping(true);

      const delay = 480 + Math.min(userText.length * 6, 260);
      typingTimerRef.current = window.setTimeout(() => {
        const reply = resolveReply();
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: reply.text,
            links: reply.links,
          },
        ]);
      }, delay);
    },
    []
  );

  const handleQuickReply = (optionId: string, label: string) => {
    if (isTyping) return;
    queueBotReply(label, () => getQuickReplyResponse(optionId));
  };

  const handleSendSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isTyping) return;
    setInputValue('');
    queueBotReply(trimmed, () => getTypedMessageResponse(trimmed));
  };

  const handleAnchorAction = (href: string) => {
    if (!href.startsWith('#')) return;
    const target = document.getElementById(href.slice(1));
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
      // On narrow mobile viewports, minimize so the scrolled section is clearly visible
      if (window.innerWidth < 640) {
        setIsMinimized(true);
      }
    }
  };

  if (!enabled) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      {/* Expanded Website Chatbot Window */}
      {isOpen && !isMinimized && (
        <section
          id="portfolio-assistant-window"
          role="dialog"
          aria-modal="false"
          aria-labelledby="portfolio-assistant-name"
          className="animate-bot-popover relative flex h-[min(calc(100svh-6.25rem),580px)] w-[min(calc(100vw-2rem),388px)] flex-col overflow-hidden rounded-3xl border border-[#E7B8A8]/34 bg-gradient-to-b from-[#230915]/95 via-[#15060E]/96 to-[#0E050A]/98 shadow-[0_30px_80px_-16px_rgba(0,0,0,0.86),0_0_46px_-10px_rgba(183,110,121,0.3),inset_0_1px_0_rgba(248,238,231,0.16)] backdrop-blur-2xl"
        >
          {/* Metallic top accent hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#E7B8A8]/75 to-transparent"
          />

          {/* Header */}
          <header className="relative flex shrink-0 items-center justify-between gap-3 border-b border-[#B76E79]/24 bg-[#1D0712]/80 px-4 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-full border border-[#E7B8A8]/50 p-0.5 shadow-[0_0_18px_-4px_rgba(231,184,168,0.45)]">
                <MascotAvatar />
              </div>
              <div className="min-w-0">
                <h2
                  id="portfolio-assistant-name"
                  className="truncate text-[14.5px] font-semibold leading-tight text-[#F6ECE5]"
                >
                  My Portfolio Assistant
                </h2>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#E7B8A8]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.75)]"
                  />
                  <span>Online</span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleMinimize}
                aria-label="Minimize chat"
                title="Minimize"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#B76E79]/26 bg-[#260916]/75 text-[#D9CAD0] transition-colors hover:border-[#E7B8A8]/65 hover:bg-[#3A0E22] hover:text-[#F8EEE7] active:scale-95"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close chat"
                title="Close"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#B76E79]/26 bg-[#260916]/75 text-[#D9CAD0] transition-colors hover:border-[#E7B8A8]/65 hover:bg-[#3A0E22] hover:text-[#F8EEE7] active:scale-95"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Messages Thread */}
          <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4 no-scrollbar">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`animate-bot-msg flex ${
                  msg.sender === 'user' ? 'justify-end' : 'items-end gap-2.5'
                }`}
              >
                {msg.sender === 'bot' && (
                  <span className="h-7 w-7 shrink-0 rounded-full border border-[#E7B8A8]/38 p-0.5">
                    <MascotAvatar />
                  </span>
                )}
                <div
                  className={`max-w-[84%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-[1.6] whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'rounded-br-sm bg-gradient-to-r from-[#D9A0A7] to-[#B76E79] font-medium text-[#1A060F] shadow-[0_6px_18px_-8px_rgba(183,110,121,0.5)]'
                      : 'rounded-bl-sm border border-[#B76E79]/24 bg-[#260A17]/82 text-[#EBDFE4]'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.links && msg.links.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#D9A0A7]/16 pt-2.5">
                      {msg.links.map((link) =>
                        link.external ? (
                          <a
                            key={link.href + link.label}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E7B8A8]/36 bg-[#360E20]/85 px-2.5 py-1 text-[12px] font-medium text-[#F4D8CB] transition-colors hover:border-[#F8EEE7]/70 hover:bg-[#49132B]"
                          >
                            <span>{link.label}</span>
                          </a>
                        ) : (
                          <button
                            key={link.href + link.label}
                            type="button"
                            onClick={() => handleAnchorAction(link.href)}
                            className="inline-flex cursor-pointer items-center rounded-lg border border-[#D9A0A7]/30 bg-[#1B0710]/85 px-2.5 py-1 text-[12px] font-medium text-[#E7B8A8] transition-colors hover:border-[#E7B8A8]/65 hover:text-[#F8EEE7]"
                          >
                            {link.label}
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Animated Typing Indicator */}
            {isTyping && (
              <div className="animate-bot-msg flex items-end gap-2.5" aria-live="polite">
                <span className="h-7 w-7 shrink-0 rounded-full border border-[#E7B8A8]/38 p-0.5">
                  <MascotAvatar />
                </span>
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#B76E79]/24 bg-[#260A17]/82 px-3.5 py-3">
                  <span
                    className="animate-bot-typing-dot h-1.5 w-1.5 rounded-full bg-[#E7B8A8]"
                    style={{animationDelay: '0ms'}}
                  />
                  <span
                    className="animate-bot-typing-dot h-1.5 w-1.5 rounded-full bg-[#D9A0A7]"
                    style={{animationDelay: '160ms'}}
                  />
                  <span
                    className="animate-bot-typing-dot h-1.5 w-1.5 rounded-full bg-[#B76E79]"
                    style={{animationDelay: '320ms'}}
                  />
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Quick Chat Options + Dedicated Freelancing Shortcut */}
          <div className="shrink-0 border-t border-[#B76E79]/20 bg-[#180610]/88 px-3.5 py-2.5">
            <div
              role="group"
              aria-label="Quick chat options"
              className="flex flex-wrap gap-1.5"
            >
              {QUICK_REPLY_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  disabled={isTyping}
                  onClick={() => handleQuickReply(option.id, option.label)}
                  className="cursor-pointer rounded-full border border-[#D9A0A7]/28 bg-[#2A0A19]/75 px-2.5 py-1 text-[11.5px] font-medium text-[#EBDCE1] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E7B8A8]/65 hover:bg-[#3C1025] hover:text-[#FFF6F0] active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {option.label}
                </button>
              ))}
            </div>

            {/* Distinct External Shortcut to Nexora Labs Creation */}
            <a
              href={freelancingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E7B8A8]/45 bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-3.5 py-1.5 text-[12.5px] font-semibold tracking-[0.015em] text-[#1A060F] shadow-[0_8px_22px_-8px_rgba(183,110,121,0.5)] transition-all duration-250 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 active:scale-[0.99]"
            >
              <span>Explore Nexora Labs ↗</span>
            </a>
          </div>

          {/* Message Input Composer */}
          <form
            onSubmit={handleSendSubmit}
            className="flex shrink-0 items-center gap-2 border-t border-[#B76E79]/22 bg-[#14050C]/95 px-3.5 py-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about projects, skills, resume..."
              aria-label="Type your message"
              className="h-10 min-w-0 flex-1 rounded-xl border border-[#B76E79]/30 bg-[#230915]/85 px-3.5 text-[13.5px] text-[#F6ECE5] placeholder:text-[#B59EA7] focus:border-[#E7B8A8]/70 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-br from-[#E7B8A8] to-[#B76E79] text-[#1A060F] shadow-[0_6px_16px_-6px_rgba(183,110,121,0.55)] transition-all duration-200 hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SendHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Minimized Pill Bar */}
      {isOpen && isMinimized && (
        <div className="animate-bot-nudge flex items-center gap-2 rounded-full border border-[#E7B8A8]/42 bg-[#1B0710]/94 py-1.5 pl-2 pr-2 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.82)] backdrop-blur-xl">
          <button
            type="button"
            onClick={handleRestore}
            className="flex cursor-pointer items-center gap-2.5 pr-1 text-left"
          >
            <span className="h-8 w-8 shrink-0 rounded-full border border-[#E7B8A8]/45 p-0.5">
              <MascotAvatar />
            </span>
            <span className="text-[13px] font-medium text-[#F6ECE5]">
              My Portfolio Assistant
            </span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close minimized chat"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#CBBAC0] transition-colors hover:bg-[#3A0E22] hover:text-[#F8EEE7]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Bottom Row: Occasional Notification Bubble + Floating Mascot Button */}
      <div className="flex items-center gap-3">
        {showNudge && !isOpen && !isMinimized && (
          <div className="animate-bot-nudge relative flex items-center gap-2 rounded-2xl border border-[#E7B8A8]/38 bg-[#1E0812]/94 py-2 pl-3.5 pr-2 text-[13px] font-medium text-[#F6ECE5] shadow-[0_12px_30px_-8px_rgba(0,0,0,0.82),0_0_24px_-6px_rgba(231,184,168,0.28)] backdrop-blur-xl">
            <button
              type="button"
              onClick={handleToggle}
              className="cursor-pointer whitespace-nowrap hover:text-[#F3D8CB]"
            >
              {NUDGE_MESSAGES[nudgeIndex]}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowNudge(false);
                setNudgeDismissed(true);
              }}
              aria-label="Dismiss notification"
              className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#B9A4AC] transition-colors hover:bg-[#390D20] hover:text-[#F6ECE5]"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Premium Floating Mascot Trigger */}
        <div className="animate-bot-float relative">
          {/* Subtle animated rose-gold particles */}
          {PARTICLES.map((particle, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className={`bot-particle ${particle.className}`}
              style={particle.style}
            />
          ))}

          {/* Rotating subtle conic rose-gold glowing border ring */}
          <span
            aria-hidden="true"
            className="animate-bot-border-spin pointer-events-none absolute -inset-[3px] rounded-full opacity-80 blur-[1px]"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(231,184,168,0.9), rgba(183,110,121,0.18), rgba(248,238,231,0.72), rgba(100,26,54,0.25), rgba(231,184,168,0.9))',
            }}
          />

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={handleToggle}
            aria-expanded={isOpen && !isMinimized}
            aria-controls="portfolio-assistant-window"
            aria-label={
              isOpen && !isMinimized
                ? 'Close My Portfolio Assistant'
                : 'Open My Portfolio Assistant'
            }
            className="group relative inline-flex h-[60px] w-[60px] cursor-pointer items-center justify-center rounded-full bg-[#19060F] p-[3px] shadow-[0_16px_38px_-10px_rgba(0,0,0,0.88),0_0_30px_-2px_rgba(231,184,168,0.44)] transition-all duration-300 hover:scale-105 hover:shadow-[0_20px_44px_-10px_rgba(0,0,0,0.92),0_0_40px_2px_rgba(231,184,168,0.58)] active:scale-95 focus-visible:outline-offset-4 sm:h-16 sm:w-16"
          >
            <span className="animate-bot-head-sway block h-full w-full overflow-hidden rounded-full border border-[#E7B8A8]/45">
              <MascotAvatar />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
