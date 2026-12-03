import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Globe2,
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
} from '../hooks/useScrollReveal';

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

export const LeadFormSection: React.FC<LeadFormSectionProps> = ({
  selectedPackage,
  onPackageChange,
}) => {
  const [bookingMode, setBookingMode] = useState<'form' | 'calendly'>('form');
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
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(sectionRef, reducedMotion, 36);
  useContainerZoomReveal(sectionRef, reducedMotion);

  useEffect(() => {
    if (reducedMotion || !stepContainerRef.current) return;
    stepContainerRef.current.animate(
      [
        { opacity: 0.85, transform: 'translate3d(0, 8px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ],
      { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [step, reducedMotion]);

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
    return Object.keys(nextErrors).length === 0;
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
    <section id="lead-form" ref={sectionRef} className="relative py-12 sm:py-16 overflow-x-clip">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="zoom-stage-container editorial-card rounded-3xl p-5 sm:p-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column */}
          <div className="motion-left lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-blaze">
                  {siteData.leadForm.eyebrow}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2.5 py-0.5 text-[10px] font-bold text-emerald">
                  <Globe2 className="h-3 w-3" />
                  {siteData.brand.coverageBadge}
                </span>
              </div>

              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-black tracking-tight text-ink">
                {siteData.leadForm.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-warm">
                {siteData.leadForm.subtitle}
              </p>

              <ol className="mt-7 space-y-3">
                {siteData.leadForm.checklist.map((item) => (
                  <li
                    key={item.step}
                    className="flex items-start gap-3 rounded-2xl border border-ink/8 bg-canvas/70 p-3.5"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blaze-soft font-mono text-[11px] font-bold text-blaze">
                      {item.step}
                    </span>
                    <span className="text-xs sm:text-sm leading-relaxed text-ink">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 rounded-2xl border border-ink/8 bg-canvas p-4 sm:p-5 space-y-3">
              <div className="flex items-start gap-2.5 text-xs">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blaze" />
                <span className="text-slate-warm shrink-0">{siteData.leadForm.contactMetaLabels.email}:</span>
                <div className="flex flex-col gap-0.5">
                  <a
                    href={`mailto:${siteData.brand.email}`}
                    className="font-mono font-semibold text-ink hover:text-blaze transition-colors break-all"
                  >
                    {siteData.brand.email}
                  </a>
                  <a
                    href={`mailto:${siteData.brand.secondaryEmail}`}
                    className="font-mono font-medium text-slate-warm hover:text-blaze transition-colors break-all"
                  >
                    {siteData.brand.secondaryEmail}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-xs">
                <Phone className="h-4 w-4 shrink-0 text-emerald" />
                <span className="text-slate-warm">{siteData.leadForm.contactMetaLabels.whatsapp}:</span>
                <a
                  href={`https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(
                    siteData.whatsappLauncher.prefilledMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-semibold text-ink hover:text-emerald transition-colors"
                >
                  {siteData.brand.whatsappDisplay}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-xs">
                <Calendar className="h-4 w-4 shrink-0 text-blaze" />
                <span className="text-slate-warm">Calendar Slots:</span>
                <a
                  href={getCalendlyUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-semibold text-ink hover:text-blaze transition-colors"
                >
                  <span>30-Min Calendly</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-xs">
                <Clock className="h-4 w-4 shrink-0 text-slate-muted" />
                <span className="text-slate-warm">{siteData.leadForm.contactMetaLabels.hours}:</span>
                <span className="font-medium text-ink">
                  {siteData.brand.workingHours}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Audit Form & Live Embedded Calendly Slot Picker */}
          <div className="motion-right lg:col-span-7 rounded-2xl border border-ink/8 bg-canvas/55 p-5 sm:p-7">
            {/* Top Mode Switcher: Audit Form vs Direct Calendly */}
            {!result && (
              <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-full border border-ink/10 bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setBookingMode('form')}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-bold transition-all ${
                    bookingMode === 'form'
                      ? 'bg-ink text-white shadow-sm'
                      : 'text-slate-warm hover:text-ink'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-blaze" />
                  <span>Audit Brief + Book Slot</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingMode('calendly')}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-bold transition-all ${
                    bookingMode === 'calendly'
                      ? 'bg-gradient-to-r from-blaze to-[#FF6B00] text-white shadow-blaze'
                      : 'text-slate-warm hover:text-ink'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Pick 30-Min Calendly Slot</span>
                </button>
              </div>
            )}

            {result ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-emerald/25 bg-emerald-soft/45 px-4 py-3.5 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald text-white">
                      <CheckCircle2 className="h-5 w-5" />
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
                    className="shrink-0 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-ink hover:border-blaze transition-colors"
                  >
                    {siteData.leadForm.resetLabel}
                  </button>
                </div>

                {/* Live Embedded Prefilled Calendly Scheduler */}
                <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
                  <iframe
                    src={result.calendlyUrl}
                    title="Book a 30-Minute Growth Call on Calendly"
                    loading="lazy"
                    className="h-[540px] w-full border-0 bg-white"
                  />
                </div>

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
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
                  <iframe
                    src={buildLeadCalendlyUrl(
                      { fullName, email, brandUrl, selectedPackage, budget, phone, goals },
                      { inline: true }
                    )}
                    title="Calendly — 30 Minute Meeting with The Meta Story"
                    loading="lazy"
                    className="h-[580px] w-full border-0 bg-white"
                  />
                </div>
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
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-3 border-b border-ink/8 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className={`min-h-[44px] rounded-full px-3.5 py-2 text-[11px] font-bold transition-colors ${
                          step === 1
                            ? 'bg-ink text-white'
                            : 'bg-emerald-soft text-emerald'
                        }`}
                      >
                        {siteData.leadForm.steps.stepOneLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (validateStepOne()) setStep(2);
                        }}
                        className={`min-h-[44px] rounded-full px-3.5 py-2 text-[11px] font-bold transition-colors ${
                          step === 2
                            ? 'bg-ink text-white'
                            : 'bg-white text-slate-warm border border-ink/10'
                        }`}
                      >
                        {siteData.leadForm.steps.stepTwoLabel}
                      </button>
                    </div>

                    <span className="rounded-full bg-blaze-soft px-3 py-1 text-[11px] font-bold text-blaze">
                      {siteData.leadForm.steps.selectedBadgePrefix} {selectedPackage}
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                    <div
                      className={`h-full rounded-full bg-blaze transition-all duration-300 ${
                        step === 1 ? 'w-1/2' : 'w-full'
                      }`}
                    />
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

                <div ref={stepContainerRef} className="space-y-4">
                  {step === 1 ? (
                    <>
                      <div>
                        <label
                          htmlFor="lead-fullname"
                          className="block text-xs font-semibold text-ink mb-1.5"
                        >
                          {siteData.leadForm.fields.fullNameLabel}
                        </label>
                        <input
                          id="lead-fullname"
                          required
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={siteData.leadForm.fields.fullNamePlaceholder}
                          className="min-h-[46px] w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-slate-muted/70 focus:border-blaze focus:outline-none"
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-xs font-medium text-crimson">{errors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="lead-brandurl"
                          className="block text-xs font-semibold text-ink mb-1.5"
                        >
                          {siteData.leadForm.fields.brandUrlLabel}
                        </label>
                        <input
                          id="lead-brandurl"
                          required
                          type="text"
                          value={brandUrl}
                          onChange={(e) => setBrandUrl(e.target.value)}
                          placeholder={siteData.leadForm.fields.brandUrlPlaceholder}
                          className="min-h-[46px] w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-slate-muted/70 focus:border-blaze focus:outline-none"
                        />
                        {errors.brandUrl && (
                          <p className="mt-1 text-xs font-medium text-crimson">{errors.brandUrl}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="lead-email"
                            className="block text-xs font-semibold text-ink mb-1.5"
                          >
                            {siteData.leadForm.fields.emailLabel}
                          </label>
                          <input
                            id="lead-email"
                            required
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={siteData.leadForm.fields.emailPlaceholder}
                            className="min-h-[46px] w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-slate-muted/70 focus:border-blaze focus:outline-none"
                          />
                          {errors.email && (
                            <p className="mt-1 text-xs font-medium text-crimson">{errors.email}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="lead-phone"
                            className="block text-xs font-semibold text-ink mb-1.5"
                          >
                            {siteData.leadForm.fields.phoneLabel}
                          </label>
                          <input
                            id="lead-phone"
                            required
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder={siteData.leadForm.fields.phonePlaceholder}
                            className="min-h-[46px] w-full rounded-xl border border-ink/15 bg-white px-4 py-3 font-mono text-sm text-ink placeholder:text-slate-muted/70 focus:border-blaze focus:outline-none"
                          />
                          {errors.phone && (
                            <p className="mt-1 text-xs font-medium text-crimson">{errors.phone}</p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-blaze px-6 py-3.5 text-sm font-semibold text-white shadow-blaze hover:bg-blaze-hover transition-colors"
                      >
                        <span>{siteData.leadForm.steps.continueLabel.replace(' →', '')}</span>
                        <ArrowRight className="h-4 w-4" />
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
                                onClick={() => setBudget(option)}
                                className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                                  active
                                    ? 'border-blaze bg-blaze text-white'
                                    : 'border-ink/12 bg-white text-slate-warm hover:text-ink'
                                }`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="lead-package-select"
                          className="block text-xs font-semibold text-ink mb-1.5"
                        >
                          {siteData.leadForm.packageLabel}
                        </label>
                        <select
                          id="lead-package-select"
                          value={selectedPackage}
                          onChange={(e) => onPackageChange(e.target.value)}
                          className="min-h-[46px] w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm font-medium text-ink focus:border-blaze focus:outline-none"
                        >
                          {siteData.leadForm.packageOptions.map((pkg) => (
                            <option key={pkg} value={pkg}>
                              {pkg}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="lead-goals"
                          className="block text-xs font-semibold text-ink mb-1.5"
                        >
                          {siteData.leadForm.fields.goalsLabel}
                        </label>
                        <textarea
                          id="lead-goals"
                          rows={3}
                          value={goals}
                          onChange={(e) => setGoals(e.target.value)}
                          placeholder={siteData.leadForm.fields.goalsPlaceholder}
                          className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-slate-muted/70 focus:border-blaze focus:outline-none resize-none"
                        />
                      </div>

                      <div>
                        <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-white p-3.5">
                          <input
                            type="checkbox"
                            checked={consent}
                            onChange={(e) => setConsent(e.target.checked)}
                            className="mt-0.5 h-5 w-5 shrink-0 rounded border-ink/25 accent-blaze"
                          />
                          <span className="text-xs leading-relaxed text-slate-warm">
                            {siteData.leadForm.fields.consentLabel}
                          </span>
                        </label>
                        {errors.consent && (
                          <p className="mt-1 text-xs font-medium text-crimson">{errors.consent}</p>
                        )}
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
                          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-blaze px-6 py-3.5 text-sm font-semibold text-white shadow-blaze hover:bg-blaze-hover disabled:opacity-70 transition-colors"
                        >
                          <ShieldCheck className="h-4 w-4" />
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
          </div>
        </div>
      </div>
    </section>
  );
};
