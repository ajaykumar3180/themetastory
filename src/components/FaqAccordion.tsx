import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import { siteData } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface FaqAccordionProps {
  onAskQuestion?: (question: string) => void;
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({ onAskQuestion }) => {
  const [openId, setOpenId] = useState<string>(siteData.faq.items[0].id);
  const [customQuery, setCustomQuery] = useState('');

  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useScrollReveal(sectionRef, reducedMotion, {
    selector: '.faq-reveal-item',
    triggerSelector: '.faq-sheet',
    y: 16,
    scale: 0.99,
    duration: 0.34,
  });
  useScrollReveal(sectionRef, reducedMotion, {
    selector: '.faq-row-reveal',
    triggerSelector: '.faq-sheet',
    y: 10,
    scale: 0.99,
    stagger: 0.045,
    duration: 0.32,
  });

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? '' : id));
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customQuery.trim();
    if (!trimmed) return;
    setCustomQuery('');
    onAskQuestion?.(trimmed);
  };

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="relative py-14 sm:py-18 border-b border-ink/8 bg-[#FAF8FC] font-sans overflow-x-clip"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* Editorial Left-Aligned Header */}
        <div className="text-left">
          <div className="inline-flex items-center gap-2.5">
            <span className="h-[2px] w-6 bg-blaze rounded-full" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-warm">
              FAQ / CLARITY FIRST
            </span>
          </div>

          <h2 className="mt-3 font-sans text-4xl sm:text-5xl font-black tracking-[-0.03em] text-ink leading-[1.06]">
            Got questions?
            <br />
            We’ve got{' '}
            <span className="bg-gradient-to-r from-blaze via-[#143CB8] to-[#1D4ED8] bg-clip-text text-transparent">
              answers.
            </span>
          </h2>
        </div>

        {/* Layered Tilted Paper Sheet with Top-Right Paperclip */}
        <div className="faq-sheet relative mt-10">
          <div
            aria-hidden="true"
            className="faq-reveal-item absolute -inset-x-1 top-1 bottom-2 -translate-x-2 sm:-translate-x-3 -rotate-[2.2deg] rounded-[22px] bg-ink shadow-editorial-lg"
          />

          <div className="faq-reveal-item relative z-10 rounded-[20px] border border-ink/12 bg-white shadow-editorial">
            {/* Realistic Metallic Paperclip on Top Right Edge */}
            <svg
              aria-hidden="true"
              viewBox="0 0 42 74"
              fill="none"
              className="pointer-events-none absolute -top-5 right-6 sm:right-9 z-30 h-14 w-9 rotate-[12deg] text-ink drop-shadow-sm"
            >
              <path
                d="M14 22V52C14 58.6274 19.3726 64 26 64C32.6274 64 38 58.6274 38 52V15C38 7.26801 31.732 1 24 1C16.268 1 10 7.26801 10 15V48C10 52.4183 13.5817 56 18 56C22.4183 56 26 52.4183 26 48V18"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>

            <div className="divide-y divide-ink/10 px-4 sm:px-7 py-2">
              {siteData.faq.items.map((item, idx) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const buttonId = `faq-btn-${item.id}`;
                const numLabel = String(idx + 1).padStart(2, '0');

                return (
                  <div key={item.id} className="faq-row-reveal">
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className="group flex w-full items-center justify-between gap-3 sm:gap-5 py-4 sm:py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-xl"
                      >
                        <div className="flex items-center gap-3 sm:gap-5 min-w-0">
                          <span
                            className={`w-10 sm:w-12 shrink-0 border-r border-ink/10 pr-3 font-sans text-xl sm:text-[1.75rem] font-extrabold tabular-nums transition-colors ${
                              isOpen ? 'text-blaze' : 'text-ink/20 group-hover:text-ink/40'
                            }`}
                          >
                            {numLabel}
                          </span>
                          <span className="font-sans text-[13.5px] sm:text-[15.5px] font-bold leading-snug text-ink group-hover:text-blaze transition-colors">
                            {item.question}
                          </span>
                        </div>

                        <span
                          className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                            isOpen
                              ? 'rotate-45 border-blaze bg-blaze text-white shadow-sm'
                              : 'border-ink/20 bg-white text-ink group-hover:border-blaze group-hover:text-blaze'
                          }`}
                        >
                          <Plus className="h-4 w-4" />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-4 pl-[52px] sm:pb-5 sm:pl-[68px] pr-8 text-xs sm:text-[13.5px] leading-relaxed text-slate-warm">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tilted Floating Callout Banner Sticker */}
          <div className="relative z-20 -mt-3 sm:-mt-4 flex items-center justify-center px-3">
            <div className="relative inline-flex items-center gap-3">
              <svg
                aria-hidden="true"
                viewBox="0 0 28 24"
                fill="none"
                className="hidden sm:block h-5 w-6 text-ink/70 -translate-y-1"
              >
                <path
                  d="M4 4 C4 14, 14 18, 24 16 M24 16 L18 11 M24 16 L19 21"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="-rotate-[1.2deg] rounded-lg bg-gradient-to-r from-[#00124F] via-[#011E7C] to-[#143CB8] px-5 sm:px-7 py-2.5 sm:py-3 text-white shadow-editorial">
                <p className="font-sans text-xs sm:text-sm font-extrabold tracking-tight leading-snug">
                  Budgets. Ownership. Timings. Retainers.
                </p>
                <p className="font-sans text-[11px] sm:text-xs font-medium text-white/90">
                  All the real founder questions answered upfront.
                </p>
              </div>

              <svg
                aria-hidden="true"
                viewBox="0 0 24 28"
                fill="none"
                className="hidden sm:block h-6 w-5 text-ink/70"
              >
                <path
                  d="M3 8 L14 3 M5 14 L18 14 M3 20 L14 25"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom Feature: "Ask anything below →" Opens & Sends Straight to Trained AI Chatbot */}
        <div className="mt-10 sm:mt-12">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-ink">
              <h3 className="font-sans text-xl sm:text-2xl font-black tracking-tight">
                Ask anything below
              </h3>
              <ArrowRight className="h-5 w-5 text-blaze" />
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-muted">
              <Sparkles className="h-3.5 w-3.5 text-blaze" />
              Answered live by The Meta Story AI
            </span>
          </div>

          <form
            onSubmit={handleAskSubmit}
            className="mt-3 flex items-center gap-2 rounded-full border border-ink/20 bg-white pl-4 pr-2 py-1.5 shadow-sm focus-within:border-blaze focus-within:ring-2 focus-within:ring-blaze/15 transition-all"
          >
            <MessageSquare className="h-4 w-4 shrink-0 text-blaze" />
            <input
              type="text"
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              placeholder="Ask e.g. How can Meta ads help scale my brand?"
              className="min-w-0 flex-1 bg-transparent font-sans text-xs sm:text-sm text-ink placeholder:text-slate-muted/75 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Ask AI Assistant"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-blaze to-[#143CB8] px-4 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity shrink-0"
            >
              <span>Ask AI</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
