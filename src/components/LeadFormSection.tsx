import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Globe2,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { siteData } from '../data/siteData';
import {
  buildLeadCalendlyUrl,
  getCalendlyUrl,
  getWhatsAppNumber,
  submitLead,
  SubmitLeadResult,
} from '../lib/submitLead';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useContainerZoomReveal,
  useDirectionalSplit,
  useSlidingPillIndicator,
} from '../hooks/useScrollReveal';
import { cssVars, MaskText, Reveal } from './Reveal';

interface LeadFormSectionProps {
  selectedPackage: string;
  onPackageChange: (pkg: string) => void;
}

interface FormErrors {
  fullName?: string;
  brandUrl?: string;
  email?: string;
  phone?: string;
  consent?: string;
}

type BookingMode = 'form' | 'calendly';

const BOOKING_MODES = [
  { id: 'form', Icon: ShieldCheck, short: 'Audit + Slot', long: 'Audit Brief + Book Slot' },
  { id: 'calendly', Icon: Calendar, short: '30-Min Calendly', long: 'Pick 30-Min Calendly Slot' },
] as const;

const ModeSwitch: React.FC<{
  mode: BookingMode;
  onChange: (mode: BookingMode) => void;
  reducedMotion: boolean;
}> = ({ mode, onChange, reducedMotion }) => {
  const listRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  useSlidingPillIndicator(listRef, pillRef, mode, reducedMotion, 420);

  return (
    <div
      ref={listRef}
      role="group"
      aria-label={siteData.leadForm.title}
      className="relative mb-4 grid grid-cols-2 gap-1 rounded-full border border-ink/10 bg-canvas sm:bg-white p-1 shadow-xs"
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] shadow-[0_2px_0_0_#E5B946] opacity-0"
      />
      {BOOKING_MODES.map(({ id, Icon, short, long }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            data-tab-active={active}
            onClick={() => onChange(id)}
            className={`relative z-10 flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-2.5 sm:px-3 text-[11.5px] sm:text-xs font-bold whitespace-nowrap transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-1 ${
              active ? 'text-white' : 'text-slate-warm hover:text-ink'
            }`}
          >
            <Icon
              className={`h-3.5 w-3.5 shrink-0 transition-colors duration-300 ${
                active ? 'text-[#FDE68A]' : 'text-blaze'
              }`}
            />
            <span className="sm:hidden">{short}</span>
            <span className="hidden sm:inline">{long}</span>
          </button>
        );
      })}
    </div>
  );
};

/** Opens and closes smoothly, keeping the last message readable while it folds away. */
const FieldError: React.FC<{ id: string; message?: string }> = ({ id, message }) => {
  const lastRef = useRef('');
  if (message) lastRef.current = message;
  return (
    <div className={`bk-error ${message ? 'is-shown' : ''}`}>
      <div>
        <p
          id={id}
          role={message ? 'alert' : undefined}
          aria-hidden={!message}
          className="pt-1.5 text-xs font-medium text-crimson"
        >
          {lastRef.current}
        </p>
      </div>
    </div>
  );
};

const TextField: React.FC<{
  id: string;
  label: string;
  type: 'text' | 'email' | 'tel';
  value: string;
  placeholder: string;
  autoComplete?: string;
  error?: string;
  className?: string;
  onChange: (next: string) => void;
}> = ({ id, label, type, value, placeholder, autoComplete, error, className = '', onChange }) => (
  <div className="bk-field">
    <label htmlFor={id} className="bk-label block text-xs font-semibold text-ink mb-1.5">
      {label}
    </label>
    <input
      id={id}
      required
      type={type}
      value={value}
      autoComplete={autoComplete}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`bk-input min-h-[48px] w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-slate-muted/70 focus:border-blaze focus:outline-none ${className}`}
    />
    <FieldError id={`${id}-error`} message={error} />
  </div>
);

const CalendlyFrame: React.FC<{ src: string; title: string; className: string }> = ({
  src,
  title,
  className,
}) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="bk-frame overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
      {!loaded && <div aria-hidden="true" className="bk-wait" />}
      <iframe
        src={src}
        title={title}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`relative w-full border-0 ${loaded ? 'bg-white' : 'bg-transparent'} ${className}`}
      />
    </div>
  );
};

export const LeadFormSection: React.FC<LeadFormSectionProps> = ({
  selectedPackage,
  onPackageChange,
}) => {
  const [bookingMode, setBookingMode] = useState<BookingMode>('form');
  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState('');
  const [brandUrl, setBrandUrl] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState<string>(siteData.leadForm.fields.phoneDefault);
  const [budget, setBudget] = useState<string>(siteData.leadForm.fields.budgetOptions[1]);
  const [goals, setGoals] = useState('');
  const [consent, setConsent] = useState(true);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitLeadResult | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const stepContainerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [failedChecks, setFailedChecks] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(sectionRef, reducedMotion, 36);
  useContainerZoomReveal(sectionRef, reducedMotion);

  // Step change or confirmation: hand focus to the new content and bring its top into view
  const stageKey = result ? 'done' : `step-${step}`;
  const lastStageRef = useRef(stageKey);
  useEffect(() => {
    if (lastStageRef.current === stageKey) return;
    lastStageRef.current = stageKey;
    stepContainerRef.current?.focus({ preventScroll: true });
    const panel = panelRef.current;
    if (panel && panel.getBoundingClientRect().top < 0) {
      panel.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [stageKey, reducedMotion]);

  // A rejected step takes the visitor to the first field that needs fixing
  useEffect(() => {
    if (failedChecks === 0) return;
    panelRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [failedChecks]);

  const editField =
    (field: keyof FormErrors, set: (next: string) => void) => (next: string) => {
      set(next);
      setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    };

  const validateStepOne = (): boolean => {
    const nextErrors: FormErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const digitsOnly = phone.replace(/[^0-9]/g, '');

    if (fullName.trim().length < 2) {
      nextErrors.fullName = siteData.leadForm.validationErrors.fullName;
    }
    if (brandUrl.trim().length < 3) {
      nextErrors.brandUrl = siteData.leadForm.validationErrors.brandUrl;
    }
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = siteData.leadForm.validationErrors.email;
    }
    if (digitsOnly.length < 10) {
      nextErrors.phone = siteData.leadForm.validationErrors.phone;
    }

    setErrors(nextErrors);
    const valid = Object.keys(nextErrors).length === 0;
    if (!valid) setFailedChecks((n) => n + 1);
    return valid;
  };

  const handleNextStep = () => {
    if (validateStepOne()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStepOne()) {
      setStep(1);
      return;
    }

    if (!consent) {
      setErrors({ consent: siteData.leadForm.validationErrors.consent });
      setFailedChecks((n) => n + 1);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const submitResult = await submitLead({
      fullName: fullName.trim(),
      brandUrl: brandUrl.trim(),
      email: email.trim(),
      phone: phone.trim(),
      budget,
      selectedPackage,
      goals: goals.trim(),
      consent,
      honeypot,
    });

    setIsSubmitting(false);
    setResult(submitResult);
  };

  const handleReset = () => {
    setResult(null);
    setStep(1);
    setFullName('');
    setBrandUrl('');
    setEmail('');
    setPhone(siteData.leadForm.fields.phoneDefault);
    setGoals('');
    setConsent(true);
    setHoneypot('');
    setErrors({});
  };

  return (
    <section id="lead-form" ref={sectionRef} className="relative py-10 sm:py-16 overflow-x-clip">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="zoom-stage-container editorial-card rounded-[24px] sm:rounded-3xl p-4 sm:p-8 lg:p-10 grid grid-cols-1 gap-6 sm:gap-7 lg:gap-x-10 lg:gap-y-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] items-start">
          {/* 1. Section Headline (Always first on both Mobile & Desktop Top-Left) */}
          <Reveal ratio={0.5} className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="fx-up text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-blaze">
                {siteData.leadForm.eyebrow}
              </span>
              <span className="fx-up inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2.5 py-0.5 text-[9.5px] sm:text-[10px] font-bold text-emerald">
                <Globe2 className="h-3 w-3" />
                {siteData.brand.coverageBadge}
              </span>
            </div>

            <h2 className="mt-2.5 font-display text-[1.75rem] sm:text-4xl font-black tracking-tight text-ink leading-[1.1]">
              <MaskText text={siteData.leadForm.title} />
            </h2>
            <p style={cssVars({ '--r': 4 })} className="fx-up mt-2 text-xs sm:text-[15px] leading-relaxed text-slate-warm">
              {siteData.leadForm.subtitle}
            </p>
          </Reveal>

          {/* 2. Interactive Form & 30-Min Calendly Slot Picker (2nd on Mobile right under Title | Full Right Column on Desktop) */}
          <div
            ref={panelRef}
            data-keep-clear
            className="motion-right scroll-mt-24 min-w-0 lg:col-span-7 lg:row-span-2 sm:rounded-2xl sm:border sm:border-ink/8 sm:bg-canvas/55 p-0 sm:p-7"
          >
            <Reveal ratio={0.12}>
              {/* Top Mode Switcher: Audit Form vs Direct Calendly */}
              {!result && (
                <ModeSwitch
                  mode={bookingMode}
                  onChange={setBookingMode}
                  reducedMotion={reducedMotion}
                />
              )}

              {result ? (
                <div ref={stepContainerRef} tabIndex={-1} className="space-y-4 focus:outline-none">
                  <div role="status" className="bk-done rounded-2xl border border-emerald/25 bg-emerald-soft/45 px-4 py-3.5 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="bk-seal flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald text-white">
                        <CheckCircle2 className="fx-draw h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-ink">
                          {siteData.leadForm.successTitle} — Now Pick Your Time Slot
                        </h3>
                        <p className="text-xs text-slate-warm">
                          Your details are pre-filled below on Calendly (30-Min Discovery Call).
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="shrink-0 min-h-[40px] rounded-full border border-ink/15 bg-white px-4 text-[11px] font-semibold text-ink hover:border-blaze transition-colors"
                    >
                      {siteData.leadForm.resetLabel}
                    </button>
                  </div>

                  {/* Live Embedded Prefilled Calendly Scheduler */}
                  <CalendlyFrame
                    src={result.calendlyUrl}
                    title="Book a 30-Minute Growth Call on Calendly"
                    className="h-[460px] sm:h-[540px]"
                  />

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                    <a
                      href={buildLeadCalendlyUrl(
                        { fullName, email, brandUrl, selectedPackage, budget, phone, goals },
                        { inline: false }
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-full bg-blaze px-5 py-2.5 text-xs font-semibold text-white shadow-blaze hover:bg-blaze-hover transition-colors"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Open Calendly in New Tab</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>

                    <a
                      href={result.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-emerald px-5 py-2.5 text-xs font-semibold text-white shadow-emerald hover:bg-emerald-light transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{siteData.leadForm.whatsappFallbackLabel}</span>
                    </a>
                  </div>
                </div>
              ) : bookingMode === 'calendly' ? (
                <div key="calendly" className="bk-panel space-y-4">
                  <CalendlyFrame
                    src={buildLeadCalendlyUrl(
                      { fullName, email, brandUrl, selectedPackage, budget, phone, goals },
                      { inline: true }
                    )}
                    title="Calendly — 30 Minute Meeting with The Meta Story"
                    className="h-[480px] sm:h-[580px]"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-muted px-1">
                    <span>Synced live with Google Calendar • IST slots</span>
                    <a
                      href={getCalendlyUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-blaze hover:underline"
                    >
                      <span>Open fullscreen</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ) : (
                <form key="form" onSubmit={handleSubmit} noValidate className="bk-panel space-y-4">
                  <div className="pb-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-current={step === 1 ? 'step' : undefined}
                          onClick={() => setStep(1)}
                          className={`inline-flex min-h-[40px] items-center gap-1 text-xs font-bold transition-colors duration-300 ${
                            step === 1 ? 'text-blaze' : 'text-emerald hover:text-ink'
                          }`}
                        >
                          {siteData.leadForm.steps.stepOneLabel}
                          {step === 2 && <CheckCircle2 className="bk-tick h-3.5 w-3.5" />}
                        </button>
                        <span className="text-ink/25 text-xs select-none">/</span>
                        <button
                          type="button"
                          aria-current={step === 2 ? 'step' : undefined}
                          onClick={() => {
                            if (validateStepOne()) setStep(2);
                          }}
                          className={`inline-flex min-h-[40px] items-center text-xs font-bold transition-colors duration-300 ${
                            step === 2 ? 'text-blaze' : 'text-slate-muted hover:text-ink'
                          }`}
                        >
                          {siteData.leadForm.steps.stepTwoLabel}
                        </button>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-blaze/15 bg-blaze-soft/80 px-2.5 py-1 text-[11px] font-bold text-blaze">
                        <span className="h-1.5 w-1.5 rounded-full bg-blaze" />
                        {selectedPackage}
                      </span>
                    </div>

                    <div
                      aria-hidden="true"
                      style={cssVars({ '--done': step === 1 ? '50%' : '100%' })}
                      className="bk-bar mt-2"
                    >
                      <span />
                    </div>
                  </div>

                  {/* Honeypot Spam Protection */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="lead-website-hp">
                      {siteData.leadForm.fields.honeypotLabel}
                    </label>
                    <input
                      id="lead-website-hp"
                      name="website_hp"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div
                    key={step}
                    ref={stepContainerRef}
                    tabIndex={-1}
                    style={cssVars({ '--from': step === 1 ? '-18px' : '18px' })}
                    className="bk-step space-y-4 focus:outline-none"
                  >
                    {step === 1 ? (
                      <>
                        <TextField
                          id="lead-fullname"
                          type="text"
                          label={siteData.leadForm.fields.fullNameLabel}
                          placeholder={siteData.leadForm.fields.fullNamePlaceholder}
                          autoComplete="name"
                          value={fullName}
                          error={errors.fullName}
                          onChange={editField('fullName', setFullName)}
                        />
                        <TextField
                          id="lead-brandurl"
                          type="text"
                          label={siteData.leadForm.fields.brandUrlLabel}
                          placeholder={siteData.leadForm.fields.brandUrlPlaceholder}
                          value={brandUrl}
                          error={errors.brandUrl}
                          onChange={editField('brandUrl', setBrandUrl)}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <TextField
                            id="lead-email"
                            type="email"
                            label={siteData.leadForm.fields.emailLabel}
                            placeholder={siteData.leadForm.fields.emailPlaceholder}
                            autoComplete="email"
                            value={email}
                            error={errors.email}
                            onChange={editField('email', setEmail)}
                          />
                          <TextField
                            id="lead-phone"
                            type="tel"
                            label={siteData.leadForm.fields.phoneLabel}
                            placeholder={siteData.leadForm.fields.phonePlaceholder}
                            autoComplete="tel"
                            className="font-mono"
                            value={phone}
                            error={errors.phone}
                            onChange={editField('phone', setPhone)}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleNextStep}
                          className="fx-btn mt-2 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-blaze px-6 py-3.5 text-sm font-semibold text-white shadow-blaze hover:bg-blaze-hover"
                        >
                          <span>{siteData.leadForm.steps.continueLabel.replace(' →', '')}</span>
                          <ArrowRight className="fx-arrow h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <div>
                          <span className="block text-xs font-semibold text-ink mb-2">
                            {siteData.leadForm.fields.budgetLabel}
                          </span>
                          <div className="grid grid-cols-2 gap-2.5">
                            {siteData.leadForm.fields.budgetOptions.map((option) => {
                              const active = budget === option;
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setBudget(option)}
                                  className={`min-h-[46px] rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-300 active:scale-[0.98] ${
                                    active
                                      ? 'border-blaze bg-blaze text-white shadow-[0_2px_0_0_#E5B946]'
                                      : 'border-ink/12 bg-white text-slate-warm hover:text-ink'
                                  }`}
                                >
                                  {option}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="bk-field">
                          <label
                            htmlFor="lead-package-select"
                            className="bk-label block text-xs font-semibold text-ink mb-1.5"
                          >
                            {siteData.leadForm.packageLabel}
                          </label>
                          <select
                            id="lead-package-select"
                            value={selectedPackage}
                            onChange={(e) => onPackageChange(e.target.value)}
                            className="bk-input min-h-[48px] w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm font-medium text-ink focus:border-blaze focus:outline-none"
                          >
                            {siteData.leadForm.packageOptions.map((pkg) => (
                              <option key={pkg} value={pkg}>
                                {pkg}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="bk-field">
                          <label
                            htmlFor="lead-goals"
                            className="bk-label block text-xs font-semibold text-ink mb-1.5"
                          >
                            {siteData.leadForm.fields.goalsLabel}
                          </label>
                          <textarea
                            id="lead-goals"
                            rows={3}
                            value={goals}
                            onChange={(e) => setGoals(e.target.value)}
                            placeholder={siteData.leadForm.fields.goalsPlaceholder}
                            className="bk-input w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-slate-muted/70 focus:border-blaze focus:outline-none resize-none"
                          />
                        </div>

                        <div>
                          <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-white p-3.5">
                            <input
                              type="checkbox"
                              checked={consent}
                              aria-invalid={Boolean(errors.consent)}
                              aria-describedby={errors.consent ? 'lead-consent-error' : undefined}
                              onChange={(e) => {
                                setConsent(e.target.checked);
                                setErrors((prev) => ({ ...prev, consent: undefined }));
                              }}
                              className="mt-0.5 h-5 w-5 shrink-0 rounded border-ink/25 accent-blaze"
                            />
                            <span className="text-xs leading-relaxed text-slate-warm">
                              {siteData.leadForm.fields.consentLabel}
                            </span>
                          </label>
                          <FieldError id="lead-consent-error" message={errors.consent} />
                        </div>

                        <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-white px-5 py-3 text-xs font-semibold text-ink hover:border-ink transition-colors"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>{siteData.leadForm.steps.backLabel.replace('← ', '')}</span>
                          </button>

                          <button
                            type="submit"
                            disabled={isSubmitting}
                            aria-busy={isSubmitting}
                            className="fx-btn inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-blaze px-6 py-3.5 text-sm font-semibold text-white shadow-blaze hover:bg-blaze-hover disabled:opacity-70"
                          >
                            {isSubmitting ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <ShieldCheck className="h-4 w-4" />
                            )}
                            <span>
                              {isSubmitting
                                ? siteData.leadForm.submittingLabel
                                : siteData.leadForm.submitLabel}
                            </span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </form>
              )}
            </Reveal>
          </div>

          {/* 3. Pre-Call Checklist + Symmetrical Tappable Direct Channels Bento */}
          <div className="motion-left lg:col-span-5 flex flex-col justify-between gap-4 sm:gap-5">
            <ol className="divide-y divide-ink/8 rounded-2xl border border-ink/8 bg-[#FAF8FC] px-4">
              {siteData.leadForm.checklist.map((item) => (
                <li
                  key={item.step}
                  className="flex items-start gap-3 py-3"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blaze-soft font-mono text-[10.5px] font-bold text-blaze">
                    {item.step}
                  </span>
                  <span className="text-xs sm:text-[13px] leading-snug text-ink/90">
                    {item.text}
                  </span>
                </li>
              ))}
            </ol>

            {/* Modern Interactive Contact Bento Grid (Zero Ragged Colons) */}
            <div className="space-y-2.5 font-sans">
              {/* Row 1: 2-Column Interactive Quick Action Tiles */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(
                    siteData.whatsappLauncher.prefilledMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-ink/10 bg-white p-3.5 shadow-[0_6px_18px_-12px_rgba(25,11,40,0.14)] hover:border-emerald/45 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
                      <Phone className="h-4 w-4" />
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-muted group-hover:text-emerald transition-colors" />
                  </div>
                  <div className="mt-2.5 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-muted">
                      {siteData.leadForm.contactMetaLabels.whatsapp}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-ink truncate">
                      {siteData.brand.whatsappDisplay}
                    </p>
                  </div>
                </a>

                <a
                  href={getCalendlyUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-blaze/20 bg-gradient-to-br from-white to-[#F2F5FC] p-3.5 shadow-[0_6px_18px_-12px_rgba(1,30,124,0.2)] hover:border-blaze/50 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blaze text-white shadow-xs">
                      <Calendar className="h-4 w-4" />
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-blaze transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <div className="mt-2.5 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blaze">
                      Book Slot
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-ink truncate">
                      30-Min Calendly
                    </p>
                  </div>
                </a>
              </div>

              {/* Row 2: Direct Email Channels Card */}
              <div className="rounded-2xl border border-ink/10 bg-white p-3.5 shadow-[0_6px_18px_-12px_rgba(25,11,40,0.1)]">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blaze-soft text-blaze">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-muted">
                    {siteData.leadForm.contactMetaLabels.email}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <a
                    href={`mailto:${siteData.brand.email}`}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-[#FAF8FC] px-3 py-1.5 text-[11.5px] font-bold text-ink hover:border-blaze hover:text-blaze transition-colors"
                  >
                    <span>{siteData.brand.email}</span>
                    <ArrowUpRight className="h-3 w-3 text-blaze" />
                  </a>
                  <a
                    href={`mailto:${siteData.brand.secondaryEmail}`}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-[#FAF8FC] px-3 py-1.5 text-[11.5px] font-medium text-slate-warm hover:border-blaze hover:text-blaze transition-colors"
                  >
                    <span>{siteData.brand.secondaryEmail}</span>
                    <ArrowUpRight className="h-3 w-3 text-slate-muted" />
                  </a>
                </div>
              </div>

              {/* Row 3: Operating Hours Bar */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-ink/8 bg-[#FAF8FC] px-3.5 py-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-muted shrink-0">
                  <Clock className="h-3.5 w-3.5 text-blaze" />
                  <span>Hours</span>
                </span>
                <span className="font-semibold text-ink text-right">
                  {siteData.brand.workingHours}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
