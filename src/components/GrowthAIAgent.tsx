import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Calculator,
  Film,
  MessageCircle,
  RotateCcw,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { siteData } from '../data/siteData';
import { AgentReply, generateAgentReply } from '../lib/aiAgentEngine';
import { getWhatsAppNumber } from '../lib/submitLead';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface ChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
  pnlCard?: AgentReply['pnlCard'];
  hookCards?: AgentReply['hookCards'];
  recommendedPackage?: AgentReply['recommendedPackage'];
  action?: AgentReply['action'];
}

interface GrowthAIAgentProps {
  onNavigate: (href: string) => void;
  onSelectPackage: (pkg: string) => void;
  externalPrompt?: { text: string; seq: number } | null;
}

const QUICK_MODES = [
  {
    id: 'pnl',
    label: 'P&L Math',
    prompt: 'AOV 1200 COGS 380 CPA 260',
    Icon: Calculator,
  },
  {
    id: 'hooks',
    label: '3s Hooks',
    prompt: '3s hooks for Jewellery',
    Icon: Film,
  },
  {
    id: 'rto',
    label: 'Fix RTO',
    prompt: 'How to reduce COD RTO and high CPA?',
    Icon: TrendingUp,
  },
] as const;

const MAIN_SUGGESTIONS = [
  {
    id: 'profit',
    label: 'Check ₹1,200 AOV real profit',
    prompt: 'AOV 1200 COGS 380 CPA 260',
  },
  {
    id: 'hooks',
    label: '3s Reel hooks for my brand',
    prompt: '3s hooks for Jewellery',
  },
  {
    id: 'rto',
    label: 'Reduce high COD RTO & CPA',
    prompt: 'How to reduce COD RTO and high CPA?',
  },
  {
    id: 'pricing',
    label: 'Best scaling plan for me',
    prompt: 'Which scaling package fits best?',
  },
] as const;

export const GrowthAIAgent: React.FC<GrowthAIAgentProps> = ({
  onNavigate,
  onSelectPackage,
  externalPrompt,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [typedLength, setTypedLength] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const panelRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const nudgeBubbleRef = useRef<HTMLDivElement>(null);
  const robotRef = useRef<HTMLSpanElement>(null);
  const lastSeqRef = useRef<number>(0);
  const reducedMotion = usePrefersReducedMotion();

  useEscapeKey(isOpen, () => setIsOpen(false));

  // Step aside whenever the launcher would sit on top of metrics, video controls or tabs.
  useEffect(() => {
    const launcher = launcherRef.current;
    if (isOpen || !launcher) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      const box = launcher.getBoundingClientRect();
      const button = launcher.lastElementChild as HTMLElement;
      const zones = Array.from(document.querySelectorAll('[data-keep-clear]'), (el) =>
        el.getBoundingClientRect()
      );
      const covers = (left: number, top: number) =>
        zones.some((z) => left < z.right && box.right > z.left && top < z.bottom && box.bottom > z.top);
      // The greeting bubble is wider than the button, so each is judged on its own.
      launcher.classList.toggle(
        'is-tucked',
        covers(box.right - button.offsetWidth, box.bottom - button.offsetHeight)
      );
      launcher.classList.toggle('is-quiet', covers(box.left, box.top));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      cancelAnimationFrame(raf);
    };
  }, [isOpen]);

  useEffect(() => {
    if (nudgeDismissed || isOpen) return;
    const nudgeTimer = window.setTimeout(() => {
      setShowNudge(true);
    }, 3000);
    return () => window.clearTimeout(nudgeTimer);
  }, [nudgeDismissed, isOpen]);

  const fullNudgeText = siteData.aiAgent.nudgeMessage;

  useEffect(() => {
    if (!showNudge || nudgeDismissed || isOpen) {
      setTypedLength(0);
      return;
    }

    if (!reducedMotion && nudgeBubbleRef.current) {
      nudgeBubbleRef.current.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 14px, 0) scale(0.45) rotate(5deg)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)' },
        ],
        { duration: 300, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'both' }
      );
    }
    if (!reducedMotion && robotRef.current) {
      robotRef.current.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1)' },
          { transform: 'translate3d(0, -4px, 0) scale(1.05)' },
          { transform: 'translate3d(0, 0, 0) scale(1)' },
        ],
        { duration: 320, easing: 'ease-out' }
      );
    }

    if (reducedMotion) {
      setTypedLength(fullNudgeText.length);
      return;
    }

    setTypedLength(0);
    let current = 0;
    let typeInterval: number | undefined;
    const startDelay = window.setTimeout(() => {
      typeInterval = window.setInterval(() => {
        current += 1;
        setTypedLength(current);
        if (current >= fullNudgeText.length && typeInterval) {
          window.clearInterval(typeInterval);
        }
      }, 38);
    }, 160);

    return () => {
      window.clearTimeout(startDelay);
      if (typeInterval) window.clearInterval(typeInterval);
    };
  }, [showNudge, nudgeDismissed, isOpen, reducedMotion, fullNudgeText]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !panelRef.current || reducedMotion) return;
    const isMob = window.innerWidth < 640;
    panelRef.current.animate(
      [
        {
          opacity: 0.72,
          transform: isMob ? 'translate3d(0, 36px, 0)' : 'translate3d(28px, 0, 0)',
        },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ],
      { duration: 240, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    );
  }, [isOpen, reducedMotion]);

  useEffect(() => {
    if (!isOpen || messages.length === 0) return;
    scrollEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [messages, isThinking, isOpen, reducedMotion]);

  const sendPrompt = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isThinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);

    const delay = reducedMotion ? 40 : 320;
    timerRef.current = window.setTimeout(() => {
      const reply = generateAgentReply(trimmed);
      const agentMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'agent',
        text: reply.text,
        pnlCard: reply.pnlCard,
        hookCards: reply.hookCards,
        recommendedPackage: reply.recommendedPackage,
        action: reply.action,
      };
      setMessages((prev) => [...prev, agentMsg]);
      setIsThinking(false);
    }, delay);
  };

  // Open AI Chatbot automatically whenever triggered from "Ask anything below" in FAQ
  useEffect(() => {
    if (!externalPrompt || !externalPrompt.text.trim()) return;
    if (externalPrompt.seq === lastSeqRef.current) return;
    lastSeqRef.current = externalPrompt.seq;
    setNudgeDismissed(true);
    setShowNudge(false);
    setIsOpen(true);
    sendPrompt(externalPrompt.text);
  }, [externalPrompt]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(inputValue);
  };

  const handleActionClick = (action: NonNullable<AgentReply['action']>) => {
    setIsOpen(false);
    if (action.type === 'package') {
      onSelectPackage(action.target);
    } else {
      onNavigate(action.target);
    }
  };

  const handleReset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsThinking(false);
    setMessages([]);
    window.setTimeout(() => inputRef.current?.focus(), 60);
  };

  const whatsappSummaryUrl = (() => {
    const phone = getWhatsAppNumber();
    const lastUserPrompt = [...messages]
      .reverse()
      .find((m) => m.sender === 'user')?.text;
    const text = lastUserPrompt
      ? `${siteData.whatsappLauncher.prefilledMessage}\nTopic: ${lastUserPrompt}`
      : siteData.whatsappLauncher.prefilledMessage;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  })();

  const isInitialState = messages.length === 0 && !isThinking;

  return (
    <>
      {/* Compact Pink-Shining Bot Face Avatar (Cleanly Perched Above Mobile App Dock) */}
      {!isOpen && (
        <div ref={launcherRef} className="bot-launcher fixed right-3 sm:right-6 z-40 flex flex-col items-end gap-1.5">
          {showNudge && !nudgeDismissed && (
            <div
              ref={nudgeBubbleRef}
              role="status"
              className="hidden sm:flex relative mr-2 mb-0.5 items-center gap-1.5 rounded-2xl border border-blaze/25 bg-white px-3 py-1.5 text-[10.5px] font-medium text-ink shadow-[0_12px_28px_-8px_rgba(1,30,124,0.24)]"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blaze animate-pulse" />

              <button
                type="button"
                onClick={() => {
                  setNudgeDismissed(true);
                  setShowNudge(false);
                  setIsOpen(true);
                }}
                aria-label={fullNudgeText}
                className="relative text-left hover:text-blaze transition-colors whitespace-nowrap"
              >
                <span aria-hidden="true" className="invisible select-none">
                  {fullNudgeText}
                </span>
                <span className="absolute inset-0 flex items-center">
                  <span>{fullNudgeText.slice(0, typedLength)}</span>
                  {typedLength < fullNudgeText.length && !reducedMotion && (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-2.5 w-[1.5px] bg-blaze animate-pulse"
                    />
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setNudgeDismissed(true);
                  setShowNudge(false);
                }}
                aria-label={siteData.aiAgent.nudgeDismissAriaLabel}
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-canvas-soft text-slate-warm hover:bg-ink hover:text-white transition-colors"
              >
                <X className="h-2.5 w-2.5" />
              </button>

              <svg
                aria-hidden="true"
                viewBox="0 0 18 14"
                className="pointer-events-none absolute -bottom-[10px] right-4 h-3 w-4 drop-shadow-[0_2px_2px_rgba(1,30,124,0.12)]"
              >
                <path d="M2 0L14 0L16 12C10 9 5 4 2 0Z" fill="#FFFFFF" />
                <path
                  d="M2 0C5 4 10 9 16 12L14 0"
                  fill="none"
                  stroke="rgba(1, 30, 124, 0.25)"
                  strokeWidth="1"
                />
              </svg>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setNudgeDismissed(true);
              setShowNudge(false);
              setIsOpen(true);
            }}
            aria-label={siteData.aiAgent.openAriaLabel}
            className="group relative flex items-center justify-center focus:outline-none"
          >
            {/* Outer Pulsing Cobalt Blue Shimmer Ring */}
            <span
              aria-hidden="true"
              className="ai-halo-pulse pointer-events-none absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(1,30,124,0.36)_0%,rgba(255,107,0,0.14)_60%,transparent_75%)] blur-md"
            />
            {/* Compact Floating Gold-Rimmed Bot Face Cutout */}
            <span
              ref={robotRef}
              className="relative flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-[#E8B84B]/55 bg-white/95 backdrop-blur-md p-1.5 shadow-[0_0_16px_rgba(232,184,75,0.32),0_10px_22px_-8px_rgba(25,11,40,0.25)] animate-float-subtle transition-transform duration-300 group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-blaze"
            >
              <img
                src={siteData.aiAgent.mascotUrl}
                alt={siteData.aiAgent.mascotAlt}
                style={{
                  filter:
                    'drop-shadow(0 0 1px rgba(232,184,75,0.72)) drop-shadow(0 6px 12px rgba(25,11,40,0.18))',
                }}
                className="h-full w-full object-contain"
              />
            </span>
          </button>
        </div>
      )}

      {/* Executive Ambient D2C Copilot Panel (Layered Bottom-Sheet on Mobile | Side Drawer Desktop) */}
      {isOpen && (
        <div className="fixed inset-0 z-[65] flex flex-col sm:flex-row justify-end bg-ink/40 backdrop-blur-sm font-sans">
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="flex-1"
          />

          <aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={siteData.aiAgent.title}
            className="mobile-sheet-enter relative mt-auto flex h-[86vh] sm:mt-0 sm:h-full w-full sm:max-w-[440px] flex-col rounded-t-[28px] sm:rounded-none border-t sm:border-t-0 sm:border-l border-ink/8 bg-[#FCFBFE] shadow-editorial-lg overflow-hidden"
          >
            {/* Mobile Sheet Pull Handle */}
            <div className="flex justify-center pt-2 pb-1 sm:hidden bg-white">
              <span className="h-1 w-10 rounded-full bg-ink/15" />
            </div>
            {/* Subtle Ambient Pastel Aura in Panel Background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(1,30,124,0.09)_0%,rgba(255,107,0,0.05)_48%,transparent_75%)] blur-2xl"
            />

            {/* Executive Studio Copilot Header */}
            <header className="relative z-10 flex items-center justify-between gap-3 border-b border-ink/8 bg-white px-5 py-3.5 shadow-[0_1px_10px_-6px_rgba(25,11,40,0.08)]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blaze/20 bg-gradient-to-br from-white to-blaze-soft/60 p-1 shadow-xs">
                  <img
                    src={siteData.aiAgent.mascotUrl}
                    alt={siteData.aiAgent.mascotAlt}
                    className="h-full w-full object-contain"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald ring-2 ring-white"
                  />
                </div>

                <div className="min-w-0">
                  <p className="font-sans text-[14px] font-extrabold tracking-tight text-ink truncate leading-tight">
                    {siteData.brand.name} AI
                  </p>
                  <p className="mt-0.5 font-sans text-[11px] font-medium text-slate-muted truncate leading-none">
                    D2C Growth Strategist · Online
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={whatsappSummaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Chat on WhatsApp"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald/25 bg-emerald-soft/75 px-2.5 text-[11px] font-bold text-emerald hover:bg-emerald hover:text-white transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>

                {!isInitialState && (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label={siteData.aiAgent.resetLabel}
                    title={siteData.aiAgent.resetLabel}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink/10 bg-[#FAF8FC] text-slate-warm hover:border-blaze/35 hover:text-ink transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={siteData.aiAgent.closeAriaLabel}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink/10 bg-[#FAF8FC] text-ink/70 hover:border-blaze hover:bg-blaze hover:text-white transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </header>

            {/* VIEW 1: Centered Luminous Bot Orb + Hero Prompt Card (Matches Minimalist Luxury AI UI) */}
            {isInitialState ? (
              <div className="relative z-10 flex flex-1 flex-col justify-center px-5 pb-6">
                <div className="mx-auto w-full max-w-[380px] flex flex-col items-center text-center">
                  {/* Animated Bot Face Inside Pink-Shining Luminous Glass Orb */}
                  <div className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center">
                    {/* Soft Breathing Blue-Orange Glow Halo */}
                    <div
                      aria-hidden="true"
                      className="ai-halo-pulse absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(1,30,124,0.34)_0%,rgba(20,60,184,0.22)_46%,rgba(255,107,0,0.14)_72%,transparent_100%)] blur-xl"
                    />
                    {/* Rotating Shining Cobalt Blue Ring */}
                    <div
                      aria-hidden="true"
                      className="ai-orb-spin absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(1,30,124,0.72),rgba(255,107,0,0.45),rgba(20,60,184,0.68),rgba(1,30,124,0.72))] p-[2px]"
                    >
                      <div className="h-full w-full rounded-full bg-white/90 backdrop-blur-md" />
                    </div>
                    {/* Frosted Glass Sphere Containing Gold-Outlined Bot Face */}
                    <div className="relative z-10 flex h-[82px] w-[82px] sm:h-[94px] sm:w-[94px] items-center justify-center overflow-hidden rounded-full border border-[#E8B84B]/45 bg-gradient-to-b from-white via-[#FFFDF9] to-[#F2F5FC] p-2.5 shadow-[inset_0_2px_10px_rgba(255,255,255,1),0_0_20px_rgba(232,184,75,0.26)]">
                      <img
                        src={siteData.aiAgent.mascotUrl}
                        alt={siteData.aiAgent.mascotAlt}
                        style={{
                          filter:
                            'drop-shadow(0 0 1px rgba(232,184,75,0.8)) drop-shadow(0 6px 14px rgba(25,11,40,0.18))',
                        }}
                        className="ai-bot-alive h-full w-full object-contain"
                      />
                    </div>
                  </div>

                  {/* Centered Gradient Greeting & Headline */}
                  <p className="mt-5 font-sans text-[19px] sm:text-[21px] font-medium tracking-[-0.015em] bg-gradient-to-r from-blaze via-[#143CB8] to-[#1D4ED8] bg-clip-text text-transparent">
                    Hello, Founder
                  </p>
                  <h3 className="mt-0.5 font-sans text-[22px] sm:text-[24px] font-bold tracking-[-0.025em] text-ink leading-snug">
                    How can I assist you today?
                  </h3>

                  {/* Elevated Minimal Prompt Composer Box */}
                  <form
                    onSubmit={handleFormSubmit}
                    className="mt-6 w-full rounded-[22px] border border-ink/10 bg-white p-3.5 text-left shadow-[0_18px_45px_-18px_rgba(1,30,124,0.18),0_6px_20px_-10px_rgba(25,11,40,0.08)] focus-within:border-blaze/40 transition-colors"
                  >
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Ask e.g. How can I scale my brand with Meta ads?"
                      className="w-full bg-transparent px-1 pb-4 pt-1 text-[13.5px] font-normal text-ink placeholder:text-slate-muted/70 focus:outline-none"
                    />

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {QUICK_MODES.map((modeItem) => {
                          const Icon = modeItem.Icon;
                          return (
                            <button
                              key={modeItem.id}
                              type="button"
                              onClick={() => sendPrompt(modeItem.prompt)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-ink/10 bg-[#FAF8FC] px-2.5 text-[11px] font-medium text-ink/80 hover:border-blaze/40 hover:bg-blaze-soft/50 hover:text-blaze transition-colors"
                            >
                              <Icon className="h-3.5 w-3.5 text-blaze" />
                              <span>{modeItem.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="submit"
                        aria-label={siteData.aiAgent.sendAriaLabel}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blaze via-[#143CB8] to-[#1D4ED8] text-white shadow-[0_6px_16px_-4px_rgba(1,30,124,0.45)] hover:scale-105 transition-transform"
                      >
                        <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </form>

                  {/* Clean Main Question Suggestions Underneath */}
                  <div className="mt-5 w-full space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-muted">
                        <Sparkles className="h-3 w-3 text-blaze" />
                        <span>Suggested questions</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {MAIN_SUGGESTIONS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => sendPrompt(item.prompt)}
                          className="group flex items-center justify-between gap-2 rounded-xl border border-ink/8 bg-white/85 px-3 py-2.5 text-left text-[11.5px] font-medium text-ink/85 shadow-[0_2px_8px_-4px_rgba(25,11,40,0.06)] hover:border-blaze/35 hover:text-blaze transition-all"
                        >
                          <span className="truncate">{item.label}</span>
                          <ArrowRight className="h-3 w-3 shrink-0 text-slate-muted/60 transition-transform group-hover:translate-x-0.5 group-hover:text-blaze" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* VIEW 2: Clean Conversation Thread Once Active */
              <>
                <div className="relative z-10 flex-1 overflow-y-auto px-5 py-4 space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.sender === 'user' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[90%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-ink text-white font-medium rounded-br-xs shadow-sm'
                            : 'border border-ink/8 bg-white text-ink shadow-[0_2px_10px_-4px_rgba(25,11,40,0.06)] rounded-bl-xs'
                        }`}
                      >
                        {msg.sender === 'agent' && (
                          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blaze">
                            <span className="h-1.5 w-1.5 rounded-full bg-blaze" />
                            <span>{siteData.brand.name}</span>
                          </div>
                        )}

                        <p>{msg.text}</p>

                        {/* Structured P&L Scorecard Card */}
                        {msg.pnlCard && (
                          <div className="mt-3 rounded-xl border border-ink/8 bg-[#FAF8FC] p-3 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  msg.pnlCard.isProfitable
                                    ? 'bg-emerald-soft text-emerald'
                                    : 'bg-crimson-soft text-crimson'
                                }`}
                              >
                                {msg.pnlCard.isProfitable ? 'PROFITABLE' : 'LOSS-MAKING'}
                              </span>
                              <span className="font-mono text-xs font-bold text-ink">
                                ROAS {msg.pnlCard.roas}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="rounded-lg bg-white p-2.5 border border-ink/6">
                                <p className="text-[10px] text-slate-muted">Net Profit / Order</p>
                                <p
                                  className={`font-sans text-lg font-black tabular-nums ${
                                    msg.pnlCard.isProfitable ? 'text-emerald' : 'text-crimson'
                                  }`}
                                >
                                  {msg.pnlCard.netProfit < 0
                                    ? `-₹${Math.abs(msg.pnlCard.netProfit)}`
                                    : `₹${msg.pnlCard.netProfit}`}
                                </p>
                              </div>
                              <div className="rounded-lg bg-white p-2.5 border border-ink/6">
                                <p className="text-[10px] text-slate-muted">Net CM2 Margin</p>
                                <p className="font-sans text-lg font-black tabular-nums text-ink">
                                  {msg.pnlCard.cm2Percent}%
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Structured 3-Second Hook Cards */}
                        {msg.hookCards && (
                          <div className="mt-3 space-y-2">
                            {msg.hookCards.items.map((item) => (
                              <div
                                key={item.angle}
                                className="rounded-xl border border-ink/8 bg-[#FAF8FC] p-3"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-blaze">
                                    {item.angle}
                                  </span>
                                  <span className="rounded-full bg-blaze-soft px-2 py-0.5 text-[10px] font-bold text-blaze">
                                    {item.targetMetric}
                                  </span>
                                </div>
                                <p className="mt-1.5 text-xs font-semibold text-ink">
                                  {item.hook}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Structured Package Recommendation Card */}
                        {msg.recommendedPackage && (
                          <div className="mt-3 rounded-xl border border-blaze/20 bg-gradient-to-br from-ink to-[#2A1442] p-3.5 text-white">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-sans text-sm font-black">
                                {msg.recommendedPackage.name}
                              </span>
                              <span className="text-xs font-bold text-[#FF9E5E] tabular-nums">
                                {msg.recommendedPackage.price}{' '}
                                {msg.recommendedPackage.cadence}
                              </span>
                            </div>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-white/80">
                              {msg.recommendedPackage.reason}
                            </p>
                          </div>
                        )}

                        {msg.action && (
                          <button
                            type="button"
                            onClick={() => handleActionClick(msg.action!)}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blaze to-[#143CB8] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
                          >
                            <span>{msg.action.label.replace(' →', '')}</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {isThinking && (
                    <div className="flex items-start">
                      <div className="rounded-2xl rounded-bl-xs border border-ink/8 bg-white px-4 py-2.5 text-xs font-medium text-slate-warm shadow-sm flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-blaze animate-ping" />
                        <span>{siteData.aiAgent.thinkingLabel}</span>
                      </div>
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>

                {/* Clean Active Follow-up Composer */}
                <div className="relative z-10 border-t border-ink/8 bg-white/95 backdrop-blur-md px-4 py-3 space-y-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {MAIN_SUGGESTIONS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => sendPrompt(item.prompt)}
                        className="shrink-0 rounded-full border border-ink/10 bg-[#FAF8FC] px-2.5 py-1 text-[10.5px] font-medium text-slate-warm hover:border-blaze/40 hover:text-blaze transition-colors"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={handleFormSubmit}
                    className="flex items-center gap-2 rounded-full border border-ink/12 bg-[#FAF8FC] pl-4 pr-1.5 py-1.5 focus-within:border-blaze/45 focus-within:bg-white transition-colors"
                  >
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Ask e.g. Which pricing plan fits a new brand?"
                      className="min-w-0 flex-1 bg-transparent text-xs sm:text-[13px] text-ink placeholder:text-slate-muted/75 focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label={siteData.aiAgent.sendAriaLabel}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blaze via-[#143CB8] to-[#1D4ED8] text-white shadow-sm hover:opacity-95 transition-opacity"
                    >
                      <ArrowUp className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>
                  </form>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  );
};
